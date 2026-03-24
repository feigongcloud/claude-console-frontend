import type { ApiResponseWithMessage } from './auth'

// 每日使用统计记录
export interface DailyUsage {
  day: string
  requestCount: number
  successCount: number
  costUsd: number
  updatedAt: string
}

// 每日汇总查询参数
export interface DailyUsageQuery {
  tenantId: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}

// 每日汇总列表响应
export interface DailyUsageListResponse {
  records: DailyUsage[]
  total: number
  page: number
  pageSize: number
}

// 每日汇总API响应类型
export type DailyUsageListResult = ApiResponseWithMessage<DailyUsageListResponse>
