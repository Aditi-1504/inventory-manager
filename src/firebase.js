import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  // Paste your Firebase config object here from the console
  apiKey: "AIzaSyAgKubC9jF4VQvCVFKApdIt1g54VD3ovms",
  authDomain: "inventory-project-a820b.firebaseapp.com",
  projectId: "inventory-project-a820b",
  storageBucket: "inventory-project-a820b.firebasestorage.app",
  messagingSenderId: "814424405700",
  appId: "1:814424405700:web:d43d2eb8b6e2fdfeb0fb91"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };