// ═══════════════════════════════════════════════
// CONTROLLER: AppController.js
// Inicialização e navegação global
// ═══════════════════════════════════════════════

function shuffle(a) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function openModal() {
  document.getElementById('modalBg').classList.add('open');
}
function closeModal() {
  document.getElementById('modalBg').classList.remove('open');
}

function launchConfetti() {
  const ctr  = document.getElementById('ccwrap');
  const cols = ['#00d4ff','#7c3aed','#22c55e','#f59e0b','#ef4444','#a855f7','#fff'];
  for (let i = 0; i < 130; i++) {
    const cc    = document.createElement('div');
    cc.className = 'cc';
    const x     = Math.random() * 100;
    const dur   = 1.8 + Math.random() * 2;
    const delay = Math.random() * 1.2;
    const color = cols[Math.floor(Math.random() * cols.length)];
    const sz    = 6 + Math.random() * 8;
    cc.style.cssText = 'left:' + x + '%;background:' + color +
      ';width:' + sz + 'px;height:' + sz + 'px' +
      ';animation-duration:' + dur + 's;animation-delay:' + delay + 's';
    ctr.appendChild(cc);
    setTimeout(() => cc.remove(), (dur + delay) * 1000 + 200);
  }
}

// Init on load
window.addEventListener('DOMContentLoaded', () => {
  updateCfgInfo();
  BS.numPlayers = 3;
  renderSetupGrid();
  updateExportCount();
});
