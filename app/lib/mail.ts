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
