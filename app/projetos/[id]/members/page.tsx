import { prisma } from "@/app/lib/prisma";
import { getLeaderProjects, isCargoLider } from "@/app/lib/permissions";
import { AddMemberForm, MemberRowActions } from "@/app/ui/MemberManagement";
import { UserCircleIcon } from "@heroicons/react/24/outline";

export default async function MembrosDoProjeto({params} : {params : Promise<{id : string}>}){
    const id = (await params).id;

    const [membros, leaderProjects] = await Promise.all([
        prisma.membro.findMany({
            where: { idProj: id },
            include: { usuario: { select: { id: true, nome: true, email: true } } },
            orderBy: { admissao: 'asc' },
        }),
        getLeaderProjects(),
    ]);
    const isLeader = leaderProjects.some((p) => p.id === id);

    // A conta do projeto (líder) não aparece como "membro" comum na lista
    const membrosComuns = membros.filter((m) => !isCargoLider(m.cargo));

    return(
        <div className="space-y-4 p-4">
            {isLeader && <AddMemberForm projetoId={id} />}

            {membrosComuns.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">Este projeto ainda não tem membros.</p>
            ) : (
                <ul className="divide-y divide-gray-200 dark:divide-gray-800 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                    {membrosComuns.map((m) => (
                        <li key={m.idUser} className="flex items-center gap-3 px-4 py-3">
                            <UserCircleIcon className="h-10 w-10 shrink-0 text-gray-400 dark:text-gray-500" />
                            <div className="min-w-0 grow">
                                <p className="truncate font-semibold text-gray-900 dark:text-gray-100">{m.usuario.nome}</p>
                                <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                                    {m.cargo}
                                    {isLeader && <> · {m.usuario.email}</>}
                                </p>
                                <p className="text-xs text-gray-400 dark:text-gray-500">
                                    Membro desde {m.admissao.toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                                </p>
                            </div>
                            {isLeader && (
                                <MemberRowActions projetoId={id} userId={m.idUser} cargo={m.cargo} nome={m.usuario.nome} />
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
