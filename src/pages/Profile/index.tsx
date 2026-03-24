// import { useState, useEffect } from 'react'
import { Card, Descriptions, Tag, Space } from 'antd'
import { CrownOutlined } from '@ant-design/icons'
import { useAuth } from '../../hooks'
// import { userApi } from '../../services/api/user'
import dayjs from 'dayjs'
import './Profile.css'

export default function Profile() {
  const { user } = useAuth()
  // const [form] = Form.useForm()
  // const [editMode, setEditMode] = useState(false)
  // const [loading, setLoading] = useState(false)

  // // 初始化表单
  // useEffect(() => {
  //   if (user) {
  //     form.setFieldsValue({
  //       nickname: user.nickname
  //     })
  //   }
  // }, [user, form])

  // // 保存修改
  // const handleSave = async () => {
  //   try {
  //     setLoading(true)
  //     const values = await form.validateFields()

  //     await userApi.updateProfile({
  //       nickname: values.nickname
  //     })

  //     message.success('个人资料更新成功')
  //     await refreshUser() // 刷新用户信息
  //     setEditMode(false)
  //   } catch (error: any) {
  //     if (!error.errorFields) {
  //       message.error(error.message || '更新失败')
  //     }
  //   } finally {
  //     setLoading(false)
  //   }
  // }

  // // 取消编辑
  // const handleCancel = () => {
  //   form.setFieldsValue({
  //     nickname: user?.nickname
  //   })
  //   setEditMode(false)
  // }

  return (
    <div className="profile-page">
      <div className="page-header">
        <h1>个人资料</h1>
        <p className="page-description">查看您的个人信息</p>
      </div>

      <Card
        title="基本信息"
        // extra={
        //   !editMode ? (
        //     <Button
        //       type="primary"
        //       icon={<EditOutlined />}
        //       onClick={() => setEditMode(true)}
        //     >
        //       编辑资料
        //     </Button>
        //   ) : (
        //     <Space>
        //       <Button
        //         type="primary"
        //         icon={<SaveOutlined />}
        //         onClick={handleSave}
        //         loading={loading}
        //       >
        //         保存
        //       </Button>
        //       <Button
        //         icon={<CloseOutlined />}
        //         onClick={handleCancel}
        //       >
        //         取消
        //       </Button>
        //     </Space>
        //   )
        // }
      >
        <Descriptions column={2} bordered>
          <Descriptions.Item label="UID" span={2}>
            <span className="text-mono">{user?.uid}</span>
          </Descriptions.Item>

          <Descriptions.Item label="手机号" span={2}>
            {user?.phone}
          </Descriptions.Item>

          <Descriptions.Item label="昵称" span={2}>
            {user?.nickname}
          </Descriptions.Item>

          <Descriptions.Item label="VIP状态" span={2}>
            {user?.isVip ? (
              <Space>
                <Tag color="gold" icon={<CrownOutlined />}>VIP用户</Tag>
                <span>到期时间：{dayjs.utc(user.vipExpireAt).format('YYYY-MM-DD HH:mm:ss')}</span>
              </Space>
            ) : (
              <Tag>普通用户</Tag>
            )}
          </Descriptions.Item>

          <Descriptions.Item label="账户余额" span={2}>
            <span style={{ fontSize: 16, fontWeight: 600, color: '#52c41a' }}>
              {user?.balance.toFixed(4)} {user?.currency}
            </span>
          </Descriptions.Item>

          <Descriptions.Item label="注册时间" span={2}>
            {user?.createdAt ? dayjs.utc(user.createdAt).format('YYYY-MM-DD HH:mm:ss') : '-'}
          </Descriptions.Item>
        </Descriptions>
        {/* 编辑模式已注释 */}
        {/* {!editMode ? (
          <Descriptions column={2} bordered>
            ...
          </Descriptions>
        ) : (
          <Form form={form} layout="vertical">
            ...
          </Form>
        )} */}
      </Card>
    </div>
  )
}
