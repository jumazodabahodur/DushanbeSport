import express, { Request, Response, NextFunction } from 'express'
import { prisma } from './lib/prisma'

const app = express()
const PORT = process.env.PORT || 5000

// JSON parsing middleware
app.use(express.json())

// Sleek Custom Logging Middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now()
  res.on('finish', () => {
    const duration = Date.now() - start
    const statusColor = res.statusCode >= 500 ? '🔴' : res.statusCode >= 400 ? '🟡' : '🟢'
    console.log(`${statusColor} [${req.method}] ${req.originalUrl} - Status: ${res.statusCode} (${duration}ms)`)
  })
  next()
})

// Custom CORS Middleware to allow requests from any frontend (like Next.js)
app.use((req: Request, res: Response, next: NextFunction) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization')
  if (req.method === 'OPTIONS') {
    res.header('Access-Control-Allow-Methods', 'PUT, POST, PATCH, DELETE, GET')
    return res.status(200).json({})
  }
  next()
})

// Helper to deserialize SQLite JSON fields
interface DBVenue {
  id: number
  name: string
  address: string
  lat: number
  lng: number
  priceSomoni: number
  workingHours: string
  availableSlots: string
  images: string
  createdAt: Date
  updatedAt: Date
}

function formatVenue(venue: DBVenue) {
  return {
    ...venue,
    availableSlots: JSON.parse(venue.availableSlots) as string[],
    images: JSON.parse(venue.images) as string[],
  }
}

// 🟢 Route 1: Get all venues
app.get('/api/venues', async (req: Request, res: Response): Promise<void> => {
  try {
    const venuesRaw = await prisma.venue.findMany({
      orderBy: { id: 'asc' },
    })
    const venues = venuesRaw.map(formatVenue)
    res.status(200).json(venues)
  } catch (error) {
    console.error('❌ Failed to fetch venues:', error)
    res.status(500).json({ error: 'Internal Server Error', details: error instanceof Error ? error.message : String(error) })
  }
})

// 🟢 Route 2: Get venue by ID
app.get('/api/venues/:id', async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const parsedId = parseInt(id as string, 10)

  if (isNaN(parsedId)) {
    res.status(400).json({ error: 'Invalid venue ID. ID must be an integer.' })
    return
  }

  try {
    const venueRaw = await prisma.venue.findUnique({
      where: { id: parsedId },
    })

    if (!venueRaw) {
      res.status(404).json({ error: `Venue with ID ${parsedId} not found.` })
      return
    }

    res.status(200).json(formatVenue(venueRaw))
  } catch (error) {
    console.error(`❌ Failed to fetch venue with ID ${parsedId}:`, error)
    res.status(500).json({ error: 'Internal Server Error', details: error instanceof Error ? error.message : String(error) })
  }
})

// Catch-all Route
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: `Route [${req.method}] ${req.originalUrl} not found.` })
})

// Start the Express server
const server = app.listen(PORT, () => {
  console.log(`🚀 Express server is running on http://localhost:${PORT}`)
  console.log(`📡 GET http://localhost:${PORT}/api/venues`)
  console.log(`📡 GET http://localhost:${PORT}/api/venues/:id`)
})
