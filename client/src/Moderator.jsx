import { useEffect, useState } from "react";

export default function Moderator({ onGo }) {
  const [letters, setLetters] = useState([]);
  const [reasons, setReasons] = useState({});
  const [message, setMessage] = useState("");
  const [processing, setProcessing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "/landing_page/moderator.css";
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

  async function loadQueue() {
    try {
      const data = await request("/api/moderation/letters");
      setLetters(data);
      setAllowed(true);

    } catch (error) {
      setAllowed(false);
      setLetters([]);
      setMessage(error.message);

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQueue();
  }, []);

  async function handleDecision(id, status) {
    if (processing) return;

    setProcessing(true);
    setMessage("");

    try {
      await request(`/api/moderation/letters/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          status: status,
          reason: status === "rejected" ? reasons[id] || "" : ""
        })
      });

      setMessage(
        status === "approved"
          ? "Approved and moved to Published."
          : "Letter rejected."
      );

      await loadQueue();

    } catch (error) {
      setMessage(error.message);

    } finally {
      setProcessing(false);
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

  return (
    <>
      <header className="site-header">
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

        <nav className="desk-nav" aria-label="Desk navigation">

          <a href="#desk" onClick={event => {
            event.preventDefault();
            onGo("desk");
          }}>Desk</a>

          <a href="#diary" onClick={event => {
            event.preventDefault();
            onGo("diary");
          }}>Diary</a>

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

          <a className="active" href="#moderator"
            onClick={event => event.preventDefault()}>
            Moderator
          </a>
        </nav>

        <a className="logout" href="#logout"
          onClick={event => {
            event.preventDefault();
            logout();
          }}>Log out</a>
      </header>

      <main>
        <section className="intro">
          <h1>Letters waiting for review</h1>

          <p id="pendingCount">
            {loading
              ? "Loading letters..."
              : !allowed
                ? "Moderation queue unavailable."
                : letters.length === 1
                  ? "1 letter pending"
                  : `${letters.length} letters pending`}
          </p>
        </section>

        <p className="decision-msg" role="status">
          {message}
        </p>

        <div className="mod-layout">
          <section className="queue" id="queue">

            {!loading && allowed && letters.length === 0 && (
              <article className="mod-card">
                <p>No pending letters right now.</p>
              </article>
            )}

            {allowed && letters.map(letter => (
              <article className="mod-card" key={letter._id}>

                <small>
                  {letter.createdAt
                    ? new Date(letter.createdAt).toLocaleDateString()
                    : "Submitted recently"}
                </small>

                <p>{letter.body}</p>

                <div className="card-actions">
                  <button type="button"
                    className="approve-btn"
                    disabled={processing}
                    onClick={() =>
                      handleDecision(letter._id, "approved")
                    }>
                    ✓ Approve
                  </button>

                  <button type="button"
                    className="reject-btn"
                    disabled={processing}
                    onClick={() =>
                      handleDecision(letter._id, "rejected")
                    }>
                    Reject
                  </button>
                </div>

                <select
                  aria-label="Reason (optional)"
                  disabled={processing}
                  value={reasons[letter._id] || ""}
                  onChange={event => {
                    setReasons({
                      ...reasons,
                      [letter._id]: event.target.value
                    });
                  }}>

                  <option value="">Reason (optional)</option>

                  <option value="Contains names or personal details">
                    Contains names or personal details
                  </option>

                  <option value="Harmful or abusive content">
                    Harmful or abusive content
                  </option>

                  <option value="Spam or link">
                    Spam or link
                  </option>
                </select>
              </article>
            ))}
          </section>

          <aside className="guidelines-box">
            <h2>Review guidelines</h2>

            <ul>
              <li>No names or personal details</li>
              <li>No hate or harmful content</li>
              <li>Written with honesty</li>
              <li>Safe for readers</li>
            </ul>
          </aside>
        </div>

        <footer className="site-footer">
          <div className="footer-grid">

            <div className="footer-col">
              <div className="footer-logo">Dear Stranger</div>

              <p className="footer-note">
                Be kind. Be gentle. Someone is reading.
              </p>

              <div className="social-links" aria-label="Social media">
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
                <a href="tel:999">
                  <strong>999</strong> Police (UAE)
                </a>

                <a href="tel:998">
                  <strong>998</strong> Ambulance (UAE)
                </a>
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
