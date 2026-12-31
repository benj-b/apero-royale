import { shuffle } from '@/utils/shuffle'
import { persistedRef } from '@/utils/storage'

/**
 * Pioche qui se souvient des parties précédentes : d'abord ce qui n'est jamais sorti,
 * puis ce qui est sorti il y a le plus longtemps.
 */
export function useDeck<T>(name: string, items: T[]) {
  const seen = persistedRef<string[]>(`vues:${name}`, []) // De la plus ancienne à la plus récente
  const keyOf = (item: T) => JSON.stringify(item)

  const draw = (count = items.length) => {
    const byKey = new Map(items.map((item) => [keyOf(item), item]))
    const known = seen.value.filter((key) => byKey.has(key)) // Une mise à jour a pu en retirer
    const half = Math.ceil(known.length / 2)
    const fresh = [...byKey.keys()].filter((key) => !known.includes(key))

    return [...shuffle(fresh), ...shuffle(known.slice(0, half)), ...shuffle(known.slice(half))]
      .slice(0, count)
      .map((key) => byKey.get(key)!)
  }

  /** À appeler quand la carte s'affiche : une partie quittée ne « brûle » pas le reste. */
  const markSeen = (item: T) => {
    const key = keyOf(item)
    seen.value = [...seen.value.filter((other) => other !== key), key]
  }

  return { draw, markSeen }
}
