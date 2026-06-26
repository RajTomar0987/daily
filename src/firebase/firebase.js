import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBfelIe2nKiujWpp2AfJj7rHbj6b67D1y0",
  authDomain: "dailyvine-156b5.firebaseapp.com",
  projectId: "dailyvine-156b5",
  storageBucket: "dailyvine-156b5.firebasestorage.app",
  messagingSenderId: "202103161650",
  appId: "1:202103161650:web:1f294c2bc3ebecbdf1cd2b"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export default app;