import type { ApiResponseWithMessage } from './auth'

// 通知类型
export type NotificationType = 'info' | 'warning' | 'success' | 'error'

// 通知对象
export interface Notification {
  id: number
  type: NotificationType
  title: string
  message: string
  publishAt: string
  expireAt: string | null
  isRead: boolean
  readAt: string | null
}

// 分页请求参数
export interface NotificationListParams {
  page?: number
  pageSize?: number
  type?: NotificationType
  unreadOnly?: boolean
}

// 分页响应
export interface NotificationListResult {
  records: Notification[]
  total: number
  page: number
  pageSize: number
}

// 未读数响应
export interface UnreadCountResult {
  unreadCount: number
}

// 标记已读响应
export interface MarkReadResult {
  notificationId: number
  read: number
  readAt: string
}

// 全部已读响应
export interface MarkAllReadResult {
  updatedCount: number
}

// API响应类型
export type NotificationListResponse = ApiResponseWithMessage<NotificationListResult>
export type UnreadCountResponse = ApiResponseWithMessage<UnreadCountResult>
export type MarkReadResponse = ApiResponseWithMessage<MarkReadResult>
export type MarkAllReadResponse = ApiResponseWithMessage<MarkAllReadResult>
