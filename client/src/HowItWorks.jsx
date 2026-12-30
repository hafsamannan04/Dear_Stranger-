import "./how it works.css";

const STEPS = [
  { icon: "✎", title: "Write", text: "A Writer pens a letter to an imaginary stranger. Nobody knows who they are." },
  { icon: "🛡", title: "Review", text: "A moderator reads each public letter before it joins the Gazette." },
  { icon: "✉", title: "Reply", text: "Readers leave a kind message. Every reply appears as RESPONDER." },
];

const ROLES = [
  { role: "Writer", points: ["Keep a private diary", "Share a letter if you want to", "Read replies in your inbox"] },
  { role: "Reader", points: ["No account needed", "Read approved letters", "Leave a little kindness behind"] },
];

const FEATHER_PATH = "M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z";

export default function HowItWorks({ onGo }) {
  // Switch screens inside React without reloading the page
  const goTo = (screen) => (event) => {
    event.preventDefault();
    onGo(screen);
    window.scrollTo(0, 0);
  };

  return (
    <div className="hiw-page">
      <header className="site-header">
        <a className="brand-wordmark" href="#home" onClick={goTo("choose")}>
          <svg className="brand-feather" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={FEATHER_PATH} />
            <line x1="16" y1="8" x2="2" y2="22" />
            <line x1="17.5" y1="15" x2="9" y2="15" />
          </svg>
          <span>Dear Stranger</span>
        </a>

        <nav className="site-nav" aria-label="Primary">
          <a href="#gazette" onClick={goTo("gazette")}>The Gazette</a>
          <a className="active" href="#how-it-works" onClick={goTo("howItWorks")} aria-current="page">How it works</a>
          <a href="#guidelines" onClick={goTo("guidelines")}>Guidelines</a>
          <a className="nav-pill" href="#writerAuthScreen" onClick={goTo("auth")}>Switch to Writer</a>
        </nav>
      </header>

      <main className="hiw-main">
        <section className="hiw-hero">
          <div className="hiw-title-row">
            <h1>How <em>Dear Stranger</em> works</h1>
            <span className="hiw-seal" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d={FEATHER_PATH} />
                <line x1="16" y1="8" x2="2" y2="22" />
              </svg>
            </span>
          </div>
          <p className="hiw-subtitle">A small, quiet corner for honest words.</p>
        </section>

        {/* Three main steps of the platform */}
        <section className="steps-track" aria-label="Three steps">
          {STEPS.map(({ icon, title, text }, index) => (
            <article className="step-box" key={title}>
              <span className="step-badge">{index + 1}</span>
              <div className="step-icon" aria-hidden="true">{icon}</div>
              <h2>{title}</h2>
              <p>{text}</p>
            </article>
          ))}
        </section>

        {/* Different experiences for Writers and Readers */}
        <section className="role-compare" aria-label="Writer versus Reader">
          {ROLES.map(({ role, points }) => (
            <article className="compare-card" key={role}>
              <h2>If you’re a <em>{role}</em></h2>
              <ul>
                {points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            </article>
          ))}
        </section>
      </main>
      
       {/* Footer with guidelines and emergency contacts */}
      <footer className="site-footer">
        <div className="footer-bottom">
          <span>© 2026 Dear Stranger</span>
          <div className="footer-links">
            <a href="#guidelines" onClick={goTo("guidelines")}>Guidelines</a>
            <a href="tel:999">999 Police (UAE)</a>
            <a href="tel:998">998 Ambulance (UAE)</a>
          </div>
        </div>
      </footer>
    </div>
  );
}