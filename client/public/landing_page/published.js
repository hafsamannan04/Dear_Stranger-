// storage key and moderation labels
const LETTERS_KEY = "dear_stranger_letters_v1";
const STATUS_LABELS = { pending: "Pending Review", approved: "Published", rejected: "Not approved" };

// read letters via DSStore or localStorage fallback
function readLetters() {
    if (window.DSStore?.getLetters) {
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

function findLetterById(letterId) {
    return window.DSStore?.getLetterById?.(letterId)
        || readLetters().find((item, idx) => String(item.id ?? idx) === String(letterId))
        || null;
}

function withdrawLetterById(letterId, fallbackIndex) {
    if (window.DSStore?.removeLetter) return window.DSStore.removeLetter(letterId);
    const updated = readLetters().filter((item, idx) => (item.id ?? idx) !== (letterId ?? fallbackIndex));
    try { localStorage.setItem(LETTERS_KEY, JSON.stringify(updated)); } catch {}
}

// badge text and helper copy for each status
function getStatusMeta(status) {
    const key = ["pending", "approved", "rejected"].includes(status) ? status : "pending";
    if (key === "approved") return { key, label: STATUS_LABELS.approved, note: "" };
    if (key === "rejected") return { key, label: STATUS_LABELS.rejected, note: "This letter wasn't published. Please check the guidelines." };
    return { key, label: STATUS_LABELS.pending, note: "Usually reviewed within 24 hours" };
}

// render published cards, status boxes, and actions
function renderPublishedLetters() {
    const container = document.getElementById("letters");
    if (!container) return;

    const letters = readLetters();
    container.innerHTML = "";
    if (!letters.length) {
        container.innerHTML = '<p class="noletters">No letters yet</p>';
        return;
    }

    letters.forEach((letter, index) => {
        const letterId = letter.id ?? index;
        const replies = Array.isArray(letter.replies) ? letter.replies : [];
        const status = getStatusMeta(letter.status);

        const article = document.createElement("article");
        article.className = "letter";
        article.innerHTML = `
            <div class="lettercard">
                <small>A LETTER FROM A WRITER</small>
                <h4></h4>
                <p class="lettertext"></p>
                <div class="card-footer">
                    <span class="replycount">${replies.length === 1 ? "1 reply" : `${replies.length} replies`}</span>
                    <button type="button" class="readletter">Read letter</button>
                </div>
            </div>
            <aside class="letterstatus">
                <span class="status ${status.key}">${status.label}</span>
                ${status.note ? `<p class="status-note">${status.note}</p>` : ""}
                <div class="status-actions">
                    <a href="inbox.html?letter=${encodeURIComponent(letterId)}">View replies</a>
                    <button type="button" class="link-btn">Withdraw letter</button>
                </div>
            </aside>
        `;

        article.querySelector("h4").textContent = letter.title || "Dear Stranger,";
        article.querySelector(".lettertext").textContent = letter.body || letter.text || "";
        article.querySelector(".readletter").addEventListener("click", () => openLetter(letterId));
        article.querySelector(".link-btn").addEventListener("click", () => {
            withdrawLetterById(letterId, index);
            renderPublishedLetters();
        });

        container.appendChild(article);
    });
}

// crossfade between list and full letter reader
function toggleView(hideEl, showEl) {
    if (!hideEl || !showEl) return;
    hideEl.style.opacity = "0";
    setTimeout(() => {
        hideEl.hidden = true;
        hideEl.style.display = "none";
        showEl.hidden = false;
        showEl.style.opacity = "0";
        showEl.style.display = "block";
        setTimeout(() => { showEl.style.opacity = "1"; }, 30);
    }, 300);
}

function openLetter(letterId) {
    const found = letterId !== undefined ? findLetterById(letterId) : null;
    const fullLetter = document.getElementById("fullLetter");
    if (fullLetter && found) fullLetter.textContent = found.body || found.text || "";
    toggleView(document.getElementById("letterList"), document.getElementById("readLetter"));
}

function backToLetters() {
    toggleView(document.getElementById("readLetter"), document.getElementById("letterList"));
}

window.backToLetters = backToLetters;
document.addEventListener("DOMContentLoaded", renderPublishedLetters);
