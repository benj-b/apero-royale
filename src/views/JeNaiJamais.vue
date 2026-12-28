<template>
  <PromptGame
    :game="game"
    instruction="Ceux qui l’ont déjà fait boivent"
    :sips="2"
    :soft="soft"
    :hot="hot"
  />
</template>

<script setup lang="ts">
import { findGame } from '@/games'
import PromptGame from '@/components/PromptGame.vue'
import soft from '@/assets/jenaijamais_soft.json'
import hot from '@/assets/jenaijamais_hot.json'

const game = findGame('je-nai-jamais')!
</script>
