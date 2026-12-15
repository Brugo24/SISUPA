import { auth } from "@/auth";
import { prisma } from "@/app/lib/prisma";
import { isCargoLider } from "@/app/lib/permissions";
import SearchBar from "@/app/ui/searchbar";
import AdminPager from "@/app/ui/AdminPager";
import { AdminUserActions } from "@/app/ui/AdminActions";
import { UserCircleIcon } from "@heroicons/react/24/outline";

const POR_PAGINA = 20;

// RF22 - Gerenciar os usuários cadastrados
export default async function AdminUsuarios(props: { searchParams?: Promise<{ query?: string; page?: string }> }) {
    const params = await props.searchParams;
    const query = params?.query?.trim() || '';
    const page = Math.max(1, Number(params?.page) || 1);

    const where = query
        ? {
            OR: [
                { nome: { contains: query, mode: 'insensitive' as const } },
                { email: { contains: query, mode: 'insensitive' as const } },
                { curso: { contains: query, mode: 'insensitive' as const } },
            ],
        }
        : {};

    const [session, total, usuarios] = await Promise.all([
        auth(),
        prisma.usuario.count({ where }),
        prisma.usuario.findMany({
            where,
            select: {
                id: true, nome: true, email: true, curso: true, admin: true,
                membros: { select: { cargo: true, projeto: { select: { id: true, nome: true } } } },
            },
            orderBy: [{ admin: 'desc' }, { nome: 'asc' }],
            skip: (page - 1) * POR_PAGINA,
            take: POR_PAGINA,
        }),
    ]);
    const totalPages = Math.ceil(total / POR_PAGINA);

    return (
        <div className="space-y-4">
            <SearchBar placeholder="Pesquise por nome, e-mail ou curso..." />
            <p className="text-sm text-gray-500 dark:text-gray-400">
                {total} {total === 1 ? 'usuário encontrado' : 'usuários encontrados'}
            </p>

            {usuarios.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">Nenhum usuário encontrado.</p>
            ) : (
                <ul className="divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white dark:divide-gray-800 dark:border-gray-800 dark:bg-gray-900">
                    {usuarios.map((u) => (
                        <li key={u.id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center">
                            <div className="flex min-w-0 grow items-center gap-3">
                                <UserCircleIcon className="h-10 w-10 shrink-0 text-gray-400 dark:text-gray-500" />
                                <div className="min-w-0">
                                    <p className="flex items-center gap-2 font-semibold text-gray-900 dark:text-gray-100">
                                        <span className="truncate">{u.nome}</span>
                                        {u.admin && (
                                            <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                                                Admin
                                            </span>
                                        )}
                                    </p>
                                    <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                                        {[u.email, u.curso].filter(Boolean).join(' · ')}
                                    </p>
                                    {u.membros.length > 0 && (
                                        <p className="truncate text-xs text-gray-600 dark:text-gray-400">
                                            {u.membros
                                                .map((m) => `${m.projeto.nome} (${isCargoLider(m.cargo) ? 'Líder' : m.cargo})`)
                                                .join(' · ')}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <AdminUserActions
                                usuario={{ id: u.id, nome: u.nome, email: u.email, curso: u.curso, admin: u.admin }}
                                souEu={u.id === session?.user?.id}
                            />
                        </li>
                    ))}
                </ul>
            )}

            <AdminPager basePath="/admin/usuarios" params={{ query }} page={page} totalPages={totalPages} />
        </div>
    );
}
