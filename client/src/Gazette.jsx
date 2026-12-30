import { useEffect, useState, useRef } from "react";

export default function Gazette({ onGo }) {
  const [letters, setLetters] = useState([]);
  const [selectedLetter, setSelectedLetter] = useState(null);
  const [reply, setReply] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const dialog = useRef(null);
  console.log("Gazette component is rendering");

  // to load the Gazette stylesheet
  useEffect(() => {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "/landing_page/gazette.css";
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

  // Fetch published letters from the server
  async function loadLetters() {
    try {
      const data = await request("/api/letters");
      setLetters(data);

    } catch (error) {
      setError(error.message);

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLetters();
  }, []);

  function openLetter(letter) {
    setSelectedLetter(letter);
    setReply("");
    setMessage("");
    dialog.current.showModal();
  }

  async function sendReply() {
    if (!reply.trim()) {
      setMessage("Write a little kindness before sending.");
      return;
    }

    if (sending || !selectedLetter) return;

    setSending(true);

    try {
      await request("/api/responses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          letterId: selectedLetter._id,
          text: reply.trim()
        })
      });

      setMessage("Thank you for choosing kindness. Your reply has been sent.");
      setReply("");

    } catch (error) {
      setMessage(error.message);

    } finally {
      setSending(false);
    }
  }

  function renderLetter(letter, featured = false) {
    return (
      <article
        className={featured ? "letter-feature" : "letter-card"}
        key={letter._id}>

        <span className="letter-category">
          A LETTER FROM A WRITER
        </span>

        <h2>{letter.title || "Dear Stranger,"}</h2>

        <p className={featured ? "feature-excerpt" : ""}>
          {letter.body.length > 180
            ? letter.body.slice(0, 180) + "..."
            : letter.body}
        </p>

        <div className="letter-meta">
          <span>Anonymous</span>

          <button className="read-link" type="button"
            onClick={() => openLetter(letter)}>
            Read &amp; reply
          </button>
        </div>
      </article>
    );
  }

  // to switch screens inside React without reloading the page
  function goTo(event, screen) {
    event.preventDefault();
    onGo(screen);
    window.scrollTo(0, 0);
  }

  return (
    <>
      <main>
        <section className="gazette-screen active" id="gazetteScreen"
          style={{ display: "flex", opacity: 1, visibility: "visible" }}>

          <header className="gazette-header">
            <div className="gazette-topbar">

              <a className="text-back page-back" href="#choose"
                onClick={event => {
                  event.preventDefault();
                  onGo("choose");
                }}>
                ← Back
              </a>

              <nav className="gazette-nav" aria-label="Gazette navigation">
                <a className="active" href="#gazette"
                  onClick={event => event.preventDefault()}>
                  The Gazette
                </a>

                <a href="#how-it-works"
                  onClick={event => goTo(event, "howItWorks")}>
                  How it works
                </a>

                <a href="#guidelines"
                  onClick={event => goTo(event, "guidelines")}>
                  Guidelines
                </a>

                <a className="nav-pill" href="#auth"
                  onClick={event => {
                    event.preventDefault();
                    onGo("auth");
                  }}>
                  Switch to Writer
                </a>
              </nav>
            </div>

            {/* Masthead with printing press */}
            {/* Background pattern adapted from preet_7613 (n.d.), Uiverse. */}
            <div className="gazette-masthead">

              <div className="press masthead-press" aria-hidden="true">
                <div className="sheet"></div>
                <div className="roll"></div>
                <div className="sheet"></div>
                <div className="roll"></div>
                <div className="sheet"></div>
                <div className="roll"></div>
                <div className="sheet"></div>
                <div className="sheet"></div>
                <div className="sheet"></div>
                <div className="sheet"></div>
                <div className="sheet"></div>
                <div className="roll"></div>
              </div>

              <div className="gazette-masthead-text">
                <p className="gazette-kicker">
                  LETTERS FROM STRANGERS · REPLIES FROM KIND HEARTS · EST. 2026
                </p>

                <h1>THE GENTLE READER'S GAZETTE</h1>

                <p className="gazette-subtitle">
                  Vol. 1 · No. 12 · A small collection of words looking for a little kindness.
                </p>
              </div>

            </div>

            <div className="gazette-rule"></div>
          </header>

          <div className="gazette-layout">

            {loading && (
              <article className="letter-feature">
                <p>Loading letters...</p>
              </article>
            )}

            {error && (
              <article className="letter-feature">
                <p>{error}</p>
              </article>
            )}

            {!loading && !error && letters.length === 0 && (
              <article className="letter-feature">
                <p>No published letters yet.</p>
              </article>
            )}

            {letters.length > 0 && renderLetter(letters[0], true)}

            <div className="letter-list">
              {letters.slice(1).map(letter => renderLetter(letter))}
            </div>

            <aside className="gazette-notices">
              <h2>Notices</h2>

              <p>
                Please reply with care.
                Every letter was written by a real person.
              </p>

              <div className="notice-note">
                A gentle reminder: kindness is always
                welcome here. Please do not share
                private information.
              </div>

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
                  <a href="https://www.instagram.com/reports.dearstranger/" target="_blank"
                    rel="noopener noreferrer">IG</a>

                  <a href="https://x.com/dearstranger123" target="_blank"
                    rel="noopener noreferrer">X</a>

                  <a href="https://www.tiktok.com/@dearstranger.team" target="_blank"
                    rel="noopener noreferrer">TT</a>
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
              <a href="#guidelines"
                onClick={event => goTo(event, "guidelines")}>
                Guidelines
              </a>
            </div>
          </footer>

        </section>
      </main>

      <dialog className="letter-dialog" id="letterDialog"
        ref={dialog}
        onClick={event => {
          if (event.target === dialog.current && !sending) {
            dialog.current.close();
          }
        }}
        onCancel={event => {
          if (sending) event.preventDefault();
        }}>

        <button className="dialog-close" type="button"
          aria-label="Close dialog"
          disabled={sending}
          onClick={() => dialog.current.close()}>
          ×
        </button>

        <p className="letter-category">
          A LETTER FROM A WRITER
        </p>

        <h2>{selectedLetter?.title || "Dear Stranger,"}</h2>

        <p id="dialogLetterText">
          {selectedLetter?.body}
        </p>

        <label htmlFor="replyText">
          Leave a kind reply
        </label>

        <textarea id="replyText"
          rows="4"
          maxLength={500}
          placeholder="Write something gentle..."
          value={reply}
          disabled={sending}
          onChange={event => setReply(event.target.value)}>
        </textarea>

        <button className="primary-button" id="sendReply"
          type="button"
          disabled={sending}
          onClick={sendReply}>
          {sending ? "Sending..." : "Send kindness"}
        </button>

        <p className="form-message" id="replyMessage"
          aria-live="polite">
          {message}
        </p>
      </dialog>
    </>
  );
}
