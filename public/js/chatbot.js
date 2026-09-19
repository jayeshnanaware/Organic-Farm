// =====================================================
// chatbot.js - AI Fertilizer Recommendation Widget
// =====================================================

const STEPS = ['crop', 'soil', 'season', 'stage', 'symptoms'];
const STEP_QUESTIONS = {
    crop:    '🌾 What crop are you growing? (e.g., rice, wheat, maize, vegetables)',
    soil:    '🌍 What type of soil do you have? (black soil / red soil / sandy / clay / loamy / alluvial)',
    season:  '☀️ What is the current season? (kharif / rabi / summer / zaid)',
    stage:   '🌱 What is the growth stage? (germination / vegetative / flowering / fruiting / harvest)',
    symptoms:'⚠️ Any symptoms or problems? (yellow leaves / weak growth / pest damage / or type "none")'
};

let chatState = { step: 0, answers: {}, messages: [] };
let chatOpen = false;

function buildChatbotWidget() {
    const widget = document.createElement('div');
    widget.id = 'chatbot-widget';
    widget.innerHTML = `
        <!-- Toggle Button -->
        <button id="chatbot-toggle" onclick="toggleChat()" title="Fertilizer Advisor">
            <i class="bi bi-robot" id="chatbot-icon"></i>
            <span class="chatbot-badge" id="chatbot-badge" style="display:none;">1</span>
        </button>

        <!-- Chat Window -->
        <div id="chatbot-window" style="display:none;" class="notranslate">
            <div id="chatbot-header">
                <div class="d-flex align-items-center gap-2">
                    <span style="font-size:1.4rem;">🤖</span>
                    <div>
                        <div style="font-weight:700;font-size:0.9rem;">Fertilizer Advisor</div>
                        <div style="font-size:0.72rem;opacity:0.8;">🟢 Step-by-Step Guide</div>
                    </div>
                </div>
                <div class="d-flex gap-2">
                    <button onclick="resetChat()" title="Start over"
                            style="background:rgba(255,255,255,0.15);border:none;color:white;border-radius:6px;padding:0.2rem 0.5rem;cursor:pointer;">
                        <i class="bi bi-arrow-counterclockwise"></i>
                    </button>
                    <button onclick="toggleChat()"
                            style="background:rgba(255,255,255,0.15);border:none;color:white;border-radius:6px;padding:0.2rem 0.5rem;cursor:pointer;">
                        <i class="bi bi-x-lg"></i>
                    </button>
                </div>
            </div>
            <div id="chatbot-messages"></div>
            <div id="chatbot-input-area">
                <div id="chatbot-quick-options"></div>
                <div style="display:flex;gap:0.5rem;padding:0.7rem;">
                    <input type="text" id="chatbot-input" placeholder="Type your answer..."
                           onkeydown="if(event.key==='Enter') sendMessage()"
                           style="flex:1;border:2px solid #e5e7eb;border-radius:8px;padding:0.5rem 0.8rem;font-size:0.9rem;outline:none;">
                    <button onclick="sendMessage()" id="chatbot-send-btn"
                            style="background:linear-gradient(135deg,#1b4332,#40916c);color:white;border:none;border-radius:8px;padding:0.5rem 1rem;cursor:pointer;font-weight:600;">
                        <i class="bi bi-send-fill"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(widget);
    setTimeout(() => {
        document.getElementById('chatbot-badge').style.display = 'flex';
    }, 3000);
}

function toggleChat() {
    chatOpen = !chatOpen;
    const win = document.getElementById('chatbot-window');
    const badge = document.getElementById('chatbot-badge');
    win.style.display = chatOpen ? 'flex' : 'none';
    badge.style.display = 'none';
    if (chatOpen && chatState.messages.length === 0) startChat();
}

function startChat() {
    addBotMessage("🌿 Hello! I'm your <strong>Fertilizer Advisor</strong>.<br>I'll help you find the best organic fertilizer for your crop. Let's start!");
    setTimeout(() => askNextQuestion(), 800);
}

function askNextQuestion() {
    const stepKey = STEPS[chatState.step];
    if (stepKey) {
        addBotMessage(STEP_QUESTIONS[stepKey]);
        showQuickOptions(stepKey);
    }
}

const QUICK_OPTIONS = {
    crop:    ['Rice', 'Wheat', 'Maize', 'Vegetables', 'Fruits', 'Cotton', 'Sugarcane', 'Pulses'],
    soil:    ['Black Soil', 'Red Soil', 'Sandy Soil', 'Clay Soil', 'Loamy Soil', 'Alluvial Soil'],
    season:  ['Kharif', 'Rabi', 'Summer', 'Zaid'],
    stage:   ['Germination', 'Vegetative', 'Flowering', 'Fruiting', 'Harvest'],
    symptoms:['Yellow Leaves', 'Weak Growth', 'Pest Damage', 'Poor Root Growth', 'Leaf Curl', 'None']
};

function showQuickOptions(step) {
    const opts = QUICK_OPTIONS[step] || [];
    const container = document.getElementById('chatbot-quick-options');
    container.innerHTML = opts.map(o =>
        `<button class="chatbot-quick-btn" onclick="selectOption('${o}')">${o}</button>`
    ).join('');
}

function selectOption(val) {
    document.getElementById('chatbot-input').value = val;
    sendMessage();
}

function addBotMessage(html) {
    const msgs = document.getElementById('chatbot-messages');
    const div = document.createElement('div');
    div.className = 'chat-msg bot-msg';
    div.innerHTML = `<div class="msg-bubble bot-bubble">${html}</div>`;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
}

function addUserMessage(text) {
    const msgs = document.getElementById('chatbot-messages');
    const div = document.createElement('div');
    div.className = 'chat-msg user-msg';
    div.innerHTML = `<div class="msg-bubble user-bubble">${text}</div>`;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
}

function addTypingIndicator() {
    const msgs = document.getElementById('chatbot-messages');
    const div = document.createElement('div');
    div.className = 'chat-msg bot-msg';
    div.id = 'typing-indicator';
    div.innerHTML = `<div class="msg-bubble bot-bubble"><span class="typing-dots"><span></span><span></span><span></span></span></div>`;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
}

function removeTypingIndicator() {
    const el = document.getElementById('typing-indicator');
    if (el) el.remove();
}

async function sendMessage() {
    const input = document.getElementById('chatbot-input');
    const val = input.value.trim();
    if (!val) return;

    input.value = '';
    document.getElementById('chatbot-quick-options').innerHTML = '';
    addUserMessage(val);

    const stepKey = STEPS[chatState.step];
    if (stepKey) {
        chatState.answers[stepKey] = val.toLowerCase();
        chatState.step++;

        if (chatState.step < STEPS.length) {
            setTimeout(() => askNextQuestion(), 400);
        } else {
            await getRecommendation();
        }
    }
}

async function getRecommendation() {
    addTypingIndicator();
    const sendBtn = document.getElementById('chatbot-send-btn');
    sendBtn.disabled = true;

    try {
        const res = await fetch('/api/chatbot', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(chatState.answers)
        });
        const data = await res.json();
        removeTypingIndicator();

        if (data.success) {
            renderRecommendations(data);
        } else {
            addBotMessage('❌ Sorry, I could not generate recommendations. Please try again.');
        }
    } catch (e) {
        removeTypingIndicator();
        addBotMessage('❌ Connection error. Please check if the server is running.');
    } finally {
        sendBtn.disabled = false;
    }
}

function renderRecommendations(data) {
    let html = `<div style="font-weight:600;margin-bottom:0.7rem;">✅ ${data.summary || 'Here are my recommendations:'}</div>`;

    if (data.recommendations && data.recommendations.length) {
        html += data.recommendations.map((r, i) => `
            <div style="background:rgba(27,67,50,0.06);border-left:3px solid #40916c;border-radius:6px;padding:0.6rem 0.8rem;margin-bottom:0.5rem;">
                <div style="font-weight:700;color:#1b4332;">${i + 1}. ${r.name}</div>
                <div style="font-size:0.82rem;color:#374151;margin-top:0.2rem;">
                    📦 <strong>Quantity:</strong> ${r.quantity}<br>
                    🔧 <strong>Method:</strong> ${r.method}<br>
                    ⚠️ <strong>Note:</strong> ${r.precaution}
                </div>
            </div>
        `).join('');
    }

    if (data.tips && data.tips.length) {
        html += `<div style="margin-top:0.8rem;padding:0.6rem;background:#fffbeb;border-radius:6px;border:1px solid #fde68a;">
            <strong>💡 Expert Tip:</strong> ${data.tips[0]}
        </div>`;
    }

    html += `<div style="margin-top:0.8rem;text-align:center;">
        <a href="/products.html" style="display:inline-block;background:linear-gradient(135deg,#1b4332,#40916c);
           color:white;padding:0.5rem 1.2rem;border-radius:8px;font-size:0.85rem;font-weight:600;text-decoration:none;">
            🛒 View All Products
        </a>
        <button onclick="resetChat()" style="display:inline-block;background:#f3f4f6;color:#374151;
                border:none;padding:0.5rem 1rem;border-radius:8px;font-size:0.85rem;cursor:pointer;margin-left:0.5rem;">
            🔄 Ask Again
        </button>
    </div>`;

    addBotMessage(html);
}

function resetChat() {
    chatState = { step: 0, answers: {}, messages: [] };
    document.getElementById('chatbot-messages').innerHTML = '';
    document.getElementById('chatbot-quick-options').innerHTML = '';
    document.getElementById('chatbot-input').value = '';
    startChat();
}

// Only build chatbot on specific pages (Products, Admin Dashboard, or Main Home)
document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname.toLowerCase();
    // Enable if URL contains 'dashboard', 'products', or is the main index page
    if (path.includes('dashboard') || path.includes('products') || path === '/' || path.includes('index')) {
        buildChatbotWidget();
    }
});
