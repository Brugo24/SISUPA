import { ClockIcon } from "@heroicons/react/24/outline";

// Selo pequeno para os cards de itens que já passaram
export function SeloEncerrado({ texto = 'Encerrado' }: { texto?: string }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-gray-300 px-2 py-0.5 text-xs font-semibold text-gray-700 dark:bg-gray-700 dark:text-gray-200">
      {texto}
    </span>
  );
}

// Aviso no topo dos modais e da página do evento
export function AvisoEncerrado({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" className="mb-4 flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-medium text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
      <ClockIcon className="h-5 w-5 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
