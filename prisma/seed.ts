// Seed dos projetos do programa PROEC 2024/5965 - "Desbravando a Educação em Computação"
// Fonte: "Sistema PROEC 23nov2026.pdf". Uma edição (plano de atividade) por projeto,
// em geral a mais recente. Rodar com: npx prisma db seed
//
// É idempotente: projeto com o mesmo nome já existente é pulado (não é sobrescrito).
// Líderes: preencha LIDERES com o e-mail de quem já tem conta no SISUPA. O seed não cria
// usuários, porque o cadastro recusa e-mail que já existe na tabela usuario.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./lib/generated/prisma-client/client";
import bcryptjs from "bcryptjs";

const connectionString = process.env.PRISMA_DATABASE_URL ?? process.env.POSTGRES_URL;
if (!connectionString) throw new Error("Defina PRISMA_DATABASE_URL (ou POSTGRES_URL) no .env");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

type ProjetoSeed = {
  nome: string;
  descricaoCurta: string;
  descricao: string;
  edicao: {
    plano: string;
    responsavel?: string;
    vagas?: number;
    cargaHoraria?: number;
    horarios: string[];
    local: string;
    periodo: string;
  };
};

// Nome do projeto -> e-mails de usuários já cadastrados que serão Líderes
const LIDERES: Record<string, string[]> = {
  // "Desbravando a Educação em Computação": ["email.da.coordenacao@unesp.br"],
};

const projetos: ProjetoSeed[] = [
  {
    nome: "Desbravando a Educação em Computação",
    descricaoCurta: "Programa de extensão da FC/Unesp Bauru para o ensino de computação e suas ferramentas.",
    descricao: `Programa de Extensão Universitária (PROEC 2024/5965) da Faculdade de Ciências da Unesp, campus de Bauru, vinculado ao Departamento de Computação e aos cursos de Bacharelado em Ciência da Computação e Bacharelado em Sistemas de Informação.

Objetivo: ensino de computação e suas ferramentas.

O programa atende alunos da educação básica (ensino fundamental e médio) com cursos e oficinas presenciais, semipresenciais e remotos sobre raciocínio lógico, raciocínio computacional, linguagens de programação e ferramentas do Google e do Office, em parceria com escolas de Bauru e região. Ele reúne os projetos e atividades de extensão dos cursos de computação e as atividades de Curricularização da Extensão Universitária (ACEU).

Objetivos de Desenvolvimento Sustentável: 4 - Educação de qualidade; 8 - Trabalho decente e crescimento econômico; 10 - Redução das desigualdades.

Coordenação: Simone das Graças Domingues Prado (titular) e Kelton Augusto Pontara da Costa (suplente).`,
    edicao: {
      plano: "Programa 2024/5965",
      responsavel: "Simone das Graças Domingues Prado",
      horarios: [],
      local: "Bauru e região",
      periodo: "01/08/2024 a 31/07/2027",
    },
  },
  {
    nome: "SAPI - Sistema de Ajuda a Pequenas Instituições",
    descricaoCurta: "Desenvolvimento gratuito de software para pequenas instituições e empreendimentos.",
    descricao: `O projeto voltou-se ao objetivo de resolver o problema de pequenas instituições ou empreendimentos que carecem de soluções digitais capazes de dinamizar seus processos cotidianos e/ou auxiliar na divulgação da organização.

Considerando que muitas dessas instituições ainda não têm acesso a ferramentas como essas, o projeto busca desenvolver softwares personalizados para atender às necessidades específicas de cada usuário. A proposta é fomentar a inovação e ampliar o acesso a novas tecnologias de forma gratuita, aumentando a visibilidade e a eficiência das instituições apoiadas.`,
    edicao: {
      plano: "SAPI (2026/2)",
      vagas: 10,
      cargaHoraria: 150,
      horarios: ["Quinta-feira 19:00 - 21:00", "Sexta-feira 20:00 - 21:30", "Sábado 14:00 - 16:30"],
      local: "Bauru/SP e região",
      periodo: "17/08/2026 a 27/02/2027",
    },
  },
  {
    nome: "Iron Code",
    descricaoCurta: "Competições de programação que integram a Unesp e as instituições de ensino da região.",
    descricao: `O projeto tem como objetivo planejar, organizar e executar competições de programação, promovendo a integração entre a universidade e instituições de ensino da região, além de estimular o desenvolvimento do raciocínio lógico, da programação competitiva e do trabalho em equipe por meio de treinamentos.

Atividades desenvolvidas:

• Planejamento geral dos eventos, definição dos cronogramas e distribuição das responsabilidades entre os participantes.
• Estudo e configuração do sistema BOCA (Brazilian Online Contest Administrator) para gerenciar a competição, incluindo cadastro de usuários, equipes, problemas, julgadores e testes.
• Seleção, elaboração, revisão e validação dos exercícios da competição, verificando níveis de dificuldade, clareza dos enunciados e casos de teste.
• Preparação do ambiente computacional, incluindo testes do BOCA, infraestrutura de rede, computadores e procedimentos de contingência.
• Elaboração de materiais de divulgação e contato com instituições de ensino da região, com destaque para o convite à ETEC e ao CTI de Bauru.
• Organização da logística do evento: reserva e preparação do local, distribuição dos participantes, equipamentos, apoio técnico e cronograma.
• Simulações e testes completos da competição para validar o ambiente e os procedimentos.
• Participação na execução da Meia Maratona de Programação: recepção dos participantes, suporte técnico, acompanhamento da competição, monitoramento do BOCA e resolução de problemas.
• Encerramento, divulgação dos resultados, avaliação da competição e relatório final com resultados, dificuldades e propostas de melhoria para as próximas edições.`,
    edicao: {
      plano: "Iron Code (2026/2)",
      vagas: 10,
      cargaHoraria: 150,
      horarios: ["Segunda-feira 08:00 - 12:00"],
      local: "Bauru/SP e região",
      periodo: "17/08/2026 a 27/02/2027",
    },
  },
  {
    nome: "Hello, Girls!",
    descricaoCurta: "Aulas remotas de HTML, CSS e JavaScript para meninas e mulheres de todo o Brasil.",
    descricao: `O projeto tem como objetivo ministrar aulas remotas de HTML, CSS e JavaScript para meninas e mulheres de diversas regiões do Brasil, ampliando seus conhecimentos na área de tecnologia e proporcionando um primeiro contato com a programação.

Ao longo do curso são oferecidas aulas teóricas e práticas, acompanhadas de exercícios semanais para consolidar o aprendizado. Para incentivar o envolvimento das alunas, a equipe mantém contato via WhatsApp para recolher feedbacks de quem está participando e de quem desistiu do curso. Ao final de cada encontro é proposto um exercício sobre o tema estudado, enviado em uma turma no Classroom, o que reforça os conceitos e cria um ambiente colaborativo em que as participantes compartilham dúvidas, avanços e resultados.

O projeto também realiza rodas de conversa para tirar dúvidas e compartilhar experiências, dicas e trajetórias de convidadas especiais sobre seu percurso acadêmico e profissional.`,
    edicao: {
      plano: "Hello, girls!! (2026/2)",
      vagas: 12,
      cargaHoraria: 150,
      horarios: [
        "Segunda-feira 12:00 - 13:30",
        "Terça-feira 12:00 - 13:30",
        "Quarta-feira 12:00 - 13:30",
        "Sexta-feira 13:00 - 14:00",
      ],
      local: "Bauru/SP e região",
      periodo: "17/08/2026 a 27/02/2027",
    },
  },
  {
    nome: "Apresentando os Cursos na Feira de Profissões",
    descricaoCurta: "Estande dos cursos de BCC e BSI na Feira de Profissões da Unesp Bauru.",
    descricao: `O projeto tem como foco a participação dos cursos de Bacharelado em Ciência da Computação (BCC) e Bacharelado em Sistemas de Informação (BSI) na Feira de Profissões da Unesp, campus de Bauru, para divulgar e apresentar suas principais características ao público visitante, especialmente estudantes do ensino médio.

Nas semanas que antecedem o evento, os alunos preparam o conteúdo e a estrutura do estande: materiais informativos, apresentações, demonstrações práticas e recursos visuais e interativos que representem os cursos e as possibilidades da área da computação. A proposta é tornar o espaço acolhedor, informativo e inspirador, promovendo o diálogo e o esclarecimento de dúvidas sobre a formação, o mercado de trabalho e a vida universitária.

Objetivo: divulgar os cursos de BCC e BSI junto à comunidade externa, incentivando escolhas profissionais conscientes, fortalecendo a identidade dos cursos e promovendo o protagonismo estudantil.

Plano de atividades:

1. Reunião de planejamento inicial: apresentação do projeto, equipes, cronograma e responsabilidades.
2. Pesquisa e levantamento de informações sobre os cursos (grade curricular, áreas de atuação, projetos, intercâmbio, estágios e empregabilidade).
3. Definição dos materiais de divulgação: banners, apresentações digitais, vídeos e jogos interativos.
4. Montagem e testes das demonstrações tecnológicas (softwares, protótipos, jogos, aplicativos, robótica).
5. Organização do estande: layout, infraestrutura e simulação da apresentação.
6. Participação na Feira de Profissões: montagem, recepção dos visitantes, apresentação dos cursos e registro da atividade.
7. Avaliação e encerramento: roda de conversa, sistematização dos resultados e relatório final.`,
    edicao: {
      plano: "Apresentando os Cursos na Feira de Profissões - BCC e BSI (2025/2)",
      responsavel: "André Luis Debiaso Rossi",
      vagas: 30,
      cargaHoraria: 44,
      horarios: ["Segunda a sexta-feira 08:00 - 12:00"],
      local: "LEPEC/LabSICC e Feira de Profissões",
      periodo: "30/07/2025 a 15/08/2025",
    },
  },
  {
    nome: "Semana Acadêmica",
    descricaoCurta: "Organização da Semana Acadêmica dos cursos de BCC e BSI da Unesp Bauru.",
    descricao: `O projeto tem como foco a participação dos alunos de Bacharelado em Ciência da Computação (BCC) e Bacharelado em Sistemas de Informação (BSI) na organização e execução da Semana Acadêmica desses cursos. O objetivo é aproximar a comunidade acadêmica, interna e externa à Unesp, das áreas relacionadas à Computação, com um espaço dedicado à apresentação de projetos, palestras, workshops e outras atividades formativas e interativas, com ênfase em estudantes universitários e de ensino médio de Bauru e região.

Plano de atividades:

1. Reunião de planejamento inicial (6h): com docentes, discentes e centros acadêmicos, para definir objetivos e temas, comissões (logística, comunicação, recepção, técnico-científica), responsabilidades, cronograma, recursos (salas, equipamentos, certificados, coffee break) e convidados.
2. Organização do evento (35h): programação definitiva, materiais gráficos e divulgação em mídias sociais, sites e murais, inscrições, crachás, certificados e listas de presença, apoio logístico, comunicação com convidados e montagem da estrutura física (stands, espaço maker, ambientação).
3. Participação e execução do evento (45h): credenciamento, apoio a palestrantes e oficinas, controle de salas, apoio técnico, coffee breaks, registros audiovisuais, listas de presença e mostra de projetos.
4. Avaliação e encerramento (4h): formulários de avaliação, reunião final da equipe, relatório final, prestação de contas, certificados e divulgação dos resultados.`,
    edicao: {
      plano: "Semana Acadêmica (2026/2)",
      vagas: 15,
      cargaHoraria: 120,
      horarios: ["Sábado 08:00 - 12:00", "Segunda a quinta-feira 14:00 - 18:00"],
      local: "Bauru/SP e região",
      periodo: "17/08/2026 a 28/11/2026",
    },
  },
  {
    nome: "Semana de Divulgação de Projetos de Computação",
    descricaoCurta: "Organização da semana de bancas dos TCCs de Ciência da Computação, aberta ao público.",
    descricao: `O curso de Bacharelado em Ciência da Computação tem uma semana de bancas de avaliação dos projetos de conclusão de curso, que acontece em novembro. Nessa semana o curso recebe um grande público externo: amigos, pais e familiares dos alunos e professores.

A organização e realização dessa semana compreende:

1. agendamento do local;
2. preparação do local;
3. criação de página no GitHub do curso;
4. divulgação nas redes sociais;
5. agendamento dos eventos;
6. organização do local (antes, durante e depois).`,
    edicao: {
      plano: "Semana de divulgação de projetos de Computação (2026/2)",
      vagas: 12,
      cargaHoraria: 120,
      horarios: ["Segunda-feira 14:00 - 18:00", "Sábado 14:00 - 18:00"],
      local: "Bauru/SP e região",
      periodo: "17/08/2026 a 27/02/2027",
    },
  },
  {
    nome: "Curso Básico de Programação em C",
    descricaoCurta: "Oficina online de introdução à linguagem C, com aulas, exercícios e gabarito.",
    descricao: `O curso é realizado de forma remota. Na exposição do conteúdo são usados slides e códigos feitos em tempo real com os participantes, com exemplos de uso para facilitar o entendimento. Para avaliar o aprendizado, é disponibilizada uma lista de exercícios com gabarito desenvolvida pela equipe. No final do curso, um formulário é usado para avaliar os discentes que fizeram o curso.

Conteúdo programático: tipos e declaração de variáveis, comandos de entrada e saída, bibliotecas, estruturas condicionais (if-else e switch-case), laços de repetição (for, while, do-while) e vetores.`,
    edicao: {
      plano: "Oficina Online - Curso Básico de Programação em C (2025/2)",
      vagas: 4,
      cargaHoraria: 30,
      horarios: ["Segunda-feira 08:00 - 12:00", "Terça-feira 08:00 - 12:00"],
      local: "LEPEC/LabSICC",
      periodo: "04/08/2025 a 13/09/2025",
    },
  },
  {
    nome: "Stage Flow",
    descricaoCurta: "Sistema para facilitar a organização de grupos artísticos e suas apresentações.",
    descricao: `As apresentações artísticas são práticas culturais milenares, presentes em diversas sociedades ao longo da história. No entanto, a falta de ferramentas tecnológicas adequadas para seu gerenciamento no contexto moderno gera desafios, como a imprevisibilidade para os artistas, a ausência de informações essenciais e, consequentemente, o desestímulo à prática e à realização das apresentações.

Diante desse cenário, o projeto propõe o desenvolvimento do Stage Flow, um sistema integrado com uma interface intuitiva, voltado para facilitar a organização de grupos artísticos e promover uma gestão mais eficiente tanto para os artistas quanto para os organizadores.

Plano de atividades: reuniões de planejamento; compreensão do sistema; divisão das atividades; programação das funcionalidades; testes; entrega das funcionalidades.`,
    edicao: {
      plano: "Stage Flow (2025/2)",
      vagas: 5,
      cargaHoraria: 128,
      horarios: ["Segunda-feira 14:00 - 22:00"],
      local: "Bauru/SP e região",
      periodo: "04/08/2025 a 06/12/2025",
    },
  },
  {
    nome: "CodeQuest",
    descricaoCurta: "Curso de programação de jogos em GDScript, com plataforma própria e jogo autoral.",
    descricao: `1. Gravação de videoaulas ensinando programação em GDScript: planejar o conteúdo das aulas, preparar exercícios e exemplos práticos, gravar, editar e organizar as aulas em módulos.
2. Desenvolvimento de uma plataforma para hospedar o curso: definir as funcionalidades essenciais (login, progresso, fóruns etc.), projetar interface e experiência do usuário, implementar backend, frontend e o sistema de distribuição das aulas, e testar usabilidade e desempenho.
3. Criação de um jogo autoral: definir proposta, gênero e mecânicas, desenvolver um protótipo jogável, criar ou selecionar assets, programar, testar e otimizar o jogo e publicar uma versão final ou demonstrativa.
4. Conteúdo para redes sociais (TikTok, Instagram e YouTube): calendário editorial, vídeos curtos, posts e materiais promocionais, gestão de engajamento e adaptação dos conteúdos do curso para as redes.`,
    edicao: {
      plano: "CodeQuest (2026/1)",
      vagas: 16,
      cargaHoraria: 300,
      horarios: ["Sábado 08:00 - 12:00", "Sábado 14:00 - 18:00"],
      local: "LEPEC/LabSICC",
      periodo: "23/02/2026 a 18/12/2026",
    },
  },
  {
    nome: "Explorando a Programação Competitiva",
    descricaoCurta: "Palestras, problemas e grupo de estudos de programação competitiva.",
    descricao: `Os discentes ministram palestras sobre temas específicos, desenvolvem problemas e participam de grupo de estudos sobre programação competitiva.

As atividades são oferecidas para alunos de ensino médio e superior da cidade de Bauru e podem ser desenvolvidas de modo presencial e remoto.`,
    edicao: {
      plano: "Explorando a programação competitiva (2026/1)",
      responsavel: "Kleber Rocha de Oliveira",
      vagas: 12,
      cargaHoraria: 136,
      horarios: ["Segunda-feira 14:00 - 18:00", "Sábado 08:00 - 12:00"],
      local: "Bauru/SP e região",
      periodo: "02/03/2026 a 10/07/2026",
    },
  },
  {
    nome: "Minebytes",
    descricaoCurta: "Introdução à lógica e a algoritmos com Minecraft Education.",
    descricao: `Minebytes: Introdução à Lógica e Algoritmos com Minecraft Education

Atividades do projeto:

• Planejamento pedagógico do curso.
• Gravação e edição de aulas em vídeo utilizando o Minecraft Education.
• Elaboração de material didático complementar.
• Publicação e organização do conteúdo no YouTube.
• Atendimento e suporte aos alunos pelo Discord.
• Elaboração e correção de atividades práticas.
• Aplicação de formulários de feedback e avaliação.
• Relatório final das atividades desenvolvidas.`,
    edicao: {
      plano: "Minebytes: Introdução à Lógica e Algoritmos com Minecraft Education (2026/1)",
      vagas: 7,
      cargaHoraria: 120,
      horarios: ["Quarta-feira 14:00 - 18:00"],
      local: "Bauru/SP e região",
      periodo: "02/03/2026 a 11/12/2026",
    },
  },
  {
    nome: "Conecta Computação",
    descricaoCurta: "Comunicação digital e divulgação institucional dos cursos de BCC e BSI.",
    descricao: `Objetivo: implantar e fortalecer a comunicação digital e a divulgação institucional dos cursos de Bacharelado em Ciência da Computação e Bacharelado em Sistemas de Informação, por meio de conteúdos digitais, materiais gráficos e ações presenciais de divulgação. Com a recente atualização da identidade visual dos cursos, o projeto busca consolidá-la nos meios digitais e físicos, ampliando a visibilidade dos cursos junto à comunidade acadêmica e externa, especialmente estudantes do ensino médio e o público interessado em computação.

Plano de atividades:

1. Implantação da comunicação digital: criação e organização de perfis oficiais dos cursos nas redes sociais (Instagram e Facebook); diretrizes de linguagem, identidade visual e tipos de conteúdo; planejamento de postagens e campanhas institucionais.
2. Desenvolvimento de conteúdos digitais: cards informativos, vídeos curtos, depoimentos de egressos e docentes; divulgação de informações sobre os cursos, áreas de atuação, eventos e oportunidades acadêmicas.
3. Produção de materiais gráficos e multimídia: folders, banners, cartazes e vídeos institucionais de apresentação dos cursos, adequados para uso digital e impresso.`,
    edicao: {
      plano: "Conecta Computação (2026/1)",
      responsavel: "Andrea Carla Goncalves Vianna",
      vagas: 20,
      cargaHoraria: 60,
      horarios: ["Segunda-feira 08:00 - 12:00"],
      local: "Bauru/SP e região",
      periodo: "23/02/2026 a 10/07/2026",
    },
  },
  {
    nome: "Projeto Nest",
    descricaoCurta: "Plataforma para facilitar a rotina acadêmica de estudantes universitários.",
    descricao: `Atividades do projeto:

• Implementar compatibilidade com diferentes universidades e cursos, permitindo que a plataforma seja utilizada por um público mais amplo (atividade principal).
• Desenvolver novas funcionalidades voltadas às necessidades dos estudantes, com recursos que facilitem a rotina acadêmica.
• Reforçar a segurança da aplicação, com melhorias na proteção de dados, autenticação e confiabilidade do sistema.
• Realizar testes, correções e otimizações de desempenho para garantir estabilidade e qualidade.
• Realizar um teste piloto em uma universidade externa à Unesp, validando a compatibilidade e a usabilidade da plataforma em outro contexto institucional.`,
    edicao: {
      plano: "Projeto Nest (2026/2)",
      vagas: 8,
      cargaHoraria: 120,
      horarios: ["Quinta-feira 14:00 - 17:00", "Sábado 14:00 - 16:00"],
      local: "Bauru/SP e região",
      periodo: "17/08/2026 a 27/02/2027",
    },
  },
  {
    nome: "Unesp para Todos",
    descricaoCurta: "Site com material didático e banco de questões para estudantes de escolas públicas.",
    descricao: `Atividades do projeto:

• Levantamento de conteúdo (Química, Inglês, Física, Biologia, Geografia, Sociologia e História).
• Produção de material didático (resumos e questões comentadas).
• Design de UI/UX do site.
• Desenvolvimento front-end e back-end.
• Criação de banco de questões.
• Testes de usabilidade e ajustes.
• Divulgação (redes sociais e escolas públicas parceiras).
• Manutenção e atualização contínua do conteúdo, com revisão alternada dos conteúdos produzidos.
• Produção de relatórios parciais e finais do projeto.`,
    edicao: {
      plano: "Unesp para todos (2026/2)",
      vagas: 20,
      cargaHoraria: 150,
      horarios: ["Terça-feira 14:00 - 18:00", "Sábado 14:00 - 18:00"],
      local: "Bauru/SP e região",
      periodo: "17/08/2026 a 27/02/2027",
    },
  },
];

function montarDescricao(p: ProjetoSeed) {
  const e = p.edicao;
  const linhas = [
    `• Plano PROEC: ${e.plano}`,
    e.responsavel && `• Responsável: ${e.responsavel}`,
    e.vagas !== undefined && `• Vagas: ${e.vagas}`,
    e.cargaHoraria !== undefined && `• Carga horária: ${e.cargaHoraria}h`,
    e.horarios.length > 0 && `• Horários: ${e.horarios.join("; ")}`,
    `• Local: ${e.local}`,
    `• Período: ${e.periodo}`,
  ].filter(Boolean);
  return `${p.descricao}\n\nEdição de referência\n\n${linhas.join("\n")}`;
}

async function vincularLideres(projetoId: string, nome: string) {
  for (const email of LIDERES[nome] ?? []) {
    const usuario = await prisma.usuario.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!usuario) {
      console.warn(`  ! Líder ${email} não tem conta no SISUPA; pulado.`);
      continue;
    }
    await prisma.membro.upsert({
      where: { idUser_idProj: { idUser: usuario.id, idProj: projetoId } },
      update: { cargo: "Líder" },
      create: { idUser: usuario.id, idProj: projetoId, cargo: "Líder", admissao: new Date() },
    });
    console.log(`  + Líder: ${email}`);
  }
}

// ---- Membros fictícios (dados de teste) ----
// 5 por projeto; o primeiro de cada projeto é Líder. E-mails no domínio reservado .test,
// todos com a senha de teste abaixo.
const SENHA_TESTE = "sisupa-teste-2026";
const MEMBROS_POR_PROJETO = 5;

const PRIMEIROS_NOMES = [
  "Ana", "Bruno", "Carla", "Diego", "Eduarda", "Felipe", "Gabriela", "Henrique", "Isabela", "João",
  "Larissa", "Mateus", "Natália", "Otávio", "Paula", "Rafael", "Sabrina", "Thiago", "Vitória", "Lucas",
  "Mariana", "Gustavo", "Beatriz", "Leonardo", "Camila",
];
const SOBRENOMES = [
  "Almeida", "Barbosa", "Cardoso", "Duarte", "Esteves", "Ferreira", "Gomes", "Hashimoto", "Lima", "Moreira",
  "Nascimento", "Oliveira", "Pereira", "Queiroz", "Ribeiro", "Santos", "Teixeira", "Vasconcelos", "Yamamoto", "Zanetti",
  "Araújo", "Batista", "Castro", "Dias", "Fonseca", "Machado", "Nogueira", "Pacheco", "Rocha", "Siqueira",
];
const CARGOS = ["Desenvolvedor(a)", "Designer", "Comunicação", "Pesquisador(a)", "Monitor(a)", "Organização"];

// Cursos da Unesp Bauru; computação aparece mais vezes porque os projetos são da área
const CURSOS = [
  "Ciência da Computação", "Sistemas de Informação", "Ciência da Computação", "Sistemas de Informação",
  "Engenharia Elétrica", "Engenharia de Produção", "Engenharia Mecânica", "Engenharia Civil",
  "Design", "Matemática", "Física", "Jornalismo", "Relações Públicas", "Arquitetura e Urbanismo",
  "Licenciatura em Química", "Ciências Biológicas", "Psicologia", "Rádio, TV e Internet",
];

// Preenche o curso de todo usuário que ainda não tem um (fictícios e já existentes)
async function preencherCursos() {
  const semCurso = await prisma.usuario.findMany({
    where: { curso: null },
    select: { id: true },
    orderBy: { email: "asc" },
  });
  for (const [i, u] of semCurso.entries()) {
    await prisma.usuario.update({ where: { id: u.id }, data: { curso: CURSOS[(i * 7) % CURSOS.length] } });
  }
  console.log(`${semCurso.length} usuário(s) receberam curso.`);
}

function slug(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// Nome e e-mail determinísticos para o i-ésimo membro fictício (0..74 → nomes únicos)
function membroFicticio(i: number) {
  const primeiro = PRIMEIROS_NOMES[i % PRIMEIROS_NOMES.length];
  const sobrenome = SOBRENOMES[Math.floor(i / PRIMEIROS_NOMES.length) * 10 + (i % 10)];
  return { nome: `${primeiro} ${sobrenome}`, email: `${slug(primeiro)}.${slug(sobrenome)}@sisupa.test` };
}

async function criarMembrosFicticios(projetoIds: string[]) {
  const senha = await bcryptjs.hash(SENHA_TESTE, 10);
  let i = 0;
  for (const projetoId of projetoIds) {
    for (let k = 0; k < MEMBROS_POR_PROJETO; k++, i++) {
      const { nome, email } = membroFicticio(i);
      const usuario = await prisma.usuario.upsert({
        where: { email },
        update: {},
        create: { nome, email, senha },
      });
      const cargo = k === 0 ? "Líder" : CARGOS[(i + k) % CARGOS.length];
      const admissao = new Date(Date.UTC(2025, 1, 3 + ((i * 37) % 540)));
      await prisma.membro.upsert({
        where: { idUser_idProj: { idUser: usuario.id, idProj: projetoId } },
        update: {},
        create: { idUser: usuario.id, idProj: projetoId, cargo, admissao },
      });
    }
  }
  console.log(`${i} membro(s) fictício(s) garantidos (${projetoIds.length} líderes).`);
}

async function main() {
  let criados = 0;
  const ids: string[] = [];
  for (const p of projetos) {
    const existente = await prisma.projeto.findFirst({
      where: { nome: { equals: p.nome, mode: "insensitive" } },
      select: { id: true },
    });

    let id = existente?.id;
    if (existente) {
      console.log(`= Já existe, pulado: ${p.nome}`);
    } else {
      const novo = await prisma.projeto.create({
        data: { nome: p.nome, descricaoCurta: p.descricaoCurta, descricao: montarDescricao(p) },
        select: { id: true },
      });
      id = novo.id;
      criados++;
      console.log(`+ Criado: ${p.nome}`);
    }
    await vincularLideres(id!, p.nome);
    ids.push(id!);
  }
  console.log(`\n${criados} projeto(s) criado(s), ${projetos.length - criados} já existia(m).`);
  await criarMembrosFicticios(ids);
  await preencherCursos();
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
