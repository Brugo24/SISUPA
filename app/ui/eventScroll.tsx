'use client'
import EventCard from "./eventCard";
import { useState, useEffect } from "react";
import { EventoComProjeto } from "../lib/definitions";
import { fetchInitialEvents, fetchEvents } from "../lib/data";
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
    const [lastId, setLastId] = useState<string>();

    useEffect(() => {
        async function loadInitialEvents(){
            const initialEvents = await fetchInitialEvents(query, id);
            setEvents(initialEvents);
            setLastId(initialEvents.length > 0 ? initialEvents[initialEvents.length-1].id : undefined);
        }

        loadInitialEvents();
    },[query, id, reloadKey])

    async function loadMoreEvents(){
        if(!lastId) return;
        const newEvents = await fetchEvents(lastId, query, id);

        if(newEvents.length > 0){
            setEvents([...events, ...newEvents]);
            setLastId(newEvents[newEvents.length-1].id);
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
