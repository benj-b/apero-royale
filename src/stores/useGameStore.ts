import { defineStore } from 'pinia'
import { clearGameSessions, persistedRef } from '@/utils/storage'

export const useGameStore = defineStore('game', () => {
  const players = persistedRef<string[]>('players', [])
  const rounds = persistedRef('rounds', 10)
  const difficulty = persistedRef('difficulty', 'soft')

  /** Ajoute un joueur ; renvoie false si le prénom est déjà pris. */
  function addPlayer(name: string) {
    const isTaken = players.value.some((player) => player.toLowerCase() === name.toLowerCase())
    if (isTaken) return false

    players.value.push(name)
    clearGameSessions() // Une partie en cours ne correspond plus à la liste des joueurs
    return true
  }

  function removePlayer(name: string) {
    players.value = players.value.filter((player) => player !== name)
    clearGameSessions()
  }

  function setRounds(value: number) {
    rounds.value = value
  }

  function setDifficulty(value: string) {
    difficulty.value = value
  }

  return { players, rounds, difficulty, addPlayer, removePlayer, setRounds, setDifficulty }
})
