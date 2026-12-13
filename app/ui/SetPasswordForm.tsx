'use client';

import { useActionState } from 'react';
import { KeyRound, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { resetPasswordAction, setPasswordAction, type SetPasswordState } from '@/app/lib/actions';

const initialState: SetPasswordState = {};

const TEXTOS = {
  register: { titulo: 'Crie sua senha', descricao: 'Defina uma senha para', botao: 'Criar senha e entrar' },
  reset: { titulo: 'Nova senha', descricao: 'Escolha uma nova senha para', botao: 'Salvar nova senha e entrar' },
};

// Formulário de senha do cadastro (register) e da recuperação de senha (reset)
export default function SetPasswordForm({ token, email, mode = 'register' }: {
  token: string;
  email: string;
  mode?: 'register' | 'reset';
}) {
  const [state, formAction, isPending] = useActionState(mode === 'reset' ? resetPasswordAction : setPasswordAction, initialState);
  const textos = TEXTOS[mode];

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{textos.titulo}</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {textos.descricao} <strong className="text-gray-900 dark:text-gray-100">{email}</strong>.
        </p>
      </div>

      {state.message && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{state.message}</span>
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="token" value={token} />

        {[
          { id: 'password', label: 'Senha', placeholder: 'Mínimo de 6 caracteres' },
          { id: 'confirmPassword', label: 'Confirmar senha', placeholder: 'Repita a senha' },
        ].map((field) => (
          <div key={field.id}>
            <label htmlFor={field.id} className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-300">
              {field.label}
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400 dark:text-gray-500">
                <KeyRound className="h-5 w-5" />
              </div>
              <input
                id={field.id}
                name={field.id}
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                placeholder={field.placeholder}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-700 py-3 pr-4 pl-10 text-sm text-gray-900 dark:text-gray-100 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 disabled:opacity-50"
                readOnly={isPending}
              />
            </div>
          </div>
        ))}

        <button
          type="submit"
          disabled={isPending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:cursor-pointer hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Salvando...</span>
            </>
          ) : (
            <>
              <span>{textos.botao}</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
