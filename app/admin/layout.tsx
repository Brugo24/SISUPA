import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getIsAdmin } from "@/app/lib/permissions";
import AdminTabs from "@/app/ui/AdminTabs";

// Área do administrador do sistema. Para quem não é admin, a rota "não existe".
// (As actions checam de novo com requireAdmin.)
export const metadata: Metadata = {
    title: "Administração",
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    if (!(await getIsAdmin())) notFound();

    return (
        <div className="mx-auto max-w-5xl space-y-4 p-4 sm:p-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Administração</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Gerencie usuários e projetos e modere os conteúdos publicados.</p>
            </div>
            <AdminTabs />
            {children}
        </div>
    );
}
