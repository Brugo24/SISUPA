'use client'

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";

// Menu lateral para telas pequenas: botão no cabeçalho que abre a sidebar como gaveta.
// Fecha sozinho ao navegar (o menu só fica aberto na rota em que foi aberto).
export default function MobileNav({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [openAt, setOpenAt] = useState<string | null>(null);
    const open = openAt === pathname;

    return (
        <div className="md:hidden">
            <button
                type="button"
                onClick={() => setOpenAt(open ? null : pathname)}
                aria-label={open ? "Fechar menu" : "Abrir menu"}
                aria-expanded={open}
                className="-ml-2 mr-1 flex h-9 w-9 items-center justify-center rounded-full text-gray-600 hover:cursor-pointer hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
            >
                {open ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
            </button>

            {open && (
                <div className="fixed inset-x-0 bottom-0 top-14 z-40 flex">
                    <div className="w-64 max-w-[80%] shadow-xl">
                        {children}
                    </div>
                    <button
                        type="button"
                        aria-label="Fechar menu"
                        className="grow bg-black/50"
                        onClick={() => setOpenAt(null)}
                    />
                </div>
            )}
        </div>
    );
}
