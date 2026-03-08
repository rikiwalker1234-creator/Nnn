import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyAPX6tpGF093l8EH7Q0N1ehzJ6uJGVRpmo",
  authDomain: "nunungai.firebaseapp.com",
  databaseURL: "https://nunungai-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "nunungai",
  storageBucket: "nunungai.firebasestorage.app",
  messagingSenderId: "952019927017",
  appId: "1:952019927017:web:67a9793d96beabbf6c1578",
  measurementId: "G-DC0JX638XJ"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
export const analytics = getAnalytics(app);
export default app;
