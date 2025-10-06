// Firebase configuration and initialization
import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

// Firebase config - Replace these placeholders with your actual Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyD-1VyklB2BLBIGLKoqorksi8Rm7NAw_qM",
  authDomain: "bookstore-a5cb6.firebaseapp.com",
  databaseURL: "https://bookstore-a5cb6-default-rtdb.firebaseio.com",
  projectId: "bookstore-a5cb6",
  storageBucket: "bookstore-a5cb6.firebasestorage.app",
  messagingSenderId: "310861806558",
  appId: "1:310861806558:web:1ad49ff8f0be9a7946fb4f",
  measurementId: "G-758CR36GCM"
};

// Initialize Firebase
let app: FirebaseApp;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

// Initialize Firebase services
export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);

export default app;