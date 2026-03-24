import type { ApiResponseWithMessage } from './auth'

// 令牌信息响应 (legacy - for backward compatibility)
export interface TokenInfo {
  apiToken: string
  isVip: boolean
  vipApiUrl: string
  createdAt: string
  lastUsedAt: string | null
}

// 重新生成令牌响应 (legacy - for backward compatibility)
export interface RegenerateTokenResponse {
  apiToken: string
}

// 令牌API响应类型 (legacy - for backward compatibility)
export type TokenInfoResponse = ApiResponseWithMessage<TokenInfo>
export type RegenerateTokenResult = ApiResponseWithMessage<RegenerateTokenResponse>

// ============== NEW TOKEN MANAGEMENT TYPES ==============

// Token interface for list items (matches backend response)
export interface Token {
  id: number
  token: string // Backend uses 'token' not 'apiToken'
  memo: string | null
  createdAt: string
  lastUsedAt: string | null
  requestCount: number // Backend uses 'requestCount' not 'usageCount'
  status: number // Backend uses number: 1=active, 0=disabled, -1=deleted
  vipApiUrl?: string
  lastUsedIp?: string | null
  updatedAt?: string
}

// Token list response (paginated) - matches backend response
export interface TokenListResponse {
  tokens: Token[] // Backend uses 'tokens' not 'records'
  total: number
  maxTokens: number
}

// Create token request
export interface CreateTokenRequest {
  memo: string
}

// Create token response
export interface CreateTokenResponse {
  token: Token
}

// Update token request
export interface UpdateTokenRequest {
  memo: string
}

// Delete token response
export interface DeleteTokenResponse {
  success: boolean
}

// Regenerate specific token response
export interface RegenerateSpecificTokenResponse {
  apiToken: string
  updatedAt: string
}

// Response wrappers
export type TokenListResult = ApiResponseWithMessage<TokenListResponse>
export type CreateTokenResult = ApiResponseWithMessage<CreateTokenResponse>
export type UpdateTokenResult = ApiResponseWithMessage<Token>
export type DeleteTokenResult = ApiResponseWithMessage<DeleteTokenResponse>
export type RegenerateSpecificTokenResult = ApiResponseWithMessage<RegenerateSpecificTokenResponse>
