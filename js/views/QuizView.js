// ═══════════════════════════════════════════════
// VIEW: QuizView.js
// Renderização das telas do Quiz
// ═══════════════════════════════════════════════

function renderQ() {
  const q     = S.questions[S.idx];
  const total = S.questions.length;
  S.answered  = false;

  document.getElementById('qNum').textContent   = S.idx + 1;
  document.getElementById('qTotal').textContent = total;
  document.getElementById('qScore').textContent = S.score;
  document.getElementById('pfill').style.width  = (S.idx / total * 100) + '%';

  const m = CAT_META[q.cat];
  document.getElementById('catQ').innerHTML =
    '<span class="cat-q ' + m.cq + '">' + m.lbl + '</span>';
  document.getElementById('qtxt').textContent = q.q;

  const order = shuffle([0, 1, 2, 3]);
  const wrap  = document.getElementById('optsWrap');
  wrap.innerHTML = '';
  const LTR = ['A', 'B', 'C', 'D'];

  order.forEach((origIdx, pos) => {
    const btn = document.createElement('button');
    btn.className    = 'opt';
    btn.dataset.orig = origIdx;
    btn.innerHTML    = '<span class="optl">' + LTR[pos] + '</span><span>' + q.opts[origIdx] + '</span>';
    btn.addEventListener('click', function () { pickAnswer(this, origIdx); });
    wrap.appendChild(btn);
  });

  document.getElementById('fb').className = 'fb';
  document.getElementById('nxtArea').style.display = 'none';
  document.getElementById('nxtBtn').textContent =
    S.idx === total - 1 ? 'Ver Resultado →' : 'Próxima →';

  stopTimer();
  const tw = document.getElementById('timerWrap');
  if (CFG.timer) { tw.classList.remove('hidden'); startTimer(); }
  else { tw.classList.add('hidden'); }
}

function buildRing(s, total) {
  const pct    = s / total;
  const r      = 50, cx = 60, cy = 60;
  const circ   = 2 * Math.PI * r;
  const filled = circ * pct;
  const col    = pct >= .8 ? '#22c55e' : pct >= .5 ? '#00d4ff' : '#f59e0b';
  return (
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + r +
    '" fill="none" stroke="#1e2d47" stroke-width="9"/>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + r +
    '" fill="none" stroke="' + col + '" stroke-width="9"' +
    ' stroke-dasharray="' + filled + ' ' + (circ - filled) + '"' +
    ' stroke-dashoffset="' + (circ * .25) + '" stroke-linecap="round"/>' +
    '<text x="' + cx + '" y="' + (cy - 3) +
    '" text-anchor="middle" font-size="24" font-weight="800"' +
    ' fill="#e8edf5" font-family="Segoe UI,sans-serif">' + s + '</text>' +
    '<text x="' + cx + '" y="' + (cy + 14) +
    '" text-anchor="middle" font-size="10" fill="#6b7fa3"' +
    ' font-family="Segoe UI,sans-serif">de ' + total + '</text>'
  );
}

function renderResultScreen(s, total, pct, elapsed, topK, topV, trailLabel) {
  const mins    = Math.floor(elapsed / 60);
  const secs    = elapsed % 60;
  const timeStr = mins > 0 ? mins + 'm ' + secs + 's' : secs + 's';

  document.getElementById('rsvg').innerHTML = buildRing(s, total);
  document.getElementById('rpct').textContent = pct + '% de acertos';

  let tit, msg;
  if      (pct < 50) { tit = 'Continue Explorando!'; msg = 'Você ainda está conhecendo o BICT. Tente novamente!'; }
  else if (pct < 80) { tit = 'Bom Resultado!';        msg = 'Você já entendeu boa parte da proposta do BICT. Continue aprofundando!'; }
  else               { tit = 'Excelente! 🎉';          msg = 'Você conhece muito bem o BICT e suas possibilidades. Parabéns!'; }
  document.getElementById('rtit').textContent = tit;
  document.getElementById('rmsg').textContent = msg;

  let ext = '';
  if (S.maxStreak >= 2)
    ext += '<div class="res-badge rb-streak">🔥 Sequência: ' + S.maxStreak + '</div>';
  ext += '<div class="res-badge rb-time">⏱️ ' + timeStr + '</div>';
  document.getElementById('resExtras').innerHTML = ext;

  const tc = document.getElementById('tcard');
  if (topV === 0) {
    tc.className = 'tcard sw';
    document.getElementById('ttit').textContent = '🔍 Trilha: Exploração Geral';
    if(typeof updateSurveyTrail==='function') updateSurveyTrail('Exploração Geral');
    document.getElementById('tdesc').textContent = 'Explore as quatro trilhas para descobrir qual combina com você!';
  } else {
    const info = TRAIL_META[topK];
    tc.className = 'tcard ' + info.cls;
    document.getElementById('ttit').textContent = '✦ Trilha Sugerida: ' + info.label;
    if(typeof updateSurveyTrail==='function') updateSurveyTrail(info.label);
    document.getElementById('tdesc').textContent = info.desc;
  }

  // Barras de desempenho
  const BC = { sw: '#00d4ff', ee: '#f59e0b', ep: '#22c55e', mk: '#a855f7' };
  const BL = { sw: 'Eng. de Software', ee: 'Eng. Elétrica', ep: 'Eng. de Produção', mk: 'Mercado & Pesquisa' };
  const tots = { sw: 0, ee: 0, ep: 0, mk: 0 };
  S.questions.forEach(q => { const t = CAT_TRAIL[q.cat]; if (t) tots[t]++; });

  const sec = document.getElementById('bsec');
  sec.innerHTML = '';
  for (const [k, lbl] of Object.entries(BL)) {
    const tot = tots[k];
    if (!tot) continue;
    const val = S.trail[k], bp = Math.round(val / tot * 100);
    const row = document.createElement('div');
    row.className = 'brow';
    row.innerHTML =
      '<div class="blbl"><span>' + lbl + '</span><span>' + val + '/' + tot + '</span></div>' +
      '<div class="btrk"><div class="bfil" style="width:' + bp + '%;background:' + BC[k] + '"></div></div>';
    sec.appendChild(row);
  }

  document.getElementById('btnReview').style.display = S.wrongs.length ? '' : 'none';
  return timeStr;
}

function renderReviewScreen() {
  const list = document.getElementById('revList');
  const LTR  = ['A', 'B', 'C', 'D'];

  if (!S.wrongs.length) {
    list.innerHTML = "<div class='no-errs'>🎉 Você não errou nenhuma! Perfeito!</div>";
    document.getElementById('revCount').textContent = '';
    return;
  }
  document.getElementById('revCount').textContent =
    S.wrongs.length + ' erro' + (S.wrongs.length > 1 ? 's' : '');
  list.innerHTML = '';

  S.wrongs.forEach((item, i) => {
    const q    = item.q;
    const card = document.createElement('div');
    card.className = 'rcard';
    const wasTimeout = item.chosenIdx === -1;
    let optsHTML = '';

    if (wasTimeout) {
      optsHTML = '<div class="ropt wrong-a"><span class="rl">⏰</span><span>Tempo esgotado</span></div>' +
                 '<div class="ropt right-a"><span class="rl">✓</span><span>' + q.opts[0] + '</span></div>';
    } else {
      q.opts.forEach((o, oi) => {
        const isCor = oi === 0, isCho = oi === item.chosenIdx;
        if (!isCor && !isCho) return;
        optsHTML +=
          '<div class="ropt ' + (isCor ? 'right-a' : 'wrong-a') + '">' +
          '<span class="rl">' + LTR[oi] + '</span>' +
          '<span>' + o + (isCor ? ' ✓' : '') + (isCho && !isCor ? ' ✗' : '') + '</span></div>';
      });
    }
    card.innerHTML =
      '<div class="rcard-q">' + (i + 1) + '. ' + q.q + '</div>' +
      optsHTML +
      '<div class="rexp">💡 ' + q.exp + '</div>';
    list.appendChild(card);
  });
}

function renderStatsScreen() {
  const st    = loadStats();
  const games = st.games;

  if (!games.length) {
    document.getElementById('sgrid').innerHTML    = '';
    document.getElementById('histList').innerHTML =
      "<div class='st-empty'>Nenhuma partida ainda. Jogue para ver suas estatísticas!</div>";
    return;
  }

  const total = games.length;
  const best  = Math.max(...games.map(g => g.pct));
  const avg   = Math.round(games.reduce((s, g) => s + g.pct, 0) / total);

  document.getElementById('sgrid').innerHTML =
    '<div class="sbox"><div class="snum" style="color:var(--acc)">'  + total + '</div><div class="slbl">Partidas</div></div>' +
    '<div class="sbox"><div class="snum" style="color:var(--green)">'+ best  + '%</div><div class="slbl">Melhor</div></div>' +
    '<div class="sbox"><div class="snum" style="color:var(--mk)">'   + avg   + '%</div><div class="slbl">Média</div></div>';

  const catMap = { all: 'Todas', geral: 'Geral', sw: 'Software', ee: 'Elétrica', ep: 'Produção', mk: 'Mercado' };
  const hist   = document.getElementById('histList');
  hist.innerHTML = '';

  games.slice(0, 15).forEach(g => {
    const med = g.pct >= 80 ? '🥇' : g.pct >= 50 ? '🥈' : '🥉';
    const col = g.pct >= 80 ? 'var(--green)' : g.pct >= 50 ? 'var(--acc)' : 'var(--amber)';
    const it  = document.createElement('div');
    it.className = 'hitem';
    it.innerHTML =
      '<span class="hmed">' + med + '</span>' +
      '<span class="hsc" style="color:' + col + '">' + g.score + '/' + g.total + '</span>' +
      '<span class="hdet">' + g.pct + '% · ' + (catMap[g.cat] || g.cat) + ' · ⏱ ' + g.time + '</span>' +
      '<span class="hdate">' + g.date + '</span>';
    hist.appendChild(it);
  });
}

function renderBancoScreen() {
  const q   = (document.getElementById('sbInput').value || '').toLowerCase();
  const LTR = ['A', 'B', 'C', 'D'];

  const list = DB.filter(item =>
    (bFilter === 'all' || item.cat === bFilter) &&
    (!q || item.q.toLowerCase().includes(q) || item.opts.some(o => o.toLowerCase().includes(q)))
  );

  document.getElementById('bancoTot').textContent = list.length + ' de ' + DB.length + ' perguntas';
  const c = document.getElementById('qcards');

  if (!list.length) {
    c.innerHTML = "<div class='noq'>Nenhuma pergunta encontrada.</div>";
    return;
  }
  c.innerHTML = '';

  list.forEach(item => {
    const gIdx = DB.indexOf(item) + 1;
    const m    = CAT_META[item.cat];
    const card = document.createElement('div');
    card.className = 'qcard';
    const optsH = item.opts.map((o, i) =>
      '<div class="qcopt ' + (i === 0 ? 'certo' : '') + '">' +
      '<span class="qcl">' + LTR[i] + '</span><span>' + o + (i === 0 ? ' ✓' : '') + '</span></div>'
    ).join('');
    card.innerHTML =
      '<div class="qctop">' +
      '<span class="qnum">#' + gIdx + '</span>' +
      '<span class="qctxt">' + item.q + '</span>' +
      '<span class="cbadge ' + m.bc + '">' + m.lbl + '</span>' +
      '</div><div class="qcopts">' + optsH + '</div>' +
      '<div class="qcexp">💡 ' + item.exp + '</div>';
    c.appendChild(card);
  });
}

function updateStreakUI() {
  const sb = document.getElementById('streakBadge');
  if (S.streak >= 2) {
    sb.classList.remove('hidden');
    document.getElementById('streakNum').textContent = S.streak;
  } else {
    sb.classList.add('hidden');
  }
}
