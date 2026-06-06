import React from 'react'
import { prisma } from '@/lib/prisma'
import { Venue } from '@/types'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import VenuesListShowcase from '@/components/VenuesListShowcase'
import MouseSpotlight from '@/components/MouseSpotlight'

export const revalidate = 0

export const metadata = {
  title: 'Venues List – DushanbeSports',
  description: 'Browse all premium football and sports venues available for booking across Dushanbe.',
}

export default async function VenuesPage() {
  let venues: Venue[] = []
  try {
    const rawVenues = await prisma.venue.findMany({ orderBy: { id: 'asc' } })
    venues = rawVenues.map((v) => ({
      ...v,
      availableSlots: JSON.parse(v.availableSlots) as string[],
      images: JSON.parse(v.images) as string[],
    }))
  } catch (error) {
    console.error('❌ Venues page failed to load:', error)
  }

  return (
    <div className="flex min-h-screen flex-col bg-background selection:bg-accent selection:text-black relative overflow-hidden">
      {/* Зелёный лазерный фон */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {/* Интерактивный свет следящий за мышкой */}
        <MouseSpotlight />
        
        {/* Лазерные лучи */}
        <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-[#00FF66]/40 to-transparent transform rotate-12 blur-sm animate-pulse" />
        <div className="absolute top-0 left-1/2 w-px h-full bg-gradient-to-b from-transparent via-[#00FF66]/30 to-transparent transform -rotate-6 blur-sm animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-0 left-3/4 w-px h-full bg-gradient-to-b from-transparent via-[#00FF66]/50 to-transparent transform rotate-3 blur-sm animate-pulse" style={{ animationDelay: '0.5s' }} />
        <div className="absolute top-0 right-1/4 w-px h-full bg-gradient-to-b from-transparent via-[#00FF66]/35 to-transparent transform -rotate-12 blur-sm animate-pulse" style={{ animationDelay: '1.5s' }} />
        
        {/* Горизонтальные лазерные линии */}
        <div className="absolute top-1/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#00FF66]/20 to-transparent animate-pulse" style={{ animationDelay: '0.3s' }} />
        <div className="absolute top-2/3 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#00FF66]/25 to-transparent animate-pulse" style={{ animationDelay: '0.8s' }} />
        
        {/* Радиальное свечение */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-[#00FF66]/5 blur-[150px] animate-pulse" style={{ animationDelay: '0.5s' }} />
        
        {/* Scanline эффект */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#00FF66]/60 to-transparent animate-[scan_4s_ease-in-out_infinite]" />
      </div>

      <Navbar />
      <main className="flex-1 relative z-10">
        <VenuesListShowcase venues={venues} />
      </main>
      <Footer />
    </div>
  )
}
