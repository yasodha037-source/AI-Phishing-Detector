from flask import Flask, request, jsonify
from flask_cors import CORS

import tensorflow as tf
import pickle
import re

from urllib.parse import urlparse


# ============================================================
# FLASK
# ============================================================

app = Flask(__name__)
CORS(app)


# ============================================================
# LOAD MODEL
# ============================================================

print("Loading CNN Deep Learning model...")

model = tf.keras.models.load_model("model.keras")

print("CNN model loaded successfully.")


# ============================================================
# LOAD TOKENIZER
# ============================================================

with open("tokenizer.pkl", "rb") as f:
    tokenizer = pickle.load(f)

print("Tokenizer loaded successfully.")


MAX_LENGTH = 100


# ============================================================
# TRUSTED DOMAINS
# ============================================================

TRUSTED_DOMAINS = {
    "google.com",
    "facebook.com",
    "instagram.com",
    "youtube.com",
    "microsoft.com",
    "apple.com",
    "amazon.com",
    "paypal.com",
    "linkedin.com",
    "github.com",
    "wikipedia.org"
}


# ============================================================
# BRANDS
# ============================================================

BRANDS = [
    "google",
    "facebook",
    "instagram",
    "youtube",
    "microsoft",
    "apple",
    "amazon",
    "paypal",
    "linkedin",
    "github"
]


# ============================================================
# PARSE URL
# ============================================================

def parse_url(url):

    url = str(url).strip()

    if "://" not in url:
        target = "http://" + url
    else:
        target = url

    parsed = urlparse(target)

    hostname = (
        parsed.hostname or ""
    ).lower()

    path = (
        parsed.path or ""
    ).lower()

    return parsed, hostname, path


# ============================================================
# BASE DOMAIN
# ============================================================

def base_domain(hostname):

    hostname = hostname.lower()

    hostname = re.sub(
        r"^www\.",
        "",
        hostname
    )

    return hostname


# ============================================================
# TRUSTED DOMAIN
# ============================================================

def is_trusted_domain(hostname):

    domain = base_domain(hostname)

    return domain in TRUSTED_DOMAINS


# ============================================================
# BRAND IMPERSONATION
# ============================================================

def detect_brand_impersonation(hostname):

    domain = base_domain(hostname)

    for brand in BRANDS:

        trusted_domain = brand + ".com"

        if brand in domain and domain != trusted_domain:

            return brand

    return None


# ============================================================
# CLEAN URL FOR CNN
# ============================================================

def clean_url_for_model(url):

    parsed, hostname, path = parse_url(url)

    return hostname + path


# ============================================================
# SECURITY ANALYSIS
# ============================================================

def analyze_url(url):

    security_score = 0

    reasons = []

    parsed, hostname, path = parse_url(url)

    domain = base_domain(hostname)

    full_url = str(url).lower()

    trusted = is_trusted_domain(hostname)

    # --------------------------------------------------------
    # IP ADDRESS
    # --------------------------------------------------------

    ip_pattern = r"^(?:\d{1,3}\.){3}\d{1,3}$"

    if re.match(ip_pattern, hostname):

        security_score += 35

        reasons.append(
            "URL uses an IP address"
        )

    # --------------------------------------------------------
    # @ SYMBOL
    # --------------------------------------------------------

    if "@" in url:

        security_score += 30

        reasons.append(
            "URL contains @ symbol"
        )

    # --------------------------------------------------------
    # HYPHENS
    # --------------------------------------------------------

    hyphen_count = hostname.count("-")

    if hyphen_count >= 3:

        security_score += 20

        reasons.append(
            "Multiple hyphens in domain"
        )

    elif hyphen_count >= 2:

        security_score += 10

        reasons.append(
            "Multiple hyphens in domain"
        )

    # --------------------------------------------------------
    # LONG DOMAIN
    # --------------------------------------------------------

    if len(hostname) > 50:

        security_score += 15

        reasons.append(
            "Very long domain name"
        )

    # --------------------------------------------------------
    # MANY SUBDOMAINS
    # --------------------------------------------------------

    parts = hostname.split(".")

    if len(parts) >= 5:

        security_score += 20

        reasons.append(
            "Excessive subdomains"
        )

    # --------------------------------------------------------
    # REPEATED CHARACTERS
    # --------------------------------------------------------

    domain_without_www = re.sub(
        r"^www\.",
        "",
        hostname
    )

    if re.search(
        r"(.)\1{2,}",
        domain_without_www
    ):

        security_score += 10

        reasons.append(
            "Repeated characters in domain"
        )

    # --------------------------------------------------------
    # SUSPICIOUS DOMAIN WORDS
    # --------------------------------------------------------

    suspicious_domain_keywords = [

        "secure-login",
        "security-check",
        "account-verification",
        "login-verification",
        "verify-account",
        "password-reset",
        "credential-check",
        "payment-confirm",
        "wallet-connect",
        "unlock-account",
        "confirm-account"

    ]

    matched_domain_words = []

    for keyword in suspicious_domain_keywords:

        if keyword in domain:

            matched_domain_words.append(
                keyword
            )

    if matched_domain_words:

        security_score += 35

        reasons.append(
            "Suspicious keywords in domain"
        )

    # --------------------------------------------------------
    # LOGIN / VERIFY PATH
    # --------------------------------------------------------

    path_keywords = [

        "login",
        "signin",
        "sign-in",
        "verify",
        "verification",
        "account",
        "password",
        "credential",
        "reset"

    ]

    path_matches = []

    for word in path_keywords:

        if word in path:

            path_matches.append(word)

    if path_matches and not trusted:

        security_score += min(
            len(path_matches) * 10,
            25
        )

        reasons.append(
            "Login or verification pattern found in path"
        )

    # --------------------------------------------------------
    # STRONG DOMAIN + PATH PATTERN
    # --------------------------------------------------------

    suspicious_domain_pattern = any(
        word in domain
        for word in [
            "secure-login",
            "login-",
            "-login",
            "verify-",
            "-verify",
            "security-",
            "account-",
            "-account"
        ]
    )

    suspicious_path_pattern = any(
        word in path
        for word in [
            "login",
            "signin",
            "verify",
            "verification",
            "account",
            "password"
        ]
    )

    if (
        suspicious_domain_pattern
        and suspicious_path_pattern
        and not trusted
    ):

        security_score = max(
            security_score,
            70
        )

        reasons.append(
            "Suspicious login/verification pattern"
        )

    # --------------------------------------------------------
    # BRAND IMPERSONATION
    # --------------------------------------------------------

    impersonated_brand = detect_brand_impersonation(
        hostname
    )

    if impersonated_brand:

        security_score += 40

        reasons.append(
            "Possible brand impersonation: "
            + impersonated_brand
        )

    # --------------------------------------------------------
    # TEST DOMAIN
    # --------------------------------------------------------

    if domain.endswith(".test"):

        if (
            suspicious_domain_pattern
            or suspicious_path_pattern
        ):

            security_score = max(
                security_score,
                70
            )

            reasons.append(
                "Test domain with suspicious "
                "login/verification pattern"
            )

    # --------------------------------------------------------
    # NON STANDARD PORT
    # --------------------------------------------------------

    try:

        port = parsed.port

        if (
            port
            and port not in [80, 443]
        ):

            security_score += 10

            reasons.append(
                "Non-standard port"
            )

    except ValueError:

        security_score += 10

        reasons.append(
            "Invalid port"
        )

    # --------------------------------------------------------
    # HTTP
    # --------------------------------------------------------

    if full_url.startswith("http://"):

        security_score += 3

        reasons.append(
            "Connection is not HTTPS"
        )

    # --------------------------------------------------------
    # CAP SCORE
    # --------------------------------------------------------

    security_score = min(
        security_score,
        100
    )

    # Remove duplicates

    reasons = list(
        dict.fromkeys(reasons)
    )

    return (
        security_score,
        reasons,
        impersonated_brand,
        suspicious_domain_pattern,
        suspicious_path_pattern
    )


# ============================================================
# PREDICT API
# ============================================================

@app.route(
    "/predict",
    methods=["POST"]
)
def predict():

    try:

        data = request.get_json(
            silent=True
        )

        if not data:

            return jsonify({
                "error":
                "No JSON data received"
            }), 400

        url = str(
            data.get(
                "url",
                ""
            )
        ).strip()

        if not url:

            return jsonify({
                "error":
                "URL is required"
            }), 400

        # ----------------------------------------------------
        # PARSE
        # ----------------------------------------------------

        parsed, hostname, path = parse_url(
            url
        )

        if not hostname:

            return jsonify({
                "error":
                "Invalid URL"
            }), 400

        # ----------------------------------------------------
        # CLEAN URL
        # ----------------------------------------------------

        cleaned_url = clean_url_for_model(
            url
        )

        print()
        print(
            "=========================================="
        )
        print(
            "AI PHISHING DETECTOR"
        )
        print(
            "=========================================="
        )

        print(
            "URL:",
            url
        )

        print(
            "Domain:",
            hostname
        )

        print(
            "CNN Input:",
            cleaned_url
        )

        # ----------------------------------------------------
        # TOKENIZER
        # ----------------------------------------------------

        sequence = tokenizer.texts_to_sequences(
            [cleaned_url]
        )

        # ----------------------------------------------------
        # PADDING
        # ----------------------------------------------------

        padded = tf.keras.preprocessing.sequence.pad_sequences(
            sequence,
            maxlen=MAX_LENGTH,
            padding="post",
            truncating="post"
        )

        # ----------------------------------------------------
        # CNN PREDICTION
        # ----------------------------------------------------

        prediction_value = float(
            model.predict(
                padded,
                verbose=0
            )[0][0]
        )

        model_score = round(
            prediction_value * 100,
            2
        )

        # ----------------------------------------------------
        # SECURITY ANALYSIS
        # ----------------------------------------------------

        (
            security_score,
            reasons,
            impersonated_brand,
            suspicious_domain_pattern,
            suspicious_path_pattern
        ) = analyze_url(url)

        # ----------------------------------------------------
        # TRUSTED
        # ----------------------------------------------------

        trusted = is_trusted_domain(
            hostname
        )

        # ----------------------------------------------------
        # FINAL SCORE
        # ----------------------------------------------------

        final_score = round(
            (
                model_score * 0.70
            )
            +
            (
                security_score * 0.30
            ),
            2
        )

        final_score = min(
            final_score,
            100
        )

        # ----------------------------------------------------
        # BASE CLASSIFICATION
        # ----------------------------------------------------

        if (
            model_score >= 75
            or security_score >= 75
        ):

            prediction = "phishing"

            threat_level = "HIGH"

        elif (
            model_score >= 50
            or security_score >= 35
        ):

            prediction = "suspicious"

            threat_level = "MEDIUM"

        else:

            prediction = "legitimate"

            threat_level = "LOW"

        # ----------------------------------------------------
        # TRUSTED DOMAIN OVERRIDE
        # ----------------------------------------------------

        if trusted:

            prediction = "legitimate"

            threat_level = "LOW"

            final_score = round(
                min(
                    security_score,
                    15
                )
                +
                (
                    model_score * 0.05
                ),
                2
            )

        # ----------------------------------------------------
        # BRAND IMPERSONATION
        # ----------------------------------------------------

        if impersonated_brand:

            prediction = "suspicious"

            threat_level = "MEDIUM"

            final_score = max(
                final_score,
                60
            )

        # ----------------------------------------------------
        # STRONG PATTERN
        # ----------------------------------------------------

        strong_pattern = (
            suspicious_domain_pattern
            and
            suspicious_path_pattern
            and
            not trusted
        )

        if strong_pattern:

            prediction = "suspicious"

            threat_level = "MEDIUM"

            final_score = max(
                final_score,
                70
            )

        # ----------------------------------------------------
        # HIGH SECURITY SCORE
        # ----------------------------------------------------

        if (
            security_score >= 85
            and
            not trusted
        ):

            prediction = "phishing"

            threat_level = "HIGH"

            final_score = max(
                final_score,
                85
            )

        # ----------------------------------------------------
        # PRINT RESULT
        # ----------------------------------------------------

        print(
            "Model Score:",
            model_score
        )

        print(
            "Security Score:",
            security_score
        )

        print(
            "Final Score:",
            final_score
        )

        print(
            "Prediction:",
            prediction
        )

        print(
            "Threat Level:",
            threat_level
        )

        print(
            "Reasons:",
            reasons
        )

        print(
            "=========================================="
        )

        # ----------------------------------------------------
        # RESPONSE
        # ----------------------------------------------------

        return jsonify({

            "prediction":
                prediction,

            "score":
                final_score,

            "threat_level":
                threat_level,

            "url":
                url,

            "domain":
                hostname,

            "path":
                path,

            "model_score":
                model_score,

            "security_score":
                security_score,

            "reasons":
                reasons

        })

    except Exception as e:

        print(
            "Prediction Error:",
            str(e)
        )

        return jsonify({

            "error":
                str(e)

        }), 500


# ============================================================
# HOME
# ============================================================

@app.route("/")
def home():

    return jsonify({

        "status":
            "running",

        "message":
            "AI Phishing Detector API",

        "model":
            "CNN Deep Learning",

        "framework":
            "TensorFlow / Keras",

        "endpoint":
            "/predict"

    })


# ============================================================
# START SERVER
# ============================================================

if __name__ == "__main__":

    print()
    print(
        "=========================================="
    )

    print(
        "AI PHISHING WEBSITE DETECTOR"
    )

    print(
        "=========================================="
    )

    print(
        "Model     : CNN Deep Learning"
    )

    print(
        "Framework : TensorFlow / Keras"
    )

    print(
        "Server    : http://127.0.0.1:5000"
    )

    print(
        "API       : http://127.0.0.1:5000/predict"
    )

    print(
        "=========================================="
    )

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )