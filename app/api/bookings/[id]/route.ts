import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken, COOKIE_NAME } from '@/lib/auth'

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  const token = req.cookies.get(COOKIE_NAME)?.value
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const payload = verifyToken(token)
  if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const bookingId = parseInt(id, 10)
  if (isNaN(bookingId)) {
    return NextResponse.json({ error: 'Invalid booking ID' }, { status: 400 })
  }

  try {
    const booking = await prisma.booking.findUnique({ where: { id: bookingId } })

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    if (booking.userId !== payload.userId) {
      return NextResponse.json({ error: 'You can only cancel your own bookings' }, { status: 403 })
    }

    // Business rule: cancellation allowed only more than 1 hour before match
    const matchDateTime = new Date(`${booking.date}T${booking.timeSlot}:00`)
    const oneHourFromNow = new Date(Date.now() + 60 * 60 * 1000)

    if (matchDateTime <= oneHourFromNow) {
      return NextResponse.json(
        { error: 'Cannot cancel a booking less than 1 hour before the match' },
        { status: 403 }
      )
    }

    await prisma.booking.delete({ where: { id: bookingId } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[DELETE /api/bookings/:id] Error:', error)
    return NextResponse.json({ error: 'Failed to cancel booking' }, { status: 500 })
  }
}
