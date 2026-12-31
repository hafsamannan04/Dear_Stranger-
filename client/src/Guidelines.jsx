import "./guidelines.css";

const REPORT_EMAIL = "reports.dearstranger@gmail.com";
const REPORT_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${REPORT_EMAIL}&su=Report%20-%20Dear%20Stranger`;

// Rules for writers and readers
const ROLE_RULES = [
  {
    title: "For Writers",
    rules: [
      "Don’t include names, addresses, or school/work details",
      "Write honestly, not to hurt anyone",
      "Public letters are reviewed before they are published",
    ],
  },
  {
    title: "For Readers",
    rules: [
      "Reply with kindness and respect",
      "Never ask for personal details",
      "You are not a replacement for professional help",
    ],
  },
];

// Main community guidelines
const GUIDELINES = [
  {
    title: "Lead with Warmth",
    text: "Behind every letter is a real person sharing something tender. Reply the way you would speak to a close friend on a hard evening.",
  },
  {
    title: "Keep Identities Safe",
    text: "Never share full names, phone numbers, addresses, social handles, or private details—yours or anyone else’s.",
  },
  {
    title: "Listen Without Fixing",
    text: "Most writers aren’t asking for lectures or unsolicited advice. Sometimes simply saying “I hear you” is the kindest gift.",
  },
  {
    title: "Zero Cruelty or Spam",
    text: "Harassment, judgment, hate speech, and promotional links have no place here. Public letters and replies may be reviewed to protect this calm space.",
  },
];

// Social media links
const SOCIALS = [
  { short: "IG", label: "Instagram", url: "https://www.instagram.com/reports.dearstranger/" },
  { short: "X", label: "X", url: "https://x.com/dearstranger123" },
  { short: "TT", label: "TikTok", url: "https://www.tiktok.com/@dearstranger.team" },
];

export default function Guidelines({ onGo }) {
  const goTo = (screen) => (event) => {
    event.preventDefault();
    onGo(screen);
    window.scrollTo(0, 0);
  };

  return (
    <main>
      <section className="guidelines-screen" id="guidelinesScreen">
        <header className="guidelines-header">
          <div className="guidelines-topbar">
            <a className="text-back page-back" href="#home" onClick={goTo("choose")}>← Back</a>
            <nav className="guidelines-nav" aria-label="Guidelines navigation">
              <a href="#gazette" onClick={goTo("gazette")}>The Gazette</a>
              <a href="#how-it-works" onClick={goTo("howItWorks")}>How it works</a>
              <a className="active" href="#guidelines" onClick={goTo("guidelines")} aria-current="page">Guidelines</a>
              <a className="nav-pill" href="#writerAuthScreen" onClick={goTo("auth")}>Switch to Writer</a>
            </nav>
          </div>

          <p className="eyebrow">OUR SHARED PROMISE</p>
          <h1>Writing and replying with care</h1>
          <p className="guidelines-subtitle">
            Dear Stranger is a quiet refuge for honest words and unhurried empathy.
            These simple promises keep the space safe for everyone.
          </p>
        </header>

        <div className="role-rules-grid">
          {ROLE_RULES.map(({ title, rules }) => (
            <article className="role-rule-card" key={title}>
              <h2>{title}</h2>
              <ul>
                {rules.map((rule) => <li key={rule}>{rule}</li>)}
              </ul>
            </article>
          ))}
        </div>

        <div className="guidelines-grid">
          {GUIDELINES.map(({ title, text }, index) => (
            <article className="guideline-card" key={title}>
              <span className="guideline-num">{String(index + 1).padStart(2, "0")}</span>
              <h2>{title}</h2>
              <p>{text}</p>
            </article>
          ))}
        </div>

        <div className="guidelines-banner">
          <div className="banner-copy">
            <strong>Need immediate support?</strong>
            <p>
              Dear Stranger is a peer kindness space, not an emergency service.
              If you are in crisis, please reach out to someone you trust or call{" "}
              <a href="tel:999">999 (Police)</a> / <a href="tel:998">998 (Ambulance)</a> in the UAE.
            </p>
          </div>
        </div>

        {/* Shared footer across the website */}
        <footer className="site-footer">
          <div className="footer-grid">
            <div className="footer-col">
              <div className="footer-logo">Dear Stranger</div>
              <p className="footer-note">Be kind. Be gentle. Someone is reading.</p>
              <div className="social-links" aria-label="Social media">
                {SOCIALS.map(({ short, label, url }) => (
                  <a key={short} href={url} target="_blank" rel="noopener noreferrer" aria-label={label}>
                    {short}
                  </a>
                ))}
              </div>
            </div>

            <div className="footer-col">
              <h4>Safety &amp; Reports</h4>
              <p className="footer-note">Flag harmful posts or reach our team:</p>
              <a className="footer-email" href={REPORT_URL} target="_blank" rel="noopener noreferrer">
                {REPORT_EMAIL}
              </a>
            </div>

            <div className="footer-col">
              <h4>Emergency Support</h4>
              <p className="footer-note">Not an emergency service. In crisis, call:</p>
              <div className="emergency-links">
                <a href="tel:999"><strong>999</strong> Police (UAE)</a>
                <a href="tel:998"><strong>998</strong> Ambulance (UAE)</a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 Dear Stranger</span>
          </div>
        </footer>
      </section>
    </main>
  );
}