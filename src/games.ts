export type Game = {
  id: string
  name: string
  emoji: string
  color: string // Couleur de la carte du jeu, reprise sur tous ses écrans
  tagline: string // Affichée dans la liste des jeux
  rules: string[]
  path: string
  roundUnit?: string // Présent si on choisit la difficulté et la durée
}

export const games: Game[] = [
  {
    id: 'tu-preferes',
    name: 'Tu préfères ?',
    emoji: '🤔',
    color: '#ffe14d',
    tagline: 'Deux options terribles. Choisis, ou bois.',
    rules: [
      'Chacun son tour, le joueur affiché lit ses deux options à voix haute.',
      'Il touche celle qu’il préfère, et il assume.',
      'Impossible de trancher ? Il boit le nombre de gorgées affiché.',
    ],
    path: '/tu-preferes',
    roundUnit: 'tours',
  },
  {
    id: 'je-nai-jamais',
    name: 'Je n’ai jamais',
    emoji: '🤫',
    color: '#ff9ec4',
    tagline: 'Tu l’as déjà fait ? Tu bois. Pas de mensonge.',
    rules: [
      'Lisez la phrase à voix haute.',
      'Tous ceux qui l’ont déjà fait boivent 2 gorgées.',
      'Touchez leurs prénoms pour compter, puis passez à la suivante.',
    ],
    path: '/je-nai-jamais',
    roundUnit: 'phrases',
  },
  {
    id: 'plus-susceptible',
    name: 'Qui est le plus susceptible ?',
    emoji: '👉',
    color: '#ffa552',
    tagline: 'Tout le monde pointe quelqu’un. Sans pitié.',
    rules: [
      'Lisez la phrase à voix haute et comptez jusqu’à trois.',
      'Pointez tous quelqu’un du doigt en même temps.',
      'Le plus désigné boit 3 gorgées. Égalité ? Tous les ex æquo boivent.',
    ],
    path: '/plus-susceptible',
    roundUnit: 'phrases',
  },
  {
    id: 'purple',
    name: 'Purple',
    emoji: '🃏',
    color: '#cda8ff',
    tagline: 'Devine la prochaine carte. Le tas, lui, grossit.',
    rules: [
      'Parie sur la prochaine carte : sa couleur, plus ou moins que la dernière, ou à l’intérieur ou à l’extérieur des deux dernières.',
      'Purple, c’est deux cartes d’un coup : il faut une noire et une rouge.',
      'Raté ? Tu bois autant de gorgées qu’il y a de cartes sur le tas. Une égalité, c’est raté.',
      'Après 3 cartes, tu peux passer la main. Le tas, lui, reste pour le suivant.',
    ],
    path: '/purple',
  },
  {
    id: 'wheel-of-destiny',
    name: 'La Roue du Destin',
    emoji: '🎡',
    color: '#7fe7c4',
    tagline: 'Un joueur, une action, zéro discussion.',
    rules: [
      'Lancez la roue : elle désigne un joueur.',
      'Une action s’affiche pour lui.',
      'Il s’exécute, puis relance la roue.',
    ],
    path: '/roue-du-destin',
  },
]

export const findGame = (id: unknown) => games.find((game) => game.id === id)
