import { TABS, TECH_KINDS, isTechnique } from '../data/tabs.js'

// Ce qu'un écran de destination demande comme activation (mode élève). Partagé par App, Lessons et le coach.
export const PRACTICE_IDS = ['minute', 'enchainement', 'rythmes', 'arpeges', 'technique', 'oreille', 'rappel']
export const TOOL_IDS = ['accordeur', 'metronome', 'enregistrer', 'lexique']


// Activations « pratique.* » gardées telles quelles en base ; Technique = une tablature technique activée
const techTabs = TABS.filter((t) => TECH_KINDS.includes(t.kind))
export const practiceAllowed = (a, id) => (id === 'technique' ? a.mode !== 'eleve' || techTabs.some((t) => a.can('tab:' + t.id)) : a.can('pratique.' + id))
export const piecesAllowed = (a) => a.canAny('chanson') || a.canAny('score') || a.mode !== 'eleve' || TABS.some((t) => !isTechnique(t.id) && a.can('tab:' + t.id))

// Anciennes adresses (Pratique, Chansons, Pratique › Partitions) vers Morceaux et Exercices
export function canonical(tab, params = {}) {
  if (tab === 'chansons') return ['morceaux', params]
  if (tab === 'pratique') {
    if (params.mode === 'tabs') return params.tab && isTechnique(params.tab) ? ['exercices', { ...params, mode: 'technique' }] : ['morceaux', params]
    return ['exercices', params]
  }
  if (tab === 'exercices' && params.mode === 'tabs') return canonical('pratique', params)
  return [tab, params]
}

export function navAllowed(a, id) {
  if (id === 'lecons') return a.canAny('lecon')
  if (id === 'accords') return a.can('accords')
  if (id === 'exercices' || id === 'pratique') return PRACTICE_IDS.some((p) => practiceAllowed(a, p))
  if (id === 'morceaux' || id === 'chansons') return piecesAllowed(a)
  if (id === 'outils') return TOOL_IDS.some((t) => a.can('outils.' + t))
  if (id === 'prof') return a.mode === 'prof' || a.mode === 'admin'
  return true
}

// La destination précise (onglet + paramètres) est-elle ouverte ? Ex. : pratique/minute, outils/accordeur, une leçon, une chanson
export function targetAllowed(a, rawTab, rawParams = {}) {
  if (!a || a.mode !== 'eleve') return true
  const [tab, params] = canonical(rawTab, rawParams)
  if (tab === 'exercices') {
    if (params.mode === 'technique' && params.tab) return a.can('tab:' + params.tab)
    return params.mode ? practiceAllowed(a, params.mode) : navAllowed(a, 'exercices')
  }
  if (tab === 'morceaux') {
    if (params.song) return a.can('chanson:' + params.song)
    if (params.tab) return a.can('tab:' + params.tab)
    return navAllowed(a, 'morceaux')
  }
  if (tab === 'outils') return params.tool ? a.can('outils.' + params.tool) : navAllowed(a, 'outils')
  if (tab === 'lecons') return params.id ? a.can('lecon:' + params.id) : navAllowed(a, 'lecons')
  return navAllowed(a, tab)
}
