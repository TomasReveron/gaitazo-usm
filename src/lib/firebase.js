import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAhFzKTHJ7nLypHoMbDftNMWvSWs2-UuBo',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'bazar-navideno-usm.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'bazar-navideno-usm',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'bazar-navideno-usm.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '573901999490',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID || '1:573901999490:web:e200bf5f7cffd711bd139b',
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;
