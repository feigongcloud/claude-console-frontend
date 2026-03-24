import type { ApiResponseWithMessage } from './auth'

// Dashboard统计数据
export interface DashboardStats {
  totalRequests: number
  totalCost: number
  accountBalance: number
  currency: string
}

// 使用趋势数据点
export interface UsageTrendData {
  date: string
  requestCount: number
}

// Dashboard API响应类型
export type DashboardStatsResult = ApiResponseWithMessage<DashboardStats>
export type UsageTrendResult = ApiResponseWithMessage<UsageTrendData[]>
