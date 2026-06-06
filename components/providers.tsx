'use client'

import React, { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '@/components/AuthContext'
import { LanguageProvider } from '@/context/LanguageContext'
import MouseSpotlight from '@/components/MouseSpotlight'

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 0,
            refetchOnMount: 'always',
            refetchOnWindowFocus: 'always',
            gcTime: 5 * 60 * 1000,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          {/* Интерактивный зелёный свет следящий за мышкой на всех страницах */}
          <MouseSpotlight />
          {children}
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  )
}
