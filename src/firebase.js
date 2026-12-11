import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyCeh_VNDHcBMcW7p5upz7urHXOvrDIDuzM",
  authDomain: "vsit-attendance.firebaseapp.com",
  projectId: "vsit-attendance",
  storageBucket: "vsit-attendance.firebasestorage.app",
  messagingSenderId: "529940231738",
  appId: "1:529940231738:web:475ae68db34a8529a2e703"
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
