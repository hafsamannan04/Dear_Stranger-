// tab switching for settings panels
const tabButtons = document.querySelectorAll(".tab-btn");
const panels = {
    accountSection: document.getElementById("accountSection"),
    privacySection: document.getElementById("privacySection"),
    dangerSection: document.getElementById("dangerSection")
};

tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        const targetId = btn.dataset.section;
        tabButtons.forEach((b) => b.classList.toggle("active", b === btn));

        if (targetId === "dangerSection") {
            panels.accountSection.hidden = true;
            panels.privacySection.hidden = true;
            panels.dangerSection.hidden = false;
        } else {
            Object.entries(panels).forEach(([id, el]) => {
                el.hidden = id !== targetId;
            });
        }
    });
});

// load and save local preferences via DSStore
const penNameInput = document.getElementById("penNameInput");
const accountStatus = document.getElementById("accountStatus");
const privateDefault = document.getElementById("privateDefault");
const replyNotify = document.getElementById("replyNotify");

if (window.DSStore) {
    const saved = window.DSStore.getSettings();
    if (penNameInput) penNameInput.value = saved.penName || "";
    if (privateDefault) privateDefault.checked = Boolean(saved.privateDefault);
    if (replyNotify) replyNotify.checked = Boolean(saved.replyNotify);

    if (penNameInput) {
        penNameInput.addEventListener("change", () => {
            window.DSStore.updateSettings({ penName: penNameInput.value.trim() });
            if (accountStatus) accountStatus.textContent = "Saved locally.";
        });
    }

    if (privateDefault) {
        privateDefault.addEventListener("change", () => {
            window.DSStore.updateSettings({ privateDefault: privateDefault.checked });
        });
    }

    if (replyNotify) {
        replyNotify.addEventListener("change", () => {
            window.DSStore.updateSettings({ replyNotify: replyNotify.checked });
        });
    }
}

// inject modal styles once
function ensureModalStyles() {
    if (document.getElementById("dsModalStyles")) return;
    const style = document.createElement("style");
    style.id = "dsModalStyles";
    style.textContent = `
        .ds-modal-backdrop {
            position: fixed;
            inset: 0;
            z-index: 9999;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px;
            background: rgba(92, 31, 49, 0.36);
            backdrop-filter: blur(7px);
            animation: dsFadeIn 0.18s ease-out;
        }
        .ds-modal-card {
            width: 100%;
            max-width: 440px;
            padding: 32px 28px 28px;
            border-radius: 24px;
            border: 1px solid rgba(176, 62, 92, 0.24);
            background: linear-gradient(180deg, #fff6f8 0%, #fce8ee 100%);
            box-shadow: 0 24px 60px rgba(82, 24, 42, 0.22);
            text-align: center;
            animation: dsCardRise 0.2s ease-out;
        }
        .ds-modal-eyebrow {
            margin: 0 0 8px;
            font-family: Georgia, "Times New Roman", serif;
            font-style: italic;
            font-size: 0.95rem;
            letter-spacing: 0.06em;
            color: #9e3b55;
        }
        .ds-modal-card h2 {
            margin: 0 0 10px;
            font-size: 1.9rem;
            line-height: 1.15;
            color: #641d31;
        }
        .ds-modal-copy {
            margin: 0 0 24px;
            font-size: 0.95rem;
            line-height: 1.6;
            color: #5b3a44;
        }
        .ds-modal-actions {
            display: flex;
            align-items: stretch;
            gap: 12px;
        }
        .ds-modal-btn {
            flex: 1 1 0;
            min-height: 46px;
            padding: 12px 16px;
            border-radius: 12px;
            font-size: 0.92rem;
            font-weight: 600;
            line-height: 1.2;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: transform 0.15s ease, background-color 0.15s ease, border-color 0.15s ease;
        }
        .ds-modal-cancel {
            border: 1.5px solid #d49aa9;
            background: #fff9fb;
            color: #641d31;
        }
        .ds-modal-cancel:hover:not(:disabled) {
            background: #f9dbe3;
            border-color: #b45a73;
        }
        .ds-modal-confirm {
            border: 1.5px solid #8c2341;
            background: #8c2341;
            color: #fff8fa;
        }
        .ds-modal-confirm:hover:not(:disabled) {
            background: #711932;
            border-color: #711932;
        }
        .ds-modal-btn:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }
        @keyframes dsFadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes dsCardRise {
            from { opacity: 0; transform: translateY(10px) scale(0.98); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }
    `;
    document.head.appendChild(style);
}

// custom confirmation dialog for account deletion
function openDeleteModal() {
    return new Promise((resolve) => {
        ensureModalStyles();

        const backdrop = document.createElement("div");
        backdrop.className = "ds-modal-backdrop";
        backdrop.setAttribute("role", "dialog");
        backdrop.setAttribute("aria-modal", "true");
        backdrop.setAttribute("aria-labelledby", "dsDeleteModalTitle");

        backdrop.innerHTML = `
            <div class="ds-modal-card">
                <p class="ds-modal-eyebrow">Danger Zone</p>
                <h2 id="dsDeleteModalTitle">Delete your account?</h2>
                <p class="ds-modal-copy">
                    Your writer account will be deleted and you will be signed out immediately.
                    You won't be able to log back in with this account.
                </p>
                <div class="ds-modal-actions">
                    <button type="button" class="ds-modal-btn ds-modal-cancel" data-action="cancel">Keep account</button>
                    <button type="button" class="ds-modal-btn ds-modal-confirm" data-action="confirm">Yes, delete account</button>
                </div>
            </div>
        `;

        function cleanup(result) {
            window.removeEventListener("keydown", onKeyDown);
            backdrop.remove();
            resolve(result);
        }

        function onKeyDown(event) {
            if (event.key === "Escape") cleanup(false);
        }

        backdrop.addEventListener("click", (event) => {
            if (event.target === backdrop) cleanup(false);
        });

        backdrop.querySelector('[data-action="cancel"]').addEventListener("click", () => cleanup(false));
        backdrop.querySelector('[data-action="confirm"]').addEventListener("click", () => cleanup(true));

        window.addEventListener("keydown", onKeyDown);
        document.body.appendChild(backdrop);
    });
}

// delete account via API and wipe local state
const deleteBtn = document.getElementById("deleteAccountBtn");
const dangerStatus = document.getElementById("dangerStatus");
if (deleteBtn && dangerStatus) {
    deleteBtn.addEventListener("click", async () => {
        const confirmed = await openDeleteModal();
        if (!confirmed) return;

        deleteBtn.disabled = true;
        dangerStatus.textContent = "Deleting account...";

        try {
            const res = await fetch("/api/writers/me", {
                method: "DELETE",
                credentials: "include"
            });

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                dangerStatus.textContent = data.error || "Could not delete account.";
                deleteBtn.disabled = false;
                return;
            }

            localStorage.clear();
            dangerStatus.textContent = "Account deleted. Redirecting...";
            setTimeout(() => {
                window.location.href = "index.html";
            }, 800);
        } catch (err) {
            dangerStatus.textContent = "Server unavailable. Please try again.";
            deleteBtn.disabled = false;
        }
    });
}
