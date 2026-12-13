import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/app/lib/prisma";
import { filtroCargoLider } from "@/app/lib/permissions";
import SearchBar from "@/app/ui/searchbar";
import AdminPager from "@/app/ui/AdminPager";
import { AdminLeaders, AdminProjectActions, NovoProjetoForm } from "@/app/ui/AdminActions";

const POR_PAGINA = 20;

// Criar e excluir projetos
export default async function AdminProjetos(props: { searchParams?: Promise<{ query?: string; page?: string }> }) {
    const params = await props.searchParams;
    const query = params?.query?.trim() || '';
    const page = Math.max(1, Number(params?.page) || 1);

    const where = query ? { nome: { contains: query, mode: 'insensitive' as const } } : {};
    const [total, projetos] = await Promise.all([
        prisma.projeto.count({ where }),
        prisma.projeto.findMany({
            where,
            select: {
                id: true, nome: true, foto: true, descricaoCurta: true,
                membros: { where: filtroCargoLider, select: { usuario: { select: { id: true, nome: true, email: true } } } },
                _count: { select: { membros: true, posts: true, eventos: true, processosSeletivos: true } },
            },
            orderBy: { nome: 'asc' },
            skip: (page - 1) * POR_PAGINA,
            take: POR_PAGINA,
        }),
    ]);
    const totalPages = Math.ceil(total / POR_PAGINA);

    return (
        <div className="space-y-4">
            <NovoProjetoForm />
            <SearchBar placeholder="Pesquise pelo nome do projeto..." />
            <p className="text-sm text-gray-500 dark:text-gray-400">
                {total} {total === 1 ? 'projeto encontrado' : 'projetos encontrados'}
            </p>

            {projetos.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">Nenhum projeto encontrado.</p>
            ) : (
                <ul className="divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white dark:divide-gray-800 dark:border-gray-800 dark:bg-gray-900">
                    {projetos.map((p) => (
                        <li key={p.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
                            <div className="flex min-w-0 grow items-start gap-3">
                                <Image
                                    src={p.foto || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.nome)}&background=0D8ABC&color=fff&size=64`}
                                    alt=""
                                    width={40}
                                    height={40}
                                    unoptimized
                                    className="size-10 shrink-0 rounded-full object-cover"
                                />
                                <div className="min-w-0">
                                    <Link href={`/projetos/${p.id}`} className="block truncate font-semibold text-gray-900 hover:underline dark:text-gray-100">
                                        {p.nome}
                                    </Link>
                                    <AdminLeaders projetoId={p.id} lideres={p.membros.map((m) => m.usuario)} />
                                    <p className="text-xs text-gray-400 dark:text-gray-500">
                                        {p._count.membros} membros · {p._count.posts} publicações · {p._count.eventos} eventos · {p._count.processosSeletivos} processos
                                    </p>
                                </div>
                            </div>
                            <AdminProjectActions id={p.id} nome={p.nome} />
                        </li>
                    ))}
                </ul>
            )}

            <AdminPager basePath="/admin/projetos" params={{ query }} page={page} totalPages={totalPages} />
        </div>
    );
}
