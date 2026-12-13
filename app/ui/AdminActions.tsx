'use client';

import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { CheckIcon, EyeIcon, PlusIcon, UserPlusIcon, EyeSlashIcon, ShieldCheckIcon, ShieldExclamationIcon, TrashIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { alterarStatusPostAction, atualizarUsuarioAction, criarProjetoAction, definirAdminAction, definirLiderAction, removerLiderAction, excluirProjetoAction, excluirUsuarioAction } from '../lib/admin-actions';
import { excluirEventoAction, excluirPostAction, excluirProcessoSeletivoAction, type FormState } from '../lib/content-actions';
import { FormErrorMessage, SubmitButton, inputClass, labelClass, submitWithoutReset } from './formParts';
import EditButton from './EditButton';

const smallInput =
  'w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900';

const dangerButton =
  'flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 hover:cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-950/50';

const neutralButton =
  'flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:cursor-pointer disabled:cursor-not-allowed disabled:opacity-60';

// Roda uma action com confirmação e guarda o erro
function useConfirmedAction() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();

  function run(confirmText: string | null, action: () => Promise<FormState>) {
    if (confirmText && !confirm(confirmText)) return;
    setError(undefined);
    start(async () => {
      const result = await action();
      if (result.error) setError(result.error);
      else router.refresh();
    });
  }
  return { pending, error, run };
}

// ---------------------------------------------------------------------------
// Usuários
// ---------------------------------------------------------------------------

type UsuarioAdmin = { id: string; nome: string; email: string; curso: string | null; admin: boolean };

export function AdminUserActions({ usuario, souEu }: { usuario: UsuarioAdmin; souEu: boolean }) {
  const [editing, setEditing] = useState(false);
  const [editState, editAction, editPending] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await atualizarUsuarioAction(prev, formData);
    if (result.ok) setEditing(false);
    return result;
  }, {});
  const { pending, error, run } = useConfirmedAction();

  if (editing) {
    return (
      <form onSubmit={submitWithoutReset(editAction)} className="flex w-full flex-col gap-2 sm:w-auto">
        <input type="hidden" name="id" value={usuario.id} />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <input name="nome" defaultValue={usuario.nome} required maxLength={100} aria-label="Nome" placeholder="Nome" className={smallInput} autoFocus />
          <input name="email" type="email" defaultValue={usuario.email} required aria-label="E-mail" placeholder="E-mail" className={smallInput} />
          <input name="curso" defaultValue={usuario.curso ?? ''} maxLength={100} aria-label="Curso" placeholder="Curso (opcional)" className={smallInput} />
        </div>
        <div className="flex items-center justify-end gap-1">
          {editState.error && <p className="mr-auto text-xs text-red-600 dark:text-red-400">{editState.error}</p>}
          <button type="submit" disabled={editPending} className={`${neutralButton} text-green-700 dark:text-green-400`}>
            <CheckIcon className="h-4 w-4" /> Salvar
          </button>
          <button type="button" onClick={() => setEditing(false)} className={neutralButton}>
            <XMarkIcon className="h-4 w-4" /> Cancelar
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap items-center justify-end gap-1">
        <EditButton onClick={() => setEditing(true)} />
        {!souEu && (
          <>
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                run(
                  usuario.admin
                    ? `Remover o papel de administrador de ${usuario.nome}?`
                    : `Tornar ${usuario.nome} administrador do sistema? Essa pessoa poderá gerenciar usuários e moderar qualquer conteúdo.`,
                  () => definirAdminAction(usuario.id, !usuario.admin),
                )
              }
              className={neutralButton}
            >
              {usuario.admin ? <ShieldExclamationIcon className="h-4 w-4" /> : <ShieldCheckIcon className="h-4 w-4" />}
              {usuario.admin ? 'Remover admin' : 'Tornar admin'}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                run(
                  `Excluir a conta de ${usuario.nome} (${usuario.email})? Os vínculos com projetos, inscrições e notificações dessa pessoa também serão apagados. Essa ação não pode ser desfeita.`,
                  () => excluirUsuarioAction(usuario.id),
                )
              }
              className={dangerButton}
            >
              <TrashIcon className="h-4 w-4" /> Excluir
            </button>
          </>
        )}
      </div>
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Conteúdos
// ---------------------------------------------------------------------------

export type TipoConteudo = 'posts' | 'eventos' | 'processos';

const EXCLUIR: Record<TipoConteudo, (id: string) => Promise<FormState>> = {
  posts: excluirPostAction,
  eventos: excluirEventoAction,
  processos: excluirProcessoSeletivoAction,
};

export function AdminContentActions({ tipo, id, titulo, status }: {
  tipo: TipoConteudo;
  id: string;
  titulo: string;
  status?: string;
}) {
  const { pending, error, run } = useConfirmedAction();
  const oculto = status === 'ARQUIVADO';

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-1">
        {tipo === 'posts' && status !== 'RASCUNHO' && (
          <button
            type="button"
            disabled={pending}
            title={oculto ? 'Voltar a mostrar a publicação' : 'Arquivar: some do feed, mas não é apagada'}
            onClick={() => run(null, () => alterarStatusPostAction(id, oculto ? 'PUBLICADO' : 'ARQUIVADO'))}
            className={neutralButton}
          >
            {oculto ? <EyeIcon className="h-4 w-4" /> : <EyeSlashIcon className="h-4 w-4" />}
            {oculto ? 'Republicar' : 'Ocultar'}
          </button>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() => run(`Excluir "${titulo}"? Essa ação não pode ser desfeita.`, () => EXCLUIR[tipo](id))}
          className={dangerButton}
        >
          <TrashIcon className="h-4 w-4" /> Excluir
        </button>
      </div>
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Projetos
// ---------------------------------------------------------------------------

export function NovoProjetoForm() {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(criarProjetoAction, {});
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      router.refresh();
    }
  }, [state, router]);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:cursor-pointer hover:bg-blue-700"
      >
        <PlusIcon className="h-5 w-5" /> Novo projeto
      </button>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={submitWithoutReset(formAction)}
      className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"
    >
      <div className="flex items-center justify-between">
        <p className="font-semibold text-gray-900 dark:text-gray-100">Novo projeto</p>
        <button type="button" onClick={() => setOpen(false)} aria-label="Fechar" className="rounded-lg p-1 text-gray-500 hover:cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800">
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>
      <FormErrorMessage state={state} />
      {state.ok && <p className="text-sm text-green-700 dark:text-green-400">Projeto criado.</p>}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="proj-nome">Nome</label>
          <input id="proj-nome" name="nome" required maxLength={100} className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="proj-lider">E-mail do líder (opcional)</label>
          <input id="proj-lider" name="emailLider" type="email" placeholder="pessoa@exemplo.com" className={inputClass} />
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor="proj-desc">Descrição curta</label>
          <input id="proj-desc" name="descricaoCurta" required maxLength={200} className={inputClass} />
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor="proj-contato">Contato (opcional)</label>
          <input id="proj-contato" name="contato" maxLength={200} placeholder="E-mail, Instagram..." className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="proj-foto">Foto (opcional)</label>
          <input id="proj-foto" name="foto" type="file" accept="image/*" className="w-full text-sm" />
        </div>
        <div>
          <label className={labelClass} htmlFor="proj-banner">Banner (opcional)</label>
          <input id="proj-banner" name="banner" type="file" accept="image/*" className="w-full text-sm" />
        </div>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        O líder precisa já ter conta no SISUPA. Ele poderá editar a apresentação e gerenciar os membros do projeto.
      </p>
      <div className="flex justify-end">
        <SubmitButton pending={pending}>Criar projeto</SubmitButton>
      </div>
    </form>
  );
}

export function AdminProjectActions({ id, nome }: { id: string; nome: string }) {
  const { pending, error, run } = useConfirmedAction();
  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          run(
            `Excluir o projeto "${nome}"? Todas as publicações, eventos, processos seletivos, membros e seguidores dele também serão apagados. Essa ação não pode ser desfeita.`,
            () => excluirProjetoAction(id),
          )
        }
        className={dangerButton}
      >
        <TrashIcon className="h-4 w-4" /> Excluir
      </button>
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

// Líderes de um projeto: lista com "remover" e campo para adicionar um novo pelo e-mail
export function AdminLeaders({ projetoId, lideres }: {
  projetoId: string;
  lideres: { id: string; nome: string; email: string }[];
}) {
  const [adding, setAdding] = useState(false);
  const router = useRouter();
  const [state, formAction, pendingAdd] = useActionState(async (prev: FormState, formData: FormData) => {
    const result = await definirLiderAction(prev, formData);
    if (result.ok) {
      setAdding(false);
      router.refresh();
    }
    return result;
  }, {});
  const { pending, error, run } = useConfirmedAction();

  return (
    <div className="mt-1 space-y-1">
      <div className="flex flex-wrap items-center gap-1 text-sm">
        <span className="text-gray-500 dark:text-gray-400">Líder:</span>
        {lideres.length === 0 && <span className="text-gray-400 dark:text-gray-500">nenhum</span>}
        {lideres.map((l) => (
          <span key={l.id} title={l.email} className="flex items-center gap-1 rounded-full bg-sky-100 py-0.5 pl-2 pr-1 text-xs font-medium text-sky-800 dark:bg-sky-900/50 dark:text-sky-200">
            {l.nome}
            <button
              type="button"
              disabled={pending}
              aria-label={`Remover ${l.nome} como líder`}
              title="Remover como líder"
              onClick={() =>
                run(
                  `Remover ${l.nome} como líder? A pessoa continua no projeto com o cargo "Membro".`,
                  () => removerLiderAction(projetoId, l.id),
                )
              }
              className="rounded-full p-0.5 hover:cursor-pointer hover:bg-sky-200 dark:hover:bg-sky-800"
            >
              <XMarkIcon className="h-3 w-3" />
            </button>
          </span>
        ))}
        {!adding && (
          <button type="button" onClick={() => setAdding(true)} className={neutralButton}>
            <UserPlusIcon className="h-4 w-4" /> Definir líder
          </button>
        )}
      </div>
      {adding && (
        <form onSubmit={submitWithoutReset(formAction)} className="flex items-center gap-1">
          <input type="hidden" name="projetoId" value={projetoId} />
          <input name="email" type="email" required autoFocus placeholder="E-mail do usuário" aria-label="E-mail do novo líder" className={`${smallInput} max-w-64`} />
          <button type="submit" disabled={pendingAdd} title="Tornar líder" className={`${neutralButton} text-green-700 dark:text-green-400`}>
            <CheckIcon className="h-4 w-4" /> Salvar
          </button>
          <button type="button" onClick={() => setAdding(false)} title="Cancelar" className={neutralButton}>
            <XMarkIcon className="h-4 w-4" />
          </button>
        </form>
      )}
      {(state.error || error) && <p className="text-xs text-red-600 dark:text-red-400">{state.error ?? error}</p>}
    </div>
  );
}
