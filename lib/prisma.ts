import path from 'node:path'
import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

const dbUrl = `file:${path.join(process.cwd(), 'prisma', 'dev.db')}`

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrismaClient() {
  const adapter = new PrismaBetterSqlite3({ url: dbUrl })
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  })
}

// In dev: always create a fresh client so HMR + prisma generate don't cause stale model errors.
// SQLite handles multiple connections fine. In production: reuse singleton.
export const prisma =
  process.env.NODE_ENV === 'production'
    ? (globalForPrisma.prisma ?? createPrismaClient())
    : createPrismaClient()

if (process.env.NODE_ENV === 'production') globalForPrisma.prisma = prisma
