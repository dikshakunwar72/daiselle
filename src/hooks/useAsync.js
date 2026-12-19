import { useCallback, useEffect, useRef, useState } from 'react'
import { toFriendlyError } from '@/services/apiClient'

/**
 * Run an async function and track its state.
 *   const { status, data, error, retry } = useAsync((signal) => fetchThing(signal), [id], { enabled })
 * status: 'idle' | 'loading' | 'success' | 'error'
 * The request is aborted if the component unmounts or deps change.
 */
export function useAsync(fn, deps = [], { enabled = true } = {}) {
  const [state, setState] = useState({ status: enabled ? 'loading' : 'idle', data: null, error: null })
  const [attempt, setAttempt] = useState(0)
  const fnRef = useRef(fn)
  fnRef.current = fn

  useEffect(() => {
    if (!enabled) return
    const ctrl = new AbortController()
    setState((s) => ({ ...s, status: 'loading', error: null }))
    fnRef
      .current(ctrl.signal)
      .then((data) => {
        if (!ctrl.signal.aborted) setState({ status: 'success', data, error: null })
      })
      .catch((err) => {
        if (ctrl.signal.aborted) return
        const message = toFriendlyError(err)
        if (message) setState({ status: 'error', data: null, error: message })
      })
    return () => ctrl.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, attempt, ...deps])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  return { ...state, retry }
}
