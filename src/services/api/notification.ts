import request from '../../utils/request'
import type { ApiResponse } from '../../types/auth'
import type {
  NotificationListParams,
  NotificationListResult,
  UnreadCountResult,
  MarkReadResult,
  MarkAllReadResult
} from '../../types/notification'

export const notificationApi = {
  // 获取通知列表
  getNotifications: async (params: NotificationListParams): Promise<NotificationListResult> => {
    const response = await request.get<ApiResponse<NotificationListResult>>(
      '/api/notifications',
      { params }
    )
    return response.data.data!
  },

  // 获取未读数
  getUnreadCount: async (): Promise<UnreadCountResult> => {
    const response = await request.get<ApiResponse<UnreadCountResult>>(
      '/api/notifications/unread-count'
    )
    return response.data.data!
  },

  // 标记单条已读
  markAsRead: async (id: number): Promise<MarkReadResult> => {
    const response = await request.post<ApiResponse<MarkReadResult>>(
      `/api/notifications/${id}/read`
    )
    return response.data.data!
  },

  // 一键全部已读
  markAllAsRead: async (): Promise<MarkAllReadResult> => {
    const response = await request.post<ApiResponse<MarkAllReadResult>>(
      '/api/notifications/read-all'
    )
    return response.data.data!
  }
}
