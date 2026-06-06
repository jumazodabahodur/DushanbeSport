export interface Venue {
  id: number
  name: string
  address: string
  lat: number
  lng: number
  priceSomoni: number
  workingHours: string
  phone: string
  surface: string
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

export interface GameParticipant {
  id: number
  gameId: number
  userId?: number | null
  name: string
  phone: string
  joinedAt: Date | string
}

export interface GameRequest {
  id: number
  venueId: number
  venue?: { id: number; name: string; address: string; images: string[] }
  organizerId?: number | null
  organizerName: string
  organizerPhone: string
  date: string
  timeSlot: string
  totalPlayers: number
  level: string
  note?: string | null
  status: string
  createdAt: Date | string
  participants: GameParticipant[]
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
