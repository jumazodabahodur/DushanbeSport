import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const venueId = searchParams.get('venueId')
    const status  = searchParams.get('status')   // null means "all"
    const date    = searchParams.get('date')

    const where: Record<string, unknown> = {}
    if (status)   where.status  = status
    if (venueId)  where.venueId = parseInt(venueId)
    if (date)     where.date    = date

    const games = await prisma.gameRequest.findMany({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      where: where as any,
      include: {
        venue: { select: { id: true, name: true, address: true, images: true } },
        participants: true,
      },
      orderBy: [{ date: 'asc' }, { timeSlot: 'asc' }],
    })

    const result = games.map((g) => ({
      ...g,
      venue: { ...g.venue, images: JSON.parse(g.venue.images as string) as string[] },
      spotsLeft: g.totalPlayers - g.participants.length,
    }))

    return NextResponse.json({ games: result })
  } catch (err) {
    console.error('GET /api/games error:', err)
    return NextResponse.json({ error: 'Failed to fetch games' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('ds_token')?.value
    const payload = token ? verifyToken(token) : null
    if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { venueId, date, timeSlot, totalPlayers, level, note, organizerName, organizerPhone } = body

    if (!venueId || !date || !timeSlot || !totalPlayers || !organizerName || !organizerPhone) {
      return NextResponse.json({ error: 'Заполни все обязательные поля' }, { status: 400 })
    }

    const parsedVenueId   = parseInt(String(venueId))
    const parsedTotal     = parseInt(String(totalPlayers))

    if (isNaN(parsedVenueId) || isNaN(parsedTotal)) {
      return NextResponse.json({ error: 'Неверные данные' }, { status: 400 })
    }
    if (parsedTotal < 2 || parsedTotal > 22) {
      return NextResponse.json({ error: 'Количество игроков: от 2 до 22' }, { status: 400 })
    }

    // Venue must exist
    const venue = await prisma.venue.findUnique({ where: { id: parsedVenueId } })
    if (!venue) {
      return NextResponse.json({ error: 'Площадка не найдена' }, { status: 400 })
    }

    const game = await prisma.gameRequest.create({
      data: {
        venueId:       parsedVenueId,
        organizerId:   payload.userId,
        organizerName: String(organizerName),
        organizerPhone: String(organizerPhone),
        date:          String(date),
        timeSlot:      String(timeSlot),
        totalPlayers:  parsedTotal,
        level:         String(level || 'any'),
        note:          note ? String(note) : null,
        status:        'open',
      },
      include: {
        venue: { select: { id: true, name: true, address: true, images: true } },
        participants: true,
      },
    })

    return NextResponse.json({
      game: {
        ...game,
        venue: { ...game.venue, images: JSON.parse(game.venue.images as string) as string[] },
        spotsLeft: game.totalPlayers,
      },
    }, { status: 201 })
  } catch (err) {
    console.error('POST /api/games error:', err)
    return NextResponse.json({ error: 'Не удалось создать матч' }, { status: 500 })
  }
}
