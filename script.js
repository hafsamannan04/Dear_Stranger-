// screen navigation and typewriter helpers
const screens = [...document.querySelectorAll('.screen')];

// typewriter sound (loops while typing, stops on finish/skip/leave)
const typewriterAudio = document.getElementById('typewriterAudio');

if (typewriterAudio) {
    typewriterAudio.addEventListener('error', () => {
        console.warn('typewriterAudio failed to load:', typewriterAudio.currentSrc || typewriterAudio.getAttribute('src'));
    });
}

function startTypewriterSound() {
    if (!typewriterAudio) return;
    const hasSrc = typewriterAudio.currentSrc || typewriterAudio.getAttribute('src');
    if (!hasSrc) return;

    typewriterAudio.loop = true;
    typewriterAudio.volume = 0.35;
    typewriterAudio.currentTime = 0;
    typewriterAudio.play().catch(() => {});
}

function stopTypewriterSound() {
    if (!typewriterAudio) return;
    typewriterAudio.pause();
    typewriterAudio.currentTime = 0;
}

const lines = [
    'Dear Stranger,',
    'Somewhere between an unwritten thought and an unknown heart, a connection begins.',
    'Leave your words here. You never know whose heart they might find.'
];

const lineEls = [
    document.getElementById('line1'),
    document.getElementById('line2'),
    document.getElementById('line3')
];

const step = document.getElementById('stepInsideButton');
const skipTypewriterButton = document.getElementById('skipTypewriterButton');

let started = false;
let skipTyping = false;

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function typeLetter() {
    if (started) return;

    started = true;
    skipTyping = false;

    if (skipTypewriterButton) {
        skipTypewriterButton.hidden = false;
    }

    startTypewriterSound();

    for (let i = 0; i < lines.length; i++) {
        for (const ch of lines[i]) {
            if (skipTyping) break;
            if (lineEls[i]) lineEls[i].textContent += ch;
            await wait(/[.,]/.test(ch) ? 260 : 42);
        }

        if (skipTyping) break;

        if (i < lines.length - 1) {
            await wait(650);
        }
    }

    stopTypewriterSound();
    if (step) step.hidden = false;

    if (skipTypewriterButton) {
        skipTypewriterButton.hidden = true;
    }
}

if (skipTypewriterButton) {
    skipTypewriterButton.addEventListener('click', () => {
        skipTyping = true;

        lines.forEach((line, index) => {
            if (lineEls[index]) lineEls[index].textContent = line;
        });

        stopTypewriterSound();
        if (step) step.hidden = false;
        skipTypewriterButton.hidden = true;
    });
}

// intro video and sound toggle
const introVideo = document.getElementById('introVideo');
const exploreButton = document.getElementById('exploreButton');
const logoFallback = document.getElementById('logoFallback');
// match the id in index.html
const introSoundToggle = document.getElementById('soundToggleButton');
const skipIntroButton = document.getElementById('skipIntroButton');

function revealExploreButton() {
    if (exploreButton) {
        exploreButton.hidden = false;
    }
}

function updateSoundLabel() {
    if (!introSoundToggle || !introVideo) return;
    const isMuted = introVideo.muted;
    introSoundToggle.textContent = isMuted ? 'Sound Off' : 'Sound On';
    introSoundToggle.setAttribute('aria-pressed', String(!isMuted));
    introSoundToggle.setAttribute('aria-label', isMuted ? 'Turn sound on' : 'Turn sound off');
}

function showScreen(id) {
    if (id === 'logoScreen') {
        if (introVideo) {
            introVideo.pause();
            introVideo.currentTime = 0;
            introVideo.muted = true;
            introVideo.style.display = '';
            updateSoundLabel();
            introVideo.play().catch(() => {});
        }

        if (logoFallback) logoFallback.hidden = true;
        if (introSoundToggle) introSoundToggle.hidden = false;
        if (exploreButton) exploreButton.hidden = true;

        lines.forEach((_, index) => {
            if (lineEls[index]) lineEls[index].textContent = '';
        });

        started = false;
        skipTyping = false;

        if (step) step.hidden = true;
        if (skipTypewriterButton) skipTypewriterButton.hidden = true;

        stopTypewriterSound();
    }

    screens.forEach(screen => {
        screen.classList.toggle('active', screen.id === id);
    });

    if (id !== 'logoScreen' && introVideo) {
        introVideo.pause();
        introVideo.muted = true;
        updateSoundLabel();
    }

    if (id !== 'typewriterScreen') {
        stopTypewriterSound();
    }

    window.scrollTo({ top: 0, behavior: 'instant' });

    if (id === 'typewriterScreen') {
        typeLetter();
    }
}

document.querySelectorAll('[data-go]').forEach(button => {
    button.addEventListener('click', () => {
        showScreen(button.dataset.go);
    });
});

if (introVideo) {
    introVideo.addEventListener('ended', revealExploreButton);

    introVideo.addEventListener('error', () => {
        introVideo.style.display = 'none';
        if (logoFallback) logoFallback.hidden = false;
        if (introSoundToggle) introSoundToggle.hidden = true;
        revealExploreButton();
    });

    // start muted so autoplay works in most browsers, then let user toggle sound
    introVideo.muted = true;
    updateSoundLabel();
    introVideo.play().catch(() => {
        revealExploreButton();
    });

    if (introSoundToggle) {
        introSoundToggle.addEventListener('click', () => {
            introVideo.muted = !introVideo.muted;
            if (!introVideo.muted && introVideo.paused) {
                introVideo.play().catch(() => {});
            }
            updateSoundLabel();
        });
    }
} else {
    revealExploreButton();
}

if (skipIntroButton) {
    skipIntroButton.addEventListener('click', () => {
        if (introVideo) {
            introVideo.pause();
            introVideo.currentTime = 0;
            introVideo.muted = true;
            updateSoundLabel();
        }
        showScreen('typewriterScreen');
    });
}

// auth tabs and forms
const loginTab = document.getElementById('loginTab');
const signupTab = document.getElementById('signupTab');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');

function authTab(login) {
    if (loginTab) {
        loginTab.classList.toggle('active', login);
        loginTab.setAttribute('aria-selected', String(login));
    }
    if (signupTab) {
        signupTab.classList.toggle('active', !login);
        signupTab.setAttribute('aria-selected', String(!login));
    }
    if (loginForm) loginForm.hidden = !login;
    if (signupForm) signupForm.hidden = login;
}

if (loginTab) loginTab.addEventListener('click', () => authTab(true));
if (signupTab) signupTab.addEventListener('click', () => authTab(false));

document.querySelectorAll('[data-toggle-password]').forEach(button => {
    button.addEventListener('click', () => {
        const input = document.getElementById(button.dataset.togglePassword);
        if (!input) return;
        input.type = input.type === 'password' ? 'text' : 'password';
        button.textContent = input.type === 'password' ? 'Show' : 'Hide';
    });
});

if (loginForm) {
    loginForm.addEventListener('submit', event => {
        event.preventDefault();
        window.location.href = 'landing_page/desk.html';
    });
}

if (signupForm) {
    signupForm.addEventListener('submit', event => {
        event.preventDefault();

        const msg = document.getElementById('signupMessage');
        const password = document.getElementById('signupPassword')?.value ?? '';
        const confirmPassword = document.getElementById('confirmPassword')?.value ?? '';

        if (password !== confirmPassword) {
            if (msg) msg.textContent = "! That password doesn't match. Try again.";
            return;
        }

        if (msg) msg.textContent = '';
        window.location.href = 'landing_page/desk.html';
    });
}

const forgotPassword = document.getElementById('forgotPassword');
if (forgotPassword) {
    forgotPassword.addEventListener('click', () => {
        const loginMessage = document.getElementById('loginMessage');
        if (loginMessage) {
            loginMessage.textContent =
                'Password reset will be available once email authentication is connected.';
        }
    });
}

// letter dialog controls
const letterDialog = document.getElementById('letterDialog');
const closeDialog = document.getElementById('closeDialog');
const replyForm = document.getElementById('replyForm');

if (closeDialog && letterDialog) {
    closeDialog.addEventListener('click', () => letterDialog.close());
}

if (replyForm) {
    replyForm.addEventListener('submit', event => {
        event.preventDefault();
        const replyInput = document.getElementById('replyInput');
        const replyMessage = document.getElementById('replyMessage');
        if (replyMessage) {
            replyMessage.textContent = 'Reply added locally as RESPONDER.';
        }
        if (replyInput) replyInput.value = '';
    });
}

const allowedHashScreens = new Set(['logoScreen', 'typewriterScreen', 'chooseScreen', 'writerAuthScreen']);
const hashScreen = window.location.hash.replace(/^#/, '');
if (allowedHashScreens.has(hashScreen)) {
    showScreen(hashScreen);
}
