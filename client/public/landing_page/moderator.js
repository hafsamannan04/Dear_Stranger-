// fetch pending letters and render review cards
async function renderQueue() {
    const queue = document.getElementById("queue");
    const countEl = document.getElementById("pendingCount");
    if (!queue || !window.DSStore) return;

    const pending = (await window.DSStore.getLetters()).filter((l) => l.status === "pending");
    if (countEl) {
        countEl.textContent = pending.length === 1 ? "1 letter pending" : `${pending.length} letters pending`;
    }

    queue.innerHTML = "";
    if (!pending.length) {
        queue.innerHTML = '<article class="mod-card"><p>No pending letters right now.</p></article>';
        return;
    }

    pending.forEach((letter) => {
        const card = document.createElement("article");
        card.className = "mod-card";

        const small = document.createElement("small");
        small.textContent = letter.submittedAt || "Submitted recently";

        const p = document.createElement("p");
        p.textContent = letter.body;

        // action buttons
        const actions = document.createElement("div");
        actions.className = "card-actions";
        actions.innerHTML =
            '<button type="button" class="approve-btn" data-action="approve">✓ Approve</button>' +
            '<button type="button" class="reject-btn" data-action="reject">Reject</button>';

        const [approveBtn, rejectBtn] = actions.querySelectorAll("button");

        // optional reject reason dropdown
        const select = document.createElement("select");
        select.setAttribute("aria-label", "Reason (optional)");
        [
            ["", "Reason (optional)"],
            ["pii", "Contains names or personal details"],
            ["harm", "Harmful or abusive content"],
            ["spam", "Spam or link"]
        ].forEach(([val, label]) => select.add(new Option(label, val)));

        const msg = document.createElement("p");
        msg.className = "decision-msg";
        msg.setAttribute("aria-live", "polite");

        // save decision and re-render
        const decide = async (action) => {
            approveBtn.disabled = rejectBtn.disabled = select.disabled = true;
            const reason = select.value ? select.options[select.selectedIndex].text : "";
            const nextStatus = action === "approve" ? "approved" : "rejected";

            await window.DSStore.setStatus(letter.id, nextStatus, reason);
            msg.textContent = action === "approve"
                ? "Approved and moved to Published."
                : `Rejected${reason ? ` (${reason})` : ""}.`;
            setTimeout(renderQueue, 250);
        };

        approveBtn.addEventListener("click", () => decide("approve"));
        rejectBtn.addEventListener("click", () => decide("reject"));

        card.append(small, p, actions, select, msg);
        queue.appendChild(card);
    });
}

document.addEventListener("DOMContentLoaded", renderQueue);
