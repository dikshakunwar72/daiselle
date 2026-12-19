import axios from 'axios'

/**
 * TMDB (The Movie Database, https://www.themoviedb.org): posters, synopses,
 * release dates and audience scores for films and series.
 *
 * Optional: add VITE_TMDB_TOKEN to .env (either the "API Read Access Token"
 * or the shorter v3 "API Key"). Without it, DAISELLE shows Wikidata's facts
 * and the book's cover, and says plainly that screen data is not connected.
 * In Step 11 this call moves behind the Django backend so the key stays private.
 */
const KEY = (import.meta.env.VITE_TMDB_TOKEN || '').trim()
const isToken = KEY.startsWith('eyJ') // the read access token is a JWT

export const TMDB_ENABLED = Boolean(KEY)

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
  if (!TMDB_ENABLED || !ref?.id || !['movie', 'tv'].includes(ref.type)) return null
  const key = `${ref.type}/${ref.id}`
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
