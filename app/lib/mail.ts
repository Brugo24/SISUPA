import nodemailer from 'nodemailer';

// Configuração via variáveis de ambiente (.env):
//   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM
// Se o SMTP não estiver configurado, o link é exibido no console do servidor
// (útil em desenvolvimento).

function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;

  const port = Number(SMTP_PORT) || 587;
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

// Títulos e nomes vêm de usuários: escapa antes de colocar no HTML
function escapeHtml(texto: string) {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export type EmailNotificacao = {
  assunto: string;     // ex.: "Novo evento em CodeQuest"
  rotulo: string;      // ex.: "Novo evento"
  projetoNome: string;
  titulo: string;      // título do post/evento/processo
  link: string;        // URL absoluta do conteúdo
  linkProjeto: string; // URL absoluta do projeto (para desativar o sino)
  // Dados extras mostrados numa tabela (ex.: Data, Horário, Local, link de inscrição)
  detalhes?: DetalheEmail[];
};

export type DetalheEmail = { rotulo: string; valor: string; href?: string };

// Só links http(s) viram <a> (o link de inscrição é digitado pelo usuário)
function linkSeguro(href?: string) {
  return href && /^https?:\/\//i.test(href) ? href : undefined;
}

function detalhesHtml(detalhes: DetalheEmail[]) {
  if (detalhes.length === 0) return '';
  const linhas = detalhes.map((d) => {
    const href = linkSeguro(d.href);
    const valor = href
      ? `<a href="${escapeHtml(href)}" style="color: #2563eb; word-break: break-all;">${escapeHtml(d.valor)}</a>`
      : escapeHtml(d.valor);
    return `<tr>
            <td style="padding: 6px 12px 6px 0; color: #6b7280; font-size: 13px; white-space: nowrap; vertical-align: top;">${escapeHtml(d.rotulo)}</td>
            <td style="padding: 6px 0; font-size: 14px;">${valor}</td>
          </tr>`;
  });
  return `<table style="border-collapse: collapse; margin: 16px 0; width: 100%;">${linhas.join('')}</table>`;
}

function detalhesTexto(detalhes: DetalheEmail[]) {
  if (detalhes.length === 0) return '';
  return detalhes.map((d) => {
    const href = linkSeguro(d.href);
    return `${d.rotulo}: ${href && href !== d.valor ? `${d.valor} (${href})` : d.valor}`;
  }).join('\n') + '\n\n';
}

// Envia um e-mail separado para cada seguidor (ninguém vê o endereço dos outros)
export async function sendNotificationEmails(destinatarios: string[], n: EmailNotificacao) {
  if (destinatarios.length === 0) return;
  const transporter = getTransporter();
  if (!transporter) {
    console.warn(`[mail] SMTP não configurado. ${destinatarios.length} e-mail(s) de notificação não enviado(s): ${n.assunto}`);
    return;
  }

  const projeto = escapeHtml(n.projetoNome);
  const titulo = escapeHtml(n.titulo);
  const detalhes = n.detalhes ?? [];
  const text = `${n.rotulo} em ${n.projetoNome}:\n\n${n.titulo}\n\n${detalhesTexto(detalhes)}Veja em: ${n.link}\n\n` +
    `Você recebe este e-mail porque ativou as notificações de ${n.projetoNome} no SISUPA. ` +
    `Para parar, desative o sino na página do projeto: ${n.linkProjeto}`;
  const html = `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #111827;">
        <p style="margin-bottom: 4px; font-size: 13px; color: #2563eb; font-weight: 600;">${escapeHtml(n.rotulo)} · ${projeto}</p>
        <h2 style="margin-top: 0;">${titulo}</h2>
        ${detalhesHtml(detalhes)}
        <p style="margin: 24px 0;">
          <a href="${n.link}" style="background: #2563eb; color: #fff; padding: 12px 20px; border-radius: 12px; text-decoration: none; font-weight: 600;">
            Ver no SISUPA
          </a>
        </p>
        <p style="font-size: 12px; color: #6b7280;">
          Você recebe este e-mail porque ativou as notificações de <strong>${projeto}</strong> no SISUPA.
          Para parar, desative o sino na <a href="${n.linkProjeto}" style="color: #6b7280;">página do projeto</a>.
        </p>
      </div>
    `;

  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  // Em lotes pequenos para não estourar o limite de conexões do servidor SMTP
  const LOTE = 5;
  let falhas = 0;
  for (let i = 0; i < destinatarios.length; i += LOTE) {
    const resultados = await Promise.allSettled(
      destinatarios.slice(i, i + LOTE).map((to) => transporter.sendMail({ from, to, subject: n.assunto, text, html })),
    );
    for (const r of resultados) {
      if (r.status === 'rejected') {
        falhas++;
        console.error('[mail] Falha ao enviar notificação:', r.reason);
      }
    }
  }
  if (falhas) console.warn(`[mail] ${falhas} de ${destinatarios.length} e-mail(s) de notificação falharam.`);
}

export async function sendSetPasswordEmail(to: string, link: string) {
  const transporter = getTransporter();

  if (!transporter) {
    console.warn(`[mail] SMTP não configurado. Link de criação de senha para ${to}:\n${link}`);
    return;
  }

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: 'SISUPA - Crie sua senha',
    text: `Olá!\n\nRecebemos uma solicitação de cadastro no SISUPA com este e-mail.\nPara criar sua senha, acesse o link abaixo (válido por 1 hora):\n\n${link}\n\nSe você não solicitou, ignore este e-mail.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #111827;">
        <h2 style="margin-bottom: 8px;">Crie sua senha</h2>
        <p>Recebemos uma solicitação de cadastro no <strong>SISUPA</strong> com este e-mail.</p>
        <p>Clique no botão abaixo para definir sua senha. O link é válido por 1 hora.</p>
        <p style="margin: 24px 0;">
          <a href="${link}" style="background: #2563eb; color: #fff; padding: 12px 20px; border-radius: 12px; text-decoration: none; font-weight: 600;">
            Criar senha
          </a>
        </p>
        <p style="font-size: 12px; color: #6b7280;">Se o botão não funcionar, copie e cole este endereço no navegador:<br>${link}</p>
        <p style="font-size: 12px; color: #6b7280;">Se você não solicitou este cadastro, ignore este e-mail.</p>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail(to: string, link: string) {
  const transporter = getTransporter();

  if (!transporter) {
    console.warn(`[mail] SMTP não configurado. Link de recuperação de senha para ${to}:\n${link}`);
    return;
  }

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: 'SISUPA - Redefina sua senha',
    text: `Olá!\n\nRecebemos um pedido para redefinir a senha da sua conta no SISUPA.\nPara escolher uma nova senha, acesse o link abaixo (válido por 1 hora e só pode ser usado uma vez):\n\n${link}\n\nSe você não pediu, ignore este e-mail: sua senha continua a mesma.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #111827;">
        <h2 style="margin-bottom: 8px;">Redefina sua senha</h2>
        <p>Recebemos um pedido para redefinir a senha da sua conta no <strong>SISUPA</strong>.</p>
        <p>Clique no botão abaixo para escolher uma nova senha. O link é válido por 1 hora e só pode ser usado uma vez.</p>
        <p style="margin: 24px 0;">
          <a href="${link}" style="background: #2563eb; color: #fff; padding: 12px 20px; border-radius: 12px; text-decoration: none; font-weight: 600;">
            Redefinir senha
          </a>
        </p>
        <p style="font-size: 12px; color: #6b7280;">Se o botão não funcionar, copie e cole este endereço no navegador:<br>${link}</p>
        <p style="font-size: 12px; color: #6b7280;">Se você não pediu, ignore este e-mail: sua senha continua a mesma.</p>
      </div>
    `,
  });
}

// Cadastro pedido com um e-mail que já tem conta: avisa só o dono do e-mail,
// sem revelar na tela que a conta existe
export async function sendAccountExistsEmail(to: string, loginLink: string, resetLink: string) {
  const transporter = getTransporter();

  if (!transporter) {
    console.warn(`[mail] SMTP não configurado. Aviso de conta existente para ${to}:\nEntrar: ${loginLink}\nRecuperar senha: ${resetLink}`);
    return;
  }

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: 'SISUPA - Você já tem uma conta',
    text: `Olá!\n\nRecebemos um pedido de cadastro no SISUPA com este e-mail, mas ele já tem uma conta.\n\nPara entrar, acesse:\n${loginLink}\n\nSe esqueceu a senha, peça uma nova em:\n${resetLink}\n\nSe você não fez esse pedido, ignore este e-mail: nada foi alterado na sua conta.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #111827;">
        <h2 style="margin-bottom: 8px;">Você já tem uma conta</h2>
        <p>Recebemos um pedido de cadastro no <strong>SISUPA</strong> com este e-mail, mas ele já tem uma conta.</p>
        <p style="margin: 24px 0;">
          <a href="${loginLink}" style="background: #2563eb; color: #fff; padding: 12px 20px; border-radius: 12px; text-decoration: none; font-weight: 600;">
            Entrar
          </a>
        </p>
        <p>Esqueceu a senha? <a href="${resetLink}" style="color: #2563eb;">Recupere sua senha</a>.</p>
        <p style="font-size: 12px; color: #4b5563;">Se você não fez esse pedido, ignore este e-mail: nada foi alterado na sua conta.</p>
      </div>
    `,
  });
}
