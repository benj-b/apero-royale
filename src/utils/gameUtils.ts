import { useRouter } from 'vue-router'

/** Sorties d'une partie : toutes mènent au récap des gorgées. */
export function useGameUtils(gameId: string) {
  const router = useRouter()

  const recapRoute = (drinks: Record<string, number>) => ({
    path: '/recap',
    query: { game: gameId, playerDrinks: JSON.stringify(drinks) },
  })

  return {
    // push : un retour arrière reprend la partie quittée
    quitGame: (drinks: Record<string, number>) => router.push(recapRoute(drinks)),
    // replace : un retour arrière ne doit pas rouvrir une partie terminée
    finishGame: (drinks: Record<string, number>) => router.replace(recapRoute(drinks)),
  }
}
