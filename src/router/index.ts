import { createRouter, createWebHashHistory } from 'vue-router'
import AccueilAperoRoyale from '@/views/AccueilAperoRoyale.vue'
import GameModes from '@/views/GameModes.vue'
import TuPreferes from '@/views/TuPreferes.vue'
import RecapView from '@/views/Recap.vue'
import Purple from '@/views/Purple.vue'
import GameRules from '@/views/GameRules.vue'
import WheelOfDestiny from '@/views/WheelOfDestiny.vue'
import JeNaiJamais from '@/views/JeNaiJamais.vue'
import PlusSusceptible from '@/views/PlusSusceptible.vue'
import LaCourse from '@/views/LaCourse.vue'
import LeRoi from '@/views/LeRoi.vue'
import DuelReflexe from '@/views/DuelReflexe.vue'
import PartageTrahison from '@/views/PartageTrahison.vue'
import { games } from '@/games'
import { useGameStore } from '@/stores/useGameStore'

const router = createRouter({
  // GitHub Pages ne connaît pas nos routes : avec le hash, un rafraîchissement ne donne pas de 404
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Accueil',
      component: AccueilAperoRoyale,
    },
    {
      path: '/game-modes',
      name: 'GameModes',
      component: GameModes,
    },
    {
      path: '/tu-preferes',
      name: 'Tu Preferes ?',
      component: TuPreferes,
    },
    {
      path: '/purple',
      name: 'Purple',
      component: Purple,
    },
    {
      path: '/recap',
      name: 'RecapEndGame',
      component: RecapView,
    },
    {
      path: '/game-rules',
      name: 'GameRules',
      component: GameRules,
    },
    {
      path: '/roue-du-destin',
      name: 'Roue du destin',
      component: WheelOfDestiny,
    },
    {
      path: '/je-nai-jamais',
      name: 'JeNaiJamais',
      component: JeNaiJamais,
    },
    {
      path: '/plus-susceptible',
      name: 'PlusSusceptible',
      component: PlusSusceptible,
    },
    {
      path: '/la-course',
      name: 'LaCourse',
      component: LaCourse,
    },
    {
      path: '/le-roi',
      name: 'LeRoi',
      component: LeRoi,
    },
    {
      path: '/duel-reflexe',
      name: 'DuelReflexe',
      component: DuelReflexe,
    },
    {
      path: '/partage-trahison',
      name: 'PartageTrahison',
      component: PartageTrahison,
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

// Tout se joue avec des joueurs, sauf l'accueil (où on les saisit) et le récap
router.beforeEach((to) => {
  const needsPlayers = !['Accueil', 'RecapEndGame'].includes(String(to.name))
  const playerCount = useGameStore().players.length
  if (needsPlayers && playerCount === 0) return '/'

  const game = games.find(({ path }) => path === to.path)
  if (game?.minPlayers && playerCount < game.minPlayers) return '/'
})

export default router
