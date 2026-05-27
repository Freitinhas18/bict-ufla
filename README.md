# BICT UFLA — Quiz & Jogos

Projeto 100% offline em HTML, CSS e JavaScript puro.
Estrutura MVC sem dependências externas ou frameworks.

## Como usar

Abra o arquivo `index.html` diretamente no navegador.
Não é necessária conexão com internet.

## Estrutura do projeto

```
bict-ufla/
├── index.html              ← Ponto de entrada
│
├── css/
│   ├── base.css            ← Reset, variáveis CSS, layout geral
│   ├── components.css      ← Botões, chips, modais, elementos reutilizáveis
│   ├── quiz.css            ← Telas do Quiz, Resultado, Revisão, Stats, Banco
│   ├── board.css           ← Tabuleiro, telas do jogo Trilha do BICT
│   ├── futuro.css          ← Guia da Trilha do Futuro
│   ├── survey.css          ← Enquete e pós-quiz
│   └── settings.css        ← Painéis de configuração (⚙️)
│
└── js/
    ├── models/
    │   ├── QuizData.js     ← 62 perguntas do Quiz + metadados de categoria/trilha
    │   ├── BoardData.js    ← 19 perguntas do tabuleiro + cores dos jogadores
    │   ├── FuturoData.js   ← 10 perguntas da Parada 1 + 5 cards + lista de material
    │   ├── SurveyData.js   ← Chaves localStorage + estado da enquete
    │   └── AppState.js     ← Estado global: CFG (quiz), S (sessão quiz), BS (board)
    │
    ├── views/
    │   ├── Router.js       ← Navegação entre telas (showPage, goHome)
    │   ├── QuizView.js     ← Renderização das telas do Quiz e resultados
    │   ├── BoardView.js    ← Renderização do tabuleiro e jogo
    │   ├── FuturoView.js   ← Renderização do guia da Trilha do Futuro
    │   └── SettingsView.js ← Painéis de configuração e banco de perguntas
    │
    └── controllers/
        ├── AppController.js      ← Init, shuffle, confetti, modal global
        ├── QuizController.js     ← Lógica do quiz, timer, stats
        ├── BoardController.js    ← Lógica do tabuleiro, turnos, vitória
        └── SurveyController.js   ← Enquete, coleta de dados, exportação CSV

```

## Atividades disponíveis

| Atividade | Tela | Descrição |
|-----------|------|-----------|
| **Quiz BICT** | `s-home` → `s-quiz` | 62 perguntas, 5 categorias, timer opcional |
| **Trilha do BICT** | `s-setup` → `s-game` | Tabuleiro 7 ou 13 casas, 3–5 jogadores |
| **Trilha do Futuro** | `s-tfuturo` | Guia para monitor, corrida de saco presencial |
| **Enquete** | `s-survey` | 5 perguntas antes do quiz, exportável em CSV |

## Dados coletados (localStorage)

- `bict_survey_v1` — respostas da enquete + resultados do quiz
- `bict_stats_v4`  — histórico de partidas do quiz

Exportar: clique no ⚙️ → **Exportar Dados (CSV)**
