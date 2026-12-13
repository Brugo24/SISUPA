import type { NextAuthConfig } from 'next-auth';

// Rotas acessíveis sem login (login, cadastro, criação e recuperação de senha)
const PUBLIC_ROUTES = ['/login', '/register', '/recuperar-senha'];

function isPublicRoute(pathname: string) {
  return PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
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
      const isPublic = isPublicRoute(nextUrl.pathname);

      if (isPublic) {
        // Já logado tentando acessar login/cadastro -> página inicial
        if (isLoggedIn) return Response.redirect(new URL('/inicial', nextUrl));
        return true;
      }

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
