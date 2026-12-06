// Constantes de permissão por cargo. Sem dependências de servidor, para poder ser usado em componentes de cliente.

export const PERMISSOES = ['publicacoes', 'eventos', 'processos', 'apresentacao'] as const;
export type Permissao = (typeof PERMISSOES)[number];

export const PERMISSAO_LABEL: Record<Permissao, string> = {
  publicacoes: 'Publicações',
  eventos: 'Eventos',
  processos: 'Processos seletivos',
  apresentacao: 'Editar apresentação',
};

// Um projeto do qual o usuário logado participa e o que ele pode fazer nele
export type ProjectAccess = { id: string; nome: string; lider: boolean; permissoes: Permissao[] };
