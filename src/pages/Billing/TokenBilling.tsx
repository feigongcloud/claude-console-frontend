import { useState, useEffect } from 'react'
import { Card, Table, message, DatePicker, Button, Space, Row, Col, Tag, Tooltip } from 'antd'
import { SearchOutlined, ReloadOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import type { Dayjs } from 'dayjs'
import { requestLogApi } from '../../services/api/requestLog'
import type { RequestLog } from '../../types/requestLog'
import { useAuth } from '../../hooks'
import dayjs from 'dayjs'
import './TokenBilling.css'

const { RangePicker } = DatePicker

export default function TokenBilling() {
  const { user } = useAuth()
  const [logs, setLogs] = useState<RequestLog[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  })

  // 加载账单详情数据
  const fetchBillingDetails = async (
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
      message.error(error.message || '获取账单详情失败')
    } finally {
      setLoading(false)
    }
  }

  // 页面加载时获取数据
  useEffect(() => {
    if (user?.uid) {
      fetchBillingDetails()
    }
  }, [user?.uid])

  // 处理查询
  const handleSearch = () => {
    const startTime = dateRange?.[0]?.toISOString()
    const endTime = dateRange?.[1]?.toISOString()
    fetchBillingDetails(1, pagination.pageSize, startTime, endTime)
  }

  // 处理重置
  const handleReset = () => {
    setDateRange(null)
    fetchBillingDetails(1, pagination.pageSize)
  }

  // 处理分页变化
  const handleTableChange = (newPagination: TablePaginationConfig) => {
    const startTime = dateRange?.[0]?.toISOString()
    const endTime = dateRange?.[1]?.toISOString()
    fetchBillingDetails(newPagination.current, newPagination.pageSize, startTime, endTime)
  }

  // 格式化时间
  // const formatTime = (time: string) => {
  //   return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
  // }

  const formatTime = (time: string) => {
    return dayjs.utc(time).format('YYYY-MM-DD HH:mm:ss')
  }

  // 渲染计费参数详情
  const renderBillingParams = (record: RequestLog) => {
    return (
      <div className="billing-params">
        <div className="param-row">
          <span className="param-label">Input:</span>
          <span className="param-value">{record.inputTokens.toLocaleString()}</span>
        </div>
        <div className="param-row">
          <span className="param-label">Output:</span>
          <span className="param-value">{record.outputTokens.toLocaleString()}</span>
        </div>
        {(record.cacheCreationInputTokens ?? 0) > 0 && (
          <div className="param-row cache">
            <span className="param-label">Cache Create:</span>
            <span className="param-value">{record.cacheCreationInputTokens!.toLocaleString()}</span>
          </div>
        )}
        {(record.cacheReadInputTokens ?? 0) > 0 && (
          <div className="param-row cache">
            <span className="param-label">Cache Read:</span>
            <span className="param-value">{record.cacheReadInputTokens!.toLocaleString()}</span>
          </div>
        )}
      </div>
    )
  }

  // 表格列配置
  const columns: ColumnsType<RequestLog> = [
    {
      title: '时间',
      dataIndex: 'requestTime',
      key: 'requestTime',
      width: 180,
      render: (time: string) => formatTime(time),
    },
    {
      title: '模型',
      dataIndex: 'model',
      key: 'model',
      width: 250,
      render: (model: string) => <Tag color="blue">{model}</Tag>,
    },
    {
      title: () => (
        <span>
          计费参数详情{' '}
          <Tooltip title="Input: 输入Token数 | Output: 输出Token数 | Cache Create: 缓存创建Token | Cache Read: 缓存读取Token">
            <QuestionCircleOutlined style={{ color: '#999' }} />
          </Tooltip>
        </span>
      ),
      key: 'billingParams',
      width: 200,
      render: (_, record) => renderBillingParams(record),
    },
    {
      title: '计费金额 (USD)',
      dataIndex: 'costUsd',
      key: 'costUsd',
      width: 150,
      align: 'right',
      render: (cost?: number) => {
        if (cost === undefined || cost === null) {
          return <span style={{ color: '#999' }}>-</span>
        }
        return <span className="cost-value">${cost.toFixed(6)}</span>
      },
    },
    // {
    //   title: '请求ID',
    //   dataIndex: 'requestId',
    //   key: 'requestId',
    //   ellipsis: true,
    //   render: (id: string) => (
    //     <span style={{ fontFamily: 'monospace', fontSize: '12px' }}>{id}</span>
    //   ),
    // },
  ]

  return (
    <div className="token-billing-page">
      <div className="page-header">
        <h1>账单详情</h1>
        <p className="page-description">查看每笔API请求的详细计费信息</p>
      </div>

      {/* 总费用统计 */}
      {/* <Card className="stats-card">
        <div className="total-cost">
          <span className="label">当前页总费用：</span>
          <span className="value">${totalCost.toFixed(6)} USD</span>
        </div>
      </Card> */}

      {/* 查询表单 */}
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
          dataSource={logs}
          rowKey="id"
          loading={loading}
          pagination={pagination}
          onChange={handleTableChange}
          
        />
      </Card>
    </div>
  )
}
