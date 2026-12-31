// grab dom elements for the reply form and list
const replyForm = document.getElementById("replyForm");
const replyInput = document.getElementById("replyInput");
const replyStatus = document.getElementById("replyStatus");
const repliesList = document.getElementById("repliesList");
const replyCount = document.getElementById("replyCount");

if (replyForm) {
    // append new reply on submit and bump the counter
    replyForm.addEventListener("submit", event => {
        event.preventDefault();
        const text = replyInput.value.trim();

        if (!text) {
            replyStatus.textContent = "Write a little kindness before sending.";
            return;
        }

        // build reply card using textContent for the body to avoid xss
        const item = document.createElement("article");
        item.className = "reply-item";
        item.innerHTML =
            "<small>A RESPONSE · JUST NOW</small>" +
            "<h3>RESPONDER</h3>" +
            "<p></p>";
        item.querySelector("p").textContent = text;
        repliesList.appendChild(item);

        // update visible count in memory only
        const currentCount = Number(replyCount.textContent || "0");
        replyCount.textContent = String(currentCount + 1);

        replyInput.value = "";
        replyStatus.textContent = "Your reply was added locally. Connect your backend to persist it.";
    });
}
