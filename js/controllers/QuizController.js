// ═══════════════════════════════════════════════
// CONTROLLER: QuizController.js
// Lógica do Quiz BICT
// ═══════════════════════════════════════════════

// ── Config ──────────────────────────────────────
function setCfgNum(n, btn) {
  CFG.numQ = n;
  document.querySelectorAll('#pillsNum .pill').forEach(p => p.classList.remove('on'));
  btn.classList.add('on');
  updateCfgInfo();
}
function setCfgCat(cat, btn) {
  CFG.cat = cat;
  const m = { all:'on', geral:'on-gen', sw:'on-sw', ee:'on-ee', ep:'on-ep', mk:'on-mk' };
  document.querySelectorAll('#pillsCat .pill')
    .forEach(p => p.classList.remove('on','on-gen','on-sw','on-ee','on-ep','on-mk'));
  btn.classList.add(m[cat] || 'on');
  updateCfgInfo();
}
function updateCfgInfo() {
  CFG.timer = document.getElementById('timerToggle').checked;
  const avail = DB.filter(q => CFG.cat === 'all' || q.cat === CFG.cat).length;
  const ok    = avail >= CFG.numQ;
  document.getElementById('cfgAvail').textContent = avail;
  const infoEl = document.getElementById('cfgAvail').closest('.cfg-info-txt');
  if (infoEl) infoEl.style.color = ok ? '' : 'var(--red)';
  const startBtn = document.getElementById('startBtn');
  if (startBtn) { startBtn.disabled = !ok; startBtn.style.opacity = ok ? '1' : '.45'; }
}

// ── Timer ────────────────────────────────────────
function startTimer() {
  S.secLeft = 30;
  updateTimerUI();
  S.timerInterval = setInterval(() => {
    S.secLeft--;
    updateTimerUI();
    if (S.secLeft <= 0) { clearInterval(S.timerInterval); timeUp(); }
  }, 1000);
}
function stopTimer() {
  if (S.timerInterval) { clearInterval(S.timerInterval); S.timerInterval = null; }
}
function updateTimerUI() {
  const el   = document.getElementById('tnum');
  const fill = document.getElementById('tbarFill');
  el.textContent = S.secLeft;
  fill.style.width = (S.secLeft / 30 * 100) + '%';
  const d = S.secLeft <= 8, w = S.secLeft <= 15;
  fill.className = 'tbar-fill' + (d ? ' danger' : w ? ' warn' : '');
  el.className   = 'tnum'      + (d ? ' danger' : '');
}
function timeUp() {
  if (S.answered) return;
  S.answered = true;
  const q = S.questions[S.idx];
  document.querySelectorAll('.opt').forEach(o => {
    o.classList.add('locked');
    if (parseInt(o.dataset.orig) === 0) o.classList.add('show-c');
  });
  S.streak = 0;
  updateStreakUI();
  S.wrongs.push({ q, chosenIdx: -1 });
  document.getElementById('fbi').textContent = '⏰';
  document.getElementById('fbt').textContent = 'Tempo esgotado! ' + q.exp;
  document.getElementById('fb').className    = 'fb vis fail';
  document.getElementById('nxtArea').style.display = 'block';
  document.getElementById('nxtBtn').textContent =
    S.idx === S.questions.length - 1 ? 'Ver Resultado →' : 'Próxima →';
}

// ── Quiz flow ────────────────────────────────────
function startQuiz() {
  stopTimer();
  closeSettings();
  CFG.timer = document.getElementById('timerToggle').checked;
  const pool = DB.filter(q => CFG.cat === 'all' || q.cat === CFG.cat);
  if (pool.length < CFG.numQ) { openSettings(); return; }
  S.questions = shuffle(pool).slice(0, CFG.numQ);
  S.idx       = 0;
  S.score     = 0;
  S.answered  = false;
  S.trail     = { sw: 0, ee: 0, ep: 0, mk: 0 };
  S.streak    = 0;
  S.maxStreak = 0;
  S.wrongs    = [];
  S.startTime = Date.now();
  showPage('s-quiz');
  renderQ();
}

function pickAnswer(btn, origIdx) {
  if (S.answered) return;
  S.answered = true;
  stopTimer();
  const q  = S.questions[S.idx];
  const ok = (origIdx === 0);
  document.querySelectorAll('.opt').forEach(o => {
    o.classList.add('locked');
    if (parseInt(o.dataset.orig) === 0 && o !== btn) o.classList.add('show-c');
  });
  if (ok) {
    btn.classList.add('correct');
    S.score++;
    S.streak++;
    if (S.streak > S.maxStreak) S.maxStreak = S.streak;
    document.getElementById('qScore').textContent = S.score;
    const sp = document.getElementById('scorePill');
    if (sp) { sp.classList.add('pop'); setTimeout(() => sp.classList.remove('pop'), 350); }
    const t = CAT_TRAIL[q.cat];
    if (t) S.trail[t]++;
  } else {
    btn.classList.add('wrong');
    btn.classList.add('shake');
    setTimeout(() => btn.classList.remove('shake'), 400);
    S.streak = 0;
    S.wrongs.push({ q, chosenIdx: origIdx });
  }
  updateStreakUI();
  document.getElementById('fbi').textContent = ok ? '✓' : '✕';
  document.getElementById('fbt').textContent = (ok ? '✔ Correto! ' : '✘ Incorreto. ') + q.exp;
  document.getElementById('fb').className    = 'fb vis ' + (ok ? 'ok' : 'fail');
  document.getElementById('nxtArea').style.display = 'block';
}

function nextQ() {
  S.idx++;
  if (S.idx < S.questions.length) renderQ();
  else showResult();
}

function showResult() {
  const s       = S.score;
  const total   = S.questions.length;
  const pct     = Math.round(s / total * 100);
  const elapsed = Math.round((Date.now() - S.startTime) / 1000);

  // Salva dados
  const timeStr = renderResultScreen(s, total, pct, elapsed, ...getTopTrail());
  saveStats(s, total, pct, CFG.cat, timeStr);

  // Reset pós-quiz
  document.querySelectorAll('#opts-interesse .sq-opt').forEach(o => o.classList.remove('selected'));
  surveyAnswers.interesse = '';
  const cb = document.getElementById('postQuizConfirm');
  if (cb) { cb.disabled = true; cb.style.opacity = '.45'; }
  showPage('s-postquiz');
}

function getTopTrail() {
  let topK = 'sw', topV = -1;
  for (const [k, v] of Object.entries(S.trail)) if (v > topV) { topV = v; topK = k; }
  const trailLabel = topV === 0 ? 'Exploração Geral' : TRAIL_META[topK].label;
  return [topK, topV, trailLabel];
}

function goToResult() { showPage('s-result'); }

// ── Stats ────────────────────────────────────────
function loadStats() {
  try { return JSON.parse(localStorage.getItem(STATS_KEY)) || { games: [] }; }
  catch (e) { return { games: [] }; }
}
function saveStats(score, total, pct, cat, time) {
  // Save quiz stats
  const st = loadStats();
  st.games.unshift({ score, total, pct, cat, time, date: new Date().toLocaleDateString('pt-BR') });
  if (st.games.length > 50) st.games = st.games.slice(0, 50);
  try { localStorage.setItem(STATS_KEY, JSON.stringify(st)); } catch (e) {}
  // Save survey data linked to this quiz session
  saveSurveyWithQuiz(score, total, pct, cat, time);
}
function resetStats() {
  if (!confirm('Resetar todas as estatísticas?')) return;
  try { localStorage.removeItem(STATS_KEY); } catch (e) {}
  renderStatsScreen();
}
function renderStats() { renderStatsScreen(); }

// ── Banco ─────────────────────────────────────────
let bFilter = 'all';
function setFilter(cat, btn) {
  bFilter = cat;
  document.querySelectorAll('.ftab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderBanco();
}
function renderBanco() { renderBancoScreen(); }
