import Link from "next/link";

// Paginação simples (Anterior / Próxima) que mantém os outros parâmetros da URL
export default function AdminPager({ basePath, params, page, totalPages }: {
    basePath: string;
    params: Record<string, string | undefined>;
    page: number;
    totalPages: number;
}) {
    if (totalPages <= 1) return null;

    const href = (p: number) => {
        const search = new URLSearchParams();
        for (const [k, v] of Object.entries(params)) if (v) search.set(k, v);
        search.set('page', String(p));
        return `${basePath}?${search.toString()}`;
    };
    const linkClass = 'rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800';

    return (
        <div className="flex items-center justify-center gap-3 text-sm">
            {page > 1 ? <Link href={href(page - 1)} className={linkClass}>Anterior</Link> : <span className={`${linkClass} opacity-40`}>Anterior</span>}
            <span className="text-gray-500 dark:text-gray-400">Página {page} de {totalPages}</span>
            {page < totalPages ? <Link href={href(page + 1)} className={linkClass}>Próxima</Link> : <span className={`${linkClass} opacity-40`}>Próxima</span>}
        </div>
    );
}
