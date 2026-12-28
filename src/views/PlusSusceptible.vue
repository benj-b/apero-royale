<template>
  <PromptGame
    :game="game"
    instruction="3, 2, 1, pointez ! Le plus désigné boit"
    :sips="3"
    :soft="soft"
    :hot="hot"
  />
</template>

<script setup lang="ts">
import { findGame } from '@/games'
import PromptGame from '@/components/PromptGame.vue'
import soft from '@/assets/plussusceptible_soft.json'
import hot from '@/assets/plussusceptible_hot.json'

const game = findGame('plus-susceptible')!
</script>
