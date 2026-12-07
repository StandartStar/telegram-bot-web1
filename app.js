const tg = window.Telegram.WebApp;
tg.expand();
tg.setHeaderColor('secondary_bg_color');

// --- Navigation ---
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const screen = document.getElementById(id);
    screen.classList.add('active');
    screen.style.animation = 'none';
    setTimeout(() => screen.style.animation = '', 10);
}

function goToMenu() {
    showScreen('menu');
}

function startGame(game) {
    tg.HapticFeedback.impactOccurred('light');
    showScreen(game);
    if (game === 'ttt') initTTT();
    if (game === 'memory') initMemory();
    if (game === 'guess') initGuess();
    if (game === 'bulls') initBulls();
    if (game === 'rps') initRPS();
}

// --- Угадай число ---
let guessSecret, guessAttempts;

function initGuess() {
    guessSecret = Math.floor(Math.random() * 100) + 1;
    guessAttempts = 7;
    document.getElementById('guess-hint').textContent = 'Я загадал число от 1 до 100';
    document.getElementById('guess-result').textContent = '';
    document.getElementById('guess-result').className = 'result';
    updateGuessAttempts();
    document.getElementById('guess-input').value = '';
    document.getElementById('guess-input').disabled = false;
}

function updateGuessAttempts() {
    document.getElementById('guess-attempts').textContent = `Попыток осталось: ${guessAttempts}`;
}

function makeGuess() {
    const input = document.getElementById('guess-input');
    const guess = parseInt(input.value);
    const result = document.getElementById('guess-result');

    if (isNaN(guess) || guess < 1 || guess > 100) {
        result.textContent = 'Введи число от 1 до 100!';
        result.className = 'result error';
        tg.HapticFeedback.notificationOccurred('error');
        return;
    }

    guessAttempts--;
    updateGuessAttempts();

    if (guess === guessSecret) {
        result.textContent = `🎉 Угадал за ${7 - guessAttempts} попыток!`;
        result.className = 'result success';
        tg.HapticFeedback.notificationOccurred('success');
        input.disabled = true;
    } else if (guessAttempts === 0) {
        result.textContent = `😔 Не угадал. Число: ${guessSecret}`;
        result.className = 'result error';
        tg.HapticFeedback.notificationOccurred('error');
        input.disabled = true;
    } else {
        const diff = Math.abs(guess - guessSecret);
        const hint = guess < guessSecret ? '📈 Больше' : '📉 Меньше';
        const temp = diff < 10 ? '🔥 Горячо!' : diff < 25 ? '🌡️ Тепло' : '❄️ Холодно';
        result.textContent = `${hint} ${temp}`;
        result.className = diff < 10 ? 'result warning' : 'result';
        tg.HapticFeedback.impactOccurred('light');
    }

    input.value = '';
    input.focus();
}

// --- Камень-ножницы-бумага ---
const rpsChoices = ['камень', 'ножницы', 'бумага'];
const rpsEmoji = { камень: '🪨', ножницы: '✂️', бумага: '📄' };

function initRPS() {
    document.getElementById('player-choice').textContent = '❓';
    document.getElementById('bot-choice').textContent = '❓';
    document.getElementById('player-choice').style.transform = 'scale(1)';
    document.getElementById('bot-choice').style.transform = 'scale(1)';
    document.getElementById('rps-result').textContent = '';
    document.getElementById('rps-result').className = 'result';
}

function playRPS(choice) {
    const botChoice = rpsChoices[Math.floor(Math.random() * 3)];
    const playerIcon = document.getElementById('player-choice');
    const botIcon = document.getElementById('bot-choice');
    
    playerIcon.textContent = rpsEmoji[choice];
    botIcon.textContent = rpsEmoji[botChoice];
    
    // Анимация
    playerIcon.style.transform = 'scale(1.2)';
    botIcon.style.transform = 'scale(1.2)';
    setTimeout(() => {
        playerIcon.style.transform = 'scale(1)';
        botIcon.style.transform = 'scale(1)';
    }, 200);

    const result = document.getElementById('rps-result');

    if (choice === botChoice) {
        result.textContent = '🤝 Ничья!';
        result.className = 'result warning';
        tg.HapticFeedback.impactOccurred('medium');
    } else if (
        (choice === 'камень' && botChoice === 'ножницы') ||
        (choice === 'ножницы' && botChoice === 'бумага') ||
        (choice === 'бумага' && botChoice === 'камень')
    ) {
        result.textContent = '🎉 Ты победил!';
        result.className = 'result success';
        tg.HapticFeedback.notificationOccurred('success');
    } else {
        result.textContent = '😔 Бот победил';
        result.className = 'result error';
        tg.HapticFeedback.notificationOccurred('error');
    }
}

// --- Крестики-нолики ---
let tttBoard, tttTurn, tttGameOver;

function initTTT() {
    tttBoard = Array(9).fill('');
    tttTurn = 'X';
    tttGameOver = false;
    document.getElementById('ttt-result').textContent = '';
    document.getElementById('ttt-result').className = 'result';
    renderTTT();
}

function renderTTT() {
    const board = document.getElementById('ttt-board');
    board.innerHTML = '';
    tttBoard.forEach((cell, i) => {
        const btn = document.createElement('button');
        btn.className = `ttt-cell ${cell.toLowerCase()}`;
        btn.textContent = cell === 'X' ? '❌' : cell === 'O' ? '⭕' : '';
        btn.onclick = () => tttMove(i);
        board.appendChild(btn);
    });
}

function tttMove(i) {
    if (tttBoard[i] || tttTurn !== 'X' || tttGameOver) return;

    tttBoard[i] = 'X';
    renderTTT();
    tg.HapticFeedback.impactOccurred('light');

    if (checkTTTWin('X')) {
        endTTT('🎉 Ты победил!', 'success');
        return;
    }
    if (tttBoard.every(c => c)) {
        endTTT('🤝 Ничья!', 'warning');
        return;
    }

    tttTurn = 'O';
    setTimeout(botTTTMove, 400);
}

function botTTTMove() {
    let bestScore = -Infinity, bestMove = -1;
    for (let i = 0; i < 9; i++) {
        if (!tttBoard[i]) {
            tttBoard[i] = 'O';
            const score = minimax(tttBoard, 0, false);
            tttBoard[i] = '';
            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
    }
    tttBoard[bestMove] = 'O';
    renderTTT();

    if (checkTTTWin('O')) {
        endTTT('😔 Бот победил!', 'error');
    } else if (tttBoard.every(c => c)) {
        endTTT('🤝 Ничья!', 'warning');
    } else {
        tttTurn = 'X';
    }
}

function minimax(board, depth, isMax) {
    if (checkTTTWin('O')) return 10 - depth;
    if (checkTTTWin('X')) return depth - 10;
    if (board.every(c => c)) return 0;

    if (isMax) {
        let best = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (!board[i]) {
                board[i] = 'O';
                best = Math.max(best, minimax(board, depth + 1, false));
                board[i] = '';
            }
        }
        return best;
    } else {
        let best = Infinity;
        for (let i = 0; i < 9; i++) {
            if (!board[i]) {
                board[i] = 'X';
                best = Math.min(best, minimax(board, depth + 1, true));
                board[i] = '';
            }
        }
        return best;
    }
}

function checkTTTWin(player) {
    const lines = [
        [0,1,2],[3,4,5],[6,7,8],
        [0,3,6],[1,4,7],[2,5,8],
        [0,4,8],[2,4,6]
    ];
    return lines.some(([a,b,c]) =>
        tttBoard[a] === player && tttBoard[b] === player && tttBoard[c] === player
    );
}

function endTTT(text, cls) {
    tttGameOver = true;
    const result = document.getElementById('ttt-result');
    result.textContent = text;
    result.className = `result ${cls}`;
    if (cls === 'success') tg.HapticFeedback.notificationOccurred('success');
    else if (cls === 'error') tg.HapticFeedback.notificationOccurred('error');
    else tg.HapticFeedback.impactOccurred('medium');
}

// --- Мемори ---
const memoryEmojis = ['🍎','🍊','🍋','🍇','🍓','🍒','🥝','🍑','🫐','🍌','🥭','🍍'];
let memoryCards, memoryFlipped, memoryMoves, memoryPairs, memoryLocked;

function initMemory() {
    const picked = memoryEmojis.sort(() => Math.random() - 0.5).slice(0, 6);
    memoryCards = [...picked, ...picked].sort(() => Math.random() - 0.5);
    memoryFlipped = Array(12).fill(false);
    memoryMoves = 0;
    memoryPairs = 0;
    memoryLocked = false;
    document.getElementById('memory-moves').textContent = '0';
    document.getElementById('memory-pairs').textContent = '0';
    document.getElementById('memory-result').textContent = '';
    renderMemory();
}

function renderMemory() {
    const board = document.getElementById('memory-board');
    board.innerHTML = '';
    memoryCards.forEach((emoji, i) => {
        const card = document.createElement('div');
        card.className = `memory-card ${memoryFlipped[i] ? 'flipped' : ''} ${memoryFlipped[i] ? 'matched' : ''}`;
        card.textContent = memoryFlipped[i] ? emoji : '?';
        card.onclick = () => flipMemory(i);
        board.appendChild(card);
    });
}

function flipMemory(i) {
    if (memoryLocked || memoryFlipped[i]) return;

    memoryFlipped[i] = true;
    renderMemory();
    tg.HapticFeedback.impactOccurred('light');

    const first = memoryFlipped.findIndex((f, idx) => f && idx !== i);
    if (first === -1) {
        memoryFlipped[i] = false;
        renderMemory();
        return;
    }

    memoryMoves++;
    document.getElementById('memory-moves').textContent = memoryMoves;
    memoryLocked = true;

    if (memoryCards[first] === memoryCards[i]) {
        memoryPairs++;
        document.getElementById('memory-pairs').textContent = memoryPairs;
        memoryLocked = false;
        tg.HapticFeedback.notificationOccurred('success');

        if (memoryPairs === 6) {
            const result = document.getElementById('memory-result');
            result.textContent = `🎉 Все пары за ${memoryMoves} ходов!`;
            result.className = 'result success';
        }
    } else {
        setTimeout(() => {
            memoryFlipped[first] = false;
            memoryFlipped[i] = false;
            renderMemory();
            memoryLocked = false;
        }, 600);
    }
}

// --- Быки и коровы ---
let bullsSecret, bullsCount;

function initBulls() {
    const digits = '0123456789'.split('').sort(() => Math.random() - 0.5);
    bullsSecret = digits.slice(0, 4).join('');
    bullsCount = 0;
    document.getElementById('bulls-hint').textContent = 'Я загадал 4 разные цифры';
    document.getElementById('bulls-result').textContent = '';
    document.getElementById('bulls-result').className = 'result';
    document.getElementById('bulls-guesses').innerHTML = '';
    document.getElementById('bulls-input').value = '';
    document.getElementById('bulls-input').disabled = false;
}

function makeBullsGuess() {
    const input = document.getElementById('bulls-input');
    const guess = input.value;

    if (guess.length !== 4 || isNaN(guess) || new Set(guess).size !== 4) {
        document.getElementById('bulls-result').textContent = 'Нужны 4 разные цифры!';
        document.getElementById('bulls-result').className = 'result error';
        tg.HapticFeedback.notificationOccurred('error');
        return;
    }

    bullsCount++;
    let bulls = 0, cows = 0;
    for (let i = 0; i < 4; i++) {
        if (guess[i] === bullsSecret[i]) bulls++;
        else if (bullsSecret.includes(guess[i])) cows++;
    }

    const list = document.getElementById('bulls-guesses');
    const item = document.createElement('div');
    item.className = 'guess-item';
    item.innerHTML = `
        <span>${guess}</span>
        <span>
            <span class="bulls-count">🐂${bulls}</span>
            <span class="cows-count">🐄${cows}</span>
        </span>
    `;
    list.prepend(item);

    const result = document.getElementById('bulls-result');
    if (bulls === 4) {
        result.textContent = `🎉 Угадал за ${bullsCount} попыток!`;
        result.className = 'result success';
        tg.HapticFeedback.notificationOccurred('success');
        input.disabled = true;
    } else {
        result.textContent = `Попыток: ${bullsCount}`;
        result.className = 'result';
        tg.HapticFeedback.impactOccurred('light');
    }

    input.value = '';
    input.focus();
}

// --- Init ---
tg.ready();
tg.expand();

document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        if (document.getElementById('guess').classList.contains('active')) {
            makeGuess();
        } else if (document.getElementById('bulls').classList.contains('active')) {
            makeBullsGuess();
        }
    }
});
