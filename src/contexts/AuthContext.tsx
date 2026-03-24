import React, { createContext, useState, useEffect, useCallback } from 'react'
import type { ReactNode } from 'react'
import { message } from 'antd'
import type { AuthContextValue, AuthState, LoginRequest, User } from '../types/auth'
import { authApi } from '../services'
import { authStorage } from '../utils/storage'

// 创建上下文
export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

// Provider Props
interface AuthProviderProps {
  children: ReactNode
}

// 初始状态
const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  token: null,
  loading: true, // 初始为 true，等待初始化完成
}

// AuthProvider 组件
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, setState] = useState<AuthState>(initialState)

  // 初始化：从 localStorage 恢复登录状态
  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = authStorage.getToken()
        const user = authStorage.getUser()

        if (token && user) {
          // 验证 token 是否有效（通过获取用户信息）
          try {
            const freshUser = await authApi.getCurrentUser()
            setState({
              isAuthenticated: true,
              user: freshUser,
              token,
              loading: false,
            })
            // 更新存储的用户信息
            authStorage.setUser(freshUser)
          } catch (error) {
            // Token 无效或过期，清除存储
            authStorage.clearAuth()
            setState({ ...initialState, loading: false })
          }
        } else {
          setState({ ...initialState, loading: false })
        }
      } catch (error) {
        console.error('Auth initialization error:', error)
        setState({ ...initialState, loading: false })
      }
    }

    initAuth()
  }, [])

  // 登录
  const login = useCallback(async (credentials: LoginRequest) => {
    try {
      setState(prev => ({ ...prev, loading: true }))

      // 调用登录 API
      const response = await authApi.login(credentials)
      const { token, user } = response.data

      // 存储到 localStorage
      authStorage.setToken(token)
      authStorage.setUser(user)

      // 更新状态
      setState({
        isAuthenticated: true,
        user,
        token,
        loading: false,
      })

      // 登录成功提示
      message.success('登录成功')
    } catch (error) {
      setState(prev => ({ ...prev, loading: false }))
      // 错误已在 axios 拦截器中处理
      throw error
    }
  }, [])

  // 登出
  const logout = useCallback(async () => {
    try {
      // 调用登出 API
      await authApi.logout()

      // 清除存储
      authStorage.clearAuth()

      // 重置状态
      setState({
        isAuthenticated: false,
        user: null,
        token: null,
        loading: false,
      })

      // 退出登录成功提示
      message.success('退出登录成功')
    } catch (error) {
      console.error('Logout error:', error)
      // 即使出错也清除本地状态
      authStorage.clearAuth()
      setState({
        isAuthenticated: false,
        user: null,
        token: null,
        loading: false,
      })
    }
  }, [])

  // 刷新用户信息
  const refreshUser = useCallback(async () => {
    try {
      const user = await authApi.getCurrentUser()

      // 更新状态和存储
      setState(prev => ({ ...prev, user }))
      authStorage.setUser(user)
    } catch (error) {
      console.error('Refresh user error:', error)
      // 如果刷新失败，可能是 token 过期，执行登出
      logout()
    }
  }, [logout])

  // 更新用户信息（本地）
  const updateUser = useCallback((user: User) => {
    setState(prev => ({ ...prev, user }))
    authStorage.setUser(user)
  }, [])

  const value: AuthContextValue = {
    ...state,
    login,
    logout,
    refreshUser,
    updateUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
