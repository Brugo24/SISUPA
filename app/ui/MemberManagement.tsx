'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { CheckIcon, StarIcon, TrashIcon, UserPlusIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { adicionarMembroAction, alterarCargoAction, removerMembroAction, tornarLiderAction } from '../lib/member-actions';
import type { FormState } from '../lib/content-actions';
import { FormErrorMessage, SubmitButton, inputClass, labelClass, submitWithoutReset } from './formParts';
import EditButton from './EditButton';

const initialState: FormState = {};

// Formulário do líder para tornar um usuário cadastrado membro do projeto
export function AddMemberForm({ projetoId }: { projetoId: string }) {
  const [state, formAction, pending] = useActionState(adicionarMembroAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  // Limpa o formulário depois de adicionar
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form
      ref={formRef}
      onSubmit={submitWithoutReset(formAction)}
      className="space-y-3 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4"
    >
      <div className="flex items-center gap-2 font-semibold text-gray-900 dark:text-gray-100">
        <UserPlusIcon className="h-5 w-5" />
        Adicionar membro
      </div>
      <FormErrorMessage state={state} />
      {state.ok && (
        <p className="text-sm text-green-700 dark:text-green-400">Membro adicionado.</p>
      )}
      <input type="hidden" name="projetoId" value={projetoId} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[2fr_1fr_auto] sm:items-end">
        <div>
          <label className={labelClass} htmlFor="novo-email">E-mail do usuário</label>
          <input id="novo-email" name="email" type="email" required placeholder="pessoa@exemplo.com" className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="novo-cargo">Cargo</label>
          <input id="novo-cargo" name="cargo" type="text" required maxLength={50} placeholder="Ex: Desenvolvedor" className={inputClass} />
        </div>
        <SubmitButton pending={pending}>Adicionar</SubmitButton>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        A pessoa precisa já ter conta no SISUPA (cadastrada pelo &quot;Primeiro acesso&quot;).
      </p>
    </form>
  );
}

// Ações do líder em uma linha da lista: editar cargo, tornar líder e remover
export function MemberRowActions({ projetoId, userId, cargo, nome }: {
  projetoId: string;
  userId: string;
  cargo: string;
  nome: string;
}) {
  const [editing, setEditing] = useState(false);
  const [editState, editAction, editPending] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await alterarCargoAction(prev, formData);
    if (result.ok) setEditing(false);
    return result;
  }, initialState);
  const [removeState, removeAction, removePending] = useActionState(removerMembroAction, initialState);
  const [leaderState, leaderAction, leaderPending] = useActionState(tornarLiderAction, initialState);

  const error = editState.error ?? removeState.error ?? leaderState.error;

  return (
    <div className="ml-auto flex flex-col items-end gap-1">
      {editing ? (
        <form onSubmit={submitWithoutReset(editAction)} className="flex items-center gap-1">
          <input type="hidden" name="projetoId" value={projetoId} />
          <input type="hidden" name="userId" value={userId} />
          <input
            name="cargo"
            defaultValue={cargo}
            required
            maxLength={50}
            autoFocus
            aria-label="Novo cargo"
            className="w-40 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900"
          />
          <button type="submit" disabled={editPending} title="Salvar cargo" className="rounded-lg p-1 text-green-700 hover:bg-gray-100 hover:cursor-pointer dark:text-green-400 dark:hover:bg-gray-800">
            <CheckIcon className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => setEditing(false)} title="Cancelar" className="rounded-lg p-1 text-gray-500 hover:bg-gray-100 hover:cursor-pointer dark:hover:bg-gray-800">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-end gap-1">
          <EditButton onClick={() => setEditing(true)} label="Cargo" />
          <form
            onSubmit={(e) => {
              if (!confirm(`Tornar ${nome} líder do projeto? Essa pessoa poderá fazer tudo no projeto, inclusive gerenciar membros e promover outros líderes. Só o administrador do sistema consegue tirar alguém da liderança.`)) {
                e.preventDefault();
                return;
              }
              submitWithoutReset(leaderAction)(e);
            }}
          >
            <input type="hidden" name="projetoId" value={projetoId} />
            <input type="hidden" name="userId" value={userId} />
            <button
              type="submit"
              disabled={leaderPending}
              title="Tornar líder do projeto"
              className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-sky-700 hover:bg-sky-50 hover:cursor-pointer dark:text-sky-300 dark:hover:bg-sky-950/50"
            >
              <StarIcon className="h-4 w-4" />
              Tornar líder
            </button>
          </form>
          <form
            onSubmit={(e) => {
              if (!confirm(`Remover ${nome} do projeto?`)) {
                e.preventDefault();
                return;
              }
              submitWithoutReset(removeAction)(e);
            }}
          >
            <input type="hidden" name="projetoId" value={projetoId} />
            <input type="hidden" name="userId" value={userId} />
            <button
              type="submit"
              disabled={removePending}
              title="Remover do projeto"
              className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 hover:cursor-pointer dark:text-red-400 dark:hover:bg-red-950/50"
            >
              <TrashIcon className="h-4 w-4" />
              Remover
            </button>
          </form>
        </div>
      )}
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
