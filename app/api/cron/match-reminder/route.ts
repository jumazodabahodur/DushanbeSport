import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendMatchAlert } from '@/lib/notificationService'

// Cron job endpoint for sending match reminders
// Compatible with Vercel Crons or standard server intervals
//
// To configure on Vercel, add to vercel.json:
// { "crons": [{ "path": "/api/cron/match-reminder", "schedule": "0/15 * * * *" }] }
//
// Or run locally with a scheduler like node-cron

export async function GET(req: NextRequest) {
  // Verify cron secret if configured (for security)
  const authHeader = req.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET
  
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    // Get today's date in YYYY-MM-DD format
    const today = new Date()
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    
    // Get current hour
    const currentHour = today.getHours()
    
    // Find all bookings for today that haven't been notified yet
    // and are happening within the next hour
    const bookings = await prisma.booking.findMany({
      where: {
        date: todayStr,
        notified: false,
      },
      include: {
        venue: true,
        players: true,
      },
    })

    const results = {
      processed: 0,
      notificationsSent: 0,
      errors: [] as string[],
    }

    for (const booking of bookings) {
      try {
        // Parse time slot (e.g., "19:00")
        const slotHour = parseInt(booking.timeSlot.split(':')[0], 10)
        
        // Send reminder if match is within the next hour
        // and we haven't notified yet
        if (slotHour === currentHour + 1 || (slotHour === currentHour && !booking.notified)) {
          // Send notifications to all players
          for (const player of booking.players) {
            try {
              await sendMatchAlert(player.contact, {
                playerName: player.name,
                venueName: booking.venue.name,
                venueAddress: booking.venue.address ?? '',
                date: booking.date,
                timeSlot: booking.timeSlot,
                organizerName: booking.guestName,
                organizerPhone: booking.guestPhone,
              })
              results.notificationsSent++
            } catch (error) {
              const errorMsg = `Failed to notify ${player.contact}: ${error}`
              console.error(errorMsg)
              results.errors.push(errorMsg)
            }
          }

          // Mark booking as notified
          await prisma.booking.update({
            where: { id: booking.id },
            data: { notified: true },
          })

          results.processed++
        }
      } catch (error) {
        const errorMsg = `Error processing booking ${booking.id}: ${error}`
        console.error(errorMsg)
        results.errors.push(errorMsg)
      }
    }

    return Response.json({
      success: true,
      date: todayStr,
      currentHour,
      ...results,
    })
  } catch (error) {
    console.error('[CRON] Match reminder error:', error)
    return Response.json(
      { error: 'Failed to process match reminders' },
      { status: 500 }
    )
  }
}

// Also support POST for flexibility with some cron services
export async function POST(req: NextRequest) {
  return GET(req)
}
