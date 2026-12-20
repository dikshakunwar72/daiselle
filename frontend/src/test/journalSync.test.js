import { beforeEach, describe, expect, it, vi } from 'vitest'

// a pretend DAISELLE server: every request is recorded, none leaves the test
vi.mock('@/services/apiClient', () => {
  const ok = (data = {}) => Promise.resolve({ data })
  return {
    SERVER_ENABLED: true,
    toFriendlyError: () => 'failed',
    api: { get: vi.fn(ok), put: vi.fn(ok), post: vi.fn(ok), patch: vi.fn(ok), delete: vi.fn(ok) },
  }
})

const { api } = await import('@/services/apiClient')
const { useShelfStore } = await import('@/store/shelfStore')
const { useJournalStore } = await import('@/store/journalStore')
const sync = await import('@/services/journalSync')

const DUNE = { id: 'OL893415W', title: 'Dune', authors: ['Frank Herbert'], coverId: 1 }
const EMMA = { id: 'OL66512W', title: 'Emma', authors: ['Jane Austen'], coverId: 2 }
const accountJournal = {
  saved: { [EMMA.id]: { ...EMMA, status: 'finished', pageCount: 400, currentPage: 400, savedAt: '2026-01-01T00:00:00Z', startedAt: null, finishedAt: '2026-02-01T00:00:00Z' } },
  favorites: {},
  quotes: [],
  goals: { 2026: 12 },
}
const settle = () => new Promise((r) => setTimeout(r, 0))

beforeEach(() => {
  sync.stopSync()
  useShelfStore.getState().replaceAll({})
  useJournalStore.getState().replaceAll({})
  sync.useLocalStash.setState({ stash: null, hidden: false })
  vi.clearAllMocks()
  api.get.mockResolvedValue({ data: accountJournal })
})

describe('signing in', () => {
  it('sets the browser journal aside and shows the account’s instead', async () => {
    useShelfStore.getState().toggleSaved(DUNE)
    await sync.startSync({ fresh: true })

    expect(api.get).toHaveBeenCalledWith('/journal/')
    expect(Object.keys(useShelfStore.getState().saved)).toEqual([EMMA.id])
    expect(Object.keys(sync.useLocalStash.getState().stash.saved)).toEqual([DUNE.id])
    // nothing from the browser was uploaded on its own
    expect(api.put).not.toHaveBeenCalled()
    expect(api.post).not.toHaveBeenCalled()
  })

  it('gives the browser journal back on sign-out', async () => {
    useShelfStore.getState().toggleSaved(DUNE)
    await sync.startSync({ fresh: true })
    sync.stopSync()
    expect(Object.keys(useShelfStore.getState().saved)).toEqual([DUNE.id])
    expect(useJournalStore.getState().goals).toEqual({})
    expect(sync.useLocalStash.getState().stash).toBeNull()
  })

  it('adds the browser journal to the account only when asked', async () => {
    useShelfStore.getState().toggleSaved(DUNE)
    await sync.startSync({ fresh: true })
    api.post.mockResolvedValueOnce({ data: { added: { saved: 1 }, skipped: {}, journal: { ...accountJournal, saved: { ...accountJournal.saved, [DUNE.id]: DUNE } } } })
    await sync.importStash()
    expect(api.post).toHaveBeenCalledWith('/journal/import/', expect.objectContaining({ saved: expect.objectContaining({ [DUNE.id]: expect.any(Object) }) }))
    expect(Object.keys(useShelfStore.getState().saved).sort()).toEqual([EMMA.id, DUNE.id].sort())
    expect(sync.useLocalStash.getState().stash).toBeNull()
  })
})

describe('while signed in, each change is sent to the account', () => {
  beforeEach(async () => {
    await sync.startSync({ fresh: true })
    vi.clearAllMocks()
  })

  it('shelf: save, change and remove', async () => {
    const shelf = useShelfStore.getState()
    shelf.toggleSaved(DUNE)
    shelf.setStatus(DUNE, 'reading')
    shelf.remove(EMMA.id)
    await settle()
    expect(api.put).toHaveBeenCalledTimes(2)
    expect(api.put).toHaveBeenLastCalledWith(`/journal/shelf/${DUNE.id}/`, expect.objectContaining({ status: 'reading', title: 'Dune' }))
    expect(api.delete).toHaveBeenCalledWith(`/journal/shelf/${EMMA.id}/`)
  })

  it('favorites', async () => {
    useShelfStore.getState().toggleFavorite(DUNE)
    useShelfStore.getState().toggleFavorite(DUNE)
    await settle()
    expect(api.put).toHaveBeenCalledWith(`/journal/favorites/${DUNE.id}/`, expect.objectContaining({ title: 'Dune' }))
    expect(api.delete).toHaveBeenCalledWith(`/journal/favorites/${DUNE.id}/`)
  })

  it('quotes and goals', async () => {
    const journal = useJournalStore.getState()
    const q = journal.addQuote({ text: 'Fear is the mind-killer.', bookTitle: 'Dune', author: 'Frank Herbert', bookId: DUNE.id, page: '8', note: '' })
    useJournalStore.getState().updateQuote(q.id, { note: 'Litany' })
    useJournalStore.getState().removeQuote(q.id)
    useJournalStore.getState().setGoal(2026, 20)
    useJournalStore.getState().setGoal(2026, 0)
    await settle()
    expect(api.post).toHaveBeenCalledWith('/journal/quotes/', expect.objectContaining({ id: q.id, text: 'Fear is the mind-killer.' }))
    expect(api.patch).toHaveBeenCalledWith(`/journal/quotes/${q.id}/`, expect.objectContaining({ note: 'Litany' }))
    expect(api.delete).toHaveBeenCalledWith(`/journal/quotes/${q.id}/`)
    expect(api.put).toHaveBeenCalledWith('/journal/goals/2026/', { books: 20 })
    expect(api.delete).toHaveBeenCalledWith('/journal/goals/2026/')
  })

  it('sends changes to one item in the order they were made', async () => {
    const order = []
    let release
    api.put.mockImplementationOnce(() => new Promise((r) => (release = r)).then(() => order.push('put')))
    api.delete.mockImplementationOnce(() => Promise.resolve(order.push('delete')))
    useShelfStore.getState().toggleSaved(DUNE)
    useShelfStore.getState().toggleSaved(DUNE)
    await settle()
    expect(order).toEqual([]) // the delete waits for the save to finish
    release()
    await settle()
    await settle()
    expect(order).toEqual(['put', 'delete'])
  })

  it('reloads the account journal when a change fails', async () => {
    api.put.mockRejectedValueOnce(new Error('offline'))
    useShelfStore.getState().toggleSaved(DUNE)
    await settle()
    await settle()
    expect(api.get).toHaveBeenCalledWith('/journal/')
    expect(Object.keys(useShelfStore.getState().saved)).toEqual([EMMA.id])
  })
})
