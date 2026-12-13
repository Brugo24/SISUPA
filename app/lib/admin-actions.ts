'use server';

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "./prisma";
import { CARGO_LIDER, PermissionError, isCargoLider, requireAdmin } from "./permissions";
import type { FormState } from "./content-actions";

// Ações exclusivas do administrador do sistema (RF22 e RF23)

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

function toFormState(error: unknown): FormState {
  if (error instanceof PermissionError) return { error: 'Apenas administradores podem fazer isso.' };
  console.error(error);
  return { error: 'Ocorreu um erro. Tente novamente.' };
}

// ---------------------------------------------------------------------------
// RF22 - Gerenciar usuários cadastrados
// ---------------------------------------------------------------------------

const usuarioSchema = z.object({
  nome: z.string().trim().min(1, 'Informe o nome.').max(100, 'Nome muito longo.'),
  email: z.string().trim().toLowerCase().email('Informe um e-mail válido.'),
  curso: z.string().trim().max(100, 'Curso muito longo.'),
});

export async function atualizarUsuarioAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = text(formData, 'id');
  const parsed = usuarioSchema.safeParse({
    nome: text(formData, 'nome'),
    email: text(formData, 'email'),
    curso: text(formData, 'curso'),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  try {
    await requireAdmin();
    const outro = await prisma.usuario.findFirst({
      where: { email: { equals: parsed.data.email, mode: 'insensitive' }, id: { not: id } },
      select: { id: true },
    });
    if (outro) return { error: 'Já existe outro usuário com esse e-mail.' };

    await prisma.usuario.update({
      where: { id },
      data: { nome: parsed.data.nome, email: parsed.data.email, curso: parsed.data.curso || null },
    });
    revalidatePath('/admin/usuarios');
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

// Dá ou tira o papel de administrador (ninguém tira o próprio)
export async function definirAdminAction(userId: string, admin: boolean): Promise<FormState> {
  try {
    const adminId = await requireAdmin();
    if (userId === adminId) return { error: 'Você não pode alterar o seu próprio papel de administrador.' };

    await prisma.usuario.update({ where: { id: userId }, data: { admin } });
    revalidatePath('/admin/usuarios');
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

// Exclui a conta e tudo o que é dela (vínculos com projetos, inscrições e notificações)
export async function excluirUsuarioAction(userId: string): Promise<FormState> {
  try {
    const adminId = await requireAdmin();
    if (userId === adminId) return { error: 'Você não pode excluir a sua própria conta por aqui.' };

    await prisma.$transaction([
      prisma.membro.deleteMany({ where: { idUser: userId } }),
      prisma.usuario.delete({ where: { id: userId } }),
    ]);
    revalidatePath('/admin/usuarios');
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

// ---------------------------------------------------------------------------
// RF23 - Moderar conteúdos publicados
// (excluir usa as actions de content-actions.ts, que liberam o administrador)
// ---------------------------------------------------------------------------

const statusPost = z.enum(['PUBLICADO', 'RASCUNHO', 'ARQUIVADO']);

// Ocultar uma publicação sem apagá-la: muda o status para ARQUIVADO (e volta para PUBLICADO)
export async function alterarStatusPostAction(id: string, status: string): Promise<FormState> {
  const parsed = statusPost.safeParse(status);
  if (!parsed.success) return { error: 'Status inválido.' };

  try {
    await requireAdmin();
    await prisma.post.update({ where: { id }, data: { status: parsed.data } });
    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

// ---------------------------------------------------------------------------
// Projetos: criar e excluir
// ---------------------------------------------------------------------------

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

// Arquivo de imagem opcional do formulário, guardado como data URL (igual aos posts)
async function imagemOpcional(formData: FormData, key: string): Promise<string | null | { error: string }> {
  const file = formData.get(key);
  if (!(file instanceof File) || file.size === 0) return null;
  if (!file.type.startsWith('image/')) return { error: 'Envie apenas arquivos de imagem.' };
  if (file.size > MAX_IMAGE_BYTES) return { error: 'Cada imagem pode ter no máximo 4 MB.' };
  return `data:${file.type};base64,${Buffer.from(await file.arrayBuffer()).toString('base64')}`;
}

const projetoSchema = z.object({
  nome: z.string().trim().min(1, 'Informe o nome do projeto.').max(100, 'Nome muito longo.'),
  descricaoCurta: z.string().trim().min(1, 'Informe a descrição curta.').max(200, 'Descrição curta muito longa (máx. 200 caracteres).'),
  contato: z.string().trim().max(200, 'Contato muito longo.'),
  emailLider: z.union([z.literal(''), z.string().trim().toLowerCase().email('Informe um e-mail válido para o líder.')]),
});

// Cria o projeto e, se informado, torna um usuário já cadastrado o Líder dele
export async function criarProjetoAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = projetoSchema.safeParse({
    nome: text(formData, 'nome'),
    descricaoCurta: text(formData, 'descricaoCurta'),
    contato: text(formData, 'contato'),
    emailLider: text(formData, 'emailLider'),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { nome, descricaoCurta, contato, emailLider } = parsed.data;

  try {
    await requireAdmin();

    const [foto, banner] = await Promise.all([imagemOpcional(formData, 'foto'), imagemOpcional(formData, 'banner')]);
    for (const img of [foto, banner]) if (img && typeof img === 'object') return img;

    let liderId: string | null = null;
    if (emailLider) {
      const lider = await prisma.usuario.findFirst({
        where: { email: { equals: emailLider, mode: 'insensitive' } },
        select: { id: true },
      });
      if (!lider) return { error: 'Nenhum usuário com o e-mail do líder. A pessoa precisa se cadastrar no SISUPA primeiro.' };
      liderId = lider.id;
    }

    await prisma.projeto.create({
      data: {
        nome,
        descricaoCurta,
        contato: contato || null,
        foto: foto as string | null,
        banner: banner as string | null,
        ...(liderId ? { membros: { create: { idUser: liderId, cargo: CARGO_LIDER, admissao: new Date() } } } : {}),
      },
    });
    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

// Exclui o projeto com tudo o que é dele (publicações, eventos, processos, membros,
// permissões, seguidores e notificações)
export async function excluirProjetoAction(id: string): Promise<FormState> {
  try {
    await requireAdmin();
    await prisma.$transaction([
      prisma.post.deleteMany({ where: { projetoId: id } }),
      prisma.evento.deleteMany({ where: { projetoId: id } }),
      prisma.processoSeletivo.deleteMany({ where: { projetoId: id } }),
      prisma.membro.deleteMany({ where: { idProj: id } }),
      // permissao_cargo, inscricao e notificacao apagam em cascata
      prisma.projeto.delete({ where: { id } }),
    ]);
    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

// ---------------------------------------------------------------------------
// Líderes de projeto
// ---------------------------------------------------------------------------

// Torna um usuário cadastrado Líder do projeto (se já for membro, só troca o cargo)
export async function definirLiderAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const projetoId = text(formData, 'projetoId');
  const email = z.string().trim().toLowerCase().email('Informe um e-mail válido.').safeParse(text(formData, 'email'));
  if (!email.success) return { error: email.error.issues[0]?.message };

  try {
    await requireAdmin();
    const usuario = await prisma.usuario.findFirst({
      where: { email: { equals: email.data, mode: 'insensitive' } },
      select: { id: true },
    });
    if (!usuario) return { error: 'Nenhum usuário com esse e-mail. A pessoa precisa se cadastrar no SISUPA primeiro.' };

    const chave = { idUser_idProj: { idUser: usuario.id, idProj: projetoId } };
    const membro = await prisma.membro.findUnique({ where: chave, select: { cargo: true } });
    if (membro && isCargoLider(membro.cargo)) return { error: 'Esse usuário já é líder do projeto.' };

    await prisma.membro.upsert({
      where: chave,
      update: { cargo: CARGO_LIDER },
      create: { idUser: usuario.id, idProj: projetoId, cargo: CARGO_LIDER, admissao: new Date() },
    });
    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

// Tira o cargo de Líder: a pessoa continua no projeto com o cargo "Membro"
export async function removerLiderAction(projetoId: string, userId: string): Promise<FormState> {
  try {
    await requireAdmin();
    const chave = { idUser_idProj: { idUser: userId, idProj: projetoId } };
    const membro = await prisma.membro.findUnique({ where: chave, select: { cargo: true } });
    if (!membro || !isCargoLider(membro.cargo)) return { error: 'Esse usuário não é líder do projeto.' };

    await prisma.membro.update({ where: chave, data: { cargo: 'Membro' } });
    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}
