let rehabValue = 0;

let bleDevice;
let bleServer;
let bleService;
let bleCharacteristic;
let bleCommandCharacteristic;

const playButton = document.getElementById('startGameBtn');
const startGameContainer = document.getElementById('startGame');
const inGameContainer = document.getElementById('inGameContainer');

const gameStartSound = new Audio('./Sound_Source/Game-start.wav')
const gameEndSound = new Audio('./Sound_Source/Game-over.wav')
const timeBeepSound = new Audio('./Sound_Source/time-beep.wav')
const buttonPushSound = new Audio('./Sound_Source/ui-button-push.wav')

let isSwordSoundPlaying = false;
const playSwordSound = () => {
    let swordAudio = new Audio(`./Sound_Source/Sword_Sound_Effects/Sword-swipe-${Math.floor(Math.random() * 6) + 1}.wav`);
    swordAudio.play();
    isSwordSoundPlaying = true;
    swordAudio.addEventListener('ended', () => {
        isSwordSoundPlaying = false;
    })
}

document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
        isGamePause = false;
    } else {
        isGamePause = true;
    }
})

playButton.addEventListener('click', () => {
    startGameContainer.style.display = 'none';
    inGameContainer.style.display = 'flex';
    alertTimer();
    score = 0;
    updateScore(0);
    gameStartSound.play();
    isGameStarted = true;
    isGameEnd = false;
    ballArray = [];
    ballParticlesArray = [];
    linesArray = [];

    setTimeout(() => {
        animate();
        startRenderingBallsInterval();
        startGameTimer();
    }, 4000)
})

const alertTimer = () => {
    const countDownContainer = document.getElementById('countDownContainer');
    let currentSecond = 3;
    let timerInterval = setInterval(() => {
        countDownContainer.innerHTML = ``;
        countDownContainer.innerHTML = `<h1>${currentSecond}</h1>`;
        currentSecond -= 1;
        if (currentSecond < 0) {
            clearInterval(timerInterval);
            countDownContainer.innerHTML = ``;
            isGamePause = false;
            return
        }
        timeBeepSound.play()
    }, 1000)
}

const startGameTimer = () => {
    if (!isGameStarted) return;

    let minutesInGame = 5;
    let totalTime = minutesInGame * 60;

    let interval = setInterval(() => {
        let min = Math.floor(totalTime / 60);
        let sec = totalTime % 60;
        document.getElementById('gameMinuteAndSecond').innerHTML =
            `${min < 10 ? '0' + min : min} : ${sec < 10 ? '0' + sec : sec}`;

        totalTime--;

        if (totalTime < 0) {
            clearInterval(interval);
            document.getElementById('gameMinuteAndSecond').innerHTML = `00 : 00`;
            endGameContainer.style.display = 'flex';
            document.getElementById('endGameScore').innerHTML = score;
            isGameEnd = true;
            isGameStarted = false;
            gameEndSound.play();
            ballArray = [];
            ballParticlesArray = [];
        }
    }, 1000)
}

let score = 0;
let highScore = localStorage.getItem('highScore') || 0;
document.getElementById('highScore').innerHTML = highScore;
document.getElementById('homeHighScore').innerHTML = highScore;

const updateScore = (noOfScore) => {
    if (noOfScore + score < 0) {
        score = 0;
        return;
    }
    score = score + noOfScore;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('highScore', score);
        document.getElementById('highScore').innerHTML = score;
        document.getElementById('homeHighScore').innerHTML = score;
    }
    document.getElementById('score').innerHTML = score;
}

updateScore(0);

const canvas = document.getElementById('canvas');
const context = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let ballArray = [];
let ballParticlesArray = [];

function Ball() {
    this.x = canvas.width * (0.2 + Math.random() * 0.6);
    this.y = canvas.height + 50;
    this.size = 50 + Math.floor(Math.random() * 30);
    this.color = `hsl(${Math.floor(Math.random() * 360)}, 70%, 50%)`;
    this.speedY = 3 + Math.random() * 1.5;
    this.speedX = (Math.random() - 0.5) * 1.5;
    this.gravity = 0.015;

    this.update = () => {
        this.y -= this.speedY;
        this.x += this.speedX;
        this.speedY -= this.gravity;
    }

    this.draw = () => {
        context.fillStyle = this.color;
        context.beginPath();
        context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = 'white';
        context.font = 'bold 16px Arial';
        context.textAlign = 'center';
        context.fillText('HIT!', this.x, this.y + 5);
    }
}

function BallParticles(x, y, color) {
    this.x = x;
    this.y = y;
    this.size = Math.floor(Math.random() * 3 + 8);
    this.color = color;
    this.speedY = Math.random() * 2 - 2;
    this.speedX = Math.round((Math.random() - 0.5) * 10);

    this.update = () => {
        if (this.size > .2) this.size -= .1;
        this.y += this.speedY;
        this.x += this.speedX;
    }

    this.draw = () => {
        context.fillStyle = this.color;
        context.beginPath();
        context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        context.fill();
    }
}

let strikeCount = 1;
let lastBallSlice;

function renderBalls() {
    for (let i = 0; i < ballArray.length; i++) {
        ballArray[i].draw();
        ballArray[i].update();

        let distanceBetweenMouseAndBall = Math.hypot(mouseX - ballArray[i].x, mouseY - ballArray[i].y);

        if (distanceBetweenMouseAndBall - ballArray[i].size < 25) {
            for (let index = 0; index < 8; index++) {
                ballParticlesArray.push(new BallParticles(ballArray[i].x, ballArray[i].y, ballArray[i].color));
            }

            let timeNow = new Date().getTime();
            if (timeNow - lastBallSlice < 500) {
                strikeCount += 1;
            } else {
                strikeCount = 1;
            }
            document.getElementById('strikeCountDiv').innerHTML = `<h1 class="strikeCount">${strikeCount}x</h1>`;
            lastBallSlice = new Date().getTime();

            let scoreToUpdate = (ballArray[i].size < 40 ? 3 : 5) + strikeCount;
            updateScore(scoreToUpdate);

            if (!isSwordSoundPlaying) playSwordSound();

            ballArray.splice(i, 1);
            i--;

        } else if (ballArray[i].y < -150) {
            ballArray.splice(i, 1);
            i--;
        }
    }
}

function renderBallParticles() {
    for (let i = 0; i < ballParticlesArray.length; i++) {
        ballParticlesArray[i].draw();
        ballParticlesArray[i].update();

        if (ballParticlesArray[i].size <= .2) {
            ballParticlesArray.splice(i, 1);
            i--;
        }
    }
}

let ballSpawnInterval;
const startRenderingBallsInterval = () => {
    if (ballSpawnInterval) clearInterval(ballSpawnInterval);

    ballArray.push(new Ball());

    ballSpawnInterval = setInterval(() => {
        if (isGameEnd) {
            clearInterval(ballSpawnInterval);
            return;
        }
        if (isGamePause) return;

        ballArray = ballArray.filter(b => b.y > -150);
        ballArray.push(new Ball());
    }, 3000);
}

let isGameStarted = false;
let isGamePause = true;
let isGameEnd = false;
let animationId;

function animate() {
    updateSwordFromROM();
    context.fillStyle = 'rgba(24,28,31,.5)';
    context.fillRect(0, 0, canvas.width, canvas.height);
    renderBalls();
    renderBallParticles();
    renderMouseLines();

    if (isGameEnd) {
        cancelAnimationFrame(animationId);
        return;
    }
    animationId = requestAnimationFrame(animate);
}

let mouseX = 0;
let mouseY = canvas.height / 2;
let prevMouseX = 0;
let prevMouseY = canvas.height / 2;
let linesArray = [];

function updateSwordFromROM() {
    prevMouseX = mouseX;
    prevMouseY = mouseY;

    const DEADZONE = 10;
    let targetX = ((100 - rehabValue) / 100) * canvas.width;

    if (Math.abs(targetX - mouseX) > DEADZONE) {
        mouseX = targetX;
    }

    mouseY = canvas.height / 2;

    linesArray.push({
        x: mouseX,
        y: mouseY,
        pMouseX: prevMouseX,
        pMouseY: prevMouseY
    });

    while (linesArray.length > 8) {
        linesArray.shift();
    }
}

function renderMouseLines() {
    // Always visible static sword line at current position
    context.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(mouseX, mouseY - 60);
    context.lineTo(mouseX, mouseY + 60);
    context.stroke();
    context.closePath();

    // Trail lines on top
    for (let i = 0; i < linesArray.length; i++) {
        let alpha = (i / linesArray.length);
        context.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        context.lineWidth = 4;
        context.beginPath();
        context.moveTo(linesArray[i].x, linesArray[i].y);
        context.lineTo(linesArray[i].pMouseX, linesArray[i].pMouseY);
        context.stroke();
        context.closePath();
    }
}

async function connectBLE() {
    const btn = document.getElementById('connectBLE');
    btn.textContent = 'Connecting...';
    btn.disabled = true;

    try {
        bleDevice = await navigator.bluetooth.requestDevice({
            filters: [
                { name: "Nano33BLE" },
                { services: ["19b10000-e8f2-537e-4f6c-d104768a1214"] }
            ],
            optionalServices: ["19b10000-e8f2-537e-4f6c-d104768a1214"]
        });

        bleServer = await bleDevice.gatt.connect();
        bleService = await bleServer.getPrimaryService("19b10000-e8f2-537e-4f6c-d104768a1214");
        bleCharacteristic = await bleService.getCharacteristic("19b10001-e8f2-537e-4f6c-d104768a1214");
        bleCommandCharacteristic = await bleService.getCharacteristic("19b10002-e8f2-537e-4f6c-d104768a1214");

        await bleCharacteristic.startNotifications();
        bleCharacteristic.addEventListener("characteristicvaluechanged", handleBLEData);

        btn.textContent = '✅ Sensor Connected';
        btn.style.backgroundColor = '#2ecc71';
        btn.disabled = false;

        // FIX: Enable calibrate button after successful connection
        document.getElementById('calibrateBtn').disabled = false;

        bleDevice.addEventListener('gattserverdisconnected', () => {
            btn.textContent = '⚠️ Disconnected - Reconnect';
            btn.style.backgroundColor = '';
            btn.disabled = false;
            // Disable calibrate and play until reconnected
            document.getElementById('calibrateBtn').disabled = true;
            document.getElementById('startGameBtn').disabled = true;
            rehabValue = 0;
        });

    } catch (err) {
        console.log(err);
        btn.textContent = '❌ Connect Sensor';
        btn.style.backgroundColor = '#e74c3c';
        btn.disabled = false;
    }
}

function handleBLEData(event) {
    const value = new TextDecoder().decode(event.target.value);
    const trimmed = value.trim();

    if (trimmed === "CALIBRATING") {
        document.getElementById('calibrateBtn').textContent = '⏳ Hold Still...';
        document.getElementById('calibrateBtn').disabled = true;
        document.getElementById('startGameBtn').disabled = true;
        return;
    }

    if (trimmed === "DO_ROM") {
        document.getElementById('calibrateBtn').textContent = '🦾 Do One Full Reach!';
        document.getElementById('calibrateBtn').disabled = true;
        return;
    }

    if (trimmed === "READY") {
        document.getElementById('calibrateBtn').textContent = '✅ Calibrated - Ready!';
        document.getElementById('startGameBtn').disabled = false;
        return;
    }

    let val = parseInt(trimmed);
    if (!isNaN(val)) {
        rehabValue = Math.max(0, Math.min(100, val));
    }
}

async function sendCalibrateCommand() {
    if (!bleCommandCharacteristic) {
        alert('Connect sensor first!');
        return;
    }
    try {
        const encoder = new TextEncoder();
        await bleCommandCharacteristic.writeValue(encoder.encode("CALIBRATE"));
        console.log("Calibrate command sent");
    } catch (err) {
        console.log("Failed to send calibrate command:", err);
    }
}

document.getElementById('calibrateBtn').addEventListener('click', sendCalibrateCommand);
document.getElementById("connectBLE").addEventListener("click", connectBLE);

const returnHomeButton = document.getElementById('returnHome');
const endGameContainer = document.getElementById('gameEndDiv');

returnHomeButton.addEventListener('click', () => {
    if (!isGameEnd) return;
    buttonPushSound.play();
    endGameContainer.style.display = 'none';
    startGameContainer.style.display = 'flex';
    inGameContainer.style.display = 'none';
    ballArray = [];
    ballParticlesArray = [];
    linesArray = [];
    rehabValue = 0;
    if (ballSpawnInterval) clearInterval(ballSpawnInterval);
    // Reset calibrate button for next session
    document.getElementById('calibrateBtn').textContent = '🎯 Calibrate';
    document.getElementById('calibrateBtn').disabled = false;
    document.getElementById('startGameBtn').disabled = true;
})
