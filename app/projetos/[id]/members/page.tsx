import { prisma } from "@/app/lib/prisma";
import { PERMISSOES, getLeaderProjects, isCargoLider, normalizarCargo } from "@/app/lib/permissions";
import { AddMemberForm, MemberRowActions } from "@/app/ui/MemberManagement";
import RolePermissionsForm, { type LinhaPermissao } from "@/app/ui/RolePermissionsForm";
import { UserCircleIcon } from "@heroicons/react/24/outline";

export default async function MembrosDoProjeto({params} : {params : Promise<{id : string}>}){
    const id = (await params).id;

    const [membros, leaderProjects, regras] = await Promise.all([
        prisma.membro.findMany({
            where: { idProj: id },
            include: { usuario: { select: { id: true, nome: true, email: true, curso: true } } },
            orderBy: { admissao: 'asc' },
        }),
        getLeaderProjects(),
        prisma.permissaoCargo.findMany({ where: { projetoId: id } }),
    ]);
    const isLeader = leaderProjects.some((p) => p.id === id);

    // Líderes aparecem primeiro, com selo, e sem as ações de editar/remover
    const lista = membros
        .map((m) => ({ ...m, lider: isCargoLider(m.cargo) }))
        .sort((a, b) => Number(b.lider) - Number(a.lider));

    // Uma linha por cargo usado no projeto (sem o Líder), com as permissões salvas
    const linhasPermissao: LinhaPermissao[] = [];
    for (const m of lista) {
        if (m.lider || linhasPermissao.some((l) => normalizarCargo(l.cargo) === normalizarCargo(m.cargo))) continue;
        const regra = regras.find((r) => r.cargo === normalizarCargo(m.cargo));
        linhasPermissao.push({
            cargo: m.cargo.trim(),
            permissoes: Object.fromEntries(PERMISSOES.map((p) => [p, !!regra?.[p]])) as LinhaPermissao['permissoes'],
        });
    }
    linhasPermissao.sort((a, b) => a.cargo.localeCompare(b.cargo, 'pt-BR'));

    return(
        <div className="space-y-4 p-4">
            {isLeader && <AddMemberForm projetoId={id} />}
            {isLeader && <RolePermissionsForm projetoId={id} linhas={linhasPermissao} />}

            {lista.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">Este projeto ainda não tem membros.</p>
            ) : (
                <ul className="divide-y divide-gray-200 dark:divide-gray-800 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                    {lista.map((m) => (
                        <li key={m.idUser} className="flex flex-wrap items-center gap-3 px-4 py-3">
                            <UserCircleIcon className="h-10 w-10 shrink-0 text-gray-400 dark:text-gray-500" />
                            <div className="min-w-0 grow">
                                <p className="flex items-center gap-2 font-semibold text-gray-900 dark:text-gray-100">
                                    <span className="truncate">{m.usuario.nome}</span>
                                    {m.lider && (
                                        <span className="shrink-0 rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-800 dark:bg-sky-900/50 dark:text-sky-200">
                                            Líder
                                        </span>
                                    )}
                                </p>
                                <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                                    {[!m.lider && m.cargo, m.usuario.curso, isLeader && m.usuario.email].filter(Boolean).join(' · ')}
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400">
                                    Membro desde {m.admissao.toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                                </p>
                            </div>
                            {isLeader && !m.lider && (
                                <MemberRowActions projetoId={id} userId={m.idUser} cargo={m.cargo} nome={m.usuario.nome} />
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
