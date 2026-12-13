import { Metadata } from 'next';
import Link from 'next/link';
import { AlertCircle } from 'lucide-react';
import { verifyPasswordResetToken } from '@/app/lib/token';
import { prisma } from '@/app/lib/prisma';
import SetPasswordForm from '@/app/ui/SetPasswordForm';

export const metadata: Metadata = {
  title: 'Nova senha',
};

// Passo 2 da recuperação de senha: link do e-mail -> escolher a nova senha
export default async function NovaSenhaPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { token } = await searchParams;
  const tokenValue = typeof token === 'string' ? token : undefined;
  const email = await verifyPasswordResetToken(tokenValue, async (e) =>
    (await prisma.usuario.findUnique({ where: { email: e }, select: { senha: true } }))?.senha ?? null,
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-8 shadow-xl transition-all">
        {!email ? (
          <div className="space-y-4 py-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
              <AlertCircle className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Link inválido</h2>
            <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
              Este link é inválido, expirou ou já foi usado. Peça um novo link de recuperação.
            </p>
            <Link
              href="/recuperar-senha"
              className="mt-4 inline-block text-xs font-semibold text-blue-600 dark:text-blue-400 underline transition hover:text-blue-800 dark:hover:text-blue-300"
            >
              Pedir novo link
            </Link>
          </div>
        ) : (
          <SetPasswordForm token={tokenValue!} email={email} mode="reset" />
        )}
      </div>
    </div>
  );
}
