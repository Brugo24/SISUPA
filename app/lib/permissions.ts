import { auth } from "@/auth";
import { prisma } from "./prisma";

// Cargo das contas de projeto. Essas contas são criadas direto no banco
// (Membro com cargo "Líder") e são as únicas que podem publicar e gerenciar membros.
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

export type LeaderProject = { id: string; nome: string };

// Projetos que o usuário logado lidera
export async function getLeaderProjects(): Promise<LeaderProject[]> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return [];

  try {
    const memberships = await prisma.membro.findMany({
      where: { idUser: userId, ...filtroCargoLider },
      select: { projeto: { select: { id: true, nome: true } } },
    });
    return memberships.map((m) => m.projeto);
  } catch (error) {
    // Usado no layout raiz: se o banco falhar, só esconde os botões de líder em vez de derrubar a página.
    // As actions continuam bloqueadas, porque usam requireLeader().
    console.error('Falha ao buscar projetos liderados:', error);
    return [];
  }
}

// Lança erro se o usuário logado não for líder do projeto
export async function requireLeader(projetoId: string | null | undefined) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId || !projetoId) throw new PermissionError();

  const membership = await prisma.membro.findFirst({
    where: { idUser: userId, idProj: projetoId, ...filtroCargoLider },
    select: { idUser: true },
  });
  if (!membership) throw new PermissionError();
  return userId;
}

export class PermissionError extends Error {
  constructor() {
    super('Você não tem permissão para fazer isso neste projeto.');
  }
}
