export interface Venue {
  id: number
  name: string
  address: string
  lat: number
  lng: number
  priceSomoni: number
  workingHours: string
  availableSlots: string[]
  images: string[]
  createdAt: Date | string
  updatedAt: Date | string
}

export interface Booking {
  id: number
  venueId: number
  guestName: string
  guestPhone: string
  timeSlot: string
  date: string
  createdAt: Date | string
}

export interface Review {
  id: number
  venueId: number
  userId?: number | null
  guestName: string
  rating: number
  text?: string | null
  videoUrl?: string | null
  createdAt: Date | string
}
