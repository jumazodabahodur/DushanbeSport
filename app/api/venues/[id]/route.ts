import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function GET(req: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params
    const parsedId = parseInt(id, 10)
    if (isNaN(parsedId)) {
      return Response.json({ error: 'Invalid venue ID' }, { status: 400 })
    }

    const { searchParams } = new URL(req.url)
    const date = searchParams.get('date')

    const venue = await prisma.venue.findUnique({
      where: { id: parsedId },
    })

    if (!venue) {
      return Response.json({ error: 'Venue not found' }, { status: 404 })
    }

    const availableSlots = JSON.parse(venue.availableSlots) as string[]
    const images = JSON.parse(venue.images) as string[]

    let slotsStatus = availableSlots.map(slot => ({
      time: slot,
      isBooked: false,
    }))

    if (date) {
      const bookings = await prisma.booking.findMany({
        where: {
          venueId: parsedId,
          date,
        },
      })

      const bookedSlots = new Set(bookings.map((b: any) => b.timeSlot))

      slotsStatus = availableSlots.map(slot => ({
        time: slot,
        isBooked: bookedSlots.has(slot),
      }))
    }

    return Response.json({
      ...venue,
      availableSlots,
      images,
      slots: slotsStatus,
    })
  } catch (error) {
    console.error('[GET /api/venues/:id] Error:', error)
    return Response.json({ error: 'Failed to fetch venue details' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params
    const parsedId = parseInt(id, 10)
    if (isNaN(parsedId)) {
      return Response.json({ error: 'Invalid venue ID' }, { status: 400 })
    }

    const body = await req.json()
    const { name, address, lat, lng, priceSomoni, workingHours, availableSlots, images } = body

    const venue = await prisma.venue.update({
      where: { id: parsedId },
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
    })
  } catch (error) {
    console.error('[PUT /api/venues/:id] Error:', error)
    return Response.json({ error: 'Failed to update venue' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params
    const parsedId = parseInt(id, 10)
    if (isNaN(parsedId)) {
      return Response.json({ error: 'Invalid venue ID' }, { status: 400 })
    }

    await prisma.venue.delete({ where: { id: parsedId } })
    return Response.json({ success: true })
  } catch (error) {
    console.error('[DELETE /api/venues/:id] Error:', error)
    return Response.json({ error: 'Failed to delete venue' }, { status: 500 })
  }
}
