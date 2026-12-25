// load and show all letters waiting for review
async function renderQueue() {
    const queue = document.getElementById("queue");
    const countEl = document.getElementById("pendingCount");
    if (!queue || !window.DSStore) return;

    // grab only the pending letters from storage
    const letters = await window.DSStore.getLetters();
    const pending = letters.filter((l) => l.status === "pending");

    // update the counter at the top
    if (countEl) {
        countEl.textContent =
            pending.length === 1 ? "1 letter pending" : `${pending.length} letters pending`;
    }

    // clear old cards before re-rendering
    queue.innerHTML = "";
    if (!pending.length) {
        const empty = document.createElement("article");
        empty.className = "mod-card";
        empty.innerHTML = "<p>No pending letters right now.</p>";
        queue.appendChild(empty);
        return;
    }

    // build a card for each pending letter
    pending.forEach((letter) => {
        const card = document.createElement("article");
        card.className = "mod-card";

        const small = document.createElement("small");
        small.textContent = letter.submittedAt || "Submitted recently";

        const p = document.createElement("p");
        p.textContent = letter.body;

        // approve and reject buttons
        const actions = document.createElement("div");
        actions.className = "card-actions";

        const approveBtn = document.createElement("button");
        approveBtn.type = "button";
        approveBtn.className = "approve-btn";
        approveBtn.dataset.action = "approve";
        approveBtn.textContent = "✓ Approve";

        const rejectBtn = document.createElement("button");
        rejectBtn.type = "button";
        rejectBtn.className = "reject-btn";
        rejectBtn.dataset.action = "reject";
        rejectBtn.textContent = "Reject";

        actions.append(approveBtn, rejectBtn);

        // optional dropdown for rejection reason
        const select = document.createElement("select");
        select.id = `reason-${letter.id}`;
        select.name = `reason-${letter.id}`;
        select.setAttribute("aria-label", "Reason (optional)");
        [
            ["", "Reason (optional)"],
            ["pii", "Contains names or personal details"],
            ["harm", "Harmful or abusive content"],
            ["spam", "Spam or link"]
        ].forEach(([val, label]) => {
            const opt = document.createElement("option");
            opt.value = val;
            opt.textContent = label;
            select.appendChild(opt);
        });

        // shows confirmation message after clicking a button
        const msg = document.createElement("p");
        msg.className = "decision-msg";
        msg.setAttribute("aria-live", "polite");

        // save approve/reject decision and refresh the queue
        const handleDecision = async (action) => {
            // lock controls so we don't double-submit
            approveBtn.disabled = true;
            rejectBtn.disabled = true;
            select.disabled = true;

            const reasonText = select.value ? select.options[select.selectedIndex].text : "";
            const nextStatus = action === "approve" ? "approved" : "rejected";

            await window.DSStore.setStatus(letter.id, nextStatus, reasonText);

            msg.textContent =
                action === "approve"
                    ? "Approved and moved to Published."
                    : `Rejected${reasonText ? ` (${reasonText})` : ""}.`;

            // tiny delay so the user sees the message before the card disappears
            setTimeout(renderQueue, 250);
        };

        approveBtn.addEventListener("click", () => handleDecision("approve"));
        rejectBtn.addEventListener("click", () => handleDecision("reject"));

        card.append(small, p, actions, select, msg);
        queue.appendChild(card);
    });
}

// run once the page finishes loading
document.addEventListener("DOMContentLoaded", renderQueue);
