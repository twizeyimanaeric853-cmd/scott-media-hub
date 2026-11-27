/* ==========================================================================
   SCOTT MEDIA HUB — Firebase setup
   Connects the site to the Scott Media Hub Firebase project: email/password
   sign-in, Google sign-in, password reset, and user profiles in Firestore.
   ========================================================================== */

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  onAuthStateChanged,
  signOut
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  serverTimestamp
} from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBRVQjy3bcezHWBK2AwKUXte9U48DaOwL8",
  authDomain: "scott-media-hub.firebaseapp.com",
  projectId: "scott-media-hub",
  storageBucket: "scott-media-hub.firebasestorage.app",
  messagingSenderId: "878593238646",
  appId: "1:878593238646:web:96616439f966d6dbcea157",
  measurementId: "G-YPZQ630TSG"
};

let app, auth, db;
try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (e) {
  console.warn('Firebase failed to initialize:', e);
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

/* ---- Sign up with email + password, then save a profile in Firestore ---- */
export async function registerUser(name, email, password) {
  if (!auth) throw new Error('not_ready');
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });
  await setDoc(doc(db, 'users', cred.user.uid), {
    name,
    email,
    role: 'reader',
    createdAt: serverTimestamp()
  });
  return cred.user;
}

/* ---- Sign in with email + password ------------------------------------- */
export async function loginUser(email, password) {
  if (!auth) throw new Error('not_ready');
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

/* ---- Send a password-reset email --------------------------------------- */
export async function resetPassword(email) {
  if (!auth) throw new Error('not_ready');
  await sendPasswordResetEmail(auth, email);
}

/* ---- Google sign-in (works once enabled in Firebase Console) ------------ */
export async function signInWithGoogle() {
  if (!auth) throw new Error('not_ready');
  const cred = await signInWithPopup(auth, googleProvider);
  const ref = doc(db, 'users', cred.user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      name: cred.user.displayName || '',
      email: cred.user.email || '',
      role: 'reader',
      createdAt: serverTimestamp()
    });
  }
  return cred.user;
}

/* ---- Current user's Firestore profile ----------------------------------- */
export async function getUserProfile(uid) {
  if (!db || !uid) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}

/* ---- Sign out ----------------------------------------------------------- */
export async function logoutUser() {
  if (!auth) return;
  await signOut(auth);
}

/* ---- Track sign-in state; calls back with the user (or null) ------------ */
export function watchAuth(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

/* ---- Friendly error text for the sign-in screens ------------------------ */
export function friendlyAuthError(error) {
  const code = error && error.code ? error.code : '';
  const map = {
    'auth/email-already-in-use': 'That email already has an account. Try signing in instead.',
    'auth/invalid-email': 'That email address does not look right.',
    'auth/weak-password': 'Password is too weak — use at least 6 characters.',
    'auth/user-not-found': 'No account found with that email.',
    'auth/wrong-password': 'Wrong password. Try again or reset it.',
    'auth/invalid-credential': 'Wrong email or password. Try again.',
    'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
    'auth/popup-closed-by-user': 'The Google window was closed before finishing.',
    'auth/operation-not-allowed': 'This sign-in method is not switched on yet in Firebase Console.',
    'auth/unauthorized-domain': 'This website address is not yet allowed in Firebase Console.',
    'auth/network-request-failed': 'Network problem. Check your internet and try again.'
  };
  return map[code] || 'Something went wrong. Please try again.';
}
