import request from '../../utils/request'
import type { ApiResponse } from '../../types/auth'
import type { DashboardStats, UsageTrendData } from '../../types/dashboard'

export const dashboardApi = {
  getStats: async (uid: string): Promise<DashboardStats> => {
    const response = await request.get<ApiResponse<DashboardStats>>(
      '/api/dashboard/stats',
      { params: { uid } }
    )
    return response.data.data!
  },

  getUsageTrend: async (uid: string): Promise<UsageTrendData[]> => {
    const response = await request.get<ApiResponse<UsageTrendData[]>>(
      '/api/dashboard/usage-trend',
      { params: { tenantId: uid } }
    )
    return response.data.data!
  }
}
