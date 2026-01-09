
// Fixed imports for Firebase SDK to resolve module member errors by using standard library paths
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyAFQuzTlHs8ZIRWYoROMPG-qgYSiksTwTk",
  authDomain: "pizzamaster-app.firebaseapp.com",
  projectId: "pizzamaster-app",
  storageBucket: "pizzamaster-app.firebasestorage.app",
  messagingSenderId: "925706034648",
  appId: "1:925706034648:web:6b3080fe20123f30f966ad"
};

// Initialize Firebase only once
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };
