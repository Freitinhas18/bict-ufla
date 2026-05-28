// ═══════════════════════════════════════════════
// Firebase Init
// Inicializa o Firestore e expõe funções globais
// para uso nos controllers (scripts não-módulo)
// ═══════════════════════════════════════════════

import { initializeApp }                        from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";
import { getFirestore, collection, addDoc,
         getDocs, orderBy, query,
         serverTimestamp }                      from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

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
 */
window.saveToFirestore = async function(data) {
  try {
    await addDoc(collection(db, 'respostas'), {
      ...data,
      _savedAt: serverTimestamp()
    });
    return true;
  } catch (err) {
    console.warn('[Firebase] Falha ao salvar resposta:', err.message);
    return false;
  }
};

/**
 * Busca todas as respostas do Firestore ordenadas por data de envio.
 * Retorna um array de objetos ou [] em caso de falha.
 */
window.getAllFromFirestore = async function() {
  try {
    const q       = query(collection(db, 'respostas'), orderBy('_savedAt', 'asc'));
    const snap    = await getDocs(q);
    return snap.docs.map(doc => {
      const d = doc.data();
      // remove campo interno antes de exportar
      delete d._savedAt;
      return d;
    });
  } catch (err) {
    console.warn('[Firebase] Falha ao buscar respostas:', err.message);
    return [];
  }
};

console.log('[Firebase] Firestore conectado ✓');
