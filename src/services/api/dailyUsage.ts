import request from '../../utils/request'
import type { ApiResponse } from '../../types/auth'
import type {
  DailyUsageQuery,
  DailyUsageListResponse,
  DailyUsageListResult,
} from '../../types/dailyUsage'

// 每日汇总 API
export const dailyUsageApi = {
  // 获取每日使用汇总列表
  getDailyUsage: async (params: DailyUsageQuery): Promise<DailyUsageListResult> => {
    const response = await request.get<ApiResponse<DailyUsageListResponse>>(
      '/api/billing/daily-usage',
      { params }
    )
    return {
      data: response.data.data!,
      message: response.data.message,
    }
  },
}
