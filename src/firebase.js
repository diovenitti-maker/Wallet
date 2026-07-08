import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';

// Progetto Firebase dedicato SOLO a questa app (non condiviso con altre app)
const firebaseConfig = {
  apiKey: "AIzaSyDYbuKywAIpmCGAHIqBjPUm2324ghJ41Bc",
  authDomain: "wallet-a85be.firebaseapp.com",
  projectId: "wallet-a85be",
  storageBucket: "wallet-a85be.firebasestorage.app",
  messagingSenderId: "785007486234",
  appId: "1:785007486234:web:13eea4f4d9b1eea82db8a3"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

const DOC_REF = doc(db, 'dossier_famiglia', 'stato');

export async function loadState() {
  const snap = await getDoc(DOC_REF);
  return snap.exists() ? snap.data() : null;
}

export async function saveState(state) {
  await setDoc(DOC_REF, state);
}
