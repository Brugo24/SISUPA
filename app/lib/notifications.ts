import { after } from "next/server";
import { prisma } from "./prisma";
import { getBaseUrl } from "./base-url";
import { sendNotificationEmails, type DetalheEmail } from "./mail";

// Uso interno das server actions (não é 'use server', então não vira endpoint público)

export type TipoNotificacao = 'publicacao' | 'evento' | 'processo';

const ROTULO: Record<TipoNotificacao, string> = {
  publicacao: 'Nova publicação',
  evento: 'Novo evento',
  processo: 'Novo processo seletivo',
};

// Cria uma notificação para cada seguidor do projeto (menos quem publicou)
// e envia um e-mail para cada um depois que a resposta já foi entregue.
export async function notificarSeguidores({ projetoId, tipo, refId, titulo, link, autorId, detalhes = [] }: {
  projetoId: string;
  tipo: TipoNotificacao;
  refId: string;
  titulo: string;
  link: string;
  autorId?: string;
  // Só para o e-mail (data, horário, links...). Links que começam com "/" ganham o domínio do site.
  detalhes?: DetalheEmail[];
}) {
  try {
    const seguidores = await prisma.inscricao.findMany({
      where: { projetoId, ...(autorId ? { usuarioId: { not: autorId } } : {}) },
      select: { usuarioId: true, usuario: { select: { email: true } } },
    });
    if (seguidores.length === 0) return;

    await prisma.notificacao.createMany({
      data: seguidores.map(({ usuarioId }) => ({ usuarioId, projetoId, tipo, refId, titulo, link })),
    });

    // Lido agora, enquanto a requisição ainda existe
    const baseUrl = await getBaseUrl();
    const emails = seguidores.map((s) => s.usuario.email);

    // Não atrasa quem publicou: o envio roda depois da resposta
    after(async () => {
      try {
        const projeto = await prisma.projeto.findUnique({ where: { id: projetoId }, select: { nome: true } });
        const projetoNome = projeto?.nome ?? 'um projeto';
        await sendNotificationEmails(emails, {
          assunto: `${ROTULO[tipo]} em ${projetoNome}: ${titulo}`,
          rotulo: ROTULO[tipo],
          projetoNome,
          titulo,
          link: `${baseUrl}${link}`,
          linkProjeto: `${baseUrl}/projetos/${projetoId}/presentation`,
          detalhes: detalhes.map((d) => {
            const absoluto = (v?: string) => (v?.startsWith('/') ? `${baseUrl}${v}` : v);
            return { ...d, valor: absoluto(d.valor)!, href: absoluto(d.href) };
          }),
        });
      } catch (error) {
        console.error('Falha ao enviar e-mails de notificação:', error);
      }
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
