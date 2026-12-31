import { shuffle } from '@/utils/shuffle'

/** Tire deux joueurs : personne ne repasse avant que tout le monde soit passé. */
export function nextPair(players: string[], queue: string[]) {
  let waiting = [...queue]
  if (waiting.length < 2) {
    // Celui qui reste seul passe en premier, face à quelqu'un d'autre
    waiting = [...waiting, ...shuffle(players.filter((player) => !waiting.includes(player)))]
  }
  return { pair: waiting.slice(0, 2), queue: waiting.slice(2) }
}
