import { useQuery } from '@tanstack/react-query'
import { fallbackContent } from '@/config/content'
import { fetchPortfolio } from '@/services/api'

export function usePortfolio() {
  const query = useQuery({
    queryKey: ['portfolio'],
    queryFn: fetchPortfolio,
    staleTime: 5 * 60 * 1000,
    placeholderData: { ...fallbackContent, source: 'fallback' as const },
  })
  return query.data ?? { ...fallbackContent, source: 'fallback' as const }
}
