import { Router } from 'express'
import User from '../models/User.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

router.get('/', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json({
      user,
      stats: {
        projects: 12,
        tasks: 48,
        completed: 31,
      },
      recentActivity: [
        'Updated project design system',
        'Completed weekly sprint review',
        'Added new team member',
        'Deployed v2.1.0 to production',
      ],
    })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
