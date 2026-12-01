import { useEffect, useRef, useState } from 'react'
import './annotate.css'

// Calque d'annotation posé sur une page photographiée : stylo, surligneur, gomme, texte et symboles.
// Coordonnées en fraction de la largeur de la page (x, y ∈ [0, 1] · rapport), donc indépendantes du zoom.
// Avec un stylet, seul le stylet dessine : le doigt continue de faire défiler la page (repose-paume).

export const COLORS = [
  ['#d32f2f', 'Rouge'],
  ['#1565c0', 'Bleu'],
  ['#2e7d32', 'Vert'],
  ['#212121', 'Noir'],
]
export const HL_COLORS = [
  ['#ffe600', 'Jaune'],
  ['#7cf06b', 'Vert'],
  ['#ff8ad8', 'Rose'],
  ['#6ed3ff', 'Bleu'],
]
// Symboles posés d'un toucher : doigts de la main gauche, coups de médiator, repères de jeu
export const STAMPS = ['1', '2', '3', '4', 'p', 'i', 'm', 'a', '↓', '↑', '✓', '⚠', '◯', '𝄐', '♩=']
const WIDTH = { pen: 0.004, hl: 0.022 }
const TEXT_SIZE = 0.032
const ERASE_R = 0.018

const uid = () => Math.random().toString(36).slice(2, 9)
const toPath = (pts) => {
  if (!pts.length) return ''
  if (pts.length === 1) return `M${pts[0][0]} ${pts[0][1]}l0.0001 0`
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let k = 1; k < pts.length - 1; k++) {
    const [x, y] = pts[k]
    const [nx, ny] = pts[k + 1]
    d += `Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`
  }
  const last = pts[pts.length - 1]
  return d + `L${last[0]} ${last[1]}`
}
const near = (s, x, y, r) => s.pts.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 < (r + s.w / 2) ** 2)

// Affichage seul (hors mode annotation) ou édition selon `tool`
export default function ScanAnnotator({ doc, update, ratio, tool, color, hl, stamp, show = true }) {
  const svg = useRef(null)
  const drawing = useRef(null)
  const sawPen = useRef(false)
  const [penMode, setPenMode] = useState(false)
  const [live, setLive] = useState(null) // trait en cours
  const [edit, setEdit] = useState(null) // { id?, x, y, text } : saisie d'un texte

  useEffect(() => setEdit(null), [tool, doc.id])

  const pos = (e) => {
    const r = svg.current.getBoundingClientRect()
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width]
  }
  const editing = tool && tool !== 'view'
  // Avec un stylet détecté, le doigt ne dessine pas
  const accept = (e) => {
    if (e.pointerType === 'pen' && !sawPen.current) {
      sawPen.current = true
      setPenMode(true)
    }
    return !(sawPen.current && e.pointerType === 'touch')
  }

  const onDown = (e) => {
    if (!editing || !accept(e) || e.button > 0) return
    const [x, y] = pos(e)
    if (tool === 'text' || tool === 'stamp') {
      // Toucher un texte existant pour le modifier ; sinon en créer un
      const hit = e.target.closest?.('[data-text]')
      if (hit) {
        const t = doc.texts.find((x) => x.id === hit.dataset.text)
        if (t) setEdit({ ...t })
        return
      }
      if (tool === 'stamp') {
        update((d) => ({ ...d, texts: [...d.texts, { id: uid(), x, y, text: stamp, color, stamp: true }] }))
        return
      }
      setEdit({ x, y, text: '' })
      return
    }
    e.preventDefault()
    svg.current.setPointerCapture?.(e.pointerId)
    if (tool === 'eraser') {
      drawing.current = { erase: true }
      eraseAt(x, y)
      return
    }
    const s = { tool, color: tool === 'hl' ? hl : color, w: WIDTH[tool], pts: [[x, y]] }
    drawing.current = s
    setLive(s)
  }
  const onMove = (e) => {
    const s = drawing.current
    if (!s || !accept(e)) return
    const [x, y] = pos(e)
    if (s.erase) return eraseAt(x, y)
    const last = s.pts[s.pts.length - 1]
    if ((last[0] - x) ** 2 + (last[1] - y) ** 2 < 0.000004) return
    s.pts.push([Math.round(x * 10000) / 10000, Math.round(y * 10000) / 10000])
    setLive({ ...s })
  }
  const onUp = () => {
    const s = drawing.current
    drawing.current = null
    setLive(null)
    if (!s || s.erase) return
    update((d) => ({ ...d, strokes: [...d.strokes, s] }))
  }
  const eraseAt = (x, y) =>
    update((d) => {
      const strokes = d.strokes.filter((s) => !near(s, x, y, ERASE_R))
      const texts = d.texts.filter((t) => (t.x - x) ** 2 + (t.y - y) ** 2 > (ERASE_R * 2) ** 2)
      return strokes.length === d.strokes.length && texts.length === d.texts.length ? d : { ...d, strokes, texts }
    })

  const saveText = (e) => {
    e?.preventDefault()
    const text = edit.text.trim()
    update((d) => {
      const others = d.texts.filter((t) => t.id !== edit.id)
      return { ...d, texts: text ? [...others, { id: edit.id || uid(), x: edit.x, y: edit.y, text, color: edit.color || color, stamp: edit.stamp }] : others }
    })
    setEdit(null)
  }

  if (!show && !editing) return null
  const h = ratio || 1.414
  const strokes = live ? [...doc.strokes, live] : doc.strokes

  return (
    <>
      <svg
        ref={svg}
        className={`ann-layer${editing ? ` editing tool-${tool}${penMode ? ' pen-mode' : ''}` : ''}`}
        viewBox={`0 0 1 ${h}`}
        preserveAspectRatio="none"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        aria-hidden={!editing}
        role={editing ? 'application' : undefined}
        aria-label={editing ? 'Zone d’annotation de la page' : undefined}
      >
        {strokes.map((s, k) => (
          <path
            key={k}
            d={toPath(s.pts)}
            fill="none"
            stroke={s.color}
            strokeWidth={s.w}
            strokeLinecap={s.tool === 'hl' ? 'butt' : 'round'}
            strokeLinejoin="round"
            opacity={s.tool === 'hl' ? 0.38 : 1}
            style={s.tool === 'hl' ? { mixBlendMode: 'multiply' } : undefined}
          />
        ))}
        {doc.texts.map((t) => (
          <text
            key={t.id}
            data-text={t.id}
            x={t.x}
            y={t.y}
            fill={t.color}
            fontSize={t.stamp ? TEXT_SIZE * 1.2 : TEXT_SIZE}
            fontWeight={t.stamp ? 700 : 600}
            dominantBaseline="middle"
            textAnchor={t.stamp ? 'middle' : 'start'}
            className="ann-text"
            paintOrder="stroke"
            stroke="#fff"
            strokeWidth={TEXT_SIZE * 0.18}
          >
            {t.text}
          </text>
        ))}
      </svg>
      {edit && (
        <form className="ann-edit" onSubmit={saveText} style={{ left: `${Math.min(edit.x, 0.6) * 100}%`, top: `${(edit.y / h) * 100}%` }}>
          <label className="visually-hidden" htmlFor="ann-text-input">Texte de l’annotation</label>
          <input id="ann-text-input" autoFocus value={edit.text} maxLength={120} placeholder="Votre note…" onChange={(e) => setEdit((x) => ({ ...x, text: e.target.value }))} onKeyDown={(e) => e.key === 'Escape' && setEdit(null)} />
          <div className="row gap">
            <button type="submit" className="btn btn-primary small">OK</button>
            {edit.id && (
              <button type="button" className="btn small btn-danger" onClick={() => { setEdit((x) => ({ ...x, text: '' })); update((d) => ({ ...d, texts: d.texts.filter((t) => t.id !== edit.id) })); setEdit(null) }}>
                Supprimer
              </button>
            )}
            <button type="button" className="btn btn-ghost small" onClick={() => setEdit(null)}>Annuler</button>
          </div>
        </form>
      )}
    </>
  )
}

// Barre d'outils du mode annotation
export function AnnotateToolbar({ tool, setTool, color, setColor, hl, setHl, stamp, setStamp, onUndo, canUndo, onClear, onDone }) {
  const [confirm, setConfirm] = useState(false)
  const T = (id, icon, name) => (
    <button type="button" className={`ann-tool${tool === id ? ' on' : ''}`} aria-pressed={tool === id} onClick={() => setTool(id)} title={name}>
      <span aria-hidden="true">{icon}</span>
      <small>{name}</small>
    </button>
  )
  return (
    <div className="ann-toolbar" role="toolbar" aria-label="Outils d’annotation">
      <div className="ann-tools">
        {T('pen', '✏️', 'Stylo')}
        {T('hl', '🖍', 'Surligner')}
        {T('text', 'T', 'Texte')}
        {T('stamp', '①', 'Symbole')}
        {T('eraser', '⌫', 'Gomme')}
        <button type="button" className="ann-tool" onClick={onUndo} disabled={!canUndo} title="Annuler">
          <span aria-hidden="true">↶</span>
          <small>Annuler</small>
        </button>
        <button type="button" className="btn btn-primary small ann-done" onClick={onDone}>✓ Terminer</button>
      </div>
      <div className="ann-opts">
        {tool === 'hl' ? (
          <div className="ann-colors" role="group" aria-label="Couleur du surligneur">
            {HL_COLORS.map(([c, n]) => (
              <button key={c} type="button" className={`ann-color${hl === c ? ' on' : ''}`} style={{ '--c': c }} aria-pressed={hl === c} aria-label={n} onClick={() => setHl(c)} />
            ))}
          </div>
        ) : tool !== 'eraser' ? (
          <div className="ann-colors" role="group" aria-label="Couleur">
            {COLORS.map(([c, n]) => (
              <button key={c} type="button" className={`ann-color${color === c ? ' on' : ''}`} style={{ '--c': c }} aria-pressed={color === c} aria-label={n} onClick={() => setColor(c)} />
            ))}
          </div>
        ) : (
          <span className="small muted">Passez sur un trait ou un texte pour l’effacer.</span>
        )}
        {tool === 'stamp' && (
          <div className="ann-stamps" role="group" aria-label="Symbole à poser">
            {STAMPS.map((s) => (
              <button key={s} type="button" className={`ann-stamp${stamp === s ? ' on' : ''}`} aria-pressed={stamp === s} onClick={() => setStamp(s)}>{s}</button>
            ))}
          </div>
        )}
        {tool === 'text' && <span className="small muted">Touchez la page pour écrire ; touchez un texte pour le modifier.</span>}
        <span className="ann-spacer" />
        {confirm ? (
          <>
            <button type="button" className="btn small btn-danger" onClick={() => { onClear(); setConfirm(false) }}>Tout effacer sur cette page</button>
            <button type="button" className="btn btn-ghost small" onClick={() => setConfirm(false)}>Non</button>
          </>
        ) : (
          <button type="button" className="btn btn-ghost small" onClick={() => setConfirm(true)}>🗑 Tout effacer</button>
        )}
      </div>
    </div>
  )
}
