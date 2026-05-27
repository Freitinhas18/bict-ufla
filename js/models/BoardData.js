// ═══════════════════════════════════════════════
// MODEL: BoardData.js
// Dados do jogo Trilha do BICT
// ═══════════════════════════════════════════════

const PLAYER_COLORS=[
  {name:"Vermelho",hex:"#ef4444"},{name:"Azul",hex:"#3b82f6"},{name:"Verde",hex:"#22c55e"},
  {name:"Roxo",hex:"#a855f7"},{name:"Laranja",hex:"#f59e0b"}
];

const BQ=[
  {q:'A UFLA é uma universidade...',opts:['Federal','Estadual','Privada','Municipal'],diff:'F',zone:'Entrando na UFLA',exp:'UFLA = Universidade Federal de Lavras.'},
  {q:'O campus do BICT fica em qual cidade?',opts:['São Sebastião do Paraíso','Lavras','Belo Horizonte','Uberlândia'],diff:'F',zone:'Entrando na UFLA',exp:'O BICT da UFLA está em São Sebastião do Paraíso, MG.'},
  {q:'Uma das formas de entrar na UFLA é pelo...',opts:['ENEM','FUVEST','Vestibular estadual','Processo interno'],diff:'F',zone:'Entrando na UFLA',exp:'O ENEM é uma das principais formas de ingresso na UFLA.'},
  {q:'O que significa BICT?',opts:['Bacharelado Interdisciplinar em Inovação, Ciência e Tecnologia','Bacharelado Integrado em Computação e Técnicas','Bacharelado Internacional em Ciências e Territórios','Base Interdisciplinar de Cursos e Técnicas'],diff:'M',zone:'Conhecendo o BICT',exp:'BICT = Bacharelado Interdisciplinar em Inovação, Ciência e Tecnologia.'},
  {q:'O BICT é uma formação...',opts:['Interdisciplinar','Apenas técnica','Totalmente teórica','Exclusiva para programadores'],diff:'F',zone:'Conhecendo o BICT',exp:'O BICT junta diferentes áreas do conhecimento.'},
  {q:'"Comece pelo BICT e descubra sua ___". Complete!',opts:['Trilha','Carreira','Profissão','Área'],diff:'F',zone:'Conhecendo o BICT',exp:'A frase completa é "Comece pelo BICT e descubra sua trilha".'},
  {q:'Quantos destinos o BICT oferece?',opts:['4','2','3','5'],diff:'F',zone:'Conhecendo o BICT',exp:'O BICT oferece 4 destinos: Software, Elétrica, Produção e Mercado/Pesquisa.'},
  {q:'Projetos Integradores ajudam o aluno a...',opts:['Desenvolver soluções para problemas reais','Memorizar fórmulas','Fazer estágio fora do país','Preparar concursos'],diff:'M',zone:'Vivendo a Universidade',exp:'Os Projetos Integradores são experiências práticas de resolução de problemas reais.'},
  {q:'Extensão e Impacto Social conecta o conhecimento com...',opts:['A comunidade','Empresas multinacionais','Concursos nacionais','Programas de TV'],diff:'F',zone:'Vivendo a Universidade',exp:'Extensão conecta o conhecimento acadêmico com as necessidades da comunidade.'},
  {q:'Inovação e Empreendedorismo transforma...',opts:['Ideias em projetos e serviços','Alunos em professores','Provas em diplomas','Notas em premiações'],diff:'F',zone:'Vivendo a Universidade',exp:'A proposta é transformar ideias em projetos, produtos e serviços.'},
  {q:'A base do BICT prepara para quantas engenharias?',opts:['3','2','4','5'],diff:'F',zone:'Vivendo a Universidade',exp:'O BICT serve de base para 3 engenharias: Software, Elétrica e Produção.'},
  {q:'Quais são as três engenharias do segundo ciclo?',opts:['Software, Elétrica e Produção','Civil, Mecânica e Química','Computação, Eletrônica e Gestão','Ambiental, Naval e Nuclear'],diff:'M',zone:'Descobrindo as Áreas',exp:'As três engenharias são: Engenharia de Software, Elétrica e de Produção.'},
  {q:'Programação e IA combinam com qual trilha?',opts:['Engenharia de Software','Engenharia Elétrica','Engenharia de Produção','Pesquisa Básica'],diff:'F',zone:'Descobrindo as Áreas',exp:'IA e programação são campos da Engenharia de Software.'},
  {q:'Energia, robótica e automação combinam com qual trilha?',opts:['Engenharia Elétrica','Engenharia de Software','Engenharia de Produção','Mercado e Pesquisa'],diff:'F',zone:'Descobrindo as Áreas',exp:'Robótica e automação são temas da Engenharia Elétrica.'},
  {q:'Gestão, processos e planejamento são de qual trilha?',opts:['Engenharia de Produção','Engenharia de Software','Engenharia Elétrica','Empreendedorismo'],diff:'F',zone:'Descobrindo as Áreas',exp:'Gestão e processos são o foco da Engenharia de Produção.'},
  {q:'O BICT prepara o aluno para quais três possibilidades?',opts:['Mercado, pós-graduação e engenharias do segundo ciclo','Concurso, estágio e freelancer','Pesquisa, docência e empreendedorismo','Graduação, técnico e MBA'],diff:'M',zone:'Escolhendo sua Trilha',exp:'O BICT prepara para o mercado, pós-graduação e as engenharias do segundo ciclo.'},
  {q:'Quem quer criar o próprio negócio pode seguir qual destino?',opts:['Mercado e Empreendedorismo','Engenharia Elétrica','Engenharia de Produção','Pesquisa Básica'],diff:'F',zone:'Escolhendo sua Trilha',exp:'Empreendedorismo é parte do destino de Mercado, Pesquisa e Empreendedorismo.'},
  {q:'"O futuro começa descobrindo qual é a sua ___". Complete!',opts:['Cara','Profissão','Carreira','Área'],diff:'F',zone:'Escolhendo sua Trilha',exp:'A frase completa é "O futuro começa descobrindo qual é a sua cara."'},
  {q:'Seguir para mestrado ou doutorado está ligado a qual destino?',opts:['Pesquisa','Empreendedorismo','Engenharia Elétrica','Extensão Social'],diff:'F',zone:'Escolhendo sua Trilha',exp:'Mestrado e doutorado fazem parte do caminho de Pesquisa após o BICT.'},
];
