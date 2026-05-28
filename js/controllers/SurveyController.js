// ═══════════════════════════════════════════════
// CONTROLLER: SurveyController.js
// Lógica da Enquete + exportação CSV
// ═══════════════════════════════════════════════

function openSurvey() {
  surveyAnswers  = { genero:'', idade:'', situacao:'', ufla:'', bict:'', interesse:'' };
  currentSurveyQ = 0;
  document.querySelectorAll('.sq-chip').forEach(c => c.classList.remove('selected'));
  document.querySelectorAll('.sq-opt').forEach(o => o.classList.remove('selected'));
  [0,1,2,3,4].forEach(i => {
    const btn = document.getElementById('sn-' + i);
    if (btn) { btn.disabled = true; btn.style.opacity = '.45'; }
  });
  document.querySelectorAll('.sq-block').forEach(b => b.classList.remove('visible'));
  document.getElementById('sq-0').classList.add('visible');
  updateSurveyProgress(0);
  showPage('s-survey');
}

function updateSurveyProgress(step) {
  [0,1,2,3,4].forEach(i => {
    const el = document.getElementById('sp' + i);
    if (!el) return;
    el.className = 's-step' + (i < step ? ' done' : i === step ? ' active' : '');
  });
}

function selectChip(field, value, el) {
  surveyAnswers[field] = value;
  el.closest('.sq-chips').querySelectorAll('.sq-chip').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  const stepMap = { genero: 0, idade: 1 };
  const btn = document.getElementById('sn-' + stepMap[field]);
  if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
}

function selectOpt(field, value, el) {
  surveyAnswers[field] = value;
  el.closest('.sq-opts').querySelectorAll('.sq-opt').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  const stepMap = { situacao: 2, ufla: 3, bict: 4, interesse: 4 };
  const btn = document.getElementById('sn-' + stepMap[field]);
  if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
}

function surveyNext(fromStep) {
  document.getElementById('sq-' + fromStep).classList.remove('visible');
  document.getElementById('sq-' + (fromStep + 1)).classList.add('visible');
  currentSurveyQ = fromStep + 1;
  updateSurveyProgress(fromStep + 1);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function surveyBack(fromStep) {
  document.getElementById('sq-' + fromStep).classList.remove('visible');
  document.getElementById('sq-' + (fromStep - 1)).classList.add('visible');
  currentSurveyQ = fromStep - 1;
  updateSurveyProgress(fromStep - 1);
}

function surveyFinish() { saveSurveyResponse(surveyAnswers); startQuiz(); }
function surveySkip()   {
  saveSurveyResponse({ genero:'(pulou)',idade:'(pulou)',situacao:'(pulou)',
    ufla:'(pulou)',bict:'(pulou)',interesse:'(pulou)' });
  startQuiz();
}

function saveSurveyResponse(ans) { window._pendingSurvey = { ...ans }; }

function updateSurveyTrail(trailLabel) {
  try {
    const st  = loadSurveyData();
    const idx = window._lastSurveyIdx;
    if (idx != null && st[idx]) {
      st[idx].trilha_sugerida = trailLabel;
      localStorage.setItem(SURVEY_KEY, JSON.stringify(st));
    }
  } catch (e) {}
}

function saveSurveyWithQuiz(score, total, pct, cat, time) {
  const survey = window._pendingSurvey ||
    { genero:'', idade:'', situacao:'', ufla:'', bict:'', interesse:'' };
  const st  = loadSurveyData();
  const now = new Date();
  const entry = {
    data:            now.toLocaleDateString('pt-BR'),
    hora:            now.toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' }),
    genero:          survey.genero,
    idade:           survey.idade,
    situacao:        survey.situacao,
    conhecia_ufla:   survey.ufla,
    conhecia_bict:   survey.bict,
    interesse_bict:  survey.interesse,
    acertos:         score + '/' + total,
    porcento:        pct + '%',
    trilha_sugerida: '',
    categoria:       cat,
    tempo:           time
  };

  // ── localStorage (offline / backup local) ────
  st.push(entry);
  try { localStorage.setItem(SURVEY_KEY, JSON.stringify(st)); } catch (e) {}
  window._lastSurveyIdx = st.length - 1;

  // ── Firestore (nuvem) ─────────────────────────
  // saveToFirestore é exposta por js/firebase-init.js (módulo ES)
  if (typeof window.saveToFirestore === 'function') {
    window.saveToFirestore(entry);
    // guarda referência para atualizar o campo interesse depois (finishPostQuiz)
    window._firestoreLastEntry = entry;
  }

  updateExportCount();
}

function loadSurveyData() {
  try { return JSON.parse(localStorage.getItem(SURVEY_KEY)) || []; } catch (e) { return []; }
}

function updateExportCount() {
  const n  = loadSurveyData().length;
  const el = document.getElementById('exportCountLabel');
  if (el) el.textContent = n + ' resposta' + (n === 1 ? '' : 's');
}

function _gerarCSV(data) {
  const headers = ['Data','Hora','Gênero','Idade','Situação','Conhecia a UFLA?',
                   'Conhecia o BICT?','Interesse no BICT','Acertos','%',
                   'Trilha Sugerida','Categoria Quiz','Tempo'];
  const keys    = ['data','hora','genero','idade','situacao','conhecia_ufla',
                   'conhecia_bict','interesse_bict','acertos','porcento',
                   'trilha_sugerida','categoria','tempo'];
  const esc  = v => '"' + String(v || '').replace(/"/g, '""') + '"';
  const rows = [headers.map(esc).join(',')];
  data.forEach(r => rows.push(keys.map(k => esc(r[k] || '')).join(',')));
  const csv  = '\uFEFF' + rows.join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'bict_respostas_' +
    new Date().toLocaleDateString('pt-BR').replace(/\//g, '-') + '.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function exportCSV() {
  const btn = document.querySelector('[onclick="exportCSV()"]');

  // tenta buscar do Firestore primeiro
  if (typeof window.getAllFromFirestore === 'function') {
    if (btn) { btn.textContent = '⏳ Buscando...'; btn.disabled = true; }
    const data = await window.getAllFromFirestore();
    if (btn) { btn.textContent = '📥 Exportar CSV'; btn.disabled = false; }

    // filtra só respostas completas (ignora docs de interesse_pos_quiz)
    const respostas = data.filter(r => r.data && r.acertos);
    if (respostas.length) {
      _gerarCSV(respostas);
      return;
    }
    // se vier vazio do Firestore, cai no fallback abaixo
  }

  // fallback: localStorage
  const local = loadSurveyData();
  if (!local.length) { alert('Nenhuma resposta coletada ainda.'); return; }
  _gerarCSV(local);
}

function selectPostOpt(value, el) {
  surveyAnswers.interesse = value;
  document.querySelectorAll('#opts-interesse .sq-opt').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  const btn = document.getElementById('postQuizConfirm');
  if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
}

function finishPostQuiz() {
  const interesse = surveyAnswers.interesse || '(não respondeu)';

  // ── localStorage ──────────────────────────────
  try {
    const st  = loadSurveyData();
    const idx = window._lastSurveyIdx;
    if (idx != null && st[idx]) {
      st[idx].interesse_bict = interesse;
      localStorage.setItem(SURVEY_KEY, JSON.stringify(st));
    }
  } catch (e) {}

  // ── Firestore: salva a resposta pós-quiz como novo doc ──
  // (não é possível editar o doc anterior sem o ID — salvamos o interesse separado)
  if (typeof window.saveToFirestore === 'function' && window._firestoreLastEntry) {
    window.saveToFirestore({
      tipo:           'interesse_pos_quiz',
      interesse_bict: interesse,
      ref_data:       window._firestoreLastEntry.data,
      ref_hora:       window._firestoreLastEntry.hora
    });
  }

  showPage('s-result');
}
