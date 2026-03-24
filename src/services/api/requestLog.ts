import request from '../../utils/request'
import type { ApiResponse } from '../../types/auth'
import type {
  RequestLogQuery,
  RequestLogListResponse,
  RequestLogListResult,
} from '../../types/requestLog'

// 请求日志 API
export const requestLogApi = {
  // 获取请求日志列表
  getRequestLogs: async (params?: RequestLogQuery): Promise<RequestLogListResult> => {
    const response = await request.get<ApiResponse<RequestLogListResponse>>(
      '/api/logs/requests',
      { params }
    )
    return {
      data: response.data.data!,
      message: response.data.message,
    }
  },
}
