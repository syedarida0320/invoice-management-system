import { Router } from 'express'
import User from '../models/User.js'
import { authenticate } from '../middleware/auth.js'
import { uploadAvatar } from '../middleware/upload.js'

const router = Router()

router.get('/', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json({ user })
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

router.put('/', authenticate, async (req, res) => {
  try {
    const { name, bio, phone, location } = req.body
    const updates = {}
    if (name !== undefined) updates.name = name
    if (bio !== undefined) updates.bio = bio
    if (phone !== undefined) updates.phone = phone
    if (location !== undefined) updates.location = location

    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true, runValidators: true })
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json({ user })
  } catch {
    res.status(500).json({ message: 'Server error' })
  }
})

router.post('/avatar', authenticate, (req, res) => {
  uploadAvatar.single('avatar')(req, res, async (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        return res.status(400).json({ message: err.message })
      }
      return res.status(400).json({ message: err.message })
    }
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' })

    try {
      const avatar = '/uploads/avatars/' + req.file.filename
      const user = await User.findByIdAndUpdate(req.userId, { avatar }, { new: true })
      res.json({ user })
    } catch {
      res.status(500).json({ message: 'Server error' })
    }
  })
})

export default router
