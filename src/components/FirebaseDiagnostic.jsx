// src/components/FirebaseDiagnostic.jsx
import React, { useState } from "react";
import { auth } from "../firebase";

export default function FirebaseDiagnostic() {
  const [status, setStatus] = useState({
    authConnected: false,
    projectId: "",
    authDomain: "",
  });

  React.useEffect(() => {
    if (auth && auth.app && auth.app.options) {
      setStatus({
        authConnected: true,
        projectId: auth.app.options.projectId || "Not set",
        authDomain: auth.app.options.authDomain || "Not set",
      });
    }
  }, []);

  return (
    <div className="p-4 bg-yellow-50 border border-yellow-300 rounded">
      <h3 className="font-bold text-yellow-900 mb-2">🔧 Firebase Diagnostic</h3>
      <p className="text-sm text-yellow-800">
        <strong>✅ Auth Connected:</strong> {status.authConnected ? "Yes" : "No"}
      </p>
      <p className="text-sm text-yellow-800">
        <strong>Project ID:</strong> {status.projectId}
      </p>
      <p className="text-sm text-yellow-800">
        <strong>Auth Domain:</strong> {status.authDomain}
      </p>
      <p className="text-xs text-yellow-700 mt-2">
        If Firebase is not connected, check your firebase.js configuration.
      </p>
    </div>
  );
}
