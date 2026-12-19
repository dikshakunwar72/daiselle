/** Only follow `?next=` to a page on this site. */
export function safeNext(params) {
  const next = params.get('next') || '/journal'
  return next.startsWith('/') && !next.startsWith('//') ? next : '/journal'
}
