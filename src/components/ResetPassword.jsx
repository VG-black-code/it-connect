// src/components/ResetPassword.jsx
import React, { useState } from "react";
import { confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
import { auth } from "../firebase";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const oobCode = searchParams.get("oobCode"); // Code from Firebase email link

  React.useEffect(() => {
    // Verify the reset code is valid
    if (oobCode) {
      verifyPasswordResetCode(auth, oobCode)
        .then((email) => {
          setMsg(`Reset password for: ${email}`);
          setMsgType("info");
        })
        .catch((err) => {
          setMsg("❌ Reset link is invalid or expired. Please request a new one.");
          setMsgType("error");
        });
    }
  }, [oobCode]);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMsg("");
    setLoading(true);

    if (!oobCode) {
      setMsg("❌ Invalid reset link");
      setMsgType("error");
      setLoading(false);
      return;
    }

    if (!password || !confirmPassword) {
      setMsg("❌ Please fill in all fields");
      setMsgType("error");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setMsg("❌ Password must be at least 6 characters");
      setMsgType("error");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setMsg("❌ Passwords do not match");
      setMsgType("error");
      setLoading(false);
      return;
    }

    try {
      await confirmPasswordReset(auth, oobCode, password);
      setMsg("✅ Password reset successful! Redirecting to login...");
      setMsgType("success");
      
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setMsgType("error");
      if (err.code === "auth/weak-password") {
        setMsg("❌ Password is too weak. Use at least 6 characters with letters and numbers.");
      } else if (err.code === "auth/expired-action-code") {
        setMsg("❌ Reset link has expired. Please request a new one.");
      } else if (err.code === "auth/invalid-action-code") {
        setMsg("❌ Invalid reset link. Please request a new one.");
      } else {
        setMsg("❌ " + (err.message || "Error resetting password"));
      }
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-96">
        <h2 className="text-2xl font-semibold text-center mb-2">Reset Password</h2>
        <p className="text-center text-gray-600 text-sm mb-6">
          Enter your new password below
        </p>

        <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
          <input
            type="password"
            placeholder="New Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="border p-3 rounded focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="border p-3 rounded focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
          <button
            type="submit"
            disabled={loading || !oobCode}
            className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
          >
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>

        {msg && (
          <div
            className={`mt-4 p-3 rounded text-center text-sm ${
              msgType === "success"
                ? "bg-green-100 text-green-800 border border-green-400"
                : msgType === "error"
                ? "bg-red-100 text-red-800 border border-red-400"
                : "bg-blue-100 text-blue-800 border border-blue-400"
            }`}
          >
            {msg}
          </div>
        )}

        <p className="mt-6 text-center text-sm">
          <span
            onClick={() => navigate("/login")}
            className="text-blue-600 underline cursor-pointer hover:text-blue-800 font-semibold"
          >
            Back to Login
          </span>
        </p>
      </div>
    </div>
  );
}
