import mongoose from 'mongoose'

/**
 * Score model — stores individual game session results.
 */
const scoreSchema = new mongoose.Schema(
  {
    playerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20,
      uppercase: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    round: {
      type: Number,
      default: 1,
      min: 1,
    },
    bestCombo: {
      type: Number,
      default: 0,
      min: 0,
    },
    accuracy: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    survivalTime: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Expression usage analytics
    expressionCounts: {
      happy:     { type: Number, default: 0 },
      angry:     { type: Number, default: 0 },
      surprised: { type: Number, default: 0 },
      sad:       { type: Number, default: 0 },
      neutral:   { type: Number, default: 0 },
    },
    fastestReaction: {
      type: Number,
      default: null,
    },
    totalActions: {
      type: Number,
      default: 0,
    },
    successfulActions: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
)

// Index for fast leaderboard queries
scoreSchema.index({ score: -1 })
scoreSchema.index({ playerName: 1 })
scoreSchema.index({ createdAt: -1 })

// Virtual: most-used expression
scoreSchema.virtual('dominantExpression').get(function () {
  const counts = this.expressionCounts
  if (!counts) return 'neutral'
  return Object.entries(counts).reduce(
    (best, cur) => (cur[1] > best[1] ? cur : best),
    ['neutral', -1]
  )[0]
})

export default mongoose.model('Score', scoreSchema)
