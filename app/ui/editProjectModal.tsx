'use client';

import { useActionState, useState } from "react";
import { X } from 'lucide-react';
import { salvarProjetoAction, type FormState } from "@/app/lib/content-actions";
import EditButton from "./EditButton";
import { useCan } from "./PermissionsProvider";
import { FormErrorMessage, SubmitButton, inputClass, labelClass, submitWithoutReset, useCloseOnSuccess } from "./formParts";
import { useEscapeToClose } from "./formParts";

type ProjetoEditavel = { id: string; descricaoCurta: string; descricao: string | null };

const initialState: FormState = {};

// Botão "Editar projeto" (só para quem pode editar a apresentação) + modal de edição
export default function EditProjectButton({ projeto }: { projeto: ProjetoEditavel }) {
  const isLeader = useCan(projeto.id, 'apresentacao');
  const [open, setOpen] = useState(false);

  if (!isLeader) return null;
  return (
    <>
      <EditButton onClick={() => setOpen(true)} label="Editar projeto" />
      {open && <EditProjectModal projeto={projeto} close={() => setOpen(false)} />}
    </>
  );
}

function EditProjectModal({ projeto, close }: { projeto: ProjetoEditavel; close: () => void }) {
  const [state, formAction, pending] = useActionState(salvarProjetoAction, initialState);
  useCloseOnSuccess(state, close);
  useEscapeToClose(close);

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-gray-900 shadow-xl border border-gray-200 dark:border-gray-800 overflow-hidden">

        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 px-6 py-4 shrink-0">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Editar projeto</h3>
          <button
            type="button"
            onClick={close}
            aria-label="Fechar"
            className="rounded-lg p-1.5 text-gray-400 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 hover:cursor-pointer transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={submitWithoutReset(formAction)} className="p-6 space-y-4 overflow-y-auto flex-1">
          <FormErrorMessage state={state} />
          <input type="hidden" name="id" value={projeto.id} />

          <div>
            <label className={labelClass} htmlFor="descricaoCurta">Descrição curta</label>
            <input
              id="descricaoCurta"
              type="text"
              name="descricaoCurta"
              defaultValue={projeto.descricaoCurta}
              required
              maxLength={200}
              className={inputClass}
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Aparece abaixo do nome do projeto.</p>
          </div>

          <div>
            <label className={labelClass} htmlFor="descricao">Apresentação</label>
            <textarea
              id="descricao"
              name="descricao"
              rows={12}
              defaultValue={projeto.descricao ?? ''}
              className={`${inputClass} resize-y`}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
            <button
              type="button"
              onClick={close}
              className="rounded-xl px-5 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:cursor-pointer transition"
            >
              Cancelar
            </button>
            <SubmitButton pending={pending}>Salvar Alterações</SubmitButton>
          </div>
        </form>

      </div>
    </div>
  );
}
