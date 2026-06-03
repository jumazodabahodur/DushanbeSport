import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken, COOKIE_NAME } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const venueId = parseInt(searchParams.get('venueId') ?? '', 10)

  if (isNaN(venueId)) {
    return NextResponse.json({ error: 'venueId is required' }, { status: 400 })
  }

  const reviews = await prisma.review.findMany({
    where: { venueId },
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { name: true } } },
  })

  // Compute average rating
  const avg =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : null

  return NextResponse.json({ reviews, avg, count: reviews.length })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { venueId, guestName, rating, text, videoUrl } = body

    if (!venueId || !guestName || !rating) {
      return NextResponse.json(
        { error: 'venueId, guestName, and rating are required' },
        { status: 400 }
      )
    }

    const ratingNum = Number(rating)
    if (ratingNum < 1 || ratingNum > 5) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 })
    }

    // Attach user if authenticated via JWT cookie
    let userId: number | null = null
    const token = req.cookies.get(COOKIE_NAME)?.value
    if (token) {
      const payload = verifyToken(token)
      if (payload) userId = payload.userId
    }

    const review = await prisma.review.create({
      data: {
        venueId: Number(venueId),
        userId,
        guestName: guestName.trim(),
        rating: ratingNum,
        text: text?.trim() || null,
        videoUrl: videoUrl || null,
      },
    })

    return NextResponse.json(review, { status: 201 })
  } catch (err: any) {
    console.error('POST /api/reviews error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
