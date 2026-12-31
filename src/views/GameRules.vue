<template>
  <AppScreen v-if="game" back-label="Jeux" @back="router.push('/game-modes')">
    <h1 class="heading" :style="{ color: game.color }">{{ game.name }}</h1>

    <ol class="rules">
      <li v-for="rule in game.rules" :key="rule">{{ rule }}</li>
    </ol>

    <template v-if="game.roundUnit">
      <fieldset class="setting">
        <legend>Ambiance</legend>
        <button
          class="choice"
          :aria-pressed="difficulty === 'soft'"
          @click="gameStore.setDifficulty('soft')"
        >
          😊 Soft
        </button>
        <button
          class="choice"
          :aria-pressed="difficulty === 'hot'"
          @click="gameStore.setDifficulty('hot')"
        >
          😈 Hot
        </button>
      </fieldset>

      <fieldset class="setting">
        <legend>Nombre de {{ game.roundUnit }}</legend>
        <button
          v-for="option in ROUND_OPTIONS"
          :key="option"
          class="choice"
          :aria-pressed="rounds === option"
          @click="gameStore.setRounds(option)"
        >
          {{ option }}
        </button>
      </fieldset>
    </template>

    <template #footer>
      <button v-if="missingPlayers" class="btn btn-primary" @click="router.push('/')">
        Il faut être au moins {{ game.minPlayers }} : ajouter un joueur
      </button>
      <button v-else class="btn btn-primary" @click="startGame(game.path)">Lancer la partie</button>
    </template>
  </AppScreen>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { findGame } from '@/games'
import { useGameStore } from '@/stores/useGameStore'
import { clearGameSessions } from '@/utils/storage'
import AppScreen from '@/components/AppScreen.vue'

const ROUND_OPTIONS = [5, 10, 20]

const router = useRouter()
const gameStore = useGameStore()
const { difficulty, rounds, players } = storeToRefs(gameStore)

const game = findGame(useRoute().query.gameName)
if (!game) router.replace('/game-modes')
const missingPlayers = computed(() => players.value.length < (game?.minPlayers ?? 1))

const startGame = (path: string) => {
  clearGameSessions()
  router.push(path)
}
</script>

<style scoped>
.heading {
  margin-bottom: 1.25rem;
  font-family: var(--titre);
  font-size: 2.3rem;
  font-weight: 400;
  line-height: 1.35;
}

.rules {
  display: grid;
  gap: 0.75rem;
  margin-bottom: 1.75rem;
  padding-left: 1.5rem;
  font-size: 1.125rem;
}

.rules li {
  padding-left: 0.4rem;
}

.rules li::marker {
  font-weight: 800;
}

.setting {
  display: flex;
  gap: 0.6rem;
  margin-bottom: 1.25rem;
  padding: 0;
  border: none;
}

.setting legend {
  margin-bottom: 0.6rem;
  font-weight: 700;
}

.setting .choice {
  flex: 1;
}
</style>
