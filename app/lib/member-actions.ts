'use server';

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "./prisma";
import { CARGO_LIDER, PermissionError, isCargoLider, requireLeader } from "./permissions";
import type { FormState } from "./content-actions";

const cargoField = z
  .string()
  .trim()
  .min(1, 'Informe o cargo.')
  .max(50, 'Cargo muito longo.')
  .refine((cargo) => !isCargoLider(cargo), 'O cargo "Líder" é reservado para as contas de projeto.');

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

function toFormState(error: unknown): FormState {
  if (error instanceof PermissionError) return { error: error.message };
  console.error(error);
  return { error: 'Ocorreu um erro. Tente novamente.' };
}

// Busca o vínculo de um membro e impede mexer em contas de líder
async function findEditableMember(projetoId: string, userId: string) {
  const membro = await prisma.membro.findUnique({
    where: { idUser_idProj: { idUser: userId, idProj: projetoId } },
  });
  if (!membro) return { error: 'Membro não encontrado.' } as const;
  if (isCargoLider(membro.cargo)) return { error: 'Líderes só podem ser alterados pelo administrador do sistema.' } as const;
  return { membro } as const;
}

// Torna um usuário cadastrado membro do projeto, com um cargo
export async function adicionarMembroAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const projetoId = text(formData, 'projetoId');
  const parsed = z
    .object({
      email: z.string().trim().toLowerCase().email('Informe um e-mail válido.'),
      cargo: cargoField,
    })
    .safeParse({ email: text(formData, 'email'), cargo: text(formData, 'cargo') });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  try {
    await requireLeader(projetoId);

    const usuario = await prisma.usuario.findUnique({ where: { email: parsed.data.email }, select: { id: true } });
    if (!usuario) {
      return { error: 'Nenhum usuário com esse e-mail. A pessoa precisa se cadastrar no SISUPA primeiro.' };
    }

    const existente = await prisma.membro.findUnique({
      where: { idUser_idProj: { idUser: usuario.id, idProj: projetoId } },
    });
    if (existente) return { error: 'Esse usuário já é membro do projeto.' };

    await prisma.membro.create({
      data: { idUser: usuario.id, idProj: projetoId, cargo: parsed.data.cargo, admissao: new Date() },
    });
    revalidatePath(`/projetos/${projetoId}/members`);
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

export async function alterarCargoAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const projetoId = text(formData, 'projetoId');
  const userId = text(formData, 'userId');
  const cargo = cargoField.safeParse(text(formData, 'cargo'));
  if (!cargo.success) return { error: cargo.error.issues[0]?.message };

  try {
    await requireLeader(projetoId);
    const result = await findEditableMember(projetoId, userId);
    if ('error' in result) return { error: result.error };

    await prisma.membro.update({
      where: { idUser_idProj: { idUser: userId, idProj: projetoId } },
      data: { cargo: cargo.data },
    });
    revalidatePath(`/projetos/${projetoId}/members`);
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

export async function removerMembroAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const projetoId = text(formData, 'projetoId');
  const userId = text(formData, 'userId');

  try {
    await requireLeader(projetoId);
    const result = await findEditableMember(projetoId, userId);
    if ('error' in result) return { error: result.error };

    await prisma.membro.delete({
      where: { idUser_idProj: { idUser: userId, idProj: projetoId } },
    });
    revalidatePath(`/projetos/${projetoId}/members`);
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}

// O líder promove um membro a Líder também (o projeto passa a ter mais de um líder).
// Tirar alguém da liderança continua sendo só com o administrador do sistema.
export async function tornarLiderAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const projetoId = text(formData, 'projetoId');
  const userId = text(formData, 'userId');

  try {
    await requireLeader(projetoId);
    const result = await findEditableMember(projetoId, userId);
    if ('error' in result) return { error: result.error };

    await prisma.membro.update({
      where: { idUser_idProj: { idUser: userId, idProj: projetoId } },
      data: { cargo: CARGO_LIDER },
    });
    // O novo líder ganha os botões de edição em todo o site
    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (error) {
    return toFormState(error);
  }
}
