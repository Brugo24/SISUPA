'use client';

import { createContext, useContext } from 'react';
import type { Permissao, ProjectAccess } from '../lib/permission-types';

// Só controla o que aparece na tela. A permissão de verdade é checada nas server actions.
const ProjectAccessContext = createContext<ProjectAccess[]>([]);

export function PermissionsProvider({
  projectAccess,
  children,
}: {
  projectAccess: ProjectAccess[];
  children: React.ReactNode;
}) {
  return <ProjectAccessContext.Provider value={projectAccess}>{children}</ProjectAccessContext.Provider>;
}

// Projetos em que o usuário logado tem a permissão (o Líder tem todas)
export function useProjectsWith(permissao: Permissao) {
  return useContext(ProjectAccessContext).filter((p) => p.permissoes.includes(permissao));
}

// O usuário pode fazer `permissao` neste projeto?
export function useCan(projetoId: string | undefined, permissao: Permissao) {
  const projects = useProjectsWith(permissao);
  return !!projetoId && projects.some((p) => p.id === projetoId);
}

// O usuário é Líder deste projeto?
export function useIsLeaderOf(projetoId: string | undefined) {
  const projects = useContext(ProjectAccessContext);
  return !!projetoId && projects.some((p) => p.id === projetoId && p.lider);
}
