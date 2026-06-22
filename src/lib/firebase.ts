import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Publishable Firebase web config — safe to ship in client code.
// Env vars override these defaults when present.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? "AIzaSyCE9XZ_BTikgW-4PveLsS9G47b2cNYhS50",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? "safesphere-840e9.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "safesphere-840e9",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? "safesphere-840e9.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "842748742973",
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? "1:842748742973:web:022e48c7a145c3e3694954",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID ?? "G-XKV7LT90WZ",
};

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(firebaseApp);
