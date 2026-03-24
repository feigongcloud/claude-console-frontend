import { useState, useEffect } from 'react'
import { Row, Col, Card, Table, Button, Space, message, Modal, Tag } from 'antd'
import {
  DatabaseOutlined,
  ThunderboltOutlined,
  KeyOutlined,
  FileTextOutlined,
  DollarOutlined,
  WalletOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import StatCard from '../../components/common/StatCard'
import { useAuth } from '../../hooks'
import { dashboardApi } from '../../services/api/dashboard'
import { notificationApi } from '../../services/api/notification'
import type { DashboardStats, UsageTrendData } from '../../types/dashboard'
import type { Notification } from '../../types/notification'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import './Dashboard.css'

dayjs.extend(utc)

const notificationColumns = [
  {
    title: '类型',
    dataIndex: 'type',
    key: 'type',
    width: 80,
    render: (type: string) => {
      const typeMap = {
        info: { text: '通知', color: '#3b82f6' },
        warning: { text: '警告', color: '#f59e0b' },
        success: { text: '成功', color: '#10b981' },
        error: { text: '错误', color: '#ef4444' },
      }
      const config = typeMap[type as keyof typeof typeMap] || typeMap.info
      return <span style={{ color: config.color, fontWeight: 500 }}>{config.text}</span>
    },
  },
  {
    title: '消息内容',
    key: 'content',
    ellipsis: true,
    render: (record: any) => (
      <div>
        <div style={{ fontWeight: record.isRead ? 400 : 600, marginBottom: 4 }}>
          {record.title}
        </div>
        <div style={{ fontSize: 13, color: '#6b7280' }}>
          {record.message}
        </div>
      </div>
    ),
  },
  {
    title: '时间',
    dataIndex: 'publishAt',
    key: 'publishAt',
    width: 160,
    render: (publishAt: string) => (
      <span className="text-mono text-secondary">
        {dayjs.utc(publishAt).format('YYYY-MM-DD HH:mm:ss')}
      </span>
    ),
  },
]

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [usageTrend, setUsageTrend] = useState<UsageTrendData[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [trendLoading, setTrendLoading] = useState<boolean>(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [notificationLoading, setNotificationLoading] = useState(false)
  const [notificationPagination, setNotificationPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  })
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null)
  const [modalVisible, setModalVisible] = useState(false)

  // 加载Dashboard统计数据
  const fetchDashboardStats = async () => {
    if (!user?.uid) {
      message.error('无法获取用户信息')
      return
    }

    try {
      setLoading(true)
      const result = await dashboardApi.getStats(user.uid)
      setStats(result)
    } catch (error: any) {
      message.error(error.message || '获取统计数据失败')
    } finally {
      setLoading(false)
    }
  }

  // 加载使用趋势数据
  const fetchUsageTrend = async () => {
    if (!user?.uid) {
      return
    }

    try {
      setTrendLoading(true)
      const result = await dashboardApi.getUsageTrend(user.uid)
      setUsageTrend(result)
    } catch (error: any) {
      message.error(error.message || '获取使用趋势失败')
    } finally {
      setTrendLoading(false)
    }
  }

  // 加载通知列表
  const fetchNotifications = async (page = 1, pageSize = 10) => {
    try {
      setNotificationLoading(true)
      const result = await notificationApi.getNotifications({
        page,
        pageSize
      })
      setNotifications(result.records)
      setNotificationPagination({
        current: result.page,
        pageSize: result.pageSize,
        total: result.total
      })
    } catch (error: any) {
      message.error(error.message || '获取通知失败')
    } finally {
      setNotificationLoading(false)
    }
  }

  // 标记全部已读
  const handleMarkAllAsRead = async () => {
    try {
      const result = await notificationApi.markAllAsRead()
      message.success(`已标记${result.updatedCount}条通知为已读`)
      fetchNotifications(notificationPagination.current, notificationPagination.pageSize)
    } catch (error: any) {
      message.error(error.message || '操作失败')
    }
  }

  // 点击通知行打开详情Modal
  const handleNotificationClick = (record: Notification) => {
    setSelectedNotification(record)
    setModalVisible(true)
  }

  // 关闭Modal时标记已读
  const handleModalClose = async () => {
    if (selectedNotification && !selectedNotification.isRead) {
      try {
        await notificationApi.markAsRead(selectedNotification.id)
        fetchNotifications(notificationPagination.current, notificationPagination.pageSize)
      } catch (error: any) {
        console.error('标记失败:', error)
      }
    }
    setModalVisible(false)
    setSelectedNotification(null)
  }

  // 页面加载时获取数据
  useEffect(() => {
    if (user?.uid) {
      fetchDashboardStats()
      fetchUsageTrend()
      fetchNotifications()

      // 设置30秒轮询通知
      const intervalId = setInterval(() => {
        fetchNotifications(notificationPagination.current, notificationPagination.pageSize)
      }, 30000)

      return () => clearInterval(intervalId)
    }
  }, [user?.uid])

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M'
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K'
    }
    return num.toString()
  }

  const formatCost = (cost: number) => cost.toFixed(4)
  //const formatBalance = (balance: number) => balance.toFixed(2)

  const formatBalance = (balance: number) => {
  if (!Number.isFinite(balance)) return '0.0000'
  const v = Math.trunc(balance * 10000) / 10000
  return v.toFixed(4)
}

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1>控制台</h1>
        <p className="page-description">总览您的 API 使用情况和配额信息</p>
      </div>

      {/* Stat Cards */}
      <Row gutter={[24, 24]} className="stagger-1">
        <Col xs={24} sm={12} lg={8}>
          <StatCard
            title="累计请求"
            value={stats?.totalRequests.toLocaleString() || '0'}
            suffix="次"
            icon={<ThunderboltOutlined />}
            color="cyan"
            loading={loading}
          />
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <StatCard
            title="累计费用"
            value={stats ? formatCost(stats.totalCost) : '0.0000'}
            suffix="USD"
            icon={<DollarOutlined />}
            color="amber"
            loading={loading}
          />
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <StatCard
            title="账户余额"
            value={stats ? formatBalance(stats.accountBalance) : '0.0000'}
            suffix={stats?.currency || 'CNY'}
            icon={<WalletOutlined />}
            color="mint"
            loading={loading}
          />
        </Col>
      </Row>

     

      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        {/* Notifications */}
        <Col xs={24} lg={16}>
          <Card
            title="推送消息"
            className="dashboard-card stagger-3"
            extra={
              <Space>
                <Button
                  type="link"
                  onClick={handleMarkAllAsRead}
                  disabled={notifications.length === 0}
                >
                  全部已读
                </Button>
                <Button
                  type="link"
                  icon={<ReloadOutlined />}
                  onClick={() => fetchNotifications(notificationPagination.current, notificationPagination.pageSize)}
                >
                  刷新
                </Button>
              </Space>
            }
          >
            <Table
              columns={notificationColumns}
              dataSource={notifications}
              rowKey="id"
              loading={notificationLoading}
              pagination={notificationPagination}
              onChange={(pagination) => {
                fetchNotifications(pagination.current, pagination.pageSize)
              }}
              onRow={(record) => ({
                onClick: () => handleNotificationClick(record),
                style: { cursor: 'pointer' }
              })}
              rowClassName={(record) => record.isRead ? 'notification-read' : 'notification-unread'}
              size="small"
            />
          </Card>
        </Col>

        {/* Quick Actions */}
        <Col xs={24} lg={8}>
          <Card title="快速操作" className="dashboard-card stagger-3">
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Button
                type="primary"
                icon={<KeyOutlined />}
                block
                size="large"
                href="/tokens"
              >
                生成新令牌
              </Button>
              <Button
                icon={<FileTextOutlined />}
                block
                size="large"
                href="/billing/overview"
              >
                查看账单
              </Button>
              <Button
                icon={<DatabaseOutlined />}
                block
                size="large"
                href="/logs/requests"
              >
                查看日志
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>

 {/* Usage Trend Chart */}
      <Card
        title="使用趋势"
        className="dashboard-card stagger-2"
        style={{ marginTop: 24 }}
        loading={trendLoading}
      >
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <LineChart data={usageTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3843" />
              <XAxis
                dataKey="date"
                stroke="#8b949e"
                style={{ fontSize: 12, fontFamily: 'IBM Plex Mono' }}
              />
              <YAxis
                stroke="#8b949e"
                style={{ fontSize: 12, fontFamily: 'IBM Plex Mono' }}
                tickFormatter={(value) => formatNumber(value)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1a2129',
                  border: '1px solid #2d3843',
                  borderRadius: 6,
                  color: '#e6edf3',
                  fontFamily: 'IBM Plex Mono',
                }}
                formatter={(value: number | undefined) => value ? [value.toLocaleString(), '请求次数'] : ['0', '请求次数']}
              />
              <Line
                type="monotone"
                dataKey="requestCount"
                stroke="#58a6ff"
                strokeWidth={2}
                dot={{ fill: '#58a6ff', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* 通知详情Modal */}
      <Modal
        title="通知详情"
        open={modalVisible}
        onCancel={handleModalClose}
        closable={false}
        footer={[
          <Button key="close" type="primary" onClick={handleModalClose}>
            关闭
          </Button>
        ]}
        width={600}
      >
        {selectedNotification && (
          <div style={{ padding: '20px 0' }}>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, color: '#8b949e', marginBottom: 8 }}>类型</div>
              <Tag color={
                selectedNotification.type === 'info' ? 'blue' :
                selectedNotification.type === 'warning' ? 'orange' :
                selectedNotification.type === 'success' ? 'green' : 'red'
              }>
                {selectedNotification.type === 'info' ? '通知' :
                 selectedNotification.type === 'warning' ? '警告' :
                 selectedNotification.type === 'success' ? '成功' : '错误'}
              </Tag>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, color: '#8b949e', marginBottom: 8 }}>标题</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: '#e6edf3' }}>
                {selectedNotification.title}
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, color: '#8b949e', marginBottom: 8 }}>消息内容</div>
              <div style={{
                fontSize: 14,
                color: '#c9d1d9',
                lineHeight: 1.6,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
              }}>
                {selectedNotification.message}
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, color: '#8b949e', marginBottom: 8 }}>发布时间</div>
              <div style={{ fontSize: 14, color: '#c9d1d9' }}>
                {dayjs.utc(selectedNotification.publishAt).format('YYYY-MM-DD HH:mm:ss')}
              </div>
            </div>

            {selectedNotification.expireAt && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 12, color: '#8b949e', marginBottom: 8 }}>过期时间</div>
                <div style={{ fontSize: 14, color: '#c9d1d9' }}>
                  {dayjs.utc(selectedNotification.expireAt).format('YYYY-MM-DD HH:mm:ss')}
                </div>
              </div>
            )}

            {selectedNotification.isRead && selectedNotification.readAt && (
              <div>
                <div style={{ fontSize: 12, color: '#8b949e', marginBottom: 8 }}>已读时间</div>
                <div style={{ fontSize: 14, color: '#c9d1d9' }}>
                  {dayjs.utc(selectedNotification.readAt).format('YYYY-MM-DD HH:mm:ss')}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

    </div>
  )
}
