//Inserir a logo!!!!!

import NavLinks from "./nav-links";
import { ArrowLeftStartOnRectangleIcon, UserCircleIcon } from "@heroicons/react/24/outline";
import { logoutAction } from "../lib/actions";

type SideNavProps = {
    user: { name?: string | null; email?: string | null };
    isAdmin?: boolean;
};

export default function SideNav({ user, isAdmin = false }: SideNavProps){
    return(
        <div className="flex h-full flex-col py-4 border-gray-200 dark:border-gray-800 border-r bg-white dark:bg-gray-950">
            <div className="flex grow flex-col justify-between">
                <NavLinks isAdmin={isAdmin} />
                <div className="h-auto w-full grow rounded-md bg-gray-50 dark:bg-gray-950"></div>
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
            </div>
        </div>

    )
}
