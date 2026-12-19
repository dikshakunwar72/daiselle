import axios from 'axios'

/**
 * Client for DAISELLE's own Django REST API (built in Step 11).
 * JWT access tokens are attached automatically once the DAISELLE server issues them.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

let getAccessToken = () => null

/** Called by the auth store so this module never imports it (avoids a circular import). */
export function registerTokenGetter(fn) {
  getAccessToken = fn
}

api.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

/** Turn any Axios error into a short, readable message for error states. */
export function toFriendlyError(error) {
  if (axios.isCancel(error)) return null
  if (!error.response) return 'We could not reach the library. Please check your connection.'
  if (error.response.status === 404) return 'This page of the garden does not exist.'
  if (error.response.status === 429) return 'The library is a little busy. Please try again shortly.'
  if (error.response.status >= 500) return 'The library is resting. Please try again soon.'
  return error.response.data?.detail || 'Something went wrong while turning the page.'
}
