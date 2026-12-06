import PostScroll from "@/app/ui/post-scroll"

export default async function ProjectPosts({params} : {params : Promise<{id : string}>}){
    const id = (await params).id

    return(
        // 16px de respiro como as outras abas (p-4), descontando a margem do card do post (my-2, e m-2 no sm+)
        <div className="px-4 py-2 sm:p-2">
            <PostScroll id={id}/>
        </div>
    )
}