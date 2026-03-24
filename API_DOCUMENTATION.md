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

---

## 2. 仪表盘模块

### 2.1 获取配额概览
**接口地址**: `GET /dashboard/quota-overview`

**请求头**: 需要 Authorization

**响应数据**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "total": 1000000,
    "used": 652000,
    "remaining": 348000,
    "usagePercent": 65.2
  }
}
```

**字段说明**:
- `total`: 总配额（tokens）
- `used`: 已使用配额（tokens）
- `remaining`: 剩余配额（tokens）
- `usagePercent`: 使用百分比

### 2.2 获取使用趋势
**接口地址**: `GET /dashboard/usage-trend`

**请求头**: 需要 Authorization

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| days | number | 否 | 查询天数，默认 7 天 |

**响应数据**:
```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "date": "01-22",
      "usage": 45000
    },
    {
      "date": "01-23",
      "usage": 52000
    }
  ]
}
```

### 2.3 获取推送消息列表
**接口地址**: `GET /dashboard/notifications`

**请求头**: 需要 Authorization

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码，默认 1 |
| pageSize | number | 否 | 每页数量，默认 10 |
| unreadOnly | boolean | 否 | 仅未读，默认 false |

**响应数据**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "total": 50,
    "page": 1,
    "pageSize": 10,
    "items": [
      {
        "id": "1",
        "type": "info",
        "title": "系统升级通知",
        "message": "系统将于今晚 23:00 进行维护升级，预计持续 30 分钟",
        "timestamp": "2026-01-28T10:23:15Z",
        "read": false
      }
    ]
  }
}
```

**字段说明**:
- `type`: 消息类型，枚举值: `info` | `warning` | `success` | `error`

### 2.4 标记消息为已读
**接口地址**: `PUT /dashboard/notifications/:id/read`

**请求头**: 需要 Authorization

**响应数据**:
```json
{
  "code": 0,
  "message": "success",
  "data": null
}
```

---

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

---

## 4. 额度管理模块

### 4.1 获取主账号额度
**接口地址**: `GET /quotas/master`

**请求头**: 需要 Authorization

**响应数据**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "total": 1000000,
    "used": 652000,
    "remaining": 348000,
    "usagePercent": 65.2,
    "expireAt": "2026-12-31T23:59:59Z",
    "lastRechargeAt": "2026-01-15T10:00:00Z",
    "lastRechargeAmount": 100000
  }
}
```

**字段说明**:
- `total`: 总额度（tokens）
- `used`: 已使用额度（tokens）
- `remaining`: 剩余额度（tokens）
- `usagePercent`: 使用百分比
- `expireAt`: 过期时间
- `lastRechargeAt`: 最后充值时间
- `lastRechargeAmount`: 最后充值数量

### 4.2 获取令牌额度列表
**接口地址**: `GET /quotas/tokens`

**请求头**: 需要 Authorization

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码，默认 1 |
| pageSize | number | 否 | 每页数量，默认 10 |

**响应数据**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "total": 5,
    "page": 1,
    "pageSize": 10,
    "items": [
      {
        "tokenId": "1",
        "tokenName": "Production API Key",
        "quota": 500000,
        "used": 326000,
        "remaining": 174000,
        "usagePercent": 65.2,
        "status": "active",
        "createdAt": "2026-01-01T00:00:00Z",
        "lastUsedAt": "2026-01-28T10:23:15Z"
      }
    ]
  }
}
```

**字段说明**:
- `status`: 令牌状态，枚举值: `active` | `inactive` | `expired`

---

## 5. 账单管理模块

### 5.1 获取账单概览
**接口地址**: `GET /billing/overview`

**请求头**: 需要 Authorization

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| startDate | string | 否 | 开始日期，格式 YYYY-MM-DD |
| endDate | string | 否 | 结束日期，格式 YYYY-MM-DD |

**响应数据**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "totalCost": 156.80,
    "totalTokens": 652000,
    "period": {
      "startDate": "2026-01-01",
      "endDate": "2026-01-31"
    },
    "breakdown": [
      {
        "model": "claude-sonnet-4-20250514",
        "tokens": 450000,
        "cost": 108.00
      },
      {
        "model": "claude-3-5-haiku-20241022",
        "tokens": 202000,
        "cost": 48.80
      }
    ],
    "trend": [
      {
        "date": "2026-01-01",
        "cost": 5.20,
        "tokens": 21600
      }
    ]
  }
}
```

**字段说明**:
- `totalCost`: 总消费金额（USD）
- `totalTokens`: 总消耗 tokens
- `breakdown`: 按模型分类的消费明细
- `trend`: 消费趋势数据

### 5.2 获取令牌账单详情
**接口地址**: `GET /billing/tokens`

**请求头**: 需要 Authorization

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码，默认 1 |
| pageSize | number | 否 | 每页数量，默认 20 |
| startDate | string | 否 | 开始日期 |
| endDate | string | 否 | 结束日期 |
| tokenId | string | 否 | 令牌 ID 筛选 |

**响应数据**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "total": 156,
    "page": 1,
    "pageSize": 20,
    "items": [
      {
        "id": "bill_001",
        "tokenId": "1",
        "tokenName": "Production API Key",
        "model": "claude-sonnet-4-20250514",
        "requestType": "chat",
        "inputTokens": 1500,
        "outputTokens": 2300,
        "totalTokens": 3800,
        "cost": 0.912,
        "timestamp": "2026-01-28T10:23:15Z",
        "status": "success"
      }
    ],
    "summary": {
      "totalCost": 45.60,
      "totalTokens": 95000,
      "requestCount": 156
    }
  }
}
```

**字段说明**:
- `requestType`: 请求类型，枚举值: `chat` | `embedding` | `completion`
- `status`: 请求状态，枚举值: `success` | `failed` | `timeout`

### 5.3 导出账单
**接口地址**: `GET /billing/export`

**请求头**: 需要 Authorization

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| startDate | string | 是 | 开始日期 |
| endDate | string | 是 | 结束日期 |
| format | string | 否 | 导出格式: `csv` \| `xlsx`，默认 `csv` |

**响应**: 直接返回文件流

---

## 6. 用户钱包模块

### 6.1 获取钱包余额
**接口地址**: `GET /wallet/balance`

**请求头**: 需要 Authorization

**响应数据**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "balance": 10.00,
    "currency": "USD",
    "frozenAmount": 0.00
  }
}
```

### 6.2 充值
**接口地址**: `POST /wallet/recharge`

**请求头**: 需要 Authorization

**请求参数**:
```json
{
  "amount": 100.00,
  "paymentMethod": "alipay"
}
```

**字段说明**:
- `paymentMethod`: 支付方式，枚举值: `alipay` | `wechat` | `stripe`

**响应数据**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "orderId": "order_123456",
    "amount": 100.00,
    "paymentUrl": "https://payment.example.com/pay/order_123456",
    "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANS...",
    "expireAt": "2026-01-28T15:00:00Z"
  }
}
```

### 6.3 获取充值记录
**接口地址**: `GET /wallet/recharge-history`

**请求头**: 需要 Authorization

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码，默认 1 |
| pageSize | number | 否 | 每页数量，默认 20 |

**响应数据**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "total": 10,
    "page": 1,
    "pageSize": 20,
    "items": [
      {
        "orderId": "order_123456",
        "amount": 100.00,
        "status": "success",
        "paymentMethod": "alipay",
        "createdAt": "2026-01-28T10:00:00Z",
        "paidAt": "2026-01-28T10:02:30Z"
      }
    ]
  }
}
```

**字段说明**:
- `status`: 订单状态，枚举值: `pending` | `success` | `failed` | `cancelled`

---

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

## 更新日志

### v1.1.0 (2026-01-29)
- 新增忘记密码功能
- 新增验证码发送、验证、重置密码接口
- 优化用户认证模块

### v1.0.0 (2026-01-28)
- 初始版本
- 包含用户认证、仪表盘、令牌管理、额度管理、账单管理等核心功能
