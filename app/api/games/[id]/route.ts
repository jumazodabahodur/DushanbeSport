import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

interface Params { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const game = await prisma.gameRequest.findUnique({
    where: { id: parseInt(id) },
    include: {
      venue: { select: { id: true, name: true, address: true, images: true } },
      participants: true,
    },
  })
  if (!game) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  return NextResponse.json({
    game: {
      ...game,
      venue: { ...game.venue, images: JSON.parse(game.venue.images as string) as string[] },
      spotsLeft: game.totalPlayers - game.participants.length,
    },
  })
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const { id } = await params
  const gameId = parseInt(id)

  const game = await prisma.gameRequest.findUnique({ where: { id: gameId } })
  if (!game) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Only organizer can cancel
  const token = req.cookies.get('ds_token')?.value
  if (game.organizerId) {
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const payload = verifyToken(token)
    if (!payload || payload.userId !== game.organizerId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
  }

  await prisma.gameRequest.update({ where: { id: gameId }, data: { status: 'cancelled' } })
  return NextResponse.json({ success: true })
}
