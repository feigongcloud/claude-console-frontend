import { useState } from 'react'
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Tag,
  message,
  Popconfirm,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import './Accounts.css'

interface SubAccount {
  id: string
  name: string
  phone: string
  quotaLimit: number
  quotaUsed: number
  tokenCount: number
  status: 'active' | 'disabled'
  createdAt: string
}

interface AccountFormValues {
  name: string
  phone: string
  password?: string
  quotaLimit: number
}

// Mock data
const mockAccounts: SubAccount[] = [
  {
    id: '1',
    name: '生产环境账号',
    phone: '138****8888',
    quotaLimit: 500000,
    quotaUsed: 325000,
    tokenCount: 3,
    status: 'active',
    createdAt: '2026-01-15 10:30:00',
  },
  {
    id: '2',
    name: '测试账号A',
    phone: '139****6666',
    quotaLimit: 200000,
    quotaUsed: 85000,
    tokenCount: 2,
    status: 'active',
    createdAt: '2026-01-20 14:22:00',
  },
  {
    id: '3',
    name: '开发环境',
    phone: '186****1234',
    quotaLimit: 100000,
    quotaUsed: 42000,
    tokenCount: 1,
    status: 'active',
    createdAt: '2026-01-22 09:15:00',
  },
  {
    id: '4',
    name: '预发布账号',
    phone: '188****5678',
    quotaLimit: 150000,
    quotaUsed: 0,
    tokenCount: 0,
    status: 'disabled',
    createdAt: '2026-01-25 16:45:00',
  },
]

export default function Accounts() {
  const [accounts, setAccounts] = useState<SubAccount[]>(mockAccounts)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingAccount, setEditingAccount] = useState<SubAccount | null>(null)
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  const columns: ColumnsType<SubAccount> = [
    {
      title: '账号名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
      width: 130,
      render: (phone: string) => <span className="text-mono">{phone}</span>,
    },
    {
      title: '额度上限',
      dataIndex: 'quotaLimit',
      key: 'quotaLimit',
      width: 120,
      render: (limit: number) => (
        <span className="text-mono">{limit.toLocaleString()}</span>
      ),
    },
    {
      title: '已用额度',
      dataIndex: 'quotaUsed',
      key: 'quotaUsed',
      width: 120,
      render: (used: number) => (
        <span className="text-mono text-amber">{used.toLocaleString()}</span>
      ),
    },
    {
      title: '使用率',
      key: 'usageRate',
      width: 100,
      render: (_, record) => {
        const rate = (record.quotaUsed / record.quotaLimit * 100).toFixed(1)
        return <span className="text-mono">{rate}%</span>
      },
    },
    {
      title: '令牌数量',
      dataIndex: 'tokenCount',
      key: 'tokenCount',
      width: 100,
      render: (count: number) => <span className="text-mono">{count}</span>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={status === 'active' ? 'success' : 'default'}>
          {status === 'active' ? '启用' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (time: string) => <span className="text-mono text-secondary">{time}</span>,
    },
    {
      title: '操作',
      key: 'actions',
      fixed: 'right',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            size="small"
          >
            编辑
          </Button>
          <Popconfirm
            title={record.tokenCount > 0 ? "删除失败" : "确认删除"}
            description={
              record.tokenCount > 0
                ? `该账号有 ${record.tokenCount} 个令牌，无法删除`
                : "确定要删除该子账号吗？"
            }
            onConfirm={() => record.tokenCount === 0 && handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
            okButtonProps={{ danger: true, disabled: record.tokenCount > 0 }}
          >
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              size="small"
              disabled={record.tokenCount > 0}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const handleAdd = () => {
    setEditingAccount(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record: SubAccount) => {
    setEditingAccount(record)
    form.setFieldsValue({
      name: record.name,
      phone: record.phone.replace(/\*/g, ''),
      quotaLimit: record.quotaLimit,
    })
    setModalVisible(true)
  }

  const handleDelete = async (id: string) => {
    setLoading(true)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500))
      setAccounts(accounts.filter(acc => acc.id !== id))
      message.success('删除成功')
    } catch (error) {
      message.error('删除失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    try {
      const values: AccountFormValues = await form.validateFields()
      setLoading(true)

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800))

      if (editingAccount) {
        // Update existing account
        setAccounts(accounts.map(acc =>
          acc.id === editingAccount.id
            ? { ...acc, ...values, phone: values.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') }
            : acc
        ))
        message.success('更新成功')
      } else {
        // Add new account
        const newAccount: SubAccount = {
          id: Date.now().toString(),
          name: values.name,
          phone: values.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2'),
          quotaLimit: values.quotaLimit,
          quotaUsed: 0,
          tokenCount: 0,
          status: 'active',
          createdAt: new Date().toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }).replace(/\//g, '-'),
        }
        setAccounts([newAccount, ...accounts])
        message.success('创建成功')
      }

      setModalVisible(false)
      form.resetFields()
    } catch (error) {
      console.error('Validation failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const validatePhone = (_: any, value: string) => {
    if (!value) {
      return Promise.reject(new Error('请输入手机号'))
    }
    if (!/^1[3-9]\d{9}$/.test(value)) {
      return Promise.reject(new Error('请输入有效的手机号'))
    }
    return Promise.resolve()
  }

  return (
    <div className="accounts-page">
      <div className="page-header">
        <div>
          <h1>账号管理</h1>
          <p className="page-description">管理您的子账号，设置配额和权限</p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          size="large"
          onClick={handleAdd}
        >
          新增子账号
        </Button>
      </div>

      <div className="accounts-table-wrapper">
        <Table
          columns={columns}
          dataSource={accounts}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          scroll={{ x: 1200 }}
        />
      </div>

      <Modal
        title={editingAccount ? '编辑子账号' : '新增子账号'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        confirmLoading={loading}
        width={600}
        okText="确定"
        cancelText="取消"
      >
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: 24 }}
        >
          <Form.Item
            name="name"
            label="账号名称"
            rules={[
              { required: true, message: '请输入账号名称' },
              { min: 2, max: 50, message: '账号名称长度为 2-50 个字符' },
            ]}
          >
            <Input placeholder="请输入账号名称" />
          </Form.Item>

          <Form.Item
            name="phone"
            label="手机号"
            rules={[{ validator: validatePhone }]}
          >
            <Input
              placeholder="请输入手机号"
              maxLength={11}
              disabled={!!editingAccount}
            />
          </Form.Item>

          {!editingAccount && (
            <Form.Item
              name="password"
              label="密码"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 8, max: 32, message: '密码长度为 8-32 位' },
              ]}
            >
              <Input.Password placeholder="请输入密码" />
            </Form.Item>
          )}

          <Form.Item
            name="quotaLimit"
            label="额度上限"
            rules={[
              { required: true, message: '请输入额度上限' },
              { type: 'number', min: 1, message: '额度必须大于 0' },
            ]}
          >
            <InputNumber
              placeholder="请输入额度上限"
              style={{ width: '100%' }}
              min={1}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => Number(value?.replace(/\$\s?|(,*)/g, '') || '0') as any}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
