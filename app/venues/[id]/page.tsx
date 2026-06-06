import React from 'react'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { Venue } from '@/types'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import VenueDetailsShowcase from '@/components/VenueDetailsShowcase'
import VenueOpenGames from '@/components/VenueOpenGames'

interface PageProps {
  params: Promise<{ id: string }>
}

export const revalidate = 0 // Disable cache to always reflect real-time updates

export default async function VenueDetailsPage({ params }: PageProps) {
  // Await params per Next.js App Router rules
  const { id } = await params
  const parsedId = parseInt(id, 10)

  if (isNaN(parsedId)) {
    return notFound()
  }

  // 1. Fetch the exact venue from the SQLite database
  let venue: Venue | null = null
  try {
    const rawVenue = await prisma.venue.findUnique({
      where: { id: parsedId },
    })

    if (!rawVenue) {
      return notFound()
    }

    // Deserialize database strings into arrays
    venue = {
      ...rawVenue,
      availableSlots: JSON.parse(rawVenue.availableSlots) as string[],
      images: JSON.parse(rawVenue.images) as string[],
    }
  } catch (error) {
    console.error(`❌ Failed to fetch details for venue ${parsedId}:`, error)
    return notFound()
  }

  return (
    <div className="flex min-h-screen flex-col bg-background selection:bg-accent selection:text-black">
      {/* Navbar */}
      <Navbar />

      {/* Main Details Showcase */}
      <main className="flex-1">
        <VenueDetailsShowcase venue={venue} />
        <VenueOpenGames venueId={parsedId} venueName={venue.name} />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}
