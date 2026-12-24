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

const deleteBtn = document.getElementById("deleteAccountBtn");
const dangerStatus = document.getElementById("dangerStatus");
if (deleteBtn && dangerStatus) {
    deleteBtn.addEventListener("click", () => {
        dangerStatus.textContent = "Account deletion requires backend confirmation.";
    });
}
