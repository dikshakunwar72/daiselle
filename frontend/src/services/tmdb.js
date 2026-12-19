import axios from 'axios'
import { create } from 'zustand'
import { api, SERVER_ENABLED } from './apiClient'

/**
 * TMDB (The Movie Database, https://www.themoviedb.org): posters, synopses,
 * release dates and audience scores for films and series.
 *
 * With DAISELLE's server switched on, the key lives only on the server
 * (TMDB_TOKEN in backend/.env) and the site asks the server. Without the
 * server, VITE_TMDB_TOKEN in frontend/.env is used directly (it is then
 * visible in the browser, so keep that for your own computer).
 * With neither, DAISELLE shows Wikidata's facts and the book's cover, and says
 * plainly that screen data is not connected.
 */
const KEY = SERVER_ENABLED ? '' : (import.meta.env.VITE_TMDB_TOKEN || '').trim()
const isToken = KEY.startsWith('eyJ') // the read access token is a JWT

/* Whether TMDB is connected. Without the server it's known at once; with it, the server is asked once. */
const useTmdbStatus = create(() => ({ enabled: Boolean(KEY), checked: !SERVER_ENABLED }))
let asked = false
function askServer() {
  if (asked || !SERVER_ENABLED) return
  asked = true
  api
    .get('/tmdb/status/', { skipAuth: true })
    .then((r) => useTmdbStatus.setState({ enabled: Boolean(r.data.enabled), checked: true }))
    .catch(() => {
      asked = false
      useTmdbStatus.setState({ enabled: false, checked: true })
    })
}

/** True when TMDB data can be shown. */
export function useTmdbEnabled() {
  askServer()
  return useTmdbStatus((s) => s.enabled)
}

export const TMDB_SOURCE = {
  name: 'TMDB',
  url: 'https://www.themoviedb.org',
  notice: 'This website uses the TMDB API but is not endorsed, certified or otherwise approved by TMDB.',
}

const tmdb = axios.create({
  baseURL: 'https://api.themoviedb.org/3',
  timeout: 15000,
  headers: isToken ? { Authorization: `Bearer ${KEY}` } : {},
  params: KEY && !isToken ? { api_key: KEY } : {},
})

const cache = new Map()

export const tmdbImage = (path, size = 'w342') => (path ? `https://image.tmdb.org/t/p/${size}${path}` : null)

/**
 * One film or series from TMDB, by the id Wikidata links to it.
 * ref: { type: 'movie' | 'tv', id }. Returns null when TMDB isn't connected.
 */
export async function getTmdbTitle(ref, { signal } = {}) {
  if (!ref?.id || !['movie', 'tv'].includes(ref.type)) return null
  const key = `${ref.type}/${ref.id}`
  if (SERVER_ENABLED) {
    // the server answers in the shape below already
    if (!cache.has(key)) {
      const p = api
        .get(`/tmdb/${key}/`, { signal, skipAuth: true })
        .then((r) => r.data)
        .catch((err) => {
          if (err.response?.status === 404) return null
          throw err
        })
      cache.set(key, p)
      p.catch(() => cache.delete(key))
    }
    return cache.get(key)
  }
  if (!KEY) return null
  if (!cache.has(key)) {
    const p = tmdb.get(`/${key}`, { signal }).then((r) => r.data)
    cache.set(key, p)
    p.catch(() => cache.delete(key))
  }
  const d = await cache.get(key)
  const votes = d.vote_count ?? 0
  return {
    title: d.title || d.name,
    tagline: d.tagline || null,
    overview: d.overview || null,
    poster: tmdbImage(d.poster_path),
    posterLarge: tmdbImage(d.poster_path, 'w500'),
    backdrop: tmdbImage(d.backdrop_path, 'w1280'),
    releaseDate: d.release_date || d.first_air_date || null,
    runtime: d.runtime || d.episode_run_time?.[0] || null,
    seasons: d.number_of_seasons ?? null,
    genres: (d.genres || []).map((g) => g.name),
    // TMDB users' score out of 10, shown only with enough votes to mean something
    rating: votes >= 20 && d.vote_average ? { source: TMDB_SOURCE.name, average: d.vote_average, scale: 10, count: votes } : null,
    url: `${TMDB_SOURCE.url}/${key}`,
  }
}
