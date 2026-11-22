import SideNav from "./ui/sidenav";
import ThemeToggle from "./ui/ThemeToggle";
import { PermissionsProvider } from "./ui/PermissionsProvider";
import { auth } from "@/auth";
import { cookies } from "next/headers";
import { THEME_COOKIE, parseTheme } from "./lib/theme";
import { getLeaderProjects } from "./lib/permissions";
import "./globals.css";

export default async function RootLayout({children}:{children: React.ReactNode}) {
  const session = await auth();
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);
  const leaderProjects = session?.user ? await getLeaderProjects() : [];

  return (
    <html lang="pt-br" className={theme ?? undefined} data-color-mode={theme ?? undefined}>
      <body className="flex h-screen flex-col md:overflow-hidden">
            <header className="flex h-14 flex-none items-center justify-between border-b border-gray-200 bg-white px-6 dark:border-gray-800 dark:bg-gray-950">
              <p className="text-lg font-bold tracking-tight text-gray-900 dark:text-gray-100">
                SIS<span className="text-blue-600 dark:text-blue-400">UPA</span>
              </p>
              <ThemeToggle savedTheme={theme} />
            </header>

            <PermissionsProvider leaderProjects={leaderProjects}>
              <div className="flex flex-1 overflow-hidden">
                {/* A sidebar só aparece para quem está logado (login/cadastro ficam em tela cheia) */}
                {session?.user && (
                  <aside className="w-full flex-none md:w-64"> 
                      <SideNav user={session.user} />
                  </aside>
                )}
                <main className="grow md:overflow-y-auto">
                  {children}
                </main>
              </div>
            </PermissionsProvider>
      </body>
    </html>
  );
}
