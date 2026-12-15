import { EventoComProjeto } from "../lib/definitions";
import Link from "next/link";
import Image from "next/image";
import { MapPinIcon, ClockIcon, CalendarDaysIcon } from "@heroicons/react/16/solid";
import { useState } from "react";
import EventModal from "./eventModal";
import EditButton from "./EditButton";
import { eventoEncerrado, classeEncerrado, classeImagemEncerrado } from "../lib/encerrado";
import { SeloEncerrado } from "./EncerradoAviso";


export default function EventCard({event, onEdit} : {event: EventoComProjeto, onEdit?: () => void}){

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
        <div className="relative">
            <button className={`w-full h-50 rounded-md grid grid-cols-1 grid-rows-10 overflow-hidden border-3 border-gray-400 dark:border-gray-700 hover:cursor-pointer ${encerrado ? classeEncerrado : ''}`} onClick={() => {setModal(true)}}>
                <div className="w-full h-full relative row-span-3">
                    <Image
                    className={`object-cover ${encerrado ? classeImagemEncerrado : ''}`}
                    src={event.banner || '/placeholder/placeholder_banner.jpg'}
                    alt={`Banner do evento ${event.nome}`}
                    fill
                    unoptimized
                    />
                </div>
                <div className="">
                    <div className="rounded-full border-2 border-gray-400 dark:border-gray-700 w-fit overflow-hidden relative z-10 ml-3 -mt-10 row-span-7">
                        <Image 
                        className={`object-cover ${encerrado ? classeImagemEncerrado : ''}`}
                        src={event.projeto.foto || `https://ui-avatars.com/api/?name=${event.projeto.nome}&background=0D8ABC&color=fff&size=128`}
                        alt={`Foto do projeto ${event.projeto.nome}`}
                        width={50}
                        height={50}
                        unoptimized
                        />  
                    </div>
                    <div className="ml-2">
                        <p className="text-left text-xs line-clamp-1">{event.projeto.nome}</p>
                        <div className="flex items-center gap-2 pr-2">
                            <p className="text-left text-lg font-bold line-clamp-1">{event.nome}</p>
                            {encerrado && <SeloEncerrado />}
                        </div>
                        <div className="flex flex-row">
                            <MapPinIcon className="w-4 mr-2"/>
                            <p className="line-clamp-1">{event.local}</p>
                        </div>
                        <div className="flex flex-row">
                            <CalendarDaysIcon className="w-4 mr-2"/>
                            <p className="line-clamp-1">{diaDaSemana} {event.dataHora.toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</p>
                        </div>
                        <div className="flex flex-row">
                            <ClockIcon className="w-4 mr-2"/>
                            <p className="line-clamp-1">{horario}</p>
                        </div>
                    </div>
                </div>
            </button>
            {onEdit && (
                <EditButton onClick={onEdit} className="absolute top-2 right-2 z-20 bg-white/90 dark:bg-gray-900/90 shadow-sm" />
            )}
            {modal && (
                <EventModal
                    event={event}
                    setModal={setModal}
                />
            )}
        </div>
    )
}