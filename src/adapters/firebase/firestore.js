import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import serviceAccount from '../../config/serviceAccountKey.json' assert { type: 'json' };

initializeApp({
  credential: cert(serviceAccount),
  storageBucket: "ksworks-55fe9.appspot.com"
});

const db = getFirestore();


export default db;