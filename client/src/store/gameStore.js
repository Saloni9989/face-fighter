import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'

/**
 * Global game state store using Zustand.
 * Manages player stats, enemy stats, expression data,
 * combo system, and game flow state.
 */
const useGameStore = create(subscribeWithSelector((set, get) => ({
  // ─── Game Flow ─────────────────────────────────────────────
  gamePhase: 'landing', // landing | calibrating | playing | paused | gameover | analytics
  round: 1,
  isMuted: false,

  setGamePhase: (phase) => set({ gamePhase: phase }),
  setRound: (round) => set({ round }),
  toggleMute: () => set((s) => ({ isMuted: !s.isMuted })),

  // ─── Player Stats ──────────────────────────────────────────
  player: {
    hp: 100,
    maxHp: 100,
    energy: 100,
    maxEnergy: 100,
    score: 0,
    combo: 0,
    maxCombo: 0,
    rageBar: 0,
    isShielded: false,
    isRaging: false,
    doubleDamage: false,
    speedBoost: false,
  },

  updatePlayer: (updates) =>
    set((s) => ({ player: { ...s.player, ...updates } })),

  addScore: (points) =>
    set((s) => {
      const multiplier = s.player.combo >= 3 ? 2 : 1
      return {
        player: {
          ...s.player,
          score: s.player.score + points * multiplier,
        },
      }
    }),

  incrementCombo: () =>
    set((s) => {
      const newCombo = s.player.combo + 1
      const maxCombo = Math.max(newCombo, s.player.maxCombo)
      return {
        player: {
          ...s.player,
          combo: newCombo,
          maxCombo,
          rageBar: Math.min(100, s.player.rageBar + (newCombo >= 3 ? 15 : 10)),
        },
      }
    }),

  resetCombo: () =>
    set((s) => ({ player: { ...s.player, combo: 0 } })),

  takeDamage: (amount) =>
    set((s) => {
      if (s.player.isShielded) return { player: { ...s.player, combo: 0 } }
      const hp = Math.max(0, s.player.hp - amount)
      return { player: { ...s.player, hp, combo: 0 } }
    }),

  activateRage: () =>
    set((s) => ({ player: { ...s.player, isRaging: true, rageBar: 0 } })),

  deactivateRage: () =>
    set((s) => ({ player: { ...s.player, isRaging: false } })),

  activateShield: () =>
    set((s) => ({ player: { ...s.player, isShielded: true } })),

  deactivateShield: () =>
    set((s) => ({ player: { ...s.player, isShielded: false } })),

  // ─── Enemy Stats ───────────────────────────────────────────
  enemy: {
    hp: 100,
    maxHp: 100,
    speed: 1,
    attackType: 'normal',
    isBoss: false,
  },

  updateEnemy: (updates) =>
    set((s) => ({ enemy: { ...s.enemy, ...updates } })),

  damageEnemy: (amount) =>
    set((s) => {
      const hp = Math.max(0, s.enemy.hp - amount)
      return { enemy: { ...s.enemy, hp } }
    }),

  resetEnemy: (round) => {
    const isBoss = round % 3 === 0
    const hp = isBoss ? 200 : 80 + round * 20
    set({
      enemy: {
        hp,
        maxHp: hp,
        speed: 1 + round * 0.15,
        attackType: isBoss ? 'boss' : 'normal',
        isBoss,
      },
    })
  },

  // ─── Expression State ──────────────────────────────────────
  currentExpression: 'neutral',
  expressionConfidence: 0,
  expressionHistory: [],

  setExpression: (expression, confidence) =>
    set((s) => ({
      currentExpression: expression,
      expressionConfidence: confidence,
      expressionHistory: [
        { expression, confidence, timestamp: Date.now() },
        ...s.expressionHistory.slice(0, 99),
      ],
    })),

  // ─── Analytics ─────────────────────────────────────────────
  analytics: {
    sessionStart: null,
    survivalTime: 0,
    expressionCounts: {
      happy: 0,
      angry: 0,
      surprised: 0,
      sad: 0,
      neutral: 0,
    },
    totalActions: 0,
    successfulActions: 0,
    fastestReaction: 9999,
    lastActionTime: null,
  },

  startSession: () =>
    set((s) => ({
      analytics: { ...s.analytics, sessionStart: Date.now() },
    })),

  recordAction: (expression, success, reactionTime) =>
    set((s) => {
      const counts = { ...s.analytics.expressionCounts }
      if (counts[expression] !== undefined) counts[expression]++
      return {
        analytics: {
          ...s.analytics,
          expressionCounts: counts,
          totalActions: s.analytics.totalActions + 1,
          successfulActions:
            s.analytics.successfulActions + (success ? 1 : 0),
          fastestReaction:
            reactionTime < s.analytics.fastestReaction
              ? reactionTime
              : s.analytics.fastestReaction,
          lastActionTime: Date.now(),
        },
      }
    }),

  finalizeAnalytics: () =>
    set((s) => ({
      analytics: {
        ...s.analytics,
        survivalTime: s.analytics.sessionStart
          ? Math.floor((Date.now() - s.analytics.sessionStart) / 1000)
          : 0,
      },
    })),

  // ─── Reset ─────────────────────────────────────────────────
  resetGame: () =>
    set({
      round: 1,
      player: {
        hp: 100,
        maxHp: 100,
        energy: 100,
        maxEnergy: 100,
        score: 0,
        combo: 0,
        maxCombo: 0,
        rageBar: 0,
        isShielded: false,
        isRaging: false,
        doubleDamage: false,
        speedBoost: false,
      },
      enemy: {
        hp: 100,
        maxHp: 100,
        speed: 1,
        attackType: 'normal',
        isBoss: false,
      },
      analytics: {
        sessionStart: Date.now(),
        survivalTime: 0,
        expressionCounts: {
          happy: 0, angry: 0, surprised: 0, sad: 0, neutral: 0,
        },
        totalActions: 0,
        successfulActions: 0,
        fastestReaction: 9999,
        lastActionTime: null,
      },
    }),
})))

export default useGameStore
