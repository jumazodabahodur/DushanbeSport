import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const count = await prisma.favorite.count()
    const userCount = await prisma.user.count()
    const venueCount = await prisma.venue.count()
    return NextResponse.json({
      ok: true,
      favoriteCount: count,
      userCount,
      venueCount,
      hasFavoriteModel: typeof prisma.favorite !== 'undefined',
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ ok: false, error: msg }, { status: 500 })
  }
}
