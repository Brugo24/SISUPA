'use client';

import Image from "next/image";
import BannerModalButton from "@/app/ui/BannerModalButton";
import { MapPinIcon, ClockIcon, CalendarDaysIcon } from "@heroicons/react/16/solid";
import { EventoComProjeto } from "../lib/definitions";
import { createPortal } from "react-dom";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { useEscapeToClose } from "./formParts";
import { eventoEncerrado } from "../lib/encerrado";
import { AvisoEncerrado } from "./EncerradoAviso";

export default function EventModal({
  event,
  setModal,
}: {
  event: EventoComProjeto;
  setModal: (aberto: boolean) => void;
}) {
  const bannerImg = event?.banner || '/placeholder/placeholder_banner.jpg';
  useEscapeToClose(() => setModal(false));
  const encerrado = eventoEncerrado(event.dataHora);

  const horario = new Date(event?.dataHora || '').toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  });

  const diaDaSemana = new Date(event?.dataHora || '').toLocaleDateString('pt-BR', {
    weekday: 'long',
    timeZone: 'UTC',
  });

  const modalContent = (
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
        <div className="px-4 pb-4 sm:px-6 sm:pb-6 overflow-y-auto flex-1">
          {encerrado && (
            <AvisoEncerrado>
              Este evento já aconteceu, em {new Date(event.dataHora).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}.
            </AvisoEncerrado>
          )}
          
          {/* Banner principal em destaque no topo */}
          {bannerImg && (
            <BannerModalButton image={bannerImg} isBanner={true} alt={`Banner do evento ${event.nome}`} />
          )}

          {/* Dados do Projeto e Horários */}
          <div className="flex flex-row flex-1 my-4 items-center">
            <div className="rounded-full border-2 border-gray-400 dark:border-gray-700 size-14 sm:size-20 overflow-hidden relative shrink-0">
              <Image
                className="size-full object-cover"
                src={
                  event?.projeto.foto ||
                  `https://ui-avatars.com/api/?name=${event?.projeto.nome}&background=0D8ABC&color=fff&size=128`
                }
                alt={`Foto do projeto ${event.projeto.nome}`}
                unoptimized
                width={80}
                height={80}
              />
            </div>

            <div className="flex min-w-0 flex-col ml-3 sm:ml-5">
              <h2 className="text-xl sm:text-2xl font-bold break-words text-gray-900 dark:text-gray-100">{event?.projeto.nome}</h2>
              
              <div className="flex flex-row items-center text-sm text-gray-700 dark:text-gray-300 mt-1">
                <MapPinIcon className="w-4 h-4 mr-2 text-gray-500 dark:text-gray-400" />
                <p>{event?.local}</p>
              </div>

              <div className="flex flex-row items-center text-sm text-gray-700 dark:text-gray-300 mt-1">
                <CalendarDaysIcon className="w-4 h-4 mr-2 text-gray-500 dark:text-gray-400" />
                <p className="capitalize">
                  {diaDaSemana},{' '}
                  {event?.dataHora ? new Date(event.dataHora).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : ''}
                </p>
              </div>

              <div className="flex flex-row items-center text-sm text-gray-700 dark:text-gray-300 mt-1">
                <ClockIcon className="w-4 h-4 mr-2 text-gray-500 dark:text-gray-400" />
                <p>{horario}</p>
              </div>
            </div>
          </div>

          {/* Descrição em texto simples (sem Markdown) */}
          <div className="mt-4 border-t border-gray-200 dark:border-gray-800 pt-4">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2 break-words">{event?.nome}</h2>
            <p className="sm:text-lg leading-relaxed break-words text-gray-800 dark:text-gray-200 whitespace-pre-line">
              {event?.descricao}
            </p>
          </div>

        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}