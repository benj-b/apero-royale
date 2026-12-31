<template>
  <AppScreen title="Duel réflexe" back-label="Quitter" @back="quitGame(session.drinks)">
    <div class="arena" :class="phase">
      <!-- La première moitié est retournée : les joueurs se font face, le téléphone au milieu -->
      <button
        v-for="(name, side) in session.pair"
        :key="side"
        class="half"
        :class="{ ready: phase === 'prets' && ready[side], lost: loser === side }"
        @pointerdown="tap(side, $event)"
        @contextmenu.prevent
      >
        <span class="name">{{ name }}</span>
        <span class="status">{{ statusOf(side) }}</span>
      </button>
    </div>
    <p class="sr-only" role="status">{{ announcement }}</p>

    <template #footer>
      <button class="btn btn-primary" :disabled="!canContinue" @click="nextDuel">
        {{ phase === 'fini' ? 'Santé ! Duel suivant' : 'Un doigt chacun' }}
      </button>
    </template>
  </AppScreen>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useGameStore } from '@/stores/useGameStore'
import { useGameUtils } from '@/utils/gameUtils'
import { nextPair } from '@/utils/pairs'
import { gameSession } from '@/utils/storage'
import AppScreen from '@/components/AppScreen.vue'

// prets : chacun touche sa moitié ; attente, puis parfois un leurre ; feu : il faut taper
type Phase = 'prets' | 'attente' | 'leurre' | 'feu' | 'fini'

const SLOW_SIPS = 2
const FALSE_START_SIPS = 4

const { players } = useGameStore()
const { quitGame } = useGameUtils('duel-reflexe')

// Sauvegardé pour reprendre la partie après un rafraîchissement
const session = gameSession('duel-reflexe', {
  ...nextPair(players, []),
  drinks: Object.fromEntries(players.map((player) => [player, 0])) as Record<string, number>,
})

const phase = ref<Phase>('prets')
const ready = ref([false, false])
const loser = ref<number>() // Côté du perdant
const isFalseStart = ref(false)
const reaction = ref(0)
const canContinue = ref(false)
let greenAt = 0
let startedAt = 0
let timer: ReturnType<typeof setTimeout> | undefined

const announcement = computed(() =>
  loser.value === undefined
    ? ''
    : `${session.value.pair[loser.value]} boit ${isFalseStart.value ? FALSE_START_SIPS : SLOW_SIPS} gorgées`,
)

const statusOf = (side: number) => {
  switch (phase.value) {
    case 'prets':
      return ready.value[side] ? 'C’est bon !' : 'Touche ici pour commencer'
    case 'attente':
      return 'Attends le vert…'
    case 'leurre':
      return 'Pas encore !'
    case 'feu':
      return 'TAPE !'
    default:
      if (loser.value !== side) {
        return isFalseStart.value ? 'Ouf, ce n’est pas toi !' : `Gagné en ${reaction.value} ms`
      }
      return isFalseStart.value
        ? `Trop tôt ! Bois ${FALSE_START_SIPS} gorgées`
        : `Trop lent ! Bois ${SLOW_SIPS} gorgées`
  }
}

const wait = (next: () => void, min: number, max: number) => {
  timer = setTimeout(next, min + Math.random() * (max - min))
}

const goGreen = () => {
  phase.value = 'feu'
  // Chrono lancé quand le vert est vraiment à l'écran, pas avant
  greenAt = performance.now()
  requestAnimationFrame(() => requestAnimationFrame((time) => (greenAt = time)))
}

// Un leurre une fois sur trois : l'écran change de couleur, mais pas la bonne
const startWaiting = () => {
  startedAt = performance.now()
  phase.value = 'attente'
  if (Math.random() < 1 / 3) {
    wait(
      () => {
        phase.value = 'leurre'
        timer = setTimeout(() => {
          phase.value = 'attente'
          wait(goGreen, 700, 2500)
        }, 600)
      },
      1200,
      3000,
    )
  } else {
    wait(goGreen, 1500, 5000)
  }
}

const finish = (losingSide: number, falseStart: boolean) => {
  clearTimeout(timer)
  phase.value = 'fini'
  loser.value = losingSide
  isFalseStart.value = falseStart
  session.value.drinks[session.value.pair[losingSide]] += falseStart ? FALSE_START_SIPS : SLOW_SIPS
  navigator.vibrate?.(120)
  // Le perdant tape souvent juste après : ne pas passer au duel suivant par accident
  timer = setTimeout(() => (canContinue.value = true), 900)
}

const tap = (side: number, event: PointerEvent) => {
  event.preventDefault()
  switch (phase.value) {
    case 'prets':
      ready.value[side] = true
      if (ready.value.every(Boolean)) startWaiting()
      break
    case 'attente':
    case 'leurre':
      // Un double appui en se disant prêt n'est pas un faux départ
      if (performance.now() - startedAt > 500) finish(side, true)
      break
    case 'feu':
      reaction.value = Math.max(1, Math.round(event.timeStamp - greenAt))
      finish(1 - side, false)
  }
}

const reset = () => {
  clearTimeout(timer)
  phase.value = 'prets'
  ready.value = [false, false]
  loser.value = undefined
  canContinue.value = false
}

const nextDuel = () => {
  if (!canContinue.value) return
  Object.assign(session.value, nextPair(players, session.value.queue))
  reset()
}

// Écran verrouillé ou appli quittée en plein duel : on recommence, personne ne boit
const onHide = () => {
  if (document.hidden && phase.value !== 'fini') reset()
}

onMounted(() => document.addEventListener('visibilitychange', onHide))
onBeforeUnmount(() => {
  clearTimeout(timer)
  document.removeEventListener('visibilitychange', onHide)
})
</script>

<style scoped>
.arena {
  flex: 1;
  display: grid;
  grid-template-rows: 1fr 1fr;
  gap: 0.6rem;
  min-height: 22rem;
}

.half {
  display: grid;
  align-content: center;
  gap: 0.4rem;
  padding: 1.25rem;
  border-radius: 1.75rem;
  background: var(--voile);
  touch-action: none; /* Deux doigts en même temps ne doivent pas zoomer */
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}

.half:first-child {
  rotate: 180deg;
}

.name {
  font-family: var(--titre);
  font-size: 1.7rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.status {
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1.2;
  text-wrap: balance;
}

.half.ready {
  background: var(--mousse);
  color: var(--encre);
}

.attente .half {
  background: var(--rouge);
}

.leurre .half {
  background: #ffa552;
  color: var(--encre);
}

.feu .half {
  background: #4fe08a;
  color: var(--encre);
}

.feu .status {
  font-size: 3rem;
}

.fini .half {
  background: var(--citron);
  color: var(--encre);
}

.fini .half.lost {
  background: var(--encre);
  color: var(--mousse);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>
