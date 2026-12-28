<template>
  <AppScreen :title="game?.name">
    <h1 class="heading">{{ heading }}</h1>

    <ol v-if="ranking.length > 0" class="ranking">
      <li v-for="player in ranking" :key="player.name" :class="{ first: player.isFirst }">
        <span class="name">
          <span v-if="player.isFirst" aria-hidden="true">👑</span> {{ player.name }}
        </span>
        <span class="drinks">
          <strong>{{ player.drinks }}</strong> {{ player.drinks > 1 ? 'gorgées' : 'gorgée' }}
        </span>
      </li>
    </ol>
    <p v-if="total > 0" class="water">Un verre d’eau pour tout le monde avant la revanche ?</p>

    <template #footer>
      <button v-if="game" class="btn btn-primary" @click="replay(game.path)">Rejouer</button>
      <button class="btn btn-secondary" @click="router.push('/game-modes')">Changer de jeu</button>
    </template>
  </AppScreen>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { findGame } from '@/games'
import { clearGameSessions } from '@/utils/storage'
import AppScreen from '@/components/AppScreen.vue'

defineOptions({ name: 'RecapView' })

const router = useRouter()
const { query } = useRoute()
const game = findGame(query.game)

// Le paramètre vient de l'URL : il peut être absent ou abîmé
const parseDrinks = (): [string, number][] => {
  try {
    const entries = Object.entries(JSON.parse(String(query.playerDrinks)) ?? {})
    return entries.filter((entry): entry is [string, number] => typeof entry[1] === 'number')
  } catch {
    return []
  }
}

const scores = parseDrinks()
const max = Math.max(0, ...scores.map(([, drinks]) => drinks))
const total = scores.reduce((sum, [, drinks]) => sum + drinks, 0)
const ranking = scores
  .map(([name, drinks]) => ({ name, drinks, isFirst: drinks > 0 && drinks === max }))
  .sort((a, b) => b.drinks - a.drinks)

const getHeading = () => {
  const winners = ranking.filter((player) => player.isFirst)
  if (ranking.length === 0) return 'Aucune partie à afficher'
  if (winners.length === 0) return 'Personne n’a bu !'
  if (winners.length === 1) return `${winners[0].name} remporte la couronne`
  return 'Couronne partagée'
}
const heading = getHeading()

const replay = (path: string) => {
  clearGameSessions()
  router.replace(path)
}
</script>

<style scoped>
.heading {
  margin: 0.5rem 0 1.5rem;
  font-size: 2.1rem;
  font-weight: 800;
}

.ranking {
  display: grid;
  gap: 0.6rem;
  padding: 0;
  list-style: none;
}

.ranking li {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.8rem 1.1rem;
  border-radius: 1.1rem;
  background: var(--voile);
}

.ranking .first {
  background: var(--citron);
  color: var(--encre);
}

.name {
  font-size: 1.2rem;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.drinks {
  white-space: nowrap;
}

.drinks strong {
  font-size: 1.5rem;
  font-weight: 800;
}

.water {
  margin-top: 1.25rem;
}
</style>
