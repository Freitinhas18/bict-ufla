// ═══════════════════════════════════════════════
// VIEW: FuturoView.js
// Renderização da Trilha do Futuro (guia monitor)
// ═══════════════════════════════════════════════

let guideQsOrder = [...Array(10).keys()];

function futSetTab(tab, btn) {
  document.querySelectorAll('#s-tfuturo .guide-tabs .gtab').forEach(t => t.classList.remove('gactive'));
  document.querySelectorAll('#s-tfuturo .gtab-panel').forEach(p => p.classList.remove('gvis'));
  btn.classList.add('gactive');
  document.getElementById('tp-' + tab).classList.add('gvis');
  if (tab === 'perguntas') renderGuideQs();
  if (tab === 'cards')     renderFutCards();
  if (tab === 'material')  renderMaterial();
}

function renderGuideQs() {
  const list = document.getElementById('guideQList');
  list.innerHTML = '';
  guideQsOrder.forEach(i => {
    const q   = FUTURO_QS_DATA[i];
    const div = document.createElement('div');
    div.className = 'guide-q';
    div.innerHTML =
      '<div class="guide-q-front">' +
      '<span class="guide-q-icon">❓</span>' +
      '<span class="guide-q-text">' + q.q + '</span>' +
      '<span class="guide-q-arr">▶</span></div>' +
      '<div class="guide-q-ans">✓ ' + q.a + '</div>';
    div.addEventListener('click', function () { this.classList.toggle('open'); });
    list.appendChild(div);
  });
}

function shuffleGuideQs() {
  guideQsOrder = shuffle(guideQsOrder);
  renderGuideQs();
}

function renderFutCards() {
  const grid = document.getElementById('futCardsGrid');
  grid.innerHTML = '';
  FUTURO_CARDS_DATA.forEach(card => {
    const div = document.createElement('div');
    div.className = 'fut-card';
    div.innerHTML =
      '<div class="fut-card-inner">' +
      '<div class="fut-card-front">' +
      '<div class="fc-icon">' + card.icon + '</div>' +
      '<div class="fc-title" style="color:' + card.color + '">' + card.title + '</div>' +
      '<div class="fc-flip-hint">Toque para ver</div>' +
      '</div>' +
      '<div class="fut-card-back">' +
      '<div class="fc-icon">' + card.icon + '</div>' +
      '<div class="fc-title" style="color:' + card.color + '">' + card.title + '</div>' +
      '<div class="fc-desc">' + card.desc + '</div>' +
      '</div></div>';
    div.addEventListener('click', function () { this.classList.toggle('flipped'); });
    grid.appendChild(div);
  });
}

function renderMaterial() {
  const list = document.getElementById('matList');
  list.innerHTML = '';
  MAT_DATA.forEach(m => {
    const div = document.createElement('div');
    div.className = 'mat-item';
    div.innerHTML = '<span class="mat-icon">' + m.icon + '</span><span>' + m.text + '</span>';
    list.appendChild(div);
  });
}
