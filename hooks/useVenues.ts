import { useQuery } from '@tanstack/react-query'
import { Venue } from '@/types'

// Async query fetcher function
async function fetchVenues(): Promise<Venue[]> {
  const response = await fetch('/api/venues')
  if (!response.ok) {
    throw new Error('Network response was not ok while fetching venues')
  }
  return response.json()
}

/**
 * useVenues - Custom TanStack Query hook
 * Fetches the list of sports venues, caches the response, and manages request state.
 */
export function useVenues() {
  return useQuery<Venue[], Error>({
    queryKey: ['venues'],
    queryFn: fetchVenues,
  })
}
