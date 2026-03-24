import { useState, useEffect } from 'react'
import { Layout, Breadcrumb, Dropdown, Button, Badge } from 'antd'
import {
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
} from '@ant-design/icons'
import { useLocation, useNavigate } from 'react-router-dom'
import type { MenuProps } from 'antd'
import { useAuth } from '../../hooks'
import { notificationApi } from '../../services/api/notification'
import './TopBar.css'

const { Header } = Layout

interface TopBarProps {
  collapsed: boolean
  onToggleCollapse: () => void
}

// Route to breadcrumb mapping
const routeBreadcrumbMap: Record<string, string[]> = {
  '/dashboard': ['控制台'],
  '/accounts': ['账号管理'],
  '/tokens': ['API 令牌'],
  '/quotas/master': ['额度管理', '主账号额度'],
  '/quotas/accounts': ['额度管理', '子账号额度'],
  '/quotas/tokens': ['额度管理', '令牌额度'],
  '/logs/requests': ['请求日志', '请求记录'],
  '/billing/overview': ['账单管理', '每日汇总'],
  '/billing/accounts': ['账单管理', '子账号账单'],
  '/billing/details': ['账单管理', '账单详情'],
  '/tutorial': ['使用教程'],
  '/profile': ['个人资料'],
  '/settings': ['账号设置'],
}

export default function TopBar({ collapsed, onToggleCollapse }: TopBarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [unreadCount, setUnreadCount] = useState(0)

  // Get breadcrumb items from current path
  const breadcrumbItems = routeBreadcrumbMap[location.pathname] || ['首页']

  // 获取未读通知数
  const fetchUnreadCount = async () => {
    try {
      const result = await notificationApi.getUnreadCount()
      setUnreadCount(result.unreadCount)
    } catch (error) {
      console.error('获取未读数失败:', error)
    }
  }

  // 60秒轮询未读数
  useEffect(() => {
    fetchUnreadCount() // 初始加载

    const intervalId = setInterval(fetchUnreadCount, 60000)

    return () => clearInterval(intervalId)
  }, [])

  // User dropdown menu items
  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人资料',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '账号设置',
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
    },
  ]

  const handleUserMenuClick: MenuProps['onClick'] = async (e) => {
    if (e.key === 'logout') {
      // 执行登出
      try {
        await logout()
        navigate('/login')
      } catch (error) {
        console.error('Logout failed:', error)
      }
    } else if (e.key === 'profile') {
      // 导航到个人资料页面
      navigate('/profile')
    } else if (e.key === 'settings') {
      // 导航到账号设置页面
      navigate('/settings')
    }
  }

  return (
    <Header className="app-topbar">
      <div className="topbar-left">
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={onToggleCollapse}
          className="collapse-trigger"
        />

        <Breadcrumb
          className="breadcrumb"
          items={breadcrumbItems.map((item, index) => ({
            title: item,
            key: index,
          }))}
        />
      </div>

      <div className="topbar-right">
        <Badge count={unreadCount} overflowCount={99} offset={[-5, 5]}>
          <Button
            type="text"
            icon={<BellOutlined style={{ fontSize: 18 }} />}
            onClick={() => navigate('/dashboard')}
            className="notification-bell"
          />
        </Badge>

        <Dropdown
          menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
          placement="bottomRight"
          trigger={['click']}
        >
          <Button type="text" className="user-dropdown-trigger">
            <UserOutlined className="user-icon" />
            <span className="user-name">{user?.nickname || '未知用户'}</span>
          </Button>
        </Dropdown>
      </div>
    </Header>
  )
}
