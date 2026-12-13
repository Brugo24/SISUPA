'use client';

import BannerModalButton from './BannerModalButton';
import Image from "next/image";
import { createPortal } from "react-dom";
import { ProcessWithProject } from "../lib/definitions";
import Link from 'next/link';
import { CalendarDaysIcon, LinkIcon } from "@heroicons/react/16/solid";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { useEscapeToClose } from "./formParts";
import { processoEncerrado } from "../lib/encerrado";
import { AvisoEncerrado } from "./EncerradoAviso";

export default function SelectionProcessModal({
  process,
  setModal,
}: {
  process: ProcessWithProject;
  setModal: Function;
}) {
  // Captura o banner ou imagem associada ao processo (se houver)
  const imagemProcesso = process.imagem || (process as any).imagem;
  useEscapeToClose(() => setModal(false));
  const encerrado = processoEncerrado(process.dataLimite);

  const conteudoModal = (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed flex items-center bg-black/85 inset-0 justify-center z-20 p-3 sm:p-6"
      onClick={() => setModal(false)}
    >
      <div
        className="w-full max-w-4xl max-h-full rounded-md bg-gray-100 dark:bg-gray-800 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end px-2 pt-2">
          <button
            type="button"
            onClick={() => setModal(false)}
            aria-label="Fechar"
            className="rounded-lg p-1.5 text-gray-500 hover:cursor-pointer hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="px-4 pb-4 sm:px-6 sm:pb-6 overflow-y-auto flex-1 space-y-6">
          {encerrado && (
            <AvisoEncerrado>
              As inscrições deste processo seletivo encerraram em {new Date(process.dataLimite).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}.
            </AvisoEncerrado>
          )}
          
          {/* Cabeçalho do Modal */}
          <div className="flex flex-row">
            <div className="rounded-full border-2 border-gray-400 dark:border-gray-700 w-fit overflow-hidden relative z-10 mr-3 sm:mx-3 my-auto shrink-0 size-14 sm:size-20">
              <Image
                className="size-full object-cover"
                src={
                  process.projeto.foto ||
                  `https://ui-avatars.com/api/?name=${process.projeto.nome}&background=0D8ABC&color=fff&size=128`
                }
                alt={`Foto do projeto ${process.projeto.nome}`}
                width={80}
                height={80}
                unoptimized
              />
            </div>

            <div className="flex flex-col w-full min-w-0 justify-center">
              <p className="font-bold text-xl sm:text-2xl break-words text-gray-900 dark:text-gray-100">{process.titulo}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-1">{process.projeto.nome}</p>

              <div className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                <CalendarDaysIcon className="w-4 h-4 mr-2 text-gray-500 dark:text-gray-400" />
                <p>{`Data Limite: ${new Date(process.dataLimite).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}`}</p>
              </div>

              <div className="flex items-center text-sm text-gray-700 dark:text-gray-300 mt-1">
                <LinkIcon className="w-4 h-4 mr-2 text-gray-500 dark:text-gray-400" />
                <p className="mr-1 shrink-0">Inscrição:</p>
                <Link
                  href={process.inscricao}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 truncate underline text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                  onClick={(e) => e.stopPropagation()}
                >
                  {process.inscricao}
                </Link>
              </div>
            </div>
          </div>

          {/* Corpo do Texto da Descrição */}
          <div className="sm:p-3">
            <p className="sm:text-lg leading-relaxed break-words text-gray-800 dark:text-gray-200 whitespace-pre-line">
              {process.descricao}
            </p>

            {/* Imagem / Banner no Final do Texto */}
            {imagemProcesso && (
              <div className="mt-6 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-sm">
                <BannerModalButton image={imagemProcesso} isBanner={true} alt={`Imagem do processo seletivo ${process.titulo}`} />
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );

  return createPortal(conteudoModal, document.body);
}