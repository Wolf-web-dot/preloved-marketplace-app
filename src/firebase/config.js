import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase Spark project: preloved-hub (Web App: Preloved Hub React)
// Zero-cost Spark tier only: Firebase Auth + Cloud Firestore (no Cloud Storage, no Cloud Functions)
const firebaseConfig = {
  projectId: 'preloved-hub',
  appId: '1:875067723161:web:b2f861ee71461e8576d708',
  storageBucket: 'preloved-hub.firebasestorage.app',
  apiKey: 'AIzaSyDaqk6sZLtME-YQj7UDLxgD5_OyamHWA38',
  authDomain: 'preloved-hub.firebaseapp.com',
  messagingSenderId: '875067723161',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
