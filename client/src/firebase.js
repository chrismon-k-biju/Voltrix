import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim(),
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim(),
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim(),
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim(),
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim(),
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim()
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId &&
    !firebaseConfig.apiKey.includes('your_api_key')
);

let app = null;
let auth = null;
let db = null;
let secondaryAuth = null;

if (isFirebaseConfigured) {
  app = getApps().some((a) => a.name === '[DEFAULT]')
    ? getApp()
    : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);

  // Secondary app instance so Admin can create new Owner accounts without signing out
  const secondaryApp = getApps().some((a) => a.name === 'voltrix-admin-helper')
    ? getApp('voltrix-admin-helper')
    : initializeApp(firebaseConfig, 'voltrix-admin-helper');
  secondaryAuth = getAuth(secondaryApp);
}

export { app, auth, db, secondaryAuth };
