// letters key shared with published and desk pages
const INBOX_LETTERS_KEY = "dear_stranger_letters_v1";

// read letters from DSStore or localStorage
function getInboxLetters() {
    if (window.DSStore && typeof window.DSStore.getLetters === "function") {
        const list = window.DSStore.getLetters();
        if (Array.isArray(list)) return list;
    }
    try {
        const parsed = JSON.parse(localStorage.getItem(INBOX_LETTERS_KEY));
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

// build the left sidebar list and right-hand reply thread
function renderInbox() {
    const notifAside = document.getElementById("notifications");
    const emptyNote = notifAside?.querySelector(".nonotif");
    const templateNote = notifAside?.querySelector(".notes");
    const selectPrompt = document.getElementById("selectLetter");
    const selectedWrap = document.getElementById("selectedLetter");
    const letterBody = document.getElementById("letterBody");
    const replyCount = document.getElementById("replyCount");
    const responseWrap = document.getElementById("response");
    const replyTemplate = responseWrap?.querySelector(".reply");
    const readAndReplyBtn = document.getElementById("readAndReplyBtn");

    if (!notifAside || !templateNote || !responseWrap || !replyTemplate) return;

    const letters = getInboxLetters();

    // clear previously cloned sidebar items before re-rendering
    notifAside.querySelectorAll(".note-item").forEach((el) => el.remove());

    if (!letters.length) {
        if (emptyNote) emptyNote.hidden = false;
        if (selectPrompt) selectPrompt.hidden = false;
        if (selectedWrap) selectedWrap.hidden = true;
        return;
    }

    if (emptyNote) emptyNote.hidden = true;

    // support deep-linking from published.html (?letter=...)
    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get("letter");
    let activeIndex = requestedId
        ? letters.findIndex((item, i) => String(item.id ?? i) === requestedId)
        : 0;
    if (activeIndex < 0) activeIndex = 0;

    // show one letter and all of its anonymous replies
    function selectLetter(index) {
        activeIndex = index;
        const current = letters[index];
        if (!current) return;

        notifAside.querySelectorAll(".note-item").forEach((el, i) => {
            el.classList.toggle("active", i === index);
        });

        const replies = Array.isArray(current.replies) ? current.replies : [];

        if (selectPrompt) selectPrompt.hidden = true;
        if (selectedWrap) selectedWrap.hidden = false;
        if (letterBody) letterBody.textContent = current.body || current.text || "";
        if (replyCount) {
            replyCount.textContent = `${replies.length} ${replies.length === 1 ? "reply" : "replies"}`;
        }
        if (readAndReplyBtn) {
            readAndReplyBtn.onclick = () => {
                window.location.href = "gazette.html";
            };
        }

        // remove old reply clones before rendering the selected letter's replies
        responseWrap.querySelectorAll(".reply-item").forEach((el) => el.remove());

        if (!replies.length) {
            const emptyReply = document.createElement("p");
            emptyReply.className = "empty-replies reply-item";
            emptyReply.textContent = "No replies yet. Kind words will appear here once approved.";
            responseWrap.appendChild(emptyReply);
            return;
        }

        replies.forEach((reply) => {
            const node = replyTemplate.cloneNode(true);
            node.hidden = false;
            node.classList.add("reply-item");

            const dateEl = node.querySelector(".replydate");
            const responderEl = node.querySelector(".responder");
            const textEl = node.querySelector(".replytext");

            if (dateEl) dateEl.textContent = `A RESPONSE · ${reply.date || "Recently"}`;
            if (responderEl) responderEl.textContent = reply.author || "RESPONDER";
            if (textEl) textEl.textContent = reply.text || reply.body || "";

            responseWrap.appendChild(node);
        });
    }

    // clone the HTML template for each letter in the sidebar
    letters.forEach((letter, index) => {
        const replies = Array.isArray(letter.replies) ? letter.replies : [];
        const item = templateNote.cloneNode(true);
        item.hidden = false;
        item.classList.add("note-item");
        item.setAttribute("role", "button");
        item.tabIndex = 0;

        const countEl = item.querySelector(".notifcount");
        const previewEl = item.querySelector(".preview");
        const body = letter.body || letter.text || "";

        if (countEl) countEl.textContent = String(replies.length || index + 1);
        if (previewEl) {
            previewEl.textContent = body.length > 95 ? `${body.slice(0, 95)}...` : body;
        }

        const activate = () => selectLetter(index);
        item.addEventListener("click", activate);
        item.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                activate();
            }
        });

        notifAside.appendChild(item);
    });

    selectLetter(activeIndex);
}

document.addEventListener("DOMContentLoaded", renderInbox);
