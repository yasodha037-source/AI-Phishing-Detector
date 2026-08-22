"use strict";


const API =
    "http://127.0.0.1:5000/predict";


const urlInput =
    document.getElementById(
        "urlInput"
    );


const checkBtn =
    document.getElementById(
        "checkBtn"
    );


const currentBtn =
    document.getElementById(
        "currentBtn"
    );


const statusBox =
    document.getElementById(
        "status"
    );


const resultBox =
    document.getElementById(
        "result"
    );


const predictionBox =
    document.getElementById(
        "prediction"
    );


const scoreBox =
    document.getElementById(
        "score"
    );


const threatBox =
    document.getElementById(
        "threat"
    );


const domainBox =
    document.getElementById(
        "domain"
    );


const reasonsBox =
    document.getElementById(
        "reasonsBox"
    );


const reasonsList =
    document.getElementById(
        "reasons"
    );


// ============================================================
// INITIALIZE
// ============================================================

document.addEventListener(
    "DOMContentLoaded",
    loadCurrentTab
);


// ============================================================
// CHECK BUTTON
// ============================================================

checkBtn.addEventListener(
    "click",
    function () {

        checkURL(
            urlInput.value.trim()
        );

    }
);


// ============================================================
// CURRENT WEBSITE BUTTON
// ============================================================

currentBtn.addEventListener(
    "click",
    loadCurrentTabAndCheck
);


// ============================================================
// ENTER KEY
// ============================================================

urlInput.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key ===
            "Enter"
        ) {

            checkURL(
                urlInput.value.trim()
            );

        }

    }
);


// ============================================================
// GET CURRENT TAB
// ============================================================

function loadCurrentTab() {

    chrome.tabs.query(
        {
            active: true,
            currentWindow: true
        },
        function (tabs) {

            if (
                !tabs ||
                !tabs.length
            ) {

                return;

            }


            const tab =
                tabs[0];


            if (
                tab.url &&
                isNormalURL(tab.url)
            ) {

                urlInput.value =
                    tab.url;

            }

        }
    );

}


// ============================================================
// GET CURRENT TAB + CHECK
// ============================================================

function loadCurrentTabAndCheck() {

    chrome.tabs.query(
        {
            active: true,
            currentWindow: true
        },
        function (tabs) {

            if (
                !tabs ||
                !tabs.length
            ) {

                showError(
                    "Cannot get current tab."
                );

                return;

            }


            const url =
                tabs[0].url;


            if (
                !isNormalURL(url)
            ) {

                showError(
                    "This browser page cannot be scanned."
                );

                return;

            }


            urlInput.value =
                url;


            checkURL(url);

        }
    );

}


// ============================================================
// URL VALIDATION
// ============================================================

function isNormalURL(url) {

    if (!url) {

        return false;

    }


    return (

        url.startsWith(
            "http://"
        )

        ||

        url.startsWith(
            "https://"
        )

    );

}


// ============================================================
// CHECK URL
// ============================================================

async function checkURL(url) {

    if (!url) {

        showError(
            "Please enter a URL."
        );

        return;

    }


    // --------------------------------------------------------
    // Add protocol automatically
    // --------------------------------------------------------

    if (
        !url.startsWith(
            "http://"
        )

        &&

        !url.startsWith(
            "https://"
        )
    ) {

        url =
            "https://" +
            url;

    }


    urlInput.value =
        url;


    // --------------------------------------------------------
    // UI
    // --------------------------------------------------------

    setLoading();


    try {

        console.log(
            "Checking:",
            url
        );


        // ----------------------------------------------------
        // SEND TO FLASK
        // ----------------------------------------------------

        const response =
            await fetch(
                API,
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


        console.log(
            "HTTP status:",
            response.status
        );


        // ----------------------------------------------------
        // READ RESPONSE
        // ----------------------------------------------------

        const data =
            await response.json();


        console.log(
            "AI Result:",
            data
        );


        // ----------------------------------------------------
        // SERVER ERROR
        // ----------------------------------------------------

        if (
            !response.ok
        ) {

            throw new Error(

                data.error ||
                "Flask server error"

            );

        }


        if (
            data.error
        ) {

            throw new Error(
                data.error
            );

        }


        // ----------------------------------------------------
        // SHOW RESULT
        // ----------------------------------------------------

        showResult(
            data
        );


    }

    catch (error) {

        console.error(
            "Popup error:",
            error
        );


        showError(

            "Cannot connect to AI server. " +
            "Run python app.py first."

        );

    }

}


// ============================================================
// LOADING UI
// ============================================================

function setLoading() {

    checkBtn.disabled =
        true;

    currentBtn.disabled =
        true;


    statusBox.className =
        "status loading";


    statusBox.textContent =
        "🔄 AI is checking the URL...";


    resultBox.classList.add(
        "hidden"
    );

}


// ============================================================
// SHOW RESULT
// ============================================================

function showResult(data) {

    checkBtn.disabled =
        false;

    currentBtn.disabled =
        false;


    const prediction =
        String(
            data.prediction ||
            "unknown"
        ).toLowerCase();


    const threat =
        String(
            data.threat_level ||
            "UNKNOWN"
        ).toUpperCase();


    const score =
        data.score ??
        data.model_score ??
        0;


    // --------------------------------------------------------
    // Prediction
    // --------------------------------------------------------

    predictionBox.textContent =
        prediction.toUpperCase();


    // --------------------------------------------------------
    // Score
    // --------------------------------------------------------

    scoreBox.textContent =
        Number(score).toFixed(2) +
        "%";


    // --------------------------------------------------------
    // Threat
    // --------------------------------------------------------

    threatBox.textContent =
        threat;


    // --------------------------------------------------------
    // Domain
    // --------------------------------------------------------

    domainBox.textContent =
        data.domain ||
        getDomain(data.url) ||
        "-";


    // --------------------------------------------------------
    // Reasons
    // --------------------------------------------------------

    reasonsList.innerHTML =
        "";


    const reasons =
        Array.isArray(
            data.reasons
        )
            ? data.reasons
            : [];


    if (
        reasons.length > 0
    ) {

        reasonsBox.classList.remove(
            "hidden"
        );


        reasons.forEach(
            function (reason) {

                const li =
                    document.createElement(
                        "li"
                    );

                li.textContent =
                    reason;

                reasonsList.appendChild(
                    li
                );

            }
        );

    }

    else {

        reasonsBox.classList.add(
            "hidden"
        );

    }


    // --------------------------------------------------------
    // STATUS COLOR
    // --------------------------------------------------------

    if (
        prediction ===
        "phishing"
    ) {

        statusBox.className =
            "status danger";

        statusBox.textContent =
            "🚨 PHISHING WEBSITE DETECTED";

    }

    else if (
        prediction ===
        "suspicious"
    ) {

        statusBox.className =
            "status warning";

        statusBox.textContent =
            "⚠️ SUSPICIOUS WEBSITE";

    }

    else if (
        prediction ===
        "legitimate"
    ) {

        statusBox.className =
            "status success";

        statusBox.textContent =
            "✅ LEGITIMATE WEBSITE";

    }

    else {

        statusBox.className =
            "status";

        statusBox.textContent =
            "ℹ️ Detection completed";

    }


    resultBox.classList.remove(
        "hidden"
    );

}


// ============================================================
// ERROR
// ============================================================

function showError(message) {

    checkBtn.disabled =
        false;

    currentBtn.disabled =
        false;


    statusBox.className =
        "status error";


    statusBox.textContent =
        "❌ " +
        message;


    resultBox.classList.add(
        "hidden"
    );

}


// ============================================================
// GET DOMAIN
// ============================================================

function getDomain(url) {

    try {

        return new URL(
            url
        ).hostname;

    }

    catch {

        return "";

    }

}