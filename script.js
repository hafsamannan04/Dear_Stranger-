const screens = [...document.querySelectorAll('.screen')];

// Typewriter soundeffects
const typewriterAudio = document.getElementById('typewriterAudio');

function startTypewriterSound() {
    if (typewriterAudio && typewriterAudio.src) {
        typewriterAudio.currentTime = 0;
        typewriterAudio.play()
            .catch(() => {});
    }
}

function stopTypewriterSound() {
    if (typewriterAudio) {
        typewriterAudio.pause();
        typewriterAudio.currentTime = 0;
    }
}




const lines = [
    "Dear Stranger,",
    "Somewhere between an unwritten thought and an unknown heart, a connection begins.",
    "Leave your words here. You never know whose heart they might find."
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

            lineEls[i].textContent += ch;

            await wait(/[.,]/.test(ch) ? 260 : 42);
        }

        if (skipTyping) break;

        if (i < lines.length - 1) {
            await wait(650);
        }
    }

    stopTypewriterSound();
    step.hidden = false;

    if (skipTypewriterButton) {
        skipTypewriterButton.hidden = true;
    }
}



if (skipTypewriterButton) {
    skipTypewriterButton.addEventListener('click', () => {

        skipTyping = true;

        lines.forEach((line, index) => {
            lineEls[index].textContent = line;
        });

        stopTypewriterSound();

        step.hidden = false;

        skipTypewriterButton.hidden = true;
    });
}


// screen navigation
function showScreen(id) {
    if (id === 'logoScreen') {
        // Reset intro video
        if (introVideo) {
            introVideo.pause();
            introVideo.currentTime = 0;
            introVideo.muted = false;
            introVideo.style.display = '';
            introVideo.play().catch(() => {
                introVideo.muted = true;
                introVideo.play().catch(() => {});
            });
        }

        if (logoFallback) logoFallback.hidden = true;
        if (introSoundToggle) introSoundToggle.hidden = false;
        if (exploreButton) exploreButton.hidden = true;

        lines.forEach((line, index) => {
            lineEls[index].textContent = '';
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


const introVideo = document.getElementById('introVideo');
const exploreButton = document.getElementById('exploreButton');
const logoFallback = document.getElementById('logoFallback');
const introSoundToggle = document.getElementById('introSoundToggle');
const skipIntroButton = document.getElementById('skipIntroButton');

function revealExploreButton() {
    if (exploreButton) {
        exploreButton.hidden = false;
    }
}

function updateSoundLabel() {
    if (!introSoundToggle || !introVideo) return;
    introSoundToggle.textContent = introVideo.muted ? '🔇 Tap for sound' : '🔊 Sound on';
}

if (introVideo) {
    introVideo.addEventListener('ended', revealExploreButton);

    introVideo.addEventListener('error', () => {
        introVideo.style.display = 'none';
        if (logoFallback) logoFallback.hidden = false;
        if (introSoundToggle) introSoundToggle.hidden = true;
        revealExploreButton();
    });

    introVideo.muted = false;
    introVideo.play()
        .then(() => {
            updateSoundLabel();
        })
        .catch(() => {
            introVideo.muted = true;
            updateSoundLabel();
            introVideo.play().catch(() => {
                revealExploreButton();
            });
        });

    if (introSoundToggle) {
        introSoundToggle.addEventListener('click', () => {
            introVideo.muted = !introVideo.muted;
            if (introVideo.paused) {
                introVideo.play();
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
        }

        showScreen('typewriterScreen');
    });
}


const loginTab = document.getElementById('loginTab');
const signupTab = document.getElementById('signupTab');

const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');

function authTab(login) {
    loginTab.classList.toggle('active', login);
    signupTab.classList.toggle('active', !login);

    loginForm.hidden = !login;
    signupForm.hidden = login;
}

loginTab.addEventListener('click', () => {
    authTab(true);
});

signupTab.addEventListener('click', () => {
    authTab(false);
});


document.querySelectorAll('[data-toggle-password]').forEach(button => {
    button.addEventListener('click', () => {
        const input = document.getElementById(button.dataset.togglePassword);

        input.type = input.type === 'password' ? 'text' : 'password';
        button.textContent = input.type === 'password' ? 'Show' : 'Hide';
    });
});


loginForm.addEventListener('submit', event => {
    event.preventDefault();
    // Temporary: no backend yet, so any valid login opens the writer's desk.
    // Replace here with a redirect after a successful authentication response.
    window.location.href = 'landing_page/desk.html';
});

signupForm.addEventListener('submit', event => {
    event.preventDefault();

    const msg = document.getElementById('signupMessage');
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (password !== confirmPassword) {
        msg.textContent = 'Those passwords do not match. Please try again.';
        return;
    }

    // Temporary: no backend yet, so a valid signup opens the writer's desk.
    window.location.href = 'landing_page/desk.html';
});

document.getElementById('forgotPassword').addEventListener('click', () => {
    document.getElementById('loginMessage').textContent =
        'Password reset will be available once email authentication is connected.';
});



if (window.location.hash === '#chooseScreen') {
    showScreen('chooseScreen');
}
