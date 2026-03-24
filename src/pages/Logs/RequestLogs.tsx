import { useState, useEffect } from 'react'
import { Card, Table, message, Tag, DatePicker, Button, Space, Row, Col } from 'antd'
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import type { Dayjs } from 'dayjs'
import { requestLogApi } from '../../services/api/requestLog'
import type { RequestLog } from '../../types/requestLog'
import { useAuth } from '../../hooks'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)
import './RequestLogs.css'

const { RangePicker } = DatePicker

export default function RequestLogs() {
  const { user } = useAuth()
  const [logs, setLogs] = useState<RequestLog[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  })

  // 加载请求日志列表
  const fetchRequestLogs = async (
    page: number = 1,
    pageSize: number = 10,
    startTime?: string,
    endTime?: string
  ) => {
    if (!user?.uid) {
      message.error('无法获取用户信息')
      return
    }

    try {
      setLoading(true)
      const result = await requestLogApi.getRequestLogs({
        uid: user.uid,
        page,
        pageSize,
        startTime,
        endTime,
      })
      setLogs(result.data.records)
      setPagination({
        current: result.data.page,
        pageSize: result.data.pageSize,
        total: result.data.total,
      })
    } catch (error: any) {
      message.error(error.message || '获取请求日志失败')
    } finally {
      setLoading(false)
    }
  }

  // 页面加载时获取数据
  useEffect(() => {
    if (user?.uid) {
      fetchRequestLogs()
    }
  }, [user?.uid])

  // 处理查询
  const handleSearch = () => {
    const startTime = dateRange?.[0]?.toISOString()
    const endTime = dateRange?.[1]?.toISOString()
    fetchRequestLogs(1, pagination.pageSize, startTime, endTime)
  }

  // 处理重置
  const handleReset = () => {
    setDateRange(null)
    fetchRequestLogs(1, pagination.pageSize)
  }

  // 处理分页变化
  const handleTableChange = (newPagination: TablePaginationConfig) => {
    const startTime = dateRange?.[0]?.toISOString()
    const endTime = dateRange?.[1]?.toISOString()
    fetchRequestLogs(newPagination.current, newPagination.pageSize, startTime, endTime)
  }



  // 格式化时间
  // const formatTime = (time: string) => {
  //   return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
  // }

//   const formatTime = (time: string) => {
//   if (!time) return '-'
//   // 2026-03-02T17:01:51.383Z -> 2026-03-02 17:01:51
//   return time.replace('T', ' ').replace('Z', '').slice(0, 19)
// }

const formatTime = (time: string) => {
  return dayjs.utc(time).format('YYYY-MM-DD HH:mm:ss')
}

  // 表格列配置
  const columns: ColumnsType<RequestLog> = [
    {
      title: '请求时间',
      dataIndex: 'requestTime',
      key: 'requestTime',
      width: 250,
      render: (time: string) => formatTime(time),
    },
    {
      title: '使用模型',
      dataIndex: 'model',
      key: 'model',
      width: 220,
      render: (model: string) => <Tag color="blue">{model}</Tag>,
    },
    {
      title: 'INPUT TOKENS',
      dataIndex: 'inputTokens',
      key: 'inputTokens',
      width: 120,
      align: 'right',
      render: (tokens: number) => tokens.toLocaleString(),
    },
    {
      title: 'OUTPUT TOKENS',
      dataIndex: 'outputTokens',
      key: 'outputTokens',
      width: 150,
      align: 'right',
      render: (tokens: number) => tokens.toLocaleString(),
    },
    {
      title: '请求ID',
      dataIndex: 'requestId',
      key: 'requestId',
      ellipsis: true,
      render: (id: string) => (
        <span style={{ fontFamily: 'monospace', fontSize: '12px' }}>{id}</span>
      ),
    },
  ]

  return (
    <div className="request-logs-page">
      <div className="page-header">
        <h1>请求日志历史</h1>
        <p className="page-description">查看API请求记录和Token使用情况</p>
      </div>

      <Card className="search-card">
        <Row gutter={16}>
          <Col span={18}>
            <Space size="middle">
              <span className="search-label">时间范围：</span>
              <RangePicker
                showTime
                format="YYYY-MM-DD HH:mm:ss"
                placeholder={['开始时间', '结束时间']}
                value={dateRange}
                onChange={setDateRange}
                style={{ width: 400 }}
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
              <Button
                icon={<ReloadOutlined />}
                onClick={handleReset}
              >
                重置
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Card>
        <Table
          columns={columns}
          dataSource={logs}
          rowKey="id"
          loading={loading}
          pagination={pagination}
          onChange={handleTableChange}
          scroll={{ x: 1000 }}
        />
      </Card>
    </div>
  )
}
