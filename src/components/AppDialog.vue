<template>
  <dialog ref="dialog" class="dialog" @cancel.prevent="emit('close')">
    <slot />
  </dialog>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const dialog = ref<HTMLDialogElement>()

const sync = () => {
  if (props.open && !dialog.value?.open) dialog.value?.showModal()
  if (!props.open) dialog.value?.close()
}

onMounted(sync)
watch(() => props.open, sync, { flush: 'post' })
</script>

<style scoped>
.dialog {
  margin: auto;
  width: min(22rem, calc(100vw - 2.5rem));
  max-height: 80dvh;
  padding: 1.75rem 1.5rem 1.5rem;
  border: none;
  border-radius: 1.5rem;
  background: var(--mousse);
  color: var(--encre);
  text-align: center;
}

.dialog::backdrop {
  background: rgba(42, 10, 66, 0.75);
}

.dialog[open] {
  animation: pop 0.2s ease-out;
}

@keyframes pop {
  from {
    transform: scale(0.9);
    opacity: 0;
  }
}
</style>
