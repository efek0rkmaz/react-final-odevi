// Google'dan kopyaladığın kısım:
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore"; // <-- BU SATIRI EKLE

const firebaseConfig = {
  apiKey: "AIzaSyDvBOCIEuXB5Lx-0TXJavBLt3k2F2X0vJk",
  authDomain: "erp-web25.firebaseapp.com",
  projectId: "erp-web25",
  storageBucket: "erp-web25.firebasestorage.app",
  messagingSenderId: "999621365998",
  appId: "1:999621365998:web:4498ee37aab0778cc6e3ff",
  measurementId: "G-WZJZ9J5HJG"
};

const app = initializeApp(firebaseConfig);

// EN ALTA BUNU EKLEMEYİ UNUTMA:
export const db = getFirestore(app);