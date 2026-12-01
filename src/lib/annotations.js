// Annotations des partitions, stockées sur l'appareil (IndexedDB).
// Une annotation = un document par partition ou par page :
//   'scan:<id de page>' → { strokes: [{ tool, color, w, pts: [[x, y], …] }], texts: [{ id, x, y, text, color }] }
//      (coordonnées en fraction de la largeur de la page : 0 → 1, pour rester en place au zoom)
//   'tab:<id de tablature>' → { notes: { <index de note>: { text, hl } } }  (accrochées aux notes, pas à l'écran)
import { useCallback, useEffect, useRef, useState } from 'react'

const DB = 'gratte-annotations'
const STORE = 'docs'

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' })
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function tx(mode, fn) {
  const db = await open()
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode)
    const r = fn(t.objectStore(STORE))
    t.oncomplete = () => resolve(r?.result ?? r)
    t.onerror = () => reject(t.error)
  })
}

export async function loadAnnotation(id) {
  try {
    return (await tx('readonly', (s) => s.get(id))) || null
  } catch {
    return null
  }
}
export const saveAnnotation = (doc) => tx('readwrite', (s) => s.put({ ...doc, updatedAt: Date.now() })).catch(() => {})
export const deleteAnnotation = (id) => tx('readwrite', (s) => s.delete(id)).catch(() => {})

// Document vide selon le type
const blank = (id) => (id.startsWith('tab:') ? { id, notes: {} } : { id, strokes: [], texts: [] })
export const isEmpty = (doc) => !doc || (doc.notes ? !Object.keys(doc.notes).length : !doc.strokes?.length && !doc.texts?.length)

// Hook : charge l'annotation, l'enregistre à chaque modification (léger différé), garde un historique pour « Annuler »
export function useAnnotation(id) {
  const [doc, setDoc] = useState(() => blank(id))
  const [ready, setReady] = useState(false)
  const history = useRef([])
  const timer = useRef(null)
  const latest = useRef(doc)
  latest.current = doc

  useEffect(() => {
    let alive = true
    setReady(false)
    history.current = []
    setDoc(blank(id))
    loadAnnotation(id).then((d) => {
      if (!alive) return
      setDoc(d ? { ...blank(id), ...d } : blank(id))
      setReady(true)
    })
    return () => {
      alive = false
    }
  }, [id])

  const persist = useCallback((d) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => (isEmpty(d) ? deleteAnnotation(d.id) : saveAnnotation(d)), 300)
  }, [])
  // Enregistre immédiatement en quittant (changement de page, fermeture)
  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current)
        const d = latest.current
        isEmpty(d) ? deleteAnnotation(d.id) : saveAnnotation(d)
      }
    },
    [id],
  )

  const update = useCallback(
    (fn) => {
      setDoc((prev) => {
        const next = fn(prev)
        if (next === prev) return prev
        history.current = [...history.current, prev].slice(-50)
        persist(next)
        return next
      })
    },
    [persist],
  )
  const undo = useCallback(() => {
    const prev = history.current.pop()
    if (!prev) return
    setDoc(prev)
    persist(prev)
  }, [persist])
  const clear = useCallback(() => update(() => blank(id)), [update, id])

  return { doc, ready, update, undo, canUndo: history.current.length > 0, clear }
}
