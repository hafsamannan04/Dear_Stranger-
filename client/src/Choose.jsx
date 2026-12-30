// Choose how to enter the website page
export default function Choose({ onGo }) {
  return (
    <section id="chooseScreen" className="screen choose-screen active" aria-label="Choose how to enter">
    
      {/* Main navigation */}
      <header className="site-header">
        <div className="top-navbar">
          <div className="nav-brand">
            <button className="brand-wordmark" type="button" onClick={() => onGo("welcome")}>
              <svg className="brand-feather" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"></path>
                <line x1="16" y1="8" x2="2" y2="22"></line>
                <line x1="17.5" y1="15" x2="9" y2="15"></line>
              </svg>
              <span>Dear Stranger</span>
            </button>
            <p>A PLACE FOR WORDS AND KINDNESS</p>
          </div>

          <nav className="nav-links" aria-label="Primary">
            <a className="nav-link-btn" href="#gazette" onClick={event => {
              event.preventDefault();
              onGo("gazette");
            }}>The Gazette</a>

            <a className="nav-link-btn" href="/landing_page/how-it-works.html">How it works</a>
            <a className="nav-link-btn" href="/landing_page/guidelines.html">Guidelines</a>

            <button className="nav-link-btn" type="button" onClick={() => onGo("auth")}>
              Writer Sign In
            </button>
          </nav>
        </div>
      </header>

      <main className="choose-content">
        
        <p className="pre-title"> A LITTLE SPACE FOR EVERY HEART</p>
        <h1>How would you like to enter?</h1>

        <p className="choose-intro">
          Every letter is shared anonymously. Readers can read approved letters and leave gentle replies.
        </p>

        {/* Writer and reader options */}
        <div className="role-grid">
          <article className="role-card">
            <div className="role-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20h9"></path>
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
              </svg>
            </div>

            <h2>Writer</h2>

            <p>
              Keep a private diary for your own eyes, or send an anonymous letter to the Gazette and receive replies in your inbox.
            </p>

            <button className="primary-button" type="button" onClick={() => onGo("auth")}>
              Continue as Writer
            </button>

            <small>Requires account · Private diary stays yours</small>
          </article>

          <article className="role-card">
            <div className="role-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
              </svg>
            </div>

            <h2>Reader</h2>

            <p>
              Browse approved letters from strangers and leave a kind reply. Every reply is posted anonymously as RESPONDER.
            </p>

            <a className="outline-button page-link" href="#gazette" onClick={event => {
              event.preventDefault();
              onGo("gazette");
            }}>
              Enter as Reader
            </a>

            <small>No account needed · Moderated letters</small>
          </article>
        </div>

        {/* Safety promises */}
        <div className="trust-strip" aria-label="Safety promises">
          <div className="trust-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            <span>Letters are reviewed before publishing</span>
          </div>

          <div className="trust-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="3" y="11" width="18" height="11" rx="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            <span>Private diary entries stay private</span>
          </div>

          <div className="trust-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            <span>Replies are always anonymous</span>
          </div>
        </div>
      </main>

      {/* Footer links and information */}
      <footer className="site-footer">
        <div className="footer-grid">
          <div className="footer-col">
            <div className="footer-logo">
              <svg className="brand-feather" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"></path>
                <line x1="16" y1="8" x2="2" y2="22"></line>
                <line x1="17.5" y1="15" x2="9" y2="15"></line>
              </svg>
              <span>Dear Stranger</span>
            </div>

            <p className="footer-tagline">Be kind. Be gentle. Someone is reading.</p>

            <div className="social-links" aria-label="Social media">
              <a href="https://www.instagram.com/reports.dearstranger/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">IG</a>
              <a href="https://x.com/dearstranger123" target="_blank" rel="noopener noreferrer" aria-label="X">X</a>
              <a href="https://www.tiktok.com/@dearstranger.team" target="_blank" rel="noopener noreferrer" aria-label="TikTok">TT</a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <ul>
              <li>
                <a href="#gazette" onClick={event => {
                  event.preventDefault();
                  onGo("gazette");
                }}>The Gazette</a>
              </li>

              <li><a href="/landing_page/how-it-works.html">How it works</a></li>
              <li><a href="/landing_page/guidelines.html">Guidelines</a></li>

              <li>
                <button className="footer-text-btn" type="button" onClick={() => onGo("auth")}>
                  Writer Sign In
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Safety &amp; Reports</h4>
            <p className="footer-note">Flag harmful posts or reach our team:</p>

            <a className="footer-email" href="https://mail.google.com/mail/?view=cm&fs=1&to=reports.dearstranger@gmail.com&su=Report%20-%20Dear%20Stranger"
            target="_blank" rel="noopener noreferrer">reports.dearstranger@gmail.com</a>

            <p className="footer-note">
              <a href="#auth" className="footer-email" onClick={event => {
                event.preventDefault();
                onGo("auth");
              }}>Moderator queue</a>
            </p>
          </div>

          <div className="footer-col">
            <h4>Emergency Support</h4>
            <p className="footer-note">Not an emergency service. In crisis, call:</p>

            <div className="emergency-numbers">
              <a href="tel:999"><strong>999</strong> Police (UAE)</a>
              <a href="tel:998"><strong>998</strong> Ambulance (UAE)</a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Dear Stranger</span>

          <div className="footer-bottom-links">
            <a href="/landing_page/guidelines.html">Guidelines</a>

            <a href="#auth" onClick={event => {
              event.preventDefault();
              onGo("auth");
            }}>Settings</a>
          </div>
        </div>
      </footer>
    </section>
  );
}
