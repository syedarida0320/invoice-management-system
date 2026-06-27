import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Joi from 'joi'
import { Eye, EyeOff, Mail, Lock, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const signupSchema = Joi.object({
  name: Joi.string().trim().min(1).required().messages({
    'string.min': 'Full name is required',
    'string.empty': 'Full name is required',
    'any.required': 'Full name is required',
  }),
  email: Joi.string().email({ tlds: false }).required().messages({
    'string.email': 'Enter a valid email address',
    'string.empty': 'Email is required',
    'any.required': 'Email is required',
  }),
  password: Joi.string().min(6).pattern(/[0-9]/).required().messages({
    'string.min': 'Password must be at least 6 characters',
    'string.pattern.base': 'Password must contain a number',
    'string.empty': 'Password is required',
    'any.required': 'Password is required',
  }),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
    'any.only': 'Passwords do not match',
    'string.empty': 'Please confirm your password',
    'any.required': 'Please confirm your password',
  }),
})

function validate(data) {
  const { error } = signupSchema.validate(data, { abortEarly: false })
  if (!error) return {}
  const errors = {}
  for (const detail of error.details) {
    errors[detail.path[0]] = detail.message
  }
  return errors
}

export default function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)
  const [touched, setTouched] = useState({})
  const { signup } = useAuth()
  const navigate = useNavigate()

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    const data = { name, email, password, confirmPassword }
    const fieldErrors = validate(data)
    setErrors((prev) => {
      const next = { ...prev }
      if (fieldErrors[field]) next[field] = fieldErrors[field]
      else delete next[field]
      return next
    })
  }

  const handleChange = (field, value) => {
    const setters = { name: setName, email: setEmail, password: setPassword, confirmPassword: setConfirmPassword }
    setters[field]?.(value)
    if (touched[field]) {
      const current = { name, email, password, confirmPassword, [field]: value }
      const fieldErrors = validate(current)
      setErrors((prev) => {
        const next = { ...prev }
        if (fieldErrors[field]) next[field] = fieldErrors[field]
        else delete next[field]
        return next
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setApiError('')
    const fieldErrors = validate({ name, email, password, confirmPassword })
    setErrors(fieldErrors)
    setTouched({ name: true, email: true, password: true, confirmPassword: true })
    if (Object.keys(fieldErrors).length > 0) return
    setLoading(true)
    try {
      await signup(name, email, password)
      navigate('/dashboard')
    } catch (err) {
      setApiError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-svh flex items-center justify-center p-6 box-border bg-gradient-to-br from-purple-600 via-indigo-200 to-blue-300 dark:from-[#0f0a1a] dark:via-[#130b24] dark:to-[#0d1117]">
      <div className="w-full max-w-sm animate-[fadeIn_0.5s_ease-out]">
        <div className="bg-white/90 dark:bg-[#1a1b26]/90 backdrop-blur-xl border border-white/20 dark:border-gray-700/30 rounded-2xl p-10 shadow-2xl shadow-purple-500/10 dark:shadow-black/30 text-center">
          <div className="mb-6 flex justify-center">
            <div className="size-14 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 dark:from-purple-400 dark:to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-500/25 dark:shadow-purple-500/10">
              <User className="text-white" size={26} />
            </div>
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-1">Create account</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-7 text-sm">Get started with a free account</p>
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 text-left">
            {apiError && (
              <div className="bg-red-50/80 dark:bg-[#450a0a]/80 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60 rounded-xl px-3.5 py-2.5 text-sm text-center backdrop-blur-sm">
                {apiError}
              </div>
            )}
            <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
              Full name
              <div className="relative flex items-center">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  onBlur={() => handleBlur('name')}
                  placeholder="John Doe"
                  className={`w-full pl-9 pr-3.5 py-2.5 border rounded-xl text-sm placeholder:text-gray-400 dark:placeholder:text-gray-600 bg-white/60 dark:bg-[#16171d]/60 text-gray-900 dark:text-gray-100 outline-none transition-all duration-200 focus:border-purple-500 dark:focus:border-purple-400 focus:ring-3 focus:ring-purple-500/15 dark:focus:ring-purple-400/15 backdrop-blur-sm ${
                    errors.name
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                />
              </div>
              {errors.name && <span className="text-xs text-red-600 dark:text-red-400">{errors.name}</span>}
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
              Email
              <div className="relative flex items-center">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  onBlur={() => handleBlur('email')}
                  placeholder="you@example.com"
                  className={`w-full pl-9 pr-3.5 py-2.5 border rounded-xl text-sm placeholder:text-gray-400 dark:placeholder:text-gray-600 bg-white/60 dark:bg-[#16171d]/60 text-gray-900 dark:text-gray-100 outline-none transition-all duration-200 focus:border-purple-500 dark:focus:border-purple-400 focus:ring-3 focus:ring-purple-500/15 dark:focus:ring-purple-400/15 backdrop-blur-sm ${
                    errors.email
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                />
              </div>
              {errors.email && <span className="text-xs text-red-600 dark:text-red-400">{errors.email}</span>}
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
              Password
              <div className="relative flex items-center">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  onBlur={() => handleBlur('password')}
                  placeholder="At least 6 characters"
                  className={`w-full pl-9 pr-10 py-2.5 border rounded-xl text-sm placeholder:text-gray-400 dark:placeholder:text-gray-600 bg-white/60 dark:bg-[#16171d]/60 text-gray-900 dark:text-gray-100 outline-none transition-all duration-200 focus:border-purple-500 dark:focus:border-purple-400 focus:ring-3 focus:ring-purple-500/15 dark:focus:ring-purple-400/15 backdrop-blur-sm ${
                    errors.password
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center bg-transparent border-none p-1 cursor-pointer text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  onClick={() => setShowPassword((prev) => !prev)}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <span className="text-xs text-red-600 dark:text-red-400">{errors.password}</span>}
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
              Confirm password
              <div className="relative flex items-center">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => handleChange('confirmPassword', e.target.value)}
                  onBlur={() => handleBlur('confirmPassword')}
                  placeholder="Repeat your password"
                  className={`w-full pl-9 pr-10 py-2.5 border rounded-xl text-sm placeholder:text-gray-400 dark:placeholder:text-gray-600 bg-white/60 dark:bg-[#16171d]/60 text-gray-900 dark:text-gray-100 outline-none transition-all duration-200 focus:border-purple-500 dark:focus:border-purple-400 focus:ring-3 focus:ring-purple-500/15 dark:focus:ring-purple-400/15 backdrop-blur-sm ${
                    errors.confirmPassword
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center bg-transparent border-none p-1 cursor-pointer text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  tabIndex={-1}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.confirmPassword && <span className="text-xs text-red-600 dark:text-red-400">{errors.confirmPassword}</span>}
            </label>
            <button
              type="submit"
              disabled={loading}
              className="mt-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 dark:from-purple-400 dark:to-indigo-500 text-white text-base font-semibold cursor-pointer hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 border-none shadow-lg shadow-purple-500/20 dark:shadow-purple-500/10 active:scale-[0.98]"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>
          <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-purple-600 dark:text-purple-400 no-underline font-semibold hover:underline transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
