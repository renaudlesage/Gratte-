import { useEffect, useRef, useState } from 'react'
import { SONGS, parseSong } from '../data/songs.js'
import { PIECE_KINDS } from '../data/tabs.js'
import { useAccess } from '../lib/access.jsx'
import { useProgress } from '../lib/progress.jsx'
import Partitions from './TabPlayer.jsx'
import { SongPlayer, SongEditor } from './Songs.jsx'

// Chansons dont la mélodie existe aussi en partition : une seule fiche, deux façons de la jouer
const MELODY_OF = { 'clair-de-la-lune': 'clair-lune-melodie', 'frere-jacques': 'frere-jacques-melodie' }
const SONG_OF = Object.fromEntries(Object.entries(MELODY_OF).map(([s, t]) => [t, s]))

// Menu Morceaux : partitions (mélodie, curseur, pupitre) et chansons (grille d'accords) dans une seule liste
export default function Morceaux({ params = {} }) {
  const { can } = useAccess()
  const { userSongs, saveSong } = useProgress()
  const [song, setSong] = useState(params.song ? { id: params.song, transpose: params.transpose || 0 } : null)
  const [editing, setEditing] = useState(null) // null | 'new' | id
  const [tabParams, setTabParams] = useState(params)
  const [incoming, setIncoming] = useState(params.importSong || null)
  const [twin, setTwin] = useState(params.tab ? SONG_OF[params.tab] || null : null) // chanson dont on joue la mélodie
  const picked = useRef(false)
  useEffect(() => {
    if (picked.current) document.querySelector('.tabplayer .player-title, .tabplayer .editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    picked.current = false
  }, [song?.id, editing])

  useEffect(() => {
    if (params.song) setSong({ id: params.song, transpose: params.transpose || 0 })
    else if (params.tab) setSong(null)
    setTwin(params.tab ? SONG_OF[params.tab] || null : null)
    if (params.importSong) setIncoming(params.importSong)
    setTabParams(params)
  }, [params])

  const songs = SONGS.filter((s) => can('chanson:' + s.id))
  const all = [...songs, ...userSongs]
  const current = song && all.find((s) => s.id === song.id)
  // Une mélodie jumelle se montre dans la fiche de sa chanson, pas dans la liste
  const hidden = Object.values(MELODY_OF).filter((t) => songs.some((s) => MELODY_OF[s.id] === t))

  const chip = (s) => (
    <button key={s.id} className={`chip${(current?.id === s.id || (!current && twin === s.id)) && !editing ? ' on' : ''}`} onClick={() => { picked.current = true; setEditing(null); setTwin(null); setSong({ id: s.id, transpose: 0 }) }}>
      {s.title}
    </button>
  )
  const groups = (
    <>
      {songs.length > 0 && (
        <div>
          <span className="chip-group-label">Chansons · grilles d’accords</span>
          <div className="chips">{songs.map(chip)}</div>
        </div>
      )}
      <div>
        <span className="chip-group-label">Mes grilles</span>
        <div className="chips">
          {userSongs.map(chip)}
          <button className={`chip${editing === 'new' ? ' on' : ''}`} onClick={() => { picked.current = true; setEditing('new') }}>+ Nouvelle grille</button>
        </div>
      </div>
      {incoming && (
        <div className="import-card">
          <strong>Grille reçue : « {incoming.title} »</strong>
          <small>{parseSong(incoming.text).bars.length} mesures · {incoming.bpm} BPM</small>
          <div className="row gap">
            <button className="btn btn-primary small" onClick={() => { const id = `u${Date.now()}`; saveSong({ ...incoming, id, by: 'Ma grille' }); setIncoming(null); setEditing(null); setSong({ id, transpose: 0 }) }}>Ajouter à mes grilles</button>
            <button className="btn btn-ghost small" onClick={() => setIncoming(null)}>Ignorer</button>
          </div>
        </div>
      )}
    </>
  )

  // Bascule mélodie ↔ accords pour un morceau qui a les deux
  const switcher = (on, toMelody, toChords) => (
    <div className="segmented piece-switch" role="group" aria-label="Façon de jouer">
      <button className={on === 'melodie' ? 'on' : ''} aria-pressed={on === 'melodie'} onClick={toMelody}>Mélodie (partition)</button>
      <button className={on === 'accords' ? 'on' : ''} aria-pressed={on === 'accords'} onClick={toChords}>Accords (grille)</button>
    </div>
  )

  let view = null
  if (editing) {
    view = (
      <SongEditor
        song={editing === 'new' ? null : all.find((s) => s.id === editing)}
        onDone={(id) => { setEditing(null); setSong(id ? { id, transpose: 0 } : null) }}
      />
    )
  } else if (current) {
    const melody = MELODY_OF[current.id]
    view = (
      <SongPlayer
        key={current.id + ':' + (song.transpose || 0)}
        song={current}
        initialTranspose={song.transpose || 0}
        onEdit={() => setEditing(current.id)}
        alt={melody && can('tab:' + melody) ? switcher('accords', () => { setTwin(current.id); setSong(null); setTabParams({ tab: melody, _k: Date.now() }) }, () => {}) : null}
      />
    )
  }

  return (
    <Partitions
      params={tabParams}
      kinds={PIECE_KINDS}
      hidden={hidden}
      extra={{
        groups,
        view,
        onTabPicked: () => { setSong(null); setEditing(null); setTwin(null) },
        altFor: (id) => (SONG_OF[id] && songs.some((s) => s.id === SONG_OF[id]) ? switcher('melodie', () => {}, () => { setTwin(null); setSong({ id: SONG_OF[id], transpose: 0 }) }) : null),
      }}
    />
  )
}
