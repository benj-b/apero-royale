<template>
  <div class="players">
    <button
      v-for="player in players"
      :key="player"
      class="choice"
      :aria-pressed="selected.includes(player)"
      @click="toggle(player)"
    >
      {{ player }}
    </button>
    <button
      v-if="withAll && players.length > 2"
      class="choice all"
      :aria-pressed="isAll"
      @click="selected = isAll ? [] : [...players]"
    >
      Tout le monde
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

/** Prénoms à toucher pour désigner un ou plusieurs joueurs. */
const props = defineProps<{ players: string[]; single?: boolean; withAll?: boolean }>()
const selected = defineModel<string[]>({ required: true })

const isAll = computed(() => props.players.every((player) => selected.value.includes(player)))

const toggle = (player: string) => {
  if (selected.value.includes(player)) {
    selected.value = selected.value.filter((name) => name !== player)
  } else {
    selected.value = props.single ? [player] : [...selected.value, player]
  }
}
</script>

<style scoped>
.players {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.all:not([aria-pressed='true']) {
  background: none;
  box-shadow: inset 0 0 0 2px var(--voile);
}
</style>
