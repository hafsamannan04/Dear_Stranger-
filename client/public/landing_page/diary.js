// localStorage key for private diary pages
const DIARY_KEY = "dear_stranger_diary_v1";

// safely read a JSON array from localStorage
function readJson(key, fallback) {
    try {
        const parsed = JSON.parse(localStorage.getItem(key));
        return Array.isArray(parsed) ? parsed : fallback;
    } catch {
        return fallback;
    }
}

// safely save a JSON value to localStorage
function writeJson(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // ignore storage quota errors
    }
}

// format a date into a month heading and short badge label
function formatDateBadge(rawDate) {
    if (!rawDate) return { month: "Private Pages", day: "NOTE" };

    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) {
        return { month: "Private Pages", day: String(rawDate).slice(0, 6).toUpperCase() };
    }

    const month = parsed.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    const day = parsed.toLocaleDateString("en-US", { day: "2-digit", month: "short" }).toUpperCase();
    return { month, day };
}

// read diary entries from DSStore or localStorage
function getDiaryEntries() {
    if (window.DSStore && typeof window.DSStore.getDiaryEntries === "function") {
        const entries = window.DSStore.getDiaryEntries();
        if (Array.isArray(entries)) return entries;
    }
    return readJson(DIARY_KEY, []);
}

// save diary entries to DSStore and localStorage
function saveDiaryEntries(entries) {
    writeJson(DIARY_KEY, entries);
    if (window.DSStore && typeof window.DSStore.saveDiaryEntries === "function") {
        window.DSStore.saveDiaryEntries(entries);
    }
}

let activeSearch = "";
let editingEntryId = null;

// render diary cards grouped by month
function renderDiaryEntries() {
    const list = document.getElementById("diaryEntriesList");
    if (!list) return;

    const entries = getDiaryEntries();
    const query = activeSearch.trim().toLowerCase();

    // filter entries by title, body, or date when searching
    const filtered = query
        ? entries.filter((entry) => {
              const hay = `${entry.title || ""} ${entry.body || ""} ${entry.date || ""}`.toLowerCase();
              return hay.includes(query);
          })
        : entries;

    list.innerHTML = "";

    if (!filtered.length) {
        const note = document.createElement("p");
        note.className = "empty-note";
        note.textContent = query
            ? "No diary pages match your search."
            : "No private diary entries yet. Click + New entry to start one.";
        list.appendChild(note);
        return;
    }

    // group entries under month headings
    const grouped = new Map();
    filtered.forEach((entry, index) => {
        const normalized = {
            id: entry.id || `entry-${index}`,
            title: entry.title || "Private entry",
            body: entry.body || "",
            date: entry.date || new Date().toISOString().slice(0, 10)
        };
        const { month, day } = formatDateBadge(normalized.date);
        if (!grouped.has(month)) grouped.set(month, []);
        grouped.get(month).push({ ...normalized, day });
    });

    grouped.forEach((items, monthLabel) => {
        const groupHeading = document.createElement("h2");
        groupHeading.className = "diary-month";
        groupHeading.textContent = monthLabel;
        list.appendChild(groupHeading);

        items.forEach((entry) => {
            const card = document.createElement("article");
            card.className = "entry-card";

            const badge = document.createElement("div");
            badge.className = "entry-date-badge";
            badge.textContent = entry.day;

            const content = document.createElement("div");
            content.className = "entry-content";

            const title = document.createElement("h3");
            title.textContent = entry.title;

            const preview = document.createElement("p");
            preview.className = "entry-preview";
            preview.textContent = entry.body;

            content.append(title, preview);

            const meta = document.createElement("div");
            meta.className = "entry-meta";

            const tag = document.createElement("span");
            tag.className = "private-pill";
            tag.textContent = "Private";

            const openBtn = document.createElement("button");
            openBtn.type = "button";
            openBtn.className = "link-btn";
            openBtn.textContent = "Open";
            openBtn.addEventListener("click", () => openDiaryDialog(entry));

            meta.append(tag, openBtn);
            card.append(badge, content, meta);
            list.appendChild(card);
        });
    });
}

// open the dialog for creating a new entry or editing an existing one
function openDiaryDialog(entry = null) {
    const dialog = document.getElementById("diaryEntryDialog");
    const heading = document.getElementById("diaryDialogTitle");
    const titleInput = document.getElementById("diaryTitleInput");
    const bodyInput = document.getElementById("diaryBodyInput");

    editingEntryId = entry ? entry.id : null;
    if (heading) heading.textContent = entry ? "Edit diary entry" : "New diary entry";
    if (titleInput) titleInput.value = entry ? entry.title : "";
    if (bodyInput) bodyInput.value = entry ? entry.body : "";

    if (dialog && typeof dialog.showModal === "function") {
        dialog.showModal();
    }
}

document.addEventListener("DOMContentLoaded", () => {
    renderDiaryEntries();

    // live search filter
    const searchInput = document.getElementById("diarySearch");
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            activeSearch = e.target.value || "";
            renderDiaryEntries();
        });
    }

    // open blank entry dialog
    const newBtn = document.getElementById("newEntryBtn");
    if (newBtn) {
        newBtn.addEventListener("click", () => openDiaryDialog(null));
    }

    // close dialog without saving
    const cancelBtn = document.getElementById("cancelDiaryBtn");
    const dialog = document.getElementById("diaryEntryDialog");
    if (cancelBtn && dialog) {
        cancelBtn.addEventListener("click", () => dialog.close());
    }

    // save new or edited diary entry
    const form = document.getElementById("diaryEntryForm");
    if (form) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();

            const titleInput = document.getElementById("diaryTitleInput");
            const bodyInput = document.getElementById("diaryBodyInput");
            const title = (titleInput?.value || "").trim();
            const body = (bodyInput?.value || "").trim();
            if (!title || !body) return;

            const entries = getDiaryEntries().map((item, idx) => ({
                id: item.id || `entry-${idx}`,
                title: item.title || "Private entry",
                body: item.body || "",
                date: item.date || new Date().toISOString().slice(0, 10)
            }));

            if (editingEntryId) {
                const idx = entries.findIndex((item) => item.id === editingEntryId);
                if (idx !== -1) {
                    entries[idx] = { ...entries[idx], title, body };
                }
            } else {
                entries.unshift({
                    id: `entry-${Date.now()}`,
                    title,
                    body,
                    date: new Date().toISOString().slice(0, 10)
                });
            }

            saveDiaryEntries(entries);
            editingEntryId = null;
            if (dialog) dialog.close();
            renderDiaryEntries();
        });
    }
});
