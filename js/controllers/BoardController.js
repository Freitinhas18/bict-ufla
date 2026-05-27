// ═══════════════════════════════════════════════
// CONTROLLER: BoardController.js
// Lógica do jogo Trilha do BICT (tabuleiro)
// ═══════════════════════════════════════════════

// ── Board geometry helpers ────────────────────────
function boardMax()   { return BS.boardMode || 13; }

function houseZone(h, max) {
  if (max === 7) {
    if (h === 0) return 'hz0';
    if (h <= 2)  return 'hz2';
    if (h <= 4)  return 'hz4';
    if (h <= 6)  return 'hz5';
    return 'hzFINAL';
  }
  if (h === 0)  return 'hz0';
  if (h <= 2)   return 'hz1';
  if (h <= 4)   return 'hz2';
  if (h <= 6)   return 'hz3';
  if (h <= 10)  return 'hz4';
  if (h <= 12)  return 'hz5';
  return 'hzFINAL';
}

function houseLbl(h, max) {
  if (max === 7) {
    if (h === 0) return 'Início';
    if (h <= 2)  return 'BICT';
    if (h <= 4)  return 'Áreas';
    if (h <= 6)  return 'Trilha';
    return 'FINAL 🏆';
  }
  if (h === 0)  return 'Início';
  if (h <= 2)   return 'UFLA';
  if (h <= 4)   return 'BICT';
  if (h <= 6)   return 'Univ.';
  if (h <= 10)  return 'Áreas';
  if (h <= 12)  return 'Trilha';
  return 'FINAL 🏆';
}

function boardLayout(max) {
  if (max === 7) return { rows: [[0,1,2,3,4,5,6,7]], cols: 8, arrow: null };
  return { rows: [[13,12,11,10,9,8,7],[0,1,2,3,4,5,6]], cols: 7,
           arrow: '↓ ← ← ← ← ← ←     → → → → → → ↑' };
}

// ── Setup ─────────────────────────────────────────
function setBoardMode(mode, btn) {
  BS.boardMode = mode;
  document.querySelectorAll('.mode-card').forEach(b => b.classList.remove('mode-on'));
  btn.classList.add('mode-on');
  document.getElementById('modeInfoText').textContent = mode + ' casas';
}
function changePlayerCount(d) {
  const n = Math.min(5, Math.max(3, BS.numPlayers + d));
  BS.numPlayers = n;
  document.getElementById('pcNum').textContent = n;
  renderSetupGrid();
}
function startBoardGame() {
  BS.players = [];
  for (let i = 0; i < BS.numPlayers; i++) {
    const el = document.getElementById('pname' + i);
    BS.players.push({
      name:     (el && el.value.trim()) || 'Jogador ' + (i + 1),
      color:    PLAYER_COLORS[i],
      pos:      0,
      finished: false
    });
  }
  BS.currentPlayer = 0;
  BS.qIdx          = 0;
  BS.answered      = false;
  BS.winner        = null;
  const gameTitle  = document.querySelector('#s-game h2');
  if (gameTitle) gameTitle.textContent = '🎲 Trilha do BICT — ' + boardMax() + ' casas';
  showPage('s-game');
  renderBoard();
  renderScorePanel();
  renderBoardQ();
}
function renderTurnInfo() {
  const p = BS.players[BS.currentPlayer];
  const q = BQ[BS.qIdx % BQ.length];
  const el = document.getElementById('turnInfo');
  if (!el) return;
  el.innerHTML =
    '<div class="turn-token" style="background:' + p.color.hex + ';box-shadow:0 0 10px ' + p.color.hex + '">' + p.name[0] + '</div>' +
    '<div class="turn-meta"><div class="turn-name">' + p.name + '</div>' +
    '<div class="turn-pos">Casa ' + p.pos + ' · ' + q.zone + '</div></div>' +
    '<span class="diff-badge diff-' + q.diff + '">' + (q.diff === 'F' ? 'Fácil (+1)' : 'Média (+2)') + '</span>';
}

// ── Gameplay ───────────────────────────────────────
function playerPickLetter(playerIdx, chosenPos) {
  if (BS.roundRevealed) return;
  const q       = BQ[BS.qIdx % BQ.length];
  const origIdx = BS.currentLetterMap[chosenPos];
  const correct = (origIdx === 0);
  const LTR     = ['A','B','C','D'];

  BS.roundAnswers[playerIdx] = { chosenPos, origIdx, correct };

  const btnsEl = document.getElementById('apl-btns-' + playerIdx);
  btnsEl.querySelectorAll('.apl-btn').forEach((b, pos) => {
    b.classList.remove('sel-A','sel-B','sel-C','sel-D');
    if (pos === chosenPos) b.classList.add('sel-' + LTR[chosenPos]);
    else b.style.opacity = '.35';
  });

  const row = document.getElementById('apl-' + playerIdx);
  if (row) row.classList.add('has-answer');

  const totalAnswers = Object.keys(BS.roundAnswers).length;
  const totalActive  = BS.players.filter(p => !p.finished).length;
  const btn = document.getElementById('correctBtn');
  btn.textContent = '✓ Corrigir (' + totalAnswers + '/' + totalActive + ' responderam)';
  if (totalAnswers >= totalActive) btn.disabled = false;
}

function showRoundResult() {
  if (BS.roundRevealed) return;
  BS.roundRevealed = true;

  const q          = BQ[BS.qIdx % BQ.length];
  const LTR        = ['A','B','C','D'];
  const correctPos = BS.currentLetterMap.indexOf(0);

  document.querySelectorAll('.bq-option').forEach((el, pos) => {
    if (pos === correctPos) el.classList.add('is-correct');
  });

  BS.players.forEach((p, idx) => {
    if (p.finished) return;
    const ans = BS.roundAnswers[idx];
    for (let pos = 0; pos < 4; pos++) {
      const btn = document.getElementById('apl-' + idx + '-' + pos);
      if (!btn) continue;
      if (!ans) { btn.classList.add('locked-out'); continue; }
      if (pos === ans.chosenPos) {
        btn.classList.remove('sel-A','sel-B','sel-C','sel-D');
        btn.style.opacity = '1';
        btn.classList.add(ans.correct ? 'revealed-ok' : 'revealed-fail');
        btn.textContent = LTR[pos] + (ans.correct ? ' ✓' : ' ✗');
      } else {
        btn.classList.add('locked-out');
      }
    }
    if (ans && ans.correct) {
      const advance = q.diff === 'F' ? 1 : 2;
      p.pos = Math.min(boardMax(), p.pos + advance);
      if (p.pos === boardMax() && !p.finished) {
        p.finished  = true;
        BS.winner   = BS.winner || p;
      }
    }
  });

  BS.qIdx++;
  renderBoard();
  renderScorePanel();

  document.getElementById('rrCorrectAnswer').textContent = LTR[correctPos] + ') ' + q.opts[0];
  const rrRows = document.getElementById('rrRows');
  rrRows.innerHTML = '';
  BS.players.forEach((p, idx) => {
    const ans = BS.roundAnswers[idx];
    if (!ans) return;
    const advance = ans.correct ? (q.diff === 'F' ? 1 : 2) : 0;
    const row = document.createElement('div');
    row.className = 'rr-player-row';
    row.innerHTML =
      '<span style="width:22px;height:22px;min-width:22px;border-radius:50%;background:' + p.color.hex +
      ';display:inline-flex;align-items:center;justify-content:center;font-size:.68rem;font-weight:800">' + p.name[0] + '</span>' +
      '<span style="flex:1;font-weight:600">' + p.name + '</span>' +
      '<span style="font-weight:800;margin-right:.3rem">' + LTR[ans.chosenPos] + '</span>' +
      '<span>' + (ans.correct
        ? '<span style="color:var(--green)">✅ +' + advance + ' casa' + (advance > 1 ? 's' : '') + '</span>'
        : '<span style="color:var(--red)">❌ fica</span>') + '</span>';
    rrRows.appendChild(row);
  });

  document.getElementById('correctBtn').style.display  = 'none';
  document.getElementById('roundResult').style.display  = 'block';
  document.getElementById('bNxtArea').style.display     = 'block';
  document.getElementById('bNxtBtn').textContent = BS.winner ? 'Ver Resultado 🏆' : 'Próxima Rodada →';
}

function boardNextRound() {
  if (BS.winner) { showBoardWin(); return; }
  document.getElementById('roundResult').style.display = 'none';
  document.getElementById('correctBtn').style.display  = 'block';
  document.getElementById('correctBtn').disabled       = true;
  document.getElementById('correctBtn').textContent    = '✓ Corrigir';
  renderBoard();
  renderScorePanel();
  renderBoardQ();
}

function showBoardWin() { renderWinScreen(); }

function openBoardModal() {
  document.getElementById('modalBg').querySelector('h3').textContent = 'Sair do Jogo?';
  document.getElementById('modalBg').querySelector('p').textContent  = 'Seu progresso será perdido.';
  document.getElementById('modalBg').querySelector('.modal-btns').innerHTML =
    '<button class="btn btn-s" onclick="closeModal()">Continuar</button>' +
    '<button class="btn btn-r" onclick="closeModal();goHome()">Sair</button>';
  document.getElementById('modalBg').classList.add('open');
}

function showBoardRules() {
  const mb = document.getElementById('modalBg');
  mb.querySelector('h3').textContent = '📋 Regras — Trilha do BICT';
  mb.querySelector('p').textContent  = '';
  const existRc = mb.querySelector('.rules-content');
  if (existRc) existRc.remove();
  const rc = document.createElement('div');
  rc.className = 'rules-content';
  rc.innerHTML =
    '<h3>🎯 Objetivo</h3><p>Chegar primeiro à <strong>casa ' + boardMax() + '</strong>.</p>' +
    '<h3>👥 Jogadores</h3><p>3 a 5 jogadores.</p>' +
    '<h3>❓ Perguntas</h3><ul>' +
    '<li><strong style="color:#22c55e">Fácil</strong> → +1 casa</li>' +
    '<li><strong style="color:#f59e0b">Média</strong> → +2 casas</li>' +
    '<li>Sequência: 3F → 1M → ...</li></ul>' +
    '<h3>✅ Regra</h3><p>Todos respondem ao mesmo tempo; clicar em Corrigir revela os resultados.</p>';
  mb.querySelector('.modal').insertBefore(rc, mb.querySelector('.modal-btns'));
  mb.querySelector('.modal-btns').innerHTML =
    '<button class="btn btn-p" onclick="closeModal();const rc=document.querySelector('.rules-content');if(rc)rc.remove()">Fechar</button>';
  mb.classList.add('open');
}
