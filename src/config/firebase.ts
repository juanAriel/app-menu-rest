import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCkOSeJpiBmWDzIszD2p1oDgE4sY4udVGA",
  authDomain: "restaurant-app-85cf4.firebaseapp.com",
  projectId: "restaurant-app-85cf4",
  storageBucket: "restaurant-app-85cf4.firebasestorage.app",
  messagingSenderId: "975874613587",
  appId: "1:975874613587:web:cda6ac71008aebdcc441a6"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
