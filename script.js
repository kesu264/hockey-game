const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('gameover-screen');
const btnAgain = document.getElementById('btn-again');
const diffButtons = document.querySelectorAll('.btn-diff');

canvas.width = 600;
canvas.height = 400;

const WINNING_SCORE = 7;
let playerScore = 0;
let cpuScore = 0;

// Game States
let isGameOver = false;
let isGameStarted = false;

let cpuTargetY = canvas.height / 2;
let cpuReactionSpeed = 0.08; // Default normal

const ball = { x: canvas.width / 2, y: canvas.height / 2, radius: 8, speed: 5, dx: 5, dy: 5, color: "#ffffff" };
const player = { x: 10, y: canvas.height / 2 - 40, width: 10, height: 80, color: "#00d4ff", speed: 8 };
const cpu = { x: canvas.width - 20, y: canvas.height / 2 - 40, width: 10, height: 80, color: "#ff0055", speed: 4 };

canvas.addEventListener('mousemove', (e) => {
    let rect = canvas.getBoundingClientRect();
    player.y = e.clientY - rect.top - player.height / 2;
    
    if(player.y < 0) player.y = 0;
    if(player.y + player.height > canvas.height) player.y = canvas.height - player.height;
});

// Difficulty selection event listeners
diffButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        cpuReactionSpeed = parseFloat(e.target.getAttribute('data-speed'));
        startScreen.style.display = "none";
        isGameStarted = true;
        resetBall();
    });
});

function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawCircle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2, false);
    ctx.closePath();
    ctx.fill();
}

function drawNet() {
    for (let i = 0; i <= canvas.height; i += 20) {
        drawRect(canvas.width / 2 - 1, i, 2, 10, "rgba(255, 255, 255, 0.2)");
    }
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speed = 5;
    // Hamesha haarne wale ko serve milegi
    ball.dx = (playerScore > cpuScore) ? 5 : -5;
    ball.dy = 5;
}

function checkGameOver() {
    if (playerScore >= WINNING_SCORE || cpuScore >= WINNING_SCORE) {
        isGameOver = true;
        isGameStarted = false;
        gameOverScreen.style.display = "flex";
        
        const goWho = document.getElementById('go-who');
        const goFinal = document.getElementById('go-final');
        const goFace = document.getElementById('go-face');

        goFinal.innerText = `${playerScore} - ${cpuScore}`;

        if (playerScore >= WINNING_SCORE) {
            goWho.innerText = "YOU WIN";
            goWho.style.color = "#00d4ff";
            goFace.innerText = "😎";
        } else {
            goWho.innerText = "CPU WINS";
            goWho.style.color = "#ff0055";
            goFace.innerText = "💀";
        }
    }
}

function updateUI() {
    document.getElementById('score-p').innerText = playerScore;
    document.getElementById('score-o').innerText = cpuScore;
    document.getElementById('stat-p-speed').innerText = Math.abs(ball.speed * 10).toFixed(0);
    document.getElementById('stat-o-speed').innerText = Math.abs(ball.speed * 10).toFixed(0);
}

function update() {
    if (!isGameStarted || isGameOver) return;

    ball.x += ball.dx;
    ball.y += ball.dy;

    // --- Smart AI Logic ---
    if (ball.dx > 0) {
        let timeToIntercept = (cpu.x - (ball.x + ball.radius)) / ball.dx;
        let predictedY = ball.y + (ball.dy * timeToIntercept);
        
        while (predictedY < 0 || predictedY > canvas.height) {
            if (predictedY < 0) {
                predictedY = -predictedY;
            }
            if (predictedY > canvas.height) {
                predictedY = canvas.height - (predictedY - canvas.height);
            }
        }
        cpuTargetY = predictedY;
    } else {
        cpuTargetY = canvas.height / 2;
    }

    cpu.y += (cpuTargetY - (cpu.y + cpu.height / 2)) * cpuReactionSpeed;

    if (cpu.y < 0) cpu.y = 0;
    if (cpu.y + cpu.height > canvas.height) cpu.y = canvas.height - cpu.height;

    // Top & Bottom Wall collision
    if (ball.y - ball.radius < 0 || ball.y + ball.radius > canvas.height) {
        ball.dy = -ball.dy;
    }

    let currentPaddle = (ball.x < canvas.width / 2) ? player : cpu;

    // Paddle collision
    if (ball.x - ball.radius < currentPaddle.x + currentPaddle.width && 
        ball.x + ball.radius > currentPaddle.x &&
        ball.y + ball.radius > currentPaddle.y && 
        ball.y - ball.radius < currentPaddle.y + currentPaddle.height) {
        
        let collidePoint = (ball.y - (currentPaddle.y + currentPaddle.height / 2));
        collidePoint = collidePoint / (currentPaddle.height / 2);
        let angleRad = (Math.PI / 4) * collidePoint;
        let direction = (ball.x + ball.radius < canvas.width / 2) ? 1 : -1;

        ball.dx = direction * ball.speed * Math.cos(angleRad);
        ball.dy = ball.speed * Math.sin(angleRad);
        ball.speed += 0.5; 
    }

    // Score update
    if (ball.x - ball.radius < 0) {
        cpuScore++;
        resetBall();
        updateUI();
        checkGameOver();
    } else if (ball.x + ball.radius > canvas.width) {
        playerScore++;
        resetBall();
        updateUI();
        checkGameOver();
    }
}

function draw() {
    drawRect(0, 0, canvas.width, canvas.height, "#0b0d13");
    drawNet();
    drawRect(player.x, player.y, player.width, player.height, player.color);
    drawRect(cpu.x, cpu.y, cpu.width, cpu.height, cpu.color);
    drawCircle(ball.x, ball.y, ball.radius, ball.color);
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Return to main menu after game over
btnAgain.addEventListener('click', () => {
    playerScore = 0;
    cpuScore = 0;
    isGameOver = false;
    gameOverScreen.style.display = "none";
    startScreen.style.display = "flex"; // Show difficulty selection again
    updateUI();
});

// Initialize UI and start render loop
updateUI();
gameLoop();