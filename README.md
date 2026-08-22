Tittle : 🛡️ AI Phishing Website Detector

A CNN-based Deep Learning phishing URL detection system that analyzes website URLs
and identifies potentially malicious websites as Legitimate, Suspicious, or Phishing.

The project combines a trained Convolutional Neural Network (CNN) with rule-based URL security analysis to provide a risk score and threat level. A Chrome Extension communicates with a Flask backend and warns users when a potentially dangerous URL is detected.

🚀 Features
🔍 Real-time URL analysis
🧠 CNN-based Deep Learning model
🛡️ Rule-based URL security analysis
📊 Risk score calculation
⚠️ Threat-level classification
🟢 Legitimate / 🟡 Suspicious / 🔴 Phishing detection
🌐 Chrome Extension integration
🔗 Flask REST API
🔔 Browser warning/notification
🔊 Voice warning support
🔐 Detection of suspicious URL patterns
🏷️ Possible brand-impersonation detection
🧠 Technology Used
Component	Technology
Programming Language	Python
Deep Learning	TensorFlow / Keras
Main Algorithm	Convolutional Neural Network (CNN)
Backend	Flask
Frontend	HTML, CSS, JavaScript
Browser Extension	Chrome Extension Manifest V3
Data Processing	Tokenization & Padding
API Communication	REST API
Model Format	.keras
Tokenizer	Pickle
⚙️ How It Works
User opens a website
        ↓
Chrome Extension detects URL
        ↓
URL sent to Flask API
        ↓
URL preprocessing
        ↓
Tokenizer + Padding
        ↓
CNN Deep Learning Model
        ↓
Model Risk Score
        ↓
Rule-Based Security Analysis
        ↓
Final Risk Score
        ↓
┌─────────────┬─────────────┬─────────────┐
│ Legitimate  │ Suspicious   │ Phishing    │
│ LOW         │ MEDIUM       │ HIGH        │
└─────────────┴─────────────┴─────────────┘
        ↓
Warning / Notification
🧠 CNN Deep Learning

The main prediction model is a Convolutional Neural Network (CNN) implemented using TensorFlow/Keras.

The URL is first converted into numerical tokens using a tokenizer. Since URLs have different lengths, padding is applied to create a fixed-length input. The CNN then learns patterns from URL sequences that may indicate phishing behavior.

Example
URL
 ↓
Preprocessing
 ↓
Tokenizer
 ↓
Numerical Sequence
 ↓
Padding
 ↓
CNN
 ↓
Prediction Score
🛡️ Rule-Based Security Analysis

In addition to the CNN model, the system performs security checks for suspicious URL characteristics such as:

IP addresses instead of domain names
Excessive hyphens
Repeated characters
Excessive subdomains
Suspicious login/verification keywords
Possible brand impersonation
Non-standard ports
HTTP connections
Suspicious domain structures

This provides a second security layer alongside the Deep Learning model.

📊 Risk Classification

The system produces:

LOW      → Legitimate
MEDIUM   → Suspicious
HIGH     → Phishing

The final risk assessment combines the CNN model score with the security-analysis score.

🌐 Flask API

The Flask backend provides the prediction endpoint:

POST /predict

Example request:

{
    "url": "https://example.com"
}

Example response:

{
    "prediction": "legitimate",
    "score": 5.21,
    "threat_level": "LOW",
    "url": "https://example.com"
}
📁 Project Structure
AI-Phishing-Detector/
│
├── app.py
├── model.keras
├── tokenizer.pkl
├── phishing.csv
│
├── manifest.json
├── background.js
├── content.js
├── popup.html
├── popup.js
├── popup.css
├── warning.html
│
├── icon.png
│
└── README.md

Adjust the file list to match your actual repository—don't upload files that aren't actually present.

💻 Installation

Clone the repository:

git clone YOUR_GITHUB_REPOSITORY_URL
cd AI-Phishing-Detector

Install dependencies:

pip install flask flask-cors tensorflow

If your project uses additional packages:

pip install -r requirements.txt
▶️ Run the Backend
python app.py

The Flask server runs at:

http://127.0.0.1:5000
🧪 Test the API

Example:

Invoke-RestMethod -Uri "http://127.0.0.1:5000/predict" -Method POST -ContentType "application/json" -Body '{"url":"https://google.com"}'
🌐 Chrome Extension Setup
Open Chrome.
Go to:
chrome://extensions
Enable Developer mode.
Select Load unpacked.
Select the project folder.
Make sure the Flask server is running.
Reload the extension.
Open a website and allow the extension to analyze the URL.
⚠️ Disclaimer

This project is intended for educational and research purposes.

The system provides a risk assessment and does not guarantee 100% detection of every phishing website. New or previously unseen phishing URLs may not always be correctly classified.

👩‍💻 Project Objective

The objective of this project is to develop an intelligent browser-based security system that can automatically analyze URLs, identify potentially phishing websites, and warn users before they interact with suspicious websites.
