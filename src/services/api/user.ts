import request from '../../utils/request'
import type { ApiResponse } from '../../types/auth'
import type {
  UpdateProfileRequest,
  ChangePasswordRequest,
  UpdateProfileResult,
  ChangePasswordResult,
  UserSettings,
  UserSettingsResult
} from '../../types/user'

export const userApi = {
  // 更新个人资料
  updateProfile: async (data: UpdateProfileRequest): Promise<UpdateProfileResult> => {
    const response = await request.put<ApiResponse<null>>(
      '/api/user/profile',
      data
    )
    return {
      data: null,
      message: response.data.message || '更新成功',
    }
  },

  // 修改密码
  changePassword: async (data: ChangePasswordRequest): Promise<ChangePasswordResult> => {
    const response = await request.put<ApiResponse<null>>(
      '/api/user/password',
      data
    )
    return {
      data: null,
      message: response.data.message || '密码修改成功',
    }
  },

  // 获取用户设置
  getSettings: async (): Promise<UserSettings> => {
    const response = await request.get<ApiResponse<UserSettings>>(
      '/api/user/settings'
    )
    return response.data.data!
  },

  // 更新用户设置
  updateSettings: async (data: UserSettings): Promise<UserSettingsResult> => {
    const response = await request.put<ApiResponse<null>>(
      '/api/user/settings',
      data
    )
    return {
      data: null,
      message: response.data.message || '设置保存成功',
    }
  },
}
