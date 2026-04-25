// Game Data
let currentGame = '';
let score = 0;
let bestScores = JSON.parse(localStorage.getItem('memoryBest')) || {};
let gameState = {};

// Update Display
function updateScore() {
    document.getElementById('score').textContent = score;
    document.getElementById('bestScore').textContent = bestScores[currentGame] || 0;
}

// Navigation
function startGame(game) {
    currentGame = game;
    score = 0;
    document.getElementById('mainMenu').style.display = 'none';
    document.getElementById('gameScreen').style.display = 'block';
    initGame();
}

function backToMenu() {
    saveScore();
    document.getElementById('gameScreen').style.display = 'none';
    document.getElementById('mainMenu').style.display = 'block';
}

function showRecords() {
    document.getElementById('mainMenu').style.display = 'none';
    document.getElementById('recordsScreen').style.display = 'block';
    displayRecords();
}

function showMainMenu() {
    document.getElementById('recordsScreen').style.display = 'none';
    document.getElementById('mainMenu').style.display = 'block';
}

// GAME 1: CARD MATCH
function initCards() {
    const cards = ['🍎','🍌','🍇','🍊','🍓','🍍','🥝','🥥'];
    gameState.cards = [];
    gameState.flipped = [];
    
    for(let i = 0; i < 8; i++) {
        gameState.cards.push(cards[i%cards.length]);
        gameState.cards.push(cards[i%cards.length]);
    }
    
    gameState.cards.sort(() => Math.random() - 0.5);
    
    let html = '<div class="memory-grid" id="cardGrid">';
    gameState.cards.forEach((card, i) => {
        html += `<div class="card" onclick="flipCard(${i})" data-card="${card}">?</div>`;
    });
    html += '</div>';
    
    document.getElementById('gameArea').innerHTML = '<h3>🃏 Card Match</h3>' + html;
    document.getElementById('gameControls').innerHTML = '<button class="btn" onclick="resetCards()">New Game</button>';
    updateScore();
}

function flipCard(index) {
    const card = document.querySelectorAll('.card')[index];
    const flipped = gameState.flipped;
    
    if(flipped.length === 2 || card.classList.contains('flipped') || card.classList.contains('matched')) 
        return;
    
    card.textContent = card.dataset.card;
    card.classList.add('flipped');
    flipped.push(index);
    
    if(flipped.length === 2) {
        setTimeout(checkMatch, 800);
    }
}

function checkMatch() {
    const [a, b] = gameState.flipped;
    const cardA = document.querySelectorAll('.card')[a];
    const cardB = document.querySelectorAll('.card')[b];
    
    if(cardA.dataset.card === cardB.dataset.card) {
        cardA.classList.add('matched');
        cardB.classList.add('matched');
        score += 10;
        updateScore();
        
        if(document.querySelectorAll('.card:not(.matched)').length === 0) {
            setTimeout(() => alert('🎉 You Won! Score: ' + score), 500);
            saveScore();
        }
    } else {
        cardA.classList.remove('flipped');
        cardB.classList.remove('flipped');
        cardA.textContent = '?';
        cardB.textContent = '?';
    }
    
    gameState.flipped = [];
}

function resetCards() {
    initCards();
}

// GAME 2: NUMBER SEQUENCE
function initSequence() {
    gameState.sequence = [];
    gameState.playerSeq = [];
    gameState.level = 1;
    
    document.getElementById('gameArea').innerHTML = `
        <h3>🔢 Number Sequence</h3>
        <p>Watch the numbers, then repeat!</p>
        <div class="sequence-grid" id="seqGrid"></div>
    `;
    
    let html = '';
    for(let i = 1; i <= 9; i++) {
        html += `<button class="seq-btn btn" onclick="playerClick(${i})">${i}</button>`;
    }
    document.getElementById('seqGrid').innerHTML = html;
    
    document.getElementById('gameControls').innerHTML = '<button class="btn" onclick="playSequence()">▶️ Play Sequence</button>';
    document.getElementById('level').textContent = gameState.level;
    updateScore();
}

function playSequence() {
    gameState.sequence = [];
    for(let i = 0; i < gameState.level; i++) {
        gameState.sequence.push(Math.floor(Math.random() * 9) + 1);
    }
    
    let i = 0;
    const interval = setInterval(() => {
        const btn = document.querySelector(`[onclick="playerClick(${gameState.sequence[i]})"]`);
        btn.style.background = '#ff6b6b';
        setTimeout(() => btn.style.background = '', 400);
        i++;
        if(i >= gameState.sequence.length) clearInterval(interval);
    }, 800);
}

function playerClick(num) {
    gameState.playerSeq.push(num);
    const btn = document.querySelector(`[onclick="playerClick(${num})"]`);
    btn.style.transform = 'scale(1.1)';
    setTimeout(() => btn.style.transform = 'scale(1)', 200);
    
    if(gameState.playerSeq[gameState.playerSeq.length-1] !== gameState.sequence[gameState.playerSeq.length-1]) {
        alert('❌ Wrong! Try again.');
        gameState.playerSeq = [];
        return;
    }
    
    if(gameState.playerSeq.length === gameState.sequence.length) {
        score += 20;
        gameState.level++;
        gameState.playerSeq = [];
        updateScore();
        document.getElementById('level').textContent = gameState.level;
        
        if(gameState.level > 8) {
            alert('🎉 Master Level! Score: ' + score);
            saveScore();
        }
    }
}

// GAME 3: COLOR MEMORY
function initColors() {
    gameState.colorSeq = [];
    gameState.playerColor = [];
    
    document.getElementById('gameArea').innerHTML = `
        <h3>🌈 Color Memory</h3>
        <p>Remember the color pattern!</p>
        <div class="color-grid" id="colorGrid"></div>
    `;
    
    const colors = ['#ff6b6b','#4ecdc4','#feca57','#45b7d1'];
    let html = '';
    colors.forEach((color, i) => {
        html += `<button class="color-btn" style="background:${color}" onclick="colorClick(${i})"></button>`;
    });
    document.getElementById('colorGrid').innerHTML = html;
    
    document.getElementById('gameControls').innerHTML = '<button class="btn" onclick="playColors()">▶️ Show Colors</button>';
    updateScore();
}

function playColors() {
    gameState.colorSeq.push(Math.floor(Math.random() * 4));
    
    let i = 0;
    const interval = setInterval(() => {
        const btn = document.querySelectorAll('.color-btn')[gameState.colorSeq[i]];
        btn.style.transform = 'scale(1.2)';
        setTimeout(() => btn.style.transform = 'scale(1)', 300);
        i++;
        if(i >= gameState.colorSeq.length) clearInterval(interval);
    }, 600);
}

function colorClick(index) {
    gameState.playerColor.push(index);
    const btn = document.querySelectorAll('.color-btn')[index];
    btn.style.transform = 'scale(1.3)';
    setTimeout(() => btn.style.transform = 'scale(1)', 200);
    
    if(gameState.playerColor[gameState.playerColor.length-1] !== gameState.colorSeq[gameState.playerColor.length-1]) {
        alert('❌ Wrong color!');
        return;
    }
    
    if(gameState.playerColor.length === gameState.colorSeq.length) {
        score += 15;
        gameState.playerColor = [];
        updateScore();
        setTimeout(playColors, 500);
    }
}

// Records System
function saveScore() {
    if(score > (bestScores[currentGame] || 0)) {
        bestScores[currentGame] = score;
        localStorage.setItem('memoryBest', JSON.stringify(bestScores));
    }
}

function displayRecords() {
    let html = '';
    ['cards','sequence','colors'].forEach(game => {
        html += `<div class="record-item">
            <span>${getGameName(game)}</span>
            <span>${bestScores[game] || 0} pts</span>
        </div>`;
    });
    document.getElementById('recordsList').innerHTML = html || '<p>No records yet! Play some games!</p>';
}

function getGameName(game) {
    const names = {
        'cards': '🃏 Card Match',
        'sequence': '🔢 Number Sequence', 
        'colors': '🌈 Color Memory'
    };
    return names[game];
}

function resetRecords() {
    if(confirm('Reset all records?')) {
        bestScores = {};
        localStorage.removeItem('memoryBest');
        displayRecords();
    }
}

// Start Game
function initGame() {
    if(currentGame === 'cards') initCards();
    else if(currentGame === 'sequence') initSequence();
    else if(currentGame === 'colors') initColors();
}