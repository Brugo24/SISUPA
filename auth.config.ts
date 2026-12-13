import type { NextAuthConfig } from 'next-auth';

// Login, cadastro e recuperação de senha: só para quem NÃO está logado
const AUTH_ROUTES = ['/login', '/register', '/recuperar-senha'];

// Conteúdo aberto para visitantes (pessoas de fora da universidade):
// feed de publicações, projetos (menos a lista de membros) e eventos.
// Todo o resto (processos seletivos, administração...) exige login.
const PUBLIC_PATTERNS = [
  /^\/$/,
  /^\/inicial$/,
  /^\/projetos$/,
  /^\/projetos\/[^/]+(\/(presentation|posts|events|media))?$/,
  /^\/eventos(\/[^/]+)?$/,
];

function matches(pathname: string, routes: string[]) {
  return routes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export function isPublicPath(pathname: string) {
  return PUBLIC_PATTERNS.some((re) => re.test(pathname));
}

export const authConfig = {
  secret: process.env.BETTER_AUTH_SECRET,
  pages: {
    signIn: '/login',
  },
  callbacks: {
    // Usado pelo proxy.ts em toda requisição
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;

      if (matches(nextUrl.pathname, AUTH_ROUTES)) {
        // Já logado tentando acessar login/cadastro -> página inicial
        if (isLoggedIn) return Response.redirect(new URL('/inicial', nextUrl));
        return true;
      }

      if (isPublicPath(nextUrl.pathname)) return true;

      // Não logado -> página de login (com callbackUrl para voltar depois)
      return isLoggedIn;
    },
    // Expõe o id do usuário na sessão
    session({ session, token }) {
      if (token.sub && session.user) session.user.id = token.sub;
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
