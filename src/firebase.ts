import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyAqdRtoQcTUFmgPBcL9K-QWKInwCZOEIcY',
  authDomain: 'east-travel-28a30.firebaseapp.com',
  projectId: 'east-travel-28a30',
  storageBucket: 'east-travel-28a30.firebasestorage.app',
  messagingSenderId: '856935401957',
  appId: '1:856935401957:web:08f5c8a56a3ae326ce470c',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
