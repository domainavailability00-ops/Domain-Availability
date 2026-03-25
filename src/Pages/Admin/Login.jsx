// src/Pages/Admin/Login.jsx
import React, { useState, useEffect } from "react";
import { auth, db } from "../../firebase";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

/* ── RESET ── */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

/* ── ANIMATIONS ── */
@keyframes aln-fadeUp   { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
@keyframes aln-slideLeft{ from{opacity:0;transform:translateX(-28px)} to{opacity:1;transform:translateX(0)} }
@keyframes aln-lineGrow { from{width:0;opacity:0} to{width:42px;opacity:1} }
@keyframes aln-spin     { to{transform:rotate(360deg)} }
@keyframes aln-errIn    { from{opacity:0;transform:translateY(-4px)} to{opacity:1;transform:translateY(0)} }
@keyframes aln-shimmer  {
  0%   { background-position: -600px 0; }
  100% { background-position: 600px 0; }
}
@keyframes aln-float {
  0%,100% { transform: translateY(0) rotate(-2deg); }
  50%      { transform: translateY(-10px) rotate(2deg); }
}
@keyframes aln-patternDrift {
  0%   { background-position: 0 0; }
  100% { background-position: 60px 60px; }
}

/* ── ROOT ── */
.aln-root {
  font-family: 'DM Sans', sans-serif;
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: #fafafa;
  overflow: hidden;
}

/* ════════════════════════════════
   LEFT — BRAND PANEL
════════════════════════════════ */
.aln-left {
  position: relative;
  background: #1a1a1a;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 64px 56px;
  overflow: hidden;
}

/* Animated dot-grid pattern */
.aln-left-pattern {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px);
  background-size: 28px 28px;
  animation: aln-patternDrift 18s linear infinite;
  pointer-events: none;
}

/* Large decorative circle */
.aln-left-circle {
  position: absolute;
  width: 480px;
  height: 480px;
  border-radius: 50%;
  border: 1px solid rgba(255,255,255,0.05);
  top: 50%;
  left: -140px;
  transform: translateY(-50%);
  pointer-events: none;
}
.aln-left-circle2 {
  position: absolute;
  width: 320px;
  height: 320px;
  border-radius: 50%;
  border: 1px solid rgba(255,255,255,0.04);
  top: 50%;
  left: -60px;
  transform: translateY(-50%);
  pointer-events: none;
}

/* Floating accent shape */
.aln-left-accent {
  position: absolute;
  top: 60px;
  right: 40px;
  width: 88px;
  height: 88px;
  border-radius: 20px;
  border: 1.5px solid rgba(255,255,255,0.08);
  transform: rotate(-12deg);
  animation: aln-float 6s ease-in-out infinite;
  pointer-events: none;
}
.aln-left-accent2 {
  position: absolute;
  bottom: 80px;
  right: 60px;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  border: 1.5px solid rgba(255,255,255,0.06);
  transform: rotate(20deg);
  animation: aln-float 8s ease-in-out infinite reverse;
  pointer-events: none;
}

.aln-left-content { position: relative; z-index: 1; }

/* Tag */
.aln-left-tag {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  animation: aln-fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) 0.1s both;
}
.aln-left-tag-line {
  width: 42px; height: 2px;
  background: rgba(255,255,255,0.3);
  animation: aln-lineGrow 0.5s cubic-bezier(0.22,1,0.36,1) 0.1s both;
}
.aln-left-tag-label {
  font-size: 10px; font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.4);
}

/* Headline */
.aln-left-title {
  font-family: 'Cinzel', serif;
  font-size: clamp(2rem, 3.2vw, 2.8rem);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.01em;
  color: #fff;
  margin-bottom: 12px;
  animation: aln-slideLeft 0.56s cubic-bezier(0.22,1,0.36,1) 0.16s both;
}

.aln-left-sub {
  font-size: 13px;
  font-weight: 300;
  color: rgba(255,255,255,0.35);
  line-height: 1.7;
  max-width: 320px;
  margin-bottom: 48px;
  animation: aln-fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) 0.22s both;
}

/* Feature list */
.aln-features {
  display: flex;
  flex-direction: column;
  gap: 0;
  animation: aln-fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) 0.3s both;
}

.aln-feat {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 0;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}
.aln-feat:first-child { border-top: 1px solid rgba(255,255,255,0.06); }

.aln-feat-icon {
  width: 32px; height: 32px;
  border-radius: 8px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.08);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  color: rgba(255,255,255,0.5);
}

.aln-feat-text {
  font-size: 12px;
  font-weight: 400;
  color: rgba(255,255,255,0.4);
  letter-spacing: 0.03em;
}

/* Bottom badge */
.aln-left-footer {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid rgba(255,255,255,0.06);
  animation: aln-fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) 0.38s both;
}
.aln-left-footer-dot {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: #fff;
  opacity: 0.2;
  flex-shrink: 0;
}
.aln-left-footer-text {
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.18);
}

/* ════════════════════════════════
   RIGHT — FORM PANEL
════════════════════════════════ */
.aln-right {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 40px;
  background: #fff;
  position: relative;
}

/* Subtle corner accent */
.aln-right::before {
  content: '';
  position: absolute;
  top: 0; right: 0;
  width: 200px; height: 200px;
  background: radial-gradient(circle at top right, #f5f5f5 0%, transparent 70%);
  pointer-events: none;
}

.aln-form-wrap {
  width: 100%;
  max-width: 400px;
  position: relative;
  z-index: 1;
}

/* Eyebrow */
.aln-eyebrow {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  animation: aln-fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) 0.1s both;
}
.aln-eyebrow-line {
  width: 42px; height: 2px;
  background: #414141;
  animation: aln-lineGrow 0.5s cubic-bezier(0.22,1,0.36,1) 0.08s both;
}
.aln-eyebrow-label {
  font-size: 10px; font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #414141;
}

.aln-form-title {
  font-family: 'Cinzel', serif;
  font-size: clamp(1.7rem, 2.8vw, 2.2rem);
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.015em;
  color: #222;
  margin-bottom: 8px;
  animation: aln-fadeUp 0.52s cubic-bezier(0.22,1,0.36,1) 0.16s both;
}
.aln-form-sub {
  font-size: 13px;
  font-weight: 300;
  color: #999;
  margin-bottom: 36px;
  line-height: 1.6;
  animation: aln-fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) 0.22s both;
}

/* ── FIELDS ── */
.aln-fields {
  display: flex;
  flex-direction: column;
  gap: 18px;
  animation: aln-fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) 0.28s both;
}

.aln-field { display: flex; flex-direction: column; gap: 7px; }

.aln-lbl {
  font-size: 9px; font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #888;
}

.aln-inp-wrap { position: relative; }

.aln-inp-icon {
  position: absolute;
  left: 14px; top: 50%;
  transform: translateY(-50%);
  color: #ccc;
  pointer-events: none;
  display: flex;
}

.aln-inp {
  width: 100%;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  padding: 13px 14px 13px 42px;
  font-family: 'DM Sans', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #222;
  background: #fafafa;
  outline: none;
  transition: border-color 0.18s, box-shadow 0.18s, background 0.18s;
}
.aln-inp:focus {
  border-color: #222;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(34,34,34,0.06);
}
.aln-inp::placeholder { color: #ccc; }
.aln-inp.has-error {
  border-color: #e53e3e !important;
  background: #fff8f8;
  box-shadow: 0 0 0 3px rgba(229,62,62,0.07) !important;
}
.aln-inp-pr { padding-right: 44px; }

.aln-eye {
  position: absolute; right: 13px; top: 50%;
  transform: translateY(-50%);
  background: none; border: none; cursor: pointer;
  color: #bbb; padding: 4px;
  display: flex; align-items: center;
  transition: color 0.14s;
}
.aln-eye:hover { color: #555; }

.aln-field-error {
  display: flex; align-items: flex-start; gap: 5px;
  font-size: 11px; color: #e53e3e; line-height: 1.4;
  animation: aln-errIn 0.2s ease;
}

/* ── DIVIDER ── */
.aln-divider {
  height: 1px;
  background: #f0f0f0;
  margin: 8px 0;
}

/* ── SUBMIT ── */
.aln-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 28px;
  animation: aln-fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) 0.36s both;
}

.aln-submit {
  width: 100%;
  padding: 15px 28px;
  background: #222;
  color: #fff;
  border: none;
  border-radius: 10px;
  font-family: 'DM Sans', sans-serif;
  font-size: 11px; font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center; gap: 10px;
  transition: all 0.25s cubic-bezier(0.22,1,0.36,1);
}
.aln-submit:hover:not(:disabled) {
  background: #414141;
  transform: translateY(-2px);
  box-shadow: 0 10px 28px rgba(34,34,34,0.18);
}
.aln-submit:active:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 5px 14px rgba(34,34,34,0.12);
}
.aln-submit:disabled { opacity: 0.5; cursor: not-allowed; }

.aln-back {
  width: 100%;
  padding: 12px;
  background: none;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  font-family: 'DM Sans', sans-serif;
  font-size: 12px; font-weight: 500;
  color: #888;
  letter-spacing: 0.06em;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center; gap: 8px;
  transition: all 0.2s;
}
.aln-back:hover { border-color: #d0d0d0; color: #444; background: #fafafa; }

.aln-spin { animation: aln-spin 0.7s linear infinite; }

/* Warn note */
.aln-note {
  display: flex; align-items: flex-start; gap: 10px;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 10px;
  padding: 12px 14px;
  margin-top: 24px;
  animation: aln-fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) 0.4s both;
}
.aln-note-icon { color: #ccc; flex-shrink: 0; margin-top: 1px; }
.aln-note-text {
  font-size: 11px; font-weight: 300; color: #aaa;
  line-height: 1.65;
}

/* Footer */
.aln-footer {
  text-align: center;
  margin-top: 24px;
  font-size: 9px; font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: #ccc;
  animation: aln-fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) 0.44s both;
}

/* ── RESPONSIVE ── */
@media (max-width: 860px) {
  .aln-root { grid-template-columns: 1fr; }
  .aln-left  { display: none; }
  .aln-right { padding: 48px 24px; }
}
@media (max-width: 480px) {
  .aln-right { padding: 32px 18px; }
  .aln-form-title { font-size: 1.6rem; }
}
`;

const FieldError = ({ msg }) => (
  <span className="aln-field-error">
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ flexShrink: 0, marginTop: 1 }}>
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
    {msg}
  </span>
);

const features = [
  {
    icon: (
      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <path d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/><path d="M16 3H8a2 2 0 00-2 2v2h12V5a2 2 0 00-2-2z"/>
      </svg>
    ),
    label: "Manage Products & Inventory",
  },
  {
    icon: (
      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <path d="M6 2 3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
      </svg>
    ),
    label: "Track & Update Orders",
  },
  {
    icon: (
      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
      </svg>
    ),
    label: "Manage Users",
  },
  {
    icon: (
      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>
      </svg>
    ),
    label: "Control Payment Settings",
  },
];

const AdminLogin = () => {
  const [email,      setEmail]      = useState("");
  const [password,   setPassword]   = useState("");
  const [showPass,   setShowPass]   = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passError,  setPassError]  = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) return;
      try {
        const adminDoc = await getDoc(doc(db, "admins", user.uid));
        if (adminDoc.exists() && adminDoc.data().role === "admin") {
          navigate("/admin");
        } else {
          await signOut(auth);
        }
      } catch {
        await signOut(auth);
      }
    });
    return () => unsub();
  }, []);

  const clearErrors = () => { setEmailError(""); setPassError(""); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearErrors();
    setLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email.trim(), password);
      const adminDoc = await getDoc(doc(db, "admins", result.user.uid));
      if (!adminDoc.exists() || adminDoc.data().role !== "admin") {
        await signOut(auth);
        setEmailError("Access denied. This account is not an admin.");
        return;
      }
      toast.success("Welcome, Admin!");
      navigate("/admin");
    } catch (error) {
      const code = error?.code || "";
      switch (code) {
        case "auth/user-not-found":
          setEmailError("No admin account found with this email.");
          break;
        case "auth/wrong-password":
          setPassError("Wrong password. Please try again.");
          break;
        case "auth/invalid-credential":
          setPassError("Wrong email or password. Please check and try again.");
          break;
        case "auth/invalid-email":
          setEmailError("Invalid email address format.");
          break;
        case "auth/too-many-requests":
          setEmailError("Account temporarily locked. Try again later.");
          break;
        case "auth/network-request-failed":
          toast.error("Network error. Check your connection.");
          break;
        default:
          toast.error("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="aln-root">

        {/* ════ LEFT PANEL ════ */}
        <div className="aln-left">
          <div className="aln-left-pattern" />
          <div className="aln-left-circle" />
          <div className="aln-left-circle2" />
          <div className="aln-left-accent" />
          <div className="aln-left-accent2" />

          <div className="aln-left-content">
            <div className="aln-left-tag">
              <span className="aln-left-tag-line" />
              <span className="aln-left-tag-label">Control Center</span>
            </div>

            <h2 className="aln-left-title">
              Admin<br />Panel
            </h2>

            <p className="aln-left-sub">
              Secure access for authorized administrators only. Manage your entire store from one place.
            </p>

            <div className="aln-features">
              {features.map((f, i) => (
                <div key={i} className="aln-feat">
                  <span className="aln-feat-icon">{f.icon}</span>
                  <span className="aln-feat-text">{f.label}</span>
                </div>
              ))}
            </div>

            <div className="aln-left-footer">
              <span className="aln-left-footer-dot" />
              <span className="aln-left-footer-text">Restricted Access Only</span>
            </div>
          </div>
        </div>

        {/* ════ RIGHT PANEL ════ */}
        <div className="aln-right">
          <div className="aln-form-wrap">

            <div className="aln-eyebrow">
              <span className="aln-eyebrow-line" />
              <span className="aln-eyebrow-label">Secure Access</span>
            </div>

            <h1 className="aln-form-title">Administrator<br />Login</h1>
            <p className="aln-form-sub">This area is restricted to authorized personnel only.</p>

            <form onSubmit={handleSubmit}>
              <div className="aln-fields">

                {/* Email */}
                <div className="aln-field">
                  <label className="aln-lbl">Admin Email</label>
                  <div className="aln-inp-wrap">
                    <span className="aln-inp-icon">
                      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
                      </svg>
                    </span>
                    <input
                      className={`aln-inp${emailError ? " has-error" : ""}`}
                      type="email"
                      value={email}
                      onChange={e => { setEmail(e.target.value); setEmailError(""); }}
                      placeholder="admin@example.com"
                      required
                      autoComplete="email"
                    />
                  </div>
                  {emailError && <FieldError msg={emailError} />}
                </div>

                {/* Password */}
                <div className="aln-field">
                  <label className="aln-lbl">Password</label>
                  <div className="aln-inp-wrap">
                    <span className="aln-inp-icon">
                      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                        <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
                      </svg>
                    </span>
                    <input
                      className={`aln-inp aln-inp-pr${passError ? " has-error" : ""}`}
                      type={showPass ? "text" : "password"}
                      value={password}
                      onChange={e => { setPassword(e.target.value); setPassError(""); }}
                      placeholder="Enter your password"
                      required
                      autoComplete="current-password"
                    />
                    <button type="button" className="aln-eye" onClick={() => setShowPass(v => !v)}>
                      {showPass ? (
                        <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                          <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
                          <line x1="1" y1="1" x2="23" y2="23"/>
                        </svg>
                      ) : (
                        <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                        </svg>
                      )}
                    </button>
                  </div>
                  {passError && <FieldError msg={passError} />}
                </div>

              </div>

              {/* Actions */}
              <div className="aln-actions">
                <button type="submit" disabled={loading} className="aln-submit">
                  {loading ? (
                    <>
                      <svg className="aln-spin" width="14" height="14" fill="none" viewBox="0 0 24 24">
                        <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      Verifying…
                    </>
                  ) : (
                    <>
                      Access Admin Panel
                      <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path d="M5 12h14M12 5l7 7-7 7"/>
                      </svg>
                    </>
                  )}
                </button>

                <button type="button" className="aln-back" onClick={() => navigate("/")}>
                  <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
                  </svg>
                  Back to Store
                </button>
              </div>
            </form>

            {/* Note */}
            <div className="aln-note">
              <span className="aln-note-icon">
                <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                </svg>
              </span>
              <p className="aln-note-text">Unauthorized access attempts are logged and monitored by the system.</p>
            </div>

            <p className="aln-footer">Domain Availability · Admin Portal</p>
          </div>
        </div>

      </div>
    </>
  );
};

export default AdminLogin;