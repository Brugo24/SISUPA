'use client'
import SelectionProcessCard from "./selectionProcessCard";
import { ProcessWithProject } from "../lib/definitions";
import { fetchProcessosSeletivos, type CursorLista } from "../lib/data";
import { useEffect, useRef, useState } from "react";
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
    // Em aberto primeiro, depois os encerrados (ver fetchProcessosSeletivos). null = fim da lista
    const [cursor, setCursor] = useState<CursorLista>(null);
    const carregando = useRef(false);

    useEffect(() => {
        let cancelado = false;
        async function loadInitialProcesses() {
            const pagina = await fetchProcessosSeletivos(undefined, query);
            if (cancelado) return;
            setProcesses(pagina.itens);
            setCursor(pagina.cursor);
        }

        loadInitialProcesses();
        return () => { cancelado = true; };
    },[query, reloadKey])

    async function carregarProcessos() {
        if(!cursor || carregando.current) return;
        carregando.current = true;
        try {
            const pagina = await fetchProcessosSeletivos(cursor, query);
            setProcesses((atuais) => [...atuais, ...pagina.itens]);
            setCursor(pagina.cursor);
        } finally {
            carregando.current = false;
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
                <ObserverTarget onIntersect={carregarProcessos}/>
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
