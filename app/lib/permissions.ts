import { cache } from "react";
import { auth } from "@/auth";
import { prisma } from "./prisma";

// ---------------------------------------------------------------------------
// Administrador do sistema (Usuario.admin)
// Pode tudo em qualquer projeto (moderação) e gerencia os usuários em /admin.
// ---------------------------------------------------------------------------

async function isAdminId(userId: string) {
  const usuario = await prisma.usuario.findUnique({ where: { id: userId }, select: { admin: true } });
  return !!usuario?.admin;
}

// O usuário logado é administrador? (uma consulta por requisição)
export const getIsAdmin = cache(async (): Promise<boolean> => {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return false;
  try {
    return await isAdminId(userId);
  } catch (error) {
    console.error('Falha ao verificar administrador:', error);
    return false;
  }
});

// Lança erro se o usuário logado não for administrador
export async function requireAdmin() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId || !(await isAdminId(userId))) throw new PermissionError();
  return userId;
}

// Cargo das contas de projeto. Essas contas são criadas direto no banco
// (Membro com cargo "Líder"), podem tudo no projeto e são as únicas que gerenciam membros e permissões.
export const CARGO_LIDER = 'Líder';

// Aceita "Líder" / "Lider" em qualquer caixa, caso alguém cadastre sem acento no banco
export const filtroCargoLider = {
  OR: [
    { cargo: { equals: 'Líder', mode: 'insensitive' as const } },
    { cargo: { equals: 'Lider', mode: 'insensitive' as const } },
  ],
};

export function isCargoLider(cargo: string) {
  return ['líder', 'lider'].includes(cargo.trim().toLowerCase());
}

// ---------------------------------------------------------------------------
// Permissões por cargo
// ---------------------------------------------------------------------------

import { PERMISSOES, type Permissao, type ProjectAccess } from "./permission-types";
export { PERMISSOES, PERMISSAO_LABEL, type Permissao, type ProjectAccess } from "./permission-types";

// Chave usada em PermissaoCargo.cargo para casar com Membro.cargo
export function normalizarCargo(cargo: string) {
  return cargo.trim().toLowerCase();
}

// Projetos do usuário logado, com as permissões de cada um
export async function getProjectAccess(): Promise<ProjectAccess[]> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return [];

  try {
    // Administrador: acesso de Líder em todos os projetos
    if (await getIsAdmin()) {
      const projetos = await prisma.projeto.findMany({ select: { id: true, nome: true }, orderBy: { nome: 'asc' } });
      return projetos.map((p) => ({ ...p, lider: true, permissoes: [...PERMISSOES] }));
    }

    const memberships = await prisma.membro.findMany({
      where: { idUser: userId },
      select: { cargo: true, projeto: { select: { id: true, nome: true } } },
    });
    if (memberships.length === 0) return [];

    const regras = await prisma.permissaoCargo.findMany({
      where: {
        OR: memberships
          .filter((m) => !isCargoLider(m.cargo))
          .map((m) => ({ projetoId: m.projeto.id, cargo: normalizarCargo(m.cargo) })),
      },
    });

    return memberships.map(({ cargo, projeto }) => {
      if (isCargoLider(cargo)) return { ...projeto, lider: true, permissoes: [...PERMISSOES] };
      const regra = regras.find((r) => r.projetoId === projeto.id && r.cargo === normalizarCargo(cargo));
      return { ...projeto, lider: false, permissoes: PERMISSOES.filter((p) => regra?.[p]) };
    });
  } catch (error) {
    // Usado no layout raiz: se o banco falhar, só esconde os botões em vez de derrubar a página.
    // As actions continuam bloqueadas, porque checam a permissão de novo.
    console.error('Falha ao buscar permissões do usuário:', error);
    return [];
  }
}

export type LeaderProject = { id: string; nome: string };

// Projetos que o usuário logado lidera
export async function getLeaderProjects(): Promise<LeaderProject[]> {
  return (await getProjectAccess()).filter((p) => p.lider).map(({ id, nome }) => ({ id, nome }));
}

// Projetos em que o usuário logado tem a permissão
export async function getProjectsWith(permissao: Permissao): Promise<string[]> {
  return (await getProjectAccess()).filter((p) => p.permissoes.includes(permissao)).map((p) => p.id);
}

// Lança erro se o usuário logado não for líder do projeto (o administrador sempre passa)
export async function requireLeader(projetoId: string | null | undefined) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId || !projetoId) throw new PermissionError();

  const membership = await prisma.membro.findFirst({
    where: { idUser: userId, idProj: projetoId, ...filtroCargoLider },
    select: { idUser: true },
  });
  if (!membership && !(await isAdminId(userId))) throw new PermissionError();
  return userId;
}

// Lança erro se o usuário logado não puder fazer `permissao` no projeto (Líder e administrador sempre podem)
export async function requirePermission(projetoId: string | null | undefined, permissao: Permissao) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId || !projetoId) throw new PermissionError();

  const membro = await prisma.membro.findUnique({
    where: { idUser_idProj: { idUser: userId, idProj: projetoId } },
    select: { cargo: true },
  });
  if (membro && isCargoLider(membro.cargo)) return userId;

  const regra = membro && await prisma.permissaoCargo.findUnique({
    where: { projetoId_cargo: { projetoId, cargo: normalizarCargo(membro.cargo) } },
  });
  if (regra?.[permissao]) return userId;
  if (await isAdminId(userId)) return userId;
  throw new PermissionError();
}

export class PermissionError extends Error {
  constructor() {
    super('Você não tem permissão para fazer isso neste projeto.');
  }
}
