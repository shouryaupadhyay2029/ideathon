// DOM Elements
const cursor = document.querySelector('.custom-cursor');
let mouseX = 0;
let mouseY = 0;
let cursorX = 0;
let cursorY = 0;
// Update mouse position
document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    }

);
// Smooth cursor follow
function animateCursor() {
    const speed = 0.6;
    cursorX += (mouseX - cursorX) * speed;
    cursorY += (mouseY - cursorY) * speed;
    cursor.style.left = cursorX + 'px';
    cursor.style.top = cursorY + 'px';
    requestAnimationFrame(animateCursor);
}

animateCursor();
// Hover effects for interactive elements - with cursor border expansion
const interactiveElements = document.querySelectorAll('a, button, .feature-card, input, textarea, p, h1, h2, h3, h4, span');
interactiveElements.forEach(el => {
        // Skip main heading and subtitle
        if (el.classList.contains('main-title') || el.classList.contains('subtitle')) {
            return;
        }

        el.addEventListener('mouseenter', () => {
            const rect = el.getBoundingClientRect();
            const width = rect.width;
            const height = rect.height;

            // Expand cursor to match element size
            cursor.style.width = width + 'px';
            cursor.style.height = height + 'px';
            cursor.classList.add('hover');
        });
        el.addEventListener('mouseleave', () => {
            // Return to normal size
            cursor.style.width = '30px';
            cursor.style.height = '30px';
            cursor.classList.remove('hover');
        });
    }

);
// Click effect
document.addEventListener('mousedown', () => {
        cursor.classList.add('click');
    }

);
document.addEventListener('mouseup', () => {
        cursor.classList.remove('click');
    }

);
// DOM Elements
const messageInput = document.getElementById('messageInput');
const scanBtn = document.getElementById('scanBtn');
const loadingIndicator = document.getElementById('loadingIndicator');
const fullscreenLoader = document.getElementById('fullscreenLoader');
const featureCards = document.querySelectorAll('.feature-card');
// Scan Message Functionality
scanBtn.addEventListener('click', () => {
        const message = messageInput.value.trim();
        if (!message) {
            alert('Please paste a message to scan!');
            return;
        }
        // Add loading state to cursor
        cursor.classList.add('loading');
        // Show loading indicator
        loadingIndicator.classList.add('active');
        // Show fullscreen loader after a short delay
        setTimeout(() => {
            fullscreenLoader.classList.add('active');
        }, 1000);
        // Simulate scanning process
        setTimeout(() => {
            // Hide fullscreen loader
            fullscreenLoader.classList.remove('active');
            // Show scan results
            setTimeout(() => {
                loadingIndicator.classList.remove('active');
                cursor.classList.remove('loading');
                showScanResults(message);
            }, 500);
        }, 4000);
    }

);
// Scan Results Function
function showScanResults(message) {
    // Compute a simple heuristic risk score (0-100)
    const score = computeRiskScore(message);
    const severity = score >= 85 ? 'Critical' : score >= 65 ? 'High' : score >= 35 ? 'Medium' : 'Low';
    const colorMap = { 'Critical': '#ff2e2e', 'High': '#ff8c3b', 'Medium': '#ffd24d', 'Low': '#6f4cff' };

    // Visual background based on severity
    if (score >= 65) {
        document.body.style.background = 'linear-gradient(135deg, #2d0a0f 0%, #1a0f1e 100%)';
        document.body.style.boxShadow = 'inset 0 0 80px rgba(220, 40, 60, 0.12)';
    } else {
        document.body.style.background = 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%)';
        document.body.style.boxShadow = 'none';
    }

    const resultDiv = document.createElement('div');
    resultDiv.className = 'scan-result-popup';
    resultDiv.innerHTML = `
        <div class="result-content">
            <h3>🚨 Scan Result</h3>
            <div class="risk-row">
                <div class="severity-badge" style="background:${colorMap[severity]}">${severity}</div>
                <div class="risk-score">Score: <strong>${score}</strong>/100</div>
            </div>
            <div class="progress"><div class="progress-bar" style="width:${score}%; background:${colorMap[severity]};"></div></div>
            <p class="result-explain"></p>
            <div class="actions">
                <button id="whatNowBtn" class="action-primary">What to do now</button>
                <button id="clickedBtn" class="action-secondary">I already clicked</button>
            </div>
            <div class="helper-actions">
                <button id="copyMsgBtn">Copy message</button>
                <button id="reportBtn">Report</button>
                <button id="closeResultBtn">Close</button>
            </div>
            <div class="guidance" style="display:none;"></div>
        </div>`;

    document.body.appendChild(resultDiv);

    const explain = resultDiv.querySelector('.result-explain');
    if (score >= 65) {
        explain.textContent = 'High likelihood of scam: do NOT interact with links or provide personal data.';
    } else if (score >= 35) {
        explain.textContent = 'Suspicious content detected: be cautious and verify source before interacting.';
    } else {
        explain.textContent = 'Low risk detected, but remain cautious if anything looks unusual.';
    }

    // Button handlers
    const whatNowBtn = resultDiv.querySelector('#whatNowBtn');
    const clickedBtn = resultDiv.querySelector('#clickedBtn');
    const copyMsgBtn = resultDiv.querySelector('#copyMsgBtn');
    const reportBtn = resultDiv.querySelector('#reportBtn');
    const closeResultBtn = resultDiv.querySelector('#closeResultBtn');
    const guidanceEl = resultDiv.querySelector('.guidance');

    whatNowBtn.addEventListener('click', () => showGuidance(guidanceEl, 'before', message));
    clickedBtn.addEventListener('click', () => showGuidance(guidanceEl, 'after', message));
    copyMsgBtn.addEventListener('click', async() => {
        try {
            await navigator.clipboard.writeText(message);
            copyMsgBtn.textContent = 'Copied ✓';
            setTimeout(() => copyMsgBtn.textContent = 'Copy message', 2000);
        } catch (e) {
            alert('Copy failed — please select and copy manually.');
        }
    });
    reportBtn.addEventListener('click', () => {
        window.open('https://www.usa.gov/stop-scams-frauds', '_blank');
    });
    closeResultBtn.addEventListener('click', () => {
        resultDiv.remove();
        document.body.style.background = 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%)';
        document.body.style.boxShadow = 'none';
    });

    // Auto-close only if risk is low
    if (score < 35) {
        setTimeout(() => {
            if (resultDiv.parentElement) {
                resultDiv.remove();
                document.body.style.background = 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%)';
                document.body.style.boxShadow = 'none';
            }
        }, 8000);
    }
}

// Heuristic scoring function
function computeRiskScore(message) {
    let score = 0;
    const lower = message.toLowerCase();
    const urlRegex = /(https?:\/\/|www\.)/i;
    if (urlRegex.test(message)) score += 35;
    if (/\b(urgent|immediately|verify|password|bank|transfer|credit|click here|act now|confirm|account suspension)\b/i.test(lower)) score += 25;
    if (/free|winner|congratulations|claim|prize|lottery/i.test(lower)) score += 15;
    if (/[0-9]{6,}/.test(message)) score += 8;
    if (/[\u2013-\u2014]/.test(message)) score += 3;
    // punctuation spikes
    if ((message.match(/[!\?]{2,}/g) || []).length) score += 5;
    if (message.length < 40 && /http|www|click|verify|password/i.test(lower)) score += 10;
    if (score > 100) score = 100;
    return Math.min(100, Math.round(score));
}

// Guidance rendering
function showGuidance(container, type, message) {
    container.style.display = 'block';
    container.innerHTML = '';
    if (type === 'before') {
        container.innerHTML = `
            <div class="guide-section">
                <h4>If you haven't clicked</h4>
                <ol>
                    <li>Do not click any links or download attachments.</li>
                    <li>Do not reply or provide personal/financial information.</li>
                    <li>Verify sender via an independent channel (official website or phone).</li>
                    <li>Hover over links to inspect URLs; do not trust shortened links.</li>
                    <li>Report the message to your email/app provider and block the sender.</li>
                </ol>
                <div class="guide-actions"><button class="guide-close">Close</button></div>
            </div>`;
    } else {
        container.innerHTML = `
            <div class="guide-section">
                <h4>If you already clicked or entered info</h4>
                <ol>
                    <li>Disconnect: close the page and disconnect device from network if malware suspected.</li>
                    <li>Change passwords for affected accounts immediately; enable 2FA everywhere possible.</li>
                    <li>Contact your bank/financial institution if financial info was shared; monitor transactions.</li>
                    <li>Run a malware scan with a reputable AV and remove any threats.</li>
                    <li>Report the incident to local authorities and the platform where it originated.</li>
                    <li>Collect evidence (screenshots, headers) to help investigations.</li>
                </ol>
                <div class="guide-actions">
                    <button id="copyChecklist">Copy checklist</button>
                    <button class="guide-close">Got it</button>
                </div>
            </div>`;
        const copyBtn = container.querySelector('#copyChecklist');
        copyBtn.addEventListener('click', async() => {
            const checklist = `Disconnect device\nChange passwords + enable 2FA\nContact bank if needed\nRun antivirus scan\nReport to provider & authorities`;
            try {
                await navigator.clipboard.writeText(checklist);
                copyBtn.textContent = 'Copied ✓';
                setTimeout(() => copyBtn.textContent = 'Copy checklist', 2000);
            } catch (e) {
                alert('Copy failed — please copy manually.');
            }
        });
    }
    const closeBtns = container.querySelectorAll('.guide-close');
    closeBtns.forEach(b => b.addEventListener('click', () => (container.style.display = 'none')));
}

// Feature Card Interactions
// Disabled: featureCards popup on click
// featureCards.forEach(card => {
//         card.addEventListener('click', () => {
//             const feature = card.getAttribute('data-feature');
//             handleFeatureClick(feature);
//         });
//     }
// );
// Handle Feature Card Clicks
function handleFeatureClick(feature) {
    let message = '';
    switch (feature) {
        case 'history':
            message = 'Scan History feature - View all your previous scans and their results.';
            break;
        case 'community':
            message = 'Community Reports - See what scams others have reported and share your findings.';
            break;
        case 'about':
            message = 'About Sentinel Scan - A project created for the Delhi AI Grind Ideathon to help detect and prevent scams using AI.';
            break;
        case 'premium':
            message = 'Premium Features - Get advanced scanning, real-time alerts, and more with Sentinel Pro!';
            break;
    }
    showFeatureInfo(message);
}

// Show Feature Information
function showFeatureInfo(message) {
    const infoDiv = document.createElement('div');
    infoDiv.className = 'feature-info-popup';
    infoDiv.innerHTML = ` <div class="info-content"><p>$ {
        message
    }
    </p><button onclick="this.parentElement.parentElement.remove()">Got it!</button></div>`;
    document.body.appendChild(infoDiv);
    setTimeout(() => {
        if (infoDiv.parentElement) {
            infoDiv.style.animation = 'slideDown 0.3s ease';
            setTimeout(() => infoDiv.remove(), 300);
        }
    }, 5000);
}

// Clear input on escape key
document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            messageInput.value = '';
            messageInput.focus();
        }
    }

);
// Add enter key support for scanning
messageInput.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            scanBtn.click();
        }
    }

);
// Rotating placeholder
let placeholderIndex = 0;
const placeholders = ["Paste your suspicious message here...",
    "Got a weird email? Check it here...",
    "Suspicious text? Scan it now...",
    "Protect yourself from scams..."
];
setInterval(() => {
        if (!messageInput.value) {
            placeholderIndex = (placeholderIndex + 1) % placeholders.length;
            messageInput.placeholder = placeholders[placeholderIndex];
        }
    }

    , 5000);
// Console greeting
console.log('%c🛡️ Sentinel Scan', 'color: #6f4cff; font-size: 24px; font-weight: bold;');
console.log('%cGraveyard of Scammers', 'color: #888; font-size: 14px;');
console.log('%cCreated for Delhi AI Grind Ideathon', 'color: #6f4cff; font-size: 12px;');
console.log('%cScan your messages, stay safe!', 'color: #888; font-size: 12px;');