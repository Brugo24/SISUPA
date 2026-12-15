import { fetchEventByID } from "@/app/lib/data";
import { eventoEncerrado } from "@/app/lib/encerrado";
import { AvisoEncerrado } from "@/app/ui/EncerradoAviso";
import Image from "next/image";
import BannerModalButton from "@/app/ui/BannerModalButton";
import { MapPinIcon, ClockIcon, CalendarDaysIcon } from "@heroicons/react/16/solid";
import EventsWidget from "@/app/ui/eventsWidget";
import ProcessesWidget from "@/app/ui/processesWidget";
import { prisma } from "@/app/lib/prisma";
import type { Metadata } from "next";

// Título da aba com o nome do evento (só os campos de texto, sem o banner)
export async function generateMetadata(props: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const evento = await prisma.evento.findUnique({
        where: { id: (await props.params).id },
        select: { nome: true, descricao: true },
    });
    if (!evento) return { title: "Evento" };
    const descricao = evento.descricao.replace(/\s+/g, " ").trim();
    return {
        title: evento.nome,
        description: descricao.length > 160 ? `${descricao.slice(0, 157)}...` : descricao,
    };
}

export default async function EventPage(props: {params: Promise<{id : string}>}){
    const id = (await props.params).id;
    const event = await fetchEventByID(id);
    const bannerImg = event?.banner || '/placeholder/placeholder_banner.jpg';

    const horario = new Date(event?.dataHora || '').toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC'
        });

    const diaDaSemana = new Date(event?.dataHora || '').toLocaleDateString('pt-BR', {
        weekday: 'long',
        timeZone: 'UTC'
        });

    return(
        <div className="w-full flex flex-col lg:flex-row">
            <div className="p-3 sm:p-4 w-full min-w-0 lg:w-2/3">
                {event && eventoEncerrado(event.dataHora) && (
                    <AvisoEncerrado>
                        Este evento já aconteceu, em {event.dataHora.toLocaleDateString('pt-BR', { timeZone: 'UTC' })}.
                    </AvisoEncerrado>
                )}
                <BannerModalButton image={bannerImg} isBanner={true} alt={`Banner do evento ${event?.nome ?? ""}`}/>
                <div className="flex flex-row flex-1 my-2">
                    <div className="rounded-full border-2 border-gray-400 dark:border-gray-700 size-16 sm:size-25 shrink-0 overflow-hidden">
                        <Image 
                        className="size-full object-cover"
                        src={event?.projeto.foto || `https://ui-avatars.com/api/?name=${event?.projeto.nome}&background=0D8ABC&color=fff&size=128`}
                        alt={`Foto do projeto ${event?.projeto.nome ?? ""}`}
                        unoptimized
                        width={1200}
                        height={0}
                        />
                    </div>
                    <div className="flex min-w-0 flex-col ml-3 sm:ml-5">
                        <h2 className="text-xl sm:text-2xl font-bold break-words">{event?.projeto.nome}</h2>
                        <div className="flex flex-row">
                            <MapPinIcon className="w-4 mr-2"/>
                            <p>{event?.local}</p>
                        </div>
                        <div className="flex flex-row">
                            <CalendarDaysIcon className="w-4 mr-2"/>
                            <p>{diaDaSemana} {event?.dataHora.toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</p>
                        </div>
                        <div className="flex flex-row">
                            <ClockIcon className="w-4 mr-2"/>
                            <p>{horario}</p>
                        </div>
                    </div>
                </div>
                <article className="break-words sm:text-lg leading-relaxed mt-5">
                <h2 className="text-2xl font-bold mb-3">{event?.nome}</h2>
                <p className="whitespace-pre-line text-gray-800 dark:text-gray-200">{event?.descricao}</p>
            </article>
            </div>
            <div className="hidden flex-col w-full lg:flex lg:w-1/3 h-fit p-4">
                {/*Componente vagas novas*/}
                <EventsWidget/>
                {/*Componente vagas se encerrando*/}
                <ProcessesWidget/>
            </div>
        </div>
    )
}