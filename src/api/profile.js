// src/api/profile.js
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove, collection, query, where, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";

// Get user data
export async function getUser(uid) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// Create or update profile (called from EditProfile)
export async function saveUserProfile(uid, data) {
  const ref = doc(db, "users", uid);
  await setDoc(ref, data, { merge: true });
  return true;
}

// Get projects for a user
export async function getUserProjects(uid) {
  const q = query(collection(db, "projects"), where("ownerId", "==", uid));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// Follow user (adds to both docs)
export async function followUser(currentUid, targetUid) {
  const currentRef = doc(db, "users", currentUid);
  const targetRef = doc(db, "users", targetUid);
  await updateDoc(currentRef, { following: arrayUnion(targetUid) });
  await updateDoc(targetRef, { followers: arrayUnion(currentUid) });
}

// Unfollow
export async function unfollowUser(currentUid, targetUid) {
  const currentRef = doc(db, "users", currentUid);
  const targetRef = doc(db, "users", targetUid);
  await updateDoc(currentRef, { following: arrayRemove(targetUid) });
  await updateDoc(targetRef, { followers: arrayRemove(currentUid) });
}

// Search users by username (simple startsWith using >= and < technique)
export async function searchUsersByUsername(prefix) {
  if (!prefix) return [];
  const end = prefix.replace(/.$/, c => String.fromCharCode(c.charCodeAt(0) + 1));
  const q = query(collection(db, "users"), where("username", ">=", prefix), where("username", "<", end));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// Add project
export async function addProject(data) {
  const ref = collection(db, "projects");
  const docRef = await addDoc(ref, { ...data, createdAt: serverTimestamp() });
  return docRef.id;
}

// Rate project (if user already rated, replace existing)
export async function rateProject(projectId, userId, value) {
  const projectRef = doc(db, "projects", projectId);
  const projectSnap = await getDoc(projectRef);
  if (!projectSnap.exists()) throw new Error("Project not found");
  const project = projectSnap.data();
  const ratings = project.ratings || [];

  // remove previous rating by user if exists
  const filtered = ratings.filter(r => r.userId !== userId);
  filtered.push({ userId, value });
  await updateDoc(projectRef, { ratings: filtered });
  return true;
}
