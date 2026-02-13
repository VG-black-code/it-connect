import { createContext, useContext, useEffect, useState } from "react";
import { initializeApp } from "firebase/app";
import "./styles/Auth.css"
import {
  getAuth,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile
} from "firebase/auth";

// TODO: replace with your Firebase project config
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const google = new GoogleAuthProvider();

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() =>
    onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    }), []);

  const loginGoogle = () => signInWithPopup(auth, google);
  const loginEmail = (email, password) => signInWithEmailAndPassword(auth, email, password);
  const signupEmail = (name, email, password) =>
    createUserWithEmailAndPassword(auth, email, password).then(async ({ user }) => {
      if (name) await updateProfile(user, { displayName: name });
      return user;
    });
  const resetPassword = (email) => sendPasswordResetEmail(auth, email);
  const logout = () => signOut(auth);

  const value = { user, loading, loginGoogle, loginEmail, signupEmail, resetPassword, logout };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
