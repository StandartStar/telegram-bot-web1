const tg = window.Telegram.WebApp;
tg.expand();
tg.setHeaderColor('secondary_bg_color');

// ===== Игровое состояние =====
let state = {
    coins: 0,
    totalCoins: 0,
    totalClicks: 0,
    clickPower: 1,
    autoClick: 0,
    multiplier: 1,
    upgrades: {
        click: { level: 0, baseCost: 10, costMult: 1.5, power: 1 },
        auto: { level: 0, baseCost: 50, costMult: 1.6, power: 1 },
        multiplier: { level: 0, baseCost: 200, costMult: 2.0, power: 0.5 },
        super: { level: 0, baseCost: 1000, costMult: 2.5, power: 5 },
        golden: { level: 0, baseCost: 5000, costMult: 3.0, power: 25 }
    }
};

// ===== Загрузка/сохранение =====
function loadState() {
    const saved = localStorage.getItem('clicker_save');
    if (saved) {
        const parsed = JSON.parse(saved);
        state = { ...state, ...parsed };
    }
}

function saveState() {
    localStorage.setItem('clicker_save', JSON.stringify(state));
}

// ===== Форматирование чисел =====
function formatNum(n) {
    if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return Math.floor(n).toString();
}

// ===== Обновление UI =====
function updateUI() {
    document.getElementById('score').textContent = formatNum(state.coins);
    const perSec = (state.autoClick * state.multiplier).toFixed(1);
    document.getElementById('per-second').textContent = `${perSec}/сек`;
    document.getElementById('click-value').textContent = formatNum(state.clickPower * state.multiplier);
    renderUpgrades();
    renderStats();
}

// ===== Клик =====
function doClick(e) {
    const gain = state.clickPower * state.multiplier;
    state.coins += gain;
    state.totalCoins += gain;
    state.totalClicks++;
    
    // Вибрация
    tg.HapticFeedback.impactOccurred('light');
    
    // Всплывающее число
    if (e) {
        const btn = document.getElementById('click-btn');
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        showFloatingNumber(x, y, gain);
    }
    
    saveState();
    updateUI();
}

function showFloatingNumber(x, y, value) {
    const num = document.createElement('div');
    num.className = 'floating-number';
    num.textContent = '+' + formatNum(value);
    num.style.left = x + 'px';
    num.style.top = y + 'px';
    document.getElementById('click-btn').appendChild(num);
    setTimeout(() => num.remove(), 1000);
}

// ===== Магазин =====
function getUpgradeCost(key) {
    const u = state.upgrades[key];
    return Math.floor(u.baseCost * Math.pow(u.costMult, u.level));
}

function buyUpgrade(key) {
    const cost = getUpgradeCost(key);
    if (state.coins < cost) return;
    
    state.coins -= cost;
    state.upgrades[key].level++;
    
    // Применяем эффект
    switch(key) {
        case 'click':
            state.clickPower += state.upgrades[key].power;
            break;
        case 'auto':
            state.autoClick += state.upgrades[key].power;
            break;
        case 'multiplier':
            state.multiplier += state.upgrades[key].power;
            break;
        case 'super':
            state.clickPower += state.upgrades[key].power * state.multiplier;
            break;
        case 'golden':
            state.autoClick += state.upgrades[key].power * state.multiplier;
            break;
    }
    
    tg.HapticFeedback.notificationOccurred('success');
    saveState();
    updateUI();
}

function renderUpgrades() {
    const container = document.getElementById('upgrades-list');
    const items = [
        { key: 'click', icon: '👆', name: 'Сила клика', desc: '+1 к клику' },
        { key: 'auto', icon: '⚡', name: 'Авто-кликер', desc: '+1/сек' },
        { key: 'multiplier', icon: '✨', name: 'Множитель', desc: '+1x ко всему' },
        { key: 'super', icon: '🚀', name: 'Супер клик', desc: '+5x к клику' },
        { key: 'golden', icon: '👑', name: 'Золотой бонус', desc: '+25/сек' }
    ];
    
    container.innerHTML = items.map(item => {
        const cost = getUpgradeCost(item.key);
        const canBuy = state.coins >= cost;
        const u = state.upgrades[item.key];
        return `
            <div class="upgrade-card ${canBuy ? '' : 'disabled'}">
                <div class="upgrade-icon">${item.icon}</div>
                <div class="upgrade-info">
                    <div class="upgrade-name">${item.name}</div>
                    <div class="upgrade-desc">${item.desc}</div>
                    <div class="upgrade-level">Уровень: ${u.level}</div>
                </div>
                <button class="upgrade-buy ${canBuy ? '' : 'disabled'}" onclick="buyUpgrade('${item.key}')">
                    💰 ${formatNum(cost)}
                </button>
            </div>
        `;
    }).join('');
}

// ===== Статистика =====
function renderStats() {
    const container = document.getElementById('stats-grid');
    container.innerHTML = `
        <div class="stat-card">
            <div class="stat-value">${formatNum(state.totalCoins)}</div>
            <div class="stat-label">Всего заработано</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${state.totalClicks}</div>
            <div class="stat-label">Всего кликов</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${formatNum(state.clickPower * state.multiplier)}</div>
            <div class="stat-label">Сила клика</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${(state.autoClick * state.multiplier).toFixed(1)}</div>
            <div class="stat-label">В секунду</div>
        </div>
    `;
}

// ===== Вкладки =====
function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(tab + '-tab').classList.add('active');
}

// ===== Авто-кликер =====
setInterval(() => {
    if (state.autoClick > 0) {
        const gain = state.autoClick * state.multiplier / 10;
        state.coins += gain;
        state.totalCoins += gain;
        saveState();
        updateUI();
    }
}, 100);

// ===== Инициализация =====
loadState();
updateUI();
