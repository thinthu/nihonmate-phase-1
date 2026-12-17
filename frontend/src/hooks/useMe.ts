import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/services/api'
import { useAuth } from '@/store/auth'
import type { Me } from '@/types/api'

export function useMe() {
  const token = useAuth((s) => s.accessToken)
  return useQuery({ queryKey: ['me'], queryFn: () => api<Me>('/api/users/me'), enabled: !!token, retry: false })
}
export function useSetMe() {
  const qc = useQueryClient()
  return (me: Me) => qc.setQueryData(['me'], me)
}
