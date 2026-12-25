
import { useState } from "react";

export default function Auth({ onGo }) {
  const [isSignup, setIsSignup] = useState(false);
  const [loginMessage, setLoginMessage] = useState("");
  const [signupMessage, setSignupMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function handleSignup(event) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const penName = form.get("penName");
    const email = form.get("email");
    const password = form.get("password");
    const confirmPassword = form.get("confirmPassword");

    if (password !== confirmPassword) {
      setSignupMessage("Passwords do not match.");
      return;
    }

    try {
      const response = await fetch("/api/writers/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ penName, email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setSignupMessage(data.error);
        return;
      }

      setSignupMessage("");
      setLoginMessage("Account created successfully. Please log in.");
      setIsSignup(false);

    } catch (error) {
      setSignupMessage("Unable to connect to the server.");
    }
  }

  async function handleLogin(event) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const email = form.get("email");
    const password = form.get("password");

    try {
      const response = await fetch("/api/writers/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setLoginMessage(data.error);
        return;
      }

onGo("desk");
    } catch (error) {
      setLoginMessage("Unable to connect to the server.");
    }
  }

  return (
    <section id="writerAuthScreen" className="screen auth-screen active" aria-label="Writer sign in">

      <aside className="auth-quote-panel">
        <button className="outline-button text-back light-back" type="button" onClick={() => onGo("choose")}>
          ← Back
        </button>

        <svg className="envelope-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="2" y="4" width="20" height="16" rx="2"></rect>
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
        </svg>

        <blockquote className="auth-quote">
          “Write as if no one is watching. Share as if someone needs it.”
        </blockquote>

        <p className="auth-panel-caption">WRITER'S DESK · ANONYMOUS BY DEFAULT</p>
      </aside>

      <div className="auth-main">
        <div className="auth-card">

          <div className="auth-tabs" role="tablist">
            <button id="loginTab"
              className={isSignup ? "auth-tab" : "auth-tab active"}
              type="button"
              role="tab"
              aria-selected={!isSignup}
              onClick={() => setIsSignup(false)}>
              Log in
            </button>

            <button id="signupTab"
              className={isSignup ? "auth-tab active" : "auth-tab"}
              type="button"
              role="tab"
              aria-selected={isSignup}
              onClick={() => setIsSignup(true)}>
              Create account
            </button>
          </div>

          <form id="loginForm" className="auth-form"
            style={{ display: isSignup ? "none" : "grid" }}
            onSubmit={handleLogin}>

            <label htmlFor="loginEmail">Email</label>
            <input id="loginEmail" name="email" type="email" autoComplete="email" placeholder="iman@example.com" required />

            <label htmlFor="loginPassword">Password</label>
            <div className="password-wrap">
              <input id="loginPassword" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="••••••••" required />
              <button className="show-password" type="button"
  onClick={() => setShowPassword(!showPassword)}>
  {showPassword ? "Hide" : "Show"}
</button>
            </div>

            <label className="remember-row">
              <input type="checkbox" id="rememberDevice" disabled />
              <span>Keep me signed in on this device</span>
            </label>

            <button className="primary-button auth-submit" type="submit">Open my desk</button>

            <button id="forgotPassword" className="forgot-link" type="button" disabled>
              Forgot your password?
            </button>

            <p id="loginMessage" className="form-message" role="alert" aria-live="polite">
              {loginMessage}
            </p>
          </form>

          <form id="signupForm" className="auth-form"
            style={{ display: isSignup ? "grid" : "none" }}
            onSubmit={handleSignup}>

            <label htmlFor="penName">Pen name</label>
            <input id="penName" name="penName" type="text" placeholder="Only you see this. Readers never will." required />

            <label htmlFor="signupEmail">Email</label>
            <input id="signupEmail" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />

            <label htmlFor="signupPassword">Password</label>
            <div className="password-wrap">
              <input id="signupPassword" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="At least 8 characters" minLength={8} required />
              <button className="show-password" type="button"
  onClick={() => setShowPassword(!showPassword)}>
  {showPassword ? "Hide" : "Show"}
</button>
            </div>

            <label htmlFor="confirmPassword">Confirm password</label>
            <div className="password-wrap">
              <input id="confirmPassword" name="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Repeat password" required />
              <button className="show-password" type="button"
  onClick={() => setShowPassword(!showPassword)}>
  {showPassword ? "Hide" : "Show"}
</button>
            </div>

            <label className="remember-row">
              <input type="checkbox" id="reviewAck" required />
              <span>I understand that letters I share publicly are reviewed first.</span>
            </label>

            <button className="primary-button auth-submit" type="submit">Create my desk</button>

            <p id="signupMessage" className="form-message" role="alert" aria-live="polite">
              {signupMessage}
            </p>
          </form>
        </div>

        <p className="privacy-line">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <rect x="3" y="11" width="18" height="11" rx="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
          <span>Your diary is private. Only you can read it.</span>
        </p>
      </div>
    </section>
  );
}
