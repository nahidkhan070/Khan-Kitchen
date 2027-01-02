// ============================================================
// Khan Kitchen & Culinary — Firebase project connection
// Uses the Firebase compat SDK (loaded via <script> tags in
// index.html / admin.html, before this file) so the rest of the
// site can keep using plain global functions, no bundler needed.
//
// This config is public client config, not a secret — real
// protection comes from Firestore Security Rules (see the rules
// shared alongside this project).
// ============================================================

const firebaseConfig = {
  apiKey: "AIzaSyA6ejBdd9iQRUpo_3Cdc60DabWaiYyfeyc",
  authDomain: "khan-kitchen.firebaseapp.com",
  projectId: "khan-kitchen",
  storageBucket: "khan-kitchen.firebasestorage.app",
  messagingSenderId: "218648395275",
  appId: "1:218648395275:web:fd694bdcfe70ea29fb910e",
  measurementId: "G-S3VQZ273C5"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
