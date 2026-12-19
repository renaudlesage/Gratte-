# Gratte — apprendre la guitare

Application web (React + Vite) pour apprendre la guitare en autonomie, en français. Installable sur téléphone et utilisable hors connexion. La progression est enregistrée sur l'appareil ; une synchronisation entre appareils via Supabase est disponible en option.

## Fonctionnalités

**Organisation des menus** : Accueil · Leçons · **Morceaux** (tout ce qui se joue : partitions et chansons à grille d'accords dans une seule liste ; un morceau qui a les deux, comme Au clair de la lune, bascule entre « Mélodie (partition) » et « Accords (grille) ») · **Exercices** (défi minute, enchaînements, rythmes, arpèges, **Technique** — exercices en buté, araignée, gammes, joués dans le même lecteur que les partitions —, oreille, rappel) · Accords · Outils. Les anciennes adresses (#pratique, #chansons, liens des leçons et du coach) mènent au bon endroit.

**Apprendre**
- **Coach du jour** : une séance d'environ 15 minutes composée à partir de vos records et de votre avancement, lancée par « ▶ Commencer ma séance » puis guidée étape par étape par un bandeau. Elle combine la paire d'accords la plus éloignée de son objectif, une révision espacée (paire pas jouée depuis plusieurs jours), un enchaînement de 3 ou 4 accords connus tirés au sort, le rythme (tempo augmenté seulement après une évaluation au micro au-dessus de 85 %), l'oreille un jour sur deux, la leçon suivante, une chanson en rotation transposée dans vos accords et, de temps en temps, une auto-écoute avec l'enregistreur.
- **Parcours de 11 leçons**, de l'accordage au barré (préparé par Fmaj7, le power chord F5 et un mini-barré). Les objectifs se valident tout seuls quand l'appli en a la preuve (accord reconnu au micro, record du défi minute, rythme réussi à l'évaluation, tablature jouée…) ; les autres se cochent à la main et restent marqués « auto-évalué ».
- **Séance encadrée** : avant, un « point du jour » en un toucher ; après, un bilan en 2 ou 3 touchers (objectif atteint ?, ce qui a accroché, ressenti) qui oriente la séance du lendemain. Pronostic avant le défi minute (comparé au résultat), preuves « avant / maintenant » dans Mes progrès, et plan « Quand…, je prends ma guitare » pour le rappel quotidien.
- **Rappel de mémoire** (Exercices › Rappel) : on reconstitue un accord à partir de son nom sur un manche vide, avec un retour corde par corde, puis on voit et on entend le vrai diagramme. Révisions espacées (1, 2, 4, 8, 16 jours) ; chaque leçon commence par retrouver 1 ou 2 accords des leçons précédentes.
- **Leçons pas à pas, mains libres** : une étape à la fois, en grand, lue à voix haute ; on avance au gros bouton ou à la voix (« suivant », « précédent », « répète »).
- **« Ça coince ? »** dans les leçons et les exercices : 10 difficultés de débutant (corde qui frise, doigts douloureux, changement trop lent, barré…), diagnostic en un toucher, puis indices dévoilés un à un et l'exercice adapté dans l'appli.
- **Lexique** (Outils › Lexique) : 54 mots de la guitare expliqués simplement ; dans les leçons, le mot est souligné à sa première apparition et sa définition s'ouvre d'un toucher.
- **Dictionnaire de 22 accords** et **manche complet** (nom des notes jusqu'à la 12e case, positions d'une note).

**Écoute au micro**
- **Vérification d'accord** : l'appli reconnaît l'accord joué, signale les cordes qui ne sonnent pas et les notes étrangères.
- **Défi minute en comptage automatique** : chaque changement propre est compté sans toucher l'écran, avec un bilan des changements nets ou approximatifs et de la corde qui ne sonne pas. Sans micro, on peut compter à voix haute et saisir le total à la fin.
- **Accordeur** (précision < 1 cent).

**Pratiquer**
- Défi minute, enchaînements guidés, 6 rythmiques, 4 arpèges (dont Travis), jeu d'oreille (majeur/mineur, quel accord ?).

**Chansons**
- 7 airs du domaine public et vos propres grilles (`[G]paroles [D]suite`).
- Lecture au tempo avec l'accord en cours surligné, accompagnement joué.
- **Transposition** et **capodastre** (avec capo conseillé) ; les accords hors dictionnaire sont générés en barré.

**Rythme et groupe**
- **Score de rythme au micro** : chaque coup de médiator est comparé au métronome (score « dans le temps » à ±40 ms, régularité, temps où l'on presse ou traîne). Calibration de la latence du micro en 30 secondes.
- **Accompagnement batterie + basse** (pop, folk, rock, blues shuffle, valse) dans les enchaînements et les chansons.
- **Accélérateur de tempo** dans le métronome.

**Aller plus loin**
- **Parcours 2** (6 leçons) : tablature, power chords et palm mute, hammer-on/pull-off et glissés, arpèges, pentatonique, improvisation sur un blues.
- **Méthode, chapitre 1** : la partie élève de « Mi en duo », « Si en duo » et « Sol en duo » (menu Morceaux) ; les trois premières notes sur cordes à vide en buté (Mi aigu, Si, Sol) et les 6 exercices « Changer de corde en buté » (reprises déroulées, doigtés a et b) dans Exercices › Technique. Le doigté de la main droite (p, i, m) s'affiche au-dessus de la portée.
- **Partitions et tablatures** : morceaux du cours (Les pompiers, La barbichette, Les choux, Joyeux anniversaire, Vive le vent en duo mélodie/accompagnement), un dossier **Arquebusiers** protégé par un code (Li tchant dès Walons, La Brabançonne, Li Vile Usteie et Li Vix Cinq — airs du recueil transposés pour jouer avec la fanfare —, plus un **recueil de pages photographiées** : import de photos ou d'une archive .zip, lecture plein écran, page suivante au balayage ou aux flèches, zoom, rotation ; les pages restent sur l'appareil et ne font pas partie du dépôt), exercices techniques, gammes, phrase blues et mélodies du domaine public, avec curseur animé qui suit la lecture, barres de mesure et accords. Affichage au choix : tablature, partition (clé de sol, armure, durées jusqu'à la double croche, rythmes pointés, liaisons, ligatures inclinées comme en gravure) ou les deux alignés, avec le nom des notes en option. La partition se découpe en lignes selon la largeur de l'écran, sa taille se règle (A− / A+), et le **mode pupitre** l'affiche en plein écran, en faisant défiler la partition ligne par ligne pour jouer avec la tablette posée sur un pupitre (Samsung DeX compris). **Commandes vocales** (bouton 🎤) pour jouer sans lâcher la guitare : « joue », « stop », « reprends », « au début », « mesure 5 », « encore », « plus vite », « tempo 80 », « plus grand », « partition », « suivant », « pupitre »… (Chrome ; la reconnaissance passe par le service vocal du navigateur et demande une connexion).
- **Annotations des partitions** (bouton ✏️ Annoter) :
  - pages photographiées : stylo, surligneur, gomme, texte et symboles (doigtés 1-4, p i m a, coups ↓ ↑, ✓, ⚠…), annuler, tout effacer ; avec un stylet, seul le stylet écrit et le doigt fait défiler ; les annotations suivent le zoom et la rotation de la page ;
  - tablatures et partitions de l'appli : remarque accrochée à une note (affichée au-dessus, quelle que soit la largeur de l'écran) et surlignage d'une note ou de toute la mesure.
  Les annotations restent sur l'appareil.
- **Gammes sur le manche** (pentatoniques, blues, majeure) avec la position 1 encadrée.
- **Power chords** et **accordages alternatifs** (Drop D, ½ ton plus bas, Open G, Open D, DADGAD) dans l'accordeur, le manche et le dictionnaire.

**Suivi et quotidien**
- **Mes progrès** : calendrier de pratique, courbes des défis et des évaluations de rythme, 21 badges, annoncés au moment où ils sont obtenus.
- **Enregistreur** : s'enregistrer et se réécouter (stocké sur l'appareil).
- **Partage d'une grille par lien** (la grille est encodée dans l'adresse, sans serveur).
- **Rappel quotidien** : événement d'agenda récurrent (.ics, fonctionne partout) et notifications de l'appli installée (Chrome/Android, au mieux).
- **Thème** sombre, clair ou automatique.

**Réglages** : écran toujours allumé pendant l'utilisation (Wake Lock, activé par défaut), son acoustique ou électrique, thème, notation C/D/E ou Do/Ré/Mi, mode gaucher, rappel, installation, synchronisation.

Le son est synthétisé (Karplus-Strong étendu, caisse de résonance simulée), sans fichier audio.

## Démarrer

```bash
npm install
npm run dev
```

Fonctionne tel quel dans StackBlitz (importer le dépôt GitHub).

## Déployer sur Vercel

Importer le dépôt : le preset **Vite** est détecté (build `npm run build`, sortie `dist`). Le micro (accordeur, vérification d'accords) et l'installation sur téléphone demandent le HTTPS, fourni par Vercel.

## Rôles : super admin, prof, élève

L'appli est reliée au projet Supabase « famille-hub » (tables préfixées `gratte_`, voir `supabase/migrations/`). Sans connexion, elle reste en **mode libre** : tout est accessible.

- **Super admin** (adresse enregistrée dans `gratte_admins`) : accès à tout, gestion des profs, **envoi de partitions** (photos ou .zip de pages, tablatures .json) rangées par dossier. Bouton 🎓 en haut à droite.
- **Prof** (adresse ajoutée par le super admin) : se connecte dans Réglages › Compte (lien ou code reçu par e-mail), crée ses classes et obtient un **code de classe**. Il active pour toute la classe ou pour un élève : leçons, exercices et outils, partitions de l'appli, partitions envoyées, chansons. Il choisit aussi le **code de sortie** du mode élève.
- **Élève** (sans adresse e-mail) : Réglages › Je suis élève, code de classe + prénom + code secret à 4 chiffres (5 erreurs → 15 minutes de blocage). Il ne voit que ce que le prof a activé ; les nouveautés arrivent au retour sur l'appli et toutes les minutes. Quitter le mode élève demande le code de sortie du prof.
- **Suivi des progrès** : l'appli de l'élève envoie à son prof un résumé compact (objectifs atteints par leçon, records, jours de pratique) quelques secondes après chaque progrès et à chaque ouverture. Le prof le lit dans Espace prof › classe › **Progrès**, en distinguant ✓ les objectifs validés par l'appli (micro, défi minute, activité) et ☐✓ ceux cochés à la main. Nécessite la migration `supabase/migrations/003_gratte_student_progress.sql` (colonnes `progress`, `progress_at` et fonction `gratte_student_push`) ; tant qu'elle n'est pas appliquée, l'envoi échoue sans bruit.

Sécurité : règles RLS sur toutes les tables ; les élèves passent par des fonctions RPC qui vérifient leur jeton. Le contenu intégré à l'appli (leçons, partitions de l'appli) reste techniquement présent dans le code public : le mode élève guide, il ne protège pas un secret. Les partitions envoyées, elles, ne quittent le serveur que pour les élèves à qui elles ont été activées.

À régler une fois dans Supabase (famille-hub) › Authentication › URL Configuration : ajouter l'adresse de Gratte (Vercel) dans **Redirect URLs** pour que le lien de connexion des profs ramène à Gratte. Pour la connexion par code, le modèle d'e-mail « Magic Link » doit contenir `{{ .Token }}`.

## Synchronisation entre appareils

Une fois connecté (Réglages › Compte), la progression est synchronisée (table `gratte_progress`). Fusion : records au maximum, jours et historiques réunis, objectif coché ou décoché le plus récent, grilles personnelles les plus récentes (suppressions comprises). Les variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` permettent de pointer vers un autre projet.

## Score de rythme : principe et limites

Un AudioWorklet détecte les attaques (énergie de la dérivée seconde du signal, comparée au fond sonore récent). Validé hors ligne sur des rythmes synthétisés (6 rythmiques, 60 à 130 BPM, imprécisions humaines et bruit) : 99 % des coups détectés (100 % en son acoustique), 95 % de précision. Le décalage propre à chaque appareil (micro + traitement) se corrige avec la calibration. Avec le haut-parleur du téléphone, l'annulation d'écho du navigateur retire le clic du micro ; des écouteurs restent la meilleure option.

## Reconnaissance d'accords : principe et limites

Le spectre du micro est converti en « chroma » (énergie par note), comparé à un modèle de chaque accord calculé à partir de son doigté exact et de ses harmoniques. Validé hors ligne sur les 22 accords (deux timbres, bruit, guitare désaccordée de 25 cents) : 71 changements sur 72 correctement comptés dans le défi minute, aucun faux comptage, aucun mauvais accord accepté. Les accords « jumeaux » qui ne diffèrent que d'une note (G/G7, C/Cadd9) restent difficiles à distinguer. Sur une vraie guitare, préférez une pièce calme, une guitare accordée et le téléphone à environ 50 cm.

## Structure

```
src/
  App.jsx                   navigation (6 onglets + réglages)
  lib/audio.js              synthèse, timbres, clic, horloge précise
  lib/pitch.js              détection de hauteur (accordeur)
  lib/chordDetect.js        reconnaissance d'accords
  lib/useChordListener.js   écoute micro (accords)
  lib/onset.js, useOnsets.js  détection des coups (rythme)
  lib/band.js               batterie et basse
  lib/badges.js             badges et calendrier
  lib/recordings.js         enregistrements (IndexedDB)
  lib/share.js              partage de grille par lien
  lib/reminder.js           rappel quotidien
  lib/voice.js              commandes vocales (Web Speech API)
  lib/scans.js              recueil photographié (IndexedDB, lecture .zip sans bibliothèque)
  lib/locks.js              dossiers de partitions protégés par un code (verrou léger, empreinte du code seulement)
  lib/music.js              transposition, barrés générés, capo
  lib/coach.js              séance du jour
  lib/progress.jsx          progression locale
  lib/merge.js, sync.js     synchronisation de la progression
  lib/cloud.js              client Supabase partagé
  lib/access.jsx            rôles et activations (libre, élève, prof, super admin)
  lib/scores.js             partitions envoyées par le super admin
  lib/settings.jsx          réglages
  data/                     accords, leçons, rythmes, arpèges, chansons, tablatures, accordages
  components/               écrans
public/
  manifest.webmanifest, sw.js, icons/   appli installable et hors ligne
supabase/migrations/        schéma SQL de la synchronisation
```
