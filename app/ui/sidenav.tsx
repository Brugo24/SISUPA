//Inserir a logo!!!!!

import NavLinks from "./nav-links";
import { ArrowLeftStartOnRectangleIcon, ArrowRightEndOnRectangleIcon, UserCircleIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { logoutAction } from "../lib/actions";

type SideNavProps = {
    user?: { name?: string | null; email?: string | null } | null;
    isAdmin?: boolean;
};

export default function SideNav({ user, isAdmin = false }: SideNavProps){
    return(
        <div className="flex h-full flex-col py-4 border-gray-200 dark:border-gray-800 border-r bg-white dark:bg-gray-950">
            <div className="flex grow flex-col justify-between">
                <NavLinks isAdmin={isAdmin} />
                <div className="h-auto w-full grow rounded-md bg-gray-50 dark:bg-gray-950"></div>
                {user ? (
                    <>
                    <div className="flex items-center gap-2 px-4 py-3">
                        <UserCircleIcon className="w-10 shrink-0 text-gray-500 dark:text-gray-400"/>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">{user.name}</p>
                            <p className="truncate text-xs text-gray-500 dark:text-gray-400" title={user.email ?? undefined}>{user.email}</p>
                        </div>
                    </div>
                    <form action={logoutAction}>
                        <button
                            type="submit"
                            className="flex h-12 w-full items-center text-base font-medium hover:bg-sky-100 dark:hover:bg-gray-800 hover:cursor-pointer pl-4"
                        >
                            <ArrowLeftStartOnRectangleIcon  className="w-6"/>
                            <p className="ml-2">Sair</p>
                        </button>
                    </form>
                    </>
                ) : (
                    // Visitante: convite para entrar ou criar conta
                    <div className="space-y-2 px-4 py-3">
                        <p className="text-xs text-gray-500 dark:text-gray-400">Entre para seguir projetos, receber notificações e ver os processos seletivos.</p>
                        <Link href="/login" className="flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700">
                            <ArrowRightEndOnRectangleIcon className="w-5" />
                            Entrar
                        </Link>
                        <Link href="/register" className="flex h-10 items-center justify-center rounded-xl border border-gray-300 text-sm font-medium hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800">
                            Criar conta
                        </Link>
                    </div>
                )}
            </div>
        </div>

    )
}
