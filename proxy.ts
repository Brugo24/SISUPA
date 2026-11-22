import NextAuth from 'next-auth';
import { authConfig } from './auth.config';

// Proteção de rotas: a lógica de redirecionamento fica no callback `authorized` do auth.config.ts
export default NextAuth(authConfig).auth;

export const config = {
  // Roda em tudo, exceto rotas da API, arquivos internos do Next e arquivos estáticos
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|placeholder|.*\.(?:png|jpg|jpeg|svg|gif|webp|ico)$).*)'],
};
