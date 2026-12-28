import { useEffect, useState, useRef } from "react";

export default function Diary({ onGo }) {
  const [entries, setEntries] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const dialog = useRef(null);

  useEffect(() => {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "/landing_page/diary.css";
    document.head.appendChild(stylesheet);

    return () => stylesheet.remove();
  }, []);

  async function request(path, options) {
    const response = await fetch(path, options);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Request failed.");
    }

    return data;
  }

  async function loadEntries() {
    try {
      const data = await request("/api/diary");
      setEntries(data);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    loadEntries();
  }, []);

  function openEntry(entry = null) {
    setEditingId(entry?._id || null);
    setTitle(entry?.title || "");
    setBody(entry?.body || "");
    setMessage("");
    dialog.current.showModal();
  }

  async function saveEntry(event) {
    event.preventDefault();

    if (!title.trim() || !body.trim()) {
      setMessage("Please complete both fields.");
      return;
    }

    if (saving) return;
    setSaving(true);

    try {
      await request(
        editingId ? `/api/diary/${editingId}` : "/api/diary",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            body: body.trim()
          })
        }
      );

      dialog.current.close();
      setMessage("Diary entry saved.");
      await loadEntries();

    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    try {
      await request("/api/writers/logout", {
        method: "POST"
      });

      onGo("choose");

    } catch (error) {
      setMessage(error.message);
    }
  }

  const filtered = entries.filter(entry =>
    `${entry.title} ${entry.body} ${entry.date}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  const grouped = {};

  filtered.forEach(entry => {
    const date = new Date(entry.date);

    const month = date.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric"
    });

    if (!grouped[month]) {
      grouped[month] = [];
    }

    grouped[month].push(entry);
  });

  return (
    <>
      <header className="site-header">
        <div className="brand-block">
          <a className="brand-wordmark" href="#desk"
            onClick={event => {
              event.preventDefault();
              onGo("desk");
            }}>

            <svg className="brand-feather" viewBox="0 0 24 24"
              fill="none" stroke="currentColor"
              strokeWidth="1.5" strokeLinecap="round"
              strokeLinejoin="round" aria-hidden="true">
              <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"></path>
              <line x1="16" y1="8" x2="2" y2="22"></line>
              <line x1="17.5" y1="15" x2="9" y2="15"></line>
            </svg>

            <span>Dear Stranger</span>
          </a>

          <p className="brand-sub">
            A PLACE FOR WORDS AND KINDNESS
          </p>
        </div>

        <nav className="desk-nav" aria-label="Desk navigation">
          <a href="#desk" onClick={event => {
            event.preventDefault();
            onGo("desk");
          }}>Desk</a>

          <a className="active" href="#diary"
            onClick={event => event.preventDefault()}>
            Diary
          </a>

          <a href="#write" onClick={event => {
  event.preventDefault();
  onGo("write");
}}>Write</a>
          <a href="#published" onClick={event => {
  event.preventDefault();
  onGo("published");
}}>Published</a>
          <a href="#inbox" onClick={event => {
  event.preventDefault();
  onGo("inbox");
}}>Inbox</a>
          <a href="#settings" onClick={event => {
  event.preventDefault();
  onGo("settings");
}}>Settings</a>
          <a href="#moderator" onClick={event => {
  event.preventDefault();
  onGo("moderator");
}}>Moderator</a>
        </nav>

        <a className="logout" href="#logout"
          onClick={event => {
            event.preventDefault();
            logout();
          }}>Log Out</a>
      </header>

      <main className="diary-main">

        <section className="intro">
          <p className="eyebrow">PRIVATE &amp; UNSHARED</p>
          <h1>My Diary</h1>
          <p>Only you can see these pages.</p>
        </section>

        <p role="status">{message}</p>

        <div className="diary-layout">
          <section className="diary-view" aria-label="Diary entries">

            <div id="diaryEntriesList" className="entries-grid">

              {filtered.length === 0 && (
                <p className="empty-note">
                  {search
                    ? "No diary pages match your search."
                    : "No private diary entries yet. Click + New entry to start one."}
                </p>
              )}

              {Object.entries(grouped).map(([month, items]) => (
                <div key={month}>
                  <h2 className="diary-month">{month}</h2>

                  {items.map(entry => (
                    <article className="entry-card" key={entry._id}>

                      <div className="entry-date-badge">
                        {new Date(entry.date).toLocaleDateString("en-US", {
                          day: "2-digit",
                          month: "short"
                        }).toUpperCase()}
                      </div>

                      <div className="entry-content">
                        <h3>{entry.title}</h3>
                        <p className="entry-preview">{entry.body}</p>
                      </div>

                      <div className="entry-meta">
                        <span className="private-pill">Private</span>

                        <button type="button" className="link-btn"
                          onClick={() => openEntry(entry)}>
                          Open
                        </button>
                      </div>

                    </article>
                  ))}
                </div>
              ))}

            </div>
          </section>

          <aside className="diary-sidebar" aria-label="Diary controls">
            <label htmlFor="diarySearch" className="diary-search-label">
              Search my pages
            </label>

            <input id="diarySearch" type="search"
              className="diary-search"
              placeholder="Search diary..."
              value={search}
              onChange={event => setSearch(event.target.value)} />

            <button type="button" className="primary-entry-btn"
              onClick={() => openEntry()}>
              + New entry
            </button>
          </aside>
        </div>

        <dialog ref={dialog} className="diary-dialog"
          onCancel={event => {
            if (saving) event.preventDefault();
          }}>

          <form onSubmit={saveEntry}>
            <h2>
              {editingId ? "Edit diary entry" : "New diary entry"}
            </h2>

            <label htmlFor="diaryTitleInput">Title</label>
            <input id="diaryTitleInput" type="text"
              value={title}
              onChange={event => setTitle(event.target.value)}
              required />

            <label htmlFor="diaryBodyInput">Entry</label>
            <textarea id="diaryBodyInput" rows={7}
              value={body}
              onChange={event => setBody(event.target.value)}
              required />

            <p role="alert">{message}</p>

            <div className="dialog-actions">
              <button type="button" className="secondary-btn"
                disabled={saving}
                onClick={() => dialog.current.close()}>
                Cancel
              </button>

              <button type="submit" className="primary-entry-btn"
                disabled={saving}>
                {saving ? "Saving..." : "Save entry"}
              </button>
            </div>
          </form>
        </dialog>

        <footer className="site-footer">
          <div className="footer-grid">
            <div className="footer-col">
              <div className="footer-logo">Dear Stranger</div>
              <p className="footer-note">
                Be kind. Be gentle. Someone is reading.
              </p>

              <div className="social-links">
                <a href="https://www.instagram.com/reports.dearstranger/" target="_blank" rel="noopener noreferrer">IG</a>
                <a href="https://x.com/dearstranger123" target="_blank" rel="noopener noreferrer">X</a>
                <a href="https://www.tiktok.com/@dearstranger.team" target="_blank" rel="noopener noreferrer">TT</a>
              </div>
            </div>

            <div className="footer-col">
              <h4>Safety &amp; Reports</h4>
              <p className="footer-note">
                Flag harmful posts or reach our team:
              </p>

              <a className="footer-email" href="https://mail.google.com/mail/?view=cm&fs=1&to=reports.dearstranger@gmail.com&su=Report%20-%20Dear%20Stranger"
              target="_blank" rel="noopener noreferrer">reports.dearstranger@gmail.com</a>

            </div>

            <div className="footer-col">
              <h4>Emergency Support</h4>
              <p className="footer-note">
                Not an emergency service. In crisis, call:
              </p>

              <div className="emergency-links">
                <a href="tel:999"><strong>999</strong> Police (UAE)</a>
                <a href="tel:998"><strong>998</strong> Ambulance (UAE)</a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 Dear Stranger</span>
            <a href="/landing_page/guidelines.html">Guidelines</a>
          </div>
        </footer>

      </main>
    </>
  );
}
