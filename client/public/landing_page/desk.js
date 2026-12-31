// localStorage key for private diary entries
const DIARY_KEY = "dear_stranger_diary_v1";

function getSelectedPrivacy() {
    const checked = document.querySelector('input[name="privacy"]:checked');
    return checked ? checked.value : "public";
}

function countCharacters() {
    const textarea = document.getElementById("letter");
    const counter = document.getElementById("charCount");
    if (!textarea || !counter) return;
    counter.textContent = `${textarea.value.length}/5000`;
}

function privateNote() {
    const greeting = document.getElementById("greeting");
    const status = document.getElementById("writeStatus");
    if (greeting) greeting.textContent = "Private Diary Entry,";
    if (status) status.textContent = "Saved to your private diary only";
}

function publicNote() {
    const greeting = document.getElementById("greeting");
    const status = document.getElementById("writeStatus");
    if (greeting) greeting.textContent = "Dear Stranger,";
    if (status) status.textContent = "Reviewed before joining the Gazette";
}

// swap desk view for the editor and apply saved default privacy
function startWriting() {
    const desk = document.getElementById("desk");
    const writeSection = document.getElementById("writeSection");

    if (desk) {
        desk.style.opacity = "0";
        desk.style.display = "none";
    }
    if (writeSection) {
        writeSection.style.display = "flex";
        requestAnimationFrame(() => {
            writeSection.style.opacity = "1";
        });
        writeSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    if (window.DSStore) {
        const settings = window.DSStore.getSettings();
        const radio = document.querySelector(
            `input[name="privacy"][value="${settings.privateDefault ? "private" : "public"}"]`
        );
        if (radio) {
            radio.checked = true;
            if (settings.privateDefault) {
                privateNote();
            } else {
                publicNote();
            }
        }
    }
    countCharacters();
}

function backToDesk() {
    const desk = document.getElementById("desk");
    const writeSection = document.getElementById("writeSection");

    if (writeSection) {
        writeSection.style.opacity = "0";
        writeSection.style.display = "none";
    }
    if (desk) {
        desk.style.display = "block";
        requestAnimationFrame(() => {
            desk.style.opacity = "1";
        });
    }
    hydrateDesk();
}

function readDiaryEntries() {
    try {
        const parsed = JSON.parse(localStorage.getItem(DIARY_KEY));
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveDiaryEntry(text) {
    const entries = readDiaryEntries();
    const now = new Date();
    entries.unshift({
        id: "d-" + Date.now(),
        title: "Private entry",
        date: now.toLocaleDateString(undefined, { day: "numeric", month: "short" }),
        body: text
    });
    try {
        localStorage.setItem(DIARY_KEY, JSON.stringify(entries));
    } catch {
        // Ignore storage quota errors
    }
}

// save privately or push to DSStore and redirect
function submitNote() {
    const textarea = document.getElementById("letter");
    const status = document.getElementById("writeStatus");
    if (!textarea) return;

    const text = textarea.value.trim();
    if (!text) {
        if (status) status.textContent = "Write a few words before sending.";
        return;
    }

    const mode = getSelectedPrivacy();
    if (mode === "private") {
        saveDiaryEntry(text);
        textarea.value = "";
        countCharacters();
        if (status) status.textContent = "Saved to your private diary.";
        setTimeout(backToDesk, 350);
        return;
    }

    if (window.DSStore) {
        window.DSStore.addLetter(text);
    }
    textarea.value = "";
    countCharacters();
    window.location.href = "letter-sent.html";
}

// load counts, recent replies, and last diary entry
function hydrateDesk() {
    const diaryEntries = readDiaryEntries();
    const letters = window.DSStore ? window.DSStore.getLetters() : [];
    const settings = window.DSStore ? window.DSStore.getSettings() : {};

    const penNameEl = document.getElementById("penName");
    if (penNameEl) {
        penNameEl.textContent = settings.penName && settings.penName.trim() ? settings.penName.trim() : "Writer";
    }

    const diaryCountEl = document.getElementById("diaryCount");
    const publishedCountEl = document.getElementById("publishedCount");
    const replyCountEl = document.getElementById("replyCount");

    const publishedLetters = letters.filter((l) => l.status === "approved" || l.status === "pending");
    const totalReplies = letters.reduce((sum, l) => sum + ((l.replies && l.replies.length) || 0), 0);

    if (diaryCountEl) diaryCountEl.textContent = String(diaryEntries.length);
    if (publishedCountEl) publishedCountEl.textContent = String(publishedLetters.length);
    if (replyCountEl) replyCountEl.textContent = String(totalReplies);

    const recentRepliesEl = document.getElementById("recentReplies");
    if (recentRepliesEl) {
        const allReplies = letters.flatMap((l) => (l.replies || []).map((r) => r.text));
        if (allReplies.length) {
            recentRepliesEl.innerHTML = "";
            allReplies.slice(-3).reverse().forEach((replyText) => {
                const p = document.createElement("p");
                p.className = "reply-preview";
                p.textContent = replyText;
                recentRepliesEl.appendChild(p);
            });
        }
    }

    const lastEntry = diaryEntries[0];
    const dateEl = document.getElementById("recentDiaryDate");
    const titleEl = document.getElementById("recentDiaryEntry");
    const textEl = document.getElementById("recentDiaryText");
    if (lastEntry && dateEl && titleEl && textEl) {
        dateEl.textContent = lastEntry.date || "";
        titleEl.textContent = lastEntry.title || "";
        textEl.textContent = lastEntry.body;
    }
}

function openWriteFromHash() {
    if (window.location.hash === "#writeSection" && typeof startWriting === "function") {
        startWriting();
    }
}

// initial setup
document.addEventListener("DOMContentLoaded", () => {
    hydrateDesk();
    countCharacters();
    openWriteFromHash();
});

window.addEventListener("hashchange", openWriteFromHash);
