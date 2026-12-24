// localStorage key for letters submitted by the user
const LETTERS_KEY = "dear_stranger_letters_v1";

// readable labels for moderation states
const STATUS_LABELS = {
    pending: "Pending Review",
    approved: "Published",
    rejected: "Not approved"
};

// read letters from DSStore if available, else localStorage
function readLetters() {
    if (window.DSStore && typeof window.DSStore.getLetters === "function") {
        const list = window.DSStore.getLetters();
        if (Array.isArray(list)) return list;
    }
    try {
        const parsed = JSON.parse(localStorage.getItem(LETTERS_KEY));
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

// find one letter by id using DSStore or the local list
function findLetterById(letterId) {
    if (window.DSStore && typeof window.DSStore.getLetterById === "function") {
        const found = window.DSStore.getLetterById(letterId);
        if (found) return found;
    }
    return readLetters().find((item, idx) => String(item.id ?? idx) === String(letterId)) || null;
}

// remove a withdrawn letter via DSStore or localStorage
function withdrawLetterById(letterId, fallbackIndex) {
    if (window.DSStore && typeof window.DSStore.removeLetter === "function") {
        window.DSStore.removeLetter(letterId);
        return;
    }
    const updated = readLetters().filter((item, idx) => (item.id ?? idx) !== (letterId ?? fallbackIndex));
    try {
        localStorage.setItem(LETTERS_KEY, JSON.stringify(updated));
    } catch {
        // ignore storage quota errors
    }
}

// map status values to badge styles and helper notes
function getStatusMeta(status) {
    const key = ["pending", "approved", "rejected"].includes(status) ? status : "pending";
    if (key === "approved") {
        return { key, label: STATUS_LABELS.approved, note: "" };
    }
    if (key === "rejected") {
        return {
            key,
            label: STATUS_LABELS.rejected,
            note: "This letter wasn't published. Please check the guidelines."
        };
    }
    return {
        key,
        label: STATUS_LABELS.pending,
        note: "Usually reviewed within 24 hours"
    };
}

// render all letters with their status badges and actions
function renderPublishedLetters() {
    const container = document.getElementById("letters");
    if (!container) return;

    const letters = readLetters();
    container.innerHTML = "";

    if (!letters.length) {
        const empty = document.createElement("p");
        empty.className = "noletters";
        empty.textContent = "No letters yet";
        container.appendChild(empty);
        return;
    }

    letters.forEach((letter, index) => {
        const letterId = letter.id ?? index;
        const body = letter.body || letter.text || "";
        const replies = Array.isArray(letter.replies) ? letter.replies : [];
        const statusMeta = getStatusMeta(letter.status);

        const article = document.createElement("article");
        article.className = "letter";

        // main letter card
        const card = document.createElement("div");
        card.className = "lettercard";

        const small = document.createElement("small");
        small.textContent = "A LETTER FROM A WRITER";

        const h4 = document.createElement("h4");
        h4.textContent = letter.title || "Dear Stranger,";

        const p = document.createElement("p");
        p.className = "lettertext";
        p.textContent = body;

        const footer = document.createElement("div");
        footer.className = "card-footer";

        const count = document.createElement("span");
        count.className = "replycount";
        count.textContent = replies.length === 1 ? "1 reply" : `${replies.length} replies`;

        const readBtn = document.createElement("button");
        readBtn.type = "button";
        readBtn.className = "readletter";
        readBtn.textContent = "Read letter";
        readBtn.addEventListener("click", () => openLetter(letterId));

        footer.append(count, readBtn);
        card.append(small, h4, p, footer);

        // moderation status and actions column
        const aside = document.createElement("aside");
        aside.className = "letterstatus";

        const badge = document.createElement("span");
        badge.className = `status ${statusMeta.key}`;
        badge.textContent = statusMeta.label;
        aside.appendChild(badge);

        if (statusMeta.note) {
            const note = document.createElement("p");
            note.className = "status-note";
            note.textContent = statusMeta.note;
            aside.appendChild(note);
        }

        const actions = document.createElement("div");
        actions.className = "status-actions";

        const inboxLink = document.createElement("a");
        inboxLink.href = `inbox.html?letter=${encodeURIComponent(letterId)}`;
        inboxLink.textContent = "View replies";

        const withdrawBtn = document.createElement("button");
        withdrawBtn.type = "button";
        withdrawBtn.className = "link-btn";
        withdrawBtn.textContent = "Withdraw letter";
        withdrawBtn.addEventListener("click", () => {
            withdrawLetterById(letterId, index);
            renderPublishedLetters();
        });

        actions.append(inboxLink, withdrawBtn);
        aside.appendChild(actions);

        article.append(card, aside);
        container.appendChild(article);
    });
}

// fade from the letter list into the full reader view
function openLetter(letterId) {
    const list = document.getElementById("letterList");
    const letterEl = document.getElementById("readLetter");
    const fullLetter = document.getElementById("fullLetter");
    if (!list || !letterEl) return;

    const found = letterId !== undefined ? findLetterById(letterId) : null;
    if (fullLetter && found) {
        fullLetter.textContent = found.body || found.text || "";
    }

    list.style.opacity = "0";
    setTimeout(() => {
        list.hidden = true;
        list.style.display = "none";

        letterEl.hidden = false;
        letterEl.style.opacity = "0";
        letterEl.style.display = "block";
        setTimeout(() => {
            letterEl.style.opacity = "1";
        }, 30);
    }, 300);
}

// fade back to the published letters list
function backToLetters() {
    const list = document.getElementById("letterList");
    const letterEl = document.getElementById("readLetter");
    if (!list || !letterEl) return;

    letterEl.style.opacity = "0";
    setTimeout(() => {
        letterEl.hidden = true;
        letterEl.style.display = "none";

        list.hidden = false;
        list.style.opacity = "0";
        list.style.display = "block";
        setTimeout(() => {
            list.style.opacity = "1";
        }, 30);
    }, 300);
}

window.backToLetters = backToLetters;

document.addEventListener("DOMContentLoaded", renderPublishedLetters);
