import request from '../../utils/request'
import type {
  ApiResponse,
  ApiResponseWithMessage,
  LoginRequest,
  LoginResponse,
  User,
  SendResetCodeRequest,
  SendResetCodeResponse,
  VerifyResetCodeRequest,
  VerifyResetCodeResponse,
  ResetPasswordRequest,
} from '../../types/auth'

// 认证 API
export const authApi = {
  // 登录
  login: async (credentials: LoginRequest): Promise<ApiResponseWithMessage<LoginResponse>> => {
    const response = await request.post<ApiResponse<LoginResponse>>(
      '/api/auth/login',
      credentials
    )
    return {
      data: response.data.data!,
      message: response.data.message,
    }
  },

  // 获取当前用户信息
  getCurrentUser: async (): Promise<User> => {
    const response = await request.get<ApiResponse<User>>('/api/auth/user')
    return response.data.data!
  },

  // 登出
  logout: async (): Promise<ApiResponseWithMessage<null>> => {
    const response = await request.post<ApiResponse<null>>('/api/auth/logout')
    return {
      data: null,
      message: response.data.message,
    }
  },

  // 发送重置密码验证码
  sendResetCode: async (data: SendResetCodeRequest): Promise<ApiResponseWithMessage<SendResetCodeResponse>> => {
    const response = await request.post<ApiResponse<SendResetCodeResponse>>(
      '/api/auth/send-reset-code',
      data
    )
    return {
      data: response.data.data!,
      message: response.data.message,
    }
  },

  // 验证重置密码验证码
  verifyResetCode: async (data: VerifyResetCodeRequest): Promise<ApiResponseWithMessage<VerifyResetCodeResponse>> => {
    const response = await request.post<ApiResponse<VerifyResetCodeResponse>>(
      '/api/auth/verify-reset-code',
      data
    )
    return {
      data: response.data.data!,
      message: response.data.message,
    }
  },

  // 重置密码
  resetPassword: async (data: ResetPasswordRequest): Promise<ApiResponseWithMessage<null>> => {
    const response = await request.post<ApiResponse<null>>('/api/auth/reset-password', data)
    return {
      data: null,
      message: response.data.message,
    }
  },
}
