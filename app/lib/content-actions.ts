'use server';

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "./prisma";
import { PermissionError, requirePermission } from "./permissions";
import { apagarNotificacoes, notificarSeguidores } from "./notifications";

// Estado devolvido pelas actions dos modais (usado com useActionState)
export type FormState = { ok?: boolean; error?: string };

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB por imagem
const MAX_IMAGES = 10;

// URLs que aceitamos manter de uma imagem já existente
function isAllowedImageUrl(url: unknown): url is string {
  return (
    typeof url === 'string' &&
    (url.startsWith('https://') || url.startsWith('http://') || url.startsWith('data:image/') || url.startsWith('/'))
  );
}

// Junta as imagens que o usuário manteve (campo `<name>__existentes`, JSON)
// com os arquivos novos enviados no campo `<name>`. Os arquivos viram data URLs.
async function collectImages(formData: FormData, name: string): Promise<string[]> {
  let kept: string[] = [];
  try {
    const parsed = JSON.parse((formData.get(`${name}__existentes`) as string) || '[]');
    if (Array.isArray(parsed)) kept = parsed.filter(isAllowedImageUrl);
  } catch {}

  const files = formData
    .getAll(name)
    .filter((f): f is File => f instanceof File && f.size > 0);

  const uploaded: string[] = [];
  for (const file of files) {
    if (!file.type.startsWith('image/')) throw new FormError('Envie apenas arquivos de imagem.');
    if (file.size > MAX_IMAGE_BYTES) throw new FormError('Cada imagem pode ter no máximo 4 MB.');
    const base64 = Buffer.from(await file.arrayBuffer()).toString('base64');
    uploaded.push(`data:${file.type};base64,${base64}`);
  }

  const all = [...kept, ...uploaded];
  if (all.length > MAX_IMAGES) throw new FormError(`Envie no máximo ${MAX_IMAGES} imagens.`);
  return all;
}

// Datas/horários são guardados em UTC com o "horário de parede" digitado
// (a exibição usa timeZone: 'UTC'), assim o valor não muda conforme o fuso do servidor.
const dateField = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida.');
const timeField = z.string().regex(/^\d{2}:\d{2}$/, 'Horário inválido.');
const utcDate = (date: string, time = '00:00') => new Date(`${date}T${time}:00Z`);

// Para os e-mails de notificação (mesmo "horário de parede" mostrado no site)
const dataExtenso = (d: Date) =>
  d.toLocaleDateString('pt-BR', { timeZone: 'UTC', weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
const hora = (d: Date) => d.toLocaleTimeString('pt-BR', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' });

class FormError extends Error {}

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

// Converte erros conhecidos em mensagem para o usuário
function toFormState(error: unknown): FormState {
  if (error instanceof PermissionError || error instanceof FormError) {
    return { error: error.message };
  }
  console.error(error);
  return { error: 'Ocorreu um erro ao salvar. Tente novamente.' };
}

function firstIssue(error: z.ZodError) {
  return { error: error.issues[0]?.message ?? 'Dados inválidos.' };
}

// ---------------------------------------------------------------------------
// Projeto (descrição curta e apresentação)
// ---------------------------------------------------------------------------

const projetoSchema = z.object({
  descricaoCurta: z.string().min(1, 'Informe a descrição curta.').max(200, 'Descrição curta muito longa (máx. 200 caracteres).'),
  descricao: z.string().max(200_000, 'Apresentação muito longa.'),
});

export async function salvarProjetoAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = projetoSchema.safeParse({
    descricaoCurta: text(formData, 'descricaoCurta'),
    descricao: text(formData, 'descricao'),
  });
  if (!parsed.success) return firstIssue(parsed.error);

  try {
    const id = text(formData, 'id');
    await requirePermission(id, 'apresentacao');
    await prisma.projeto.update({
      where: { id },
      data: { descricaoCurta: parsed.data.descricaoCurta, descricao: parsed.data.descricao || null },
    });
    // Cabeçalho (layout) e aba Apresentação de todas as páginas do projeto
    revalidatePath('/projetos/[id]', 'layout');
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

// Foto ou banner do projeto. Sem imagem no formulário = remover
// (volta ao avatar gerado ou ao banner padrão).
const imagemProjetoSchema = z.object({
  id: z.string().min(1, 'Projeto inválido.'),
  campo: z.enum(['foto', 'banner']),
});

export async function salvarImagemProjetoAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = imagemProjetoSchema.safeParse({ id: text(formData, 'id'), campo: text(formData, 'campo') });
  if (!parsed.success) return firstIssue(parsed.error);
  const { id, campo } = parsed.data;

  try {
    await requirePermission(id, 'apresentacao');
    const [imagem] = await collectImages(formData, 'imagem');
    await prisma.projeto.update({ where: { id }, data: { [campo]: imagem ?? null } });
    // A foto também aparece nos cards de eventos, processos e projetos
    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

// ---------------------------------------------------------------------------
// Publicações
// ---------------------------------------------------------------------------

const postSchema = z.object({
  titulo: z.string().min(1, 'Informe o título.').max(200, 'Título muito longo.'),
  corpo: z.string().min(1, 'Escreva o corpo da publicação.'),
  status: z.enum(['PUBLICADO', 'RASCUNHO', 'ARQUIVADO']),
});

export async function salvarPostAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = postSchema.safeParse({
    titulo: text(formData, 'titulo'),
    corpo: text(formData, 'corpo'),
    status: text(formData, 'status') || 'PUBLICADO',
  });
  if (!parsed.success) return firstIssue(parsed.error);

  try {
    const id = text(formData, 'id');
    const imagens = await collectImages(formData, 'imagens');
    const data = { ...parsed.data, imagens: imagens.length ? JSON.stringify(imagens) : null };

    if (id) {
      const post = await prisma.post.findUnique({ where: { id }, select: { projetoId: true, status: true } });
      if (!post) return { error: 'Publicação não encontrada.' };
      const autorId = await requirePermission(post.projetoId, 'publicacoes');
      await prisma.post.update({ where: { id }, data });
      // Rascunho/arquivado que passou a publicado conta como publicação nova
      if (post.status !== 'PUBLICADO' && data.status === 'PUBLICADO') {
        await notificarSeguidores({
          projetoId: post.projetoId, tipo: 'publicacao', refId: id, titulo: data.titulo,
          link: `/projetos/${post.projetoId}/posts`, autorId,
        });
      }
    } else {
      const projetoId = text(formData, 'projetoId');
      const autorId = await requirePermission(projetoId, 'publicacoes');
      const novo = await prisma.post.create({ data: { ...data, projetoId }, select: { id: true } });
      if (data.status === 'PUBLICADO') {
        await notificarSeguidores({
          projetoId, tipo: 'publicacao', refId: novo.id, titulo: data.titulo,
          link: `/projetos/${projetoId}/posts`, autorId,
        });
      }
    }
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

// ---------------------------------------------------------------------------
// Eventos
// ---------------------------------------------------------------------------

const eventoSchema = z.object({
  nome: z.string().min(1, 'Informe o nome do evento.').max(200, 'Nome muito longo.'),
  descricao: z.string().min(1, 'Informe a descrição.'),
  local: z.string().min(1, 'Informe o local.'),
  data: dateField,
  horario: timeField,
});

export async function salvarEventoAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = eventoSchema.safeParse({
    nome: text(formData, 'nome'),
    descricao: text(formData, 'descricao'),
    local: text(formData, 'local'),
    data: text(formData, 'data'),
    horario: text(formData, 'horario'),
  });
  if (!parsed.success) return firstIssue(parsed.error);
  const { data: dia, horario, ...rest } = parsed.data;

  try {
    const id = text(formData, 'id');
    const [banner] = await collectImages(formData, 'banner');
    const data = {
      ...rest,
      dataHora: utcDate(dia, horario),
      banner: banner ?? null,
    };

    if (id) {
      const evento = await prisma.evento.findUnique({ where: { id }, select: { projetoId: true } });
      if (!evento) return { error: 'Evento não encontrado.' };
      await requirePermission(evento.projetoId, 'eventos');
      await prisma.evento.update({ where: { id }, data });
    } else {
      const projetoId = text(formData, 'projetoId');
      const autorId = await requirePermission(projetoId, 'eventos');
      const novo = await prisma.evento.create({ data: { ...data, projetoId }, select: { id: true } });
      await notificarSeguidores({
        projetoId, tipo: 'evento', refId: novo.id, titulo: data.nome, link: `/eventos/${novo.id}`, autorId,
        detalhes: [
          { rotulo: 'Data', valor: dataExtenso(data.dataHora) },
          { rotulo: 'Horário', valor: hora(data.dataHora) },
          { rotulo: 'Local', valor: data.local },
        ],
      });
    }
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

// ---------------------------------------------------------------------------
// Processos seletivos
// ---------------------------------------------------------------------------

const processoSchema = z.object({
  titulo: z.string().min(1, 'Informe o título.').max(200, 'Título muito longo.'),
  descricao: z.string().min(1, 'Informe a descrição.'),
  inscricao: z.string().url('Informe um link de inscrição válido (começando com https://).'),
  dataLimite: dateField,
});

export async function salvarProcessoSeletivoAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = processoSchema.safeParse({
    titulo: text(formData, 'titulo'),
    descricao: text(formData, 'descricao'),
    inscricao: text(formData, 'inscricao'),
    dataLimite: text(formData, 'dataLimite'),
  });
  if (!parsed.success) return firstIssue(parsed.error);

  try {
    const id = text(formData, 'id');
    const [imagem] = await collectImages(formData, 'imagem');
    const data = {
      ...parsed.data,
      dataLimite: utcDate(parsed.data.dataLimite),
      imagem: imagem ?? null,
    };

    if (id) {
      const processo = await prisma.processoSeletivo.findUnique({ where: { id }, select: { projetoId: true } });
      if (!processo) return { error: 'Processo seletivo não encontrado.' };
      await requirePermission(processo.projetoId, 'processos');
      await prisma.processoSeletivo.update({ where: { id }, data });
    } else {
      const projetoId = text(formData, 'projetoId');
      const autorId = await requirePermission(projetoId, 'processos');
      const novo = await prisma.processoSeletivo.create({ data: { ...data, projetoId }, select: { id: true } });
      await notificarSeguidores({
        projetoId, tipo: 'processo', refId: novo.id, titulo: data.titulo, link: '/vagas', autorId,
        detalhes: [
          { rotulo: 'Inscrições até', valor: dataExtenso(data.dataLimite) },
          { rotulo: 'Link de inscrição', valor: data.inscricao, href: data.inscricao },
        ],
      });
    }
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

// ---------------------------------------------------------------------------
// Exclusão (mesma permissão de criar/editar)
// ---------------------------------------------------------------------------

// Os widgets de eventos e processos ficam no layout; recarrega tudo depois de excluir
function revalidarTudo() {
  revalidatePath('/', 'layout');
}

export async function excluirPostAction(id: string): Promise<FormState> {
  try {
    const post = await prisma.post.findUnique({ where: { id }, select: { projetoId: true } });
    if (!post) return { error: 'Publicação não encontrada.' };
    await requirePermission(post.projetoId, 'publicacoes');
    await prisma.post.delete({ where: { id } });
    await apagarNotificacoes(id);
    revalidarTudo();
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

export async function excluirEventoAction(id: string): Promise<FormState> {
  try {
    const evento = await prisma.evento.findUnique({ where: { id }, select: { projetoId: true } });
    if (!evento) return { error: 'Evento não encontrado.' };
    await requirePermission(evento.projetoId, 'eventos');
    await prisma.evento.delete({ where: { id } });
    await apagarNotificacoes(id);
    revalidarTudo();
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

export async function excluirProcessoSeletivoAction(id: string): Promise<FormState> {
  try {
    const processo = await prisma.processoSeletivo.findUnique({ where: { id }, select: { projetoId: true } });
    if (!processo) return { error: 'Processo seletivo não encontrado.' };
    await requirePermission(processo.projetoId, 'processos');
    await prisma.processoSeletivo.delete({ where: { id } });
    await apagarNotificacoes(id);
    revalidarTudo();
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}
