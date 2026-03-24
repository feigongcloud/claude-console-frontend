import { Menu, Layout } from 'antd'
import {
  DashboardOutlined,
  UserOutlined,
  KeyOutlined,
  DatabaseOutlined,
  FileTextOutlined,
  BookOutlined,
} from '@ant-design/icons'
import { useLocation, useNavigate } from 'react-router-dom'
import type { MenuProps } from 'antd'
import { useAuth } from '../../hooks'
import AICodeLogo from '../common/AICodeLogo'
import './Sidebar.css'

const { Sider } = Layout

type MenuItem = Required<MenuProps>['items'][number]

const menuItems: MenuItem[] = [
  {
    key: '/dashboard',
    icon: <DashboardOutlined />,
    label: '控制台',
  },
  {
    key: '/tokens',
    icon: <KeyOutlined />,
    label: 'API 令牌',
  },
  {
    key: '/logs',
    icon: <DatabaseOutlined />,
    label: '请求日志',
    children: [
      {
        key: '/logs/requests',
        label: '请求记录',
      },
    ],
  },
  {
    key: '/billing',
    icon: <FileTextOutlined />,
    label: '账单管理',
    children: [
      {
        key: '/billing/overview',
        label: '每日汇总',
      },
      {
        key: '/billing/details',
        label: '账单详情',
      },
    ],
  },
  {
    key: '/tutorial',
    icon: <BookOutlined />,
    label: '使用教程',
  },
]

interface SidebarProps {
  collapsed?: boolean
  onCollapse?: (collapsed: boolean) => void
}

export default function Sidebar({ collapsed = false, onCollapse }: SidebarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()

  // Get current selected key from location
  const selectedKey = location.pathname

  // Get default open keys for submenus
  const defaultOpenKeys = menuItems
    .filter((item) => item && 'children' in item && selectedKey.startsWith(String(item.key)))
    .map((item) => String(item?.key))

  const handleMenuClick: MenuProps['onClick'] = (e) => {
    navigate(e.key)
  }

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={onCollapse}
      width={240}
      className="app-sidebar"
      style={{
        overflow: 'auto',
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
      }}
    >
      <div className="sidebar-logo">
        <div className="logo-icon">
          <AICodeLogo size={28} />
        </div>
        {!collapsed && <div className="logo-text">AI 控制台</div>}
      </div>

      <Menu
        mode="inline"
        selectedKeys={[selectedKey]}
        defaultOpenKeys={defaultOpenKeys}
        items={menuItems}
        onClick={handleMenuClick}
        className="sidebar-menu"
      />

      <div className="sidebar-footer">
        {!collapsed && (
          <div className="sidebar-user-info">
            <UserOutlined className="user-icon" />
            <div className="user-details">
              <div className="user-name">{user?.nickname || '未知用户'}</div>
              <div className="user-phone">{user?.phone || '---'}</div>
            </div>
          </div>
        )}
      </div>
    </Sider>
  )
}
