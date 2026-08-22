// ==========================================
// GET URL PARAMETERS
// ==========================================

const params =
    new URLSearchParams(
        window.location.search
    );


const originalURL =
    params.get("url") || "Unknown";


const score =
    params.get("score") || "0";


const level =
    params.get("level") || "UNKNOWN";


// ==========================================
// DISPLAY INFORMATION
// ==========================================

document.getElementById("url").textContent =
    originalURL;


document.getElementById("score").textContent =
    score + "%";


document.getElementById("level").textContent =
    level;


// ==========================================
// CHANGE TITLE BASED ON THREAT
// ==========================================

const title =
    document.getElementById("title");


const dangerText =
    document.getElementById("dangerText");


if (level === "HIGH") {

    title.textContent =
        "Phishing Website Detected";

    dangerText.textContent =
        "🚨 DANGEROUS WEBSITE";

}

else {

    title.textContent =
        "Suspicious Website Detected";

    dangerText.textContent =
        "⚠ SUSPICIOUS WEBSITE";

}


// ==========================================
// VOICE FUNCTION
// ==========================================

function speakWarning() {

    // Check browser support
    if (
        !("speechSynthesis" in window)
    ) {

        document.getElementById(
            "voiceStatus"
        ).textContent =
            "🔇 Voice is not supported.";

        return;

    }


    // Stop previous speech
    window.speechSynthesis.cancel();


    let speechText;


    // ==========================================
    // PHISHING VOICE
    // ==========================================

    if (level === "HIGH") {

        speechText =
            "Warning! Warning! " +
            "This website has been detected as a phishing website. " +
            "Do not enter your password, OTP, bank details, " +
            "card details, or personal information.";

    }


    // ==========================================
    // SUSPICIOUS VOICE
    // ==========================================

    else {

        speechText =
            "Warning! " +
            "This website appears to be suspicious. " +
            "Please verify the website before entering " +
            "your password, OTP, bank details, " +
            "or personal information.";

    }


    // Create speech
    const speech =
        new SpeechSynthesisUtterance(
            speechText
        );


    // Voice settings
    speech.rate = 0.85;

    speech.pitch = 1;

    speech.volume = 1;


    // ==========================================
    // VOICE EVENTS
    // ==========================================

    speech.onstart = function () {

        document.getElementById(
            "voiceStatus"
        ).textContent =
            "🔊 Voice warning playing...";

    };


    speech.onend = function () {

        document.getElementById(
            "voiceStatus"
        ).textContent =
            "🔊 Voice warning completed.";

    };


    speech.onerror = function (event) {

        console.error(
            "Speech error:",
            event
        );


        document.getElementById(
            "voiceStatus"
        ).textContent =
            "🔇 Voice could not be played.";

    };


    // Start voice
    window.speechSynthesis.speak(
        speech
    );

}


// ==========================================
// START VOICE AFTER PAGE LOAD
// ==========================================

window.addEventListener(
    "load",
    function () {

        setTimeout(
            function () {

                speakWarning();

            },
            300
        );

    }
);


// ==========================================
// GO BACK BUTTON
// ==========================================

document
    .getElementById("backButton")
    .addEventListener(
        "click",
        function () {

            window.history.back();

        }
    );


// ==========================================
// CONTINUE ANYWAY
// ==========================================

document
    .getElementById("continueButton")
    .addEventListener(
        "click",
        function () {

            // Ask confirmation
            const confirmed =
                confirm(
                    "Warning! This website was detected as " +
                    "suspicious or phishing.\n\n" +
                    "Are you sure you want to continue?"
                );


            if (confirmed) {

                window.location.href =
                    originalURL;

            }

        }
    );