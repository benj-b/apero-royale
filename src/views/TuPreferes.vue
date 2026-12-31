<template>
  <PromptGame
    :game="game"
    instruction="3, 2, 1, votez ! Pouce en haut ou pouce en bas. La minorité boit"
    :soft="soft"
    :hot="hot"
  />
</template>

<script setup lang="ts">
import { findGame } from '@/games'
import PromptGame from '@/components/PromptGame.vue'
import soft from '@/assets/tupreferes_soft.json'
import hot from '@/assets/tupreferes_hot.json'

const game = findGame('tu-preferes')!
</script>
