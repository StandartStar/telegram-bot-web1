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
    prestige: 0,
    prestigeBonus: 0,
    startTime: Date.now(),
    lastSave: Date.now(),
    upgrades: {
        // 👆 Клики
        click: { level: 0, baseCost: 10, costMult: 1.5, power: 1, category: 'click', icon: '👆', name: 'Сила клика', desc: '+1 к клику' },
        double: { level: 0, baseCost: 100, costMult: 1.8, power: 1, category: 'click', icon: '✌️', name: 'Двойной клик', desc: '+1 к клику' },
        mega: { level: 0, baseCost: 1000, costMult: 2.0, power: 5, category: 'click', icon: '💪', name: 'Мега клик', desc: '+5 к клику' },
        ultra: { level: 0, baseCost: 10000, costMult: 2.2, power: 25, category: 'click', icon: '🦾', name: 'Ультра клик', desc: '+25 к клику' },
        hyper: { level: 0, baseCost: 100000, costMult: 2.5, power: 100, category: 'click', icon: '⚡', name: 'Гипер клик', desc: '+100 к клику' },
        cosmic: { level: 0, baseCost: 1000000, costMult: 3.0, power: 500, category: 'click', icon: '🌌', name: 'Космический клик', desc: '+500 к клику' },

        // 🏭 Заводы
        workshop: { level: 0, baseCost: 200, costMult: 1.5, power: 2, category: 'factory', icon: '🔧', name: 'Мастерская', desc: '+2/сек' },
        factory: { level: 0, baseCost: 2000, costMult: 1.6, power: 10, category: 'factory', icon: '🏭', name: 'Завод', desc: '+10/сек' },
        plant: { level: 0, baseCost: 20000, costMult: 1.7, power: 50, category: 'factory', icon: '⚗️', name: 'Химзавод', desc: '+50/сек' },
        refinery: { level: 0, baseCost: 200000, costMult: 1.8, power: 200, category: 'factory', icon: '🛢️', name: 'Нефтезавод', desc: '+200/сек' },
        foundry: { level: 0, baseCost: 2000000, costMult: 2.0, power: 1000, category: 'factory', icon: '🔥', name: 'Металлургия', desc: '+1000/сек' },
        assembly: { level: 0, baseCost: 20000000, costMult: 2.2, power: 5000, category: 'factory', icon: '🤖', name: 'Сборочная', desc: '+5000/сек' },

        // 🌾 Фермы
        farm: { level: 0, baseCost: 100, costMult: 1.4, power: 1, category: 'farm', icon: '🌾', name: 'Ферма', desc: '+1/сек' },
        orchard: { level: 0, baseCost: 800, costMult: 1.5, power: 5, category: 'farm', icon: '🍎', name: 'Сад', desc: '+5/сек' },
        ranch: { level: 0, baseCost: 8000, costMult: 1.6, power: 25, category: 'farm', icon: '🐄', name: 'Ранчо', desc: '+25/сек' },
        vineyard: { level: 0, baseCost: 80000, costMult: 1.7, power: 100, category: 'farm', icon: '🍇', name: 'Виноградник', desc: '+100/сек' },
        plantation: { level: 0, baseCost: 800000, costMult: 1.8, power: 500, category: 'farm', icon: '🌴', name: 'Плантация', desc: '+500/сек' },

        // 🏢 Корпорации
        shop: { level: 0, baseCost: 5000, costMult: 1.7, power: 30, category: 'corp', icon: '🏪', name: 'Магазин', desc: '+30/сек' },
        mall: { level: 0, baseCost: 50000, costMult: 1.8, power: 150, category: 'corp', icon: '🏬', name: 'ТЦ', desc: '+150/сек' },
        bank: { level: 0, baseCost: 500000, costMult: 1.9, power: 750, category: 'corp', icon: '🏦', name: 'Банк', desc: '+750/сек' },
        tech: { level: 0, baseCost: 5000000, costMult: 2.0, power: 3500, category: 'corp', icon: '💻', name: 'IT-компания', desc: '+3500/сек' },
        space: { level: 0, baseCost: 50000000, costMult: 2.2, power: 15000, category: 'corp', icon: '🚀', name: 'Космос', desc: '+15000/сек' },

        // ✨ Бусты
        multiplier: { level: 0, baseCost: 200, costMult: 2.0, power: 0.5, category: 'boost', icon: '✨', name: 'Множитель', desc: '+0.5x ко всему' },
        golden: { level: 0, baseCost: 5000, costMult: 2.5, power: 5, category: 'boost', icon: '👑', name: 'Золотой бонус', desc: '+5x к авто' },
        lucky: { level: 0, baseCost: 25000, costMult: 2.8, power: 0.1, category: 'boost', icon: '🍀', name: 'Удача', desc: '+10% к клику' },
        turbo: { level: 0, baseCost: 100000, costMult: 3.0, power: 1, category: 'boost', icon: '🚀', name: 'Турбо', desc: '+1x ко всему' },
        quantum: { level: 0, baseCost: 1000000, costMult: 3.5, power: 2, category: 'boost', icon: '⚛️', name: 'Квантовый буст', desc: '+2x ко всему' },

        // 🌟 Особые
        super: { level: 0, baseCost: 1000, costMult: 2.5, power: 5, category: 'special', icon: '🚀', name: 'Супер клик', desc: '+5x к клику' },
        diamond: { level: 0, baseCost: 50000, costMult: 3.0, power: 50, category: 'special', icon: '💎', name: 'Алмазный бонус', desc: '+50/сек' },
        legend: { level: 0, baseCost: 500000, costMult: 3.5, power: 250, category: 'special', icon: '🏆', name: 'Легендарный', desc: '+250/сек' },
        mythic: { level: 0, baseCost: 5000000, costMult: 4.0, power: 1000, category: 'special', icon: '🐉', name: 'Мифический', desc: '+1000/сек' },
        divine: { level: 0, baseCost: 50000000, costMult: 5.0, power: 5000, category: 'special', icon: '⚜️', name: 'Божественный', desc: '+5000/сек' }
    }
};

// ===== Загрузка/сохранение =====
function loadState() {
    const saved = localStorage.getItem('clicker_save');
    if (saved) {
        const parsed = JSON.parse(saved);
        // Восстанавливаем уровни
        for (let key in parsed.upgrades) {
            if (state.upgrades[key]) {
                state.upgrades[key].level = parsed.upgrades[key].level || 0;
            }
        }
        state.coins = parsed.coins || 0;
        state.totalCoins = parsed.totalCoins || 0;
        state.totalClicks = parsed.totalClicks || 0;
        state.prestige = parsed.prestige || 0;
        state.prestigeBonus = parsed.prestigeBonus || 0;
        state.startTime = parsed.startTime || Date.now();
        recalcStats();
    }
}

function saveState() {
    state.lastSave = Date.now();
    localStorage.setItem('clicker_save', JSON.stringify(state));
}

function recalcStats() {
    state.clickPower = 1;
    state.autoClick = 0;
    state.multiplier = 1;
    
    for (let key in state.upgrades) {
        const u = state.upgrades[key];
        const bonus = u.level * u.power;
        
        if (u.category === 'click' || key === 'super') {
            state.clickPower += bonus;
        }
        if (u.category === 'auto' || key === 'golden' || key === 'diamond' || key === 'legend' || key === 'mythic' || key === 'divine') {
            state.autoClick += bonus;
        }
        if (u.category === 'boost') {
            state.multiplier += bonus;
        }
    }
    
    // Применяем бонус престижа
    state.multiplier += state.prestigeBonus;
}

// ===== Форматирование чисел =====
function formatNum(n) {
    if (n >= 1e12) return (n / 1e12).toFixed(1) + 'T';
    if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return Math.floor(n).toString();
}

function formatTime(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}д ${hours % 24}ч`;
    if (hours > 0) return `${hours}ч ${minutes % 60}м`;
    if (minutes > 0) return `${minutes}м ${seconds % 60}с`;
    return `${seconds}с`;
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
    
    tg.HapticFeedback.impactOccurred('light');
    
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
    
    recalcStats();
    
    tg.HapticFeedback.notificationOccurred('success');
    saveState();
    updateUI();
}

let currentCategory = 'click';

function renderUpgrades(category) {
    if (category) currentCategory = category;
    
    const container = document.getElementById('upgrades-list');
    const items = Object.entries(state.upgrades)
        .filter(([key, u]) => u.category === currentCategory);
    
    container.innerHTML = items.map(([key, u]) => {
        const cost = getUpgradeCost(key);
        const canBuy = state.coins >= cost;
        return `
            <div class="upgrade-card ${canBuy ? '' : 'disabled'}">
                <div class="upgrade-icon">${u.icon}</div>
                <div class="upgrade-info">
                    <div class="upgrade-name">${u.name}</div>
                    <div class="upgrade-desc">${u.desc}</div>
                    <div class="upgrade-level">Уровень: ${u.level}</div>
                </div>
                <button class="upgrade-buy ${canBuy ? '' : 'disabled'}" onclick="buyUpgrade('${key}')">
                    💰 ${formatNum(cost)}
                </button>
            </div>
        `;
    }).join('');
}

// ===== Вкладки =====
function switchTab(tab, category) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    event.target.classList.add('active');
    
    if (tab === 'shop') {
        document.getElementById('shop-tab').classList.add('active');
        renderUpgrades(category);
    } else {
        document.getElementById('stats-tab').classList.add('active');
    }
}

// ===== Статистика =====
function renderStats() {
    const container = document.getElementById('stats-grid');
    const playTime = Date.now() - state.startTime;
    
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
        <div class="stat-card">
            <div class="stat-value">${formatNum(state.coins)}</div>
            <div class="stat-label">Текущий баланс</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${state.multiplier.toFixed(1)}x</div>
            <div class="stat-label">Множитель</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${state.prestige}</div>
            <div class="stat-label">Престиж</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${formatTime(playTime)}</div>
            <div class="stat-label">Время в игре</div>
        </div>
    `;
}

// ===== Авто-кликер =====
setInterval(() => {
    if (state.autoClick > 0) {
        const gain = (state.autoClick * state.multiplier) / 10;
        state.coins += gain;
        state.totalCoins += gain;
        saveState();
        updateUI();
    }
}, 100);

// ===== Автосохранение =====
setInterval(saveState, 5000);

// ===== Инициализация =====
loadState();
updateUI();
