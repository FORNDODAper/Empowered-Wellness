
// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration is loaded from environment variables
// For local development, you may want to create a .env.local file with these variables.
// For production, these are set in the hosting environment.

// For anyone cloning this repository for their own use:
// 1. Create a new Firebase project at https://console.firebase.google.com/
// 2. Go to Project Settings > General.
// 3. In the "Your apps" section, click the Web icon (</>) to create a new web app.
// 4. Register the app and you will be given a firebaseConfig object.
// 5. Replace the example config object below with your actual config.

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// See .env.example for the required environment variables.


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);


export { app, db, auth };
