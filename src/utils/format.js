const numberFmt = new Intl.NumberFormat('en')
const compactFmt = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

export const formatNumber = (n) => (n == null ? null : numberFmt.format(n))
export const formatCompact = (n) => (n == null ? null : compactFmt.format(n))

/** "19 Dec 2026", or null when there's no date. */
export function formatDate(value, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!value) return null
  const d = value instanceof Date ? value : new Date(value)
  return Number.isNaN(d.getTime()) ? null : new Intl.DateTimeFormat('en-GB', opts).format(d)
}

export const plural = (n, one, many = `${one}s`) => `${formatNumber(n)} ${n === 1 ? one : many}`
