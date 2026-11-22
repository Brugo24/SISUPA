export type Theme = 'light' | 'dark';

// Preferência de tema salva em cookie (lido no servidor para evitar "piscar" ao carregar)
export const THEME_COOKIE = 'sisupa-theme';

export function parseTheme(value: string | undefined): Theme | null {
  return value === 'light' || value === 'dark' ? value : null;
}
