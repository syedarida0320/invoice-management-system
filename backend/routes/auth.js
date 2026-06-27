import { Router } from 'express'
import jwt from 'jsonwebtoken'
import Joi from 'joi'
import rateLimit from 'express-rate-limit'
import User from '../models/User.js'
import { sendWelcomeEmail } from '../services/email.js'

const router = Router()

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Too many attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
})

router.use(authLimiter)

const signupSchema = Joi.object({
  name: Joi.string().trim().min(1).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).pattern(/[0-9]/).required(),
})

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
})

function signToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

function mapJoiErrors(error) {
  const errors = {}
  for (const detail of error.details) {
    errors[detail.path[0]] = detail.message.replace(/"/g, '')
  }
  return errors
}

router.post('/signup', async (req, res) => {
  try {
    const { error } = signupSchema.validate(req.body, { abortEarly: false })
    if (error) {
      return res.status(400).json({ message: 'Validation failed', errors: mapJoiErrors(error) })
    }

    const { name, email, password } = req.body

    const exists = await User.findOne({ email: email.toLowerCase() })
    if (exists) {
      return res.status(400).json({ message: 'Email already registered' })
    }

    const user = await User.create({ name: name.trim(), email, password })
    const token = signToken(user._id)

    res.status(201).json({ token, user })

    sendWelcomeEmail(user.email, user.name)
  } catch (err) {
    if (err.name === 'ValidationError') {
      const errors = {}
      for (const key of Object.keys(err.errors)) {
        errors[key] = err.errors[key].message
      }
      return res.status(400).json({ message: 'Validation failed', errors })
    }
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Email already registered' })
    }
    res.status(500).json({ message: 'Server error' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { error } = loginSchema.validate(req.body, { abortEarly: false })
    if (error) {
      return res.status(400).json({ message: 'Validation failed', errors: mapJoiErrors(error) })
    }

    const { email, password } = req.body

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const token = signToken(user._id)
    res.json({ token, user })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
