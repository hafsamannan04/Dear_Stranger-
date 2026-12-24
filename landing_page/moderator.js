function renderQueue() {
    const queue = document.getElementById("queue");
    const countEl = document.getElementById("pendingCount");
    if (!queue || !window.DSStore) return;

    const pending = window.DSStore.getLetters().filter((l) => l.status === "pending");
    if (countEl) {
        countEl.textContent =
            pending.length === 1 ? "1 letter pending" : `${pending.length} letters pending`;
    }

    queue.innerHTML = "";
    if (!pending.length) {
        const empty = document.createElement("article");
        empty.className = "mod-card";
        empty.innerHTML = "<p>No pending letters right now.</p>";
        queue.appendChild(empty);
        return;
    }

    pending.forEach((letter) => {
        const card = document.createElement("article");
        card.className = "mod-card";

        const small = document.createElement("small");
        small.textContent = letter.submittedAt || "Submitted recently";

        const p = document.createElement("p");
        p.textContent = letter.body;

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

        const select = document.createElement("select");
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

        const msg = document.createElement("p");
        msg.className = "decision-msg";
        msg.setAttribute("aria-live", "polite");

        const handleDecision = (action) => {
            const reasonText = select.value ? select.options[select.selectedIndex].text : "";
            window.DSStore.setStatus(
                letter.id,
                action === "approve" ? "approved" : "rejected",
                reasonText
            );
            msg.textContent =
                action === "approve"
                    ? "Approved and moved to Published."
                    : `Rejected${reasonText ? ` (${reasonText})` : ""}.`;
            setTimeout(renderQueue, 250);
        };

        approveBtn.addEventListener("click", () => handleDecision("approve"));
        rejectBtn.addEventListener("click", () => handleDecision("reject"));

        card.append(small, p, actions, select, msg);
        queue.appendChild(card);
    });
}

document.addEventListener("DOMContentLoaded", renderQueue);
