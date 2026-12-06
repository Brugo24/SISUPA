'use server';

import { auth } from "@/auth";
import { prisma } from "./prisma";
import type { TipoNotificacao } from "./notifications";

async function usuarioLogado() {
  const session = await auth();
  return session?.user?.id ?? null;
}

// ---------------------------------------------------------------------------
// Seguir projeto (sino)
// ---------------------------------------------------------------------------

export async function estaSeguindo(projetoId: string): Promise<boolean> {
  const userId = await usuarioLogado();
  if (!userId) return false;
  const inscricao = await prisma.inscricao.findUnique({
    where: { usuarioId_projetoId: { usuarioId: userId, projetoId } },
    select: { usuarioId: true },
  });
  return !!inscricao;
}

// Liga/desliga o sino do projeto para o usuário logado
export async function alternarSeguirAction(projetoId: string): Promise<{ seguindo?: boolean; error?: string }> {
  const userId = await usuarioLogado();
  if (!userId) return { error: 'Entre na sua conta para ativar as notificações.' };

  try {
    const chave = { usuarioId_projetoId: { usuarioId: userId, projetoId } };
    const existente = await prisma.inscricao.findUnique({ where: chave, select: { usuarioId: true } });
    if (existente) {
      await prisma.inscricao.delete({ where: chave });
      return { seguindo: false };
    }
    const projeto = await prisma.projeto.findUnique({ where: { id: projetoId }, select: { id: true } });
    if (!projeto) return { error: 'Projeto não encontrado.' };
    await prisma.inscricao.create({ data: { usuarioId: userId, projetoId } });
    return { seguindo: true };
  } catch (error) {
    console.error(error);
    return { error: 'Não foi possível alterar as notificações. Tente novamente.' };
  }
}

// ---------------------------------------------------------------------------
// Central de notificações
// ---------------------------------------------------------------------------

export type NotificacaoItem = {
  id: string;
  tipo: TipoNotificacao;
  titulo: string;
  link: string;
  lida: boolean;
  criadaEm: Date;
  projetoNome: string;
};

export async function listarNotificacoesAction(): Promise<{ naoLidas: number; itens: NotificacaoItem[] }> {
  const userId = await usuarioLogado();
  if (!userId) return { naoLidas: 0, itens: [] };

  const [naoLidas, itens] = await Promise.all([
    prisma.notificacao.count({ where: { usuarioId: userId, lida: false } }),
    prisma.notificacao.findMany({
      where: { usuarioId: userId },
      orderBy: { criadaEm: 'desc' },
      take: 20,
      include: { projeto: { select: { nome: true } } },
    }),
  ]);

  return {
    naoLidas,
    itens: itens.map((n) => ({
      id: n.id,
      tipo: n.tipo as TipoNotificacao,
      titulo: n.titulo,
      link: n.link,
      lida: n.lida,
      criadaEm: n.criadaEm,
      projetoNome: n.projeto.nome,
    })),
  };
}

export async function marcarTodasLidasAction() {
  const userId = await usuarioLogado();
  if (!userId) return;
  await prisma.notificacao.updateMany({ where: { usuarioId: userId, lida: false }, data: { lida: true } });
}

export async function marcarLidaAction(id: string) {
  const userId = await usuarioLogado();
  if (!userId) return;
  await prisma.notificacao.updateMany({ where: { id, usuarioId: userId }, data: { lida: true } });
}
