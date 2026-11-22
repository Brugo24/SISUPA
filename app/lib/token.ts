import { createHmac, timingSafeEqual } from 'crypto';

// Token assinado (HMAC-SHA256) que carrega o e-mail e a expiração.
// Não precisa de tabela no banco: a assinatura garante que ninguém forjou o token
// e o uso único é garantido porque, depois de definida a senha, o usuário já existe.

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hora

type TokenPayload = {
  email: string;
  exp: number;
  purpose: 'register';
};

function getSecret() {
  const secret = process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET;
  if (!secret) throw new Error('BETTER_AUTH_SECRET não configurado.');
  return secret;
}

function sign(data: string) {
  return createHmac('sha256', getSecret()).update(data).digest('base64url');
}

export function createRegisterToken(email: string) {
  const payload: TokenPayload = {
    email,
    exp: Date.now() + TOKEN_TTL_MS,
    purpose: 'register',
  };
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${data}.${sign(data)}`;
}

export function verifyRegisterToken(token: string | undefined | null): string | null {
  if (!token) return null;
  const [data, signature] = token.split('.');
  if (!data || !signature) return null;

  const expected = Buffer.from(sign(data));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString()) as TokenPayload;
    if (payload.purpose !== 'register' || typeof payload.email !== 'string') return null;
    if (Date.now() > payload.exp) return null;
    return payload.email;
  } catch {
    return null;
  }
}
