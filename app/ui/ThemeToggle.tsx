'use client';

import { useEffect, useState } from 'react';
import { MoonIcon, SunIcon } from '@heroicons/react/24/outline';
import { THEME_COOKIE, type Theme } from '../lib/theme';

function systemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// `savedTheme` vem do cookie (lido no servidor). Se for null, segue o navegador.
export default function ThemeToggle({ savedTheme }: { savedTheme: Theme | null }) {
  const [theme, setTheme] = useState<Theme | null>(savedTheme);

  // Sem preferência salva: descobre e acompanha o tema do navegador
  useEffect(() => {
    if (savedTheme) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setTheme(systemTheme());
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [savedTheme]);

  function toggle() {
    const next: Theme = (theme ?? systemTheme()) === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(next);
    root.dataset.colorMode = next; // usado pelo editor de Markdown
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    setTheme(next);
  }

  const isDark = theme === 'dark';
  const label = isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="flex h-9 w-9 items-center justify-center rounded-full text-gray-600 transition hover:cursor-pointer hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
    >
      {/* Antes de saber o tema (sem cookie, ainda no servidor), mostra a lua */}
      {isDark ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
    </button>
  );
}
