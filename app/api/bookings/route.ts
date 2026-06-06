import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken, COOKIE_NAME } from '@/lib/auth'
import { sendBulkMatchAlerts } from '@/lib/notificationService'

export async function GET(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const payload = verifyToken(token)
  if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: payload.userId },
      include: {
        venue: { select: { id: true, name: true, address: true } },
        players: true,
      },
      orderBy: [{ date: 'desc' }, { timeSlot: 'desc' }],
    })

    return NextResponse.json({ bookings })
  } catch (error) {
    console.error('[GET /api/bookings] Error:', error)
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get(COOKIE_NAME)?.value
    const payload = token ? verifyToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { venueId, date, timeSlot, guestName, guestPhone, players } = body

    if (!venueId || !date || !timeSlot || !guestName || !guestPhone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const parsedVenueId = parseInt(venueId, 10)
    if (isNaN(parsedVenueId)) {
      return NextResponse.json({ error: 'Invalid venue ID' }, { status: 400 })
    }

    // 1. Check if the venue exists
    const venue = await prisma.venue.findUnique({
      where: { id: parsedVenueId },
    })

    if (!venue) {
      return NextResponse.json({ error: 'Venue not found' }, { status: 404 })
    }

    // 2. Validate: slot must be in the venue's schedule
    const venueSlots = JSON.parse(venue.availableSlots) as string[]
    if (!venueSlots.includes(timeSlot)) {
      return NextResponse.json({ error: 'This time slot is not available for this venue' }, { status: 400 })
    }

    // 3. Validate: cannot book in the past
    const bookingDateTime = new Date(`${date}T${timeSlot}:00`)
    if (bookingDateTime < new Date()) {
      return NextResponse.json({ error: 'Cannot book a time slot in the past' }, { status: 400 })
    }

    // 4. Check if the slot is already booked for that date/venue
    const existing = await prisma.booking.findUnique({
      where: {
        venueId_date_timeSlot: {
          venueId: parsedVenueId,
          date,
          timeSlot,
        },
      },
    })

    if (existing) {
      return NextResponse.json({ error: 'This slot is already booked' }, { status: 400 })
    }

    const userId = payload.userId

    // 5. Create the Booking record with players
    const booking = await prisma.booking.create({
      data: {
        venueId: parsedVenueId,
        userId,
        date,
        timeSlot,
        guestName,
        guestPhone,
        players: players && players.length > 0
          ? {
              create: players.map((player: { name: string; contact: string }) => ({
                name: player.name,
                contact: player.contact,
              })),
            }
          : undefined,
      },
      include: {
        players: true,
      },
    })

    // 6. Send Telegram notifications to invited players (fire-and-forget)
    if (booking.players.length > 0) {
      sendBulkMatchAlerts(
        booking.players.map((p) => ({ name: p.name, contact: p.contact })),
        {
          venueName: venue.name,
          venueAddress: venue.address,
          date,
          timeSlot,
          organizerName: guestName,
          organizerPhone: guestPhone,
        }
      ).catch((err) => console.error('[NOTIFICATION] Bulk send error:', err))
    }

    return NextResponse.json(booking, { status: 201 })
  } catch (error) {
    console.error('[POST /api/bookings] Error:', error)
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 })
  }
}
