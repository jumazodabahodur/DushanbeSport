import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken, COOKIE_NAME } from '@/lib/auth'

interface RouteContext {
  params: Promise<{ venueId: string }>
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  const token = req.cookies.get(COOKIE_NAME)?.value
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const payload = verifyToken(token)
  if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { venueId } = await params
  const venueIdNum = parseInt(venueId, 10)
  if (isNaN(venueIdNum)) {
    return NextResponse.json({ error: 'Invalid venue ID' }, { status: 400 })
  }

  try {
    await prisma.favorite.deleteMany({
      where: { userId: payload.userId, venueId: venueIdNum },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[DELETE /api/favorites/:venueId] Error:', error)
    return NextResponse.json({ error: 'Failed to remove favorite' }, { status: 500 })
  }
}
