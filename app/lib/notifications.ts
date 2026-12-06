import { prisma } from "./prisma";

// Uso interno das server actions (não é 'use server', então não vira endpoint público)

export type TipoNotificacao = 'publicacao' | 'evento' | 'processo';

// Cria uma notificação para cada seguidor do projeto (menos quem publicou)
export async function notificarSeguidores({ projetoId, tipo, refId, titulo, link, autorId }: {
  projetoId: string;
  tipo: TipoNotificacao;
  refId: string;
  titulo: string;
  link: string;
  autorId?: string;
}) {
  try {
    const seguidores = await prisma.inscricao.findMany({
      where: { projetoId, ...(autorId ? { usuarioId: { not: autorId } } : {}) },
      select: { usuarioId: true },
    });
    if (seguidores.length === 0) return;

    await prisma.notificacao.createMany({
      data: seguidores.map(({ usuarioId }) => ({ usuarioId, projetoId, tipo, refId, titulo, link })),
    });
  } catch (error) {
    // A publicação já foi salva; uma falha aqui não deve virar erro para quem publicou
    console.error('Falha ao criar notificações:', error);
  }
}

// Remove as notificações de um conteúdo excluído (para não apontarem para algo que não existe)
export async function apagarNotificacoes(refId: string) {
  await prisma.notificacao.deleteMany({ where: { refId } });
}
