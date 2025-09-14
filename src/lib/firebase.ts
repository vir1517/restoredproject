// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "geotales-voyager",
  "appId": "1:443402049501:web:77a8a60529439c640fc834",
  "storageBucket": "geotales-voyager.appspot.com",
  "apiKey": "AIzaSyA9Q55dSBEcLHDKYH_-NVx-3qU2-3MNbSU",
  "authDomain": "geotales-voyager.firebaseapp.com",
  "messagingSenderId": "443402049501"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const storage = getStorage(app);
const db = getFirestore(app);

export { app, auth, db, storage };
