import type { User } from '../types/auth'
import { STORAGE_KEYS } from './constants'

// 通用存储工具类
class Storage {
  // 设置值
  set<T>(key: string, value: T): void {
    try {
      const serialized = JSON.stringify(value)
      localStorage.setItem(key, serialized)
    } catch (error) {
      console.error(`Error storing ${key}:`, error)
    }
  }

  // 获取值
  get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : null
    } catch (error) {
      console.error(`Error retrieving ${key}:`, error)
      return null
    }
  }

  // 移除值
  remove(key: string): void {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error(`Error removing ${key}:`, error)
    }
  }

  // 清空所有
  clear(): void {
    try {
      localStorage.clear()
    } catch (error) {
      console.error('Error clearing storage:', error)
    }
  }
}

const storage = new Storage()

// 认证相关存储操作
export const authStorage = {
  // Token 操作
  setToken: (token: string) => storage.set(STORAGE_KEYS.TOKEN, token),
  getToken: (): string | null => storage.get<string>(STORAGE_KEYS.TOKEN),
  removeToken: () => storage.remove(STORAGE_KEYS.TOKEN),

  // 用户信息操作
  setUser: (user: User) => storage.set(STORAGE_KEYS.USER, user),
  getUser: (): User | null => storage.get<User>(STORAGE_KEYS.USER),
  removeUser: () => storage.remove(STORAGE_KEYS.USER),

  // 清空所有认证信息
  clearAuth: () => {
    storage.remove(STORAGE_KEYS.TOKEN)
    storage.remove(STORAGE_KEYS.USER)
  },
}

export default storage
