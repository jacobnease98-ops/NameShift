import { useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import { useAuthStore } from '@/store/authStore'

export function useProfile() {
  const user = useAuthStore(s => s.user)
  return useQuery({
    queryKey: ['profile', user?.id],
    queryFn: () => api.get('/auth/me').then(r => r.data),
    enabled: !!user,
    staleTime: 30_000,
  })
}
