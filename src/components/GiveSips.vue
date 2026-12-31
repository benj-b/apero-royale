<template>
  <div>
    <p class="left" role="status">
      <span v-if="left > 0">
        Encore <strong>{{ left }}</strong> à donner : touchez les prénoms.
      </span>
      <span v-else>Tout est distribué.</span>
      <button v-if="left < total" class="reset" @click="given = {}">Recommencer</button>
    </p>
    <div class="players">
      <button
        v-for="player in players"
        :key="player"
        class="choice"
        :aria-pressed="!!given[player]"
        :disabled="left === 0"
        @click="given = { ...given, [player]: (given[player] ?? 0) + 1 }"
      >
        {{ player }} <strong v-if="given[player]">+{{ given[player] }}</strong>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

/** Distribution de gorgées : chaque appui sur un prénom en donne une. */
const props = defineProps<{ players: string[]; total: number }>()
const given = defineModel<Record<string, number>>({ required: true })

const left = computed(
  () => props.total - Object.values(given.value).reduce((sum, count) => sum + count, 0),
)
</script>

<style scoped>
.left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 0.4rem;
  min-height: 2.75rem;
}

.reset {
  min-height: 2.75rem;
  margin-left: auto;
  background: none;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

.players {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.choice:disabled {
  cursor: default;
}
</style>
