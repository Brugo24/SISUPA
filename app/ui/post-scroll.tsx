'use client'
import { useEffect, useState } from "react";
import { PostComProjeto } from "../lib/definitions";
import { fetchPosts, fetchPostsIniciais } from "../lib/data";
import ObserverTarget from "./observer";
import PostComponent from "./post";
import EditPostModal from "./editPostModal";
import { useCan, useProjectsWith } from "./PermissionsProvider";

// `id` = id do projeto (feed de um projeto só). Sem id = feed geral.
export default function PostScroll({id} : {id?: string}){

    // Projetos em que o usuário pode publicar
    const leaderProjects = useProjectsWith('publicacoes');
    const canHere = useCan(id, 'publicacoes');
    // No feed geral, quem pode publicar em algum projeto escolhe o projeto no modal
    const canCreate = id ? canHere : leaderProjects.length > 0;

    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<PostComProjeto | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [posts, setPosts] = useState<PostComProjeto[]>([]);
    const [ultimoId, setultimoId] = useState<string | undefined>(undefined);
    const [carregado, setCarregado] = useState(false);

    useEffect(() => {
        async function carregarPostsIniciais() {
            const postsIniciais = await fetchPostsIniciais(id);
            setPosts(postsIniciais);
            setultimoId(postsIniciais.length > 0 ? postsIniciais[postsIniciais.length - 1].id : undefined);
            setCarregado(true);
        }

        carregarPostsIniciais();
    },[id, reloadKey]);

    async function carregarPosts() {
        if(!ultimoId) return;
        const postsNovos = await fetchPosts(ultimoId, id);

        if(postsNovos.length > 0){
            setPosts([...posts, ...postsNovos]);
            setultimoId(postsNovos[postsNovos.length - 1].id);
        }
    }

    const recarregar = () => setReloadKey((k) => k + 1);

    return(
        <div className="rounded-lg">
            {canCreate && (
                <button onClick={() => setCreating(true)} className="bg-blue-500 text-white px-4 py-2 rounded-lg mb-4 hover:bg-blue-600 hover:cursor-pointer transition-colors">
                    Adicionar publicação
                </button>
            )}
            {posts.map((post) => (
                <PostComponent
                    key={post.id}
                    post={post}
                    onEdit={leaderProjects.some((p) => p.id === post.projetoId) ? () => setEditing(post) : undefined}
                />
            ))}
            {carregado && posts.length === 0 && (
                <p className="m-2 text-sm text-gray-500 dark:text-gray-400">Nenhuma publicação ainda.</p>
            )}
            {creating && (
                <EditPostModal setModal={setCreating} projetoId={id} onSaved={recarregar} />
            )}
            {editing && (
                <EditPostModal
                    setModal={(open) => { if (!open) setEditing(null); }}
                    currentPost={editing}
                    onSaved={recarregar}
                />
            )}
            <ObserverTarget onIntersect={carregarPosts}/>
        </div>
    )
}
