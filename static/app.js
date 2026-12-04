const EXAMPLES = [
    {
        label: "Kannada Scam",
        text: "ತುರ್ತು ಸೂಚನೆ! ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆಯನ್ನು ಇಂದು ನಿರ್ಬಂಧಿಸಲಾಗುತ್ತದೆ. ತಕ್ಷಣವೇ ನಿಮ್ಮ KYC ವಿವರಗಳನ್ನು ನವೀಕರಿಸಲು ಈ ಲಿಂಕ್ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ: http://fake-bank-verify.com. ನೀವು ವಿವರಗಳನ್ನು ನವೀಕರಿಸದಿದ್ದರೆ, ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆಯನ್ನು ಅಮಾನತುಗೊಳಿಸಲಾಗುತ್ತದೆ.",
        lang: "Kannada"
    },
    {
        label: "English Scam",
        text: "URGENT! Your bank account will be blocked today. Verify your KYC immediately by clicking this link: http://fake-bank-verify.com. Failure to update will result in account suspension.",
        lang: "English"
    },
    {
        label: "Romanized Kannada Scam",
        text: "Nimma bank account ivattu block agutte. KYC update madi, ee link click madi: http://fake-bank-verify.com. Illandre nimma account suspend agutte.",
        lang: "Kannada"
    },
    {
        label: "Actual Bank Message",
        text: "Dear Customer, your account ending in 4521 has been credited with Rs. 5,000 on 04-Dec-2026. Thank you for banking with us.",
        lang: "Legit"
    }
];
let currentMessageId = null;
let tacticChartInstance = null;
let langChartInstance = null;
document.addEventListener("DOMContentLoaded", () => {
    initializeTheme();
    populateExamples();
    fetchStatsAndRenderCharts();
});
function initializeTheme() {
    const savedTheme = localStorage.getItem("scamshield-theme");
    applyTheme(savedTheme === "light" ? "light" : "dark", false);
}
function toggleTheme() {
    const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    applyTheme(nextTheme);
}
function applyTheme(theme, persist = true) {
    document.documentElement.dataset.theme = theme;
    if (persist) {
        localStorage.setItem("scamshield-theme", theme);
    }

    const toggle = document.getElementById("theme-toggle");
    const label = document.getElementById("theme-toggle-label");
    if (toggle && label) {
        toggle.setAttribute("aria-checked", String(theme === "dark"));
        label.textContent = theme === "dark" ? "Dark mode" : "Light mode";
    }
    updateChartsForTheme();
}
function getThemeValue(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
function populateExamples() {
    const container = document.getElementById("example-container");
    container.innerHTML = "";
    
    EXAMPLES.forEach(ex => {
        const pill = document.createElement("button");
        pill.className = "example-pill";
        pill.textContent = ex.label;
        pill.onclick = () => {
            document.getElementById("message-input").value = ex.text;
            document.getElementById("message-input").focus();
        };
        container.appendChild(pill);
    });
}
async function pasteFromClipboard() {
    try {
        const text = await navigator.clipboard.readText();
        if (text) {
            document.getElementById("message-input").value = text;
        }
    } catch (err) {
        console.error("Failed to read clipboard: ", err);
    }
}
function clearInput() {
    document.getElementById("message-input").value = "";
    const resContainer = document.getElementById("result-container");
    const resDetails = document.getElementById("result-details");
    const emptyState = document.getElementById("result-empty-state");
    
    resContainer.className = "card result-card empty";
    resDetails.classList.add("hide");
    emptyState.classList.remove("hide");
    currentMessageId = null;
}
async function submitAnalysis() {
    const text = document.getElementById("message-input").value.trim();
    if (!text) return;
    
    const submitBtn = document.getElementById("analyze-submit-btn");
    const btnText = document.getElementById("btn-text");
    const btnSpinner = document.getElementById("btn-spinner");
    
    submitBtn.disabled = true;
    btnText.style.opacity = "0.5";
    btnSpinner.style.display = "block";
    try {
        const response = await fetch("/api/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text })
        });
        
        if (!response.ok) {
            throw new Error(`API error: ${response.statusText}`);
        }
        
        const data = await response.json();
        renderResults(text, data);
    } catch (err) {
        console.error("Analysis failed:", err);
        alert("Failed to analyze message. Make sure the backend server is running.");
    } finally {
        submitBtn.disabled = false;
        btnText.style.opacity = "1";
        btnSpinner.style.display = "none";
    }
}
function renderResults(originalText, data) {
    currentMessageId = data.message_id;
    
    const resContainer = document.getElementById("result-container");
    const emptyState = document.getElementById("result-empty-state");
    const resDetails = document.getElementById("result-details");
    
    emptyState.classList.add("hide");
    resDetails.classList.remove("hide");
    
    const isScam = data.label === "scam";
    resContainer.className = `card result-card ${isScam ? 'border-scam' : 'border-safe'}`;
    
    const riskBadge = document.getElementById("risk-badge");
    riskBadge.textContent = isScam ? "SCAM FLAGGED" : "SAFE / TRUSTED";
    riskBadge.className = `badge ${isScam ? 'scam' : 'safe'}`;
    
    const langBadge = document.getElementById("meta-lang-badge");
    langBadge.textContent = `Language: ${data.language_detected} (Script: ${data.script_type})`;
    
    document.getElementById("msg-id-display").textContent = `ID: ${data.message_id.substring(0, 8)}`;
    
    const meterPercentage = document.getElementById("scam-percentage");
    const meterBar = document.getElementById("scam-meter-bar");
    const pct = Math.round(data.scam_probability * 100);
    
    meterPercentage.textContent = `${pct}%`;
    meterBar.style.width = `${pct}%`;
    
    if (pct < 30) {
        meterBar.style.backgroundColor = "var(--color-safe)";
    } else if (pct < 70) {
        meterBar.style.backgroundColor = "var(--color-warning)";
    } else {
        meterBar.style.backgroundColor = "var(--color-danger)";
    }
    const tacticsSection = document.getElementById("detected-tactics-section");
    const tacticGrid = document.getElementById("tactic-grid");
    tacticGrid.innerHTML = "";
    
    if (isScam && data.tactics && data.tactics.length > 0) {
        tacticsSection.classList.remove("hide");
        
        data.tactics.forEach(t => {
            const pill = document.createElement("div");
            pill.className = "tactic-pill";
            
            const tacticTitle = t.tactic.replace("_", " ").toUpperCase();
            
            pill.innerHTML = `
                <div class="tactic-name-area">
                    <svg class="tactic-bullet-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                    <div>
                        <div class="tactic-name">${escapeHtml(tacticTitle)}</div>
                        <div class="tactic-trigger">Evidence: "${escapeHtml(t.evidence)}"</div>
                    </div>
                </div>
                <div class="tactic-confidence">Conf: ${Math.round(t.confidence * 100)}%</div>
            `;
            tacticGrid.appendChild(pill);
        });
    } else {
        tacticsSection.classList.add("hide");
    }
    
    // NOTE: the message text and the evidence spans come from the sender, so they are
    // HTML-escaped before any markup is added. Escaping first means the <mark> tags
    // below are the only markup in the output and nothing a sender wrote can execute.
    let highlightedText = escapeHtml(originalText);
    if (isScam && data.tactics) {
        // Sort evidence by length descending to avoid nested replacement issues
        const uniqueEvidence = [...new Set(data.tactics.map(t => t.evidence))]
            .filter(e => e && e !== "suspicious phrasing")
            .sort((a, b) => b.length - a.length);
        uniqueEvidence.forEach(ev => {
            try {
                // Case-insensitive regex highlighting match against the escaped text
                const escaped = escapeHtml(ev);
                const regex = new RegExp(`(${escapeRegExp(escaped)})`, 'gi');
                highlightedText = highlightedText.replace(regex, "<mark>$1</mark>");
            } catch (e) {
                console.error("Regex highlight error: ", e);
            }
        });
    }
    const expBox = document.getElementById("explanation-box");
    expBox.innerHTML = `
        <p class="highlighted-msg-preview"><strong>Input Preview:</strong> <em>${highlightedText}</em></p>
        <div class="explanation-paragraphs">
            ${escapeHtml(data.explanation).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>")}
        </div>
    `;
    resetFeedbackButtons();
}
function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function escapeHtml(string) {
    return String(string ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
async function sendFeedback(correction) {
    if (!currentMessageId) return;
    
    const legitBtn = document.querySelector(".feedback-legit");
    const scamBtn = document.querySelector(".feedback-scam");
    
    legitBtn.disabled = true;
    scamBtn.disabled = true;
    
    try {
        const response = await fetch("/api/feedback", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message_id: currentMessageId,
                user_correction: correction
            })
        });
        
        if (response.ok) {
            showToast(`Feedback logged: marked as ${correction}`);
            if (correction === "legit") {
                legitBtn.classList.add("active-feedback");
                legitBtn.textContent = "Safe Logged";
            } else {
                scamBtn.classList.add("active-feedback");
                scamBtn.textContent = "Scam Logged";
            }
        } else {
            showToast("Could not record feedback. Please try again.");
            legitBtn.disabled = false;
            scamBtn.disabled = false;
        }
    } catch (err) {
        console.error("Feedback failed:", err);
        showToast("Could not record feedback. Please try again.");
        legitBtn.disabled = false;
        scamBtn.disabled = false;
    }
}
function resetFeedbackButtons() {
    const legitBtn = document.querySelector(".feedback-legit");
    const scamBtn = document.querySelector(".feedback-scam");
    
    legitBtn.disabled = false;
    scamBtn.disabled = false;
    legitBtn.classList.remove("active-feedback");
    scamBtn.classList.remove("active-feedback");
    
    legitBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="f-icon"><path d="M22 11.08V12a10 10 0 11-5.93-9.14M22 4L12 14.01l-3-3"/></svg>
        Mark as Safe
    `;
    scamBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="f-icon"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01"/></svg>
        Mark as Scam
    `;
}
function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    
    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}
function switchTab(tabName) {
    const buttons = document.querySelectorAll(".nav-btn");
    buttons.forEach(btn => btn.classList.remove("active"));
    
    const activeBtn = document.getElementById(`tab-${tabName}-btn`);
    if (activeBtn) activeBtn.classList.add("active");
    
    const panels = document.querySelectorAll(".tab-panel");
    panels.forEach(panel => panel.classList.remove("active"));
    
    const activePanel = document.getElementById(`tab-${tabName}`);
    if (activePanel) activePanel.classList.add("active");
    
    if (tabName === "stats") {
        fetchStatsAndRenderCharts();
    }
}
async function fetchStatsAndRenderCharts() {
    try {
        const response = await fetch("/api/stats");
        if (!response.ok) return;
        
        const stats = await response.json();
        
        document.getElementById("stat-total").textContent = stats.total_analyzed || 0;
        document.getElementById("stat-scams").textContent = (stats.label_distribution && stats.label_distribution.scam) || 0;
        document.getElementById("stat-legit").textContent = (stats.label_distribution && stats.label_distribution.legit) || 0;
        if (stats.source_distribution) {
            document.getElementById("stat-web").textContent = stats.source_distribution.web || 0;
            document.getElementById("stat-sms").textContent = stats.source_distribution.sms || 0;
        }
        
        renderTacticChart(stats.tactic_distribution || {});
        
        renderLanguageChart(stats.language_distribution || {});
    } catch (err) {
        console.error("Failed to load dashboard statistics:", err);
    }
}
function renderTacticChart(data) {
    const ctx = document.getElementById("tacticChart").getContext("2d");
    
    const labels = Object.keys(data);
    const counts = Object.values(data);
    
    const displayLabels = labels.length > 0 ? labels : ["Urgency", "Authority Impersonation", "False Reward", "Loss Aversion", "Phishing", "Suspicious Link"];
    const displayCounts = counts.length > 0 ? counts : [0, 0, 0, 0, 0, 0];
    
    if (tacticChartInstance) {
        tacticChartInstance.destroy();
    }
    
    tacticChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: displayLabels,
            datasets: [{
                label: 'Occurrences',
                data: displayCounts,
                backgroundColor: 'rgba(239, 68, 68, 0.45)',
                borderColor: '#ef4444',
                borderWidth: 1.5,
                borderRadius: 4
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    grid: { color: getThemeValue("--chart-grid-color") },
                    ticks: { color: getThemeValue("--text-secondary"), precision: 0 }
                },
                y: {
                    grid: { display: false },
                    ticks: { color: getThemeValue("--text-secondary"), font: { family: 'Inter', size: 11 } }
                }
            }
        }
    });
}
function renderLanguageChart(data) {
    const ctx = document.getElementById("langChart").getContext("2d");
    
    const labels = Object.keys(data);
    const counts = Object.values(data);
    
    const displayLabels = labels.length > 0 ? labels : ["English", "Hindi", "Tamil", "Telugu", "Bengali"];
    const displayCounts = counts.length > 0 ? counts : [0, 0, 0, 0, 0];
    
    if (langChartInstance) {
        langChartInstance.destroy();
    }
    
    const colors = [
        '#3b82f6',  // Blue
        '#06b6d4',  // Cyan
        '#10b981',  // Green
        '#f59e0b',  // Amber
        '#8b5cf6'   // Violet
    ];
    
    langChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: displayLabels,
            datasets: [{
                data: displayCounts,
                backgroundColor: colors.slice(0, displayLabels.length),
                borderColor: getThemeValue("--bg-main"),
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: getThemeValue("--text-secondary"),
                        font: { family: 'Inter', size: 11 }
                    }
                }
            },
            cutout: '65%'
        }
    });
}
function updateChartsForTheme() {
    const textColor = getThemeValue("--text-secondary");
    const gridColor = getThemeValue("--chart-grid-color");
    const backgroundColor = getThemeValue("--bg-main");

    if (tacticChartInstance) {
        tacticChartInstance.options.scales.x.grid.color = gridColor;
        tacticChartInstance.options.scales.x.ticks.color = textColor;
        tacticChartInstance.options.scales.y.ticks.color = textColor;
        tacticChartInstance.update();
    }
    if (langChartInstance) {
        langChartInstance.options.plugins.legend.labels.color = textColor;
        langChartInstance.data.datasets[0].borderColor = backgroundColor;
        langChartInstance.update();
    }
}
