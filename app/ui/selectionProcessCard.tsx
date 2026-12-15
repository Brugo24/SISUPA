'use client'
import Link from "next/link";
import { ProcessWithProject } from "../lib/definitions";
import Image from "next/image";
import { CalendarDaysIcon, LinkIcon } from "@heroicons/react/16/solid";
import { useState } from "react";
import SelectionProcessModal from "./selectionProcessModal";
import EditButton from "./EditButton";
import { processoEncerrado, classeEncerrado, classeImagemEncerrado } from "../lib/encerrado";
import { SeloEncerrado } from "./EncerradoAviso";


export default function SelectionProcessCard({process, onEdit} : {process: ProcessWithProject, onEdit?: () => void}){

    const[modal,setModal] = useState<boolean>(false);
    const encerrado = processoEncerrado(process.dataLimite);

    return(
         <div className={`w-full sm:w-140 min-h-35 rounded-md overflow-hidden border-3 border-gray-400 dark:border-gray-700 flex flex-row ${encerrado ? classeEncerrado : ''}`}>
            <div className="rounded-full border-2 border-gray-400 dark:border-gray-700 w-fit overflow-hidden relative z-10 mx-2 sm:mx-3 my-auto size-14 sm:size-20 shrink-0">
                <Image 
                className={`size-full object-cover ${encerrado ? classeImagemEncerrado : ''}`}
                src={process.projeto.foto || `https://ui-avatars.com/api/?name=${process.projeto.nome}&background=0D8ABC&color=fff&size=128`}
                alt={`Foto do projeto ${process.projeto.nome}`}
                width={80}
                height={80}
                unoptimized
                />  
            </div>
            <div className="flex flex-col w-full min-w-0 pt-1">
                <div className="flex items-center gap-2 pr-2">
                    <p className="font-bold text-xl sm:text-2xl line-clamp-1">{process.titulo}</p>
                    {encerrado && <SeloEncerrado texto="Inscrições encerradas" />}
                </div>
                <p className="text-xs">{process.projeto.nome}</p>
                <div className="flex flex-row">
                    <CalendarDaysIcon className="w-4 mr-2"/>
                    <p>{`Data Limite: ${process.dataLimite.toLocaleDateString('pt-BR', { timeZone: 'UTC' })}`}</p>
                </div>
                <div className="flex flex-row">
                    <LinkIcon className="w-4 mr-2"/>
                    <p className="shrink-0 mr-1">Inscrição:</p>
                    <Link href={process.inscricao} className="min-w-0 truncate underline text-blue-600 dark:text-blue-400" onClick={(e) => {e.stopPropagation()}}>{process.inscricao}</Link>
                </div>
                <div className="mt-auto mb-2 mr-2 flex items-center justify-end gap-2">
                    {onEdit && <EditButton onClick={onEdit} />}
                    <button onClick={() => {setModal(true)}} className="text-gray-600 dark:text-gray-400 hover:underline hover:cursor-pointer">Ver mais...</button>
                </div>
            </div>
            {modal && (
                <SelectionProcessModal
                process={process}
                setModal={setModal}
                />
            )}
        </div>
    )
}