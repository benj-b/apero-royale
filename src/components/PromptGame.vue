<template>
  <AppScreen :title="game.name" back-label="Quitter" @back="quitGame(session.drinks)">
    <Transition name="deal" mode="out-in">
      <div :key="session.round" class="card" :style="{ background: game.color }">
        <p class="corner" :aria-label="`Phrase ${session.round} sur ${session.deck.length}`">
          {{ session.round }}<small>/{{ session.deck.length }}</small>
        </p>
        <h1 class="prompt">{{ prompt }}</h1>
        <p class="corner corner-end" aria-hidden="true">
          {{ session.round }}<small>/{{ session.deck.length }}</small>
        </p>
      </div>
    </Transition>

    <p class="instruction">{{ instruction }} {{ sips }} gorgées. Qui boit ?</p>
    <div class="players">
      <button
        v-for="player in players"
        :key="player"
        class="choice"
        :aria-pressed="selected.includes(player)"
        @click="togglePlayer(player)"
      >
        {{ player }}
      </button>
    </div>

    <template #footer>
      <button class="btn btn-primary" @click="next">{{ nextLabel }}</button>
    </template>
  </AppScreen>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Game } from '@/games'
import { useGameStore } from '@/stores/useGameStore'
import { useGameUtils } from '@/utils/gameUtils'
import { shuffle } from '@/utils/shuffle'
import { gameSession } from '@/utils/storage'
import AppScreen from '@/components/AppScreen.vue'

/** Jeu où une phrase s'affiche et où l'on touche les joueurs qui boivent. */
const props = defineProps<{
  game: Game
  instruction: string
  sips: number
  soft: string[]
  hot: string[]
}>()

const { players, rounds, difficulty } = useGameStore()
const { quitGame, finishGame } = useGameUtils(props.game.id)

// Sauvegardé pour reprendre la partie après un rafraîchissement
const session = gameSession(props.game.id, {
  round: 1,
  deck: shuffle(difficulty === 'soft' ? props.soft : props.hot).slice(0, rounds),
  drinks: Object.fromEntries(players.map((player) => [player, 0])),
})
const selected = ref<string[]>([])

const prompt = computed(() => session.value.deck[session.value.round - 1])
const isLast = computed(() => session.value.round >= session.value.deck.length)
const nextLabel = computed(() => {
  if (isLast.value) return 'Voir le récap'
  return selected.value.length > 0 ? 'Santé ! Carte suivante' : 'Personne, carte suivante'
})

const togglePlayer = (player: string) => {
  selected.value = selected.value.includes(player)
    ? selected.value.filter((name) => name !== player)
    : [...selected.value, player]
}

const next = () => {
  selected.value.forEach((player) => (session.value.drinks[player] += props.sips))
  selected.value = []
  window.scrollTo({ top: 0 }) // Avec beaucoup de joueurs, on a pu défiler sous la carte

  if (isLast.value) finishGame(session.value.drinks)
  else session.value.round++
}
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

/* Comme sur une carte à jouer, le coin donne le numéro */
.corner {
  position: absolute;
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

.players {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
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
