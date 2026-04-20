// --- 1. Audio System: Sweet Music Box Synth ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let isPlaying = false;

const notes = {
    'C4': 261.63, 'D4': 293.66, 'E4': 329.63,
    'F4': 349.23, 'G4': 392.00, 'A4': 440.00,
    'Bb4': 466.16, 'C5': 523.25
};

const melody = [
    [notes.C4, 0.75], [notes.C4, 0.25], [notes.D4, 1], [notes.C4, 1], [notes.F4, 1], [notes.E4, 2],
    [notes.C4, 0.75], [notes.C4, 0.25], [notes.D4, 1], [notes.C4, 1], [notes.G4, 1], [notes.F4, 2],
    [notes.C4, 0.75], [notes.C4, 0.25], [notes.C5, 1], [notes.A4, 1], [notes.F4, 1], [notes.E4, 1], [notes.D4, 2],
    [notes.Bb4, 0.75], [notes.Bb4, 0.25], [notes.A4, 1], [notes.F4, 1], [notes.G4, 1], [notes.F4, 3]
];

function playTone(freq, time, duration) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.3, time + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration + 1.0);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start(time);
    osc.stop(time + duration + 1.5);
}

function playMelody() {
    if (isPlaying) return;
    isPlaying = true;
    
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    
    let startTime = audioCtx.currentTime + 0.2;
    const beatLen = 0.6; // 100 BPM
    
    let totalTime = 0;
    melody.forEach(([freq, beats]) => {
        const duration = beats * beatLen;
        playTone(freq, startTime, duration);
        startTime += duration;
        totalTime += duration;
    });
    
    setTimeout(() => {
        isPlaying = false;
        playMelody(); 
    }, (totalTime + 1.5) * 1000);
}

// --- 2. Screen Navigation ---
let currentScreen = 1;
const totalScreens = 6;

function goToScreen(targetIndex) {
    const currentEl = document.getElementById(`screen-${currentScreen}`);
    const targetEl = document.getElementById(`screen-${targetIndex}`);
    
    if (!currentEl || !targetEl) return;
    
    currentEl.classList.remove('active');
    currentEl.classList.add('exit-left');
    
    targetEl.classList.add('enter-right');
    targetEl.classList.add('active'); 
    
    setTimeout(() => {
        targetEl.classList.remove('enter-right');
        currentEl.classList.remove('exit-left'); 
    }, 50);
    
    currentScreen = targetIndex;
    
    if (currentScreen === 2) {
        generateHearts();
    } else if (currentScreen === 6) {
        triggerFinale();
    }
}

// Screen 2: Aesthetic Background
function generateHearts() {
    const container = document.getElementById('hearts-container');
    if(container.children.length > 0) return; 
    
    // Kept hearts, added crowns
    const elements = ['🤍', '💕', '💗', '✨', '👑', '👑'];
    for(let i=0; i<18; i++) {
        const span = document.createElement('span');
        span.className = 'heart-emoji-bg';
        span.innerText = elements[Math.floor(Math.random() * elements.length)];
        span.style.left = `${Math.random() * 90}%`;
        span.style.animationDelay = `${Math.random() * 5}s`;
        const scale = 0.8 + Math.random() * 0.7;
        span.style.fontSize = `${scale * 1.5}rem`;
        container.appendChild(span);
    }
}

// --- 3. UI Interactions ---

// Interaction 1: Age 29 -> 30
let ageClicked = false;
document.getElementById('age-btn').addEventListener('click', () => {
    if(ageClicked) return;
    ageClicked = true;
    
    const num = document.getElementById('age-number');
    const prompt = document.getElementById('age-prompt');
    
    num.classList.add('pop');
    num.innerText = '30';
    prompt.innerText = '¡Felices 30 años! 🎂';
    
    // Hide the instruction text immediately when tapped
    document.getElementById('touch-instruction').style.opacity = '0';
    
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
    
    confetti({
        particleCount: 80, spread: 70, origin: { y: 0.6 },
        colors: ['#db2777', '#fbcfe8', '#ffffff', '#ffd700'] // added gold for crown vibe
    });
    
    document.getElementById('btn-next-3').classList.add('fade-in-visible');
});

// Interaction 2: Exploding Heart
let heartExploded = false;
document.getElementById('big-heart').addEventListener('click', (e) => {
    if(heartExploded) return;
    heartExploded = true;
    
    const btn = document.getElementById('big-heart');
    const scene = document.getElementById('heart-explode-scene');
    
    if (navigator.vibrate) navigator.vibrate(50);
    
    btn.classList.add('explode');
    document.getElementById('heart-instruction').style.opacity = '0';
    
    // Spawn mini expressions
    const emojis = ['💕', '✨', '💗', '🤍', '👑'];
    for(let i=0; i<15; i++) {
        const particle = document.createElement('div');
        particle.className = 'mini-heart-particle';
        particle.innerText = emojis[Math.floor(Math.random() * emojis.length)];
        
        particle.style.left = '50%';
        particle.style.top = '50%';
        particle.style.transform = 'translate(-50%, -50%)';
        scene.appendChild(particle);
        
        setTimeout(() => {
            const angle = Math.random() * Math.PI * 2;
            const distance = 80 + Math.random() * 100;
            const x = Math.cos(angle) * distance;
            const y = Math.sin(angle) * distance;
            
            particle.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${0.5 + Math.random()})`;
            particle.style.opacity = '0';
        }, 10);
    }
    
    // Collapse scene and show the large text filling the screen
    setTimeout(() => {
        scene.classList.add('collapsed');
        setTimeout(() => {
            document.getElementById('heart-message').classList.add('fade-in-visible');
            document.getElementById('btn-next-4').classList.add('fade-in-visible');
        }, 50);
    }, 600);
});

// Interaction 3: Hold to reveal
const holdBtn = document.querySelector('.hold-button');
const holdFill = document.getElementById('hold-fill');
let holdTimer = null;
let holdProgress = 0;
let holdCompleted = false;

function startHold(e) {
    if(e) e.preventDefault();
    if(holdCompleted) return;
    
    holdBtn.classList.add('holding');
    clearInterval(holdTimer);
    
    holdTimer = setInterval(() => {
        holdProgress += 2; 
        holdFill.style.width = `${holdProgress}%`;
        
        if(holdProgress >= 100) {
            completeHold();
        }
    }, 16);
}

function stopHold(e) {
    if(e) e.preventDefault();
    if(holdCompleted) return;
    
    holdBtn.classList.remove('holding');
    clearInterval(holdTimer);
    
    holdTimer = setInterval(() => {
        holdProgress -= 5;
        if(holdProgress <= 0) {
            holdProgress = 0;
            clearInterval(holdTimer);
        }
        holdFill.style.width = `${holdProgress}%`;
    }, 16);
}

function completeHold() {
    holdCompleted = true;
    clearInterval(holdTimer);
    holdFill.style.width = '100%';
    
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
    
    // Collapse the button layout to make huge room for the text message
    setTimeout(() => {
        document.getElementById('hold-area').classList.add('collapsed');
        setTimeout(() => {
            document.getElementById('hold-message').classList.add('fade-in-visible');
            document.getElementById('btn-next-5').classList.add('fade-in-visible');
        }, 50);
    }, 300);
}

holdBtn.addEventListener('mousedown', startHold);
holdBtn.addEventListener('touchstart', startHold, {passive: false});

['mouseup', 'mouseleave'].forEach(evt => holdBtn.addEventListener(evt, stopHold));
['touchend', 'touchcancel'].forEach(evt => holdBtn.addEventListener(evt, stopHold, {passive: false}));

// --- 4. Screen 6 Finale ---
function triggerFinale() {
    const el = document.getElementById(`screen-6`);
    el.classList.add('animate-in');
    
    if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 400]);
    
    const duration = 3000;
    const end = Date.now() + duration;

    (function frame() {
        confetti({
            particleCount: 5, angle: 60, spread: 55, origin: { x: 0 },
            colors: ['#000000', '#f472b6', '#ffffff', '#ffd700'], // Added gold and black confetti
            shapes: ['circle', 'square']
        });
        confetti({
            particleCount: 5, angle: 120, spread: 55, origin: { x: 1 },
            colors: ['#000000', '#f472b6', '#ffffff', '#ffd700']
        });
        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());
}

document.getElementById('btn-open').addEventListener('click', () => {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    playMelody();
    goToScreen(2);
});

document.getElementById('btn-next-2').addEventListener('click', () => goToScreen(3));
document.getElementById('btn-next-3').addEventListener('click', () => goToScreen(4));
document.getElementById('btn-next-4').addEventListener('click', () => goToScreen(5));
document.getElementById('btn-next-5').addEventListener('click', () => goToScreen(6));

document.getElementById('btn-restart').addEventListener('click', () => {
    document.body.style.opacity = 0;
    document.body.style.transition = 'opacity 1s ease';
    setTimeout(() => location.reload(), 1000);
});
