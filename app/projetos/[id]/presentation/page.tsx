import { fetchProjetoPorId } from "@/app/lib/data"

export default async function Apresentação({params} : {params: Promise<{id : string}>}){
    const id = (await params).id
    const projeto = await fetchProjetoPorId(id);
    return(
        <div className="p-4 rounded-xl">
            <p className="whitespace-pre-line break-words leading-relaxed text-gray-800 dark:text-gray-200">
                {projeto?.descricao}
            </p>
    </div>
    )
}