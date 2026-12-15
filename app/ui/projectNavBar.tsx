'use client'
import clsx from "clsx"
import Link from "next/link"
import { usePathname } from "next/navigation"

export default function ProjectNavBar({id, logado = false} : {id: string, logado?: boolean}){
    const pathname = usePathname();
    
    const navlinks = [
        {nome: 'Apresentação', href: `/projetos/${id}/presentation`},
        {nome: 'Publicações', href: `/projetos/${id}/posts`},
        {nome: 'Eventos', href: `/projetos/${id}/events`},
        {nome: 'Mídia', href: `/projetos/${id}/media`},
        // A lista de membros (nomes e cursos de alunos) só aparece para quem está logado
        ...(logado ? [{nome: 'Membros', href: `/projetos/${id}/members`}] : []),
    ]

    
    return(
        <div className="flex flex-row mt-5 overflow-x-auto [&::-webkit-scrollbar]:hidden">
            {navlinks.map((link) => {
                return(
                    <Link href={link.href} key={link.nome} className={clsx('shrink-0 whitespace-nowrap m-1 sm:m-2 p-2 rounded-2xl',{'bg-blue-600 text-white' : pathname === link.href, 'bg-gray-300 dark:bg-gray-700' : pathname != link.href})}>{link.nome}</Link>
                )
            })}
        </div>
    )
}