import axios, { AxiosError } from 'axios'
import type { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios'
import { message } from 'antd'
import type { ApiResponse } from '../types/auth'
import { ApiErrorCode } from '../types/auth'
import { authStorage } from './storage'
import { getErrorMessage } from './constants'

// 创建 axios 实例
const request: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://192.168.31.122:3000',
  timeout: Number(import.meta.env.VITE_API_TIMEOUT) || 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
request.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 添加 token 到请求头
    const token = authStorage.getToken()
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // 开发环境打印请求信息
    if (import.meta.env.DEV) {
      console.log('Request:', {
        url: config.url,
        method: config.method,
        data: config.data,
        headers: config.headers,
      })
    }

    return config
  },
  (error: AxiosError) => {
    console.error('Request error:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const { data } = response

    // 开发环境打印响应信息
    if (import.meta.env.DEV) {
      console.log('Response:', data)
    }

    // 检查业务状态码
    if (data.code !== ApiErrorCode.SUCCESS) {
      // Token 过期处理
      if (data.code === ApiErrorCode.TOKEN_EXPIRED) {
        handleTokenExpired()
        return Promise.reject(new Error(data.message || 'Token 已过期'))
      }

      // 其他业务错误 - 优先使用 API 返回的 message
      const errorMessage = data.message || getErrorMessage(data.code) || '请求失败'
      message.error(errorMessage)
      return Promise.reject(new Error(errorMessage))
    }

    // 返回数据部分
    return response
  },
  (error: AxiosError<ApiResponse>) => {
    // 处理 HTTP 错误
    if (error.response) {
      const { status, data } = error.response

      // 开发环境打印错误信息
      if (import.meta.env.DEV) {
        console.error('Response error:', { status, data })
      }

      // 优先使用 API 返回的 message，如果没有则使用默认消息
      let errorMessage = data?.message

      // 401 未授权
      if (status === 401) {
        handleTokenExpired()
        return Promise.reject(error)
      }

      // 403 无权限
      if (status === 403) {
        errorMessage = errorMessage || '无权限访问'
        message.error(errorMessage)
        return Promise.reject(error)
      }

      // 404 未找到
      if (status === 404) {
        errorMessage = errorMessage || '请求的资源不存在'
        message.error(errorMessage)
        return Promise.reject(error)
      }

      // 500 服务器错误
      if (status >= 500) {
        errorMessage = errorMessage || '服务器错误，请稍后重试'
        message.error(errorMessage)
        return Promise.reject(error)
      }

      // 其他错误
      errorMessage = errorMessage || '请求失败'
      message.error(errorMessage)
    } else if (error.request) {
      // 网络错误
      message.error('网络连接失败，请检查网络设置')
    } else {
      // 其他错误
      message.error('请求失败，请稍后重试')
    }

    return Promise.reject(error)
  }
)

// Token 过期处理
let isRedirecting = false
function handleTokenExpired() {
  if (isRedirecting) return

  isRedirecting = true
  message.error('登录已过期，请重新登录')

  // 清除认证信息
  authStorage.clearAuth()

  // 延迟跳转，避免多次提示
  setTimeout(() => {
    window.location.href = '/login'
    isRedirecting = false
  }, 1000)
}

export default request
