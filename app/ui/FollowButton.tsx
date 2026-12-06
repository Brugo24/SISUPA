'use client';

import { useState, useTransition } from "react";
import { BellIcon } from "@heroicons/react/24/outline";
import { BellAlertIcon } from "@heroicons/react/24/solid";
import { alternarSeguirAction } from "@/app/lib/notification-actions";

// Sino do projeto: ativa/desativa as notificações de publicações, eventos e processos seletivos
export default function FollowButton({ projetoId, seguindoInicial }: { projetoId: string; seguindoInicial: boolean }) {
  const [seguindo, setSeguindo] = useState(seguindoInicial);
  const [erro, setErro] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function alternar() {
    setErro(null);
    startTransition(async () => {
      const res = await alternarSeguirAction(projetoId);
      if (res.error) setErro(res.error);
      else if (typeof res.seguindo === 'boolean') setSeguindo(res.seguindo);
    });
  }

  const label = seguindo ? 'Desativar notificações deste projeto' : 'Ativar notificações deste projeto';

  return (
    <div className="flex flex-col items-end">
      <button
        type="button"
        onClick={alternar}
        disabled={pending}
        aria-pressed={seguindo}
        aria-label={label}
        title={label}
        className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition hover:cursor-pointer disabled:opacity-60 ${
          seguindo
            ? 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700 dark:border-blue-500 dark:bg-blue-500 dark:hover:bg-blue-600'
            : 'border-gray-300 text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800'
        }`}
      >
        {seguindo ? <BellAlertIcon className="h-4 w-4" /> : <BellIcon className="h-4 w-4" />}
        <span className="hidden sm:inline">{seguindo ? 'Notificações ativas' : 'Ativar notificações'}</span>
      </button>
      {erro && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{erro}</p>}
    </div>
  );
}
