import { describe, expect, it } from 'vitest'
import { asIsbn, bookQuery } from '@/pages/Search/searchSources'
import { BROWSE_MIN_READERS, GENRES, isBrowseAll, toSearchParams } from '@/pages/Discover/discoverOptions'
import { byRecent, finishedIn } from '@/components/journal/journalData'

describe('search', () => {
  it('recognises ISBNs however they are typed', () => {
    expect(asIsbn('978-0-14-143951-8')).toBe('9780141439518')
    expect(asIsbn('0 14 143951 x')).toBe('014143951X')
    expect(asIsbn('pride and prejudice')).toBeNull()
    expect(bookQuery('9780141439518')).toBe('isbn:9780141439518')
    expect(bookQuery('dune')).toBe('dune')
  })
})

describe('discover', () => {
  const base = { q: '', genre: null, mood: null, subject: null, shelf: null, sort: 'popular', page: 1 }

  it('keeps browse-all fast by asking only for widely read books', () => {
    expect(isBrowseAll(base)).toBe(true)
    expect(toSearchParams(base).q).toBe(`readinglog_count:[${BROWSE_MIN_READERS} TO *]`)
  })

  it('combines a search with a genre and years', () => {
    const params = toSearchParams({ ...base, q: 'ships', genre: GENRES[0], from: 1900, to: 1950 })
    expect(params.q).toContain('ships')
    expect(params.q).toContain(`subject:`)
    expect(params.q).toContain('first_publish_year:[1900 TO 1950]')
    expect(params.q).not.toContain('readinglog_count')
  })
})

describe('journal', () => {
  it('counts books finished in a year and lists newest activity first', () => {
    const entries = [
      { id: 'a', status: 'finished', finishedAt: '2026-03-01T00:00:00Z', savedAt: '2026-01-01T00:00:00Z' },
      { id: 'b', status: 'finished', finishedAt: '2025-12-30T00:00:00Z', savedAt: '2025-01-01T00:00:00Z' },
      { id: 'c', status: 'reading', startedAt: '2026-05-01T00:00:00Z', savedAt: '2026-04-01T00:00:00Z' },
    ]
    expect(finishedIn(entries, 2026).map((e) => e.id)).toEqual(['a'])
    expect([...entries].sort(byRecent).map((e) => e.id)).toEqual(['c', 'a', 'b'])
  })
})
