import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, Loader } from "lucide-react";
import "../styles/Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMsg("");
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      setMsg(" Login successful!");
      setTimeout(() => navigate("/"), 1500);
    } catch (err) {
      setMsg(" " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Left Section - Branding */}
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
          <p className="brand-tagline">
            Connect with developers, share ideas, and build amazing projects together
          </p>
        </div>

        <div className="wave-divider">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="wave-svg">
            <path d="M0,50 Q300,0 600,50 T1200,50 L1200,120 L0,120 Z" fill="white" />
          </svg>
        </div>
      </div>

      {/* Right Section - Login Form */}
      <div className="login-right">
        <div className="form-container">
          <h2 className="form-title">Welcome Back</h2>
          <p className="form-subtitle">Sign in to your account to continue</p>

          <form onSubmit={handleLogin} className="login-form">
            {/* Email Input */}
            <div className="input-group">
              <label htmlFor="email" className="input-label">E-mail Address</label>
              <div className="input-wrapper">
                <Mail size={18} className="input-icon" />
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="input-field"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="input-group">
              <label htmlFor="password" className="input-label">Password</label>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" />
                <input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="input-field"
                />
              </div>
            </div>

            {/* Forgot Password Link */}
            <div className="forgot-password">
              <Link to="/forgot-password" className="forgot-link">
                Forgot your password?
              </Link>
            </div>

            {/* Message */}
            {msg && (
              <div className={`message ${msg.includes("") ? "success" : "error"}`}>
                {msg}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`btn-login ${loading ? "loading" : ""}`}
            >
              {loading ? (
                <>
                  <Loader size={18} className="spinner" />
                  <span>Signing in...</span>
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Signup Link */}
          <div className="signup-section">
            <p className="signup-text">
              Don't have an account?{" "}
              <Link to="/signup" className="signup-link">
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
