// ═══════════════════════════════════════════════
// VIEW: BoardView.js
// Renderização do tabuleiro e jogo Trilha do BICT
// ═══════════════════════════════════════════════

function renderSetupGrid() {
  const grid = document.getElementById('setupGrid');
  grid.innerHTML = '';
  for (let i = 0; i < BS.numPlayers; i++) {
    const col  = PLAYER_COLORS[i];
    const slot = document.createElement('div');
    slot.className = 'player-slot';
    slot.innerHTML =
      '<div class="slot-label">' +
      '<span class="slot-dot" style="background:' + col.hex + ';box-shadow:0 0 6px ' + col.hex + '"></span>' +
      'Jogador ' + (i + 1) + '</div>' +
      '<input class="slot-input" id="pname' + i + '" placeholder="Nome..." value="' +
      (BS.players[i] ? BS.players[i].name : '') + '">';
    grid.appendChild(slot);
  }
}

function renderBoard() {
  const grid   = document.getElementById('boardGrid');
  const max    = boardMax();
  const layout = boardLayout(max);
  grid.style.gridTemplateColumns = 'repeat(' + layout.cols + ',1fr)';
  grid.innerHTML = '';

  const makeTok = (h) => BS.players
    .filter(p => p.pos === h)
    .map(p => '<span class="ptoken" style="background:' + p.color.hex + '">' + p.name[0] + '</span>')
    .join('');

  const cur = BS.players[BS.currentPlayer];

  layout.rows.forEach((row, ri) => {
    row.forEach(h => {
      const div = document.createElement('div');
      div.className = 'house ' + houseZone(h, max) +
        (cur.pos === h && !cur.finished ? ' current-turn' : '');
      div.innerHTML =
        '<span class="house-num">' + h + '</span>' +
        '<small style="font-size:.47rem;opacity:.75;line-height:1;text-align:center">' + houseLbl(h, max) + '</small>' +
        '<div class="house-tokens">' + makeTok(h) + '</div>';
      grid.appendChild(div);
    });
    if (layout.arrow && ri < layout.rows.length - 1) {
      const arr = document.createElement('div');
      arr.style.cssText = 'grid-column:1/-1;text-align:center;font-size:.6rem;color:var(--mut);padding:.06rem 0;font-weight:700';
      arr.textContent = layout.arrow;
      grid.appendChild(arr);
    }
  });
}

function renderScorePanel() {
  const rows = document.getElementById('scorePanelRows');
  rows.innerHTML = '';
  [...BS.players].sort((a, b) => b.pos - a.pos).forEach(p => {
    const row = document.createElement('div');
    row.className = 'sp-row';
    row.innerHTML =
      '<span class="sp-dot" style="background:' + p.color.hex + ';box-shadow:0 0 5px ' + p.color.hex + '"></span>' +
      '<span class="sp-name">' + p.name + '</span>' +
      '<span class="sp-pos">Casa ' + p.pos + (p.finished ? ' 🏆' : '') + '</span>';
    rows.appendChild(row);
  });
}

function renderBoardQ() {
  const q       = BQ[BS.qIdx % BQ.length];
  const shuffled = shuffle([0, 1, 2, 3]);
  BS.currentLetterMap = shuffled;
  BS.roundAnswers  = {};
  BS.roundRevealed = false;

  const LTR = ['A', 'B', 'C', 'D'];

  document.getElementById('bqZone').innerHTML =
    '🌍 ' + q.zone +
    '<span class="bq-diff-tag diff-' + q.diff + '">' +
    (q.diff === 'F' ? 'Fácil (+1)' : 'Média (+2)') + '</span>';
  document.getElementById('bqText').textContent = q.q;

  const optsEl = document.getElementById('bqOptions');
  optsEl.innerHTML = '';
  shuffled.forEach((origIdx, pos) => {
    const row = document.createElement('div');
    row.className = 'bq-option';
    row.id = 'bq-opt-' + pos;
    row.innerHTML =
      '<span class="bq-opt-ltr">' + LTR[pos] + '</span><span>' + q.opts[origIdx] + '</span>';
    optsEl.appendChild(row);
  });

  const section = document.getElementById('allPlayersSection');
  section.innerHTML = '';
  BS.players.forEach((p, idx) => {
    if (p.finished) return;
    const row = document.createElement('div');
    row.className = 'apl-row';
    row.id = 'apl-' + idx;
    row.innerHTML =
      '<div class="apl-token" style="background:' + p.color.hex + '">' + p.name[0] + '</div>' +
      '<div class="apl-name">' + p.name + '</div>' +
      '<div class="apl-btns" id="apl-btns-' + idx + '">' +
      LTR.map((l, pos) =>
        '<button class="apl-btn" id="apl-' + idx + '-' + pos +
        '" onclick="playerPickLetter(' + idx + ',' + pos + ')">' + l + '</button>'
      ).join('') +
      '</div>';
    section.appendChild(row);
  });

  document.getElementById('boardQPhase').style.display = 'block';
  document.getElementById('roundResult').style.display  = 'none';
  document.getElementById('bNxtArea').style.display     = 'none';
  document.getElementById('correctBtn').disabled        = true;
  document.getElementById('correctBtn').textContent     = '✓ Corrigir';
}

function renderWinScreen() {
  showPage('s-win');
  document.getElementById('winTitle').textContent = BS.winner.name;
  const sorted = [...BS.players].sort((a, b) => b.pos - a.pos);
  const medals = ['🥇', '🥈', '🥉', '4°', '5°'];
  const pod    = document.getElementById('podium');
  pod.innerHTML = '';
  sorted.forEach((p, i) => {
    const item = document.createElement('div');
    item.className = 'podium-item';
    item.innerHTML =
      '<span class="podium-medal">' + medals[i] + '</span>' +
      '<span class="podium-name" style="color:' + p.color.hex + '">' + p.name + '</span>' +
      '<span class="podium-pos">Casa ' + p.pos + '/' + boardMax() + '</span>';
    pod.appendChild(item);
  });
  launchConfetti();
}
