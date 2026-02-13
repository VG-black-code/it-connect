// src/components/ForgotPassword.jsx
import React, { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../firebase";
import { useNavigate } from "react-router-dom";
import FirebaseDiagnostic from "./FirebaseDiagnostic";
import { Mail } from "lucide-react";
import "../styles/Login.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState(""); // 'success' or 'error'
  const [loading, setLoading] = useState(false);
  const [resetLink, setResetLink] = useState(""); // testing only
  const navigate = useNavigate();

  const handleReset = async (e) => {
    e.preventDefault();
    setMsg("");
    setResetLink("");
    setLoading(true);

    if (!email.trim()) {
      setMsg("❌ Please enter your email address");
      setMsgType("error");
      setLoading(false);
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email, {
        url: `${window.location.origin}/auth/action`,
        handleCodeInApp: false,
      });

      const testResetLink = `${window.location.origin}/auth/action?oobCode=TEST_CODE_SENT_TO_EMAIL`;

      setMsg("✅ Password reset link sent! Check your email (also spam/promotions). If you don't receive it in a few minutes, use the test link below in development.");
      setMsgType("success");
      setResetLink(testResetLink);
      setEmail("");
    } catch (err) {
      setMsgType("error");
      console.error("Password reset error:", err);

      if (err.code === "auth/user-not-found") {
        setMsg("❌ No account found with this email address. Please check and try again.");
      } else if (err.code === "auth/invalid-email") {
        setMsg("❌ Please enter a valid email address");
      } else if (err.code === "auth/too-many-requests") {
        setMsg("❌ Too many reset attempts. Please try again later (wait 1 hour).");
      } else if (err.code === "auth/network-request-failed") {
        setMsg("❌ Network error. Please check your internet connection.");
      } else {
        setMsg("❌ Error: " + (err.message || "Unable to send reset email"));
      }
    }
    setLoading(false);
  };

  return (
    <div className="login-container">
      <div className="login-left">
        <div className="brand-section">
          <div className="logo-container small">
            <div className="logo-icon">
              <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="45" fill="none" stroke="white" strokeWidth="2" />
                <path d="M 35 50 Q 50 35 65 50 Q 50 65 35 50" fill="white" />
                <circle cx="50" cy="50" r="6" fill="white" />
              </svg>
            </div>
          </div>
          <h1 className="brand-name">TechConnect</h1>
          <p className="brand-tagline">Reset your password securely — we’ll email instructions</p>
        </div>
        <div className="wave-divider">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="wave-svg">
            <path d="M0,50 Q300,0 600,50 T1200,50 L1200,120 L0,120 Z" fill="white" />
          </svg>
        </div>
      </div>

      <div className="login-right">
        <div className="form-container">
          <h2 className="form-title">Forgot Password</h2>
          <p className="form-subtitle">Enter your registered email and we'll send reset instructions.</p>

          <form onSubmit={handleReset} className="login-form">
            <div className="input-group">
              <label htmlFor="email" className="input-label">E-mail Address</label>
              <div className="input-wrapper">
                <Mail size={18} className="input-icon" />
                <input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e)=>setEmail(e.target.value)} required className="input-field" />
              </div>
            </div>

            <button type="submit" disabled={loading} className={`btn-login ${loading? 'loading' : ''}`}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>

          {msg && <div className={`message ${msg.includes('✅')? 'success':'error'}`}>{msg}</div>}

          {resetLink && (
            <div className="mt-4 p-3 bg-yellow-100 text-yellow-800 border border-yellow-400 rounded">
              <p className="text-xs font-semibold mb-2">📧 For Testing (Development Only):</p>
              <p className="text-xs break-words mb-2">Test reset link: <code className="break-words">{resetLink}</code></p>
              <p className="text-xs text-gray-600">Remove this section in production.</p>
            </div>
          )}

          <div className="signup-section">
            <p className="signup-text">Remembered your password? <span onClick={() => navigate('/login')} className="signup-link">Back to Login</span></p>
          </div>

          <div className="mt-6">
            <FirebaseDiagnostic />
          </div>
        </div>
      </div>
    </div>
  );
}
