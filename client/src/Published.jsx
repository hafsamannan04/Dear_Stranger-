import { useEffect, useState } from "react";

export default function Published({ onGo }) {
  const [letters, setLetters] = useState([]);
  const [replies, setReplies] = useState([]);
  const [selectedLetter, setSelectedLetter] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "/landing_page/published.css";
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

  async function loadLetters() {
    try {
      const letterData = await request("/api/letters/mine");
      setLetters(letterData);

      const replyData = await request("/api/responses");
      setReplies(replyData);

    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    loadLetters();
  }, []);

  async function withdrawLetter(id) {
    const confirmed = window.confirm(
      "Withdraw this letter? The letter and its replies will be permanently deleted."
    );

    if (!confirmed) return;

    try {
      await request(`/api/letters/${id}`, {
        method: "DELETE"
      });

      setMessage("Letter withdrawn successfully.");
      await loadLetters();

    } catch (error) {
      setMessage(error.message);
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

  const statusLabels = {
    pending: "Pending Review",
    approved: "Published",
    rejected: "Not approved"
  };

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

          <a href="#diary" onClick={event => {
            event.preventDefault();
            onGo("diary");
          }}>Diary</a>

          <a href="#write" onClick={event => {
  event.preventDefault();
  onGo("write");
}}>Write</a>

          <a className="active" href="#published"
            onClick={event => {
              event.preventDefault();
              setSelectedLetter(null);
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
        <p role="status">{message}</p>

        {!selectedLetter && (
          <div id="letterList" className="letterlist">

            <section className="intro">
              <p className="eyebrow">
                SHARED WITH THE GAZETTE
              </p>
              <h1>My Published Letters</h1>
              <p>Letters you've shared with the world.</p>
            </section>

            <div className="published-layout">
              <div className="letters" id="letters">

                {letters.length === 0 && (
                  <p className="noletters">No letters yet</p>
                )}

                {letters.map(letter => {
                  const replyCount = replies.filter(
                    reply => reply.letterId === letter._id
                  ).length;

                  return (
                    <article className="letter" key={letter._id}>

                      <div className="lettercard">
                        <small>A LETTER FROM A WRITER</small>

                        <h4>
                          {letter.title || "Dear Stranger,"}
                        </h4>

                        <p className="lettertext">
                          {letter.body}
                        </p>

                        <div className="card-footer">
                          <span className="replycount">
                            {replyCount === 1
                              ? "1 reply"
                              : `${replyCount} replies`}
                          </span>

                          <button type="button"
                            className="readletter"
                            onClick={() => setSelectedLetter(letter)}>
                            Read letter
                          </button>
                        </div>
                      </div>

                      <aside className="letterstatus">
                        <span className={`status ${letter.status}`}>
                          {statusLabels[letter.status]}
                        </span>

                        {letter.status === "pending" && (
                          <p className="status-note">
                            Waiting for moderator review.
                          </p>
                        )}

                        {letter.status === "rejected" && (
                          <p className="status-note">
                            {letter.moderationReason ||
                              "This letter wasn't published. Please check the guidelines."}
                          </p>
                        )}

                        <div className="status-actions">
                          <button type="button" className="link-btn"
                            onClick={() => onGo("inbox", letter._id)}>
                            View replies
                          </button>

                          <button type="button"
                            className="link-btn"
                            onClick={() => withdrawLetter(letter._id)}>
                            Withdraw letter
                          </button>
                        </div>
                      </aside>
                    </article>
                  );
                })}

              </div>

              <aside className="review-box"
                aria-label="How review works">

                <h2>How review works</h2>

                <ol className="review-steps">
                  <li>You send it</li>
                  <li>A moderator reads it</li>
                  <li>It joins the Gazette</li>
                </ol>
              </aside>
            </div>
          </div>
        )}

        {selectedLetter && (
          <section id="readLetter" className="readingletter"
            aria-label="Read published letter"
            style={{ display: "block", opacity: 1 }}>

            <div className="reader-top">
              <button type="button" className="back-btn"
                onClick={() => setSelectedLetter(null)}>
                ← Back to Published
              </button>
            </div>

            <small className="reader-kicker">
              A LETTER FROM A WRITER
            </small>

            <h2>
              {selectedLetter.title || "Dear Stranger,"}
            </h2>

            <p id="fullLetter">{selectedLetter.body}</p>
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
