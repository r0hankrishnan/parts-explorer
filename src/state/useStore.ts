// React glue for the store: load once (with the corrupt-data banner flag), save on every change.
import { useEffect, useReducer, useState } from 'react'
import { DEFAULTS, parseSaved, reducer, STORAGE_KEY, type State } from './store'

function load(): { state: State; corrupt: boolean } {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {
    return { state: DEFAULTS, corrupt: false }
  }
  const parsed = parseSaved(raw)
  if (parsed === 'empty') return { state: DEFAULTS, corrupt: false }
  if (parsed === null) return { state: DEFAULTS, corrupt: true }
  return { state: parsed, corrupt: false }
}

const initial = load()

export function useStore() {
  const [state, dispatch] = useReducer(reducer, initial.state)
  const [corrupt, setCorrupt] = useState(initial.corrupt)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* private mode: keep in memory */
    }
  }, [state])
  return { state, dispatch, corrupt, dismissCorrupt: () => setCorrupt(false) }
}
