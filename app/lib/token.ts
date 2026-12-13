import { createHmac, timingSafeEqual } from 'crypto';

// Tokens assinados (HMAC-SHA256) que carregam o e-mail e a expiração.
// Não precisam de tabela no banco: a assinatura garante que ninguém forjou o token.
// - Cadastro: uso único porque, depois de definida a senha, o usuário já existe.
// - Recuperação de senha: o token guarda uma "impressão" da senha atual,
//   então deixa de valer assim que a senha é trocada.

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hora

type Purpose = 'register' | 'reset';

type TokenPayload = {
  email: string;
  exp: number;
  purpose: Purpose;
  pw?: string; // só no 'reset'
};

function getSecret() {
  const secret = process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET;
  if (!secret) throw new Error('BETTER_AUTH_SECRET não configurado.');
  return secret;
}

function sign(data: string) {
  return createHmac('sha256', getSecret()).update(data).digest('base64url');
}

function createToken(payload: Omit<TokenPayload, 'exp'>) {
  const data = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + TOKEN_TTL_MS })).toString('base64url');
  return `${data}.${sign(data)}`;
}

function verifyToken(token: string | undefined | null, purpose: Purpose): TokenPayload | null {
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
    if (payload.purpose !== purpose || typeof payload.email !== 'string') return null;
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Cadastro
// ---------------------------------------------------------------------------

export function createRegisterToken(email: string) {
  return createToken({ email, purpose: 'register' });
}

export function verifyRegisterToken(token: string | undefined | null): string | null {
  return verifyToken(token, 'register')?.email ?? null;
}

// ---------------------------------------------------------------------------
// Recuperação de senha
// ---------------------------------------------------------------------------

// Impressão do hash da senha atual (não revela nada do hash, por causa do HMAC)
function senhaFingerprint(senhaHash: string) {
  return sign(`pw:${senhaHash}`).slice(0, 16);
}

export function createPasswordResetToken(email: string, senhaHash: string) {
  return createToken({ email, purpose: 'reset', pw: senhaFingerprint(senhaHash) });
}

// Devolve o e-mail se o token é válido para a senha atual do usuário
export function verifyPasswordResetToken(
  token: string | undefined | null,
  getSenhaAtual: (email: string) => Promise<string | null>,
): Promise<string | null> {
  const payload = verifyToken(token, 'reset');
  if (!payload?.pw) return Promise.resolve(null);
  return getSenhaAtual(payload.email).then((senha) =>
    senha && senhaFingerprint(senha) === payload.pw ? payload.email : null,
  );
}
