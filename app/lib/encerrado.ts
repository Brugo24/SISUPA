// Saber se um evento ou processo seletivo já passou.
// As datas são guardadas em UTC com o "horário de parede" digitado (ver content-actions.ts),
// então comparamos o dia guardado com o dia de hoje em Brasília (UTC-3, sem horário de verão).
// Sem dependências de servidor: pode ser usado em componentes de cliente.

const OFFSET_BRASILIA_MS = -3 * 60 * 60 * 1000;

function dia(data: Date | string) {
  return new Date(data).toISOString().slice(0, 10); // AAAA-MM-DD
}

function hojeEmBrasilia() {
  return new Date(Date.now() + OFFSET_BRASILIA_MS).toISOString().slice(0, 10);
}

// Meia-noite (UTC) do dia de hoje em Brasília, no mesmo formato das datas guardadas.
// Para filtrar no banco: em aberto = data >= este instante.
export function inicioDeHojeEmBrasilia() {
  return new Date(`${hojeEmBrasilia()}T00:00:00Z`);
}

// Evento: encerrado a partir do dia seguinte ao evento
export function eventoEncerrado(dataHora: Date | string) {
  return dia(dataHora) < hojeEmBrasilia();
}

// Processo seletivo: inscrições valem até o fim do dia da data limite
export function processoEncerrado(dataLimite: Date | string) {
  return dia(dataLimite) < hojeEmBrasilia();
}

// Visual de item encerrado nos cards (acinzentado, mas ainda clicável).
// Sem opacidade: ela derrubava o contraste do texto abaixo do mínimo da WCAG AA (4,5:1).
// O texto fica num cinza mais escuro que ainda passa (gray-600 no claro, gray-300 no escuro)
// e só as imagens ficam em tons de cinza.
export const classeEncerrado = 'text-gray-600 dark:text-gray-300';
export const classeImagemEncerrado = 'grayscale';
