<template>
  <AppScreen :title="game.name" back-label="Quitter" @back="quitGame(session.drinks)">
    <Transition name="deal" mode="out-in">
      <div
        :key="session.round"
        class="card"
        :class="{ split: typeof prompt !== 'string' }"
        :style="{ background: game.color }"
      >
        <p class="corner" :aria-label="`Carte ${session.round} sur ${session.deck.length}`">
          {{ session.round }}<small>/{{ session.deck.length }}</small>
        </p>
        <h1 v-if="typeof prompt === 'string'" class="prompt">{{ prompt }}</h1>
        <h1 v-else class="halves">
          <span class="half">{{ capitalize(prompt.choix1) }}</span>
          <span class="or">ou</span>
          <span class="half">{{ capitalize(prompt.choix2) }}</span>
        </h1>
        <p class="corner corner-end" aria-hidden="true">
          {{ session.round }}<small>/{{ session.deck.length }}</small>
        </p>
      </div>
    </Transition>

    <p class="instruction">{{ instruction }} {{ sipsToDrink }} gorgées. Qui boit ?</p>
    <PlayerPicker v-model="selected" :players="players" with-all />

    <template #footer>
      <button class="btn btn-primary" @click="next">{{ nextLabel }}</button>
    </template>
  </AppScreen>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Game } from '@/games'
import { useGameStore } from '@/stores/useGameStore'
import { useDeck } from '@/utils/deck'
import { useGameUtils } from '@/utils/gameUtils'
import { gameSession } from '@/utils/storage'
import AppScreen from '@/components/AppScreen.vue'
import PlayerPicker from '@/components/PlayerPicker.vue'

// Une phrase, ou un dilemme en deux moitiés avec son propre nombre de gorgées
type Prompt = string | { choix1: string; choix2: string; drinks: number }

/** Jeu où une carte s'affiche et où l'on touche les joueurs qui boivent. */
const props = defineProps<{
  game: Game
  instruction: string
  sips?: number
  soft: Prompt[]
  hot: Prompt[]
}>()

const { players, rounds, difficulty } = useGameStore()
const { quitGame, finishGame } = useGameUtils(props.game.id)
const { draw, markSeen } = useDeck(
  `${props.game.id}:${difficulty}`,
  difficulty === 'soft' ? props.soft : props.hot,
)

// Sauvegardé pour reprendre la partie après un rafraîchissement
const session = gameSession(props.game.id, {
  round: 1,
  deck: draw(rounds),
  drinks: Object.fromEntries(players.map((player) => [player, 0])),
})
const selected = ref<string[]>([])

const prompt = computed(() => session.value.deck[session.value.round - 1])
const sipsToDrink = computed(() =>
  typeof prompt.value === 'string' ? (props.sips ?? 1) : prompt.value.drinks,
)
const isLast = computed(() => session.value.round >= session.value.deck.length)
const nextLabel = computed(() => {
  if (isLast.value) return 'Voir le récap'
  return selected.value.length > 0 ? 'Santé ! Carte suivante' : 'Personne, carte suivante'
})

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

const next = () => {
  selected.value.forEach((player) => (session.value.drinks[player] += sipsToDrink.value))
  selected.value = []
  window.scrollTo({ top: 0 }) // Avec beaucoup de joueurs, on a pu défiler sous la carte

  if (isLast.value) finishGame(session.value.drinks)
  else session.value.round++
}

watch(prompt, markSeen, { immediate: true })
</script>

<style scoped>
.card {
  position: relative;
  flex: 1;
  display: grid;
  place-items: center;
  min-height: 17rem;
  max-height: 26rem;
  padding: 3.75rem 1.5rem;
  border-radius: 1.75rem;
  color: var(--encre);
}

.prompt {
  font-size: clamp(1.6rem, 7.4vw, 2.1rem);
  font-weight: 800;
  text-align: center;
  hyphens: auto;
}

/* Dilemme : une seule carte coupée en deux, le haut contre le bas */
.split {
  place-items: stretch;
  min-height: 17rem;
  padding: 0;
  overflow: hidden;
}

.halves {
  position: relative;
  display: grid;
  grid-template-rows: 1fr 1fr;
  font-size: clamp(1.3rem, 5.8vw, 1.65rem);
  font-weight: 800;
}

.half {
  display: grid;
  place-items: center;
  padding: 2.4rem 1.5rem;
  text-align: center;
  text-wrap: balance;
}

.half:last-child {
  background: var(--mousse);
}

.or {
  position: absolute;
  top: 50%;
  left: 50%;
  translate: -50% -50%;
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: var(--encre);
  color: var(--mousse);
  font-size: 1.0625rem;
  font-weight: 700;
}

/* Comme sur une carte à jouer, le coin donne le numéro */
.corner {
  position: absolute;
  z-index: 1;
  top: 0.9rem;
  left: 1.25rem;
  font-size: 1.75rem;
  font-weight: 800;
  line-height: 1;
}

.corner small {
  font-size: 1rem;
  font-weight: 600;
}

.corner-end {
  inset: auto 1.25rem 0.9rem auto;
  rotate: 180deg;
}

.instruction {
  margin: 1.1rem 0 0.75rem;
}

.deal-leave-active {
  transition: transform 0.16s ease-in;
}

.deal-enter-active {
  transition: transform 0.2s ease-out;
}

.deal-leave-to {
  transform: translateX(-120%) rotate(-10deg);
}

.deal-enter-from {
  transform: translateX(120%) rotate(6deg);
}
</style>
