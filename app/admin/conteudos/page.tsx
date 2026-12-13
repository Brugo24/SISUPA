import Link from "next/link";
import clsx from "clsx";
import { prisma } from "@/app/lib/prisma";
import SearchBar from "@/app/ui/searchbar";
import AdminPager from "@/app/ui/AdminPager";
import { AdminContentActions, type TipoConteudo } from "@/app/ui/AdminActions";

const POR_PAGINA = 20;

const TIPOS: { tipo: TipoConteudo; nome: string }[] = [
    { tipo: 'posts', nome: 'Publicações' },
    { tipo: 'eventos', nome: 'Eventos' },
    { tipo: 'processos', nome: 'Processos seletivos' },
];

const STATUS_LABEL: Record<string, string> = { PUBLICADO: 'Publicado', RASCUNHO: 'Rascunho', ARQUIVADO: 'Oculto' };

type Item = {
    id: string;
    titulo: string;
    projeto: { id: string; nome: string };
    data: Date;
    link: string;
    status?: string;
};

const contains = (query: string) => ({ contains: query, mode: 'insensitive' as const });
const projetoSelect = { select: { id: true, nome: true } };

// Busca uma página do tipo escolhido, do mais recente para o mais antigo.
// A pesquisa procura no título e no nome do projeto.
async function buscar(tipo: TipoConteudo, query: string, page: number): Promise<{ total: number; itens: Item[] }> {
    const paginacao = { skip: (page - 1) * POR_PAGINA, take: POR_PAGINA };
    const porProjeto = { projeto: { nome: contains(query) } };

    if (tipo === 'eventos') {
        const where = query ? { OR: [{ nome: contains(query) }, porProjeto] } : {};
        const [total, eventos] = await Promise.all([
            prisma.evento.count({ where }),
            prisma.evento.findMany({ where, include: { projeto: projetoSelect }, orderBy: { dataHora: 'desc' }, ...paginacao }),
        ]);
        return {
            total,
            itens: eventos.map((e) => ({ id: e.id, titulo: e.nome, projeto: e.projeto, data: e.dataHora, link: `/eventos/${e.id}` })),
        };
    }

    if (tipo === 'processos') {
        const where = query ? { OR: [{ titulo: contains(query) }, porProjeto] } : {};
        const [total, processos] = await Promise.all([
            prisma.processoSeletivo.count({ where }),
            prisma.processoSeletivo.findMany({ where, include: { projeto: projetoSelect }, orderBy: { postadoEm: 'desc' }, ...paginacao }),
        ]);
        return {
            total,
            itens: processos.map((p) => ({ id: p.id, titulo: p.titulo, projeto: p.projeto, data: p.postadoEm, link: `/vagas?query=${encodeURIComponent(p.titulo)}` })),
        };
    }

    const where = query ? { OR: [{ titulo: contains(query) }, porProjeto] } : {};
    const [total, posts] = await Promise.all([
        prisma.post.count({ where }),
        prisma.post.findMany({ where, include: { projeto: projetoSelect }, orderBy: { postadoEm: 'desc' }, ...paginacao }),
    ]);
    return {
        total,
        itens: posts.map((p) => ({
            id: p.id, titulo: p.titulo, projeto: p.projeto, data: p.postadoEm, link: `/projetos/${p.projetoId}/posts`, status: p.status,
        })),
    };
}

// RF23 - Moderar os conteúdos publicados
export default async function AdminConteudos(props: { searchParams?: Promise<{ tipo?: string; query?: string; page?: string }> }) {
    const params = await props.searchParams;
    const tipo: TipoConteudo = TIPOS.some((t) => t.tipo === params?.tipo) ? (params!.tipo as TipoConteudo) : 'posts';
    const query = params?.query?.trim() || '';
    const page = Math.max(1, Number(params?.page) || 1);

    const { total, itens } = await buscar(tipo, query, page);
    const totalPages = Math.ceil(total / POR_PAGINA);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
                {TIPOS.map((t) => (
                    <Link
                        key={t.tipo}
                        href={`/admin/conteudos?tipo=${t.tipo}`}
                        className={clsx(
                            'rounded-full px-3 py-1 text-sm font-medium',
                            t.tipo === tipo
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700',
                        )}
                    >
                        {t.nome}
                    </Link>
                ))}
            </div>

            {/* key: limpa o campo ao trocar de tipo */}
            <SearchBar key={tipo} placeholder="Pesquise pelo título ou pelo nome do projeto..." />
            <p className="text-sm text-gray-500 dark:text-gray-400">
                {total} {total === 1 ? 'item encontrado' : 'itens encontrados'}
            </p>

            {itens.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">Nada encontrado.</p>
            ) : (
                <ul className="divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white dark:divide-gray-800 dark:border-gray-800 dark:bg-gray-900">
                    {itens.map((item) => (
                        <li key={item.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
                            <div className="min-w-0 grow">
                                <p className="flex items-center gap-2 font-semibold text-gray-900 dark:text-gray-100">
                                    <Link href={item.link} className="truncate hover:underline">
                                        {item.titulo}
                                    </Link>
                                    {item.status && item.status !== 'PUBLICADO' && (
                                        <span className="shrink-0 rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                                            {STATUS_LABEL[item.status] ?? item.status}
                                        </span>
                                    )}
                                </p>
                                <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                                    <Link href={`/projetos/${item.projeto.id}`} className="hover:underline">{item.projeto.nome}</Link>
                                    {' · '}
                                    {item.data.toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                                </p>
                            </div>
                            <AdminContentActions tipo={tipo} id={item.id} titulo={item.titulo} status={item.status} />
                        </li>
                    ))}
                </ul>
            )}

            <AdminPager basePath="/admin/conteudos" params={{ tipo, query }} page={page} totalPages={totalPages} />
        </div>
    );
}
