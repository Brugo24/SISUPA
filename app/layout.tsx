import Link from "next/link";
import SideNav from "./ui/sidenav";
import ThemeToggle from "./ui/ThemeToggle";
import MobileNav from "./ui/MobileNav";
import NotificationBell from "./ui/NotificationBell";
import { PermissionsProvider } from "./ui/PermissionsProvider";
import { auth } from "@/auth";
import { cookies } from "next/headers";
import { THEME_COOKIE, parseTheme } from "./lib/theme";
import { getIsAdmin, getProjectAccess } from "./lib/permissions";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    template: "%s | SISUPA",
    default: "SISUPA",
  },
  description:
    "SISUPA: sistema de divulgação dos projetos de extensão da universidade, com publicações, eventos e processos seletivos.",
};

export default async function RootLayout({children}:{children: React.ReactNode}) {
  const session = await auth();
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);
  const projectAccess = session?.user ? await getProjectAccess() : [];
  const isAdmin = session?.user ? await getIsAdmin() : false;

  return (
    <html lang="pt-br" className={theme ?? undefined} data-color-mode={theme ?? undefined}>
      <body className="flex h-dvh flex-col overflow-hidden">
            <header className="flex h-14 flex-none items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6 dark:border-gray-800 dark:bg-gray-950">
              <div className="flex items-center">
                <MobileNav>
                  <SideNav user={session?.user} isAdmin={isAdmin} />
                </MobileNav>
                <p className="text-lg font-bold tracking-tight text-gray-900 dark:text-gray-100">
                  SIS<span className="text-blue-600 dark:text-blue-400">UPA</span>
                </p>
              </div>
              <div className="flex items-center gap-1">
                {session?.user ? <NotificationBell /> : (
                  <Link href="/login" className="mr-1 rounded-xl bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700">
                    Entrar
                  </Link>
                )}
                <ThemeToggle savedTheme={theme} />
              </div>
            </header>

            <PermissionsProvider projectAccess={projectAccess}>
              <div className="flex flex-1 overflow-hidden">
                {/* Visitantes também veem a sidebar (publicações, projetos e eventos são públicos) */}
                <aside className="hidden w-64 flex-none md:block">
                    <SideNav user={session?.user} isAdmin={isAdmin} />
                </aside>
                <main className="min-w-0 grow overflow-y-auto">
                  {children}
                </main>
              </div>
            </PermissionsProvider>
      </body>
    </html>
  );
}
