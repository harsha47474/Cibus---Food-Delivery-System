// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "cibus---food-delivery.firebaseapp.com",
  projectId: "cibus---food-delivery",
  storageBucket: "cibus---food-delivery.firebasestorage.app",
  messagingSenderId: "724367504116",
  appId: "1:724367504116:web:1259a69b6be03a9f5824a1",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

export { app, auth };
