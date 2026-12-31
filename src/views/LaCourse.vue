<template>
  <AppScreen title="La Course" back-label="Quitter" @back="quit">
    <!-- 1. Chacun mise en un appui -->
    <template v-if="session.phase === 'mises'">
      <h1 class="heading">
        {{ bettor ? `${bettor}, sur qui tu mises ?` : 'Les jeux sont faits' }}
      </h1>

      <fieldset v-if="bettor" class="stake">
        <legend>Ta mise, en gorgées</legend>
        <button
          v-for="amount in STAKES"
          :key="amount"
          class="choice"
          :aria-pressed="stake === amount"
          @click="stake = amount"
        >
          {{ amount }}
        </button>
      </fieldset>

      <div class="stable">
        <button
          v-for="horse in HORSES"
          :key="horse.suit"
          class="horse"
          :class="{ red: horse.red }"
          :disabled="!bettor"
          @click="placeBet(horse.suit)"
        >
          <span class="horse-name"
            ><span class="suit">{{ horse.suit }}</span> {{ horse.name }}</span
          >
          <span class="mascot" aria-hidden="true">🐎</span>
          <span class="bettors">{{ bettorsLabel(horse.suit) || 'Aucune mise' }}</span>
        </button>
      </div>
    </template>

    <!-- 2. La course, puis 3. l'arrivée -->
    <template v-else>
      <h1 class="heading">{{ raceHeading }}</h1>

      <div class="track" :class="{ finished: session.phase === 'arrivee' }">
        <div
          v-for="horse in HORSES"
          :key="horse.suit"
          class="lane"
          :class="{ red: horse.red, winner: winner === horse.suit }"
        >
          <p class="lane-name">
            <span class="suit">{{ horse.suit }}</span> {{ bettorsLabel(horse.suit) || horse.name }}
          </p>
          <div class="grass">
            <span
              class="runner"
              :style="{ left: `${(session.positions[horse.suit] / LENGTH) * 100}%` }"
              :aria-label="`${horse.name} : case ${session.positions[horse.suit]} sur ${LENGTH}`"
              role="img"
              >🐎</span
            >
          </div>
        </div>
      </div>

      <div v-if="session.phase === 'course'" class="draw">
        <Card
          v-if="session.card"
          :key="session.deck.length"
          :value="session.card.value"
          :suit="session.card.suit"
        />
        <p class="comment" role="status">{{ session.comment }}</p>
      </div>

      <div v-else class="results">
        <p v-if="losers.length > 0">
          <strong>Boivent leur mise :</strong>
          {{ losers.map((name) => `${name} (${session.bets[name].stake})`).join(', ') }}
        </p>
        <template v-if="winners.length > 0">
          <p>
            <strong>{{ joinNames(winners) }}</strong>
            {{ winners.length > 1 ? 'distribuent' : 'distribue' }} {{ sipsLabel(toGive) }}.
          </p>
          <GiveSips v-model="given" :players="players" :total="toGive" />
        </template>
      </div>
    </template>

    <template #footer>
      <template v-if="session.phase === 'mises'">
        <button v-if="!bettor" class="btn btn-primary" @click="startRace">C’est parti !</button>
        <button v-if="betCount > 0" class="btn btn-secondary" @click="undoBet">
          Annuler la dernière mise
        </button>
      </template>
      <button
        v-else
        class="btn btn-primary"
        :disabled="session.phase === 'course'"
        @click="nextRace"
      >
        {{ session.phase === 'course' ? 'Allez, allez !' : 'Santé ! Nouvelle course' }}
      </button>
    </template>
  </AppScreen>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useGameStore } from '@/stores/useGameStore'
import { useGameUtils } from '@/utils/gameUtils'
import { shuffle } from '@/utils/shuffle'
import { gameSession } from '@/utils/storage'
import { joinNames, sipsLabel } from '@/utils/text'
import AppScreen from '@/components/AppScreen.vue'
import Card from '@/components/Card.vue'
import GiveSips from '@/components/GiveSips.vue'

type PlayingCard = { value: number; suit: string }
type Bet = { suit: string; stake: number }

const HORSES = [
  { suit: '♠', name: 'Pique', red: false },
  { suit: '♥', name: 'Cœur', red: true },
  { suit: '♣', name: 'Trèfle', red: false },
  { suit: '♦', name: 'Carreau', red: true },
]
const STAKES = [1, 2, 3, 4, 5]
const LENGTH = 7 // Cases à parcourir
const HURDLES = [2, 4, 6] // Quand tous les chevaux y sont, une carte en fait reculer un
const PACE = 850 // Millisecondes entre deux cartes

const { players } = useGameStore()
const { quitGame } = useGameUtils('la-course')

// Les as sont les chevaux : il reste 48 cartes, toujours assez pour finir une course
const newRace = () => ({
  phase: 'mises' as 'mises' | 'course' | 'arrivee',
  bets: {} as Record<string, Bet>,
  positions: Object.fromEntries(HORSES.map(({ suit }) => [suit, 0])) as Record<string, number>,
  hurdlesPassed: 0,
  deck: shuffle(
    HORSES.flatMap(({ suit }) => Array.from({ length: 12 }, (_, i) => ({ value: i + 2, suit }))),
  ) as PlayingCard[],
  card: null as PlayingCard | null,
  comment: 'Ils sont partis !',
})

// Sauvegardé pour reprendre la partie après un rafraîchissement
const session = gameSession('la-course', {
  ...newRace(),
  drinks: Object.fromEntries(players.map((player) => [player, 0])) as Record<string, number>,
})

const stake = ref(2)
const given = ref<Record<string, number>>({})
let timer: ReturnType<typeof setTimeout> | undefined

const betCount = computed(() => Object.keys(session.value.bets).length)
const bettor = computed(() => players[betCount.value]) // undefined quand tout le monde a misé
const winner = computed(() =>
  session.value.phase === 'arrivee'
    ? HORSES.find(({ suit }) => session.value.positions[suit] >= LENGTH)?.suit
    : undefined,
)
const winners = computed(() => players.filter((p) => session.value.bets[p]?.suit === winner.value))
const losers = computed(() => players.filter((p) => !winners.value.includes(p)))
const toGive = computed(() =>
  winners.value.reduce((sum, player) => sum + session.value.bets[player].stake, 0),
)

const horseName = (suit: string) => HORSES.find((horse) => horse.suit === suit)!.name
const raceHeading = computed(() =>
  winner.value ? `${horseName(winner.value)} l’emporte !` : 'Criez plus fort !',
)
const bettorsLabel = (suit: string) =>
  Object.entries(session.value.bets)
    .filter(([, bet]) => bet.suit === suit)
    .map(([name, bet]) => `${name} ${bet.stake}`)
    .join(', ')

const placeBet = (suit: string) => {
  if (!bettor.value) return
  session.value.bets[bettor.value] = { suit, stake: stake.value }
  stake.value = 2
}

const undoBet = () => {
  delete session.value.bets[players[betCount.value - 1]]
}

const move = (suit: string, step: number) => {
  session.value.positions[suit] = Math.max(0, session.value.positions[suit] + step)
}

const drawCard = () => {
  const card = session.value.deck.pop()!
  session.value.card = card
  const { positions, hurdlesPassed } = session.value

  if (Math.min(...Object.values(positions)) >= HURDLES[hurdlesPassed]) {
    session.value.hurdlesPassed++
    move(card.suit, -1)
    session.value.comment = `Obstacle ! ${horseName(card.suit)} recule d’une case.`
  } else {
    move(card.suit, 1)
    session.value.comment = getComment(card.suit)
  }

  if (positions[card.suit] >= LENGTH) finishRace()
  else timer = setTimeout(drawCard, PACE)
}

const getComment = (suit: string) => {
  const position = session.value.positions[suit]
  const others = HORSES.filter((h) => h.suit !== suit).map((h) => session.value.positions[h.suit])
  if (position >= LENGTH - 1) return `${horseName(suit)} touche au but !`
  if (position > Math.max(...others)) return `${horseName(suit)} prend la tête.`
  if (position === Math.max(...others)) return `${horseName(suit)} revient à hauteur !`
  return `${horseName(suit)} avance.`
}

const startRace = () => {
  if (bettor.value) return
  window.scrollTo({ top: 0 })
  session.value.phase = 'course'
  timer = setTimeout(drawCard, PACE)
}

// Les perdants sont comptés tout de suite, même si on quitte sans relancer de course
const finishRace = () => {
  session.value.phase = 'arrivee'
  losers.value.forEach((p) => (session.value.drinks[p] += session.value.bets[p].stake))
  navigator.vibrate?.(200)
}

const countGiven = () => {
  Object.entries(given.value).forEach(([p, count]) => (session.value.drinks[p] += count))
  given.value = {}
}

const quit = () => {
  countGiven()
  quitGame(session.value.drinks)
}

const nextRace = () => {
  if (session.value.phase !== 'arrivee') return
  countGiven()
  Object.assign(session.value, newRace())
  window.scrollTo({ top: 0 })
}

// Page rafraîchie en pleine course
if (session.value.phase === 'course') timer = setTimeout(drawCard, PACE)

onBeforeUnmount(() => {
  clearTimeout(timer)
})
</script>

<style scoped>
.heading {
  margin-bottom: 0.9rem;
  font-size: 1.75rem;
  font-weight: 800;
}

.stake {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.5rem;
  margin-bottom: 1rem;
  padding: 0;
  border: none;
}

.stake legend {
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.stake .choice {
  padding-inline: 0;
  font-size: 1.2rem;
}

.stable {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  min-height: 13rem;
  max-height: 24rem;
  gap: 0.6rem;
}

.horse {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  padding: 0.9rem 1rem;
  border-radius: 1.25rem;
  background: var(--mousse);
  color: var(--encre);
  text-align: left;
  line-height: 1.25;
}

.horse:active:not(:disabled) {
  transform: scale(0.97);
}

.horse:disabled {
  cursor: default;
}

.horse-name {
  font-size: 1.35rem;
  font-weight: 800;
}

.suit {
  font-family: 'Segoe UI Symbol', 'Noto Sans Symbols 2', sans-serif;
  font-variant-emoji: text;
}

.horse.red .suit {
  color: var(--rouge);
}

.mascot {
  align-self: center;
  font-size: clamp(1.8rem, 7dvh, 3.2rem);
  line-height: 1.1;
  transform: scaleX(-1);
}

.bettors {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  font-size: 1rem;
  overflow-wrap: anywhere;
}

.lane {
  margin-bottom: 0.4rem;
  padding: 0.35rem 0.75rem 0.55rem;
  border-radius: 1rem;
  background: var(--voile);
}

/* Après l'arrivée, seul le gagnant reste : la place va aux gorgées à boire et à donner */
.finished .lane:not(.winner) {
  overflow: hidden;
  animation: leave 0.35s 1.4s ease-in forwards;
}

@keyframes leave {
  from {
    max-height: 6rem;
  }

  to {
    max-height: 0;
    margin: 0;
    padding-block: 0;
    opacity: 0;
  }
}

.lane.winner {
  background: var(--citron);
  color: var(--encre);
}

.lane-name {
  overflow: hidden;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* La piste : un trait par case, l'arrivée en damier au bout */
.grass {
  height: 2.1rem;
  padding-right: 2.6rem;
  border-radius: 0.6rem;
  background:
    repeating-conic-gradient(var(--encre) 0 25%, var(--mousse) 0 50%) right / 0.6rem 0.6rem repeat-y,
    #c4ee6b;
}

.runner {
  position: relative;
  display: inline-block;
  font-size: 1.75rem;
  line-height: 2.1rem;
  transform: scaleX(-1); /* L'emoji regarde à gauche, la course va à droite */
  transition: left 0.45s ease-out;
}

.draw {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-height: 6.5rem;
  margin-top: 0.75rem;
}

.draw .card {
  flex: none;
  animation: deal 0.22s ease-out;
}

@keyframes deal {
  from {
    transform: translateY(-2rem) rotate(8deg);
    opacity: 0;
  }
}

.comment {
  font-size: 1.3rem;
  font-weight: 700;
  line-height: 1.25;
}

.results {
  display: grid;
  gap: 0.6rem;
  margin-top: 1rem;
}
</style>
