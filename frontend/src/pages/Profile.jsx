import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Camera, Save, Loader2, User, Mail, MapPin, Phone, FileText } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user, token, updateUser, logout } = useAuth()
  const navigate = useNavigate()
  const fileRef = useRef(null)
  const [form, setForm] = useState({ name: '', bio: '', phone: '', location: '' })
  const [avatar, setAvatar] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    if (!user) return
    setForm({ name: user.name || '', bio: user.bio || '', phone: user.phone || '', location: user.location || '' })
    setAvatar(user.avatar || null)
  }, [user])

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const handleAvatarSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Please select an image file' })
      return
    }
    setAvatarPreview(URL.createObjectURL(file))

    const fd = new FormData()
    fd.append('avatar', file)
    setUploading(true)
    setMessage(null)

    fetch('/api/profile/avatar', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    })
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          updateUser(data.user)
          setAvatar(data.user.avatar)
        }
      })
      .catch(() => setMessage({ type: 'error', text: 'Failed to upload avatar' }))
      .finally(() => {
        setUploading(false)
        setAvatarPreview(null)
      })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      updateUser(data.user)
      setMessage({ type: 'success', text: 'Profile updated successfully' })
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  const avatarSrc = avatarPreview || (avatar ? avatar : null)

  return (
    <div className="min-h-svh flex flex-col bg-gradient-to-br from-purple-600/5 via-indigo-600/5 to-blue-500/5 dark:from-[#0f0a1a] dark:via-[#130b24] dark:to-[#0d1117]">
      <header className="flex items-center gap-3 px-6 sm:px-8 py-4 border-b border-gray-200/70 dark:border-gray-700/30 bg-white/80 dark:bg-[#1a1b26]/80 backdrop-blur-xl">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors bg-transparent border-none cursor-pointer"
        >
          <ArrowLeft size={18} />
          <span className="hidden sm:inline">Back</span>
        </button>
        <div className="size-9 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 dark:from-purple-400 dark:to-indigo-500 flex items-center justify-center shadow-md shadow-purple-500/20">
          <User className="text-white" size={18} />
        </div>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 m-0">Profile</h1>
      </header>

      <main className="flex-1 p-6 sm:p-8 max-w-2xl w-full mx-auto box-border">
        <div className="animate-[fadeIn_0.5s_ease-out] space-y-6">
          <div className="rounded-2xl border border-gray-200 dark:border-gray-700/30 bg-white/80 dark:bg-[#1a1b26]/80 backdrop-blur-sm p-6 sm:p-8">
            <div className="flex flex-col items-center mb-8">
              <div className="relative group mb-4">
                <div className="size-24 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 dark:from-purple-400 dark:to-indigo-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-purple-500/20 overflow-hidden">
                  {avatarSrc ? (
                    <img src={avatarSrc} alt="" className="size-full object-cover" />
                  ) : (
                    (user?.name?.charAt(0)?.toUpperCase() || 'U')
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="absolute bottom-0 right-0 size-9 rounded-full bg-purple-500 dark:bg-purple-400 text-white flex items-center justify-center border-2 border-white dark:border-[#1a1b26] cursor-pointer hover:bg-purple-600 dark:hover:bg-purple-500 transition-colors disabled:opacity-60"
                >
                  {uploading ? <Loader2 size={16} className="animate-spin" /> : <Camera size={16} />}
                </button>
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarSelect} />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{user?.name}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
            </div>

            {message && (
              <div className={`mb-6 px-4 py-3 rounded-xl text-sm text-center backdrop-blur-sm ${
                message.type === 'success'
                  ? 'bg-green-50/80 dark:bg-[#0a3a0a]/80 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-900/60'
                  : 'bg-red-50/80 dark:bg-[#450a0a]/80 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60'
              }`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Full name
                  <div className="relative flex items-center">
                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none" />
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      placeholder="Your name"
                      className="w-full pl-9 pr-3.5 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm placeholder:text-gray-400 dark:placeholder:text-gray-600 bg-white/60 dark:bg-[#16171d]/60 text-gray-900 dark:text-gray-100 outline-none transition-all duration-200 focus:border-purple-500 dark:focus:border-purple-400 focus:ring-3 focus:ring-purple-500/15 backdrop-blur-sm"
                    />
                  </div>
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Email
                  <div className="relative flex items-center">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none" />
                    <input
                      type="email"
                      value={user?.email || ''}
                      disabled
                      className="w-full pl-9 pr-3.5 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm bg-gray-100/60 dark:bg-[#11121a]/60 text-gray-500 dark:text-gray-500 outline-none cursor-not-allowed"
                    />
                  </div>
                </label>
              </div>

              <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                Bio
                <div className="relative flex items-start">
                  <FileText size={16} className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500 pointer-events-none" />
                  <textarea
                    value={form.bio}
                    onChange={(e) => handleChange('bio', e.target.value)}
                    placeholder="Tell us about yourself"
                    rows={3}
                    className="w-full pl-9 pr-3.5 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm placeholder:text-gray-400 dark:placeholder:text-gray-600 bg-white/60 dark:bg-[#16171d]/60 text-gray-900 dark:text-gray-100 outline-none transition-all duration-200 focus:border-purple-500 dark:focus:border-purple-400 focus:ring-3 focus:ring-purple-500/15 backdrop-blur-sm resize-none"
                  />
                </div>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Phone
                  <div className="relative flex items-center">
                    <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none" />
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="+1 (555) 123-4567"
                      className="w-full pl-9 pr-3.5 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm placeholder:text-gray-400 dark:placeholder:text-gray-600 bg-white/60 dark:bg-[#16171d]/60 text-gray-900 dark:text-gray-100 outline-none transition-all duration-200 focus:border-purple-500 dark:focus:border-purple-400 focus:ring-3 focus:ring-purple-500/15 backdrop-blur-sm"
                    />
                  </div>
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Location
                  <div className="relative flex items-center">
                    <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none" />
                    <input
                      type="text"
                      value={form.location}
                      onChange={(e) => handleChange('location', e.target.value)}
                      placeholder="New York, USA"
                      className="w-full pl-9 pr-3.5 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm placeholder:text-gray-400 dark:placeholder:text-gray-600 bg-white/60 dark:bg-[#16171d]/60 text-gray-900 dark:text-gray-100 outline-none transition-all duration-200 focus:border-purple-500 dark:focus:border-purple-400 focus:ring-3 focus:ring-purple-500/15 backdrop-blur-sm"
                    />
                  </div>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 dark:from-purple-400 dark:to-indigo-500 text-white text-base font-semibold cursor-pointer hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 border-none shadow-lg shadow-purple-500/20 active:scale-[0.98]"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                {loading ? 'Saving...' : 'Save changes'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}
