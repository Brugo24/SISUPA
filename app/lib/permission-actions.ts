'use server';

import { revalidatePath } from "next/cache";
import { prisma } from "./prisma";
import { PERMISSOES, PermissionError, isCargoLider, normalizarCargo, requireLeader } from "./permissions";
import type { FormState } from "./content-actions";

// Salva a tabela de permissões por cargo de um projeto (só o Líder).
// O form manda `cargo` repetido (um por linha) e checkboxes `<permissao>:<índice da linha>`.
export async function salvarPermissoesAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const projetoId = String(formData.get('projetoId') ?? '');

  try {
    await requireLeader(projetoId);

    // Mantém o índice original de cada linha antes de filtrar, para casar com os checkboxes
    const cargos = formData
      .getAll('cargo')
      .map((c, i) => ({ cargo: normalizarCargo(String(c)), i }))
      .filter(({ cargo }) => cargo && cargo.length <= 50 && !isCargoLider(cargo));

    await prisma.$transaction(
      cargos.map(({ cargo, i }) => {
        const valores = Object.fromEntries(PERMISSOES.map((p) => [p, formData.get(`${p}:${i}`) === 'on'])) as Record<
          (typeof PERMISSOES)[number],
          boolean
        >;
        return prisma.permissaoCargo.upsert({
          where: { projetoId_cargo: { projetoId, cargo } },
          update: valores,
          create: { projetoId, cargo, ...valores },
        });
      }),
    );

    // As permissões mudam botões em todo o app (layout raiz)
    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (error) {
    if (error instanceof PermissionError) return { error: error.message };
    console.error(error);
    return { error: 'Ocorreu um erro ao salvar as permissões. Tente novamente.' };
  }
}
