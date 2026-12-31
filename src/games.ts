export type Game = {
  id: string
  name: string
  emoji: string
  color: string // Couleur de la carte du jeu, reprise sur tous ses écrans
  tagline: string // Affichée dans la liste des jeux
  rules: string[]
  path: string
  roundUnit?: string // Présent si on choisit la difficulté et la durée
  minPlayers?: number // 1 par défaut
}

export const games: Game[] = [
  {
    id: 'tu-preferes',
    name: 'Tu préfères ?',
    emoji: '🤔',
    color: '#ffe14d',
    tagline: 'Votez tous ensemble. La minorité boit.',
    rules: [
      'Lisez les deux options à voix haute et comptez jusqu’à trois.',
      'Votez tous en même temps : pouce en haut pour celle du haut, pouce en bas pour celle du bas.',
      'La minorité boit. Égalité ? Tout le monde boit. Unanimité ? Personne.',
    ],
    path: '/tu-preferes',
    roundUnit: 'questions',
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
    id: 'la-course',
    name: 'La Course',
    emoji: '🐎',
    color: '#c4ee6b',
    tagline: 'Quatre chevaux, vos gorgées en jeu.',
    rules: [
      'Chacun mise de 1 à 5 gorgées sur un cheval.',
      'Chaque carte tirée fait avancer le cheval de son symbole. Aux obstacles, elle le fait reculer.',
      'Mauvais cheval ? Tu bois ta mise.',
      'Bon cheval ? Tu la distribues.',
    ],
    path: '/la-course',
    minPlayers: 2,
  },
  {
    id: 'le-roi',
    name: 'Le Roi',
    emoji: '👑',
    color: '#ffeccb',
    tagline: 'Une carte, une règle. Gare au quatrième roi.',
    rules: [
      'Posez un verre vide au milieu de la table.',
      'Chacun son tour, tire une carte et applique sa règle.',
      'Les trois premiers rois versent un peu de leur verre au milieu.',
      'Le quatrième boit tout, et la partie s’arrête.',
    ],
    path: '/le-roi',
    minPlayers: 2,
  },
  {
    id: 'duel-reflexe',
    name: 'Duel réflexe',
    emoji: '⚡',
    color: '#8fcfff',
    tagline: 'Face à face. Le plus lent boit.',
    rules: [
      'Posez le téléphone à plat entre les deux joueurs affichés, chacun sa moitié d’écran.',
      'Quand l’écran passe au vert, tapez ! Le plus lent boit 2 gorgées.',
      'Taper trop tôt coûte 4 gorgées. Méfiez-vous de l’orange.',
    ],
    path: '/duel-reflexe',
    minPlayers: 2,
  },
  {
    id: 'partage-trahison',
    name: 'Partage ou trahison',
    emoji: '🤝',
    color: '#ff9482',
    tagline: 'Promets tout. Tiens parole, ou pas.',
    rules: [
      'Deux joueurs négocient devant tout le monde, puis choisissent en secret.',
      'Deux partages : ils se répartissent les gorgées.',
      'Une trahison : le trahi boit tout.',
      'Deux trahisons : chacun boit tout.',
    ],
    path: '/partage-trahison',
    minPlayers: 2,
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
