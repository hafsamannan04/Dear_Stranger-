// sample letter texts for the modal
const letters = {
    feature:
        "I moved to a new city three months ago and I haven't said more than ten words out loud in a week. Some days I wonder if anyone would notice if I disappeared into the crowd...",

    exam:
        "I have an exam on Monday and my mind keeps telling me I will fail before I even begin. I wish I could quiet that little voice and trust the work I have done.",

    grandmother:
        "My grandmother used to hum while she cooked. Today I caught myself doing the same and, for a moment, the kitchen felt a little less empty.",

    today:
        "I got out of bed today, and I want someone to know that was hard and I did it. It may seem small, but today it was enough.",

    together:
        "I'm always the one who holds everyone else together. I don't think anyone has asked how I am in a long time. I hope someone can hear me here."
};

const dialog = document.getElementById("letterDialog");

// open popup with the clicked letter
document.querySelectorAll("[data-letter]").forEach(button => {
    button.addEventListener("click", () => {
        document.getElementById("dialogLetterText").textContent =
            letters[button.dataset.letter] || letters.feature;

        document.getElementById("replyText").value = "";
        document.getElementById("replyMessage").textContent = "";

        dialog.showModal();
    });
});

document.querySelector(".dialog-close").addEventListener("click", () => {
    dialog.close();
});

// handle reply button click
document.getElementById("sendReply").addEventListener("click", () => {
    const reply = document.getElementById("replyText").value.trim();
    const message = document.getElementById("replyMessage");

    if (reply) {
        message.textContent =
            "Thank you for choosing kindness. Replies will be saved when the site is connected to a backend.";
    } else {
        message.textContent =
            "Write a little kindness before sending.";
    }
});

// close modal when clicking outside it
dialog.addEventListener("click", event => {
    if (event.target === dialog) {
        dialog.close();
    }
});
