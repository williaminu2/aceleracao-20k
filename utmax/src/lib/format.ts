export function brl(cents: number) {
  return (cents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  })
}

export function brlCompact(cents: number) {
  const value = cents / 100
  if (Math.abs(value) >= 1_000_000) return `R$ ${(value / 1_000_000).toFixed(1).replace('.', ',')}M`
  if (Math.abs(value) >= 1_000) return `R$ ${(value / 1_000).toFixed(1).replace('.', ',')}k`
  return brl(cents)
}

export function num(value: number) {
  return value.toLocaleString('pt-BR')
}

export function percent(value: number, digits = 2) {
  return `${(value * 100).toFixed(digits).replace('.', ',')}%`
}

export function multiplier(value: number, digits = 2) {
  return `${value.toFixed(digits).replace('.', ',')}x`
}

export function shortDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

export function dateTime(iso: string) {
  const d = new Date(iso)
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function dayKey(iso: string) {
  return new Date(iso).toISOString().slice(0, 10)
}

export function formatMetricValue(
  value: number,
  format: 'currency' | 'number' | 'percent' | 'multiplier',
) {
  switch (format) {
    case 'currency':
      return brl(value)
    case 'percent':
      return percent(value, 1)
    case 'multiplier':
      return multiplier(value)
    default:
      return num(Math.round(value))
  }
}

/** Variação entre dois períodos. Retorna null quando não há base de comparação. */
export function variation(current: number, previous: number) {
  if (!previous) return null
  return (current - previous) / Math.abs(previous)
}

/** Divisão segura: retorna 0 quando o denominador é zero. */
export function ratio(a: number, b: number) {
  return b === 0 ? 0 : a / b
}
