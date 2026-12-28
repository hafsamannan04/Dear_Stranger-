import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function Settings({ onGo }) {
  const [tab, setTab] = useState("privacy");
  const [penName, setPenName] = useState("");
  const [privateDefault, setPrivateDefault] = useState(true);
  const [replyNotify, setReplyNotify] = useState(true);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "/landing_page/settings.css";
    document.head.appendChild(stylesheet);

    return () => stylesheet.remove();
  }, []);

  useEffect(() => {
    if (!confirmDelete) return;

    function handleKeyDown(event) {
      if (event.key === "Escape" && !saving) {
        setConfirmDelete(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [confirmDelete, saving]);

  async function request(path, options) {
    const response = await fetch(path, {
      credentials: "include",
      ...options
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Request failed.");
    }

    return data;
  }

  async function loadSettings() {
    try {
      const data = await request("/api/settings");

      setPenName(data.penName || "");
      setPrivateDefault(data.privateDefault);
      setReplyNotify(data.replyNotify);
      setAllowed(true);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  async function saveSettings(changes) {
    if (saving || !allowed) return;

    setSaving(true);
    setMessage("");

    try {
      const data = await request("/api/settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(changes)
      });

      setPenName(data.penName);
      setPrivateDefault(data.privateDefault);
      setReplyNotify(data.replyNotify);

      setMessage("Settings saved successfully.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    try {
      await request("/api/writers/logout", {
        method: "POST"
      });

      localStorage.clear();
      onGo("choose");
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function deleteAccount() {
    if (saving || !allowed) return;

    setSaving(true);
    setMessage("");

    try {
      await request("/api/writers/me", {
        method: "DELETE"
      });

      setConfirmDelete(false);
      localStorage.clear();
      onGo("choose");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  function changeTab(nextTab) {
    setTab(nextTab);
    setMessage("");
  }

  return (
    <>
      <header className="site-header">
        <div className="brand-block">
          <a
            className="brand-wordmark"
            href="#desk"
            onClick={(event) => {
              event.preventDefault();
              onGo("desk");
            }}
          >
            <svg
              className="brand-feather"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"></path>
              <line x1="16" y1="8" x2="2" y2="22"></line>
              <line x1="17.5" y1="15" x2="9" y2="15"></line>
            </svg>

            <span>Dear Stranger</span>
          </a>

          <p className="brand-sub">A PLACE FOR WORDS AND KINDNESS</p>
        </div>

        <nav className="desk-nav" aria-label="Desk navigation">
          <a
            href="#desk"
            onClick={(event) => {
              event.preventDefault();
              onGo("desk");
            }}
          >
            Desk
          </a>

          <a
            href="#diary"
            onClick={(event) => {
              event.preventDefault();
              onGo("diary");
            }}
          >
            Diary
          </a>

          <a
            href="#write"
            onClick={(event) => {
              event.preventDefault();
              onGo("write");
            }}
          >
            Write
          </a>

          <a
            href="#published"
            onClick={(event) => {
              event.preventDefault();
              onGo("published");
            }}
          >
            Published
          </a>

          <a
            href="#inbox"
            onClick={(event) => {
              event.preventDefault();
              onGo("inbox");
            }}
          >
            Inbox
          </a>

          <a
            className="active"
            href="#settings"
            onClick={(event) => event.preventDefault()}
          >
            Settings
          </a>

          <a
            href="#moderator"
            onClick={(event) => {
              event.preventDefault();
              onGo("moderator");
            }}
          >
            Moderator
          </a>
        </nav>

        <a
          className="logout"
          href="#logout"
          onClick={(event) => {
            event.preventDefault();
            logout();
          }}
        >
          Log Out
        </a>
      </header>

      <main>
        <section className="intro">
          <p className="eyebrow">WRITER PREFERENCES</p>
          <h1>Settings</h1>
        </section>

        {loading && <p>Loading settings...</p>}

        {!loading && !allowed && <p role="alert">{message}</p>}

        {allowed && (
          <div className="settings-layout">
            <aside className="settings-nav" aria-label="Settings sections">
              <button
                type="button"
                className={tab === "account" ? "tab-btn active" : "tab-btn"}
                disabled={saving}
                onClick={() => changeTab("account")}
              >
                Account
              </button>

              <button
                type="button"
                className={tab === "privacy" ? "tab-btn active" : "tab-btn"}
                disabled={saving}
                onClick={() => changeTab("privacy")}
              >
                Privacy
              </button>

              <button
                type="button"
                className={tab === "danger" ? "tab-btn active" : "tab-btn"}
                disabled={saving}
                onClick={() => changeTab("danger")}
              >
                Danger zone
              </button>
            </aside>

            <div className="settings-panels">
              {tab === "account" && (
                <section id="accountSection" className="panel">
                  <h2>Account</h2>

                  <form
                    onSubmit={(event) => {
                      event.preventDefault();

                      if (!penName.trim()) {
                        setMessage("Please enter a pen name.");
                        return;
                      }

                      saveSettings({
                        penName: penName.trim()
                      });
                    }}
                  >
                    <div className="setting-row">
                      <div>
                        <strong>Pen name</strong>
                        <p>
                          Only visible on your desk; readers never see it.
                        </p>
                      </div>

                      <input
                        type="text"
                        id="penNameInput"
                        aria-label="Pen name"
                        placeholder="e.g. Iman"
                        maxLength={50}
                        required
                        disabled={saving}
                        value={penName}
                        onChange={(event) => setPenName(event.target.value)}
                      />
                    </div>

                    <button
                      type="submit"
                      className="danger-btn"
                      disabled={saving}
                    >
                      {saving ? "Saving..." : "Save changes"}
                    </button>
                  </form>
                </section>
              )}

              {tab === "privacy" && (
                <section id="privacySection" className="panel">
                  <h2>Privacy</h2>

                  <div className="setting-row">
                    <div>
                      <strong>Make new entries private by default</strong>

                      <p>New pages begin for your eyes only.</p>
                    </div>

                    <label className="switch">
                      <input
                        type="checkbox"
                        id="privateDefault"
                        aria-label="Private by default"
                        checked={privateDefault}
                        disabled={saving}
                        onChange={(event) =>
                          saveSettings({
                            privateDefault: event.target.checked
                          })
                        }
                      />

                      <span className="slider"></span>
                    </label>
                  </div>

                  <div className="setting-row">
                    <div>
                      <strong>Tell me when I get a reply</strong>

                      <p>
                        Notification preference only. Automatic notifications are
                        not yet available.
                      </p>
                    </div>

                    <label className="switch">
                      <input
                        type="checkbox"
                        id="replyNotify"
                        aria-label="Reply notification preference"
                        checked={replyNotify}
                        disabled={saving}
                        onChange={(event) =>
                          saveSettings({
                            replyNotify: event.target.checked
                          })
                        }
                      />

                      <span className="slider"></span>
                    </label>
                  </div>

                  <div className="privacy-note">
                    <span>🛡</span>
                    <span>
                      We never show your pen name or email to Readers.
                    </span>
                  </div>
                </section>
              )}

              {tab === "danger" && (
                <section id="dangerSection" className="panel danger-panel">
                  <h2>Delete my account and all my writing</h2>

                  <p>This cannot be undone.</p>

                  <button
                    type="button"
                    className="danger-btn"
                    id="deleteAccountBtn"
                    disabled={saving}
                    onClick={() => setConfirmDelete(true)}
                  >
                    {saving ? "Deleting..." : "Delete account"}
                  </button>
                </section>
              )}

              <p className="status-msg" aria-live="polite">
                {saving ? "Saving..." : message}
              </p>
            </div>
          </div>
        )}

        {confirmDelete &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="deleteModalTitle"
              onClick={() => {
                if (!saving) setConfirmDelete(false);
              }}
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 99999,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "24px",
                background: "rgba(92, 31, 49, 0.42)",
                backdropFilter: "blur(8px)"
              }}
            >
              <div
                onClick={(event) => event.stopPropagation()}
                style={{
                  width: "100%",
                  maxWidth: "430px",
                  padding: "32px 28px 28px",
                  borderRadius: "24px",
                  border: "1.5px solid #e5a9b9",
                  background: "linear-gradient(180deg, #fff5f8 0%, #fde3ea 100%)",
                  boxShadow: "0 24px 60px rgba(92, 24, 46, 0.28)",
                  textAlign: "center",
                  color: "#5b1d2c"
                }}
              >
                <p
                  style={{
                    margin: "0 0 8px",
                    fontFamily: 'Georgia, "Times New Roman", serif',
                    fontStyle: "italic",
                    fontSize: "0.95rem",
                    letterSpacing: "0.08em",
                    color: "#a63b5a"
                  }}
                >
                  Danger Zone
                </p>

                <h2
                  id="deleteModalTitle"
                  style={{
                    margin: "0 0 10px",
                    fontSize: "1.85rem",
                    lineHeight: 1.15,
                    color: "#641d31"
                  }}
                >
                  Delete your account?
                </h2>

                <p
                  style={{
                    margin: "0 0 24px",
                    fontSize: "0.95rem",
                    lineHeight: 1.6,
                    color: "#6b434e"
                  }}
                >
                  Your writer account will be deleted and you will be signed out
                  immediately. You won&apos;t be able to log back in with this
                  account.
                </p>

                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    alignItems: "stretch"
                  }}
                >
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setConfirmDelete(false)}
                    style={{
                      flex: "1 1 0",
                      minHeight: "46px",
                      padding: "12px 16px",
                      borderRadius: "12px",
                      border: "1.5px solid #d996a8",
                      background: "#fff9fb",
                      color: "#641d31",
                      fontSize: "0.92rem",
                      fontWeight: 600,
                      lineHeight: 1.2,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: saving ? "not-allowed" : "pointer"
                    }}
                  >
                    Keep account
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={deleteAccount}
                    style={{
                      flex: "1 1 0",
                      minHeight: "46px",
                      padding: "12px 16px",
                      borderRadius: "12px",
                      border: "1.5px solid #9e2447",
                      background: "#9e2447",
                      color: "#fff7f9",
                      fontSize: "0.92rem",
                      fontWeight: 600,
                      lineHeight: 1.2,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: saving ? "not-allowed" : "pointer"
                    }}
                  >
                    {saving ? "Deleting..." : "Yes, delete account"}
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )}

        <footer className="site-footer">
          <div className="footer-grid">
            <div className="footer-col">
              <div className="footer-logo">Dear Stranger</div>

              <p className="footer-note">
                Be kind. Be gentle. Someone is reading.
              </p>

              <div className="social-links" aria-label="Social media">
                <a
                  href="https://www.instagram.com/reports.dearstranger/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  IG
                </a>

                <a
                  href="https://x.com/dearstranger123"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  X
                </a>

                <a
                  href="https://www.tiktok.com/@dearstranger.team"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  TT
                </a>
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
