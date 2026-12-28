<template>
  <AppScreen back-label="Joueurs" @back="router.push('/')">
    <h1 class="heading">On joue à quoi ?</h1>
    <ul class="deck">
      <li v-for="game in games" :key="game.id">
        <button class="game" :style="{ background: game.color }" @click="open(game.id)">
          <span class="text">
            <span class="name">{{ game.name }}</span>
            <span class="tagline">{{ game.tagline }}</span>
          </span>
          <span class="emoji" aria-hidden="true">{{ game.emoji }}</span>
        </button>
      </li>
    </ul>
  </AppScreen>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { games } from '@/games'
import AppScreen from '@/components/AppScreen.vue'

const router = useRouter()

const open = (id: string) => router.push({ path: '/game-rules', query: { gameName: id } })
</script>

<style scoped>
.heading {
  margin-bottom: 1.25rem;
  font-size: 1.9rem;
  font-weight: 800;
}

.deck {
  padding: 0;
  list-style: none;
}

/* Cartes empilées : chacune recouvre le bas de la précédente */
.deck li + li {
  margin-top: -1.25rem;
}

.game {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  min-height: 7.75rem;
  padding: 1.1rem 1.25rem 2.25rem;
  border-radius: 1.5rem;
  box-shadow: 0 -6px 18px rgba(42, 10, 66, 0.28);
  color: var(--encre);
  text-align: left;
  transition: transform 0.15s ease-out;
}

.deck li:last-child .game {
  padding-bottom: 1.1rem;
  min-height: 6.5rem;
}

.game:active,
.game:focus-visible {
  transform: translateY(-0.6rem);
}

.name {
  display: block;
  font-size: 1.35rem;
  font-weight: 800;
  line-height: 1.2;
}

.tagline {
  display: block;
  margin-top: 0.2rem;
  font-size: 1rem;
}

.emoji {
  font-size: 2.4rem;
  line-height: 1;
}
</style>
