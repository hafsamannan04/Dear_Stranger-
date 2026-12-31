import { useEffect, useState } from "react";

export default function Desk({ onGo, startInWriting = false }) {
  const [writer, setWriter] = useState(null);
  const [diaries, setDiaries] = useState([]);
  const [letters, setLetters] = useState([]);
  const [replies, setReplies] = useState([]);
  const [writing, setWriting] = useState(startInWriting);
  const [privacy, setPrivacy] = useState("private");
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "/landing_page/desk.css";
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

  async function loadDesk() {
    try {
      const user = await request("/api/writers/me");
      setWriter(user.writer || user);

      const diaryData = await request("/api/diary");
      setDiaries(diaryData);

      const letterData = await request("/api/letters/mine");
      setLetters(letterData);

      const replyData = await request("/api/responses");
      setReplies(replyData);

      const settings = await request("/api/settings");
      setPrivacy(settings.privateDefault === false ? "public" : "private");

    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    loadDesk();
  }, []);

  function startWriting() {
    setMessage("");
    setWriting(true);
  }

  function backToDesk() {
    setWriting(false);
    setMessage("");
  }

  async function submitNote() {
    if (!text.trim()) {
      setMessage("Write a few words before sending.");
      return;
    }

    if (sending) return;
    setSending(true);

    try {
      const path = privacy === "private"
        ? "/api/diary"
        : "/api/letters";

      const note = privacy === "private"
        ? { title: "Private entry", body: text.trim() }
        : { body: text.trim() };

      await request(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(note)
      });

      setText("");
      setWriting(false);

      setMessage(
        privacy === "private"
          ? "Saved to your private diary."
          : "Letter submitted for review."
      );

      await loadDesk();

    } catch (error) {
      setMessage(error.message);
    } finally {
      setSending(false);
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

  const publishedLetters = letters.filter(
    letter => letter.status === "approved"
  );

  const lastEntry = diaries[0];

  return (
    <>
      <header className="site-header">
        <div className="brand-block">
          <a className="brand-wordmark" href="#desk"
            onClick={event => {
              event.preventDefault();
              backToDesk();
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
          <a className="active" href="#desk"
            onClick={event => {
              event.preventDefault();
              backToDesk();
            }}>Desk</a>

          <a href="#diary" onClick={event => {
            event.preventDefault();
            onGo("diary");
          }}>Diary</a>

          <a href="#writeSection"
            onClick={event => {
              event.preventDefault();
              startWriting();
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

      <main>
        {!writing && (
          <div id="desk" className="desk">

            <section className="welcome">
              <p className="eyebrow">WRITER'S DESK</p>
              <h1>Hello, {writer?.penName || "Writer"}</h1>
              <p>What's on your mind today?</p>
            </section>

            <p className="writing-status" role="status">
              {message}
            </p>

            {/* Interactive envelope card adapted from SmookyDev (n.d.), Uiverse. */}
            <section className="card">
              <button
                type="button"
                className="ds-envelope"
                onClick={startWriting}
                aria-label="Start writing"
              >
                <div className="ds-letter">
                  <p className="ds-letter-heading">DEAR GENTLE WRITERS</p>
                  <p className="ds-letter-line">Put your quietest thoughts on paper.</p>
                  <p className="ds-letter-line">Seal what you’re ready to share.</p>
                  <p className="ds-letter-cta">YOUR DESK AWAITS</p>
                </div>

                <div className="ds-pocket">
                  <div className="ds-flap-left" />
                  <div className="ds-flap-right" />
                  <div className="ds-flap-bottom" />
                </div>

                <div className="ds-flap-top" />
                <span className="ds-seal" aria-hidden="true">DS</span>
              </button>



              <div className="stats">
                <div className="stat-tile">
                  <h2>{diaries.length}</h2>
                  <p>Diary Entries</p>
                </div>

                <div className="stat-tile">
                  <h2>{publishedLetters.length}</h2>
                  <p>Published Letters</p>
                </div>

                <div className="stat-tile">
                  <h2>{replies.length}</h2>
                  <p>Replies</p>
                </div>
              </div>
            </section>

            <section className="bottomsection">
              <div className="recent">
                <h4>Recent replies</h4>

                <div id="recentReplies">
                  {replies.length === 0 ? (
                    <p className="noreplies">No replies yet.</p>
                  ) : (
                    replies.slice(0, 3).map(reply => (
                      <div key={reply._id}>{reply.text}</div>
                    ))
                  )}
                </div>
              </div>

              <aside className="lastentry">
                <p className="entry-date">
                  {lastEntry?.date || ""}
                </p>

                <h4>Last Diary Entry</h4>
                <h5>{lastEntry?.title || ""}</h5>
                <p>{lastEntry?.body || "No entries yet."}</p>
              </aside>
            </section>
          </div>
        )}

        {writing && (
          <section id="writeSection" className="writing"
            aria-label="Write a note"
            style={{ display: "flex", opacity: 1 }}>

            <div className="writing-toolbar">
              <button type="button" className="back"
                onClick={backToDesk}>
                ← Back to Desk
              </button>

              <span className="writing-status" aria-live="polite">
                {message || (
                  privacy === "private"
                    ? "Saved to your private diary only"
                    : "Reviewed before joining the Gazette"
                )}
              </span>
            </div>
            
            {/* Parchment writing card and wavy SVG filter adapted from Toseef-Ahmad (n.d.), Uiverse. */}
            <div className="writing-grid">
              <div className="paper parchment-sheet">
                <h2 className="parchment-heading">
                  {privacy === "private"
                    ? "Dear Soul Within,"
                    : "Dear Stranger,"}
                </h2>

                <textarea
                  id="letter"
                  placeholder="Start writing..."
                  maxLength={5000}
                  value={text}
                  onChange={event => setText(event.target.value)}
                />
              </div>

              <aside className="noteoptions">
                <h3>Before you send</h3>

                <label className="option-card">
                  <input
                    type="radio"
                    name="privacy"
                    value="private"
                    checked={privacy === "private"}
                    onChange={() => setPrivacy("private")}
                  />

                  <span>
                    <strong>Keep private</strong>
                    <small>Saved to your diary only</small>
                  </span>
                </label>

                <label className="option-card">
                  <input
                    type="radio"
                    name="privacy"
                    value="public"
                    checked={privacy === "public"}
                    onChange={() => setPrivacy("public")}
                  />

                  <span>
                    <strong>Share with the Gazette</strong>
                    <small>Reviewed before publishing</small>
                  </span>
                </label>

                <p className="safety-note">
                  Please do not include real names, addresses,
                  or anything that could identify you or others.
                </p>

                <div className="meta-row">
                  <small id="charCount">{text.length}/5000</small>
                </div>

                <button
                  type="button"
                  className="send-btn"
                  onClick={submitNote}
                  disabled={sending}
                >
                  {sending ? "Saving..." : "Stamp & Send"}
                </button>
              </aside>
            </div>

            <svg className="parchment-filter" aria-hidden="true">
              <filter id="wavy2">
                <feTurbulence
                  x="0"
                  y="0"
                  baseFrequency="0.02"
                  numOctaves="5"
                  seed="1"
                />
                <feDisplacementMap in="SourceGraphic" scale="12" />
              </filter>
            </svg>
          </section>
        )}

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
              <h4>Safety & Reports</h4>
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