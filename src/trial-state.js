import { useEffect, useState } from 'react'

// Only small UI choices live in this tab. Never persist a clip, input or pending action.
export function useTrialState(key, initial, valid, stable = value => value) {
  const [value, change] = useState(initial)
  const [restored, setRestored] = useState(false)
  const name = 'portfolio:trial:' + key

  useEffect(() => {
    if (!key) return
    function restore() {
      try {
        const saved = JSON.parse(sessionStorage.getItem(name))
        if (typeof valid === 'function' ? valid(saved) : valid.includes(saved)) change(saved)
      } catch { /* Some browsers block storage for local files. */ }
    }
    restore()
    setRestored(true)
    function resume(event) {
      if (event.persisted) restore()
    }
    window.addEventListener('pageshow', resume)
    return () => window.removeEventListener('pageshow', resume)
  }, [name])

  useEffect(() => {
    if (!key || !restored) return
    try {
      sessionStorage.setItem(name, JSON.stringify(stable(value)))
    } catch { /* The current demo still works in memory. */ }
  }, [name, restored, value])
  return [value, change]
}
