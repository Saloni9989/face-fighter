import { Router } from 'express'
import Score from '../models/Score.js'

const router = Router()

/**
 * GET /api/leaderboard
 * Returns top N scores globally.
 * Query: ?limit=10
 */
router.get('/', async (req, res) => {
  try {
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10))

    const scores = await Score
      .find({})
      .sort({ score: -1 })
      .limit(limit)
      .select('playerName score bestCombo accuracy survivalTime round createdAt')
      .lean()

    const ranked = scores.map((s, i) => ({
      rank: i + 1,
      playerName: s.playerName,
      score: s.score,
      bestCombo: s.bestCombo,
      accuracy: s.accuracy,
      survivalTime: s.survivalTime,
      round: s.round,
      date: s.createdAt,
    }))

    res.json({ scores: ranked, total: ranked.length })
  } catch (err) {
    console.error('GET /leaderboard error:', err)
    res.status(500).json({ error: 'Failed to fetch leaderboard' })
  }
})

export default router
