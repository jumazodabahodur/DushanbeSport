import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken, COOKIE_NAME } from '@/lib/auth'

function getUserId(req: NextRequest): number | null {
  const token = req.cookies.get(COOKIE_NAME)?.value
  if (!token) return null
  const payload = verifyToken(token)
  return payload?.userId ?? null
}

export async function GET(req: NextRequest) {
  try {
    const userId = getUserId(req)
    if (!userId) return NextResponse.json({ venueIds: [], venues: [] })

    const { searchParams } = new URL(req.url)
    const includeFull = searchParams.get('include') === 'venue'

    if (includeFull) {
      const rows = await prisma.favorite.findMany({
        where: { userId },
        orderBy: { id: 'desc' },
        include: {
          venue: {
            select: { id: true, name: true, address: true, priceSomoni: true, images: true },
          },
        },
      })
      const venueIds = rows.map((r) => r.venueId)
      const venues = rows.map((r) => ({
        id: r.venue.id,
        name: r.venue.name,
        address: r.venue.address,
        priceSomoni: r.venue.priceSomoni,
        images: JSON.parse(r.venue.images) as string[],
      }))
      return NextResponse.json({ venueIds, venues })
    }

    const rows = await prisma.favorite.findMany({
      where: { userId },
      select: { venueId: true },
    })
    return NextResponse.json({ venueIds: rows.map((r) => r.venueId), venues: [] })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('[GET /api/favorites]', msg)
    return NextResponse.json({ venueIds: [], venues: [], _error: msg })
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = getUserId(req)
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const venueId = Number(body?.venueId)
    if (!venueId || isNaN(venueId)) {
      return NextResponse.json({ error: 'venueId required' }, { status: 400 })
    }

    // Skip if already exists
    const existing = await prisma.favorite.findFirst({
      where: { userId, venueId },
      select: { id: true },
    })
    if (!existing) {
      await prisma.favorite.create({ data: { userId, venueId } })
    }

    return NextResponse.json({ success: true })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    const code = (err as Record<string, unknown>)?.code
    console.error('[POST /api/favorites]', msg, code)
    return NextResponse.json({ error: msg, code }, { status: 500 })
  }
}
