'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const tabs = [
    { name: 'Usuários', href: '/admin/usuarios' },
    { name: 'Projetos', href: '/admin/projetos' },
    { name: 'Conteúdos', href: '/admin/conteudos' },
];

export default function AdminTabs() {
    const pathname = usePathname();
    return (
        <nav className="flex gap-1 border-b border-gray-200 dark:border-gray-800">
            {tabs.map((tab) => (
                <Link
                    key={tab.href}
                    href={tab.href}
                    className={clsx(
                        '-mb-px border-b-2 px-4 py-2 text-sm font-medium',
                        pathname.startsWith(tab.href)
                            ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                            : 'border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100',
                    )}
                >
                    {tab.name}
                </Link>
            ))}
        </nav>
    );
}
