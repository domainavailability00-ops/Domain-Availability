// src/Pages/Login.jsx
import React, { useState, useContext, useEffect } from "react";
import { ShopContext } from "../../Context/ShopContext";
import { auth, db } from "../../firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { toast } from "react-toastify";
import { useLocation } from "react-router-dom";

const saveUserToFirestore = async (user, extraData = {}) => {
  await setDoc(
    doc(db, "users", user.uid),
    {
      uid: user.uid,
      name: user.displayName || extraData.name || "N/A",
      email: user.email,
      photoURL: user.photoURL || null,
      provider: extraData.provider || "email",
      role: "customer",
      createdAt: serverTimestamp(),
      lastLogin: serverTimestamp(),
    },
    { merge: true }
  );
};

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const [emailError, setEmailError] = useState("");
  const [passError,  setPassError]  = useState("");
  const [nameError,  setNameError]  = useState("");

  const { navigate, user, authReady } = useContext(ShopContext);
  const location = useLocation();
  const isBanned = location.state?.banned === true;

  useEffect(() => {
    if (authReady && user) navigate("/");
  }, [user, authReady]);

  const clearErrors = () => {
    setEmailError(""); setPassError(""); setNameError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearErrors();
    setLoading(true);
    try {
      if (isLogin) {
        const result = await signInWithEmailAndPassword(auth, email, password);
        await saveUserToFirestore(result.user, { provider: "email" });
        toast.success("Welcome back!");
      } else {
        if (name.trim().length < 2) {
          setNameError("Please enter your full name.");
          setLoading(false);
          return;
        }
        const result = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(result.user, { displayName: name });
        await saveUserToFirestore(result.user, { name, provider: "email" });
        toast.success("Account created! Welcome 🎉");
      }
    } catch (error) {
      const code = error?.code || "";
      switch (code) {
        case "auth/user-not-found":      setEmailError("No account found with this email."); break;
        case "auth/wrong-password":      setPassError("Wrong password. Please try again."); break;
        case "auth/invalid-credential":  setPassError("Wrong email or password. Please check and try again."); break;
        case "auth/invalid-email":       setEmailError("Invalid email address."); break;
        case "auth/email-already-in-use":setEmailError("This email is already registered. Please sign in instead."); break;
        case "auth/weak-password":       setPassError("Password must be at least 6 characters."); break;
        case "auth/too-many-requests":   setEmailError("Account temporarily locked. Too many failed attempts."); break;
        case "auth/network-request-failed": toast.error("Network error. Check your connection."); break;
        default: toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    clearErrors();
    setName(""); setEmail(""); setPassword("");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

        .lg { font-family: 'DM Sans', sans-serif; }
        .lg-wrap {
          min-height: 85vh; display: flex; align-items: center;
          justify-content: center; padding: 48px 16px; background: #fff;
        }
        .lg-box { width: 100%; max-width: 400px; }
        .lg-header { text-align: center; margin-bottom: 32px; }
        .lg-tag { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 10px; }
        .lg-tag-line { width: 26px; height: 1.5px; background: #bbb; }
        .lg-tag-text { font-size: 11px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: #999; }
        .lg-title { font-family: 'Cinzel', serif; font-size: 26px; font-weight: 700; color: #1a1a1a; letter-spacing: 0.04em; }
        .lg-title span { color: #888; font-weight: 600; }

        .lg-ban-banner {
          display: flex; align-items: flex-start; gap: 12px;
          background: #fff5f5; border: 1px solid #fecaca;
          border-radius: 10px; padding: 14px 16px; margin-bottom: 20px;
          animation: lg-err-in 0.3s ease;
        }
        .lg-ban-icon { width: 36px; height: 36px; border-radius: 50%; background: #fee2e2; display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: #dc2626; }
        .lg-ban-title { font-size: 13px; font-weight: 600; color: #dc2626; margin-bottom: 3px; }
        .lg-ban-sub   { font-size: 11px; font-weight: 300; color: #b91c1c; line-height: 1.5; }

        .lg-card { border: 1px solid #efefef; padding: 36px 32px; background: #fff; }
        .lg-or { display: none; }

        .lg-form { display: flex; flex-direction: column; gap: 20px; }

        /* ✅ Floating label — border style */
        .lg-field { position: relative; }
        .lg-input {
          width: 100%; border: 1px solid #e0e0e0; border-radius: 2px;
          padding: 14px 16px; font-family: 'DM Sans', sans-serif;
          font-size: 13px; font-weight: 300; color: #222; outline: none;
          background: #fff; transition: border-color 0.2s; box-sizing: border-box;
        }
        .lg-input:focus { border-color: #111; }
        .lg-input.has-error { border-color: #e53e3e; background: #fff8f8; }

        /* Label default — vertically centered inside input */
        .lg-label {
          position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
          font-size: 13px; font-weight: 300; color: #bbb;
          pointer-events: none; transition: all 0.18s ease;
          background: #fff; padding: 0 3px; line-height: 1;
        }
        /* ✅ Label float উপরে — border উপর দিয়ে কাটে */
        .lg-field .lg-input:focus ~ .lg-label,
        .lg-field .lg-input:not(:placeholder-shown) ~ .lg-label {
          top: 0; transform: translateY(-50%);
          font-size: 10px; letter-spacing: 0.1em;
          text-transform: uppercase; color: #888;
        }

        .lg-field-error {
          font-size: 11px; font-weight: 400; color: #e53e3e;
          padding: 4px 2px 0; display: flex; align-items: flex-start;
          gap: 4px; line-height: 1.4;
          animation: lg-err-in 0.2s ease;
        }
        .lg-field-error svg { flex-shrink: 0; margin-top: 1px; }

        @keyframes lg-err-in {
          from { opacity: 0; transform: translateY(-4px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .lg-pass-toggle {
          position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
          border: none; background: transparent; cursor: pointer;
          color: #bbb; display: flex; align-items: center; transition: color 0.18s; padding: 0;
        }
        .lg-pass-toggle:hover { color: #333; }

        .lg-submit {
          width: 100%; background: #111; color: #fff; border: none;
          padding: 14px; font-family: 'DM Sans', sans-serif; font-size: 11px;
          font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase;
          cursor: pointer; border-radius: 2px; transition: background 0.2s;
          margin-top: 4px; display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .lg-submit:hover:not(:disabled) { background: #333; }
        .lg-submit:disabled { opacity: 0.5; cursor: not-allowed; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .lg-spin { animation: spin 0.8s linear infinite; }

        .lg-switch {
          text-align: center; font-size: 12px; font-weight: 300;
          color: #aaa; margin-top: 20px; letter-spacing: 0.02em;
        }
        .lg-switch button {
          background: none; border: none; font-family: 'DM Sans', sans-serif;
          font-size: 12px; font-weight: 500; color: #333; cursor: pointer;
          text-decoration: underline; text-underline-offset: 3px;
          transition: color 0.18s; padding: 0;
        }
        .lg-switch button:hover { color: #000; }
        .lg-note {
          text-align: center; font-size: 10px; font-weight: 300; color: #ddd;
          letter-spacing: 0.24em; text-transform: uppercase; margin-top: 20px;
        }
        @media (max-width: 480px) { .lg-card { padding: 28px 20px; } }
      `}</style>

      <div className="lg">
        <div className="lg-wrap">
          <div className="lg-box">

            <div className="lg-header">
              <div className="lg-tag">
                <span className="lg-tag-line" />
                <span className="lg-tag-text">{isLogin ? "Welcome Back" : "Join Us"}</span>
                <span className="lg-tag-line" />
              </div>
              <h1 className="lg-title">
                {isLogin ? <>Sign <span>In</span></> : <>Create <span>Account</span></>}
              </h1>
            </div>

            {isBanned && (
              <div className="lg-ban-banner">
                <div className="lg-ban-icon">
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
                  </svg>
                </div>
                <div>
                  <div className="lg-ban-title">Account Suspended</div>
                  <div className="lg-ban-sub">
                    Your account has been suspended by the administrator.<br/>
                    If you believe this is a mistake, please contact support.
                  </div>
                </div>
              </div>
            )}

            <div className="lg-card">
              <form className="lg-form" onSubmit={handleSubmit}>

                {!isLogin && (
                  <div className="lg-field">
                    <input
                      className={`lg-input${nameError ? " has-error" : ""}`}
                      type="text" value={name} placeholder=" "
                      onChange={(e) => { setName(e.target.value); setNameError(""); }}
                      required
                    />
                    <label className="lg-label">Full Name</label>
                    {nameError && <FieldError msg={nameError} />}
                  </div>
                )}

                <div className="lg-field">
                  <input
                    className={`lg-input${emailError ? " has-error" : ""}`}
                    type="email" value={email} placeholder=" "
                    onChange={(e) => { setEmail(e.target.value); setEmailError(""); }}
                    required
                  />
                  <label className="lg-label">Email Address</label>
                  {emailError && <FieldError msg={emailError} />}
                </div>

                <div className="lg-field">
                  <input
                    className={`lg-input${passError ? " has-error" : ""}`}
                    type={showPass ? "text" : "password"} value={password} placeholder=" "
                    onChange={(e) => { setPassword(e.target.value); setPassError(""); }}
                    required style={{ paddingRight: "44px" }}
                  />
                  <label className="lg-label">Password</label>
                  <button type="button" className="lg-pass-toggle" onClick={() => setShowPass(!showPass)}>
                    {showPass ? (
                      <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
                      </svg>
                    ) : (
                      <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                      </svg>
                    )}
                  </button>
                  {passError && <FieldError msg={passError} />}
                </div>

                <button type="submit" className="lg-submit" disabled={loading}>
                  {loading ? (
                    <>
                      <svg className="lg-spin" width="13" height="13" fill="none" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.25"/>
                        <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" opacity="0.75"/>
                      </svg>
                      Please wait...
                    </>
                  ) : isLogin ? "Sign In" : "Create Account"}
                </button>
              </form>

              <p className="lg-switch">
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button onClick={switchMode}>
                  {isLogin ? "Register here" : "Sign in"}
                </button>
              </p>
            </div>

            <p className="lg-note">Secure · Fast · Reliable</p>
          </div>
        </div>
      </div>
    </>
  );
};

const FieldError = ({ msg }) => (
  <span className="lg-field-error">
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
    {msg}
  </span>
);

export default Login;