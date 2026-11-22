import LoginForm from '../ui/LoginForm';
import { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

export const metadata : Metadata = {
  title: 'Login',
}

export default function LoginPage() {
  return (
    <main className="flex items-center justify-center md:h-screen">
      <div className="relative mx-auto flex w-full max-w-[400px] flex-col space-y-2.5 p-4 md:-mt-32">
        <Suspense>
          <LoginForm />
          <Link
            href="/register"
            className="mt-4 flex w-full h-10 items-center hover:cursor-pointer bg-white dark:bg-gray-900 border border-gray-500 dark:border-gray-700 rounded-md justify-center"
          >
            <span className='my-aut text-2x'>Primeiro acesso?</span>
          </Link>
        </Suspense>
      </div>
    </main>
  );
}
