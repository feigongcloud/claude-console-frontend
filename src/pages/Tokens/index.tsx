import { useState, useEffect } from 'react'
import {
  Table,
  Card,
  Button,
  Input,
  Space,
  message,
  Modal,
  Form,
  Tag,
  Popconfirm,
  Spin,
  Empty,
  Select,
} from 'antd'
import {
  CopyOutlined,
  ReloadOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  RightOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { tokenApi } from '../../services/api/token'
import type { Token } from '../../types/token'
import './Tokens.css'

// Helper function to convert status number to string
// const getStatusText = (status: number): { color: string; text: string } => {
//   switch (status) {
//     case 1:
//       return { color: 'success', text: '启用' }
//     case 0:
//       return { color: 'default', text: '禁用' }
//     case -1:
//       return { color: 'error', text: '已删除' }
//     default:
//       return { color: 'default', text: '未知' }
//   }
// }

export default function Tokens() {
  const navigate = useNavigate()

  // Token list state
  const [tokens, setTokens] = useState<Token[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [tableLoading, setTableLoading] = useState<boolean>(false)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  })

  // Modal state
  const [createModalVisible, setCreateModalVisible] = useState(false)
  const [editModalVisible, setEditModalVisible] = useState(false)
  const [editingToken, setEditingToken] = useState<Token | null>(null)

  // Forms
  const [createForm] = Form.useForm()
  const [editForm] = Form.useForm()

  // Tutorial section state
  const [selectedTokenId, setSelectedTokenId] = useState<string>('')
  const [vipApiUrl, setVipApiUrl] = useState<string>('')

  // Fetch token list
  const fetchTokenList = async () => {
    try {
      setTableLoading(true)
      const result = await tokenApi.listTokens({
        page: pagination.current,
        pageSize: pagination.pageSize,
      })
      setTokens(result.data.tokens || []) // Use 'tokens' field from backend
      setPagination({
        ...pagination,
        total: result.data.total,
      })

      // Auto-select first active token for tutorial
      if (result.data.tokens && result.data.tokens.length > 0 && !selectedTokenId) {
        const firstActive = result.data.tokens.find((t) => t.status === 1) // status 1 = active
        if (firstActive) {
          setSelectedTokenId(String(firstActive.id))
        }
      }
    } catch (error: any) {
      message.error(error.message || '获取令牌列表失败')
    } finally {
      setTableLoading(false)
    }
  }

  // Fetch VIP info for backward compatibility
  const fetchVipInfo = async () => {
    try {
      const result = await tokenApi.getTokenInfo()
      if (result.data.isVip) {
        setVipApiUrl(result.data.vipApiUrl)
      }
    } catch (error) {
      // Silently fail, VIP info is optional
      console.error('Failed to fetch VIP info:', error)
    }
  }

  // Initial load
  useEffect(() => {
    const init = async () => {
      setLoading(true)
      await Promise.all([fetchTokenList(), fetchVipInfo()])
      setLoading(false)
    }
    init()
  }, [pagination.current, pagination.pageSize])

  // Copy token to clipboard
  const handleCopyToken = (token: string) => {
    navigator.clipboard.writeText(token).then(() => {
      message.success('令牌已复制到剪贴板')
    })
  }

  // Create token
  const handleCreateToken = async () => {
    try {
      const values = await createForm.validateFields()
      setLoading(true)
      const result = await tokenApi.createToken(values)

      // Auto-copy new token (use 'token' field)
      const newToken = result.data.token?.token || result.data.token
      if (typeof newToken === 'string') {
        await navigator.clipboard.writeText(newToken)
      } else if (newToken && typeof newToken === 'object' && 'token' in newToken) {
        await navigator.clipboard.writeText(newToken.token)
      }
      message.success('令牌创建成功，已复制到剪贴板')

      setCreateModalVisible(false)
      createForm.resetFields()
      fetchTokenList()
    } catch (error: any) {
      message.error(error.message || '创建令牌失败')
    } finally {
      setLoading(false)
    }
  }

  // Edit memo
  const handleEditMemo = (record: Token) => {
    setEditingToken(record)
    editForm.setFieldsValue({ memo: record.memo })
    setEditModalVisible(true)
  }

  const handleUpdateMemo = async () => {
    if (!editingToken) return

    try {
      const values = await editForm.validateFields()
      setLoading(true)
      await tokenApi.updateTokenMemo(String(editingToken.id), values)

      // Update local state
      setTokens(
        tokens.map((t) => (t.id === editingToken.id ? { ...t, memo: values.memo } : t))
      )
      message.success('备注更新成功')

      setEditModalVisible(false)
      editForm.resetFields()
      setEditingToken(null)
    } catch (error: any) {
      message.error(error.message || '更新备注失败')
    } finally {
      setLoading(false)
    }
  }

  // Regenerate token
  const handleRegenerateToken = (record: Token) => {
    Modal.confirm({
      title: '重新生成 API 令牌',
      icon: <ExclamationCircleOutlined />,
      content: `确定要重新生成令牌 "${record.memo || '无备注'}" 吗？旧令牌将立即失效。`,
      okText: '确定重新生成',
      cancelText: '取消',
      okButtonProps: { danger: true },
      async onOk() {
        try {
          const result = await tokenApi.regenerateSpecificToken(String(record.id))

          // Update local state (use 'token' field)
          setTokens(
            tokens.map((t) =>
              t.id === record.id ? { ...t, token: result.data.apiToken } : t
            )
          )

          // Auto-copy new token
          await navigator.clipboard.writeText(result.data.apiToken)
          message.success('令牌已重新生成，新令牌已复制到剪贴板')
        } catch (error: any) {
          message.error(error.message || '重新生成令牌失败')
          throw error // Keep modal open on error
        }
      },
    })
  }

  // Delete token
  const handleDeleteToken = async (id: string) => {
    try {
      await tokenApi.deleteToken(id)
      message.success('令牌已删除')
      fetchTokenList() // Refresh list
    } catch (error: any) {
      message.error(error.message || '删除令牌失败')
    }
  }

  // Table columns configuration
  const columns: ColumnsType<Token> = [
    {
      title: 'Token',
      dataIndex: 'token', // Use 'token' field from backend
      key: 'token',
      width: 400,
      render: (token: string) => (
        <Space.Compact style={{ width: '100%' }} size="small">
          <Input
            value={token}
            readOnly
            size="small"
            className="token-input-cell"
            style={{
              fontFamily: 'IBM Plex Mono, monospace',
              fontSize: '13px',
              backgroundColor: '#f9fafb',
            }}
          />
          <Button
            icon={<CopyOutlined />}
            onClick={() => handleCopyToken(token)}
            size="small"
          >
            复制
          </Button>
        </Space.Compact>
      ),
    },
    {
      title: '备注',
      dataIndex: 'memo',
      key: 'memo',
      width: 120,
      ellipsis: true,
      render: (memo: string | null) =>
        memo ? (
          <span style={{ color: '#1f2937' }}>{memo}</span>
        ) : (
          <span style={{ color: '#9ca3af' }}>无备注</span>
        ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 220,
      render: (time: string) => dayjs.utc(time).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '使用次数',
      dataIndex: 'requestCount', // Use 'requestCount' field from backend
      key: 'requestCount',
      width: 100,
      align: 'right',
      render: (count: number) => (
        <span style={{ fontFamily: 'IBM Plex Mono, monospace' }}>
          {count.toLocaleString()}
        </span>
      ),
    },
    {
      title: '累计费用(USD)',
      dataIndex: 'totalCost',
      key: 'totalCost',
      width: 120,
      render: (cost: number) => {
        return <Tag color="blue">{cost.toFixed(4)}</Tag>
      },
    },
    // {
    //   title: '状态',
    //   dataIndex: 'status',
    //   key: 'status',
    //   width: 100,
    //   render: (status: number) => {
    //     const config = getStatusText(status)
    //     return <Tag color={config.color}>{config.text}</Tag>
    //   },
    // },
    {
      title: '最近使用',
      dataIndex: 'lastUsedAt',
      key: 'lastUsedAt',
      width: 200,
      render: (time: string | null) =>
        time ? (
          dayjs.utc(time).format('YYYY-MM-DD HH:mm:ss')
        ) : (
          <span style={{ color: '#9ca3af' }}>未使用</span>
        ),
    },
    
    {
      title: '操作',
      key: 'actions',
      fixed: 'right',
      width: 250,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEditMemo(record)}
            size="small"
            disabled={record.status === -1} // -1 = deleted
          >
            编辑备注
          </Button>
          <Button
            type="link"
            icon={<ReloadOutlined />}
            onClick={() => handleRegenerateToken(record)}
            size="small"
            disabled={record.status === -1} // -1 = deleted
          >
            重新生成
          </Button>
          <Popconfirm
            title="确认删除"
            description={`确定要删除令牌 "${record.memo || '无备注'}" 吗？删除后不可恢复。`}
            onConfirm={() => handleDeleteToken(String(record.id))}
            okText="确定"
            cancelText="取消"
            okButtonProps={{ danger: true }}
            disabled={record.status === -1} // -1 = deleted
          >
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              size="small"
              disabled={record.status === -1} // -1 = deleted
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  // Get code content for tutorial
  const getCodeContent = (apiToken: string) => {
    if (!apiToken) {
      return '# 请先选择一个令牌'
    }

    return `# 设置环境变量
# cc.vdnlink.cn 已针对国内网络进行优化,
# 无需科学上网, 部分地区若出现 connect error / timeout
# 请尝试更换网络或开关梯子
export ANTHROPIC_BASE_URL=https://cc.vdnlink.cn
export ANTHROPIC_AUTH_TOKEN=${apiToken}

# 拉长客户端等待，避免上游超时导致前端先断
export API_TIMEOUT_MS=600000

# 关闭非必要流量（遥测/错误上报/bug 命令/自动更新）
export CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1

# 安装方式一: 原生安装 macOS, Linux, WSL
curl -fsSL https://claude.ai/install.sh | bash

# 安装方式二: 通过 npm 安装 claude code
npm install -g @anthropic-ai/claude-code
claude`
  }

  // Get selected token
  const selectedToken = tokens.find((t) => String(t.id) === selectedTokenId)

  // Loading state
  if (loading) {
    return (
      <div className="tokens-page">
        <div className="page-header">
          <h1>API 令牌</h1>
          <p className="page-description">管理您的 API 访问令牌</p>
        </div>
        <Card>
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Spin size="large" tip="正在加载令牌信息..." />
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="tokens-page">
      <div className="page-header">
        <div>
          <h1>API 令牌</h1>
          <p className="page-description">管理您的 API 访问令牌，支持创建多个令牌用于不同场景</p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setCreateModalVisible(true)}
          size="large"
        >
          创建令牌
        </Button>
      </div>

      {/* Token Table */}
      <Card className="token-card">
        {tokens.length === 0 && !tableLoading ? (
          <Empty description="暂无令牌" image={Empty.PRESENTED_IMAGE_SIMPLE}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setCreateModalVisible(true)}
            >
              创建第一个令牌
            </Button>
          </Empty>
        ) : (
          <Table
            columns={columns}
            dataSource={tokens}
            loading={tableLoading}
            rowKey="id"
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: pagination.total,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 个令牌`,
              onChange: (page, pageSize) => {
                setPagination({ ...pagination, current: page, pageSize })
              },
            }}
            scroll={{ x: 1400 }}
          />
        )}
      </Card>

      {/* Quick Use Tutorial */}
      {tokens.length > 0 && (
        <Card className="quick-use-card">
          <h2>快捷使用 - Claude Code</h2>

          <div className="token-selector" style={{ marginBottom: 16 }}>
            <span style={{ marginRight: 8 }}>选择令牌：</span>
            <Select
              style={{ width: 500 }}
              placeholder="请选择要使用的令牌"
              value={selectedTokenId}
              onChange={setSelectedTokenId}
              options={tokens
                .filter((t) => t.status === 1) // status 1 = active
                .map((t) => ({
                  label: t.memo
                    ? `${t.memo} (${t.token.slice(0, 20)}...)`
                    : `${t.token.slice(0, 20)}...`,
                  value: String(t.id),
                }))}
            />
          </div>

          <div className="code-block">
            <pre className="code-content">
              <code>{getCodeContent(selectedToken?.token || '')}</code>
            </pre>
          </div>

          {vipApiUrl && (
            <div className="vip-api-section">
              <p className="vip-tip">
                付费用户，您可使用专属 API 地址：
                <code className="vip-url">{vipApiUrl}</code>
              </p>
            </div>
          )}

          <p className="tutorial-tip">
            详细教程请查看{' '}
            <Button
              type="link"
              onClick={() => navigate('/tutorial')}
              style={{ padding: 0 }}
            >
              使用教程
            </Button>
          </p>
        </Card>
      )}

      {/* Usage Record */}
      <Card className="usage-record-card">
        <div className="usage-record-header">
          <div>
            <h2>消耗记录</h2>
            <p className="usage-description">查看您的 API 使用情况和消耗详情</p>
          </div>
          <Button
            type="primary"
            icon={<RightOutlined />}
            onClick={() => navigate('/logs/requests')}
          >
            查看详情
          </Button>
        </div>
      </Card>

      {/* Create Token Modal */}
      <Modal
        title="创建新令牌"
        open={createModalVisible}
        onOk={handleCreateToken}
        onCancel={() => {
          setCreateModalVisible(false)
          createForm.resetFields()
        }}
        confirmLoading={loading}
      >
        <Form form={createForm} layout="vertical">
          <Form.Item
            name="memo"
            label="备注说明"
            rules={[{ max: 100, message: '备注不能超过100个字符' }]}
          >
            <Input.TextArea
              placeholder="请输入令牌用途说明（可选），如：生产环境、测试环境等"
              rows={3}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* Edit Memo Modal */}
      <Modal
        title="编辑备注"
        open={editModalVisible}
        onOk={handleUpdateMemo}
        onCancel={() => {
          setEditModalVisible(false)
          editForm.resetFields()
          setEditingToken(null)
        }}
        confirmLoading={loading}
      >
        <Form form={editForm} layout="vertical">
          <Form.Item
            name="memo"
            label="备注说明"
            rules={[{ max: 100, message: '备注不能超过100个字符' }]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
