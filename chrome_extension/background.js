"use strict";


// ============================================================
// FLASK API
// ============================================================

const FLASK_API =
    "http://127.0.0.1:5000/predict";


// ============================================================
// PREVENT REPEATED CHECKS
// ============================================================

const checkedTabs = new Map();


// ============================================================
// IGNORE URLS
// ============================================================

function shouldIgnore(url) {

    if (!url) {
        return true;
    }

    return (

        url.startsWith("chrome://") ||

        url.startsWith("chrome-extension://") ||

        url.startsWith("edge://") ||

        url.startsWith("about:") ||

        url.startsWith("view-source:") ||

        url.startsWith("devtools://")

    );
}


// ============================================================
// CHECK ONLY HTTP / HTTPS
// ============================================================

function isWebsite(url) {

    if (!url) {
        return false;
    }

    return (
        url.startsWith("http://") ||
        url.startsWith("https://")
    );
}


// ============================================================
// OPEN WARNING PAGE
// ============================================================

function openWarningPage(
    tabId,
    originalUrl,
    result
) {

    const params =
        new URLSearchParams();


    params.set(
        "url",
        originalUrl
    );


    params.set(
        "prediction",
        result.prediction || "suspicious"
    );


    params.set(
        "score",
        String(
            result.score ?? "--"
        )
    );


    params.set(
        "threat",
        result.threat_level || "UNKNOWN"
    );


    params.set(
        "model_score",
        String(
            result.model_score ?? "--"
        )
    );


    params.set(
        "security_score",
        String(
            result.security_score ?? "--"
        )
    );


    params.set(
        "domain",
        result.domain || ""
    );


    params.set(
        "reasons",
        JSON.stringify(
            result.reasons || []
        )
    );


    const warningUrl =
        chrome.runtime.getURL(
            "warning.html"
        )
        +
        "?"
        +
        params.toString();


    chrome.tabs.update(
        tabId,
        {
            url: warningUrl
        }
    );
}


// ============================================================
// SHOW NOTIFICATION
// ============================================================

function showResultNotification(
    result
) {

    const prediction =
        String(
            result.prediction ||
            "unknown"
        ).toLowerCase();


    const score =
        result.score ?? 0;


    const threat =
        String(
            result.threat_level ||
            "UNKNOWN"
        ).toUpperCase();


    let title;
    let message;


    // ========================================================
    // LEGITIMATE
    // ========================================================

    if (
        prediction === "legitimate"
    ) {

        title =
            "AI Phishing Detector";

        message =
            "SAFE WEBSITE\n" +
            "Risk Score: " +
            score +
            "%\n" +
            "Threat Level: " +
            threat;

    }


    // ========================================================
    // SUSPICIOUS
    // ========================================================

    else if (
        prediction === "suspicious"
    ) {

        title =
            "AI Phishing Detector";

        message =
            "SUSPICIOUS WEBSITE\n" +
            "Risk Score: " +
            score +
            "%\n" +
            "Threat Level: " +
            threat;

    }


    // ========================================================
    // PHISHING
    // ========================================================

    else if (
        prediction === "phishing"
    ) {

        title =
            "AI Phishing Detector";

        message =
            "PHISHING WEBSITE DETECTED\n" +
            "Risk Score: " +
            score +
            "%\n" +
            "Threat Level: " +
            threat;

    }


    else {

        title =
            "AI Phishing Detector";

        message =
            "Website scan completed.";

    }


    // ========================================================
    // CHROME NOTIFICATION
    // ========================================================

    chrome.notifications.create(
        "ai-phishing-" +
        Date.now(),

        {
            type: "basic",

            iconUrl:
                chrome.runtime.getURL(
                    "icon.png"
                ),

            title:
                title,

            message:
                message,

            priority: 2
        }
    );


    // ========================================================
    // TEXT TO SPEECH
    // ========================================================

    if (
        prediction === "phishing"
    ) {

        chrome.tts.speak(
            "Warning. Phishing website detected please do not enter your password or personal details.",
            {
                rate: 1.0
            }
        );

    }

    else if (
        prediction === "suspicious"
    ) {

        chrome.tts.speak(
            "Warning. This website is suspicious. please ,do not enter your password or personal details.",
            {
                rate: 1.0
            }
        );

    }

    else if (
        prediction === "legitimate"
    ) {

        chrome.tts.speak(
            "This website appears to be safe.",
            {
                rate: 1.0
            }
        );

    }
}


// ============================================================
// CHECK URL WITH FLASK
// ============================================================

async function checkUrl(tab) {

    if (!tab) {
        return;
    }


    if (!tab.id) {
        return;
    }


    const url =
        tab.url;


    if (!url) {
        return;
    }


    // Ignore browser internal pages

    if (
        shouldIgnore(url)
    ) {
        return;
    }


    // Only websites

    if (
        !isWebsite(url)
    ) {
        return;
    }


    // --------------------------------------------------------
    // Avoid checking the same URL repeatedly
    // --------------------------------------------------------

    const previousUrl =
        checkedTabs.get(
            tab.id
        );


    if (
        previousUrl === url
    ) {
        return;
    }


    checkedTabs.set(
        tab.id,
        url
    );


    console.log(
        "===================================="
    );

    console.log(
        "AI PHISHING DETECTOR"
    );

    console.log(
        "Checking URL:",
        url
    );


    try {

        // ====================================================
        // SEND URL TO FLASK
        // ====================================================

        const response =
            await fetch(
                FLASK_API,
                {

                    method:
                        "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify({
                            url: url
                        })

                }
            );


        // ====================================================
        // HTTP ERROR
        // ====================================================

        if (
            !response.ok
        ) {

            console.error(
                "Flask API HTTP error:",
                response.status
            );

            return;
        }


        // ====================================================
        // JSON RESPONSE
        // ====================================================

        const result =
            await response.json();


        console.log(
            "AI RESULT:",
            result
        );


        // ====================================================
        // API ERROR
        // ====================================================

        if (
            result.error
        ) {

            console.error(
                "Prediction error:",
                result.error
            );

            return;
        }


        const prediction =
            String(
                result.prediction ||
                ""
            ).toLowerCase();


        // ====================================================
        // PHISHING
        // ====================================================

        if (
            prediction === "phishing"
        ) {

            showResultNotification(
                result
            );


            openWarningPage(
                tab.id,
                url,
                result
            );


            return;
        }


        // ====================================================
        // SUSPICIOUS
        // ====================================================

        if (
            prediction === "suspicious"
        ) {

            showResultNotification(
                result
            );


            openWarningPage(
                tab.id,
                url,
                result
            );


            return;
        }


        // ====================================================
        // LEGITIMATE
        // ====================================================

        if (
            prediction === "legitimate"
        ) {

            showResultNotification(
                result
            );


            console.log(
                "SAFE WEBSITE:",
                url
            );


            return;
        }


        // ====================================================
        // UNKNOWN RESULT
        // ====================================================

        console.warn(
            "Unknown prediction:",
            result
        );

    }

    catch (error) {

        console.error(
            "AI Detector connection error:",
            error
        );

    }

}


// ============================================================
// TAB CREATED
// ============================================================

chrome.tabs.onCreated.addListener(
    function(tab) {

        setTimeout(
            function() {

                checkUrl(tab);

            },
            1500
        );

    }
);


// ============================================================
// TAB UPDATED
// ============================================================

chrome.tabs.onUpdated.addListener(
    function(
        tabId,
        changeInfo,
        tab
    ) {

        // Only check after page loading completes

        if (
            changeInfo.status ===
            "complete"
        ) {

            setTimeout(
                function() {

                    checkUrl(tab);

                },
                1000
            );

        }

    }
);


// ============================================================
// TAB CLOSED
// ============================================================

chrome.tabs.onRemoved.addListener(
    function(tabId) {

        checkedTabs.delete(
            tabId
        );

    }
);


// ============================================================
// EXTENSION START
// ============================================================

console.log(
    "===================================="
);

console.log(
    "AI Phishing Detector Background Started"
);

console.log(
    "Flask API:",
    FLASK_API
);

console.log(
    "===================================="
);