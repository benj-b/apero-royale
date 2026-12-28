<template>
  <AppScreen>
    <div class="hero">
      <svg class="cup" viewBox="150 80 212 350" aria-hidden="true">
        <path class="crown" d="M176 196 160 108l52 40 44-60 44 60 52-40-16 88Z" />
        <path class="glass" d="M168 238h176l-24 174q-2 12-14 12H206q-12 0-14-12Z" />
        <path class="drink" d="M179 318h154l-10 72H189Z" />
        <rect class="glass" x="154" y="218" width="204" height="32" rx="16" />
      </svg>
      <h1 class="logo">Apéro Royale</h1>
    </div>

    <form class="add" @submit.prevent="addPlayer">
      <label for="player">Qui joue ce soir ?</label>
      <div class="add-row">
        <input
          id="player"
          v-model="newPlayer"
          type="text"
          placeholder="Prénom"
          maxlength="16"
          autocomplete="off"
          autocapitalize="words"
          enterkeyhint="done"
        />
        <button class="add-button">Ajouter</button>
      </div>
      <p class="error" role="alert">{{ error }}</p>
    </form>

    <TransitionGroup name="player" tag="ul" class="players">
      <li v-for="player in gameStore.players" :key="player">
        {{ player }}
        <button :aria-label="`Retirer ${player}`" @click="gameStore.removePlayer(player)">
          <svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2 2 8 8M10 2l-8 8" /></svg>
        </button>
      </li>
    </TransitionGroup>

    <template #footer>
      <button
        class="btn btn-primary"
        :disabled="gameStore.players.length === 0"
        @click="router.push('/game-modes')"
      >
        {{ gameStore.players.length === 0 ? 'Ajoute un joueur' : 'Choisir un jeu' }}
      </button>
    </template>
  </AppScreen>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/useGameStore'
import AppScreen from '@/components/AppScreen.vue'

const router = useRouter()
const gameStore = useGameStore()
const newPlayer = ref('')
const error = ref('')

const addPlayer = () => {
  const name = newPlayer.value.trim()
  if (!name) return

  if (gameStore.addPlayer(name)) {
    newPlayer.value = ''
    error.value = ''
  } else {
    error.value = `${name} est déjà dans la partie. Ajoute une initiale ?`
  }
}
</script>

<style scoped>
.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 1.5rem 0 1.75rem;
}

.cup {
  height: 7.5rem;
}

.crown {
  fill: var(--citron);
  stroke: var(--citron);
  stroke-width: 12;
  stroke-linejoin: round;
}

.glass {
  fill: var(--mousse);
}

.drink {
  fill: #ffa552;
}

.logo {
  font-family: var(--titre);
  font-size: clamp(2.6rem, 13vw, 3.4rem);
  font-weight: 400;
  color: var(--citron);
}

.add label {
  display: block;
  margin-bottom: 0.6rem;
  font-size: 1.25rem;
  font-weight: 700;
}

.add-row {
  display: flex;
  gap: 0.6rem;
}

.add input {
  flex: 1;
  min-width: 0;
  min-height: 3.25rem;
  padding: 0 1.1rem;
  border: none;
  border-radius: 1.1rem;
  background: var(--mousse);
  color: var(--encre);
}

.add input::placeholder {
  color: #7b6690;
}

.add-button {
  padding: 0 1.1rem;
  border-radius: 1.1rem;
  background: var(--voile);
  font-weight: 700;
}

.error {
  min-height: 1.5rem;
  margin: 0.4rem 0;
  color: var(--citron);
}

.players {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  padding: 0;
  list-style: none;
}

.players li {
  display: flex;
  align-items: center;
  padding-left: 1.1rem;
  border-radius: 1rem;
  background: var(--mousse);
  color: var(--encre);
  font-weight: 700;
}

.players button {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  background: none;
}

.players svg {
  width: 0.75rem;
  stroke: currentColor;
  stroke-width: 2.5;
  stroke-linecap: round;
}

.player-enter-active {
  transition: transform 0.2s ease-out;
}

.player-enter-from {
  transform: scale(0.6);
}
</style>
