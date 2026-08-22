let banner = null;

function speakWarning() {

    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const msg = new SpeechSynthesisUtterance();

    msg.text =
        "Warning. This website may be a phishing website. Please do not enter your password or banking information.";

    msg.lang = "en-US";
    msg.rate = 1;
    msg.pitch = 1;
    msg.volume = 1;

    window.speechSynthesis.speak(msg);
}

chrome.runtime.onMessage.addListener((result) => {

    if (banner) {
        banner.remove();
        banner = null;
    }

    banner = document.createElement("div");

    banner.style.position = "fixed";
    banner.style.top = "0";
    banner.style.left = "0";
    banner.style.width = "100%";
    banner.style.padding = "15px";
    banner.style.textAlign = "center";
    banner.style.fontSize = "18px";
    banner.style.fontWeight = "bold";
    banner.style.fontFamily = "Arial";
    banner.style.zIndex = "999999";
    banner.style.boxShadow = "0 3px 10px rgba(0,0,0,0.3)";

    if (result.prediction === "phishing") {

        banner.style.background = "#d32f2f";
        banner.style.color = "white";

        banner.innerHTML =
            "⚠ AI WARNING : This website may be a PHISHING website.<br>" +
            "Threat Level : " + result.threat_level +
            " | Risk Score : " + Math.round(result.score) + "%";

        document.body.prepend(banner);

        speakWarning();

    } else {

        banner.style.background = "#2e7d32";
        banner.style.color = "white";

        banner.innerHTML =
            "✅ SAFE WEBSITE<br>" +
            "Threat Level : " + result.threat_level +
            " | Risk Score : " + Math.round(result.score) + "%";

        document.body.prepend(banner);

        setTimeout(() => {

            if (banner) {
                banner.remove();
                banner = null;
            }

        }, 5000);
    }

});