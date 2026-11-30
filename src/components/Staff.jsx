// Portée musicale (clé de sol), alignée case par case sur la tablature.
// La guitare s'écrit une octave au-dessus du son réel : Mi grave à vide = Mi3 écrit.
const OPEN_WRITTEN = [76, 71, 67, 62, 57, 52] // cordes 1 → 6, en MIDI écrit
const LETTER_OF_PC = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6] // Do Do# Ré Ré# Mi Fa Fa# Sol Sol# La La# Si
const SHARP = new Set([1, 3, 6, 8, 10])

const GAP = 8 // écart entre deux lignes
const BOTTOM = 72 // ordonnée de la 1re ligne (Mi4)
export const STAFF_HEIGHT = 112

export const writtenMidi = (str, fret) => OPEN_WRITTEN[str - 1] + fret

// Position sur la portée : 0 = 1re ligne (Mi4), 1 = 1er interligne (Fa4)…
export function staffStep(midi) {
  const pc = midi % 12
  const oct = Math.floor(midi / 12) - 1
  return LETTER_OF_PC[pc] + 7 * oct - (2 + 7 * 4)
}
const yOf = (step) => BOTTOM - (step * GAP) / 2

// Crochet de croche, dessiné comme en gravure : part du bout de la hampe et redescend en s'incurvant vers la droite
function Flag({ up, second }) {
  return (
    <svg className={`st-flag ${up ? 'up' : 'down'}${second ? ' second' : ''}`} viewBox="0 0 10 24" width="10" height="24" aria-hidden="true">
      <path d="M0 0C0.4 4.6 3.6 7.2 6.4 10.4C8.8 13.2 9.6 16.6 8.2 21.8C7.9 22.6 7.2 22.5 7.4 21.6C8.4 17.4 7.2 14.4 4.6 12.4C3 11.2 1.4 10.4 0 9.6Z" />
    </svg>
  )
}

function Note({ step, filled, stem, flags = 0, dot, acc, up, stemTo }) {
  const y = yOf(step)
  const ledgers = []
  for (let s = -2; s >= step; s -= 2) ledgers.push(s)
  for (let s = 10; s <= step; s += 2) ledgers.push(s)
  // Hampe : longueur standard, ou jusqu'à la ligne de ligature (stemTo)
  // Double croche isolée : hampe allongée pour loger les deux crochets, comme en gravure
  const len = flags > 1 ? 35 : 28
  const top = stemTo !== undefined ? (up ? stemTo : y) : up ? y - len : y
  const height = stemTo !== undefined ? Math.abs(stemTo - y) : len
  return (
    <>
      {ledgers.map((s) => <span key={s} className="st-ledger" style={{ top: yOf(s) }} />)}
      {acc && <span className={`st-sharp${acc === '♭' ? ' flat' : ''}`} style={{ top: y }}>{acc}</span>}
      <span className={`st-head${filled ? '' : ' hollow'}`} style={{ top: y }} />
      {dot && <span className="st-dot" style={{ top: y - (step % 2 === 0 ? GAP / 2 : 0) }} />}
      {stem && (
        <span className={`st-stem ${up ? 'up' : 'down'}`} style={{ top, height }}>
          {flags > 0 && <Flag up={up} />}
          {flags > 1 && <Flag up={up} second />}
        </span>
      )}
    </>
  )
}

// Durée en doubles croches (16 = ronde), quelle que soit l'unité du morceau (res = subdivisions par temps)
export const sixteenths = (d, res = 2) => (d * 4) / res

// Silences : demi-pause et pause en rectangles, soupir et demi-soupir en glyphes
function Rest({ q }) {
  if (q >= 16) return <span className="st-rest-block whole" style={{ top: yOf(6) }} />
  if (q >= 8) return <span className="st-rest-block half" style={{ top: yOf(4) - 4 }} />
  return <span className="st-rest-glyph" style={{ top: yOf(4) - 12 }}>{q >= 4 ? '𝄽' : q >= 2 ? '𝄾' : '𝄿'}</span>
}

// Tonalité : dièses (Fa, Do, Sol, Ré) ou bémols (Si, Mi, La, Ré), avec la lettre altérée par l'armure
const KEY_SHARPS = [{ pc: 6, letter: 5, step: 8 }, { pc: 1, letter: 0, step: 5 }, { pc: 8, letter: 7, step: 9 }, { pc: 3, letter: 2, step: 6 }]
const KEY_FLATS = [{ pc: 10, letter: 11, step: 4 }, { pc: 3, letter: 4, step: 7 }, { pc: 8, letter: 9, step: 3 }, { pc: 1, letter: 2, step: 6 }]
export function keyOf(tab) {
  const list = tab.flats ? KEY_FLATS.slice(0, tab.flats) : KEY_SHARPS.slice(0, tab.sharps || 0)
  return { flat: !!tab.flats, pcs: new Set(list.map((k) => k.pc)), letters: new Set(list.map((k) => k.letter)) }
}
const NO_KEY = { flat: false, pcs: new Set(), letters: new Set() }

// Orthographe d'une note : dièse ou bémol selon la tonalité (ou l'altération écrite, ev.acc), bécarre si
// la lettre est altérée à l'armure. Les altérations sont répétées à chaque note (pas de report dans la mesure).
const notesOf = (ev, key = NO_KEY) =>
  ev.n.map(([s, f]) => {
    const m = writtenMidi(s, f)
    const pc = m % 12
    if (SHARP.has(pc)) {
      const flat = ev.acc ? ev.acc === 'b' : key.flat
      const inKey = key.pcs.has(pc) && key.flat === flat
      return { m, step: staffStep(flat ? m + 1 : m - 1), acc: inKey ? null : flat ? '♭' : '♯' }
    }
    return { m, step: staffStep(m), acc: key.letters.has(pc) ? '♮' : null }
  })

export function KeySignature({ tab }) {
  const list = tab.flats ? KEY_FLATS.slice(0, tab.flats) : KEY_SHARPS.slice(0, tab.sharps || 0)
  return list.map((k, i) => (
    <span key={k.pc} className="st-keysig" style={{ left: 30 + i * 7, top: yOf(k.step) - 8 }}>{tab.flats ? '♭' : '♯'}</span>
  ))
}

// Ligatures : croches et doubles croches consécutives, regroupées par temps (3/4, doubles croches)
// ou par demi-mesure (croches en 2/4 et 4/4). Les doubles croches ont une 2e barre (entière ou crochet).
export function computeBeams(events, beats, res = 2, key, group) {
  const q = (k) => sixteenths(events[k].d, res)
  const groupLen = group || (res > 2 || beats === 3 ? 4 : 8) // en doubles croches
  const out = events.map(() => null)
  let t = 0
  const starts = events.map((ev) => {
    const s = t
    t += sixteenths(ev.d, res)
    return s
  })
  let i = 0
  while (i < events.length) {
    const isBeamable = (k) => events[k] && q(k) < 4 && events[k].n.length > 0
    if (!isBeamable(i)) {
      i++
      continue
    }
    const win = Math.floor(starts[i] / groupLen)
    let j = i
    while (isBeamable(j + 1) && Math.floor(starts[j + 1] / groupLen) === win) j++
    if (j > i) {
      const group = []
      for (let k = i; k <= j; k++) group.push(notesOf(events[k], key))
      const all = group.flat()
      const up = all.reduce((a, n) => a + n.step, 0) / all.length < 4
      // Ligature inclinée comme en gravure : elle suit la direction de la 1re à la dernière note
      // (pente de la moitié de l'intervalle, au plus un interligne), puis se décale pour qu'aucune hampe
      // ne soit trop courte. Les notes extrêmes au milieu du groupe donnent une ligature à plat.
      const yN = group.map((g) => (up ? yOf(Math.max(...g.map((n) => n.step))) : yOf(Math.min(...g.map((n) => n.step)))))
      const span = starts[j] - starts[i]
      const inner = yN.slice(1, -1)
      const first = yN[0]
      const lastY = yN[yN.length - 1]
      const between = (y) => (first <= lastY ? y >= first && y <= lastY : y <= first && y >= lastY)
      const flat = inner.some((y) => !between(y) && (up ? y < Math.min(first, lastY) : y > Math.max(first, lastY)))
      const rise = flat ? 0 : Math.max(-1.25 * GAP, Math.min(1.25 * GAP, (lastY - first) / 2))
      const base = (k) => (span ? (rise * (starts[k] - starts[i])) / span : 0)
      const MIN_STEM = 24
      const C = up
        ? Math.min(...yN.map((y, n) => y - MIN_STEM - base(i + n)))
        : Math.max(...yN.map((y, n) => y + MIN_STEM - base(i + n)))
      const beamAt = (k) => C + base(k)
      for (let k = i; k <= j; k++) {
        // 2e barre des doubles croches : jusqu'à la note suivante si elle est aussi double croche, sinon crochet
        let sec = null
        if (q(k) === 1) {
          if (k < j && q(k + 1) === 1) sec = 'full'
          else if (k > i && q(k - 1) === 1) sec = null // déjà relié par la précédente
          else sec = k === j ? 'left' : 'right'
        }
        out[k] = { up, beamY: beamAt(k), nextY: k < j ? beamAt(k + 1) : beamAt(k), last: k === j, sec }
      }
    }
    i = j + 1
  }
  return out
}

// Segment de ligature entre la hampe de cette note et celle de la suivante (case suivante, même décalage) :
// un SVG étiré sur la largeur de la case, sans déformer l'épaisseur verticale.
function BeamSegment({ up, y1, y2, offset = 0 }) {
  const t = up ? 0 : -4 // la barre s'appuie sous le haut des hampes montantes, au-dessus du bas des hampes descendantes
  const a = y1 + t + offset
  const b = y2 + t + offset
  return (
    <svg className={`st-beam-svg ${up ? 'up' : 'down'}`} viewBox={`0 0 100 ${STAFF_HEIGHT}`} preserveAspectRatio="none" height={STAFF_HEIGHT} aria-hidden="true">
      <polygon points={`0,${a} 100,${b} 100,${b + 4} 0,${a + 4}`} />
    </svg>
  )
}

export function StaffCell({ ev, beam, res = 2, keyPcs, tieNext }) {
  const q = sixteenths(ev.d, res)
  if (!ev.n.length) {
    return (
      <span className="st-note">
        <Rest q={q} />
      </span>
    )
  }
  const notes = notesOf(ev, keyPcs)
  const filled = q < 8
  const stem = q < 16
  const dot = q === 3 || q === 6 || q === 12
  const avg = notes.reduce((s, n) => s + n.step, 0) / notes.length
  const up = beam ? beam.up : avg < 4 // sous la ligne du milieu : hampe vers le haut
  const flags = beam ? 0 : q === 1 ? 2 : q < 4 ? 1 : 0
  // Accord : une seule hampe, attachée à la note la plus éloignée de la ligature
  const anchor = notes.reduce((a, n) => (up ? (n.step < a.step ? n : a) : n.step > a.step ? n : a), notes[0])
  const stemTo = beam ? beam.beamY : notes.length > 1 ? (up ? yOf(Math.max(...notes.map((n) => n.step))) - 28 : yOf(Math.min(...notes.map((n) => n.step))) + 28) : undefined
  return (
    <>
      <span className="st-note">
        {notes.map((n, k) => (
          <Note key={k} step={n.step} filled={filled} dot={dot} acc={n.acc} up={up} stem={stem && n === anchor} flags={flags} stemTo={stemTo} />
        ))}
      </span>
      {beam && !beam.last && <BeamSegment up={beam.up} y1={beam.beamY} y2={beam.nextY} />}
      {beam && beam.sec === 'full' && <BeamSegment up={beam.up} y1={beam.beamY} y2={beam.nextY} offset={beam.up ? 6 : -6} />}
      {beam && (beam.sec === 'left' || beam.sec === 'right') && (
        <span className={`st-beam ${beam.up ? 'up' : 'down'} sec-${beam.sec}`} style={{ top: beam.beamY + (beam.up ? 6 : -10) }} />
      )}
      {tieNext && <span className={`st-tie ${up ? 'below' : 'above'}`} style={{ top: up ? yOf(notes[0].step) + 4 : yOf(notes[0].step) - 10 }} />}
    </>
  )
}

// Nom de la note jouée (la plus grave si plusieurs)
export function noteNameOf(ev, note) {
  if (!ev.n.length) return ''
  const names = ev.n.map(([s, f]) => note(writtenMidi(s, f) % 12))
  return names.length > 2 ? names[names.length - 1] + '…' : names.join('+')
}

// Clé de sol simplifiée, dessinée à la main (pas de police musicale nécessaire)
export function TrebleClef() {
  const g = BOTTOM - GAP // ligne du Sol
  return (
    <svg className="st-clef" viewBox={`0 0 30 ${STAFF_HEIGHT}`} width="30" height={STAFF_HEIGHT} aria-label="Clé de sol">
      {[0, 1, 2, 3, 4].map((k) => (
        <line key={k} x1="0" x2="30" y1={BOTTOM - k * GAP} y2={BOTTOM - k * GAP} className="st-clef-line" />
      ))}
      <path
        className="st-clef-path"
        d={`M16 ${BOTTOM + 22} C 10 ${BOTTOM + 24}, 8 ${BOTTOM + 15}, 14 ${BOTTOM + 14}
            M16 ${BOTTOM + 22} L 16 ${BOTTOM - 44} C 16 ${BOTTOM - 54}, 25 ${BOTTOM - 52}, 23 ${BOTTOM - 42}
            C 21 ${BOTTOM - 31}, 6 ${BOTTOM - 24}, 6 ${g - 2} C 6 ${g + 12}, 24 ${g + 12}, 24 ${g + 1}
            C 24 ${g - 8}, 13 ${g - 9}, 12 ${g}`}
      />
    </svg>
  )
}
