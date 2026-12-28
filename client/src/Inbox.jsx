import { useEffect, useState } from "react";

export default function Inbox({ onGo, initialLetterId }) {
  const [letters, setLetters] = useState([]);
  const [replies, setReplies] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "/landing_page/inbox.css";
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

  async function loadInbox() {
    try {
      const letterData = await request("/api/letters/mine");
      const replyData = await request("/api/responses");

      setLetters(letterData);
      setReplies(replyData);

      if (letterData.length > 0) {
        const selected = letterData.find(letter => letter._id === initialLetterId);
        setSelectedId(selected ? selected._id : letterData[0]._id);
      }

    } catch (error) {
      setMessage(error.message);

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInbox();
  }, []);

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

  const selectedLetter = letters.find(
    letter => letter._id === selectedId
  );

  const selectedReplies = replies.filter(
    reply => reply.letterId === selectedId
  );

  return (
    <>
      <header className="site-header">
        <div className="brand-block">

          <a className="brand-wordmark" href="#desk"
            onClick={event => {
              event.preventDefault();
              onGo("desk");
            }}>

            <svg className="brand-feather"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true">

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

          <a className="active" href="#inbox"
            onClick={event => event.preventDefault()}>
            Inbox
          </a>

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
        <section className="intro">
          <p className="eyebrow">REPLIES FROM KIND HEARTS</p>
          <h1>My Inbox</h1>
          <p>Kind words from strangers.</p>
        </section>

        {message && <p role="alert">{message}</p>}

        <section className="inbox"
          aria-label="Letter replies inbox">

          <aside className="notif" id="notifications">

            {loading && (
              <p className="nonotif">Loading letters...</p>
            )}

            {!loading && letters.length === 0 && (
              <p className="nonotif">Empty</p>
            )}

            {letters.map(letter => {
              const count = replies.filter(
                reply => reply.letterId === letter._id
              ).length;

              return (
                <div
                  key={letter._id}
                  className={
                    selectedId === letter._id
                      ? "notes note-item active"
                      : "notes note-item"
                  }
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedId(letter._id)}
                  onKeyDown={event => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedId(letter._id);
                    }
                  }}>

                  <div className="notes-top">
                    <small>Your Letter</small>
                    <span className="notifcount">{count}</span>
                  </div>

                  <p className="preview">
                    {letter.body.length > 95
                      ? letter.body.slice(0, 95) + "..."
                      : letter.body}
                  </p>
                </div>
              );
            })}
          </aside>

          <div className="inboxcontent">

            {!selectedLetter && (
              <p className="noselected" id="selectLetter">
                No Letter Selected
              </p>
            )}

            {selectedLetter && (
              <div id="selectedLetter">

                <article className="lettercard">

                  <small>A LETTER FROM A WRITER</small>

                  <h3>
                    {selectedLetter.title || "Dear Stranger,"}
                  </h3>

                  <p id="letterBody">
                    {selectedLetter.body}
                  </p>

                  <div className="card-footer">

                    <p className="reply-count" id="replyCount">
                      {selectedReplies.length}{" "}
                      {selectedReplies.length === 1
                        ? "reply"
                        : "replies"}
                    </p>

                    <button type="button"
                      className="link-btn"
                      id="readAndReplyBtn"
                      onClick={() => onGo("gazette")}>
                      Read &amp; reply
                    </button>

                  </div>
                </article>

                <div className="response" id="response">

                  {selectedReplies.length === 0 && (
                    <p className="empty-replies">
                      No replies yet. Kind words will appear here.
                    </p>
                  )}

                  {selectedReplies.map(reply => (
                    <div className="reply reply-item"
                      key={reply._id}>

                      <small className="replydate">
                        A RESPONSE ·{" "}
                        {reply.createdAt
                          ? new Date(reply.createdAt).toLocaleDateString()
                          : "Recently"}
                      </small>

                      <h4 className="responder">
                        RESPONDER
                      </h4>

                      <p className="replytext">
                        {reply.text}
                      </p>

                    </div>
                  ))}

                </div>
              </div>
            )}

          </div>
        </section>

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
            <a href="/landing_page/guidelines.html">
              Guidelines
            </a>
          </div>
        </footer>
      </main>
    </>
  );
}

