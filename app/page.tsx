import React from 'react'
import { prisma } from '@/lib/prisma'
import { Venue } from '@/types'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import VenueShowcase from '@/components/VenueShowcase'
import CameraFlightHero from '@/components/hero/CameraFlightHero'
import HomePromo from '@/components/HomePromo'

export const revalidate = 0

export interface TopVenue {
  id: number
  name: string
  address: string
  priceSomoni: number
  images: string[]
  avgRating: number | null
  reviewCount: number
}

export default async function Home() {
  let venues: Venue[] = []
  let topVenues: TopVenue[] = []

  try {
    const rawVenues = await prisma.venue.findMany({
      orderBy: { id: 'asc' },
      include: { reviews: { select: { rating: true } } },
    })

    venues = rawVenues.map((v) => ({
      ...v,
      availableSlots: JSON.parse(v.availableSlots) as string[],
      images: JSON.parse(v.images) as string[],
    }))

    // Top 3 by average review rating (fallback: all venues sorted by id)
    topVenues = rawVenues
      .map((v) => {
        const imgs = JSON.parse(v.images) as string[]
        const avg = v.reviews.length > 0
          ? v.reviews.reduce((s, r) => s + r.rating, 0) / v.reviews.length
          : null
        return { id: v.id, name: v.name, address: v.address, priceSomoni: v.priceSomoni, images: imgs, avgRating: avg, reviewCount: v.reviews.length }
      })
      .sort((a, b) => {
        // Venues with reviews come first, then by avg desc, then by id asc
        if (a.avgRating !== null && b.avgRating !== null) return b.avgRating - a.avgRating
        if (a.avgRating !== null) return -1
        if (b.avgRating !== null) return 1
        return a.id - b.id
      })
      .slice(0, 3)
  } catch (error) {
    console.error('❌ Homepage failed to load database venues:', error)
  }

  return (
    <div className="flex min-h-screen flex-col bg-background selection:bg-accent selection:text-black">
      <Navbar />

      <CameraFlightHero topVenues={topVenues} />

      {/* 🟢 Main Content */}
      <main className="flex-1">
        {/* 🟢 Interactive Venue Showcase Grid (Handles search & booking cards) */}
        <VenueShowcase initialVenues={venues} />

        {/* 🟢 Value Proposition & Promotional Features Section */}
        <HomePromo />
      </main>

      {/* 🟢 Footer */}
      <Footer />
    </div>
  )
}
