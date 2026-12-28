<template>
  <AppScreen title="Purple" back-label="Quitter" @back="quitGame(session.drinks)">
    <h1 class="heading">Au tour de {{ currentPlayer }}</h1>

    <button
      class="pile"
      :disabled="visiblePile.length === 0"
      aria-label="Voir toutes les cartes du tas"
      @click="showAllCards = true"
    >
      <span v-if="visiblePile.length === 0" class="empty">Le tas est vide. Lance-toi !</span>
      <template v-else>
        <span class="fan">
          <Card v-for="card in lastCards" :key="card.id" :value="card.value" :suit="card.suit" />
        </span>
        <span class="count">
          {{ visiblePile.length }} {{ visiblePile.length > 1 ? 'cartes' : 'carte' }} sur le tas
        </span>
      </template>
    </button>

    <p class="message" role="status">{{ message }}</p>

    <div v-if="phase === 'double' || phase === 'triple'" class="retry">
      <button class="bet bet-purple" @click="makePurple">
        Tenter le {{ phase }} purple
        <small>2 cartes de plus, il faut autant de noires que de rouges</small>
      </button>
      <button class="bet" @click="lose">
        Abandonner
        <small>et boire {{ pile.length }} gorgées</small>
      </button>
    </div>
    <div v-else class="bets">
      <button class="bet bet-black" :disabled="!canBet" @click="makeBet('noir')">Noir</button>
      <button class="bet bet-red" :disabled="!canBet" @click="makeBet('rouge')">Rouge</button>
      <button class="bet" :disabled="!canBet || pile.length < 1" @click="makeBet('plus')">
        Plus
      </button>
      <button class="bet" :disabled="!canBet || pile.length < 1" @click="makeBet('moins')">
        Moins
      </button>
      <button class="bet" :disabled="!canBet || pile.length < 2" @click="makeBet('interieur')">
        Intérieur
      </button>
      <button class="bet" :disabled="!canBet || pile.length < 2" @click="makeBet('exterieur')">
        Extérieur
      </button>
      <button class="bet bet-purple" :disabled="!canBet" @click="makePurple">
        Purple <small>1 noire, 1 rouge</small>
      </button>
      <button class="bet bet-purple" :disabled="!canBet" @click="makeSpecialDoublePurple">
        Double spécial <small>4 noires, 4 rouges</small>
      </button>
    </div>

    <template #footer>
      <button
        class="btn btn-primary"
        :disabled="!canBet || turnCards < MIN_CARDS_PER_TURN"
        @click="endTurn"
      >
        {{ endTurnLabel }}
      </button>
    </template>

    <AppDialog :open="showAllCards" @close="showAllCards = false">
      <h2>Le tas</h2>
      <div class="all-cards">
        <Card v-for="(card, i) in visiblePile" :key="i" :value="card.value" :suit="card.suit" />
      </div>
      <button class="btn dialog-button" @click="showAllCards = false">Fermer</button>
    </AppDialog>

    <AppDialog :open="showPenalty" @close="clearPile">
      <h2 class="penalty">
        {{ currentPlayer }} boit {{ pile.length }} {{ pile.length > 1 ? 'gorgées' : 'gorgée' }}
      </h2>
      <button class="btn dialog-button" @click="clearPile">C’est bu !</button>
    </AppDialog>
  </AppScreen>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useGameStore } from '@/stores/useGameStore'
import { useGameUtils } from '@/utils/gameUtils'
import { gameSession } from '@/utils/storage'
import AppDialog from '@/components/AppDialog.vue'
import AppScreen from '@/components/AppScreen.vue'
import Card from '@/components/Card.vue'

defineOptions({ name: 'PurpleView' })

type PlayingCard = { value: number; suit: string }
// double / triple : purple raté, à retenter ou à abandonner ; perdu : la pénalité s'affiche
type Phase = 'pari' | 'double' | 'triple' | 'perdu'

const MIN_CARDS_PER_TURN = 3
const SUITS = ['♠', '♣', '♥', '♦']

const { players } = useGameStore()
const { quitGame } = useGameUtils('purple')

// Sauvegardé pour reprendre la partie après un rafraîchissement
const session = gameSession('purple', {
  playerIndex: 0,
  pile: [] as PlayingCard[],
  turnCards: 0, // Cartes posées par le joueur pendant son tour
  phase: 'pari' as Phase,
  hasWon: false, // Le dernier pari est réussi
  drinks: Object.fromEntries(players.map((player) => [player, 0])) as Record<string, number>,
})

const showAllCards = ref(false)
const showPenalty = ref(false)
const hiddenCards = ref(0) // Cartes tirées mais pas encore retournées à l'écran
let timer: ReturnType<typeof setTimeout> | undefined

const currentPlayer = computed(() => players[session.value.playerIndex])
const pile = computed(() => session.value.pile)
const visiblePile = computed(() => pile.value.slice(0, pile.value.length - hiddenCards.value))
const lastCards = computed(() => visiblePile.value.map((card, id) => ({ ...card, id })).slice(-5))
const phase = computed(() => session.value.phase)
const turnCards = computed(() => session.value.turnCards)
const canBet = computed(() => phase.value === 'pari' && hiddenCards.value === 0)

const message = computed(() => {
  if (hiddenCards.value > 0) return 'Suspense…'
  switch (phase.value) {
    case 'double':
    case 'triple':
      return 'Purple raté. Tu retentes ?'
    case 'perdu':
      return 'Raté !'
    default:
      return session.value.hasWon ? 'Ça passe !' : 'Fais ton pari'
  }
})

const endTurnLabel = computed(() => {
  const missing = MIN_CARDS_PER_TURN - turnCards.value
  if (missing <= 0) return 'Passer la main'
  return `Encore ${missing} ${missing > 1 ? 'cartes' : 'carte'} à jouer`
})

const isBlack = (card: PlayingCard) => card.suit === '♠' || card.suit === '♣'

const generateCard = (): PlayingCard => ({
  value: Math.floor(Math.random() * 13) + 1, // Valeurs de 1 à 13
  suit: SUITS[Math.floor(Math.random() * SUITS.length)],
})

const drawCards = (count: number) => {
  session.value.pile.push(...Array.from({ length: count }, generateCard))
  session.value.turnCards += count
}

// Autant de noires que de rouges parmi les dernières cartes
const isPurple = (count: number) => pile.value.slice(-count).filter(isBlack).length === count / 2

const win = () => {
  session.value.phase = 'pari'
  session.value.hasWon = true
}

// Laisser le temps de voir la mauvaise carte avant d'annoncer la pénalité
const announcePenalty = () => {
  timer = setTimeout(() => {
    navigator.vibrate?.(200)
    showPenalty.value = true
  }, 700)
}

const clearPile = () => {
  showPenalty.value = false
  session.value.pile = []
  session.value.turnCards = 0
  session.value.hasWon = false
  session.value.phase = 'pari'
}

// Pari raté : les gorgées sont comptées tout de suite, même si le joueur quitte avant l'annonce
const lose = () => {
  if (phase.value === 'perdu') return
  session.value.phase = 'perdu'
  session.value.drinks[currentPlayer.value] += pile.value.length
  if (hiddenCards.value === 0) announcePenalty()
}

// Vérifier le pari sur la dernière carte tirée
const checkBet = (bet: string) => {
  const [newCard, lastCard, secondLastCard] = pile.value.slice(-3).reverse()

  switch (bet) {
    case 'noir':
      return isBlack(newCard)
    case 'rouge':
      return !isBlack(newCard)
    case 'plus':
      return newCard.value > lastCard.value
    case 'moins':
      return newCard.value < lastCard.value
    case 'interieur':
      return (
        newCard.value > Math.min(lastCard.value, secondLastCard.value) &&
        newCard.value < Math.max(lastCard.value, secondLastCard.value)
      )
    case 'exterieur':
      return (
        newCard.value < Math.min(lastCard.value, secondLastCard.value) ||
        newCard.value > Math.max(lastCard.value, secondLastCard.value)
      )
    default:
      return false
  }
}

// Faire un pari sur une carte
const makeBet = (bet: string) => {
  if (!canBet.value) return
  drawCards(1)
  if (checkBet(bet)) win()
  else lose()
}

// Purple, puis double et triple purple : deux cartes de plus à chaque tentative
const makePurple = () => {
  if (phase.value === 'double') {
    drawCards(2)
    const blackCount = pile.value.slice(-4).filter(isBlack).length
    if (isPurple(4)) win()
    else if (blackCount === 0 || blackCount === 4)
      lose() // 4 cartes de la même couleur : le triple est impossible
    else session.value.phase = 'triple'
  } else if (phase.value === 'triple') {
    drawCards(2)
    if (isPurple(6)) win()
    else lose()
  } else if (canBet.value) {
    drawCards(2)
    if (isPurple(2)) win()
    else session.value.phase = 'double'
  }
}

// Retourner les cartes cachées une par une
const revealCards = () => {
  timer = setTimeout(() => {
    hiddenCards.value--
    if (hiddenCards.value > 0) revealCards()
    else if (phase.value === 'perdu') announcePenalty()
  }, 1000)
}

// 8 cartes : 4 d'un coup, puis 4 une par une
const makeSpecialDoublePurple = () => {
  if (!canBet.value) return
  hiddenCards.value = 4
  drawCards(8)
  if (isPurple(8)) win()
  else lose()
  revealCards()
}

const endTurn = () => {
  session.value.playerIndex = (session.value.playerIndex + 1) % players.length
  session.value.turnCards = 0
  session.value.hasWon = false
}

// Page rafraîchie juste après un pari raté
if (phase.value === 'perdu') announcePenalty()

onBeforeUnmount(() => clearTimeout(timer))
</script>

<style scoped>
.heading {
  font-size: 1.75rem;
  font-weight: 800;
}

.pile {
  display: grid;
  place-items: center;
  align-content: center;
  gap: 0.6rem;
  min-height: 9.25rem;
  margin: 0.5rem 0 0.4rem;
  border-radius: 1.5rem;
  background: rgba(42, 10, 66, 0.35);
}

.pile:disabled {
  cursor: default;
}

/* Cartes en éventail serré : la dernière est entièrement visible */
.fan {
  display: flex;
}

.fan .card + .card {
  margin-left: -1rem;
}

.fan .card {
  animation: deal 0.22s ease-out;
}

@keyframes deal {
  from {
    transform: translateY(-2.5rem) rotate(8deg);
    opacity: 0;
  }
}

.message {
  min-height: 1.8rem;
  margin-bottom: 0.4rem;
  font-size: 1.2rem;
  font-weight: 700;
  text-align: center;
}

.bets,
.retry {
  display: grid;
  gap: 0.5rem;
  min-height: 14.75rem;
}

.bets {
  grid-template-columns: 1fr 1fr;
}

.bet {
  padding: 0.4rem 0.75rem;
  border-radius: 1rem;
  background: var(--voile);
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.2;
}

.bet small {
  display: block;
  margin-top: 0.15rem;
  font-size: 0.875rem;
  font-weight: 500;
}

.bet:active:not(:disabled) {
  filter: brightness(0.85);
}

.bet:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.bet-black {
  background: var(--encre);
}

.bet-red {
  background: var(--rouge);
}

.bet-purple {
  background: #cda8ff;
  color: var(--encre);
}

.all-cards {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.4rem;
  margin: 1rem 0;
}

.all-cards .card {
  zoom: 0.72;
}

.penalty {
  margin-bottom: 1.25rem;
  font-size: 1.8rem;
  font-weight: 800;
}

.dialog-button {
  background: var(--encre);
  color: var(--mousse);
}
</style>
