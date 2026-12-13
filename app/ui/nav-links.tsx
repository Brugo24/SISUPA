'use client'

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { 
    PresentationChartBarIcon, 
    CalendarDaysIcon, 
    ClipboardDocumentCheckIcon,
    ClipboardDocumentListIcon, 
    HomeIcon,
    ShieldCheckIcon
} from "@heroicons/react/24/outline";

const links = [
    {name:'Página inicial', href: '/inicial', icon: HomeIcon},
    {name:'Projetos', href: '/projetos', icon: PresentationChartBarIcon},
    {name:'Eventos', href: '/eventos', icon: CalendarDaysIcon},
    {name:'Inscrições abertas', href: '/vagas', icon: ClipboardDocumentListIcon},
];

export default function NavLinks({ isAdmin = false }: { isAdmin?: boolean }){ 
    const pathname = usePathname();
    const visibleLinks = isAdmin ? [...links, {name:'Administração', href: '/admin', icon: ShieldCheckIcon}] : links;
    return (
        <>
            {visibleLinks.map((link) => {
                const LinkIcon = link.icon
                return(
                    <Link
                        key={link.name}
                        href={link.href}
                        className={clsx('flex h-12 items-center text-base font-medium hover:bg-sky-100 dark:hover:bg-gray-800 pl-4',
                            {'bg-sky-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400': pathname.includes(link.href)}
                        )}
                    >
                        <LinkIcon className="w-6"/>
                        <p className="ml-2">{link.name}</p>
                    </Link>
                );
            })}
        </>
    )
}