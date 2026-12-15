'use client'
import SelectionProcessCard from "./selectionProcessCard";
import { ProcessWithProject } from "../lib/definitions";
import { FetchInitialSelectionProcesses, FetchSelectionProcesses } from "../lib/data";
import { useEffect, useState } from "react";
import ObserverTarget from "./observer";
import EditSelectionProcessModal from "./editSelectionProcessModal";
import { useProjectsWith } from "./PermissionsProvider";

export default function ProcessesScroll({query} : {query : string}) {

    // Projetos em que o usuário pode criar/editar processos seletivos
    const leaderProjects = useProjectsWith('processos');

    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<ProcessWithProject | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [processes,setProcesses] = useState<ProcessWithProject[]>([]);
    const [lastId, setLastId] = useState<string>();

    useEffect(() => {
        async function loadInitialProcesses() {
            const initialProcesses = await FetchInitialSelectionProcesses(query);
            setProcesses(initialProcesses);
            setLastId(initialProcesses.length > 0 ? initialProcesses[initialProcesses.length - 1].id : undefined);
        }

        loadInitialProcesses();
    },[query, reloadKey])

    async function carregarProjetos() {
        if(!lastId) return;
        const newProcesses = await FetchSelectionProcesses(query, lastId);

        if(newProcesses.length > 0){
            setProcesses([...processes,...newProcesses]);
            setLastId(newProcesses[newProcesses.length - 1].id);
        }
    }

    const recarregar = () => setReloadKey((k) => k + 1);

    return(
        <div>
            {leaderProjects.length > 0 && (
                <button onClick={() => setCreating(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg mb-4 hover:bg-blue-700 hover:cursor-pointer transition-colors">
                    Abrir processo seletivo
                </button>
            )}
            <div className="mt-6 flex flex-1 flex-row flex-wrap gap-4">
                {processes.map((process) => (
                    <div className="w-full sm:w-auto" key={process.id}>
                        <SelectionProcessCard
                            process={process}
                            onEdit={leaderProjects.some((p) => p.id === process.projetoId) ? () => setEditing(process) : undefined}
                        />
                    </div>
                ))}
                <ObserverTarget onIntersect={carregarProjetos}/>
            </div>
            {creating && (
                <EditSelectionProcessModal setModal={setCreating} onSaved={recarregar} />
            )}
            {editing && (
                <EditSelectionProcessModal
                    setModal={(open) => { if (!open) setEditing(null); }}
                    currentProcess={editing}
                    onSaved={recarregar}
                />
            )}
        </div>
    )
}
