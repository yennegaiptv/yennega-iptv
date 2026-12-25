import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const firebaseConfig={apiKey:"AIzaSyCSlDjufo-sQ-EVPP7wGitlN1Frhfswy-g",authDomain:"yennega-iptv.firebaseapp.com",projectId:"yennega-iptv",storageBucket:"yennega-iptv.firebasestorage.app",messagingSenderId:"137956225078",appId:"1:137956225078:web:695bc32c7c3ff546b3e897"};
const app=initializeApp(firebaseConfig); export const auth=getAuth(app); export const db=getFirestore(app);
