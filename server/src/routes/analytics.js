import { Router } from 'express'
import Score from '../models/Score.js'

const router = Router()

/**
 * GET /api/analytics/global
 * Aggregate stats across all games.
 */
router.get('/global', async (req, res) => {
  try {
    const [stats] = await Score.aggregate([
      {
        $group: {
          _id: null,
          totalGames: { $sum: 1 },
          avgScore: { $avg: '$score' },
          maxScore: { $max: '$score' },
          avgAccuracy: { $avg: '$accuracy' },
          avgSurvivalTime: { $avg: '$survivalTime' },
          maxCombo: { $max: '$bestCombo' },
          totalHappy:     { $sum: '$expressionCounts.happy' },
          totalAngry:     { $sum: '$expressionCounts.angry' },
          totalSurprised: { $sum: '$expressionCounts.surprised' },
          totalSad:       { $sum: '$expressionCounts.sad' },
          totalNeutral:   { $sum: '$expressionCounts.neutral' },
        },
      },
    ])

    if (!stats) {
      return res.json({ message: 'No games played yet' })
    }

    res.json({
      totalGames: stats.totalGames,
      averageScore: Math.round(stats.avgScore),
      highestScore: stats.maxScore,
      averageAccuracy: Math.round(stats.avgAccuracy),
      averageSurvivalTime: Math.round(stats.avgSurvivalTime),
      globalMaxCombo: stats.maxCombo,
      expressionPopularity: {
        happy: stats.totalHappy,
        angry: stats.totalAngry,
        surprised: stats.totalSurprised,
        sad: stats.totalSad,
        neutral: stats.totalNeutral,
      },
    })
  } catch (err) {
    console.error('GET /analytics/global error:', err)
    res.status(500).json({ error: 'Failed to fetch analytics' })
  }
})

/**
 * GET /api/analytics/player/:name
 * Stats for a specific player across all their games.
 */
router.get('/player/:name', async (req, res) => {
  try {
    const name = req.params.name.toUpperCase()
    const [stats] = await Score.aggregate([
      { $match: { playerName: name } },
      {
        $group: {
          _id: '$playerName',
          gamesPlayed: { $sum: 1 },
          bestScore: { $max: '$score' },
          avgScore: { $avg: '$score' },
          bestCombo: { $max: '$bestCombo' },
          avgAccuracy: { $avg: '$accuracy' },
          totalPlayTime: { $sum: '$survivalTime' },
        },
      },
    ])

    if (!stats) return res.status(404).json({ error: 'Player not found' })

    res.json({
      playerName: name,
      gamesPlayed: stats.gamesPlayed,
      bestScore: stats.bestScore,
      averageScore: Math.round(stats.avgScore),
      bestCombo: stats.bestCombo,
      averageAccuracy: Math.round(stats.avgAccuracy),
      totalPlayTime: stats.totalPlayTime,
    })
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch player analytics' })
  }
})

export default router
