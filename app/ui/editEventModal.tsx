'use client';

import { useActionState } from "react";
import { excluirEventoAction, salvarEventoAction, type FormState } from "@/app/lib/content-actions";
import { Evento } from "@/prisma/lib/generated/prisma-client/browser";
import { X, Calendar, Clock, MapPin } from 'lucide-react';
import ImageDropzone from "./imageDropZone";
import {
  DeleteButton, FormErrorMessage, ProjectField, SubmitButton, labelClass, inputClass,
  submitWithoutReset, toDateInput, toTimeInput, useCloseOnSuccess,
} from "./formParts";
import { useEscapeToClose } from "./formParts";

const iconFieldClass =
  'flex items-center gap-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2.5 focus-within:ring-2 focus-within:ring-blue-200 dark:focus-within:ring-blue-900';
const iconInputClass = 'w-full text-sm outline-none bg-transparent text-gray-900 dark:text-gray-100';

const initialState: FormState = {};

export default function EditEventModal({ setModal, currentEvent, projetoId, onSaved }: {
  setModal: (open: boolean) => void;
  currentEvent?: Evento;
  projetoId?: string;
  onSaved?: () => void;
}) {
  const [state, formAction, pending] = useActionState(salvarEventoAction, initialState);
  useCloseOnSuccess(state, () => setModal(false), onSaved);
  useEscapeToClose(() => setModal(false));

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-gray-900 shadow-xl border border-gray-200 dark:border-gray-800 overflow-hidden">

        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 px-6 py-4 shrink-0">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
            {currentEvent ? "Editar Evento" : "Novo Evento"}
          </h3>
          <button
            type="button"
            onClick={() => setModal(false)}
            aria-label="Fechar"
            className="rounded-lg p-1.5 text-gray-400 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 hover:cursor-pointer transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={submitWithoutReset(formAction)} className="p-6 space-y-4 overflow-y-auto flex-1">
          <FormErrorMessage state={state} />

          {currentEvent
            ? <input type="hidden" name="id" value={currentEvent.id} />
            : <ProjectField projetoId={projetoId} permissao="eventos" />}

          <div>
            <label className={labelClass} htmlFor="nome">Nome do Evento</label>
            <input id="nome" type="text" name="nome" defaultValue={currentEvent?.nome} required maxLength={200} className={inputClass} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass} htmlFor="data">Data</label>
              <div className={iconFieldClass}>
                <Calendar className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                <input id="data" type="date" name="data" defaultValue={toDateInput(currentEvent?.dataHora)} required className={iconInputClass} />
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="horario">Horário</label>
              <div className={iconFieldClass}>
                <Clock className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                <input id="horario" type="time" name="horario" defaultValue={toTimeInput(currentEvent?.dataHora)} required className={iconInputClass} />
              </div>
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="local">Local</label>
            <div className={iconFieldClass}>
              <MapPin className="h-4 w-4 text-gray-400 dark:text-gray-500" />
              <input id="local" type="text" name="local" defaultValue={currentEvent?.local} required className={iconInputClass} />
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="descricao">Descrição</label>
            <textarea id="descricao" name="descricao" rows={4} defaultValue={currentEvent?.descricao} required className={`${inputClass} resize-y`} />
          </div>

          <div>
            <label className={`${labelClass} mb-2`}>Banner do Evento (opcional)</label>
            <ImageDropzone name="banner" multiple={false} defaultImage={currentEvent?.banner} />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
            {currentEvent && (
              <DeleteButton
                action={() => excluirEventoAction(currentEvent.id)}
                confirmText={`Excluir o evento "${currentEvent.nome}"? Isso não pode ser desfeito.`}
                onDeleted={() => { onSaved?.(); setModal(false); }}
              />
            )}
            <button
              type="button"
              onClick={() => setModal(false)}
              className="rounded-xl px-5 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:cursor-pointer transition"
            >
              Cancelar
            </button>
            <SubmitButton pending={pending}>{currentEvent ? "Salvar Alterações" : "Criar Evento"}</SubmitButton>
          </div>
        </form>

      </div>
    </div>
  );
}
