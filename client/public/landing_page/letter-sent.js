// get letter id from the url query string
const params = new URLSearchParams(window.location.search);
const letterId = params.get("id");

const greetingEl = document.getElementById("letterGreeting");
const bodyEl = document.getElementById("letterBody");
const replyForm = document.getElementById("replyForm");
const replyInput = document.getElementById("replyInput");
const replyStatus = document.getElementById("replyStatus");
const repliesList = document.getElementById("repliesList");
const replyCount = document.getElementById("replyCount");

// load the matching letter from store
const currentLetter = window.DSStore ? window.DSStore.getLetterById(letterId) : null;

// display letter paragraphs and all replies
function renderLetterAndReplies() {
    if (greetingEl && currentLetter) {
        greetingEl.textContent = currentLetter.title || "Dear Stranger,";
    }
    if (bodyEl && currentLetter) {
        bodyEl.innerHTML = "";
        String(currentLetter.body || "")
            .split(/\n+/)
            .filter(Boolean)
            .forEach((paragraph) => {
                const p = document.createElement("p");
                p.textContent = paragraph;
                bodyEl.appendChild(p);
            });
    }

    const replies = (currentLetter && currentLetter.replies) || [];
    if (replyCount) replyCount.textContent = String(replies.length);
    if (!repliesList) return;

    repliesList.innerHTML = "";
    replies.forEach((r) => {
        const item = document.createElement("article");
        item.className = "reply-item";

        const small = document.createElement("small");
        small.textContent = r.meta || "A RESPONSE";

        const h3 = document.createElement("h3");
        h3.textContent = "RESPONDER";

        const p = document.createElement("p");
        p.textContent = r.text;

        item.append(small, h3, p);
        repliesList.appendChild(item);
    });
}

// initial render
renderLetterAndReplies();

// handle submitting a new reply
if (replyForm) {
    replyForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const text = replyInput.value.trim();

        if (!text) {
            replyStatus.textContent = "Write a little kindness before sending.";
            return;
        }

        if (window.DSStore && currentLetter) {
            window.DSStore.addReply(currentLetter.id, text);
            currentLetter.replies.push({ meta: "A RESPONSE · JUST NOW", text });
        }

        renderLetterAndReplies();
        replyInput.value = "";
        replyStatus.textContent = "Your reply was saved locally as RESPONDER.";
    });
}
