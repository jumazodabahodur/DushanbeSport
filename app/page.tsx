import React from 'react'
import { prisma } from '@/lib/prisma'
import { Venue } from '@/types'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import VenueShowcase from '@/components/VenueShowcase'
import CameraFlightHero from '@/components/hero/CameraFlightHero'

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
        <section className="bg-zinc-50 dark:bg-black py-24 px-6 sm:px-8 border-t border-surface-border">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Feature Box 1: Team Management App (Takes 2 columns on medium screens) */}
              <div className="relative overflow-hidden rounded-2xl border border-surface-border bg-gradient-to-br from-surface to-zinc-100/40 dark:to-zinc-900/40 p-8 md:col-span-2 flex flex-col justify-between min-h-[260px] group transition-all duration-300 hover:border-zinc-300 dark:hover:border-zinc-800">
                <div className="absolute inset-0 bg-gradient-to-r from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative">
                  <span className="text-xs font-bold text-accent uppercase tracking-widest">Mobile App</span>
                  <h3 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight mt-2 mb-3">
                    Manage your team&apos;s matches seamlessly
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-lg">
                    The DushanbeSports app lets you track bookings, split payments, and invite teammates with a single tap. Available on iOS and Android.
                  </p>
                </div>

                <div className="relative flex flex-wrap gap-3 mt-8">
                  {/* App Store Button */}
                  <a
                    href="#download"
                    className="inline-flex h-11 items-center gap-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-surface-border px-5 text-sm font-semibold text-zinc-700 dark:text-zinc-200 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-black dark:hover:text-white"
                  >
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.22.67-2.94 1.5-.63.73-1.18 1.87-1.03 2.98.66.05 2.32-.61 2.98-1.42z" />
                    </svg>
                    <span>App Store</span>
                  </a>

                  {/* Google Play Button */}
                  <a
                    href="#download"
                    className="inline-flex h-11 items-center gap-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-surface-border px-5 text-sm font-semibold text-zinc-700 dark:text-zinc-200 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-black dark:hover:text-white"
                  >
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M5 3.25A1.25 1.25 0 003.75 4.5v15A1.25 1.25 0 005 20.75h14A1.25 1.25 0 0020.25 19.5v-15A1.25 1.25 0 0019 3.25H5zm2.75 4.5a.75.75 0 01.75.75v1h1a.75.75 0 010 1.5h-1v1a.75.75 0 01-1.5 0v-1h-1a.75.75 0 010-1.5h1v-1a.75.75 0 01.75-.75zm4.846 1.838a1.5 1.5 0 011.908 0l2.5 1.875a1.5 1.5 0 010 2.4l-2.5 1.875a1.5 1.5 0 01-1.908 0l-2.5-1.875a1.5 1.5 0 010-2.4l2.5-1.875zm.904 1.2l-1.6 1.2 1.6 1.2 1.6-1.2-1.6-1.2z" />
                    </svg>
                    <span>Google Play</span>
                  </a>
                </div>
              </div>

              {/* Feature Box 2: Social Proof (Takes 1 column) */}
              <div className="rounded-2xl border border-surface-border bg-gradient-to-br from-surface to-zinc-100/40 dark:to-zinc-900/40 p-8 flex flex-col justify-between min-h-[260px] transition-all duration-300 hover:border-zinc-300 dark:hover:border-zinc-800">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent border border-accent/10">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>

                <div>
                  <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 tracking-tight mt-6 mb-2">
                    Trusted by 2,000+ Players
                  </h4>
                  <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Join the most active sports community in Tajikistan's capital. Secure, fast, and instant stadium rentals.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-semibold text-accent mt-4">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent animate-ping" />
                  <span>243 stadium matches booked today</span>
                </div>
              </div>

            </div>
          </div>
        </section>
      </main>

      {/* 🟢 Footer */}
      <Footer />
    </div>
  )
}
