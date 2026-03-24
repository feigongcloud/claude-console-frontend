import type { ApiResponseWithMessage } from './auth'

// 更新个人资料请求
export interface UpdateProfileRequest {
  nickname: string
}

// 修改密码请求
export interface ChangePasswordRequest {
  oldPassword: string
  newPassword: string
}

// 主题设置
export type ThemeMode = 'dark' | 'light'

// 用户设置
export interface UserSettings {
  theme: ThemeMode
}

// API响应类型
export type UpdateProfileResult = ApiResponseWithMessage<null>
export type ChangePasswordResult = ApiResponseWithMessage<null>
export type UserSettingsResult = ApiResponseWithMessage<null>
