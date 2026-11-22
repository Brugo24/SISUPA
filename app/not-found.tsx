import { redirect } from 'next/navigation';

// Qualquer URL inexistente leva para a página inicial.
// (Usuários não logados já são enviados ao login pelo proxy antes de chegar aqui.)
export default function NotFound() {
  redirect('/inicial');
}
