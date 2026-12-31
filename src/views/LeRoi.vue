<template>
  <AppScreen title="Le Roi" back-label="Quitter" @back="quitGame(session.drinks)">
    <div class="top">
      <h1 class="heading">{{ session.card ? rule.title : `Au tour de ${currentPlayer}` }}</h1>
      <p class="kings" role="img" :aria-label="`${kings} rois sortis sur 4`">
        <span v-for="n in 4" :key="n" :class="{ out: n <= kings }" aria-hidden="true">👑</span>
      </p>
    </div>

    <div class="table" :class="{ drawn: session.card }">
      <Card
        v-if="session.card"
        :key="session.deck.length"
        class="drawn-card"
        :value="session.card.value"
        :suit="session.card.suit"
      />
      <button v-else class="back-card" aria-label="Tirer une carte" @click="drawCard">
        <span aria-hidden="true">👑</span>
      </button>
      <p v-if="session.card" class="rule-text">{{ rule.text }}</p>
    </div>

    <template v-if="session.card">
      <template v-if="needsPlayers">
        <p class="question">{{ question }}</p>
        <PlayerPicker
          v-model="selected"
          :players="pickable"
          :single="rule.kind === 'partenaire'"
          :with-all="rule.kind === 'gorgees'"
        />
      </template>
      <label v-if="rule.kind === 'regle'" class="new-rule">
        Ta règle, pour que l’appli la rappelle
        <input
          v-model.trim="newRule"
          maxlength="60"
          placeholder="Interdit de dire « non »"
          enterkeyhint="done"
          @keydown.enter="($event.target as HTMLInputElement).blur()"
        />
      </label>
    </template>

    <section v-if="reminders.length > 0 && !isOver" class="reminders">
      <h2>En ce moment</h2>
      <ul>
        <li v-for="reminder in reminders" :key="reminder">{{ reminder }}</li>
      </ul>
    </section>

    <template #footer>
      <button v-if="!session.card" class="btn btn-primary" @click="drawCard">
        Tirer une carte
      </button>
      <button v-else class="btn btn-primary" :disabled="!canContinue" @click="next">
        {{ nextLabel }}
      </button>
    </template>
  </AppScreen>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGameStore } from '@/stores/useGameStore'
import { useGameUtils } from '@/utils/gameUtils'
import { shuffle } from '@/utils/shuffle'
import { gameSession } from '@/utils/storage'
import AppScreen from '@/components/AppScreen.vue'
import Card from '@/components/Card.vue'
import PlayerPicker from '@/components/PlayerPicker.vue'

type PlayingCard = { value: number; suit: string }
type Rule = {
  title: string
  text: string
  // gorgees : on touche ceux qui boivent ; les autres laissent une trace pour la suite de la partie
  kind: 'gorgees' | 'partenaire' | 'regle' | 'questions' | 'roi'
  sips?: number
  drinkers?: 'moi' | 'tous' // Déjà touchés quand la carte sort
}

const KING = 13
const RULES: Record<number, Rule> = {
  1: {
    title: 'Cascade !',
    text: 'Tout le monde boit en même temps. Personne ne s’arrête avant son voisin de droite.',
    kind: 'gorgees',
    sips: 2,
    drinkers: 'tous',
  },
  2: {
    title: 'Pour toi !',
    text: 'Choisis quelqu’un : il boit 2 gorgées.',
    kind: 'gorgees',
    sips: 2,
  },
  3: {
    title: 'Pour moi !',
    text: 'Bois 3 gorgées.',
    kind: 'gorgees',
    sips: 3,
    drinkers: 'moi',
  },
  4: {
    title: 'Par terre !',
    text: 'Touchez tous le sol. Le dernier boit 2 gorgées.',
    kind: 'gorgees',
    sips: 2,
  },
  5: {
    title: 'Je n’ai jamais',
    text: 'Dis une chose que tu n’as jamais faite. Ceux qui l’ont faite boivent 2 gorgées.',
    kind: 'gorgees',
    sips: 2,
  },
  6: {
    title: 'Partenaire',
    text: 'Choisis ton partenaire. Jusqu’à la fin, il boit chaque fois que tu bois.',
    kind: 'partenaire',
  },
  7: {
    title: 'Mains en l’air !',
    text: 'Levez tous la main. Le dernier boit 2 gorgées.',
    kind: 'gorgees',
    sips: 2,
  },
  8: {
    title: 'Voisins',
    text: 'Tes deux voisins boivent 2 gorgées.',
    kind: 'gorgees',
    sips: 2,
  },
  9: {
    title: 'Rime',
    text: 'Dis un mot. Chacun son tour, trouvez une rime. Le premier qui sèche boit 2 gorgées.',
    kind: 'gorgees',
    sips: 2,
  },
  10: {
    title: 'Catégorie',
    text: 'Choisis un thème. Chacun son tour, donnez un exemple. Le premier qui sèche boit 2 gorgées.',
    kind: 'gorgees',
    sips: 2,
  },
  11: {
    title: 'Nouvelle règle',
    text: 'Invente une règle valable jusqu’à la fin. Qui l’oublie boit une gorgée.',
    kind: 'regle',
  },
  12: {
    title: 'Maître des questions',
    text: 'Qui répond à une de tes questions boit une gorgée. Jusqu’à la prochaine dame.',
    kind: 'questions',
  },
}

const { players } = useGameStore()
const { quitGame, finishGame } = useGameUtils('le-roi')

// Les 4 rois et 2 cartes de chaque autre valeur : une partie dure 23 cartes en moyenne, pas 42
const newDeck = (): PlayingCard[] => {
  const suits = ['♠', '♥', '♣', '♦']
  return shuffle([
    ...suits.map((suit) => ({ value: KING, suit })),
    ...Array.from({ length: 12 }, (_, i) =>
      shuffle(suits)
        .slice(0, 2)
        .map((suit) => ({ value: i + 1, suit })),
    ).flat(),
  ])
}

// Sauvegardé pour reprendre la partie après un rafraîchissement
const session = gameSession('le-roi', {
  playerIndex: 0,
  deck: newDeck(),
  card: null as PlayingCard | null,
  partners: {} as Record<string, string>,
  rules: [] as string[],
  questionMaster: '',
  drinks: Object.fromEntries(players.map((player) => [player, 0])) as Record<string, number>,
})

const currentPlayer = computed(() => players[session.value.playerIndex])
const kings = computed(() => {
  const left = session.value.deck.filter((card) => card.value === KING).length
  return 4 - left
})
const isOver = computed(() => session.value.card?.value === KING && kings.value === 4)

const rule = computed<Rule>(() => {
  const value = session.value.card?.value ?? 1
  if (value !== KING) return RULES[value]
  if (isOver.value) {
    return {
      title: 'Quatrième roi !',
      text: `${currentPlayer.value} boit le verre du milieu. La partie est finie.`,
      kind: 'gorgees',
      sips: 5,
      drinkers: 'moi',
    }
  }
  return {
    title: ['Premier roi', 'Deuxième roi', 'Troisième roi'][kings.value - 1],
    text:
      kings.value === 3
        ? 'Verse un peu de ton verre dans celui du milieu. Le prochain roi boit tout.'
        : 'Verse un peu de ton verre dans celui du milieu.',
    kind: 'roi',
  }
})

/** Ajoute les partenaires : ils boivent aussi, sans qu'on ait à y penser. */
const withPartners = (names: string[]) => [
  ...new Set(names.flatMap((name) => [name, session.value.partners[name] ?? name])),
]

const initialDrinkers = () => {
  if (!session.value.card) return []
  if (rule.value.drinkers === 'tous') return [...players]
  // Le verre du milieu se boit seul
  if (rule.value.drinkers === 'moi') {
    return isOver.value ? [currentPlayer.value] : withPartners([currentPlayer.value])
  }
  return []
}

const picked = ref<string[]>(initialDrinkers())
const selected = computed({
  get: () => picked.value,
  set: (names) => {
    const added = names.filter((name) => !picked.value.includes(name))
    const isDrinking = rule.value.kind === 'gorgees'
    picked.value = isDrinking ? [...new Set([...names, ...withPartners(added)])] : names
  },
})
const newRule = ref('')

const needsPlayers = computed(() => ['gorgees', 'partenaire'].includes(rule.value.kind))
const pickable = computed(() =>
  rule.value.kind === 'partenaire'
    ? players.filter((player) => player !== currentPlayer.value)
    : players,
)
const question = computed(() =>
  rule.value.kind === 'partenaire' ? 'Qui est ton partenaire ?' : 'Qui boit ?',
)
const canContinue = computed(() => rule.value.kind !== 'partenaire' || picked.value.length === 1)
const nextPlayer = computed(() => players[(session.value.playerIndex + 1) % players.length])
const nextLabel = computed(() =>
  isOver.value ? 'Voir le récap' : `Au tour de ${nextPlayer.value}`,
)

const reminders = computed(() => [
  ...session.value.rules,
  ...(session.value.questionMaster
    ? [`Ne réponds pas aux questions de ${session.value.questionMaster}`]
    : []),
  ...Object.entries(session.value.partners).map(([a, b]) => `Quand ${a} boit, ${b} boit aussi`),
])

const drawCard = () => {
  if (session.value.card) return
  session.value.card = session.value.deck.pop() ?? null
  picked.value = initialDrinkers()
  if (rule.value.kind === 'questions') session.value.questionMaster = currentPlayer.value
  if (session.value.card?.value === KING) navigator.vibrate?.(200)
}

const next = () => {
  if (!canContinue.value) return
  const { drinks, partners, rules } = session.value

  if (rule.value.kind === 'partenaire') partners[currentPlayer.value] = picked.value[0]
  if (rule.value.kind === 'regle' && newRule.value) rules.push(newRule.value)
  if (rule.value.kind === 'gorgees') {
    picked.value.forEach((player) => (drinks[player] += rule.value.sips ?? 0))
  }

  if (isOver.value) {
    finishGame(drinks)
    return
  }
  session.value.card = null
  session.value.playerIndex = (session.value.playerIndex + 1) % players.length
  picked.value = []
  newRule.value = ''
  window.scrollTo({ top: 0 })
}
</script>

<style scoped>
.top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.heading {
  font-size: 1.75rem;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.kings {
  flex: none;
  padding-top: 0.2rem;
  font-size: 1.3rem;
}

.kings span:not(.out) {
  opacity: 0.35;
  filter: grayscale(1);
}

.table {
  display: grid;
  place-items: center;
  flex: 1;
  max-height: 24rem;
  margin: 1rem 0;
}

.table.drawn {
  flex: none;
  grid-template-columns: auto 1fr;
  gap: 1.1rem;
}

.back-card {
  display: grid;
  place-items: center;
  width: min(13rem, 34dvh);
  aspect-ratio: 9 / 13;
  border: 0.6rem solid var(--mousse);
  border-radius: 1.5rem;
  background: repeating-linear-gradient(45deg, var(--framboise) 0 0.6rem, #ffeccb 0 0.75rem);
  box-shadow: 0 6px 20px rgba(42, 10, 66, 0.4);
  font-size: 3.5rem;
}

.back-card span {
  padding: 0.4rem 0.7rem;
  border-radius: 1rem;
  background: var(--mousse);
  line-height: 1.2;
}

.back-card:active {
  transform: translateY(-0.5rem);
}

.drawn-card {
  zoom: 1.35;
  animation: flip 0.25s ease-out;
}

@keyframes flip {
  from {
    transform: rotateY(90deg);
  }
}

.rule-text {
  justify-self: start;
  font-size: 1.2rem;
  font-weight: 600;
  line-height: 1.35;
}

.question {
  margin-bottom: 0.6rem;
}

.new-rule {
  display: grid;
  gap: 0.5rem;
}

.new-rule input {
  width: 100%;
  min-height: 3.25rem;
  padding: 0 1.1rem;
  border: none;
  border-radius: 1rem;
  background: var(--mousse);
  color: var(--encre);
}

.reminders {
  margin-top: 1.25rem;
  padding: 0.8rem 1.1rem;
  border-radius: 1.1rem;
  background: var(--voile);
}

.reminders h2 {
  font-size: 1.0625rem;
  font-weight: 700;
}

.reminders ul {
  padding-left: 1.1rem;
  overflow-wrap: anywhere;
}
</style>
