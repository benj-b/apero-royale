import { ref, watch, type Ref } from 'vue'

// Préfixe nécessaire : le localStorage est partagé entre tous les sites du même domaine GitHub Pages
const PREFIX = 'apero-royale:'
const SESSION_PREFIX = PREFIX + 'session:'
const SESSION_VERSION = 'v2:' // À changer si le contenu d'une session change : l'ancienne est ignorée

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null // Stockage indisponible ou contenu illisible
  }
}

function persisted<T>(key: string, initial: T): Ref<T> {
  const state = ref(read<T>(key) ?? initial) as Ref<T>
  watch(
    state,
    (value) => {
      try {
        localStorage.setItem(key, JSON.stringify(value))
      } catch {
        // Stockage indisponible : le jeu continue sans sauvegarde
      }
    },
    { deep: true, immediate: true }, // immediate : le tirage de départ est sauvegardé aussi
  )
  return state
}

/** Donnée conservée d'une partie à l'autre (joueurs, paramètres). */
export const persistedRef = <T>(key: string, initial: T) => persisted(PREFIX + key, initial)

/** État d'une partie en cours : survit à un rafraîchissement, effacé au lancement d'une partie. */
export const gameSession = <T>(game: string, initial: T) =>
  persisted(SESSION_PREFIX + SESSION_VERSION + game, initial)

export function clearGameSessions() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(SESSION_PREFIX))
      .forEach((key) => localStorage.removeItem(key))
  } catch {
    // Stockage indisponible : rien à effacer
  }
}
