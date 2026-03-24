import type { ApiResponseWithMessage } from './auth'

// 请求日志记录
export interface RequestLog {
  id: string
  requestTime: string
  model: string
  inputTokens: number
  outputTokens: number
  requestId: string
  // 扩展字段（用于账单详情）
  totalTokens?: number
  cacheCreationInputTokens?: number
  cacheReadInputTokens?: number
  costUsd?: number
  stream?: boolean
}

// 请求日志列表查询参数
export interface RequestLogQuery {
  uid: string
  page?: number
  pageSize?: number
  startTime?: string
  endTime?: string
}

// 请求日志列表响应
export interface RequestLogListResponse {
  records: RequestLog[]
  total: number
  page: number
  pageSize: number
}

// 请求日志API响应类型
export type RequestLogListResult = ApiResponseWithMessage<RequestLogListResponse>
