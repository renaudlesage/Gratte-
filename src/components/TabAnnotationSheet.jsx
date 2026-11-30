import { useEffect, useRef, useState } from 'react'
import './annotate.css'

export const HL = [
  ['', 'Aucun'],
  ['jaune', 'Jaune'],
  ['vert', 'Vert'],
  ['rose', 'Rose'],
  ['bleu', 'Bleu'],
]
// Remarques fréquentes, ajoutées d'un toucher
const QUICK = ['1', '2', '3', '4', '↓', '↑', 'respirer', '⚠', 'lent', 'PM', 'glisser', 'laisser sonner']

// Feuille du bas pour annoter une note de la tablature : remarque, doigté, surlignage (la note ou la mesure)
export default function TabAnnotationSheet({ index, bar, value, count, onChange, onMove, barRange, onClose }) {
  const [text, setText] = useState(value?.text || '')
  const [wholeBar, setWholeBar] = useState(false)
  const input = useRef(null)
  const dirty = useRef(false)

  useEffect(() => {
    setText(value?.text || '')
    dirty.current = false
  }, [index]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    input.current?.focus({ preventScroll: true })
  }, [index])

  const commit = () => {
    if (dirty.current && (text.trim() || '') !== (value?.text || '')) onChange({ text: text.trim() })
    dirty.current = false
  }
  const move = (d) => {
    commit()
    onMove(d)
  }
  const close = () => {
    commit()
    onClose()
  }
  const add = (q) => {
    dirty.current = true
    setText((t) => (t ? `${t} ${q}` : q))
    input.current?.focus({ preventScroll: true })
  }

  return (
    <div className="tab-ann-sheet" role="dialog" aria-label={`Annoter la note ${index + 1}, mesure ${bar}`} onKeyDown={(e) => e.key === 'Escape' && close()}>
      <div className="row gap" style={{ alignItems: 'center', marginTop: 0 }}>
        <h3 style={{ marginRight: 'auto' }}>Mesure {bar} · note {index + 1}/{count}</h3>
        <button type="button" className="btn btn-round small" onClick={() => move(-1)} disabled={index === 0} aria-label="Note précédente">‹</button>
        <button type="button" className="btn btn-round small" onClick={() => move(1)} disabled={index === count - 1} aria-label="Note suivante">›</button>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); close() }}>
        <label className="small muted" htmlFor="tab-ann-text">Remarque (s’affiche au-dessus de la note)</label>
        <input
          id="tab-ann-text"
          ref={input}
          value={text}
          maxLength={60}
          placeholder="Ex. : doigt 3, respirer, attention au rythme…"
          onChange={(e) => {
            dirty.current = true
            setText(e.target.value)
          }}
        />
        <div className="tab-ann-quick" role="group" aria-label="Ajouts rapides">
          {QUICK.map((q) => (
            <button key={q} type="button" className="btn small" onClick={() => add(q)}>{q}</button>
          ))}
        </div>
        <p className="small muted" style={{ margin: '12px 0 4px' }}>Surligner</p>
        <div className="row gap" style={{ marginTop: 0, alignItems: 'center', flexWrap: 'wrap' }}>
          {HL.map(([id, name]) => (
            <button
              key={id || 'none'}
              type="button"
              className={`hl-swatch${id ? ` hl-${id}` : ' none'}${(value?.hl || '') === id ? ' on' : ''}`}
              aria-pressed={(value?.hl || '') === id}
              aria-label={`${name}${wholeBar ? ' (toute la mesure)' : ''}`}
              onClick={() => onChange({ hl: id }, wholeBar ? barRange() : null)}
            />
          ))}
          <label className="field-inline">
            <input type="checkbox" checked={wholeBar} onChange={(e) => setWholeBar(e.target.checked)} />
            Toute la mesure
          </label>
        </div>
        <div className="row gap">
          <button type="submit" className="btn btn-primary">OK</button>
          {(value?.text || value?.hl) && (
            <button type="button" className="btn btn-danger" onClick={() => { onChange({ text: '', hl: '' }); setText(''); dirty.current = false }}>
              Effacer cette note
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={close}>Fermer</button>
        </div>
      </form>
    </div>
  )
}
