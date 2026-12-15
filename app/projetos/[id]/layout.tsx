import { fetchProjetoPorId } from "@/app/lib/data"
import Image from "next/image";
import ProcessesWidget from "@/app/ui/processesWidget";
import EventsWidget from "@/app/ui/eventsWidget";
import ProjectNavBar from "@/app/ui/projectNavBar";
import EditProjectButton from "@/app/ui/editProjectModal";
import FollowButton from "@/app/ui/FollowButton";
import ProjectImageButton from "@/app/ui/ProjectImageButton";
import { estaSeguindo } from "@/app/lib/notification-actions";
import { auth } from "@/auth";
import { prisma } from "@/app/lib/prisma";
import type { Metadata } from "next";

// Título da aba com o nome do projeto (só os campos de texto, sem as imagens)
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const projeto = await prisma.projeto.findUnique({
        where: { id: (await params).id },
        select: { nome: true, descricaoCurta: true },
    });
    if (!projeto) return { title: "Projeto" };
    return { title: projeto.nome, description: projeto.descricaoCurta || undefined };
}

export default async function PaginaProjetoLayout({params, children}: {params: Promise<{id : string}>, children : React.ReactNode},){
    const id = (await params).id;
    const [projeto, session] = await Promise.all([fetchProjetoPorId(id), auth()]);

    return(
        <div className="flex flex-col gap-6 p-3 sm:p-5 lg:flex-row lg:gap-3">
            <div className="w-full min-w-0 lg:w-2/3">
                <div className="overflow-hidden relative top-0 h-32 sm:h-40 rounded-2xl border border-gray-300 dark:border-gray-700">
                    <Image
                    className="object-cover" 
                    src={projeto?.banner || '/placeholder/placeholder_banner.jpg'}
                    alt={`Banner do projeto ${projeto?.nome ?? ""}`}
                    unoptimized
                    fill
                    />
                    {projeto && (
                        <ProjectImageButton projetoId={projeto.id} campo="banner" imagemAtual={projeto.banner} className="absolute top-2 right-2" />
                    )}
                </div>
                <div className="relative z-10 w-fit -mt-12 sm:-mt-26 ml-5 sm:ml-15">
                    <div className="rounded-full border-2 border-gray-400 dark:border-gray-700 size-24 sm:size-[150px] overflow-hidden">
                        <Image 
                        className="size-full object-cover"
                        src={projeto?.foto || `https://ui-avatars.com/api/?name=${projeto?.nome}&background=0D8ABC&color=fff&size=128`}
                        alt={`Foto do projeto ${projeto?.nome ?? ""}`}
                        unoptimized
                        width={150}
                        height={120}
                        />
                    </div>
                    {projeto && (
                        <ProjectImageButton projetoId={projeto.id} campo="foto" imagemAtual={projeto.foto} className="absolute bottom-0 right-0" />
                    )}
                </div>
                <div className="flex items-start justify-between gap-2 ml-2 sm:ml-5 mt-4 sm:mt-8">
                    <h2 className="text-2xl font-bold break-words min-w-0">{projeto?.nome}</h2>
                    {projeto && (
                        <div className="flex shrink-0 items-start gap-2">
                            {session?.user && <FollowButton projetoId={projeto.id} seguindoInicial={await estaSeguindo(projeto.id)} />}
                            <EditProjectButton
                                projeto={{ id: projeto.id, descricaoCurta: projeto.descricaoCurta, descricao: projeto.descricao }}
                            />
                        </div>
                    )}
                </div>
                <p className="ml-2 sm:ml-5 mt-2">{projeto?.descricaoCurta}</p>
                <ProjectNavBar id={id} logado={!!session?.user}/>
                <div className="border-b border-gray-500 dark:border-gray-700 mt-1"></div>
                {children}
            </div>
            <div className="hidden h-fit w-full flex-col lg:flex lg:w-1/3">
                {/*Componente vagas novas*/}
                <EventsWidget/>
                {/*Componente vagas se encerrando*/}
                <ProcessesWidget/>
            </div>
        </div>
    )
}