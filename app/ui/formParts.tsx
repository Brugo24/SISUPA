'use client';

import { startTransition, useEffect, useState, useTransition, type FormEvent } from 'react';
import { AlertCircle, Loader2, Trash2 } from 'lucide-react';
import { useProjectsWith } from './PermissionsProvider';
import type { FormState } from '../lib/content-actions';
import type { Permissao } from '../lib/permission-types';

export const inputClass =
  'w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-3 text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 outline-none';

export const labelClass = 'block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1';

// Campo do projeto ao criar algo:
// - `projetoId` fixo (ex.: dentro da página do projeto) -> campo oculto
// - com a permissão em um projeto só -> campo oculto
// - com a permissão em vários -> seletor
export function ProjectField({ projetoId, permissao }: { projetoId?: string; permissao: Permissao }) {
  const projects = useProjectsWith(permissao);

  if (projetoId || projects.length === 1) {
    return <input type="hidden" name="projetoId" value={projetoId ?? projects[0].id} />;
  }

  return (
    <div>
      <label className={labelClass} htmlFor="projetoId">Projeto</label>
      <select id="projetoId" name="projetoId" required className={inputClass} defaultValue="">
        <option value="" disabled>Selecione o projeto</option>
        {projects.map((p) => (
          <option key={p.id} value={p.id}>{p.nome}</option>
        ))}
      </select>
    </div>
  );
}

export function FormErrorMessage({ state }: { state: FormState }) {
  if (!state.error) return null;
  return (
    <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
      <AlertCircle className="h-4 w-4 shrink-0" />
      <span>{state.error}</span>
    </div>
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 hover:cursor-pointer transition shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      {pending ? 'Salvando...' : children}
    </button>
  );
}

// Botão "Excluir" dos modais de edição: confirma, chama a action e avisa quando terminar
export function DeleteButton({ action, confirmText, onDeleted }: {
  action: () => Promise<FormState>;
  confirmText: string;
  onDeleted: () => void;
}) {
  const [pending, startDelete] = useTransition();
  const [error, setError] = useState<string>();

  return (
    <div className="mr-auto flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!confirm(confirmText)) return;
          setError(undefined);
          startDelete(async () => {
            const result = await action();
            if (result.ok) onDeleted();
            else setError(result.error);
          });
        }}
        className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 hover:cursor-pointer transition disabled:cursor-not-allowed disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-950/50"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
        {pending ? 'Excluindo...' : 'Excluir'}
      </button>
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

// Envia o form sem o "reset" automático do React 19 (que apagaria o que foi digitado
// quando a action devolve um erro de validação)
export function submitWithoutReset(formAction: (formData: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  };
}

// Fecha o modal e avisa a lista quando a action terminar com sucesso
export function useCloseOnSuccess(state: FormState, close: () => void, onSaved?: () => void) {
  useEffect(() => {
    if (state.ok) {
      onSaved?.();
      close();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
}

// As datas são guardadas em UTC com o horário digitado, então lemos em UTC
export function toDateInput(data: Date | string | undefined | null) {
  if (!data) return '';
  return new Date(data).toISOString().slice(0, 10);
}

export function toTimeInput(data: Date | string | undefined | null) {
  if (!data) return '';
  return new Date(data).toISOString().slice(11, 16);
}

// Acessibilidade dos modais: a tecla Esc fecha (WCAG 2.1.2, sem armadilha de teclado)
export function useEscapeToClose(close: () => void) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') close();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
