// Firebase App
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";

// Firebase Authentication
import { getAuth } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

// Firebase Firestore
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyCQCeaiITieR_rTodoAHI7m8HWBhEG2IcA",
  authDomain: "authflow-pro-acf83.firebaseapp.com",
  projectId: "authflow-pro-acf83",
  storageBucket: "authflow-pro-acf83.firebasestorage.app",
  messagingSenderId: "372312844546",
  appId: "1:372312844546:web:58a7254e6fdd11cb20fa1b"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Services
export const auth = getAuth(app);
export const db = getFirestore(app);