import { PostComProjeto } from "../lib/definitions";
import GaleriaPost from "./galeriaPost";
import Image from "next/image";
import EditButton from "./EditButton";

const STATUS_LABEL: Record<string, string> = {
    RASCUNHO: 'Rascunho',
    ARQUIVADO: 'Arquivado',
};

function parseImagens(imagens: string | null) {
    try {
        const lista = JSON.parse(imagens || '[]');
        return Array.isArray(lista) ? lista as string[] : [];
    } catch {
        return [];
    }
}

export default function PostComponent({post, onEdit} : {post : PostComProjeto, onEdit?: () => void}){

    const postImgs = parseImagens(post.imagens);
    const statusLabel = STATUS_LABEL[post.status];

    return(
        <div className="p-3 bg-white dark:bg-gray-900 rounded-2xl my-2 sm:m-2 border-gray-500 dark:border-gray-700 border">
            <div className="flex flex-row">
                <Image
                    className="size-12 shrink-0 rounded-full object-cover border-2 border-black dark:border-gray-600"
                    src={post.projeto.foto || `https://ui-avatars.com/api/?name=${post.projeto.nome}&background=0D8ABC&color=fff&size=128`}
                    alt={`Foto do projeto ${post.projeto.nome}`}
                    width={48}
                    height={48}
                    unoptimized
                />
                <div className="ml-3 sm:ml-6 grow min-w-0">
                    <h1 className="font-bold text-xl sm:text-2xl break-words">{post.titulo}</h1>
                    <p className="text-sm">{post.projeto.nome}</p>
                </div>
                <div className="flex items-start gap-2">
                    {statusLabel && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                            {statusLabel}
                        </span>
                    )}
                    {onEdit && <EditButton onClick={onEdit} />}
                </div>
            </div>
            <p className="mt-3 mx-1 sm:mx-2 whitespace-pre-line break-words">{post.corpo}</p>
           <div className="mt-4 w-full sm:px-4">
                <GaleriaPost postImgs={postImgs} titulo={post.titulo}/>
           </div>
        </div>
    )
}
