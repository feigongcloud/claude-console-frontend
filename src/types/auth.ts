// API 响应基础结构
export interface ApiResponse<T = any> {
  code: number
  message: string
  data?: T
}

// API 响应包装（包含 message）
export interface ApiResponseWithMessage<T = any> {
  data: T
  message: string
}

// 用户信息
export interface User {
  uid: string
  phone: string
  nickname: string
  isVip: boolean
  vipExpireAt: string
  balance: number
  currency: string
  createdAt: string
}

// 登录请求
export interface LoginRequest {
  phone: string
  password: string
}

// 登录响应数据
export interface LoginResponse {
  token: string
  user: User
}

// 发送重置密码验证码请求
export interface SendResetCodeRequest {
  phone: string
}

// 发送重置密码验证码响应
export interface SendResetCodeResponse {
  expireIn: number
  canResendAt: string
}

// 验证重置密码验证码请求
export interface VerifyResetCodeRequest {
  phone: string
  verifyCode: string
}

// 验证重置密码验证码响应
export interface VerifyResetCodeResponse {
  expireIn: number
  resetToken: string
}

// 重置密码请求
export interface ResetPasswordRequest {
  resetToken: string
  newPassword: string
}

// 认证状态
export interface AuthState {
  isAuthenticated: boolean
  user: User | null
  token: string | null
  loading: boolean
}

// 认证上下文值
export interface AuthContextValue extends AuthState {
  login: (credentials: LoginRequest) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
  updateUser: (user: User) => void
}

// API 错误代码常量
export const ApiErrorCode = {
  SUCCESS: 0,
  UNAUTHORIZED: 1001,
  INVALID_CREDENTIALS: 1002,
  TOKEN_EXPIRED: 1003,
  NO_PERMISSION: 1004,
  SERVER_ERROR: 5000,
} as const

export type ApiErrorCode = typeof ApiErrorCode[keyof typeof ApiErrorCode]
