'use client';

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BellIcon } from "@heroicons/react/24/outline";
import {
  listarNotificacoesAction,
  marcarTodasLidasAction,
  type NotificacaoItem,
} from "@/app/lib/notification-actions";

const TIPO_LABEL: Record<NotificacaoItem['tipo'], string> = {
  publicacao: 'Nova publicação',
  evento: 'Novo evento',
  processo: 'Novo processo seletivo',
};

const INTERVALO_MS = 60_000;

function tempoRelativo(data: Date) {
  const segundos = Math.round((Date.now() - new Date(data).getTime()) / 1000);
  if (segundos < 60) return 'agora';
  const minutos = Math.round(segundos / 60);
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.round(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  const dias = Math.round(horas / 24);
  if (dias < 30) return `há ${dias} ${dias === 1 ? 'dia' : 'dias'}`;
  return new Date(data).toLocaleDateString('pt-BR');
}

// Sino do cabeçalho: mostra as notificações dos projetos que o usuário segue
export default function NotificationBell() {
  const [aberto, setAberto] = useState(false);
  const [naoLidas, setNaoLidas] = useState(0);
  const [itens, setItens] = useState<NotificacaoItem[] | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const carregar = useCallback(async () => {
    try {
      const res = await listarNotificacoesAction();
      setNaoLidas(res.naoLidas);
      setItens(res.itens);
      return res;
    } catch {
      // Falha de rede: tenta de novo no próximo ciclo
      return null;
    }
  }, []);

  // O layout não renderiza de novo ao navegar, então busca ao montar, ao voltar para a aba e a cada minuto
  useEffect(() => {
    const primeira = setTimeout(carregar, 0);
    const id = setInterval(carregar, INTERVALO_MS);
    window.addEventListener('focus', carregar);
    return () => {
      clearTimeout(primeira);
      clearInterval(id);
      window.removeEventListener('focus', carregar);
    };
  }, [carregar]);

  // Fecha ao clicar fora ou apertar Esc
  useEffect(() => {
    if (!aberto) return;
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setAberto(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setAberto(false);
    }
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [aberto]);

  async function alternar() {
    const abrir = !aberto;
    setAberto(abrir);
    if (abrir) {
      const res = await carregar();
      // Abrir a lista conta como "vi tudo"; os itens continuam destacados até fechar
      if (res && res.naoLidas > 0) {
        setNaoLidas(0);
        await marcarTodasLidasAction();
      }
    } else if (itens) {
      setItens(itens.map((n) => ({ ...n, lida: true })));
    }
  }

  const label = naoLidas === 0
    ? 'Notificações'
    : `Notificações (${naoLidas} ${naoLidas === 1 ? 'não lida' : 'não lidas'})`;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={alternar}
        aria-label={label}
        title={label}
        aria-expanded={aberto}
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-gray-600 transition hover:cursor-pointer hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
      >
        <BellIcon className="h-5 w-5" />
        {naoLidas > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-[18px] text-white">
            {naoLidas > 9 ? '9+' : naoLidas}
          </span>
        )}
      </button>

      {aberto && (
        <div className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">
          <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Notificações</p>
          </div>

          <ul className="max-h-96 overflow-y-auto">
            {itens === null && (
              <li className="px-4 py-6 text-center text-sm text-gray-500 dark:text-gray-400">Carregando…</li>
            )}
            {itens?.length === 0 && (
              <li className="px-4 py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                Nenhuma notificação ainda. Ative o sino na página de um projeto para acompanhar as novidades.
              </li>
            )}
            {itens?.map((n) => (
              <li key={n.id} className="border-b border-gray-100 last:border-0 dark:border-gray-800">
                <Link
                  href={n.link}
                  onClick={() => setAberto(false)}
                  className={`block px-4 py-3 transition hover:bg-gray-50 dark:hover:bg-gray-800 ${
                    n.lida ? '' : 'bg-blue-50/70 dark:bg-blue-950/40'
                  }`}
                >
                  <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    {TIPO_LABEL[n.tipo] ?? 'Novidade'} · {n.projetoNome}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-sm text-gray-900 dark:text-gray-100">{n.titulo}</p>
                  <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{tempoRelativo(n.criadaEm)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
