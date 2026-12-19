import { useEffect } from 'react'

/** Sets the browser tab title: "Page · DAISELLE". */
export function useDocumentTitle(title) {
  useEffect(() => {
    if (!title) return
    const previous = document.title
    document.title = `${title} · DAISELLE`
    return () => {
      document.title = previous
    }
  }, [title])
}
