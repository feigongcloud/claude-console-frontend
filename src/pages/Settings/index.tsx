import { useState } from 'react'
import { Card, Form, Input, Button, message, Space } from 'antd'
import { LockOutlined } from '@ant-design/icons'
import { userApi } from '../../services/api/user'
// import type { ThemeMode } from '../../types/user'
import './Settings.css'

export default function Settings() {
  const [passwordForm] = Form.useForm()
  const [passwordLoading, setPasswordLoading] = useState(false)
  // const [theme, setTheme] = useState<ThemeMode>('dark')
  // const [themeLoading, setThemeLoading] = useState(false)

  // // 加载用户设置
  // useEffect(() => {
  //   fetchSettings()
  // }, [])

  // const fetchSettings = async () => {
  //   try {
  //     const settings = await userApi.getSettings()
  //     setTheme(settings.theme)
  //   } catch (error) {
  //     console.error('获取设置失败:', error)
  //   }
  // }

  // 修改密码
  const handleChangePassword = async () => {
    try {
      setPasswordLoading(true)
      const values = await passwordForm.validateFields()

      await userApi.changePassword({
        oldPassword: values.oldPassword,
        newPassword: values.newPassword
      })

      message.success('密码修改成功')
      passwordForm.resetFields()
    } catch (error: any) {
      if (!error.errorFields) {
        message.error(error.message || '密码修改失败')
      }
    } finally {
      setPasswordLoading(false)
    }
  }

  // // 切换主题
  // const handleThemeChange = async (checked: boolean) => {
  //   const newTheme: ThemeMode = checked ? 'light' : 'dark'

  //   try {
  //     setThemeLoading(true)
  //     setTheme(newTheme)

  //     await userApi.updateSettings({
  //       theme: newTheme
  //     })

  //     message.success('主题设置已保存')

  //     // TODO: 实际切换主题样式
  //     // 可以通过修改document.documentElement.setAttribute('data-theme', newTheme)
  //     // 或者使用Context来管理主题状态
  //   } catch (error: any) {
  //     message.error(error.message || '主题设置保存失败')
  //     setTheme(theme) // 恢复原主题
  //   } finally {
  //     setThemeLoading(false)
  //   }
  // }

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1>账号设置</h1>
        <p className="page-description">管理您的账号安全和偏好设置</p>
      </div>

      {/* 修改密码 */}
      <Card
        title={
          <Space>
            <LockOutlined />
            <span>修改密码</span>
          </Space>
        }
        style={{ marginBottom: 24 }}
      >
        <Form
          form={passwordForm}
          layout="vertical"
          onFinish={handleChangePassword}
          style={{ maxWidth: 500 }}
        >
          <Form.Item
            label="当前密码"
            name="oldPassword"
            rules={[
              { required: true, message: '请输入当前密码' }
            ]}
          >
            <Input.Password
              placeholder="请输入当前密码"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="新密码"
            name="newPassword"
            rules={[
              { required: true, message: '请输入新密码' },
              { min: 6, message: '密码长度至少6位' },
              {
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{6,}$/,
                message: '密码必须包含大小写字母和数字'
              }
            ]}
          >
            <Input.Password
              placeholder="请输入新密码（至少6位，包含大小写字母和数字）"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="确认新密码"
            name="confirmPassword"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: '请再次输入新密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve()
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'))
                },
              }),
            ]}
          >
            <Input.Password
              placeholder="请再次输入新密码"
              size="large"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={passwordLoading}
              size="large"
            >
              修改密码
            </Button>
          </Form.Item>
        </Form>
      </Card>

      {/* 主题设置 */}
      {/* <Card
        title={
          <Space>
            <BulbOutlined />
            <span>主题设置</span>
          </Space>
        }
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: 500 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>
              亮色模式
            </div>
            <div style={{ fontSize: 13, color: '#8b949e' }}>
              切换为亮色主题（当前：{theme === 'dark' ? '暗色' : '亮色'}）
            </div>
          </div>
          <Switch
            checked={theme === 'light'}
            onChange={handleThemeChange}
            loading={themeLoading}
          />
        </div>
      </Card> */}
    </div>
  )
}
