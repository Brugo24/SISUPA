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

// Evento: encerrado a partir do dia seguinte ao evento
export function eventoEncerrado(dataHora: Date | string) {
  return dia(dataHora) < hojeEmBrasilia();
}

// Processo seletivo: inscrições valem até o fim do dia da data limite
export function processoEncerrado(dataLimite: Date | string) {
  return dia(dataLimite) < hojeEmBrasilia();
}

// Visual de item encerrado nos cards (acinzentado, mas ainda clicável)
export const classeEncerrado = 'opacity-60 grayscale';
