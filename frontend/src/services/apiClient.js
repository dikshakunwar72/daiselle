import axios from 'axios'
import { toast } from '@/store/toastStore'

/**
 * Client for DAISELLE's own server (Django REST Framework, in /backend).
 *
 * The server is switched on by VITE_API_URL in frontend/.env, for example
 *   VITE_API_URL=http://localhost:8000/api
 * Without it, accounts, journals and reviews stay in the reader's browser.
 */
export const SERVER_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')
export const SERVER_ENABLED = Boolean(SERVER_URL)

export const api = axios.create({
  baseURL: SERVER_URL || '/api',
  // the free server sleeps when nobody has visited for a while and takes up to a minute to wake
  timeout: 70000,
  headers: { 'Content-Type': 'application/json' },
})

/*
 * Waking the server: start it as soon as the site opens, and if a request is
 * still waiting after a few seconds, say why instead of leaving readers guessing.
 */
const WAKING_AFTER = 4000
let wakingShown = false
function watchSlow(config) {
  if (wakingShown) return config
  config._slowTimer = setTimeout(() => {
    if (wakingShown) return
    wakingShown = true
    toast.info('Waking up the DAISELLE server', 'After a quiet spell this can take up to a minute. Thank you for waiting.', { duration: 9000 })
  }, WAKING_AFTER)
  return config
}
const stopWatching = (config) => config && clearTimeout(config._slowTimer)
api.interceptors.request.use(watchSlow)
api.interceptors.response.use(
  (response) => (stopWatching(response.config), response),
  (error) => {
    stopWatching(error.config)
    throw error
  },
)

export function wakeServer() {
  if (SERVER_ENABLED) api.get('/health/', { skipAuth: true }).catch(() => {})
}

/*
 * The auth store plugs in here (this module never imports it, so there is no
 * import loop): where tokens are read, how they're renewed, and what happens
 * when the session can't be renewed.
 */
let session = {
  access: () => null,
  refresh: () => null,
  save: () => {},
  expired: () => {},
}
export function connectSession(handlers) {
  session = { ...session, ...handlers }
}

api.interceptors.request.use((config) => {
  const token = session.access()
  if (token && !config.skipAuth) config.headers.Authorization = `Bearer ${token}`
  return config
})

/* Access tokens last 15 minutes. When one runs out, renew it once and retry. */
let renewing = null
function renew() {
  const refresh = session.refresh()
  if (!refresh) return Promise.reject(new Error('No session'))
  renewing ||= api
    .post('/auth/token/refresh/', { refresh }, { skipAuth: true })
    .then((r) => {
      session.save({ access: r.data.access, refresh: r.data.refresh || refresh })
      return r.data.access
    })
    .finally(() => {
      renewing = null
    })
  return renewing
}

api.interceptors.response.use(undefined, async (error) => {
  const { config, response } = error
  if (response?.status !== 401 || !config || config.skipAuth || config._retried || !session.refresh()) throw error
  try {
    await renew()
  } catch {
    session.expired()
    throw error
  }
  config._retried = true
  return api(config)
})

/** Turn any error into a short, readable message for error states. */
export function toFriendlyError(error) {
  if (axios.isCancel(error) || error?.name === 'AbortError') return null
  if (!axios.isAxiosError(error)) {
    if (import.meta.env.DEV) console.error(error)
    return error instanceof TypeError && /fetch/i.test(error.message)
      ? 'We could not reach the library. Please check your connection.'
      : 'Something went wrong while turning the page.'
  }
  if (!error.response) return 'We could not reach the library. Please check your connection.'
  const { status, data } = error.response
  if (status === 404) return data?.detail || 'This page of the garden does not exist.'
  if (status === 429) return 'The library is a little busy. Please try again shortly.'
  if (status >= 500) return 'The library is resting. Please try again soon.'
  if (data?.detail) return [].concat(data.detail).join(' ')
  const first = data && typeof data === 'object' && Object.values(data).flat()[0]
  return typeof first === 'string' ? first : 'Something went wrong while turning the page.'
}

/** Field messages from the server's validation errors: { email: '…', password: '…' }. */
export function fieldErrors(error) {
  const data = error?.response?.status === 400 ? error.response.data : null
  if (!data || typeof data !== 'object') return {}
  const out = {}
  for (const [k, v] of Object.entries(data)) out[k] = Array.isArray(v) ? v.join(' ') : String(v)
  return out
}
