// src/firebase.js
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  RecaptchaVerifier, 
  signInWithPhoneNumber 
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAMbL7Tbury3yIi8ZnAV5TBIbazz-ScVjg",
  authDomain: "vijayapp-d7bbd.firebaseapp.com",
  projectId: "vijayapp-d7bbd",
  storageBucket: "vijayapp-d7bbd.firebasestorage.app",
  messagingSenderId: "527710328116",
  appId: "1:527710328116:web:04af82c4abfa1739cc0161",
  measurementId: "G-VGQJ3034XG"
};

// 🔹 Initialize Firebase app
const app = initializeApp(firebaseConfig);

// 🔹 Initialize all services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// 🔹 Export these two for phone verification
export { RecaptchaVerifier, signInWithPhoneNumber };

