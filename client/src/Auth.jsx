// Getting the React hooks we need
import { useState, useEffect, useRef } from "react";

// Google login ID
const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  "1078108050504-m5qrh4nrin7kgns0p88on9ulpf6t8jad.apps.googleusercontent.com";

// Login and signup states
export default function Auth({ onGo }) {
  const [isSignup, setIsSignup] = useState(false);
  const [loginMessage, setLoginMessage] = useState("");
  const [signupMessage, setSignupMessage] = useState("");

  // Password and remember me options
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(false);
  const googleBtnRef = useRef(null);

  // Set up Google sign-in
  useEffect(() => {
    let attempts = 0;

    function initGoogle() {
      if (!window.google?.accounts?.id) {
        if (attempts < 20) {
          attempts += 1;
          setTimeout(initGoogle, 200);
        }
        return;
      }

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          try {
            const res = await fetch("/api/writers/google", {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ credential: response.credential })
            });

            const data = await res.json();

            if (!res.ok) {
              setLoginMessage(data.error || "Google sign-in failed.");
              setSignupMessage(data.error || "Google sign-in failed.");
              return;
            }

            onGo("desk");
          } catch (error) {
            setLoginMessage("Unable to connect to the server.");
            setSignupMessage("Unable to connect to the server.");
          }
        }
      });

      if (googleBtnRef.current) {
        googleBtnRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "rectangular",
          width: 280
        });

      }

    }

    initGoogle();
  }, [onGo]);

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
        credentials: "include",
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
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberDevice })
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

        {/* Mini Typewriter animation */}
        {/* Loader animation adapted from Adeoye O. (n.d.), Uiverse. */}

        <div className="mini-typewriter">
          <div className="slide">
            <i></i>
          </div>
          <div className="paper"></div>
          <div className="keyboard"></div>
        </div>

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
              <input
                type="checkbox"
                id="rememberDevice"
                checked={rememberDevice}
                onChange={(e) => setRememberDevice(e.target.checked)}
              />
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
            <input id="signupEmail" name="email" type="email" autoComplete="email" placeholder="iman@example.com" required />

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

          <div style={{ marginTop: "16px", textAlign: "center" }}>
            <p style={{ margin: "0 0 10px", fontSize: "0.85rem", opacity: 0.7 }}>or</p>

            <div
              style={{
                position: "relative",
                display: "inline-flex",
                justifyContent: "center",
                alignItems: "center",
                width: "100%",
                maxWidth: "280px",
                height: "44px",
                margin: "0 auto",
                overflow: "hidden",
                borderRadius: "8px"
              }}
            >
              <button
                type="button"
                className="outline-button"
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                  borderRadius: "8px",
                  border: "1px solid #9d2b4f",
                  background: "linear-gradient(90deg, #c64b6d 0%, #9f2d4f 100%)",
                  color: "#ffffff",
                  fontWeight: 500,
                  pointerEvents: "none"
                }}
              >
                <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div
                ref={googleBtnRef}
                style={{
                  position: "absolute",
                  inset: 0,
                  opacity: 0.01,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  cursor: "pointer"
                }}
              />
            </div>
          </div>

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
