// ═══════════════════════════════════════════════
// VIEW: Router.js
// Navegação entre telas da aplicação
// ═══════════════════════════════════════════════

function showPage(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);
  if (!el) return;
  el.style.display = 'none';
  void el.offsetHeight;
  el.style.display = '';
  el.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Side effects ao navegar
  if (id === 's-banco') renderBanco();
  if (id === 's-stats') renderStats();
  if (id === 's-setup') {
    BS.numPlayers = BS.numPlayers || 3;
    document.getElementById('pcNum').textContent = BS.numPlayers;
    renderSetupGrid();
  }
}

function goHome() {
  stopTimer();
  showPage('s-home');
}
