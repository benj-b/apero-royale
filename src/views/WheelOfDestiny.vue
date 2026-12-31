<template>
  <AppScreen title="La Roue du Destin" back-label="Quitter" @back="router.push('/game-modes')">
    <div class="wheel-area">
      <svg class="pointer" viewBox="0 0 24 20" aria-hidden="true"><path d="M2 2h20L12 18Z" /></svg>
      <svg
        class="wheel"
        viewBox="-100 -100 200 200"
        :style="{ transform: `rotate(${rotation}deg)`, transitionDuration: `${duration}ms` }"
        aria-hidden="true"
      >
        <g v-for="segment in segments" :key="segment.name">
          <circle v-if="players.length === 1" r="98" :fill="segment.color" />
          <path v-else :d="segment.path" :fill="segment.color" />
          <text :transform="`rotate(${segment.angle - 90})`" x="88" dominant-baseline="central">
            {{ segment.label }}
          </text>
        </g>
        <circle r="13" class="hub" />
      </svg>
    </div>

    <div class="result" role="status">
      <template v-if="player">
        <h1 class="player">{{ player }}</h1>
        <p class="action">{{ action }}</p>
      </template>
      <p v-else class="hint">{{ isSpinning ? 'La roue tourne…' : 'Qui va y passer ?' }}</p>
    </div>

    <template #footer>
      <button class="btn btn-primary" :disabled="isSpinning" @click="spin">
        {{ player ? 'Relancer la roue' : 'Lancer la roue' }}
      </button>
    </template>
  </AppScreen>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import actions from '@/assets/roue_actions.json'
import { games } from '@/games'
import { useGameStore } from '@/stores/useGameStore'
import { useDeck } from '@/utils/deck'
import AppScreen from '@/components/AppScreen.vue'

const router = useRouter()
const { players } = useGameStore()
const { draw, markSeen } = useDeck('wheel-of-destiny', actions)

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const duration = reducedMotion ? 0 : 3000
const step = 360 / players.length

const point = (angle: number) => {
  const radians = ((angle - 90) * Math.PI) / 180
  return `${98 * Math.cos(radians)} ${98 * Math.sin(radians)}`
}

// Un quartier par joueur, centré sur son angle (0 = en haut, sous la flèche)
const segments = players.map((name, i) => {
  const angle = i * step
  const largeArc = step > 180 ? 1 : 0
  return {
    name,
    angle,
    label: name.length > 10 ? `${name.slice(0, 9)}…` : name,
    color: games[i % games.length].color,
    path: `M0 0L${point(angle - step / 2)}A98 98 0 ${largeArc} 1 ${point(angle + step / 2)}Z`,
  }
})

const rotation = ref(0)
const isSpinning = ref(false)
const player = ref('')
const action = ref('')
let deck: string[] = [] // Actions restantes : aucune ne revient avant que toutes soient sorties
let timer: ReturnType<typeof setTimeout> | undefined

const spin = () => {
  if (isSpinning.value) return
  isSpinning.value = true
  player.value = ''

  const index = Math.floor(Math.random() * players.length)
  const offset = (Math.random() - 0.5) * step * 0.7 // Ne pas toujours s'arrêter au milieu
  const fullTurns = Math.ceil(rotation.value / 360) + 5
  rotation.value = fullTurns * 360 - index * step + offset

  timer = setTimeout(() => {
    if (deck.length === 0) deck = draw()
    action.value = deck.shift()!
    markSeen(action.value)
    player.value = players[index]
    isSpinning.value = false
    navigator.vibrate?.(80)
  }, duration + 150)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<style scoped>
.wheel-area {
  position: relative;
  width: min(100%, 21rem, 46dvh);
  margin: 1rem auto 0;
}

.wheel {
  display: block;
  width: 100%;
  transition-property: transform;
  transition-timing-function: cubic-bezier(0.12, 0.7, 0.1, 1);
}

.wheel path,
.wheel circle {
  stroke: var(--encre);
  stroke-width: 2;
}

.wheel text {
  fill: var(--encre);
  font-size: 12px;
  font-weight: 800;
  text-anchor: end;
}

.wheel .hub {
  fill: var(--mousse);
}

.pointer {
  position: absolute;
  z-index: 1;
  top: -0.6rem;
  left: 50%;
  width: 2rem;
  translate: -50% 0;
  fill: var(--mousse);
  stroke: var(--encre);
  stroke-width: 2;
  stroke-linejoin: round;
}

.result {
  flex: 1;
  display: grid;
  align-content: center;
  gap: 0.35rem;
  min-height: 9rem;
  text-align: center;
}

.player {
  font-family: var(--titre);
  font-size: 2.2rem;
  font-weight: 400;
  line-height: 1.4;
  color: var(--citron);
}

.action {
  font-size: 1.45rem;
  font-weight: 700;
  line-height: 1.25;
  text-wrap: balance;
}

.hint {
  font-size: 1.2rem;
}
</style>
