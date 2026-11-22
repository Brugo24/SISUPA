'use client';

import { createContext, useContext } from 'react';
import type { LeaderProject } from '../lib/permissions';

// Só controla o que aparece na tela. A permissão de verdade é checada nas server actions.
const LeaderProjectsContext = createContext<LeaderProject[]>([]);

export function PermissionsProvider({
  leaderProjects,
  children,
}: {
  leaderProjects: LeaderProject[];
  children: React.ReactNode;
}) {
  return <LeaderProjectsContext.Provider value={leaderProjects}>{children}</LeaderProjectsContext.Provider>;
}

// Projetos que o usuário logado lidera
export function useLeaderProjects() {
  return useContext(LeaderProjectsContext);
}

// O usuário pode gerenciar o conteúdo deste projeto?
export function useIsLeaderOf(projetoId: string | undefined) {
  const projects = useLeaderProjects();
  return !!projetoId && projects.some((p) => p.id === projetoId);
}
