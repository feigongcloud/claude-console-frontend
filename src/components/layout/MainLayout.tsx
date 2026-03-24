import { useState } from 'react'
import { Layout } from 'antd'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import './MainLayout.css'

const { Content } = Layout

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false)

  const toggleCollapse = () => {
    setCollapsed(!collapsed)
  }

  const handleCollapse = (value: boolean) => {
    setCollapsed(value)
  }

  return (
    <Layout className="main-layout">
      <Sidebar collapsed={collapsed} onCollapse={handleCollapse} />
      <Layout
        style={{
          marginLeft: collapsed ? 80 : 240,
          transition: 'margin-left 0.2s',
          minHeight: '100vh',
        }}
      >
        <TopBar collapsed={collapsed} onToggleCollapse={toggleCollapse} />
        <Content className="content-area">
          <div className="content-wrapper">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}
