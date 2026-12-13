'use server'

import Link from "next/link";
import SelectionProcessesWidgetCard from "./selectionProcessesWidgetCard";
import { fetchSelectionProcessesforWidget } from "../lib/data";
import { ProcessWithProject } from "../lib/definitions";
import { auth } from "@/auth";

export default async function ProcessesWidget(){
    if (!(await auth())?.user) {
        return (
            <div className="rounded-md border border-gray-700 flex flex-col w-full h-fit p-4 mb-6 gap-2">
                <h1 className="font-bold text-2xl">Inscrições abertas</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Entre na sua conta para ver os processos seletivos dos projetos.</p>
                <Link href="/login?callbackUrl=%2Fvagas" className="self-start rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Entrar</Link>
            </div>
        )
    }
    const selectionProcesses : ProcessWithProject[] = await fetchSelectionProcessesforWidget();
    return(
        <div className= "rounded-md border border-gray-700 flex flex-col w-full h-fit p-2 mb-6">
            <h1 className="font-bold text-2xl mb-2">Inscrições abertas</h1>
            {selectionProcesses.map((selectionProcess,index) => {
                return(
                    <div className="mb-2" key={selectionProcess.id}>
                        <SelectionProcessesWidgetCard selectionProcess={selectionProcess}/>
                    </div>
                )
            })}
            <Link href="/vagas" className="text-gray-400 dark:text-gray-500 hover:underline text-right mt-2 mr-2 hover:cursor-pointer">Ver mais...</Link>
        </div> 
    )
}