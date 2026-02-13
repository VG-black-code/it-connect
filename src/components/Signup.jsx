import React, { useState } from "react";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from "firebase/auth";
import { auth } from "../firebase";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, Phone, Loader } from "lucide-react";
import "../styles/Login.css";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState("+1");
  const [otp, setOtp] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [verification, setVerification] = useState(null);
  const navigate = useNavigate();

  const setupRecaptcha = () => {
    if (!window.recaptchaVerifier) {
      // RecaptchaVerifier signature: new RecaptchaVerifier(container, params, auth)
      window.recaptchaVerifier = new RecaptchaVerifier(
        "recaptcha-container",
        {
          size: "invisible",
          callback: () => console.log("reCAPTCHA verified ✅"),
        },
        auth
      );

      // render the widget (optional for invisible but useful for debugging)
      window.recaptchaVerifier.render().then((widgetId) => {
        window.recaptchaWidgetId = widgetId;
      });
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setMsg("");
    if (!phone) return setMsg("⚠️ Please enter a phone number.");

    try {
      setupRecaptcha();

      // Build E.164 formatted phone number. If user already entered a leading +, use it directly.
      const raw = phone.toString();
      const cleaned = raw.replace(/[^0-9]/g, "");
      const formattedPhone = raw.trim().startsWith("+") ? raw.trim() : `${countryCode}${cleaned}`;

      const confirmation = await signInWithPhoneNumber(auth, formattedPhone, window.recaptchaVerifier);
      setVerification(confirmation);
      setOtpSent(true);
      setMsg(`📩 OTP sent to ${formattedPhone}!`);
    } catch (err) {
      setMsg("❌ " + (err.code ? `${err.code}: ${err.message}` : err.message));
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp) return setMsg("⚠️ Please enter the OTP.");
    try {
      await verification.confirm(otp);
      setMsg("✅ Phone number verified!");
    } catch (err) {
      setMsg("❌ Invalid OTP, try again.");
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setMsg("");
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      await sendEmailVerification(user);
      setMsg("✅ Account created! Check your email for verification link.");
      setEmail("");
      setPassword("");
      setPhone("");
      setOtp("");
      setOtpSent(false);
      setTimeout(() => navigate("/login"), 1600);
    } catch (err) {
      setMsg("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-left">
        <div className="brand-section">
          <div className="logo-container">
            <div className="logo-icon">
              <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="45" fill="none" stroke="white" strokeWidth="2" />
                <path d="M 35 50 Q 50 35 65 50 Q 50 65 35 50" fill="white" />
                <circle cx="50" cy="50" r="6" fill="white" />
              </svg>
            </div>
          </div>
          <h1 className="brand-name">TechConnect</h1>
          <p className="brand-tagline">Join our developer community — collaborate & build together</p>
        </div>
        <div className="wave-divider">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="wave-svg">
            <path d="M0,50 Q300,0 600,50 T1200,50 L1200,120 L0,120 Z" fill="white" />
          </svg>
        </div>
      </div>

      <div className="login-right">
        <div className="form-container">
          <h2 className="form-title">Create your account</h2>
          <p className="form-subtitle">Enter details below to create a new account</p>

          <form onSubmit={handleSignup} className="login-form">
            <div className="input-group">
              <label htmlFor="email" className="input-label">E-mail Address</label>
              <div className="input-wrapper">
                <Mail size={18} className="input-icon" />
                <input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e)=>setEmail(e.target.value)} required className="input-field" />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="password" className="input-label">Password</label>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" />
                <input id="password" type="password" placeholder="Choose a strong password" value={password} onChange={(e)=>setPassword(e.target.value)} required className="input-field" />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="phone" className="input-label">Phone (optional)</label>
              <div className="input-wrapper phone-row">
                <Phone size={18} className="input-icon" />
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="country-select"
                  aria-label="Country code"
                >
                  <option value="+1">US +1</option>
                  <option value="+91">IN +91</option>
                  <option value="+44">UK +44</option>
                  <option value="+61">AU +61</option>
                  <option value="+971">AE +971</option>
                </select>
                <input
                  id="phone"
                  type="tel"
                  placeholder="555 555 5555"
                  value={phone}
                  onChange={(e)=>setPhone(e.target.value)}
                  className="input-field phone-input"
                />
              </div>
            </div>

            {!otpSent ? (
              <button type="button" onClick={handleSendOtp} className="btn-login">Send OTP</button>
            ) : (
              <>
                <div className="input-group">
                  <label htmlFor="otp" className="input-label">Enter OTP</label>
                  <div className="input-wrapper">
                    <input id="otp" type="text" placeholder="OTP" value={otp} onChange={(e)=>setOtp(e.target.value)} className="input-field" />
                  </div>
                </div>
                <button type="button" onClick={handleVerifyOtp} className="btn-login">Verify OTP</button>
              </>
            )}

            <button type="submit" disabled={loading} className={`btn-login ${loading? 'loading': ''}`}>
              {loading ? (<><Loader size={16} className="spinner"/> <span>Creating...</span></>) : 'Sign Up'}
            </button>
          </form>

          <div id="recaptcha-container" />

          {msg && <div className={`message ${msg.includes('✅')? 'success':'error'}`}>{msg}</div>}

          <div className="signup-section">
            <p className="signup-text">Already have an account? <Link to="/login" className="signup-link">Sign in</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}
