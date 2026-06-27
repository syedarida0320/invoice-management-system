import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    minlength: [4, 'Name must be at least 4 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: function (v) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
      },
      message: 'Enter a valid email address',
    },
  },
  avatar: String,
  bio: String,
  phone: String,
  location: String,
  password: {
    type: String,
    required: [true, 'Password is required'],
    validate: [
      {
        validator: function (v) {
          return v.length >= 6
        },
        message: 'Password must be at least 6 characters',
      },
      {
        validator: function (v) {
          return /[0-9]/.test(v)
        },
        message: 'Password must contain a number',
      },
    ],
  },
}, { timestamps: true })

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

userSchema.methods.toJSON = function () {
  const obj = this.toObject()
  delete obj.password
  return obj
}

export default mongoose.model('User', userSchema)
