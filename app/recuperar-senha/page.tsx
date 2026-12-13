'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowRight, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { requestPasswordResetAction, type RegisterState } from '@/app/lib/actions';

const initialState: RegisterState = { status: 'idle' };

// Passo 1 da recuperação de senha: pedir o link por e-mail
export default function RecuperarSenhaPage() {
  const [email, setEmail] = useState('');
  const [state, formAction, isPending] = useActionState(requestPasswordResetAction, initialState);
  // Permite "descartar" o resultado atual (botão "Usar outro e-mail")
  const [dismissed, setDismissed] = useState<RegisterState | null>(null);

  const current = state === dismissed ? initialState : state;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-8 shadow-xl transition-all">

        {current.status === 'success' ? (
          <div className="animate-in fade-in zoom-in-95 space-y-4 py-4 text-center duration-300">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Verifique seu e-mail</h2>
            <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
              Se existir uma conta com <strong className="text-gray-900 dark:text-gray-100">{current.email}</strong>,
              enviamos um link para redefinir a senha. Ele vale por 1 hora. Confira também a caixa de spam.
            </p>
            <button
              type="button"
              onClick={() => {
                setDismissed(state);
                setEmail('');
              }}
              className="mt-4 text-xs font-semibold text-blue-600 dark:text-blue-400 underline transition hover:cursor-pointer hover:text-blue-800 dark:hover:text-blue-300"
            >
              Usar outro e-mail
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-2 text-center">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Esqueceu a senha?</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Informe o e-mail da sua conta para receber um link de redefinição de senha.
              </p>
            </div>

            {current.status === 'error' && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                <span>{current.message}</span>
              </div>
            )}

            <form action={formAction} className="space-y-4">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                  E-mail
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400 dark:text-gray-500">
                    <Mail className="h-5 w-5" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="seu.email@exemplo.com"
                    className="w-full rounded-xl border border-gray-300 dark:border-gray-700 py-3 pr-4 pl-10 text-sm text-gray-900 dark:text-gray-100 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 disabled:opacity-50"
                    readOnly={isPending}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isPending || !email}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:cursor-pointer hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Enviando link...</span>
                  </>
                ) : (
                  <>
                    <span>Enviar link</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-xs text-gray-500 dark:text-gray-400">
              Lembrou a senha?{' '}
              <Link href="/login" className="font-semibold text-blue-600 dark:text-blue-400 underline transition hover:text-blue-800 dark:hover:text-blue-300">
                Voltar ao login
              </Link>
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
