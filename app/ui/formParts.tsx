'use client';

import { startTransition, useEffect, type FormEvent } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useLeaderProjects } from './PermissionsProvider';
import type { FormState } from '../lib/content-actions';

export const inputClass =
  'w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-3 text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 outline-none';

export const labelClass = 'block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1';

// Campo do projeto ao criar algo:
// - `projetoId` fixo (ex.: dentro da página do projeto) -> campo oculto
// - líder de um projeto só -> campo oculto
// - líder de vários -> seletor
export function ProjectField({ projetoId }: { projetoId?: string }) {
  const projects = useLeaderProjects();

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
