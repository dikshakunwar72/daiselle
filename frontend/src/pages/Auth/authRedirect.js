import { fieldErrors, toFriendlyError } from '@/services/apiClient'

/** Only follow `?next=` to a page on this site. */
export function safeNext(params) {
  const next = params.get('next') || '/journal'
  return next.startsWith('/') && !next.startsWith('//') ? next : '/journal'
}

/**
 * What to show when signing in or up fails: field messages from the server,
 * or one message for the whole form. `loose` names the field that takes
 * form-wide messages (the server's password rules come back that way).
 */
export function describeAuthError(err, loose) {
  if (!err?.isAxiosError) return { fields: {}, failure: err?.message || 'Something went wrong. Please try again.' }
  const { non_field_errors: general, detail, ...fields } = fieldErrors(err)
  if (general && loose) fields[loose] = general
  const failure = Object.keys(fields).length ? (loose ? '' : general || '') : toFriendlyError(err)
  return { fields, failure }
}
