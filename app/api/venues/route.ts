import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const venuesRaw = await prisma.venue.findMany({ orderBy: { id: 'asc' } })
    const venues = venuesRaw.map((venue) => ({
      ...venue,
      availableSlots: JSON.parse(venue.availableSlots) as string[],
      images: JSON.parse(venue.images) as string[],
    }))
    return Response.json(venues)
  } catch (error) {
    console.error('[GET /api/venues] Error:', error)
    return Response.json({ error: 'Failed to fetch venues' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, address, lat, lng, priceSomoni, workingHours, availableSlots, images } = body

    const venue = await prisma.venue.create({
      data: {
        name,
        address,
        lat: Number(lat),
        lng: Number(lng),
        priceSomoni: Number(priceSomoni),
        workingHours,
        availableSlots: JSON.stringify(Array.isArray(availableSlots) ? availableSlots : []),
        images: JSON.stringify(Array.isArray(images) ? images : []),
      },
    })

    return Response.json({
      ...venue,
      availableSlots: JSON.parse(venue.availableSlots),
      images: JSON.parse(venue.images),
    }, { status: 201 })
  } catch (error) {
    console.error('[POST /api/venues] Error:', error)
    return Response.json({ error: 'Failed to create venue' }, { status: 500 })
  }
}
