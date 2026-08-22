"use strict";


// ============================================================
// GET QUERY PARAMETERS
// ============================================================

const params =
    new URLSearchParams(
        window.location.search
    );


const url =
    params.get("url") || "";


const prediction =
    params.get("prediction") || "suspicious";


const score =
    params.get("score") || "--";


const threat =
    params.get("threat") || "--";


const reasons =
    params.get("reasons") || "";


const backUrl =
    params.get("back") || "";


// ============================================================
// DISPLAY URL
// ============================================================

document.getElementById(
    "dangerUrl"
).textContent =

    url || "URL unavailable";


// ============================================================
// DISPLAY PREDICTION
// ============================================================

document.getElementById(
    "prediction"
).textContent =

    prediction.toUpperCase();


// ============================================================
// DISPLAY SCORE
// ============================================================

document.getElementById(
    "score"
).textContent =

    score === "--"
        ? "--"
        : score + "%";


// ============================================================
// DISPLAY THREAT
// ============================================================

document.getElementById(
    "threat"
).textContent =

    threat.toUpperCase();


// ============================================================
// DISPLAY REASONS
// ============================================================

const reasonsElement =
    document.getElementById(
        "reasons"
    );


if (reasons) {

    try {

        const list =
            JSON.parse(reasons);


        if (
            Array.isArray(list)
            &&
            list.length > 0
        ) {

            reasonsElement.innerHTML =
                list
                    .map(
                        item =>
                            "⚠ " +
                            safeText(item)
                    )
                    .join("<br>");

        } else {

            reasonsElement.textContent =
                "AI detected suspicious URL characteristics.";

        }

    }

    catch (error) {

        reasonsElement.textContent =
            reasons;

    }

}

else {

    reasonsElement.textContent =
        "AI detected suspicious URL characteristics.";

}


// ============================================================
// CONTINUE ANYWAY
//
// Normal <a> link.
// No button JavaScript required.
// ============================================================

const continueButton =
    document.getElementById(
        "continueButton"
    );


if (url) {

    continueButton.href = url;

}

else {

    continueButton.href = "#";

}


// ============================================================
// BACK TO SAFETY
//
// Normal <a> link.
// ============================================================

const backButton =
    document.getElementById(
        "backButton"
    );


if (backUrl) {

    backButton.href = backUrl;

}

else {

    backButton.href =
        "https://www.google.com/";

}


// ============================================================
// SAFE TEXT
// ============================================================

function safeText(text) {

    return String(text)
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}