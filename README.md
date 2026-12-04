# FraudRakshak

FraudRakshak is a machine learning-based scam message detection application designed to identify fraudulent SMS and WhatsApp messages. It analyzes message content, classifies messages as **Scam** or **Legitimate**, and identifies suspicious manipulation tactics used in scam messages.

The project focuses on Indian messaging contexts, particularly English, Kannada, and Romanized Kannada (Kanglish) messages.

## Features

- **Scam Detection:** Classifies messages as scam or legitimate.
- **Kannada-English Message Analysis:** Supports analysis of English, Kannada-script, and Romanized Kannada messages.
- **Manipulation Tactic Detection:** Identifies suspicious tactics such as urgency, authority impersonation, false rewards, loss aversion, and credential phishing.
- **Suspicious Phrase Identification:** Highlights potentially deceptive phrases in messages.
- **Confidence Score:** Displays the model's prediction confidence.
- **Message Explanation:** Provides explanations and evidence supporting the prediction.
- **SMS and WhatsApp Integration:** Supports message analysis through Twilio.
- **Interactive Interface:** Provides a web interface for submitting and analyzing messages.

## Technology Stack

- **Backend:** Python, FastAPI
- **Frontend:** HTML, CSS, JavaScript
- **Machine Learning:** XLM-RoBERTa, TF-IDF, Logistic Regression
- **Database:** SQLite
- **Integration:** Twilio

## Getting Started

### Prerequisites

- Python 3.10 or later
- Git

### 1. Clone the repository

```bash
git clone https://github.com/AbhiramRajesh334/FraudRakshak.git
cd FraudRakshak
```

### 2. Create and activate a virtual environment

**Windows (PowerShell):**

```powershell
python -m venv .venv
.venv\Scripts\activate
```

**Linux / macOS:**

```bash
python -m venv .venv
source .venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements-dev.txt
```

### 4. Configure environment variables

**Windows (PowerShell):**

```powershell
Copy-Item .env.example .env
```

**Linux / macOS:**

```bash
cp .env.example .env
```

Configure the required environment variables in `.env` if you intend to use external integrations.

### 5. Prepare the dataset and model

```bash
python -m scripts.download_data
python -m scripts.build_dataset
python -m scripts.train_tfidf
```

### 6. Run the application

**Windows (PowerShell):**

```powershell
$env:SCAMSHIELD_MODEL="tfidf-lr"
python -m src.main
```

**Linux / macOS:**

```bash
SCAMSHIELD_MODEL=tfidf-lr python -m src.main
```

Open the application in your browser:

`http://127.0.0.1:8000`

## SMS and WhatsApp Integration

FraudRakshak uses Twilio for SMS and WhatsApp message integration. Configure the required Twilio credentials and webhook settings to enable this functionality.

## API Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/analyze` | POST | Analyze a message and return its prediction and explanation |
| `/api/sms-webhook` | POST | Handle incoming SMS and WhatsApp messages through Twilio |
| `/api/feedback` | POST | Record user feedback |
| `/api/stats` | GET | Retrieve dashboard statistics |
| `/api/health` | GET | Check application and model status |
| `/metrics` | GET | Expose application metrics |

## Project Structure

```text
FraudRakshak/
├── src/                  # Backend API and detection logic
│   └── models/           # Machine learning models
├── scripts/              # Data preparation and model scripts
├── tests/                # Automated tests
├── static/               # Frontend files
├── data/                 # Dataset and language resources
├── models/               # Model artifacts
├── configs/              # Configuration files
├── docs/                 # Project documentation
├── .env.example          # Environment variable template
├── requirements-dev.txt  # Python dependencies
├── README.md
└── LICENSE
```

## Running Tests

```bash
pytest tests/ -q
```

## License

This project is distributed under the MIT License. See the [LICENSE](LICENSE) file for details.