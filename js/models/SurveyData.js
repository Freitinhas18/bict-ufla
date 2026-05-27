// ═══════════════════════════════════════════════
// MODEL: SurveyData.js
// Estado e chave de armazenamento da Enquete
// ═══════════════════════════════════════════════

const SURVEY_KEY = 'bict_survey_v1';
const STATS_KEY  = 'bict_stats_v4';

let surveyAnswers = {
  genero:   '',
  idade:    '',
  situacao: '',
  ufla:     '',
  bict:     '',
  interesse:''
};

let currentSurveyQ = 0;
