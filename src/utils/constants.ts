// 存储键名
export const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER: 'user_info',
} as const

// API 错误消息映射
export const API_ERROR_MESSAGES: Record<number, string> = {
  0: '操作成功',
  1001: '未授权，请先登录',
  1002: '用户名或密码错误',
  1003: '登录已过期，请重新登录',
  1004: '无权限访问',
  5000: '服务器错误，请稍后重试',
}

// 获取错误消息
export const getErrorMessage = (code: number): string => {
  return API_ERROR_MESSAGES[code] || '未知错误'
}
