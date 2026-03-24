# AI Coding 控制台 API 接口文档

## 基础信息

### 接口地址
- 开发环境: `http://localhost:3000/api`
- 生产环境: `https://api.aicoding.sh`

### 请求规范
- 接口协议: HTTPS
- 请求方式: RESTful API
- 数据格式: JSON
- 字符编码: UTF-8

### 认证方式
所有需要认证的接口都需要在请求头中携带 Token:
```
Authorization: Bearer {token}
```

### 通用响应格式

#### 成功响应
```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

#### 失败响应
```json
{
  "code": 1001,
  "message": "错误描述",
  "data": null
}
```

### 错误码说明
| 错误码 | 说明 |
|--------|------|
| 0 | 成功 |
| 1001 | 参数错误 |
| 1002 | 未授权 |
| 1003 | Token 过期 |
| 1004 | 权限不足 |
| 2001 | 资源不存在 |
| 2002 | 资源已存在 |
| 3001 | 配额不足 |
| 5000 | 服务器内部错误 |

---

## 1. 用户认证模块

### 1.1 用户登录
**接口地址**: `POST /auth/login`

**请求参数**:
```json
{
  "phone": "13800138000",
  "password": "password123"
}
```

**字段说明**:
- `phone`: 手机号，必填，11位数字
- `password`: 密码，必填，8-32位

**响应数据**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "uid": "9MWq5v",
      "phone": "138****8888",
      "isVip": true,
      "vipExpireAt": "2026-12-31T23:59:59Z"
    }
  }
}
```

**注意**: 登录仅支持手机号 + 密码方式

### 1.2 用户登出
**接口地址**: `POST /auth/logout`

**请求头**: 需要 Authorization

**响应数据**:
```json
{
  "code": 0,
  "message": "success",
  "data": null
}
```

### 1.3 获取当前用户信息
**接口地址**: `GET /auth/user`

**请求头**: 需要 Authorization

**响应数据**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "uid": "9MWq5v",
    "phone": "138****8888",
    "nickname": "用户昵称",
    "isVip": true,
    "vipExpireAt": "2026-12-31T23:59:59Z",
    "balance": 10.00,
    "currency": "USD",
    "createdAt": "2026-01-01T00:00:00Z"
  }
}
```

### 1.4 发送重置密码验证码
**接口地址**: `POST /auth/send-reset-code`

**请求参数**:
```json
{
  "phone": "13800138000"
}
```

**响应数据**:
```json
{
  "code": 0,
  "message": "验证码已发送",
  "data": {
    "expireIn": 300,
    "canResendAt": "2026-01-28T14:31:00Z"
  }
}
```

**字段说明**:
- `expireIn`: 验证码有效期（秒）
- `canResendAt`: 可以重新发送的时间

**注意事项**:
- 同一手机号 60 秒内只能发送一次
- 验证码有效期为 5 分钟
- 每日同一手机号最多发送 10 次

### 1.5 验证重置密码验证码
**接口地址**: `POST /auth/verify-reset-code`

**请求参数**:
```json
{
  "phone": "13800138000",
  "verifyCode": "123456"
}
```

**响应数据**:
```json
{
  "code": 0,
  "message": "验证成功",
  "data": {
    "resetToken": "temp_token_for_reset_password",
    "expireIn": 600
  }
}
```

**字段说明**:
- `resetToken`: 临时重置令牌，用于下一步重置密码
- `expireIn`: 令牌有效期（秒）

### 1.6 重置密码
**接口地址**: `POST /auth/reset-password`

**请求参数**:
```json
{
  "resetToken": "temp_token_for_reset_password",
  "newPassword": "NewPassword123"
}
```

**响应数据**:
```json
{
  "code": 0,
  "message": "密码重置成功",
  "data": null
}
```

**密码要求**:
- 长度: 8-32 位
- 必须包含大写字母、小写字母和数字
- 可选特殊字符: @$!%*?&



## 3. API 令牌模块

### 3.1 获取 API 令牌信息
**接口地址**: `GET /tokens/info`

**请求头**: 需要 Authorization

**响应数据**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "apiToken": "aicoding-8332d3cbe732d86fb7148adb5081cb7d",
    "isVip": true,
    "vipApiUrl": "https://a2f27c9e0d89-vip.aicoding.sh",
    "createdAt": "2026-01-01T00:00:00Z",
    "lastUsedAt": "2026-01-28T10:23:15Z"
  }
}
```

**字段说明**:
- `apiToken`: API 令牌
- `isVip`: 是否为 VIP 用户
- `vipApiUrl`: VIP 专属 API 地址（仅 VIP 用户）
- `createdAt`: 创建时间
- `lastUsedAt`: 最后使用时间

### 3.2 重新生成 API 令牌
**接口地址**: `POST /tokens/regenerate`

**请求头**: 需要 Authorization

**响应数据**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "apiToken": "aicoding-new-token-generated-here",
    "createdAt": "2026-01-28T14:30:00Z"
  }
}
```

**注意**: 重新生成后，旧 Token 立即失效



## 7. WebSocket 实时通知

### 7.1 连接地址
```
wss://api.aicoding.sh/ws
```

### 7.2 连接参数
```
?token={access_token}
```

### 7.3 消息格式

#### 接收消息
```json
{
  "type": "notification",
  "data": {
    "id": "notif_001",
    "type": "info",
    "title": "系统通知",
    "message": "您有一条新消息",
    "timestamp": "2026-01-28T10:23:15Z"
  }
}
```

#### 消息类型
- `notification`: 系统通知
- `quota_alert`: 配额告警
- `payment_success`: 支付成功
- `token_expired`: 令牌过期提醒

---

## 8. 附录

### 8.1 日期时间格式
所有日期时间字段统一使用 ISO 8601 格式：`YYYY-MM-DDTHH:mm:ssZ`

### 8.2 分页规范
- 页码从 1 开始
- 默认每页 10 条
- 最大每页 100 条

### 8.3 模型列表
| 模型 ID | 模型名称 | 费率 (USD/1M tokens) |
|---------|----------|---------------------|
| claude-sonnet-4-20250514 | Claude Sonnet 4 | 240.00 |
| claude-3-5-haiku-20241022 | Claude 3.5 Haiku | 24.00 |
| claude-opus-4-20250514 | Claude Opus 4 | 1500.00 |

### 8.4 常见问题

#### Q: Token 有效期多久？
A: Token 有效期为 30 天，建议定期刷新。

#### Q: API 请求频率限制？
A:
- 普通用户: 100 请求/分钟
- VIP 用户: 1000 请求/分钟

#### Q: 如何处理 Token 过期？
A:
1. 接收到 1003 错误码时
2. 调用登出接口清理本地状态
3. 跳转到登录页面

---

## 9. 短信API

平台网址：https://14.29.241.194:7086/public/admin/login.jsp
账号：02014047956
密码：862383
注：1、账号已固定短信签名【视界云】，发送时候无需添加短信签名；如需更换签名，需提交业务资料申请。
2、为避免短信多签名被网关拦截，导致发送失败，请勿在短信内容中使用【】符号，可使用[ ]、（ ）、{ }、《 》、「」等符号替代。

HTTPS接入信息
IP地址：14.29.202.151
端口号：9443
用户ID：2415
企业编号：GD10A862383
账号：02014047956
秘钥：7367F8302E94FA50456237031EA1733F
绑定IP：无
接口文档：https://www.showdoc.com.cn/872195016401251/4702299216933453（密码：123123）

## 更新日志

### v1.1.0 (2026-01-29)
- 新增忘记密码功能
- 新增验证码发送、验证、重置密码接口
- 优化用户认证模块

### v1.0.0 (2026-01-28)
- 初始版本
- 包含用户认证、令牌管理、等核心功能


curl -X POST http://192.168.31.122:3000/api/auth/login -H "Content-Type: application/json" -d '{"phone":"13800138000","password":"password123"}'

curl -X GET http://192.168.31.122:3000/api/auth/user -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9.eyJleHAiOjE3NzMyMTEyNDcsInVzZXJJZCI6MSwiaWF0IjoxNzcwNjE5MjQ3fQ.kniZok9r5bwk9UPzxeCWfuFgySRmhORukqbCMyKgnpYzpQ0wUlgmZ_EulDBktLMkvTs4g4yeQ1byUqJyM8Uf3g"







