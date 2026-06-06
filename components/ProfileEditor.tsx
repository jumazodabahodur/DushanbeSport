'use client'

import React, { useState, useRef } from 'react'
import { AuthUser } from './AuthContext'

interface ProfileEditorProps {
  user: AuthUser
  onUpdate?: (user: AuthUser) => void
}

interface FormData {
  name: string
  email: string
  phone: string
  bio: string
  location: string
}


interface StatCardProps {
  icon: React.ReactNode
  label: string
  value: string
  color: string
}

function StatCard({ icon, label, value, color }: StatCardProps) {
  return (
    <div className="rounded-xl border border-surface-border bg-surface p-4 flex items-center gap-4 hover:border-zinc-700 transition-colors">
      <div className={`h-12 w-12 rounded-xl ${color} flex items-center justify-center shrink-0`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-zinc-50">{value}</p>
        <p className="text-xs text-zinc-500">{label}</p>
      </div>
    </div>
  )
}

export default function ProfileEditor({ user, onUpdate }: ProfileEditorProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'preferences'>('profile')
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user.avatar || null)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [stats, setStats] = useState({ bookings: 0, hours: 0, venues: 0 })

  React.useEffect(() => {
    fetch('/api/bookings')
      .then((r) => r.json())
      .then((data) => {
        const bookings: Array<{ venue: { id: number } }> = data.bookings ?? []
        const uniqueVenues = new Set(bookings.map((b) => b.venue.id)).size
        setStats({ bookings: bookings.length, hours: bookings.length, venues: uniqueVenues })
      })
      .catch(() => {})
  }, [])

  const [formData, setFormData] = useState<FormData>({
    name: user.name || '',
    email: user.email || '',
    phone: user.phone || '',
    bio: '',
    location: 'Dushanbe, Tajikistan'
  })

  const [securityData, setSecurityData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const [notifications, setNotifications] = useState({
    emailBookings: true,
    emailPromotions: false,
    smsReminders: true,
    pushNotifications: true
  })

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB')
      return
    }

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error('Upload failed')
      }

      const data = await response.json()
      setAvatarUrl(data.url)
    } catch (error) {
      alert('Failed to upload image. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSecurityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setSecurityData(prev => ({ ...prev, [name]: value }))
  }

  const handleSaveProfile = async () => {
    setIsSaving(true)
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formData.name, phone: formData.phone }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save profile')

      const updatedUser: AuthUser = {
        ...user,
        name: data.user.name,
        email: data.user.email,
        phone: data.user.phone,
        avatar: avatarUrl || undefined,
        initials: data.user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2),
      }
      setIsEditing(false)
      onUpdate?.(updatedUser)
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to save profile')
    } finally {
      setIsSaving(false)
    }
  }

  const handleSavePassword = async () => {
    if (securityData.newPassword !== securityData.confirmPassword) {
      alert('Passwords do not match')
      return
    }
    if (securityData.newPassword.length < 8) {
      alert('New password must be at least 8 characters')
      return
    }
    setIsSaving(true)
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: securityData.currentPassword,
          newPassword: securityData.newPassword,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update password')
      setSecurityData({ currentPassword: '', newPassword: '', confirmPassword: '' })
      alert('Password updated successfully')
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to update password')
    } finally {
      setIsSaving(false)
    }
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-surface-border bg-linear-to-br from-surface to-zinc-900">
        <div className="absolute inset-0 bg-linear-to-br from-accent/5 via-transparent to-transparent" />
        <div className="relative p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="relative group">
              <div 
                onClick={handleAvatarClick}
                className="relative h-24 w-24 rounded-2xl bg-accent flex items-center justify-center text-3xl font-bold text-black shadow-xl shadow-accent/20 cursor-pointer overflow-hidden transition-transform group-hover:scale-105"
              >
                {isUploading ? (
                  <svg className="h-8 w-8 animate-spin text-black/60" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  getInitials(formData.name)
                )}
              </div>
              <button 
                onClick={handleAvatarClick}
                disabled={isUploading}
                className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-zinc-800 border border-surface-border flex items-center justify-center text-zinc-400 hover:text-accent hover:border-accent/50 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </div>

            <div className="flex-1 min-w-0">
              <h2 className="text-2xl font-bold text-zinc-50 mb-1">{formData.name}</h2>
              <p className="text-zinc-400 mb-3">{formData.email}</p>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Active Member
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 border border-accent/20 px-3 py-1 text-xs font-medium text-accent">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  </svg>
                  {formData.location}
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsEditing(!isEditing)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                isEditing ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700' : 'bg-accent text-black hover:bg-accent-hover'
              }`}
            >
              {isEditing ? (
                <><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>Cancel</>
              ) : (
                <><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>Edit Profile</>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-8 pb-8">
          <StatCard icon={<svg className="h-6 w-6 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>} label="Bookings" value={String(stats.bookings)} color="bg-accent/10" />
          <StatCard icon={<svg className="h-6 w-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} label="Hours Played" value={String(stats.hours)} color="bg-blue-500/10" />
          <StatCard icon={<svg className="h-6 w-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>} label="Venues Visited" value={String(stats.venues)} color="bg-purple-500/10" />
          <StatCard icon={<svg className="h-6 w-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} label="Member Since" value={new Date(user.createdAt ?? Date.now()).getFullYear().toString()} color="bg-emerald-500/10" />
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 rounded-xl bg-surface border border-surface-border">
        {[
          { key: 'profile', label: 'Personal Info', icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg> },
          { key: 'security', label: 'Security', icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg> },
          { key: 'preferences', label: 'Preferences', icon: <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg> },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as typeof activeTab)} className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${activeTab === tab.key ? 'bg-accent text-black shadow-lg shadow-accent/20' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'}`}>
            {tab.icon}{tab.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-surface-border bg-surface p-6">
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-zinc-50">Personal Information</h3>
              {isEditing && <span className="text-xs text-zinc-500">Editing mode enabled</span>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Full Name</label>
                {isEditing ? (
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full h-11 rounded-xl border border-surface-border bg-black/30 px-4 text-sm text-zinc-50 placeholder-zinc-600 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-colors" placeholder="Enter your full name" />
                ) : (
                  <div className="h-11 rounded-xl border border-surface-border bg-black/20 px-4 flex items-center text-sm text-zinc-300">{formData.name}</div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Email Address</label>
                {isEditing ? (
                  <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full h-11 rounded-xl border border-surface-border bg-black/30 px-4 text-sm text-zinc-50 placeholder-zinc-600 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-colors" placeholder="Enter your email" />
                ) : (
                  <div className="h-11 rounded-xl border border-surface-border bg-black/20 px-4 flex items-center text-sm text-zinc-300">{formData.email}</div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Phone Number</label>
                {isEditing ? (
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-zinc-500">+992</span>
                    <input type="tel" name="phone" value={formData.phone.replace('+992', '').trim()} onChange={(e) => setFormData(prev => ({ ...prev, phone: '+992 ' + e.target.value }))} className="w-full h-11 rounded-xl border border-surface-border bg-black/30 pl-14 pr-4 text-sm text-zinc-50 placeholder-zinc-600 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-colors" placeholder="XX XXX XXXX" />
                  </div>
                ) : (
                  <div className="h-11 rounded-xl border border-surface-border bg-black/20 px-4 flex items-center text-sm text-zinc-300">{formData.phone || '+992 – – – – –'}</div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Location</label>
                {isEditing ? (
                  <input type="text" name="location" value={formData.location} onChange={handleInputChange} className="w-full h-11 rounded-xl border border-surface-border bg-black/30 px-4 text-sm text-zinc-50 placeholder-zinc-600 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-colors" placeholder="Enter your location" />
                ) : (
                  <div className="h-11 rounded-xl border border-surface-border bg-black/20 px-4 flex items-center text-sm text-zinc-300">{formData.location}</div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Bio</label>
              {isEditing ? (
                <textarea name="bio" value={formData.bio} onChange={handleInputChange} rows={3} className="w-full rounded-xl border border-surface-border bg-black/30 px-4 py-3 text-sm text-zinc-50 placeholder-zinc-600 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-colors resize-none" placeholder="Tell us about yourself..." />
              ) : (
                <div className="w-full rounded-xl border border-surface-border bg-black/20 px-4 py-3 text-sm text-zinc-300 min-h-20">{formData.bio || 'No bio added yet.'}</div>
              )}
            </div>

            {isEditing && (
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-border">
                <button onClick={() => setIsEditing(false)} className="px-5 py-2.5 rounded-xl text-sm font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 transition-all cursor-pointer">Cancel</button>
                <button onClick={handleSaveProfile} disabled={isSaving} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-sm font-bold text-black hover:bg-accent-hover transition-all cursor-pointer disabled:opacity-50">
                  {isSaving ? <><svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Saving...</> : <><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>Save Changes</>}
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-zinc-50">Security Settings</h3>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Current Password</label>
                  <input type="password" name="currentPassword" value={securityData.currentPassword} onChange={handleSecurityChange} className="w-full h-11 rounded-xl border border-surface-border bg-black/30 px-4 text-sm text-zinc-50 placeholder-zinc-600 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-colors" placeholder="Enter current password" />
                </div>
                <div />
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">New Password</label>
                  <input type="password" name="newPassword" value={securityData.newPassword} onChange={handleSecurityChange} className="w-full h-11 rounded-xl border border-surface-border bg-black/30 px-4 text-sm text-zinc-50 placeholder-zinc-600 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-colors" placeholder="Enter new password" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Confirm Password</label>
                  <input type="password" name="confirmPassword" value={securityData.confirmPassword} onChange={handleSecurityChange} className="w-full h-11 rounded-xl border border-surface-border bg-black/30 px-4 text-sm text-zinc-50 placeholder-zinc-600 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-colors" placeholder="Confirm new password" />
                </div>
              </div>
              <div className="flex items-center justify-end pt-2">
                <button onClick={handleSavePassword} disabled={isSaving || !securityData.currentPassword || !securityData.newPassword || !securityData.confirmPassword} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-sm font-bold text-black hover:bg-accent-hover transition-all cursor-pointer disabled:opacity-50">Update Password</button>
              </div>
            </div>

            <div className="pt-6 border-t border-surface-border">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-zinc-50">Two-Factor Authentication</h4>
                  <p className="text-xs text-zinc-500 mt-1">Add an extra layer of security to your account</p>
                </div>
                <button className="px-4 py-2 rounded-lg border border-surface-border text-sm font-medium text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-all cursor-pointer">Enable 2FA</button>
              </div>
            </div>

            <div className="pt-6 border-t border-surface-border">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-zinc-50">Active Sessions</h4>
                  <p className="text-xs text-zinc-500 mt-1">Manage your active sessions across devices</p>
                </div>
                <button className="px-4 py-2 rounded-lg border border-red-500/30 text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all cursor-pointer">Log Out All</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'preferences' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-zinc-50">Notification Preferences</h3>

            <div className="space-y-4">
              {[
                { key: 'emailBookings', label: 'Booking Confirmations', description: 'Receive email confirmations for your bookings', icon: <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg> },
                { key: 'emailPromotions', label: 'Promotions & Offers', description: 'Get notified about special deals and new venues', icon: <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" /></svg> },
                { key: 'smsReminders', label: 'SMS Reminders', description: 'Get text reminders before your booked sessions', icon: <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg> },
                { key: 'pushNotifications', label: 'Push Notifications', description: 'Browser notifications for important updates', icon: <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg> },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-4 rounded-xl border border-surface-border bg-black/10 hover:border-zinc-700 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400">{item.icon}</div>
                    <div>
                      <h4 className="text-sm font-semibold text-zinc-50">{item.label}</h4>
                      <p className="text-xs text-zinc-500">{item.description}</p>
                    </div>
                  </div>
                  <button onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof notifications] }))} className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer ${notifications[item.key as keyof typeof notifications] ? 'bg-accent' : 'bg-zinc-700'}`}>
                    <span className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white transition-transform ${notifications[item.key as keyof typeof notifications] ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-surface-border">
              <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-sm font-bold text-black hover:bg-accent-hover transition-all cursor-pointer">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                Save Preferences
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center shrink-0">
            <svg className="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-red-400 mb-1">Danger Zone</h3>
            <p className="text-xs text-zinc-500 mb-4">Once you delete your account, there is no going back. Please be certain.</p>
            <button className="px-4 py-2 rounded-lg border border-red-500/30 text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all cursor-pointer">
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
