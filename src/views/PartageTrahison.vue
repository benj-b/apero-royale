<template>
  <AppScreen title="Partage ou trahison" back-label="Quitter" @back="quitGame(session.drinks)">
    <!-- 1. Négociation -->
    <div v-if="session.phase === 'negociation'" class="center">
      <h1 class="heading">{{ session.pair[0] }} contre {{ session.pair[1] }}</h1>
      <p class="stake">
        <strong>{{ session.stake }}</strong> gorgées en jeu
      </p>
      <ul class="outcomes">
        <li>Vous partagez tous les deux : {{ session.stake / 2 }} chacun.</li>
        <li>Un seul trahit : l’autre boit tout.</li>
        <li>Vous trahissez tous les deux : {{ session.stake }} chacun.</li>
      </ul>
      <p v-if="record" class="record">{{ record }}</p>
      <p>Promettez, menacez, mentez. Puis chacun choisit en secret.</p>
    </div>

    <!-- 2. Passage du téléphone, puis choix secret -->
    <div v-else-if="session.phase === 'choix'" class="center">
      <template v-if="!isHolding">
        <h1 class="heading">Passez le téléphone à {{ chooser }}</h1>
        <p>Les autres ne regardent pas l’écran.</p>
      </template>
      <template v-else>
        <h1 class="heading">{{ chooser }}, tu fais quoi ?</h1>
        <div class="options">
          <button class="option share" @click="choose('partage')">
            <span aria-hidden="true">🤝</span> Je partage
          </button>
          <button class="option betray" @click="choose('trahison')">
            <span aria-hidden="true">🔪</span> Je trahis
          </button>
        </div>
      </template>
    </div>

    <!-- 3. Suspense, puis 4. verdict -->
    <div v-else class="center">
      <h1 class="heading">{{ verdict }}</h1>
      <div class="hands">
        <div
          v-for="(name, i) in session.pair"
          :key="i"
          class="hand"
          :class="session.phase === 'verdict' && session.choices[i]"
        >
          <span class="hand-name">{{ name }}</span>
          <template v-if="session.phase === 'verdict'">
            <span class="hand-icon" aria-hidden="true">
              {{ session.choices[i] === 'partage' ? '🤝' : '🔪' }}
            </span>
            <span>{{ session.choices[i] === 'partage' ? 'a partagé' : 'a trahi' }}</span>
            <strong>{{ sips[i] > 0 ? `Boit ${sipsLabel(sips[i])}` : 'Ne boit pas' }}</strong>
          </template>
          <span v-else class="hand-icon">?</span>
        </div>
      </div>
    </div>

    <template #footer>
      <button v-if="footerLabel" class="btn btn-primary" @click="advance">{{ footerLabel }}</button>
    </template>
  </AppScreen>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGameStore } from '@/stores/useGameStore'
import { useGameUtils } from '@/utils/gameUtils'
import { nextPair } from '@/utils/pairs'
import { gameSession } from '@/utils/storage'
import { sipsLabel } from '@/utils/text'
import AppScreen from '@/components/AppScreen.vue'

type Choice = 'partage' | 'trahison'

const STAKES = [4, 4, 6] // Toujours pair, pour pouvoir partager

const { players } = useGameStore()
const { quitGame } = useGameUtils('partage-trahison')

const newRound = (queue: string[]) => ({
  ...nextPair(players, queue),
  phase: 'negociation' as 'negociation' | 'choix' | 'suspense' | 'verdict',
  stake: STAKES[Math.floor(Math.random() * STAKES.length)],
  choices: [] as Choice[],
})

// Sauvegardé pour reprendre la partie après un rafraîchissement
const session = gameSession('partage-trahison', {
  ...newRound([]),
  betrayals: {} as Record<string, number>, // Le casier de chacun, rappelé à la négociation
  drinks: Object.fromEntries(players.map((player) => [player, 0])) as Record<string, number>,
})

const isHolding = ref(false) // Le bon joueur a le téléphone en main

const chooser = computed(() => session.value.pair[session.value.choices.length])

const sips = computed(() => {
  const { choices, stake } = session.value
  const betrayed = choices.map((choice) => choice === 'trahison')
  if (betrayed[0] && betrayed[1]) return [stake, stake]
  if (!betrayed[0] && !betrayed[1]) return [stake / 2, stake / 2]
  return betrayed.map((hasBetrayed) => (hasBetrayed ? 0 : stake))
})

const record = computed(() =>
  session.value.pair
    .filter((name) => session.value.betrayals[name])
    .map((name) => {
      const count = session.value.betrayals[name]
      return `${name} a déjà trahi ${count === 1 ? 'une fois' : `${count} fois`}.`
    })
    .join(' '),
)

const verdict = computed(() => {
  if (session.value.phase === 'suspense') return 'Les choix sont faits'
  const count = session.value.choices.filter((choice) => choice === 'trahison').length
  return ['L’amitié existe encore', 'Trahison !', 'Bien fait pour vous deux'][count]
})

const footerLabel = computed(() => {
  switch (session.value.phase) {
    case 'negociation':
      return 'On a fini de négocier'
    case 'choix':
      return isHolding.value ? '' : `C’est moi, ${chooser.value}`
    case 'suspense':
      return 'Révéler les choix'
    default:
      return 'Santé ! Duo suivant'
  }
})

// Le téléphone repasse toujours par un écran neutre : le choix du premier reste secret
const choose = (choice: Choice) => {
  isHolding.value = false
  session.value.choices.push(choice)
  if (session.value.choices.length === 2) session.value.phase = 'suspense'
}

const reveal = () => {
  const { pair, choices, betrayals, drinks } = session.value
  session.value.phase = 'verdict'
  pair.forEach((name, i) => {
    drinks[name] += sips.value[i]
    if (choices[i] === 'trahison') betrayals[name] = (betrayals[name] ?? 0) + 1
  })
  navigator.vibrate?.(120)
}

const advance = () => {
  switch (session.value.phase) {
    case 'negociation':
      session.value.phase = 'choix'
      break
    case 'choix':
      isHolding.value = true
      break
    case 'suspense':
      reveal()
      break
    default:
      Object.assign(session.value, newRound(session.value.queue))
  }
}
</script>

<style scoped>
.center {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1rem;
}

.heading {
  font-size: 2rem;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.stake {
  align-self: flex-start;
  padding: 0.4rem 1.1rem;
  border-radius: 1rem;
  background: #ff9482;
  color: var(--encre);
  font-size: 1.2rem;
  font-weight: 700;
}

.stake strong {
  font-size: 1.9rem;
  font-weight: 800;
}

.outcomes {
  display: grid;
  gap: 0.4rem;
  padding-left: 1.2rem;
}

.record {
  font-weight: 700;
  color: var(--citron);
}

.options {
  flex: 1;
  display: grid;
  gap: 0.75rem;
  max-height: 26rem;
}

.option {
  min-height: 8rem;
  border-radius: 1.75rem;
  color: var(--encre);
  font-size: 1.7rem;
  font-weight: 800;
}

.option:active {
  transform: scale(0.98);
}

.share {
  background: #7fe7c4;
}

.betray {
  background: #ff9482;
}

.hands {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.hand {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 0.4rem;
  min-height: 15rem;
  padding: 1rem 0.75rem;
  border-radius: 1.5rem;
  background: var(--voile);
  text-align: center;
}

.hand.partage {
  background: #7fe7c4;
  color: var(--encre);
}

.hand.trahison {
  background: #ff9482;
  color: var(--encre);
}

.hand-name {
  font-size: 1.2rem;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.hand-icon {
  font-size: 3.5rem;
  font-weight: 800;
  line-height: 1.2;
}

.hand strong {
  font-size: 1.15rem;
}
</style>
