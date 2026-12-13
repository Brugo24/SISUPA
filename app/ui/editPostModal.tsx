'use client';

import { useActionState } from "react";
import { excluirPostAction, salvarPostAction, type FormState } from "@/app/lib/content-actions";
import { Post } from "@/prisma/lib/generated/prisma-client/browser";
import { X } from 'lucide-react';
import ImageDropzone from "./imageDropZone";
import { DeleteButton, FormErrorMessage, ProjectField, SubmitButton, inputClass, labelClass, submitWithoutReset, useCloseOnSuccess } from "./formParts";
import { useEscapeToClose } from "./formParts";

interface Props {
  setModal: (open: boolean) => void;
  currentPost?: Post;
  projetoId?: string;
  onSaved?: () => void;
}

const initialState: FormState = {};

function parseImagens(imagens: string | null | undefined): string[] {
  try {
    const lista = JSON.parse(imagens || '[]');
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

export default function EditPostModal({ setModal, currentPost, projetoId, onSaved }: Props) {
  const [state, formAction, pending] = useActionState(salvarPostAction, initialState);
  useCloseOnSuccess(state, () => setModal(false), onSaved);
  useEscapeToClose(() => setModal(false));

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-gray-900 shadow-xl border border-gray-200 dark:border-gray-800 overflow-hidden">

        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 px-6 py-4 shrink-0">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
            {currentPost ? "Editar Publicação" : "Nova Publicação"}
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

          {currentPost
            ? <input type="hidden" name="id" value={currentPost.id} />
            : <ProjectField projetoId={projetoId} permissao="publicacoes" />}

          <div>
            <label className={labelClass} htmlFor="titulo">Título</label>
            <input id="titulo" type="text" name="titulo" defaultValue={currentPost?.titulo} required maxLength={200} className={inputClass} />
          </div>

          <div>
            <label className={labelClass} htmlFor="status">Status</label>
            <select id="status" name="status" defaultValue={currentPost?.status || "PUBLICADO"} className={inputClass}>
              <option value="PUBLICADO">Publicado</option>
              <option value="RASCUNHO">Rascunho</option>
              <option value="ARQUIVADO">Arquivado</option>
            </select>
          </div>

          <div>
            <label className={labelClass} htmlFor="corpo">Corpo da Postagem</label>
            <textarea id="corpo" name="corpo" rows={5} defaultValue={currentPost?.corpo} required className={`${inputClass} resize-y`} />
          </div>

          <div>
            <label className={`${labelClass} mb-2`}>Imagens</label>
            <ImageDropzone name="imagens" multiple defaultImages={parseImagens(currentPost?.imagens)} />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
            {currentPost && (
              <DeleteButton
                action={() => excluirPostAction(currentPost.id)}
                confirmText={`Excluir a publicação "${currentPost.titulo}"? Isso não pode ser desfeito.`}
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
            <SubmitButton pending={pending}>{currentPost ? "Salvar Alterações" : "Publicar"}</SubmitButton>
          </div>
        </form>

      </div>
    </div>
  );
}
