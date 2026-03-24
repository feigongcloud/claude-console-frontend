import { Form, Input, Button, Checkbox, Card, message, Modal, Steps } from 'antd'
import { LockOutlined, MobileOutlined, SafetyOutlined } from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../../hooks'
import { authApi } from '../../services'
import AICodeLogo from '../../components/common/AICodeLogo'
import './Login.css'

interface LoginFormValues {
  phone: string
  password: string
  remember: boolean
}

// interface ResetPasswordFormValues {
//   phone: string
//   verifyCode: string
//   newPassword: string
//   confirmPassword: string
// }

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [loading, setLoading] = useState(false)
  const [resetPasswordVisible, setResetPasswordVisible] = useState(false)
  const [resetStep, setResetStep] = useState(0)
  const [resetForm] = Form.useForm()
  const [countdown, setCountdown] = useState(0)
  const [resetPhone, setResetPhone] = useState('')
  const [resetToken, setResetToken] = useState('')

  const onFinish = async (values: LoginFormValues) => {
    setLoading(true)

    try {
      // 调用真实 API 登录
      await login({
        phone: values.phone,
        password: values.password,
      })

      // 登录成功，重定向到之前访问的页面或 dashboard
      const from = (location.state as any)?.from?.pathname || '/dashboard'
      navigate(from, { replace: true })
    } catch (error) {
      // 错误已在 AuthContext 和 axios 拦截器中处理
      console.error('Login failed:', error)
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

  // 打开忘记密码对话框
  const handleForgotPassword = () => {
    setResetPasswordVisible(true)
    setResetStep(0)
    resetForm.resetFields()
    setCountdown(0)
  }

  // 发送验证码
  const handleSendCode = async () => {
    try {
      const phone = resetForm.getFieldValue('phone')
      await resetForm.validateFields(['phone'])

      // 调用真实 API
      const response = await authApi.sendResetCode({ phone })

      // 发送验证码成功提示
      message.success('验证码已发送')
      setResetPhone(phone)

      // 开始倒计时（使用服务器返回的过期时间）
      let count = response.data.expireIn
      setCountdown(count)
      const timer = setInterval(() => {
        count -= 1
        setCountdown(count)
        if (count <= 0) {
          clearInterval(timer)
        }
      }, 1000)
    } catch (error: any) {
      if (error.errorFields) {
        message.error('请先输入正确的手机号')
      } else {
        // 错误已在 axios 拦截器中处理
        console.error('发送验证码失败:', error)
      }
    }
  }

  // 验证验证码并进入下一步
  const handleVerifyCode = async () => {
    try {
      const values = await resetForm.validateFields(['phone', 'verifyCode'])

      // 调用真实 API 验证验证码
      const response = await authApi.verifyResetCode({
        phone: values.phone,
        verifyCode: values.verifyCode,
      })

      // 保存 resetToken
      setResetToken(response.data.resetToken)

      setResetStep(1)
      // 验证码验证成功提示
      message.success('验证码验证成功')
    } catch (error) {
      // 错误已在 axios 拦截器中处理
      console.error('验证码验证失败:', error)
    }
  }

  // 重置密码
  const handleResetPassword = async () => {
    try {
      const values = await resetForm.validateFields(['newPassword', 'confirmPassword'])

      // 调用真实 API 重置密码
      await authApi.resetPassword({
        resetToken: resetToken,
        newPassword: values.newPassword,
      })

      // 重置密码成功提示
      message.success('密码重置成功，请使用新密码登录')
      setResetPasswordVisible(false)
      setResetStep(0)
      resetForm.resetFields()
      setResetToken('')
    } catch (error) {
      // 错误已在 axios 拦截器中处理
      console.error('密码重置失败:', error)
    }
  }

  // 关闭对话框
  const handleResetCancel = () => {
    setResetPasswordVisible(false)
    setResetStep(0)
    resetForm.resetFields()
    setCountdown(0)
    setResetToken('')
  }

  return (
    <div className="login-page">
      <div className="login-background">
        <div className="grid-pattern"></div>
      </div>

      <div className="login-container">
        <Card className="login-card">
          <div className="login-header">
            <div className="logo">
              <AICodeLogo size={40} className="logo-icon" />
            </div>
            <h1>客户控制台</h1>
            {/* <p>AI 驱动的智能管理平台</p> */}
          </div>

          <Form
            name="login"
            initialValues={{ remember: true }}
            onFinish={onFinish}
            size="large"
            className="login-form"
          >
            <Form.Item
              name="phone"
              rules={[
                { validator: validatePhone }
              ]}
            >
              <Input
                prefix={<MobileOutlined />}
                placeholder="手机号"
                maxLength={11}
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 8, message: '密码至少8位' },
                { max: 32, message: '密码最多32位' }
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="密码"
              />
            </Form.Item>

            <Form.Item>
              <div className="login-options">
                <Form.Item name="remember" valuePropName="checked" noStyle>
                  <Checkbox>记住我</Checkbox>
                </Form.Item>
                <a onClick={handleForgotPassword} className="forgot-link">
                  忘记密码？
                </a>
              </div>
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                className="login-button"
              >
                登录
              </Button>
            </Form.Item>

            {/* <div className="login-footer">
              <a href="/login/change-password">修改密码</a>
            </div> */}
          </Form>
        </Card>

        <div className="login-info">
          <p>深圳视界云天科技有限公司 © 2026</p>
          {/* <p className="text-secondary">Built with Claude Code</p> */}
        </div>
      </div>

      {/* 忘记密码对话框 */}
      <Modal
        title="重置密码"
        open={resetPasswordVisible}
        onCancel={handleResetCancel}
        footer={null}
        width={480}
        className="reset-password-modal"
      >
        <Steps
          current={resetStep}
          size="small"
          style={{ marginBottom: 24 }}
          items={[
            { title: '验证身份' },
            { title: '设置新密码' },
          ]}
        />

        <Form
          form={resetForm}
          layout="vertical"
          size="large"
        >
          {resetStep === 0 ? (
            <>
              {/* 步骤1: 验证身份 */}
              <Form.Item
                label="手机号"
                name="phone"
                rules={[{ validator: validatePhone }]}
              >
                <Input
                  prefix={<MobileOutlined />}
                  placeholder="请输入手机号"
                  maxLength={11}
                />
              </Form.Item>

              <Form.Item
                label="验证码"
                name="verifyCode"
                rules={[
                  { required: true, message: '请输入验证码' },
                  { len: 6, message: '验证码为6位数字' }
                ]}
              >
                <Input
                  prefix={<SafetyOutlined />}
                  placeholder="请输入验证码"
                  maxLength={6}
                  suffix={
                    <Button
                      type="link"
                      disabled={countdown > 0}
                      onClick={handleSendCode}
                      style={{ padding: 0 }}
                    >
                      {countdown > 0 ? `${countdown}秒后重试` : '发送验证码'}
                    </Button>
                  }
                />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  block
                  onClick={handleVerifyCode}
                >
                  下一步
                </Button>
              </Form.Item>
            </>
          ) : (
            <>
              {/* 步骤2: 设置新密码 */}
              <div style={{ marginBottom: 16, color: '#6b7280' }}>
                手机号: {resetPhone}
              </div>

              <Form.Item
                label="新密码"
                name="newPassword"
                rules={[
                  { required: true, message: '请输入新密码' },
                  { min: 8, message: '密码至少8位' },
                  { max: 32, message: '密码最多32位' },
                  {
                    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]/,
                    message: '密码需包含大小写字母和数字'
                  }
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="请输入新密码"
                />
              </Form.Item>

              <Form.Item
                label="确认密码"
                name="confirmPassword"
                dependencies={['newPassword']}
                rules={[
                  { required: true, message: '请确认新密码' },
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
                  prefix={<LockOutlined />}
                  placeholder="请再次输入新密码"
                />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  block
                  onClick={handleResetPassword}
                >
                  重置密码
                </Button>
              </Form.Item>

              <Form.Item>
                <Button
                  block
                  onClick={() => setResetStep(0)}
                >
                  返回上一步
                </Button>
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>
    </div>
  )
}
