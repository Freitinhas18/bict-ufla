// ═══════════════════════════════════════════════
// MODEL: AppState.js
// Estado global da aplicação (Quiz + Board)
// ═══════════════════════════════════════════════

// ── Quiz config ─────────────────────────────────
const CFG={numQ:10,cat:"all",timer:false};

// ── Quiz state ───────────────────────────────────
const S={questions:[],idx:0,score:0,answered:false,trail:{sw:0,ee:0,ep:0,mk:0},
         streak:0,maxStreak:0,wrongs:[],startTime:0,timerInterval:null,secLeft:30};

// ── Board state ──────────────────────────────────
const BS={numPlayers:3,players:[],currentPlayer:0,qIdx:0,answered:false,winner:null,boardMode:13};

