import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import { useAuthStore } from '@/store/authStore'

export function useChecklist() {
  const user = useAuthStore(s => s.user)
  return useQuery({
    queryKey: ['checklist', user?.id],
    queryFn: () => api.get('/checklist').then(r => r.data.checklist),
    enabled: !!user,
  })
}

export function useToggleChecklist() {
  const qc = useQueryClient()
  const user = useAuthStore(s => s.user)

  return useMutation({
    mutationFn: ({ agencyId, completed }) =>
      api.patch(`/checklist/${agencyId}`, { completed }),
    onMutate: async ({ agencyId, completed }) => {
      await qc.cancelQueries({ queryKey: ['checklist', user?.id] })
      const prev = qc.getQueryData(['checklist', user?.id])
      qc.setQueryData(['checklist', user?.id], old =>
        old?.map(item => item.id === agencyId ? { ...item, completed } : item)
      )
      return { prev }
    },
    onError: (_err, _vars, ctx) => {
      qc.setQueryData(['checklist', user?.id], ctx.prev)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['checklist', user?.id] }),
  })
}

export function usePaymentStatus() {
  const user = useAuthStore(s => s.user)
  return useQuery({
    queryKey: ['payment', user?.id],
    queryFn: () => api.get('/payment/status').then(r => r.data),
    enabled: !!user,
    staleTime: 60_000,
  })
}
