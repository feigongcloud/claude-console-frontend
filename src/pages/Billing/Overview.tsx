import { useState, useEffect } from 'react'
import { Card, Table, message, DatePicker, Button, Space, Row, Col, Statistic } from 'antd'
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import type { Dayjs } from 'dayjs'
import { dailyUsageApi } from '../../services/api/dailyUsage'
import type { DailyUsage } from '../../types/dailyUsage'
import { useAuth } from '../../hooks'
import dayjs from 'dayjs'
import './Overview.css'

const { RangePicker } = DatePicker

export default function BillingOverview() {
  const { user } = useAuth()
  const [usageData, setUsageData] = useState<DailyUsage[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  })

  // 计算统计数据
  const totalRequests = usageData.reduce((sum, item) => sum + item.requestCount, 0)
  const totalSuccess = usageData.reduce((sum, item) => sum + item.successCount, 0)
  const totalCost = usageData.reduce((sum, item) => sum + item.costUsd, 0)

  // 加载每日汇总数据
  const fetchDailyUsage = async (
    page: number = 1,
    pageSize: number = 10,
    startDate?: string,
    endDate?: string
  ) => {
    if (!user?.uid) {
      message.error('无法获取用户信息')
      return
    }

    try {
      setLoading(true)
      const result = await dailyUsageApi.getDailyUsage({
        tenantId: user.uid,
        page,
        pageSize,
        startDate,
        endDate,
      })
      setUsageData(result.data.records)
      setPagination({
        current: result.data.page,
        pageSize: result.data.pageSize,
        total: result.data.total,
      })
    } catch (error: any) {
      message.error(error.message || '获取每日汇总数据失败')
    } finally {
      setLoading(false)
    }
  }

  // 页面加载时获取数据
  useEffect(() => {
    if (user?.uid) {
      fetchDailyUsage()
    }
  }, [user?.uid])

  // 处理查询
  const handleSearch = () => {
    const startDate = dateRange?.[0]?.format('YYYY-MM-DD')
    const endDate = dateRange?.[1]?.format('YYYY-MM-DD')
    fetchDailyUsage(1, pagination.pageSize, startDate, endDate)
  }

  // 处理重置
  const handleReset = () => {
    setDateRange(null)
    fetchDailyUsage(1, pagination.pageSize)
  }

  // 处理分页变化
  const handleTableChange = (newPagination: TablePaginationConfig) => {
    const startDate = dateRange?.[0]?.format('YYYY-MM-DD')
    const endDate = dateRange?.[1]?.format('YYYY-MM-DD')
    fetchDailyUsage(newPagination.current, newPagination.pageSize, startDate, endDate)
  }

  // 表格列配置
  const columns: ColumnsType<DailyUsage> = [
    {
      title: '日期',
      dataIndex: 'day',
      key: 'day',
      width: 120,
      render: (day: string) => dayjs(day).format('YYYY-MM-DD'),
    },
    {
      title: '请求次数',
      dataIndex: 'requestCount',
      key: 'requestCount',
      width: 120,
      align: 'right',
      render: (count: number) => count.toLocaleString(),
    },
    {
      title: '成功次数',
      dataIndex: 'successCount',
      key: 'successCount',
      width: 120,
      align: 'right',
      render: (count: number) => count.toLocaleString(),
    },
    {
      title: '成功率',
      key: 'successRate',
      width: 100,
      align: 'right',
      render: (_, record) => {
        const rate = record.requestCount > 0
          ? ((record.successCount / record.requestCount) * 100).toFixed(2)
          : '0.00'
        return `${rate}%`
      },
    },
    {
      title: '金额 (USD)',
      dataIndex: 'costUsd',
      key: 'costUsd',
      width: 120,
      align: 'right',
      render: (cost: number) => `$${cost.toFixed(4)}`,
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 180,
      render: (time: string) => dayjs.utc(time).format('YYYY-MM-DD HH:mm:ss'),
    },
  ]


  return (
    <div className="billing-overview-page">
      <div className="page-header">
        <h1>每日汇总</h1>
        <p className="page-description">查看每日API使用统计和费用汇总</p>
      </div>

      {/* 统计卡片 */}
      <Row gutter={16} className="stats-row">
        <Col span={8}>
          <Card>
            <Statistic
              title="总请求次数"
              value={totalRequests}
              valueStyle={{ color: '#1677ff' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="总成功次数"
              value={totalSuccess}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="总费用 (USD)"
              value={totalCost}
              precision={4}
              prefix="$"
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 查询表单 */}
      <Card className="search-card">
        <Row gutter={16}>
          <Col span={18}>
            <Space size="middle">
              <span className="search-label">日期范围：</span>
              <RangePicker
                format="YYYY-MM-DD"
                placeholder={['开始日期', '结束日期']}
                value={dateRange}
                onChange={setDateRange}
                style={{ width: 280 }}
              />
            </Space>
          </Col>
          <Col span={6} style={{ textAlign: 'right' }}>
            <Space>
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={handleSearch}
                loading={loading}
              >
                查询
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 数据表格 */}
      <Card>
        <Table
          columns={columns}
          dataSource={usageData}
          rowKey="day"
          loading={loading}
          pagination={pagination}
          onChange={handleTableChange}
          scroll={{ x: 900 }}
        />
      </Card>
    </div>
  )
}
