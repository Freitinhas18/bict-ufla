// ═══════════════════════════════════════════════
// VIEW: SettingsView.js
// Painéis de configuração (Quiz, Board, Futuro)
// ═══════════════════════════════════════════════

// ── Quiz Settings ────────────────────────────────
function openSettings() {
  updateExportCount();
  document.getElementById('settingsOverlay').classList.add('open');
}
function closeSettings() {
  document.getElementById('settingsOverlay').classList.remove('open');
}

// ── Board Settings ────────────────────────────────
let bsZoneFilter = '';

function openBoardSettings() {
  bsZoneFilter = '';
  document.querySelectorAll('#bsZoneFilter .zf-btn').forEach(b => b.classList.remove('zf-on'));
  const allBtn = document.querySelector('#bsZoneFilter .zf-all');
  if (allBtn) allBtn.classList.add('zf-on');
  const inp = document.getElementById('bsSearchInput');
  if (inp) inp.value = '';
  const firstTab = document.querySelector('#boardSettingsOv .gs-tab');
  if (firstTab) setBoardSettingsTab('perguntas', firstTab);
  renderBoardSettingsQs();
  renderZonesSummary();
  document.getElementById('boardSettingsOv').classList.add('open');
}
function closeBoardSettings() {
  document.getElementById('boardSettingsOv').classList.remove('open');
}
function setBoardSettingsTab(tab, btn) {
  document.querySelectorAll('#boardSettingsOv .gs-tab').forEach(t => t.classList.remove('gst-active'));
  document.querySelectorAll('#boardSettingsOv .gs-panel-content').forEach(p => p.classList.remove('gsvis'));
  btn.classList.add('gst-active');
  document.getElementById('bst-' + tab).classList.add('gsvis');
  if (tab === 'zonas')      { renderZonesSummary(); getBoardModeInfo(); }
  if (tab === 'perguntas')  renderBoardSettingsQs();
}
function setBsZone(zone, btn) {
  bsZoneFilter = zone;
  document.querySelectorAll('#bsZoneFilter .zf-btn').forEach(b => b.classList.remove('zf-on'));
  btn.classList.add('zf-on');
  renderBoardSettingsQs();
}
function renderBoardSettingsQs() {
  const search = (document.getElementById('bsSearchInput').value || '').toLowerCase();
  const LTR    = ['A', 'B', 'C', 'D'];
  const ZONE_CLS = {
    'Entrando na UFLA':      'gz-ufla',
    'Conhecendo o BICT':     'gz-bict',
    'Vivendo a Universidade':'gz-univ',
    'Descobrindo as Áreas':  'gz-areas',
    'Escolhendo sua Trilha': 'gz-trilha'
  };
  const list = BQ.filter(q =>
    (!bsZoneFilter || q.zone === bsZoneFilter) &&
    (!search || q.q.toLowerCase().includes(search) || q.opts.some(o => o.toLowerCase().includes(search)))
  );
  document.getElementById('bsQCount').textContent = list.length + ' de ' + BQ.length + ' perguntas';
  const container = document.getElementById('bsQList');
  container.innerHTML = '';
  list.forEach((q) => {
    const gIdx = BQ.indexOf(q) + 1;
    const zCls = ZONE_CLS[q.zone] || '';
    const card = document.createElement('div');
    card.className = 'gsq-card';
    const optsH = q.opts.map((o, oi) =>
      '<div class="gsq-opt ' + (oi === 0 ? 'gsq-certo' : '') + '">' +
      '<span class="gsq-ol">' + LTR[oi] + '</span><span>' + o + (oi === 0 ? ' ✓' : '') + '</span></div>'
    ).join('');
    card.innerHTML =
      '<div class="gsq-top">' +
      '<span class="gsq-num">#' + gIdx + '</span>' +
      '<span class="gsq-text">' + q.q + '</span>' +
      '<span class="diff-dot dd-' + q.diff + '">' + (q.diff === 'F' ? 'Fácil' : 'Média') + '</span>' +
      '<span class="gsq-zone ' + zCls + '">' + q.zone + '</span>' +
      '</div><div class="gsq-opts">' + optsH + '</div>' +
      '<div class="gsq-exp">💡 ' + q.exp + '</div>';
    container.appendChild(card);
  });
}
function getBoardModeInfo() {
  const max   = boardMax();
  const modeEl = document.getElementById('boardModeInfoInSettings');
  if (!modeEl) return;
  if (max === 7) {
    modeEl.innerHTML = '<div style="background:rgba(245,158,11,.1);border:1px solid rgba(245,158,11,.25);border-radius:var(--r);padding:.6rem .85rem;margin-bottom:.8rem;font-size:.8rem;color:var(--amber)">⚡ <strong>Modo Rápido (7 casas)</strong></div>';
  } else {
    modeEl.innerHTML = '<div style="background:rgba(34,197,94,.08);border:1px solid rgba(34,197,94,.2);border-radius:var(--r);padding:.6rem .85rem;margin-bottom:.8rem;font-size:.8rem;color:var(--green)">🎲 <strong>Modo Completo (13 casas)</strong></div>';
  }
}
function renderZonesSummary() {
  const zones = [...new Set(BQ.map(q => q.zone))];
  const ZONE_CLS = {
    'Entrando na UFLA':'gz-ufla','Conhecendo o BICT':'gz-bict',
    'Vivendo a Universidade':'gz-univ','Descobrindo as Áreas':'gz-areas','Escolhendo sua Trilha':'gz-trilha'
  };
  const ZONE_HOUSE = {
    'Entrando na UFLA':'Casas 1–2','Conhecendo o BICT':'Casas 3–4',
    'Vivendo a Universidade':'Casas 5–6','Descobrindo as Áreas':'Casas 7–10','Escolhendo sua Trilha':'Casas 11–12'
  };
  const cont = document.getElementById('zonasSummary');
  cont.innerHTML = '';
  zones.forEach(zone => {
    const qs   = BQ.filter(q => q.zone === zone);
    const easy = qs.filter(q => q.diff === 'F').length;
    const med  = qs.filter(q => q.diff === 'M').length;
    const div  = document.createElement('div');
    div.style.cssText = 'background:var(--surf);border:1px solid var(--bord);border-radius:var(--r);padding:.75rem .9rem;margin-bottom:.5rem';
    div.innerHTML =
      '<div style="display:flex;align-items:center;gap:.5rem;margin-bottom:.35rem">' +
      '<span class="gsq-zone ' + (ZONE_CLS[zone] || '') + '">' + zone + '</span>' +
      '<span style="font-size:.74rem;color:var(--mut);margin-left:auto">' + (ZONE_HOUSE[zone] || '') + '</span>' +
      '</div><div style="display:flex;gap:.5rem;flex-wrap:wrap;font-size:.77rem;color:var(--mut)">' +
      '<span>' + qs.length + ' pergunta' + (qs.length > 1 ? 's' : '') + '</span> · ' +
      '<span style="color:var(--green)">' + easy + ' Fácil' + (easy > 1 ? 's' : '') + '</span> · ' +
      '<span style="color:var(--amber)">' + med  + ' Média' + (med  > 1 ? 's' : '') + '</span>' +
      '</div>';
    cont.appendChild(div);
  });
}

// ── Futuro Settings ────────────────────────────────
function openFutSettings() {
  const inp = document.getElementById('fsSearchInput');
  if (inp) inp.value = '';
  const firstTab = document.querySelector('#futSettingsOv .gs-tab');
  if (firstTab) setFutSettingsTab('parada1', firstTab);
  renderFutSettingsQs();
  renderFutSettingsCardsPanel();
  document.getElementById('futSettingsOv').classList.add('open');
}
function closeFutSettings() {
  document.getElementById('futSettingsOv').classList.remove('open');
}
function setFutSettingsTab(tab, btn) {
  document.querySelectorAll('#futSettingsOv .gs-tab').forEach(t => t.classList.remove('gst-active'));
  document.querySelectorAll('#futSettingsOv .gs-panel-content').forEach(p => p.classList.remove('gsvis'));
  btn.classList.add('gst-active');
  document.getElementById('fst-' + tab).classList.add('gsvis');
  if (tab === 'parada1') renderFutSettingsQs();
  if (tab === 'cards')   renderFutSettingsCardsPanel();
}
function renderFutSettingsQs() {
  const search = (document.getElementById('fsSearchInput').value || '').toLowerCase();
  const list   = FUTURO_QS_DATA.filter(q =>
    !search || q.q.toLowerCase().includes(search) || q.a.toLowerCase().includes(search)
  );
  document.getElementById('fsQCount').textContent = list.length + ' de ' + FUTURO_QS_DATA.length + ' perguntas';
  const cont = document.getElementById('fsQList');
  cont.innerHTML = '';
  list.forEach((q, i) => {
    const gIdx = FUTURO_QS_DATA.indexOf(q) + 1;
    const card = document.createElement('div');
    card.className = 'gsq-card';
    card.innerHTML =
      '<div class="gsq-top">' +
      '<span class="gsq-num">#' + gIdx + '</span>' +
      '<span class="gsq-text">' + q.q + '</span>' +
      '<span class="gsq-zone gz-bict">Parada 1</span>' +
      '</div><div class="gsq-exp" style="margin-top:0">✓ ' + q.a + '</div>';
    cont.appendChild(card);
  });
}
function renderFutSettingsCardsPanel() {
  const cont = document.getElementById('fsCardsList');
  if (!cont) return;
  cont.innerHTML = '';
  FUTURO_CARDS_DATA.forEach((card, i) => {
    const div = document.createElement('div');
    div.className = 'gsq-card';
    div.innerHTML =
      '<div class="gsq-top">' +
      '<span class="gsq-num">#' + (i + 1) + '</span>' +
      '<span style="font-size:1.2rem;flex-shrink:0">' + card.icon + '</span>' +
      '<span class="gsq-text" style="margin-left:.2rem">' + card.title + '</span>' +
      '<span class="gsq-zone gz-univ">Parada 2</span>' +
      '</div><div class="gsq-exp" style="margin-top:0">' + card.desc + '</div>';
    cont.appendChild(div);
  });
}
