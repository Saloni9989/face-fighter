import { Router } from 'express'
import Score from '../models/Score.js'

const router = Router()

/**
 * POST /api/scores
 * Save a new game result.
 */
router.post('/', async (req, res) => {
  try {
    const {
      playerName,
      score = 0,
      round = 1,
      bestCombo = 0,
      accuracy = 0,
      survivalTime = 0,
      expressionCounts = {},
      fastestReaction = null,
      totalActions = 0,
      successfulActions = 0,
    } = req.body

    if (!playerName?.trim()) {
      return res.status(400).json({ error: 'playerName is required' })
    }

    const newScore = await Score.create({
      playerName: playerName.trim().toUpperCase().slice(0, 20),
      score: Math.max(0, Number(score)),
      round: Math.max(1, Number(round)),
      bestCombo: Math.max(0, Number(bestCombo)),
      accuracy: Math.min(100, Math.max(0, Number(accuracy))),
      survivalTime: Math.max(0, Number(survivalTime)),
      expressionCounts,
      fastestReaction: fastestReaction ?? null,
      totalActions: Math.max(0, Number(totalActions)),
      successfulActions: Math.max(0, Number(successfulActions)),
    })

    res.status(201).json({ success: true, score: newScore })
  } catch (err) {
    console.error('POST /scores error:', err)
    res.status(500).json({ error: 'Failed to save score' })
  }
})

/**
 * GET /api/scores/:playerName
 * Get all scores for a specific player.
 */
router.get('/:playerName', async (req, res) => {
  try {
    const scores = await Score
      .find({ playerName: req.params.playerName.toUpperCase() })
      .sort({ score: -1 })
      .limit(20)

    res.json({ scores })
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch scores' })
  }
})

export default router
