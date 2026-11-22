import { PencilSquareIcon } from "@heroicons/react/24/outline";

// Botão pequeno de editar, mostrado só para o líder do projeto
export default function EditButton({ onClick, label = 'Editar', className = '' }: {
  onClick: () => void;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      title={label}
      aria-label={label}
      className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:cursor-pointer transition ${className}`}
    >
      <PencilSquareIcon className="h-4 w-4" />
      <span>{label}</span>
    </button>
  );
}
