// ═══════════════════════════════════════════════
// Firebase Init
// Inicializa o Firestore e expõe window.saveToFirestore
// para uso nos controllers (scripts não-módulo)
// ═══════════════════════════════════════════════

import { initializeApp }             from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";
import { getFirestore, collection,
         addDoc, serverTimestamp }   from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey:            "AIzaSyCw2dMjPXovERPVWAGq0PikJYgCneF729c",
  authDomain:        "bict-ufla.firebaseapp.com",
  projectId:         "bict-ufla",
  storageBucket:     "bict-ufla.firebasestorage.app",
  messagingSenderId: "121110434271",
  appId:             "1:121110434271:web:39f39601ffe9b4f289346a"
};

const app = initializeApp(firebaseConfig);
const db  = getFirestore(app);

/**
 * Salva uma resposta na coleção "respostas" do Firestore.
 * Chamado por saveSurveyWithQuiz() no SurveyController.
 * Retorna true em sucesso, false em falha (sem quebrar o app).
 */
window.saveToFirestore = async function(data) {
  try {
    await addDoc(collection(db, 'respostas'), {
      ...data,
      _savedAt: serverTimestamp()   // timestamp do servidor (fuso correto)
    });
    return true;
  } catch (err) {
    console.warn('[Firebase] Falha ao salvar resposta:', err.message);
    return false;
  }
};

console.log('[Firebase] Firestore conectado ✓');
