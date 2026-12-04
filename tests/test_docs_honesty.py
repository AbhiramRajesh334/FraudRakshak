"""Validate the FraudRakshak README and keep generated model-card claims honest."""

from __future__ import annotations

import json
import re
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parents[1]
README_PATH = REPO_ROOT / "README.md"

README_MODULES = {
    "scripts.download_data": "scripts/download_data.py",
    "scripts.build_dataset": "scripts/build_dataset.py",
    "scripts.train_tfidf": "scripts/train_tfidf.py",
    "src.main": "src/main.py",
}


def read_readme() -> str:
    return README_PATH.read_text(encoding="utf-8")


def test_readme_describes_the_current_fraudrakshak_product():
    readme = read_readme()
    assert readme.startswith("# FraudRakshak")
    assert "machine learning-based scam message detection application" in readme
    assert "fraudulent SMS and WhatsApp messages" in readme
    assert "Indian messaging contexts" in readme

    features = (
        "Scam Detection",
        "Kannada-English Message Analysis",
        "Manipulation Tactic Detection",
        "Suspicious Phrase Identification",
        "Confidence Score",
        "Message Explanation",
        "SMS and WhatsApp Integration",
        "Interactive Interface",
    )
    for feature in features:
        assert f"**{feature}:**" in readme, f"README is missing the {feature} feature"


def test_readme_documents_the_current_stack_and_sections():
    readme = read_readme()
    sections = (
        "Features",
        "Technology Stack",
        "Getting Started",
        "SMS and WhatsApp Integration",
        "API Endpoints",
        "Project Structure",
        "Running Tests",
        "License",
    )
    for section in sections:
        assert f"## {section}" in readme, f"README is missing the {section} section"

    technologies = (
        "Python, FastAPI",
        "HTML, CSS, JavaScript",
        "XLM-RoBERTa, TF-IDF, Logistic Regression",
        "SQLite",
        "Twilio",
    )
    for technology in technologies:
        assert technology in readme, f"README is missing the {technology} technology"


def test_readme_setup_commands_point_to_existing_files():
    readme = read_readme()
    assert "https://github.com/AbhiramRajesh334/FraudRakshak.git" in readme
    assert "pip install -r requirements-dev.txt" in readme
    assert (REPO_ROOT / "requirements-dev.txt").is_file()

    for module, relative_path in README_MODULES.items():
        assert f"python -m {module}" in readme, f"README is missing the {module} command"
        assert (REPO_ROOT / relative_path).is_file(), f"documented module is missing: {relative_path}"


def test_readme_api_table_matches_application_routes():
    readme = read_readme()
    documented_routes = {
        (method, path)
        for path, method in re.findall(
            r"^\|\s*`([^`]+)`\s*\|\s*(GET|POST)\s*\|",
            readme,
            flags=re.MULTILINE,
        )
    }
    main_source = (REPO_ROOT / "src" / "main.py").read_text(encoding="utf-8")
    application_routes = {
        (method.upper(), path)
        for method, path in re.findall(r'@app\.(get|post)\("([^"]+)"', main_source)
        if path.startswith("/api/") or path == "/metrics"
    }

    assert documented_routes, "README API table is empty or malformed"
    assert documented_routes == application_routes, "README API table does not match the application routes"


def test_readme_has_no_unmarked_placeholders():
    readme = read_readme()
    assert not re.search(r"\b(?:TODO|TBD|YOUR_[A-Z0-9_]+)\b", readme, flags=re.IGNORECASE)


def test_model_card_numbers_match_the_harness():
    """A model card that quotes stale numbers is worse than no model card."""
    card = (REPO_ROOT / "docs" / "model_card.md").read_text(encoding="utf-8")
    ci_path = REPO_ROOT / "results" / "evaluation_with_ci_aug.json"
    rob_path = REPO_ROOT / "results" / "robustness.json"
    if not (ci_path.is_file() and rob_path.is_file()):
        pytest.skip("no evaluation output present; run the eval scripts first")
    ci = json.loads(ci_path.read_text(encoding="utf-8"))["models"]["xlmr-base-aug"]
    rob = json.loads(rob_path.read_text(encoding="utf-8"))["models"]["xlmr-base-aug"]
    assert f"{ci['f1']:.4f}" in card, "model card F1 is stale"
    assert f"{ci['brier']:.4f}" in card, "model card Brier is stale"
    mean_flip = sum(a["flip_rate"] for a in rob["attacks"].values()) / len(rob["attacks"])
    assert f"{mean_flip:.3f}" in card, "model card flip rate is stale"


def test_docs_state_how_each_number_is_produced():
    doc = (REPO_ROOT / "docs" / "model_comparison.md").read_text(encoding="utf-8")
    assert re.search(r"python -m scripts\.\w+", doc), "model comparison doc quotes no commands"
    assert "does not settle" in doc, "model comparison doc must state what it does not show"
