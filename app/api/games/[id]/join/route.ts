import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

interface Params { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, { params }: Params) {
  const token = req.cookies.get('ds_token')?.value
  const authPayload = token ? verifyToken(token) : null
  if (!authPayload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const gameId = parseInt(id)
  const { name, phone } = await req.json()

  if (!name || !phone) {
    return NextResponse.json({ error: 'Name and phone are required' }, { status: 400 })
  }

  const game = await prisma.gameRequest.findUnique({
    where: { id: gameId },
    include: { participants: true },
  })
  if (!game) return NextResponse.json({ error: 'Game not found' }, { status: 404 })
  if (game.status !== 'open') return NextResponse.json({ error: 'Game is not open' }, { status: 400 })

  const spotsLeft = game.totalPlayers - game.participants.length
  if (spotsLeft <= 0) return NextResponse.json({ error: 'Game is full' }, { status: 400 })

  const participant = await prisma.gameParticipant.create({
    data: { gameId, userId: authPayload.userId, name, phone },
  })

  // Auto-close when full
  const newSpotsLeft = spotsLeft - 1
  if (newSpotsLeft === 0) {
    await prisma.gameRequest.update({ where: { id: gameId }, data: { status: 'full' } })
  }

  return NextResponse.json({ participant, spotsLeft: newSpotsLeft }, { status: 201 })
}
