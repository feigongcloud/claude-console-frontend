# 修改密码 API 需求文档

## 文档信息

- **版本**: v1.0
- **创建日期**: 2026-03-06
- **API 端点**: `/api/user/password`
- **功能概述**: 允许已登录用户修改账号密码

---

## 1. 接口说明

### 1.1 基本信息

| 项目 | 内容 |
|------|------|
| **接口名称** | 修改密码 |
| **请求URL** | `/api/user/password` |
| **请求方式** | `PUT` |
| **认证方式** | Bearer Token (JWT) |
| **Content-Type** | `application/json` |

### 1.2 功能描述

- 允许已登录用户修改账号登录密码
- 需要验证当前密码的正确性
- 新密码必须满足安全强度要求
- 修改成功后不影响当前登录状态（Token 仍然有效）

---

## 2. 请求参数

### 2.1 Headers

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `Authorization` | string | 是 | Bearer Token，格式：`Bearer <access_token>` |
| `Content-Type` | string | 是 | 固定值：`application/json` |

### 2.2 Request Body

```json
{
  "oldPassword": "string",
  "newPassword": "string"
}
```

| 字段名 | 类型 | 必填 | 长度限制 | 说明 |
|--------|------|------|----------|------|
| `oldPassword` | string | 是 | 8-32 | 当前密码（原密码） |
| `newPassword` | string | 是 | 8-32 | 新密码 |

### 2.3 新密码强度要求

新密码必须同时满足以下条件：

1. **长度**: 8-32 个字符
2. **包含大写字母**: 至少一个 (A-Z)
3. **包含小写字母**: 至少一个 (a-z)
4. **包含数字**: 至少一个 (0-9)
5. **允许的特殊字符**: `@$!%*?&`（可选）
6. **不能与旧密码相同**

**正则表达式**:
```regex
^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,32}$
```

---

## 3. 响应格式

### 3.1 成功响应

**HTTP Status Code**: `200 OK`

```json
{
  "code": 0,
  "message": "密码修改成功",
  "data": null
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | number | 业务状态码，0 表示成功 |
| `message` | string | 响应消息 |
| `data` | null | 成功时返回 null |

### 3.2 失败响应

**HTTP Status Code**: `400 Bad Request` / `401 Unauthorized`

```json
{
  "code": 4001,
  "message": "旧密码错误",
  "data": null
}
```

---

## 4. 错误码定义

| 错误码 | HTTP状态码 | 说明 | 示例消息 |
|--------|-----------|------|----------|
| `0` | 200 | 成功 | "密码修改成功" |
| `4001` | 400 | 旧密码错误 | "旧密码错误" |
| `4002` | 400 | 新密码格式不符合要求 | "密码必须包含大小写字母和数字" |
| `4003` | 400 | 新旧密码相同 | "新密码不能与旧密码相同" |
| `4004` | 400 | 密码长度不符合要求 | "密码长度应为8-32个字符" |
| `4005` | 400 | 请求参数缺失 | "oldPassword 和 newPassword 不能为空" |
| `4010` | 401 | 未登录或 Token 无效 | "请先登录" |
| `4011` | 401 | Token 已过期 | "登录已过期，请重新登录" |
| `5000` | 500 | 服务器内部错误 | "服务器错误，请稍后重试" |

---

## 5. 业务规则

### 5.1 验证流程

1. **Token 验证**: 检查请求头中的 Bearer Token 是否有效
2. **用户身份**: 从 Token 中解析出 `userId`
3. **参数验证**: 检查 `oldPassword` 和 `newPassword` 是否为空
4. **旧密码验证**: 验证 `oldPassword` 是否与数据库中的密码匹配
5. **新密码强度**: 验证 `newPassword` 是否符合强度要求
6. **新旧密码对比**: 检查新密码是否与旧密码相同
7. **更新密码**: 将新密码加密后存入数据库

### 5.2 密码加密

- **算法**: BCrypt
- **Salt Rounds**: 10（推荐）
- **密码哈希**: 使用 BCrypt 生成哈希值存储，不存储明文密码

### 5.3 安全考虑

1. **旧密码验证必须成功**: 防止未授权的密码修改
2. **新密码不能与旧密码相同**: 强制用户真正更换密码
3. **密码复杂度要求**: 防止弱密码
4. **Token 有效性**: 修改密码后，当前 Token 仍然有效（可选：可以考虑让其他设备的 Token 失效）
5. **操作日志**: 记录密码修改操作（用户ID、时间戳、IP地址）

### 5.4 可选增强功能（未来扩展）

- 发送短信验证码进行二次验证
- 密码修改后发送通知短信/邮件
- 强制其他设备重新登录（踢出其他会话）
- 记录密码历史，防止重复使用最近的密码

---

## 6. 请求示例

### 6.1 cURL 示例

```bash
curl -X PUT 'http://192.168.31.232:3000/api/user/password' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' \
  -H 'Content-Type: application/json' \
  -d '{
    "oldPassword": "OldPass123",
    "newPassword": "NewPass456"
  }'
```

### 6.2 JavaScript (Axios) 示例

```javascript
import axios from 'axios'

const changePassword = async (oldPassword, newPassword) => {
  try {
    const response = await axios.put(
      'http://192.168.31.232:3000/api/user/password',
      {
        oldPassword: oldPassword,
        newPassword: newPassword
      },
      {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      }
    )

    console.log('密码修改成功:', response.data.message)
    return response.data
  } catch (error) {
    if (error.response) {
      console.error('错误:', error.response.data.message)
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// 使用示例
changePassword('OldPass123', 'NewPass456')
  .then(() => alert('密码修改成功'))
  .catch(err => alert(`修改失败: ${err.message}`))
```

### 6.3 前端表单验证示例

```javascript
// 新密码验证规则（Ant Design Form）
{
  label: '新密码',
  name: 'newPassword',
  rules: [
    { required: true, message: '请输入新密码' },
    { min: 8, message: '密码长度至少8位' },
    { max: 32, message: '密码长度最多32位' },
    {
      pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,32}$/,
      message: '密码必须包含大小写字母和数字'
    }
  ]
}

// 确认密码验证
{
  label: '确认新密码',
  name: 'confirmPassword',
  dependencies: ['newPassword'],
  rules: [
    { required: true, message: '请再次输入新密码' },
    ({ getFieldValue }) => ({
      validator(_, value) {
        if (!value || getFieldValue('newPassword') === value) {
          return Promise.resolve()
        }
        return Promise.reject(new Error('两次输入的密码不一致'))
      }
    })
  ]
}
```

---

## 7. 响应示例

### 7.1 成功响应

```json
{
  "code": 0,
  "message": "密码修改成功",
  "data": null
}
```

### 7.2 旧密码错误

```json
{
  "code": 4001,
  "message": "旧密码错误",
  "data": null
}
```

### 7.3 新密码格式不符合要求

```json
{
  "code": 4002,
  "message": "密码必须包含大小写字母和数字",
  "data": null
}
```

### 7.4 新旧密码相同

```json
{
  "code": 4003,
  "message": "新密码不能与旧密码相同",
  "data": null
}
```

### 7.5 Token 失效

```json
{
  "code": 4011,
  "message": "登录已过期，请重新登录",
  "data": null
}
```

---

## 8. 前端实现要点

### 8.1 用户体验优化

1. **表单验证**:
   - 前端先进行格式验证，减少不必要的请求
   - 实时显示密码强度（弱/中/强）
   - 清晰的错误提示信息

2. **密码可见性切换**:
   - 提供"显示/隐藏密码"按钮
   - 使用 `<Input.Password>` 组件

3. **成功反馈**:
   - 修改成功后显示成功提示
   - 自动清空表单
   - 可选：自动跳转或关闭弹窗

4. **错误处理**:
   - 区分不同错误类型（旧密码错误、格式错误等）
   - 针对性的错误提示
   - 旧密码错误时，仅清空旧密码输入框

### 8.2 安全建议

1. **不在前端存储密码**: 表单提交后立即清空
2. **HTTPS 传输**: 生产环境必须使用 HTTPS
3. **防止暴力破解**: 限制密码修改频率（后端实现）
4. **密码强度提示**: 引导用户设置更安全的密码

---

## 9. 后端实现伪代码

```javascript
// PUT /api/user/password
async function changePassword(req, res) {
  try {
    // 1. 从 Token 获取用户 ID
    const userId = req.user.id  // 假设中间件已解析 Token

    // 2. 获取请求参数
    const { oldPassword, newPassword } = req.body

    // 3. 参数验证
    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        code: 4005,
        message: 'oldPassword 和 newPassword 不能为空',
        data: null
      })
    }

    // 4. 新密码长度验证
    if (newPassword.length < 8 || newPassword.length > 32) {
      return res.status(400).json({
        code: 4004,
        message: '密码长度应为8-32个字符',
        data: null
      })
    }

    // 5. 新密码强度验证
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,32}$/
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        code: 4002,
        message: '密码必须包含大小写字母和数字',
        data: null
      })
    }

    // 6. 查询用户
    const user = await User.findById(userId)
    if (!user) {
      return res.status(401).json({
        code: 4010,
        message: '用户不存在',
        data: null
      })
    }

    // 7. 验证旧密码
    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password)
    if (!isOldPasswordValid) {
      return res.status(400).json({
        code: 4001,
        message: '旧密码错误',
        data: null
      })
    }

    // 8. 检查新旧密码是否相同
    if (oldPassword === newPassword) {
      return res.status(400).json({
        code: 4003,
        message: '新密码不能与旧密码相同',
        data: null
      })
    }

    // 9. 加密新密码
    const hashedPassword = await bcrypt.hash(newPassword, 10)

    // 10. 更新数据库
    await User.updateOne(
      { _id: userId },
      {
        password: hashedPassword,
        updatedAt: new Date()
      }
    )

    // 11. 记录操作日志（可选）
    await OperationLog.create({
      userId: userId,
      operation: 'CHANGE_PASSWORD',
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      timestamp: new Date()
    })

    // 12. 返回成功响应
    return res.status(200).json({
      code: 0,
      message: '密码修改成功',
      data: null
    })

  } catch (error) {
    console.error('Change password error:', error)
    return res.status(500).json({
      code: 5000,
      message: '服务器错误，请稍后重试',
      data: null
    })
  }
}
```

---

## 10. 测试用例

### 10.1 正常场景

| 用例ID | 描述 | 旧密码 | 新密码 | 预期结果 |
|--------|------|--------|--------|----------|
| TC-001 | 正常修改密码 | `OldPass123` | `NewPass456` | 200 OK, code: 0 |
| TC-002 | 包含特殊字符的密码 | `OldPass123` | `NewPass@456!` | 200 OK, code: 0 |

### 10.2 异常场景

| 用例ID | 描述 | 旧密码 | 新密码 | 预期结果 |
|--------|------|--------|--------|----------|
| TC-003 | 旧密码错误 | `WrongPass` | `NewPass456` | 400, code: 4001 |
| TC-004 | 新密码无大写字母 | `OldPass123` | `newpass456` | 400, code: 4002 |
| TC-005 | 新密码无小写字母 | `OldPass123` | `NEWPASS456` | 400, code: 4002 |
| TC-006 | 新密码无数字 | `OldPass123` | `NewPassword` | 400, code: 4002 |
| TC-007 | 新密码太短（< 8位） | `OldPass123` | `NewP12` | 400, code: 4004 |
| TC-008 | 新密码太长（> 32位） | `OldPass123` | `NewPassword123456789012345678901234` | 400, code: 4004 |
| TC-009 | 新旧密码相同 | `OldPass123` | `OldPass123` | 400, code: 4003 |
| TC-010 | 缺少旧密码参数 | (空) | `NewPass456` | 400, code: 4005 |
| TC-011 | 缺少新密码参数 | `OldPass123` | (空) | 400, code: 4005 |
| TC-012 | Token 无效 | - | - | 401, code: 4010 |

---

## 11. 附录

### 11.1 相关接口

- `/api/auth/login` - 用户登录
- `/api/auth/logout` - 用户登出
- `/api/user/profile` - 更新用户资料

### 11.2 数据库字段

```sql
-- users 表
CREATE TABLE users (
  id VARCHAR(32) PRIMARY KEY,
  phone VARCHAR(11) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,  -- BCrypt 哈希值
  nickname VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 操作日志表（可选）
CREATE TABLE operation_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(32) NOT NULL,
  operation VARCHAR(50) NOT NULL,
  ip VARCHAR(45),
  user_agent TEXT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 11.3 修订历史

| 版本 | 日期 | 修订人 | 修订内容 |
|------|------|--------|----------|
| v1.0 | 2026-03-06 | Claude | 初始版本 |

---

**文档结束**
