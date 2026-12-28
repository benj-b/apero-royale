<template>
  <AppScreen title="Tu préfères ?" back-label="Quitter" @back="quitGame(session.drinks)">
    <h1 class="heading">{{ currentPlayer }}, tu préfères…</h1>

    <Transition name="deal" mode="out-in">
      <div :key="turnKey" class="card">
        <button class="option option-a" @click="nextTurn">
          <span class="corner" :aria-label="`Tour ${session.round} sur ${rounds}`">
            {{ session.round }}<small>/{{ rounds }}</small>
          </span>
          {{ capitalize(question.choix1) }}
        </button>
        <span class="or">ou</span>
        <button class="option option-b" @click="nextTurn">
          {{ capitalize(question.choix2) }}
          <span class="corner corner-end" aria-hidden="true">
            {{ session.round }}<small>/{{ rounds }}</small>
          </span>
        </button>
      </div>
    </Transition>

    <template #footer>
      <button class="btn btn-secondary" @click="drink">
        Je refuse, je bois {{ question.drinks }} gorgées
      </button>
    </template>
  </AppScreen>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import soft from '@/assets/tupreferes_soft.json'
import hot from '@/assets/tupreferes_hot.json'
import { useGameStore } from '@/stores/useGameStore'
import { useGameUtils } from '@/utils/gameUtils'
import { gameSession } from '@/utils/storage'
import AppScreen from '@/components/AppScreen.vue'

const { players, rounds, difficulty } = useGameStore()
const { quitGame, finishGame } = useGameUtils('tu-preferes')

const questions = difficulty === 'soft' ? soft : hot

// Sauvegardé pour reprendre la partie après un rafraîchissement
const session = gameSession('tu-preferes', {
  round: 1,
  playerIndex: 0,
  questionIndex: -1, // -1 : aucune question tirée
  usedIndices: [] as number[],
  drinks: Object.fromEntries(players.map((player) => [player, 0])),
})

const currentPlayer = computed(() => players[session.value.playerIndex])
const question = computed(() => questions[session.value.questionIndex])
const turnKey = computed(() => `${session.value.round}-${session.value.playerIndex}`)

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

const loadQuestion = () => {
  if (session.value.usedIndices.length >= questions.length) {
    session.value.usedIndices = [] // Réinitialiser si toutes les questions ont été posées
  }

  let randomIndex
  do {
    randomIndex = Math.floor(Math.random() * questions.length)
  } while (session.value.usedIndices.includes(randomIndex))

  session.value.usedIndices.push(randomIndex)
  session.value.questionIndex = randomIndex
}

const nextTurn = () => {
  const isLastPlayer = session.value.playerIndex >= players.length - 1

  if (isLastPlayer && session.value.round >= rounds) {
    finishGame(session.value.drinks)
    return
  }

  if (isLastPlayer) {
    session.value.playerIndex = 0
    session.value.round++
  } else {
    session.value.playerIndex++
  }
  loadQuestion()
}

const drink = () => {
  session.value.drinks[currentPlayer.value] += question.value.drinks
  nextTurn()
}

// Question absente : nouvelle partie, ou liste raccourcie par une mise à jour de l'appli
if (!question.value) loadQuestion()
</script>

<style scoped>
.heading {
  margin-bottom: 1rem;
  font-size: 1.75rem;
  font-weight: 800;
}

/* Une seule carte coupée en deux moitiés à toucher */
.card {
  position: relative;
  flex: 1;
  display: grid;
  grid-template-rows: 1fr 1fr;
  min-height: 17rem;
  max-height: 34rem;
  border-radius: 1.75rem;
  overflow: hidden;
}

.option {
  position: relative;
  padding: 2.75rem 1.5rem;
  color: var(--encre);
  font-size: clamp(1.35rem, 6vw, 1.7rem);
  font-weight: 800;
  line-height: 1.2;
  text-wrap: balance;
}

.option-a {
  background: var(--citron);
}

.option-b {
  background: var(--mousse);
}

.option:active {
  filter: brightness(0.9);
}

.option:focus-visible {
  outline-color: var(--encre);
  outline-offset: -6px;
  border-radius: 1.75rem;
}

.or {
  position: absolute;
  z-index: 1;
  top: 50%;
  left: 50%;
  translate: -50% -50%;
  display: grid;
  place-items: center;
  width: 3.25rem;
  height: 3.25rem;
  border-radius: 50%;
  background: var(--encre);
  font-weight: 700;
  pointer-events: none;
}

.corner {
  position: absolute;
  top: 0.9rem;
  left: 1.25rem;
  font-size: 1.5rem;
  line-height: 1;
}

.corner small {
  font-size: 0.95rem;
  font-weight: 600;
}

.corner-end {
  inset: auto 1.25rem 0.9rem auto;
  rotate: 180deg;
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
