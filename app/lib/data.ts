'use server';
import { Projeto } from "@/prisma/lib/generated/prisma-client/client";
import { PostComProjeto, ImagemMedia, EventoComProjeto, ProcessWithProject} from "./definitions";
import { prisma } from "./prisma";
import { getProjectsWith } from "./permissions";
import { auth } from "@/auth";
import { inicioDeHojeEmBrasilia } from "./encerrado";

// Processos seletivos só aparecem para quem está logado
async function logado() {
    return !!(await auth())?.user;
}

// Posts publicados aparecem para todos; rascunhos e arquivados só para quem pode publicar no projeto
async function filtroVisibilidadePosts() {
    const projetos = await getProjectsWith('publicacoes');
    return { OR: [{ status: 'PUBLICADO' }, { projetoId: { in: projetos } }] };
}

export async function fetchPosts(idAtual : string, id?: string) {
    const visibilidade = await filtroVisibilidadePosts();
    const data : PostComProjeto[] = await prisma.post.findMany({
        take: 5,
        skip: 1,
        cursor:{
            id: idAtual
        },
        include:{
            projeto:{
                select: {
                    foto: true,
                    nome: true
                }
            }
        },
        orderBy:{
            postadoEm:"desc"
        },
        where:{
            projetoId: id,
            ...visibilidade,
        }
    });

    return data;
}

export async function fetchPostsIniciais(id?: string) {
    const visibilidade = await filtroVisibilidadePosts();
    const data : PostComProjeto[] = await prisma.post.findMany({
        take: 5,
        include:{
            projeto:{
                select: {
                    foto: true,
                    nome: true
                }
            }
        },
        orderBy: {
            postadoEm: "desc"
        },
        where:{
            projetoId: id,
            ...visibilidade,
        }
    });

    return data;
}

export async function fetchProjetosIniciais(query:string) {
    const data : Projeto[] = await prisma.projeto.findMany({
        where:{
            nome:{
                contains: query,
                mode: "insensitive"
            }
        },
        take: 9,
        orderBy:{
            nome: "asc"
        }
    })

    return data;
}

export async function fetchProjetos(query : string, idAtual: string) {
    const data : Projeto[] = await prisma.projeto.findMany({
        where:{
            nome:{
                contains: query,
                mode: "insensitive"
            }
        },
        take: 9,
        skip: 1,
        cursor:{
            id: idAtual
        },
        orderBy:{
            nome:"asc"
        }
    })

    return data;
}

export async function fetchProjetoPorId(id: string){
    const data = await prisma.projeto.findUnique({
        where:{
            id: id
        }
    })

    return data;
}

export async function fetchImagensIniciaisPorProjeto(idProjeto : string) {
    const data : ImagemMedia[] = await prisma.post.findMany({
        take: 5,
        where:{
            imagens:{
                not: null
            },
            projetoId: idProjeto,
            status: 'PUBLICADO',
        },
        select:{
            imagens: true,
            id: true
        },
        orderBy:{
            postadoEm: "desc"
        }
    })

    return data;
}

export async function fetchImagensPorProjeto(idProjeto : string, idAtual : string) {
    const data : ImagemMedia[] = await prisma.post.findMany({
        take: 5,
        skip: 1,
        where:{
            imagens:{
                not: null
            },
            projetoId: idProjeto,
            status: 'PUBLICADO',
        },
        select:{
            imagens: true,
            id: true
        },
        orderBy:{
            postadoEm: "desc"
        },
        cursor:{
            id: idAtual
        }
    })

    return data;
}

export async function fetchEventByID(eventId : string) {
    const data = await prisma.evento.findUnique({
        where:{
            id: eventId
        },
        include:{
            projeto:{
                select:{
                    nome: true,
                    foto: true
                }
            }
        }
    })

    return data;
}

// ---------------------------------------------------------------------------
// Eventos e processos seletivos: primeiro os em aberto (do mais próximo para o
// mais distante), depois os encerrados (do mais recente para o mais antigo).
//
// A paginação continua por cursor, mas o cursor guarda também a fase da lista:
// { fase: 'abertos', lastId } percorre os em aberto; quando eles acabam, a mesma
// chamada completa a página com os primeiros encerrados e o cursor passa a
// { fase: 'encerrados', lastId }. cursor null = não há mais itens.
// O "hoje" é o dia de Brasília, a mesma regra de app/lib/encerrado.ts.
// ---------------------------------------------------------------------------

export type FaseLista = 'abertos' | 'encerrados';
export type CursorLista = { fase: FaseLista; lastId?: string } | null;
export type PaginaLista<T> = { itens: T[]; cursor: CursorLista };

const CURSOR_INICIAL: CursorLista = { fase: 'abertos' };

async function paginarAbertosPrimeiro<T extends { id: string }>(
    take: number,
    cursor: CursorLista,
    buscar: (fase: FaseLista, take: number, lastId?: string) => Promise<T[]>,
): Promise<PaginaLista<T>> {
    if (!cursor) return { itens: [], cursor: null };
    const itens: T[] = [];
    let { fase, lastId } = cursor;
    while (true) {
        itens.push(...await buscar(fase, take - itens.length, lastId));
        if (itens.length >= take) return { itens, cursor: { fase, lastId: itens[itens.length - 1].id } };
        if (fase === 'encerrados') return { itens, cursor: null };
        fase = 'encerrados';
        lastId = undefined;
    }
}

// Paginação do Prisma a partir do último id já mostrado (pula o próprio item do cursor)
function aPartirDe(lastId?: string) {
    return { skip: lastId ? 1 : 0, cursor: lastId ? { id: lastId } : undefined };
}

const incluiProjeto = { projeto: { select: { nome: true, foto: true } } };

function buscaEvento(query?: string) {
    return {
        OR: [
            { nome: { contains: query, mode: "insensitive" as const } },
            { projeto: { nome: { contains: query, mode: "insensitive" as const } } },
        ],
    };
}

// `id` = id do projeto (aba de eventos do projeto). Sem cursor = primeira página.
export async function fetchEventos(cursor: CursorLista = CURSOR_INICIAL, query?: string, id?: string): Promise<PaginaLista<EventoComProjeto>> {
    const hoje = inicioDeHojeEmBrasilia();
    return paginarAbertosPrimeiro(15, cursor, (fase, take, lastId) =>
        prisma.evento.findMany({
            take,
            ...aPartirDe(lastId),
            where: {
                ...buscaEvento(query),
                projetoId: id,
                dataHora: fase === 'abertos' ? { gte: hoje } : { lt: hoje },
            },
            orderBy: fase === 'abertos'
                ? [{ dataHora: "asc" }, { id: "asc" }]
                : [{ dataHora: "desc" }, { id: "desc" }],
            include: incluiProjeto,
        })
    );
}

// Widget: só os eventos a partir de hoje
export async function fetchEventsforWidget() {
    const data : EventoComProjeto[] = await prisma.evento.findMany({
        take: 5,
        where: { dataHora: { gte: inicioDeHojeEmBrasilia() } },
        include: incluiProjeto,
        orderBy: [{ dataHora: "asc" }, { id: "asc" }],
    })

    return data
}

function buscaProcesso(query?: string) {
    return {
        OR: [
            { titulo: { contains: query, mode: "insensitive" as const } },
            { projeto: { nome: { contains: query, mode: "insensitive" as const } } },
        ],
    };
}

export async function fetchProcessosSeletivos(cursor: CursorLista = CURSOR_INICIAL, query?: string): Promise<PaginaLista<ProcessWithProject>> {
    if (!(await logado())) return { itens: [], cursor: null };
    const hoje = inicioDeHojeEmBrasilia();
    return paginarAbertosPrimeiro(10, cursor, (fase, take, lastId) =>
        prisma.processoSeletivo.findMany({
            take,
            ...aPartirDe(lastId),
            where: {
                ...buscaProcesso(query),
                dataLimite: fase === 'abertos' ? { gte: hoje } : { lt: hoje },
            },
            orderBy: fase === 'abertos'
                ? [{ dataLimite: "asc" }, { id: "asc" }]
                : [{ dataLimite: "desc" }, { id: "desc" }],
            include: incluiProjeto,
        })
    );
}

// Widget: só os processos com data limite a partir de hoje
export async function fetchSelectionProcessesforWidget() {
    if (!(await logado())) return [];
    const data : ProcessWithProject[] = await prisma.processoSeletivo.findMany({
        take: 5,
        where: { dataLimite: { gte: inicioDeHojeEmBrasilia() } },
        include: incluiProjeto,
        orderBy: [{ dataLimite: "asc" }, { id: "asc" }],
    })

    return data
}
