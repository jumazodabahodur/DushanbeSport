'use client'

import React, { useState, useEffect } from 'react'
import { Venue } from '@/types'

interface VenueFormProps {
  /** Pass a venue to edit; undefined = create mode */
  venue?: Venue | null
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: VenueFormData) => void
  isSubmitting: boolean
}

export interface VenueFormData {
  name: string
  address: string
  lat: number
  lng: number
  priceSomoni: number
  workingHours: string
  availableSlots: string[]
  images: string[]
}

const EMPTY: VenueFormData = {
  name: '',
  address: '',
  lat: 38.559,
  lng: 68.773,
  priceSomoni: 100,
  workingHours: '08:00 - 23:00',
  availableSlots: [],
  images: [],
}

export default function VenueForm({ venue, isOpen, onClose, onSubmit, isSubmitting }: VenueFormProps) {
  const [form, setForm] = useState<VenueFormData>(EMPTY)
  const [slotsRaw, setSlotsRaw] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [urlInput, setUrlInput] = useState('')

  // Pre-fill when editing
  useEffect(() => {
    if (venue) {
      setForm({
        name: venue.name,
        address: venue.address,
        lat: venue.lat,
        lng: venue.lng,
        priceSomoni: venue.priceSomoni,
        workingHours: venue.workingHours,
        availableSlots: venue.availableSlots,
        images: venue.images,
      })
      setSlotsRaw(venue.availableSlots.join(', '))
      setImages(venue.images)
    } else {
      setForm(EMPTY)
      setSlotsRaw('')
      setImages([])
    }
  }, [venue, isOpen])

  if (!isOpen) return null

  const set = <K extends keyof VenueFormData>(key: K, value: VenueFormData[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) throw new Error('Upload failed')
      const data = await res.json()
      if (data.url) {
        setImages((prev) => [...prev, data.url])
      }
    } catch (err) {
      console.error('File upload error:', err)
      alert('Failed to upload image')
    } finally {
      setUploading(false)
    }
  }

  const handleAddUrl = () => {
    if (!urlInput.trim()) return
    setImages((prev) => [...prev, urlInput.trim()])
    setUrlInput('')
  }

  const handleRemoveImage = (indexToRemove: number) => {
    setImages((prev) => prev.filter((_, i) => i !== indexToRemove))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const slots = slotsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    onSubmit({ ...form, availableSlots: slots, images })
  }

  const isEdit = !!venue

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#27272a] bg-[#18181b] shadow-2xl shadow-black/60">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between bg-[#18181b] border-b border-[#27272a] px-6 py-4">
          <div>
            <span className="inline-block rounded-full bg-[#22c55e]/10 border border-[#22c55e]/20 px-3 py-0.5 text-[10px] font-bold text-[#22c55e] uppercase tracking-widest mb-1">
              {isEdit ? 'Edit Venue' : 'New Venue'}
            </span>
            <h2 className="text-lg font-bold text-zinc-50">
              {isEdit ? `Editing: ${venue?.name}` : 'Add a New Venue'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200 transition-colors cursor-pointer"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">

          {/* Name */}
          <Field label="Venue Name" htmlFor="vf-name">
            <input
              id="vf-name"
              type="text"
              required
              placeholder="e.g. Арена «Сино»"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              className={inputCls}
            />
          </Field>

          {/* Address */}
          <Field label="Address" htmlFor="vf-address">
            <input
              id="vf-address"
              type="text"
              required
              placeholder="e.g. 82-й микрорайон, возле эстакады"
              value={form.address}
              onChange={(e) => set('address', e.target.value)}
              className={inputCls}
            />
          </Field>

          {/* Lat / Lng */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Latitude" htmlFor="vf-lat">
              <input
                id="vf-lat"
                type="number"
                step="0.0001"
                required
                placeholder="38.5815"
                value={form.lat}
                onChange={(e) => set('lat', parseFloat(e.target.value) || 0)}
                className={inputCls}
              />
            </Field>
            <Field label="Longitude" htmlFor="vf-lng">
              <input
                id="vf-lng"
                type="number"
                step="0.0001"
                required
                placeholder="68.7512"
                value={form.lng}
                onChange={(e) => set('lng', parseFloat(e.target.value) || 0)}
                className={inputCls}
              />
            </Field>
          </div>

          {/* Price / Working Hours */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Price (TJS/hr)" htmlFor="vf-price">
              <input
                id="vf-price"
                type="number"
                min="0"
                required
                placeholder="150"
                value={form.priceSomoni}
                onChange={(e) => set('priceSomoni', parseInt(e.target.value) || 0)}
                className={inputCls}
              />
            </Field>
            <Field label="Working Hours" htmlFor="vf-hours">
              <input
                id="vf-hours"
                type="text"
                required
                placeholder="08:00 - 23:00"
                value={form.workingHours}
                onChange={(e) => set('workingHours', e.target.value)}
                className={inputCls}
              />
            </Field>
          </div>

          {/* Available Slots */}
          <Field
            label="Available Slots"
            htmlFor="vf-slots"
            hint="Comma-separated — e.g. 18:00, 19:00, 21:00"
          >
            <input
              id="vf-slots"
              type="text"
              placeholder="18:00, 19:00, 21:00"
              value={slotsRaw}
              onChange={(e) => setSlotsRaw(e.target.value)}
              className={inputCls}
            />
          </Field>

          {/* Images */}
          <div>
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block mb-1.5">
              Venue Images
            </span>
            
            {/* File Upload Zone */}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              id="vf-file-upload"
            />
            <label
              htmlFor="vf-file-upload"
              className="flex flex-col items-center justify-center border-2 border-dashed border-[#27272a] rounded-xl py-6 px-4 bg-black/20 hover:border-[#22c55e] hover:bg-[#22c55e]/5 transition-all cursor-pointer text-center group"
            >
              {uploading ? (
                <svg className="h-6 w-6 animate-spin text-[#22c55e] mb-2" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="h-6 w-6 text-zinc-500 group-hover:text-[#22c55e] mb-2 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              )}
              <span className="text-xs font-bold text-zinc-300 group-hover:text-[#22c55e] transition-colors">
                {uploading ? 'Uploading image...' : 'Upload Image from Computer'}
              </span>
              <span className="text-[10px] text-zinc-600 mt-1">Supports JPG, PNG, GIF, WebP (max 4MB)</span>
            </label>

            {/* Manual URL Input */}
            <div className="flex gap-2 mt-3">
              <input
                type="text"
                placeholder="Or paste external image URL..."
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="flex-1 h-10 rounded-lg border border-[#27272a] bg-black/40 px-3 text-xs text-zinc-200 placeholder-zinc-600 focus:border-[#22c55e] focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={handleAddUrl}
                className="h-10 rounded-lg border border-[#27272a] bg-zinc-900 px-4 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-zinc-200 transition-colors cursor-pointer"
              >
                Add URL
              </button>
            </div>

            {/* Thumbnail Preview Grid */}
            {images.length > 0 && (
              <div className="grid grid-cols-4 gap-2 mt-4">
                {images.map((imgUrl, idx) => (
                  <div key={idx} className="relative group aspect-square rounded-lg border border-[#27272a] bg-zinc-900 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imgUrl} alt={`Uploaded ${idx}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute inset-0 bg-red-950/80 text-red-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150 cursor-pointer"
                      title="Delete Image"
                    >
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-10 rounded-lg border border-[#27272a] bg-zinc-900 text-sm font-semibold text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 h-10 rounded-lg bg-[#22c55e] text-sm font-bold text-black hover:bg-[#16a34a] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-[#22c55e]/10"
            >
              {isSubmitting ? (
                <>
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Saving…
                </>
              ) : isEdit ? 'Save Changes' : 'Create Venue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Helpers ────────────────────────────────────────────────────────────────

const inputCls =
  'w-full h-10 rounded-lg border border-[#27272a] bg-black/40 px-3 text-sm text-zinc-100 placeholder-zinc-600 focus:border-[#22c55e] focus:outline-none focus:ring-1 focus:ring-[#22c55e]/25 transition-colors'

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string
  htmlFor: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label htmlFor={htmlFor} className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
          {label}
        </label>
        {hint && <span className="text-[10px] text-zinc-600">{hint}</span>}
      </div>
      {children}
    </div>
  )
}
