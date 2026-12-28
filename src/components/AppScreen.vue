<template>
  <div class="screen">
    <header v-if="backLabel || title" class="bar">
      <button v-if="backLabel" class="back" @click="emit('back')">
        <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8" /></svg>
        {{ backLabel }}
      </button>
      <p v-if="title" class="bar-title">{{ title }}</p>
    </header>
    <main class="content"><slot /></main>
    <footer v-if="$slots.footer" class="actions"><slot name="footer" /></footer>
  </div>
</template>

<script setup lang="ts">
/** Ossature commune : retour en haut, contenu au milieu, actions en bas sous le pouce. */
defineProps<{ title?: string; backLabel?: string }>()
const emit = defineEmits<{ back: [] }>()
</script>

<style scoped>
.screen {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  max-width: 30rem;
  margin: 0 auto;
  padding: env(safe-area-inset-top) 1.25rem 0;
  overflow-x: clip;
}

.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 3.5rem;
}

.back {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding-right: 1rem;
  background: none;
  font-weight: 600;
}

.back svg {
  height: 1rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.bar-title {
  font-family: var(--titre);
  font-size: 1.2rem;
  text-align: right;
}

.content {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0.5rem 0 1rem;
}

.actions {
  position: sticky;
  bottom: 0;
  display: grid;
  gap: 0.6rem;
  margin: 0 -1.25rem;
  padding: 1.25rem 1.25rem calc(1.25rem + env(safe-area-inset-bottom));
  /* Le contenu qui défile s'efface sous les boutons */
  background: linear-gradient(transparent, var(--framboise) 1.25rem);
}
</style>
