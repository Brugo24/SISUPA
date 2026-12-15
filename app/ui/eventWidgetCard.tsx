'use client'

import { useState } from "react";
import { EventoComProjeto } from "../lib/definitions";
import EventModal from "./eventModal";
import Image from "next/image";
import { ClockIcon, CalendarDaysIcon } from "@heroicons/react/16/solid";
import { eventoEncerrado, classeEncerrado, classeImagemEncerrado } from "../lib/encerrado";
import { SeloEncerrado } from "./EncerradoAviso";


export default function EventWidgetCard({event} : {event : EventoComProjeto}){

    const [modal, setModal] = useState<boolean>(false);
    const encerrado = eventoEncerrado(event.dataHora);

    const horario = new Date(event.dataHora).toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC'
        });

    const diaDaSemana = new Date(event.dataHora).toLocaleDateString('pt-BR', {
        weekday: 'long',
        timeZone: 'UTC'
        });

    return(
        <div>
            {/* Mesmo padrão do card de processos: o botão do título cobre o card inteiro */}
            <div className={`relative flex flex-row border border-gray-400 dark:border-gray-700 rounded-md w-full shadow-md hover:bg-gray-50 dark:hover:bg-gray-900 ${encerrado ? classeEncerrado : ''}`}>
                <div className="rounded-full w-fit border-2 border-gray-400 dark:border-gray-700 overflow-hidden ml-2 my-auto">
                    <Image 
                        className={`object-cover ${encerrado ? classeImagemEncerrado : ''}`}
                        src={event.projeto.foto || `https://ui-avatars.com/api/?name=${event.projeto.nome}&background=0D8ABC&color=fff&size=128`}
                        alt={`Foto do projeto ${event.projeto.nome}`}
                        width={50} 
                        height={50}
                        unoptimized
                    />  
                </div>
                <div className="ml-2 w-full">
                    <div className="flex items-center gap-2 pr-1">
                        <button
                            type="button"
                            onClick={() => setModal(true)}
                            className="text-left text-md font-bold hover:cursor-pointer after:absolute after:inset-0 after:content-['']"
                        >
                            <span className="line-clamp-1">{event.nome}</span>
                        </button>
                        {encerrado && <SeloEncerrado />}
                    </div>
                    <div className="flex flex-row">
                        <CalendarDaysIcon className="w-4 mr-2"/>
                        <p>{diaDaSemana} {event.dataHora.toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</p>
                    </div>
                    <div className="flex flex-row">
                        <ClockIcon className="w-4 mr-2"/>
                        <p>{horario}</p>
                    </div>
                </div>
            </div>
            {modal && (
                <EventModal 
                    event={event}
                    setModal={setModal}
                />
            )}
        </div>
    )
}