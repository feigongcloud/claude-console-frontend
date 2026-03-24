import request from '../../utils/request'
import type { ApiResponse } from '../../types/auth'
import type {
  TokenInfo,
  RegenerateTokenResponse,
  TokenInfoResponse,
  RegenerateTokenResult,
  Token,
  TokenListResponse,
  CreateTokenRequest,
  CreateTokenResponse,
  UpdateTokenRequest,
  DeleteTokenResponse,
  RegenerateSpecificTokenResponse,
  TokenListResult,
  CreateTokenResult,
  UpdateTokenResult,
  DeleteTokenResult,
  RegenerateSpecificTokenResult,
} from '../../types/token'

// 令牌 API
export const tokenApi = {
  // ============== LEGACY METHODS (for backward compatibility) ==============

  // 获取令牌信息
  getTokenInfo: async (): Promise<TokenInfoResponse> => {
    const response = await request.get<ApiResponse<TokenInfo>>('/api/tokens/info')
    return {
      data: response.data.data!,
      message: response.data.message,
    }
  },

  // 重新生成令牌
  regenerateToken: async (): Promise<RegenerateTokenResult> => {
    const response = await request.post<ApiResponse<RegenerateTokenResponse>>(
      '/api/tokens/regenerate'
    )
    return {
      data: response.data.data!,
      message: response.data.message,
    }
  },

  // ============== NEW TOKEN MANAGEMENT METHODS ==============

  // 获取令牌列表
  listTokens: async (params?: { page?: number; pageSize?: number }): Promise<TokenListResult> => {
    const response = await request.get<ApiResponse<TokenListResponse>>('/api/tokens', { params })
    return {
      data: response.data.data!,
      message: response.data.message,
    }
  },

  // 创建新令牌
  createToken: async (data: CreateTokenRequest): Promise<CreateTokenResult> => {
    const response = await request.post<ApiResponse<CreateTokenResponse>>('/api/tokens', data)
    return {
      data: response.data.data!,
      message: response.data.message,
    }
  },

  // 更新令牌备注
  updateTokenMemo: async (id: string, data: UpdateTokenRequest): Promise<UpdateTokenResult> => {
    const response = await request.put<ApiResponse<Token>>(`/api/tokens/${id}`, data)
    return {
      data: response.data.data!,
      message: response.data.message,
    }
  },

  // 重新生成指定令牌
  regenerateSpecificToken: async (id: string): Promise<RegenerateSpecificTokenResult> => {
    const response = await request.post<ApiResponse<RegenerateSpecificTokenResponse>>(
      `/api/tokens/${id}/regenerate`
    )
    return {
      data: response.data.data!,
      message: response.data.message,
    }
  },

  // 删除令牌 (软删除)
  deleteToken: async (id: string): Promise<DeleteTokenResult> => {
    const response = await request.delete<ApiResponse<DeleteTokenResponse>>(`/api/tokens/${id}`)
    return {
      data: response.data.data!,
      message: response.data.message,
    }
  },

  // 获取令牌详情
  getTokenDetail: async (id: string): Promise<UpdateTokenResult> => {
    const response = await request.get<ApiResponse<Token>>(`/api/tokens/${id}`)
    return {
      data: response.data.data!,
      message: response.data.message,
    }
  },
}
