'use client';

import { useActionState } from 'react';
import { ShieldCheckIcon } from '@heroicons/react/24/outline';
import { salvarPermissoesAction } from '../lib/permission-actions';
import type { FormState } from '../lib/content-actions';
import { PERMISSOES, PERMISSAO_LABEL, type Permissao } from '../lib/permission-types';
import { FormErrorMessage, SubmitButton, submitWithoutReset } from './formParts';

export type LinhaPermissao = { cargo: string; permissoes: Record<Permissao, boolean> };

const initialState: FormState = {};

// Tabela do Líder: o que cada cargo do projeto pode fazer
export default function RolePermissionsForm({ projetoId, linhas }: { projetoId: string; linhas: LinhaPermissao[] }) {
  const [state, formAction, pending] = useActionState(salvarPermissoesAction, initialState);

  return (
    <form
      onSubmit={submitWithoutReset(formAction)}
      className="space-y-3 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4"
    >
      <div className="flex items-center gap-2 font-semibold text-gray-900 dark:text-gray-100">
        <ShieldCheckIcon className="h-5 w-5" />
        Permissões por cargo
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Marque o que cada cargo pode fazer neste projeto. O Líder pode tudo; só ele gerencia membros e permissões.
      </p>
      <FormErrorMessage state={state} />
      {state.ok && !pending && <p className="text-sm text-green-700 dark:text-green-400">Permissões salvas.</p>}
      <input type="hidden" name="projetoId" value={projetoId} />

      {linhas.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">Adicione membros com algum cargo para definir permissões.</p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-600 dark:text-gray-400">
                  <th className="py-2 pr-3 font-medium">Cargo</th>
                  {PERMISSOES.map((p) => (
                    <th key={p} className="px-2 py-2 text-center font-medium">{PERMISSAO_LABEL[p]}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {linhas.map((linha, i) => (
                  <tr key={linha.cargo}>
                    <td className="py-2 pr-3 font-medium text-gray-900 dark:text-gray-100">
                      {linha.cargo}
                      <input type="hidden" name="cargo" value={linha.cargo} />
                    </td>
                    {PERMISSOES.map((p) => (
                      <td key={p} className="px-2 py-2 text-center">
                        <input
                          type="checkbox"
                          name={`${p}:${i}`}
                          defaultChecked={linha.permissoes[p]}
                          aria-label={`${linha.cargo}: ${PERMISSAO_LABEL[p]}`}
                          className="h-4 w-4 accent-blue-600 hover:cursor-pointer"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end">
            <SubmitButton pending={pending}>Salvar permissões</SubmitButton>
          </div>
        </>
      )}
    </form>
  );
}
