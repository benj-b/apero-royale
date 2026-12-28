<template>
  <div class="card" :class="{ red: suit === '♥' || suit === '♦' }">
    <span class="value">{{ valueLabel }}</span>
    <span class="suit">{{ suit }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

defineOptions({ name: 'CardComponent' })

const props = defineProps<{ value: number; suit: string }>()

const LABELS: Record<number, string> = { 1: 'A', 11: 'V', 12: 'D', 13: 'R' }
const valueLabel = computed(() => LABELS[props.value] ?? String(props.value))
</script>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 4.5rem;
  height: 6.5rem;
  border-radius: 0.75rem;
  background: var(--mousse);
  color: var(--encre);
  box-shadow: 0 2px 10px rgba(42, 10, 66, 0.35);
  line-height: 1;
}

.red {
  color: var(--rouge);
}

.value {
  font-size: 2rem;
  font-weight: 800;
}

.suit {
  font-family: 'Segoe UI Symbol', 'Noto Sans Symbols 2', sans-serif;
  font-size: 1.75rem;
  font-variant-emoji: text;
}
</style>
