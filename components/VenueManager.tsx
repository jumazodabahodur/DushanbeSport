'use client'

import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Venue } from '@/types'
import VenueForm, { VenueFormData } from '@/components/VenueForm'

// ── API helpers ────────────────────────────────────────────────────────────

async function fetchVenues(): Promise<Venue[]> {
  const res = await fetch('/api/venues')
  if (!res.ok) throw new Error('Failed to fetch venues')
  return res.json()
}

async function createVenue(data: VenueFormData): Promise<Venue> {
  const res = await fetch('/api/venues', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create venue')
  return res.json()
}

async function updateVenue({ id, data }: { id: number; data: VenueFormData }): Promise<Venue> {
  const res = await fetch(`/api/venues/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update venue')
  return res.json()
}

async function deleteVenue(id: number): Promise<void> {
  const res = await fetch(`/api/venues/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to delete venue')
}

// ── Component ──────────────────────────────────────────────────────────────

export default function VenueManager() {
  const qc = useQueryClient()

  // UI state
  const [formOpen, setFormOpen] = useState(false)
  const [editingVenue, setEditingVenue] = useState<Venue | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Venue | null>(null)
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null)
  const [search, setSearch] = useState('')

  // ── Queries ──
  const { data: venues = [], isLoading, isError } = useQuery<Venue[]>({
    queryKey: ['venues'],
    queryFn: fetchVenues,
  })

  // ── Mutations ──
  const showToast = (msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const invalidate = () => qc.invalidateQueries({ queryKey: ['venues'] })

  const createMut = useMutation({
    mutationFn: createVenue,
    onSuccess: () => { invalidate(); setFormOpen(false); showToast('Venue created successfully!') },
    onError: () => showToast('Failed to create venue.', 'err'),
  })

  const updateMut = useMutation({
    mutationFn: updateVenue,
    onSuccess: () => { invalidate(); setFormOpen(false); setEditingVenue(null); showToast('Venue updated!') },
    onError: () => showToast('Failed to update venue.', 'err'),
  })

  const deleteMut = useMutation({
    mutationFn: deleteVenue,
    onSuccess: () => { invalidate(); setDeleteTarget(null); showToast('Venue deleted.') },
    onError: () => showToast('Failed to delete venue.', 'err'),
  })

  // ── Handlers ──
  const handleOpenCreate = () => { setEditingVenue(null); setFormOpen(true) }
  const handleOpenEdit = (v: Venue) => { setEditingVenue(v); setFormOpen(true) }
  const handleFormClose = () => { setFormOpen(false); setEditingVenue(null) }

  const handleFormSubmit = (data: VenueFormData) => {
    if (editingVenue) {
      updateMut.mutate({ id: editingVenue.id, data })
    } else {
      createMut.mutate(data)
    }
  }

  const isFormSubmitting = createMut.isPending || updateMut.isPending

  const filtered = venues.filter((v) =>
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.address.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">

      {/* ── Header Bar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-zinc-50">Manage Venues</h2>
          <p className="text-xs text-zinc-500 mt-0.5">{venues.length} venues in database</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search venues…"
              className="h-9 w-48 rounded-lg border border-[#27272a] bg-black/40 pl-8 pr-3 text-xs text-zinc-200 placeholder-zinc-600 focus:border-[#22c55e] focus:outline-none transition-colors"
            />
          </div>
          {/* Add button */}
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#22c55e] px-4 text-xs font-bold text-black hover:bg-[#16a34a] active:scale-[0.98] transition-all cursor-pointer shadow-lg shadow-[#22c55e]/15"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            Add New Venue
          </button>
        </div>
      </div>

      {/* ── Loading ── */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl border border-[#27272a] bg-[#18181b] animate-pulse" />
          ))}
        </div>
      )}

      {/* ── Error ── */}
      {isError && (
        <div className="rounded-xl border border-red-900/40 bg-red-950/20 px-5 py-4 flex items-center gap-3">
          <svg className="h-5 w-5 text-red-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p className="text-sm text-red-400">Failed to load venues. Check your connection.</p>
        </div>
      )}

      {/* ── Venue Grid ── */}
      {!isLoading && !isError && (
        <>
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-[#27272a] rounded-xl">
              <svg className="h-10 w-10 text-zinc-700 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <p className="text-zinc-500 font-semibold text-sm">No venues found</p>
              <p className="text-zinc-700 text-xs mt-1">Try a different search or add a new venue.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filtered.map((venue) => (
                <VenueRow
                  key={venue.id}
                  venue={venue}
                  onEdit={() => handleOpenEdit(venue)}
                  onDelete={() => setDeleteTarget(venue)}
                  isDeleting={deleteMut.isPending && deleteTarget?.id === venue.id}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* ── Create / Edit Form Modal ── */}
      <VenueForm
        venue={editingVenue}
        isOpen={formOpen}
        onClose={handleFormClose}
        onSubmit={handleFormSubmit}
        isSubmitting={isFormSubmitting}
      />

      {/* ── Delete Confirmation Modal ── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setDeleteTarget(null)} />
          <div className="relative w-full max-w-sm rounded-2xl border border-[#27272a] bg-[#18181b] p-6 shadow-2xl shadow-black/60">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-950/40 border border-red-900/30 mb-4">
              <svg className="h-6 w-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-zinc-50 mb-1">Delete Venue</h3>
            <p className="text-sm text-zinc-400 mb-5 leading-relaxed">
              Are you sure you want to delete <span className="text-zinc-200 font-semibold">{deleteTarget.name}</span>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 h-9 rounded-lg border border-[#27272a] bg-zinc-900 text-sm font-semibold text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteMut.isPending}
                onClick={() => deleteMut.mutate(deleteTarget.id)}
                className="flex-1 h-9 rounded-lg bg-red-600 text-sm font-bold text-white hover:bg-red-500 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
              >
                {deleteMut.isPending ? (
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast Notification ── */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-[60] flex items-center gap-2.5 rounded-xl border px-4 py-3 shadow-2xl text-sm font-semibold transition-all animate-in slide-in-from-bottom-2 duration-200 ${
          toast.type === 'ok'
            ? 'bg-[#18181b] border-[#22c55e]/30 text-[#22c55e]'
            : 'bg-red-950/80 border-red-900/40 text-red-400'
        }`}>
          {toast.type === 'ok'
            ? <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
            : <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          }
          {toast.msg}
        </div>
      )}
    </div>
  )
}

// ── VenueRow card ──────────────────────────────────────────────────────────

function VenueRow({
  venue,
  onEdit,
  onDelete,
  isDeleting,
}: {
  venue: Venue
  onEdit: () => void
  onDelete: () => void
  isDeleting: boolean
}) {
  return (
    <div className="group flex items-start gap-4 rounded-xl border border-[#27272a] bg-[#18181b] p-4 hover:border-zinc-700 transition-all duration-200">
      {/* Thumbnail */}
      <div className="h-14 w-14 rounded-lg overflow-hidden bg-zinc-900 border border-[#27272a] shrink-0">
        {venue.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={venue.images[0]} alt={venue.name} className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-zinc-700">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-bold text-zinc-100 leading-snug truncate">{venue.name}</p>
          <span className="shrink-0 rounded bg-[#22c55e]/10 border border-[#22c55e]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#22c55e]">
            {venue.priceSomoni} TJS
          </span>
        </div>
        <p className="text-[11px] text-zinc-600 mt-0.5 line-clamp-1">{venue.address}</p>
        <div className="flex items-center gap-3 mt-2 text-[11px] text-zinc-600">
          <span>⏰ {venue.workingHours}</span>
          <span>📍 {venue.lat.toFixed(3)}, {venue.lng.toFixed(3)}</span>
          {venue.availableSlots.length > 0 && (
            <span className="text-[#22c55e]">● {venue.availableSlots.length} slots</span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
        <button
          type="button"
          onClick={onEdit}
          title="Edit venue"
          className="h-7 w-7 rounded-md flex items-center justify-center text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200 transition-colors cursor-pointer"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting}
          title="Delete venue"
          className="h-7 w-7 rounded-md flex items-center justify-center text-zinc-600 hover:bg-red-950/40 hover:text-red-400 transition-colors cursor-pointer disabled:opacity-40"
        >
          {isDeleting
            ? <svg className="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
            : <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          }
        </button>
      </div>
    </div>
  )
}
