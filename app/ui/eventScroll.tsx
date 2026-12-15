'use client'
import EventCard from "./eventCard";
import { useState, useEffect, useRef } from "react";
import { EventoComProjeto } from "../lib/definitions";
import { fetchEventos, type CursorLista } from "../lib/data";
import ObserverTarget from "./observer";
import EditEventModal from "./editEventModal";
import { useCan, useProjectsWith } from "./PermissionsProvider";

// `id` = id do projeto (eventos de um projeto só). Sem id = todos os eventos.
export default function EventScroll({query, id} : {query? : string, id? : string}) {

    // Projetos em que o usuário pode criar/editar eventos
    const leaderProjects = useProjectsWith('eventos');
    const canHere = useCan(id, 'eventos');
    const canCreate = id ? canHere : leaderProjects.length > 0;

    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<EventoComProjeto | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [events, setEvents] = useState<EventoComProjeto[]>([]);
    // Em aberto primeiro, depois os encerrados (ver fetchEventos). null = fim da lista
    const [cursor, setCursor] = useState<CursorLista>(null);
    const carregando = useRef(false);

    useEffect(() => {
        let cancelado = false;
        async function loadInitialEvents(){
            const pagina = await fetchEventos(undefined, query, id);
            if (cancelado) return;
            setEvents(pagina.itens);
            setCursor(pagina.cursor);
        }

        loadInitialEvents();
        return () => { cancelado = true; };
    },[query, id, reloadKey])

    async function loadMoreEvents(){
        if(!cursor || carregando.current) return;
        carregando.current = true;
        try {
            const pagina = await fetchEventos(cursor, query, id);
            setEvents((atuais) => [...atuais, ...pagina.itens]);
            setCursor(pagina.cursor);
        } finally {
            carregando.current = false;
        }
    }

    const recarregar = () => setReloadKey((k) => k + 1);

    return(
        <div>
            {canCreate && (
                <button onClick={() => setCreating(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg mb-4 hover:bg-blue-700 hover:cursor-pointer transition-colors">
                    Criar evento
                </button>
            )}
            <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${id ? '' : 'xl:grid-cols-3'}`} >
                {events.map((event) => (
                    <EventCard
                        key={event.id}
                        event={event}
                        onEdit={leaderProjects.some((p) => p.id === event.projetoId) ? () => setEditing(event) : undefined}
                    />
                ))}
                <ObserverTarget onIntersect={loadMoreEvents}/>
            </div>
            {creating && (
                <EditEventModal setModal={setCreating} projetoId={id} onSaved={recarregar} />
            )}
            {editing && (
                <EditEventModal
                    setModal={(open) => { if (!open) setEditing(null); }}
                    currentEvent={editing}
                    onSaved={recarregar}
                />
            )}
        </div>
    )
}
