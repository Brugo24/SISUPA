'use client';

import { useActionState, useState } from 'react';
import { CameraIcon } from '@heroicons/react/24/outline';
import { X } from 'lucide-react';
import { salvarImagemProjetoAction, type FormState } from '@/app/lib/content-actions';
import { useCan } from './PermissionsProvider';
import ImageDropzone from './imageDropZone';
import type { CropConfig } from './editImageModal';
import { FormErrorMessage, SubmitButton, submitWithoutReset, useCloseOnSuccess, useEscapeToClose } from './formParts';

type Campo = 'foto' | 'banner';

const CONFIG: Record<Campo, { rotulo: string; crop: CropConfig; textoArea: string; padrao: string }> = {
  foto: {
    rotulo: 'Alterar foto do projeto',
    crop: { width: 256, height: 256, titulo: 'Ajustar foto do projeto', dica: 'Arraste para posicionar a foto' },
    textoArea: 'Arraste a foto do projeto',
    padrao: 'o avatar com as iniciais do projeto',
  },
  banner: {
    rotulo: 'Alterar banner do projeto',
    crop: { width: 1280, height: 480 },
    textoArea: 'Arraste a imagem para o banner',
    padrao: 'o banner padrão',
  },
};

const initialState: FormState = {};

// Botão sobre a foto ou o banner do projeto (só para quem pode editar a apresentação)
export default function ProjectImageButton({ projetoId, campo, imagemAtual, className = '' }: {
  projetoId: string;
  campo: Campo;
  imagemAtual: string | null;
  className?: string;
}) {
  const pode = useCan(projetoId, 'apresentacao');
  const [open, setOpen] = useState(false);
  if (!pode) return null;

  const { rotulo } = CONFIG[campo];
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title={rotulo}
        aria-label={rotulo}
        className={`flex items-center gap-1 rounded-full bg-black/70 p-2 text-xs font-medium text-white shadow-md backdrop-blur-sm hover:bg-black/85 hover:cursor-pointer transition ${className}`}
      >
        <CameraIcon className="h-5 w-5" />
        {campo === 'banner' && <span className="hidden pr-1 sm:inline">Alterar banner</span>}
      </button>
      {open && (
        <ProjectImageModal projetoId={projetoId} campo={campo} imagemAtual={imagemAtual} close={() => setOpen(false)} />
      )}
    </>
  );
}

function ProjectImageModal({ projetoId, campo, imagemAtual, close }: {
  projetoId: string;
  campo: Campo;
  imagemAtual: string | null;
  close: () => void;
}) {
  const [state, formAction, pending] = useActionState(salvarImagemProjetoAction, initialState);
  useCloseOnSuccess(state, close);
  useEscapeToClose(close);
  const config = CONFIG[campo];

  return (
    <div role="dialog" aria-modal="true" aria-labelledby={`titulo-${campo}`} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-gray-900 shadow-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 px-6 py-4 shrink-0">
          <h3 id={`titulo-${campo}`} className="text-lg font-bold text-gray-900 dark:text-gray-100">{config.rotulo}</h3>
          <button
            type="button"
            onClick={close}
            aria-label="Fechar"
            className="rounded-lg p-1.5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:cursor-pointer transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={submitWithoutReset(formAction)} className="p-6 space-y-4 overflow-y-auto flex-1">
          <FormErrorMessage state={state} />
          <input type="hidden" name="id" value={projetoId} />
          <input type="hidden" name="campo" value={campo} />

          <ImageDropzone name="imagem" multiple={false} defaultImage={imagemAtual} crop={config.crop} textoArea={config.textoArea} />
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Imagens de até 4 MB. Para remover, clique no X da imagem e salve: o projeto volta a usar {config.padrao}.
          </p>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
            <button
              type="button"
              onClick={close}
              className="rounded-xl px-5 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:cursor-pointer transition"
            >
              Cancelar
            </button>
            <SubmitButton pending={pending}>Salvar</SubmitButton>
          </div>
        </form>
      </div>
    </div>
  );
}
