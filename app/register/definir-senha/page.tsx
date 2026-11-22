import { Metadata } from 'next';
import Link from 'next/link';
import { AlertCircle } from 'lucide-react';
import { verifyRegisterToken } from '@/app/lib/token';
import { prisma } from '@/app/lib/prisma';
import SetPasswordForm from '@/app/ui/SetPasswordForm';

export const metadata: Metadata = {
  title: 'Criar senha',
};

export default async function SetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { token } = await searchParams;
  const tokenValue = typeof token === 'string' ? token : undefined;
  const email = verifyRegisterToken(tokenValue);
  const alreadyRegistered = email
    ? !!(await prisma.usuario.findUnique({ where: { email }, select: { id: true } }))
    : false;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-8 shadow-xl transition-all">
        {!email || alreadyRegistered ? (
          <div className="space-y-4 py-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
              <AlertCircle className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {alreadyRegistered ? 'Conta já criada' : 'Link inválido'}
            </h2>
            <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
              {alreadyRegistered
                ? 'Este e-mail já possui uma senha cadastrada. Faça o login para continuar.'
                : 'Este link é inválido ou expirou. Solicite um novo link de cadastro.'}
            </p>
            <Link
              href={alreadyRegistered ? '/login' : '/register'}
              className="mt-4 inline-block text-xs font-semibold text-blue-600 dark:text-blue-400 underline transition hover:text-blue-800 dark:hover:text-blue-300"
            >
              {alreadyRegistered ? 'Ir para o login' : 'Solicitar novo link'}
            </Link>
          </div>
        ) : (
          <SetPasswordForm token={tokenValue!} email={email} />
        )}
      </div>
    </div>
  );
}
