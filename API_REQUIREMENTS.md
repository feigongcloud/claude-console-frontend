# API需求文档

## 1. 概述

本文档定义了AI控制台前端所需的后端API接口规范，包括令牌管理、请求日志和每日汇总功能。

### 基础信息

- **Base URL**: `http://192.168.31.232:3000`
- **认证方式**: Bearer Token (JWT)
- **Content-Type**: `application/json`
- **字符编码**: UTF-8

### 通用请求头

```http
Authorization: Bearer {token}
Content-Type: application/json
```

### 通用响应格式

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

### 错误码说明

| 错误码 | 说明 | HTTP状态码 |
|--------|------|-----------|
| 0 | 成功 | 200 |
| 1001 | 未授权 | 401 |
| 1002 | 认证失败（用户名或密码错误） | 401 |
| 1003 | Token过期 | 401 |
| 1004 | 无权限 | 403 |
| 5000 | 服务器内部错误 | 500 |

### 接口汇总表

| 接口路径 | 方法 | 认证 | 功能 |
|---------|------|------|------|
| `/api/auth/login` | POST | ❌ | 用户登录 |
| `/api/auth/user` | GET | ✅ | 获取用户信息 |
| `/api/auth/logout` | POST | ✅ | 用户登出 |
| `/api/dashboard/stats` | GET | ✅ | 获取Dashboard统计数据 |
| `/api/dashboard/usage-trend` | GET | ✅ | 获取使用趋势数据 |
| `/api/tokens/info` | GET | ✅ | 获取令牌信息 |
| `/api/tokens/regenerate` | POST | ✅ | 重新生成令牌 |
| `/api/logs/requests` | GET | ✅ | 获取请求日志 |
| `/api/billing/daily-usage` | GET | ✅ | 获取每日汇总 |
| `/api/notifications` | GET | ✅ | 获取通知列表 |
| `/api/notifications/unread-count` | GET | ✅ | 获取未读通知数 |
| `/api/notifications/{id}/read` | POST | ✅ | 标记单条通知已读 |
| `/api/notifications/read-all` | POST | ✅ | 标记全部通知已读 |

---

## 2. 认证接口

### 2.1 用户登录

**接口说明**: 用户登录获取Token

**请求信息**
- **URL**: `/api/auth/login`
- **Method**: `POST`
- **认证**: 无需认证

**请求参数**

```json
{
  "phone": "13800138000",
  "password": "password123"
}
```

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| phone | string | 是 | 手机号 |
| password | string | 是 | 密码 |

**响应示例**

```json
{
  "code": 0,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzUxMiJ9...",
    "user": {
      "uid": "user-123",
      "phone": "13800138000",
      "nickname": "张三",
      "isVip": true,
      "vipExpireAt": "2026-12-31T23:59:59Z",
      "balance": 1000.00,
      "currency": "CNY",
      "createdAt": "2026-01-01T00:00:00Z"
    }
  }
}
```

### 2.2 获取当前用户信息

**接口说明**: 获取当前登录用户的详细信息

**请求信息**
- **URL**: `/api/auth/user`
- **Method**: `GET`
- **认证**: 需要

**响应示例**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "uid": "user-123",
    "phone": "13800138000",
    "nickname": "张三",
    "isVip": true,
    "vipExpireAt": "2026-12-31T23:59:59Z",
    "balance": 1000.00,
    "currency": "CNY",
    "createdAt": "2026-01-01T00:00:00Z"
  }
}
```

### 2.3 用户登出

**接口说明**: 用户登出（可选实现，用于清理服务端Session）

**请求信息**
- **URL**: `/api/auth/logout`
- **Method**: `POST`
- **认证**: 需要

**响应示例**

```json
{
  "code": 0,
  "message": "登出成功",
  "data": null
}
```

---

## 3. Dashboard接口

### 3.1 获取Dashboard统计数据

**接口说明**: 获取用户的Dashboard统计数据，包括累计请求次数、累计费用和账户余额

**请求信息**
- **URL**: `/api/dashboard/stats`
- **Method**: `GET`
- **认证**: 需要

**请求参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| uid | string | 是 | 用户ID（从JWT Token中获取或通过查询参数传递） |

**响应示例**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "totalRequests": 156789,
    "totalCost": 1234.5678,
    "accountBalance": 1000.00,
    "currency": "CNY"
  }
}
```

**响应字段说明**

| 字段 | 类型 | 说明 |
|------|------|------|
| totalRequests | number | 用户所有历史的API请求总次数 |
| totalCost | number | 用户所有历史的累计费用（单位：USD，精度：4位小数） |
| accountBalance | number | 用户当前账户余额（精度：2位小数） |
| currency | string | 账户余额的货币单位（如：CNY、USD） |

**SQL查询建议**

```sql
-- 1. 查询累计统计数据（从tenant_daily_usage表）
SELECT
  COALESCE(SUM(request_count), 0) AS totalRequests,
  COALESCE(SUM(cost_usd), 0) AS totalCost
FROM tenant_daily_usage
WHERE tenant_id = :uid;

-- 2. 查询用户余额（从users表）
SELECT
  balance AS accountBalance,
  currency
FROM users
WHERE uid = :uid;
```

**注意事项**

1. **数据来源**：
   - `totalRequests` 和 `totalCost` 从 `tenant_daily_usage` 表统计所有历史记录
   - `accountBalance` 和 `currency` 从 `users` 表获取

2. **数据可用性**：
   - 如果用户没有任何历史记录（`tenant_daily_usage` 无数据），应返回 `totalRequests: 0` 和 `totalCost: 0`
   - 账户余额应始终有值（从 `users` 表获取）

3. **数值精度**：
   - `totalCost` 保留4位小数（例如：1234.5678）
   - `accountBalance` 保留2位小数（例如：1000.00）

4. **错误场景**：
   - 如果用户不存在，返回错误码 1004（无权限）
   - 如果Token无效或过期，返回错误码 1003（Token过期）

### 3.2 获取使用趋势数据

**接口说明**: 获取用户最近30天的API使用趋势数据，用于Dashboard页面的趋势图表展示

**请求信息**
- **URL**: `/api/dashboard/usage-trend`
- **Method**: `GET`
- **认证**: 需要

**请求参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| tenantId | string | 是 | 用户ID（租户ID） |

**响应示例**

```json
{
  "code": 200,
  "message": "success",
  "data": [
    { "date": "02-02", "requestCount": 0 },
    { "date": "02-03", "requestCount": 45 },
    { "date": "02-04", "requestCount": 52 },
    { "date": "02-05", "requestCount": 48 },
    { "date": "02-06", "requestCount": 61 },
    { "date": "02-07", "requestCount": 55 },
    { "date": "02-08", "requestCount": 67 },
    { "date": "02-09", "requestCount": 72 },
    { "date": "02-10", "requestCount": 58 },
    { "date": "02-11", "requestCount": 63 },
    ...
    { "date": "03-03", "requestCount": 72 }
  ]
}
```

**响应字段说明**

| 字段 | 类型 | 说明 |
|------|------|------|
| date | string | 日期（格式：MM-DD） |
| requestCount | number | 该日期的API请求总次数 |

**SQL查询建议**

```sql
-- 查询最近30天的每日请求次数
SELECT
  DATE_FORMAT(usage_date, '%m-%d') AS date,
  COALESCE(request_count, 0) AS requestCount
FROM tenant_daily_usage
WHERE tenant_id = :tenantId
  AND usage_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
ORDER BY usage_date ASC;

-- 如果某些日期没有数据，可以生成完整的30天数据
WITH RECURSIVE dates AS (
  SELECT DATE_SUB(CURDATE(), INTERVAL 29 DAY) AS usage_date
  UNION ALL
  SELECT DATE_ADD(usage_date, INTERVAL 1 DAY)
  FROM dates
  WHERE usage_date < CURDATE()
)
SELECT
  DATE_FORMAT(d.usage_date, '%m-%d') AS date,
  COALESCE(t.request_count, 0) AS requestCount
FROM dates d
LEFT JOIN tenant_daily_usage t
  ON d.usage_date = t.usage_date
  AND t.tenant_id = :tenantId
ORDER BY d.usage_date ASC;
```

**注意事项**

1. **数据范围**：
   - 返回最近30天的数据（包括今天）
   - 如果某天没有请求记录，`requestCount` 应为 0

2. **日期格式**：
   - 日期格式为 `MM-DD`（例如：02-02、03-03）
   - 按日期升序排列

3. **数据来源**：
   - 数据从 `tenant_daily_usage` 表查询
   - 使用 `tenant_id` 过滤特定用户的数据

4. **性能优化**：
   - 建议在 `tenant_daily_usage` 表的 `(tenant_id, usage_date)` 上建立索引
   - 可以缓存该接口数据（缓存时间：5分钟）

5. **错误场景**：
   - 如果用户不存在，返回错误码 1004（无权限）
   - 如果Token无效或过期，返回错误码 1003（Token过期）

---

## 4. 令牌管理接口

### 3.1 获取API令牌信息

**接口说明**: 获取当前用户的API访问令牌信息

**请求信息**
- **URL**: `/api/tokens/info`
- **Method**: `GET`
- **认证**: 需要

**响应示例**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "apiToken": "vdncoding-df94b1fe457f05fb917185b031e5091d",
    "isVip": true,
    "vipApiUrl": "https://cc.vdnlink.cn",
    "createdAt": "2026-02-12T10:35:03Z",
    "lastUsedAt": "2026-02-26T08:30:00Z"
  }
}
```

**响应字段说明**

| 字段 | 类型 | 说明 |
|------|------|------|
| apiToken | string | API访问令牌 |
| isVip | boolean | 是否为VIP用户 |
| vipApiUrl | string | VIP用户专属API地址（非VIP用户返回空字符串） |
| createdAt | string | 令牌创建时间（ISO 8601格式） |
| lastUsedAt | string/null | 最后使用时间（ISO 8601格式，未使用过为null） |

**业务逻辑**
- 每个用户只有一个API令牌
- 根据JWT Token识别当前用户
- VIP用户返回专属API地址

### 3.2 重新生成API令牌

**接口说明**: 重新生成当前用户的API令牌（旧令牌立即失效）

**请求信息**
- **URL**: `/api/tokens/regenerate`
- **Method**: `POST`
- **认证**: 需要

**响应示例**

```json
{
  "code": 0,
  "message": "令牌重新生成成功",
  "data": {
    "apiToken": "vdncoding-a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6"
  }
}
```

**响应字段说明**

| 字段 | 类型 | 说明 |
|------|------|------|
| apiToken | string | 新生成的API访问令牌 |

**业务逻辑**
- 生成新的API令牌
- 旧令牌立即失效
- 更新数据库中的令牌和创建时间
- 清空lastUsedAt字段

**安全建议**
- 建议添加操作频率限制（如：1小时内最多重新生成3次）
- 可选：发送邮件/短信通知用户令牌已更新

---

## 5. 请求日志接口

### 4.1 获取请求日志列表

**接口说明**: 获取用户的API请求日志记录，支持分页

**请求信息**
- **URL**: `/api/logs/requests`
- **Method**: `GET`
- **认证**: 需要

**请求参数**

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| uid | string | 是 | - | 用户UID（对应usage_event表的user_id） |
| page | integer | 否 | 1 | 页码（从1开始） |
| pageSize | integer | 否 | 10 | 每页记录数（建议范围：10-100） |
| startTime | string | 否 | - | 开始时间（ISO 8601格式） |
| endTime | string | 否 | - | 结束时间（ISO 8601格式） |

**请求示例**

```http
GET /api/logs/requests?uid=user-123&page=1&pageSize=20&startTime=2026-02-01T00:00:00Z&endTime=2026-02-28T23:59:59Z
Authorization: Bearer eyJhbGciOiJIUzUxMiJ9...
```

**响应示例**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "records": [
      {
        "id": "123456",
        "requestTime": "2026-02-26T10:30:45.123Z",
        "model": "claude-sonnet-4-20250514",
        "inputTokens": 1234,
        "outputTokens": 567,
        "requestId": "req-abc123def456ghi789"
      },
      {
        "id": "123457",
        "requestTime": "2026-02-26T09:15:20.456Z",
        "model": "claude-3-5-haiku-20241022",
        "inputTokens": 456,
        "outputTokens": 234,
        "requestId": "req-xyz789abc456def123"
      }
    ],
    "total": 156,
    "page": 1,
    "pageSize": 20
  }
}
```

**扩展字段（账单详情页面必需）**

**重要说明**：前端"账单详情"页面（`/billing/details`）使用此接口展示计费信息，需要返回以下扩展字段：
- `cacheCreationInputTokens` - 缓存创建Token
- `cacheReadInputTokens` - 缓存读取Token
- `costUsd` - 计费金额

建议所有请求都返回扩展字段，以便前端统一处理。

```json
{
  "id": "123456",
  "requestTime": "2026-02-26T10:30:45.123Z",
  "model": "claude-sonnet-4-20250514",
  "inputTokens": 1234,
  "outputTokens": 567,
  "totalTokens": 1801,
  "cacheCreationInputTokens": 100,
  "cacheReadInputTokens": 50,
  "costUsd": 0.12345678,
  "stream": false,
  "requestId": "req-abc123def456ghi789"
}
```

**扩展字段说明**

| 字段 | 类型 | 必需 | 说明 | 用途 |
|------|------|------|------|------|
| totalTokens | integer | 否 | 总Token数（对应usage_event.total_tokens） | 统计汇总 |
| cacheCreationInputTokens | integer | **是** | 缓存创建输入Token数 | **账单详情页面显示** |
| cacheReadInputTokens | integer | **是** | 缓存读取输入Token数 | **账单详情页面显示** |
| costUsd | decimal | **是** | 成本（美元，对应usage_event.cost_usd，保留6位小数） | **账单详情页面显示** |
| stream | boolean | 否 | 是否流式请求 | 请求类型标识 |

**账单详情页面展示逻辑**：
- 时间：`requestTime`
- 模型：`model`
- 计费参数详情：
  - Input Tokens: `inputTokens`
  - Output Tokens: `outputTokens`
  - Cache Create: `cacheCreationInputTokens` (大于0时显示)
  - Cache Read: `cacheReadInputTokens` (大于0时显示)
- 计费金额：`costUsd` (格式：$0.000000 USD)

**响应字段说明**

| 字段 | 类型 | 说明 |
|------|------|------|
| records | array | 请求日志记录列表 |
| records[].id | string | 日志记录唯一ID（对应usage_event.event_id） |
| records[].requestTime | string | 请求时间（ISO 8601格式，对应usage_event.created_at） |
| records[].model | string | 使用的模型名称（对应usage_event.model） |
| records[].inputTokens | integer | 输入Token数量（对应usage_event.input_tokens） |
| records[].outputTokens | integer | 输出Token数量（对应usage_event.output_tokens） |
| records[].requestId | string | API请求ID（对应usage_event.request_id，用于追踪问题） |
| total | integer | 总记录数 |
| page | integer | 当前页码 |
| pageSize | integer | 每页记录数 |

**业务逻辑**
- 根据uid（对应usage_event.user_id）查询该用户的请求日志
- 按created_at倒序排列（最新的在前）
- 支持时间范围筛选
- 分页返回数据

**数据库查询建议**

```sql
-- 查询请求日志（包含扩展字段，用于账单详情）
SELECT
  event_id AS id,
  created_at AS requestTime,
  model,
  input_tokens AS inputTokens,
  output_tokens AS outputTokens,
  total_tokens AS totalTokens,
  cache_creation_input_tokens AS cacheCreationInputTokens,
  cache_read_input_tokens AS cacheReadInputTokens,
  cost_usd AS costUsd,
  stream,
  request_id AS requestId
FROM usage_event
WHERE user_id = :uid
  AND (:startTime IS NULL OR created_at >= :startTime)
  AND (:endTime IS NULL OR created_at <= :endTime)
ORDER BY created_at DESC
LIMIT :pageSize OFFSET :offset;

-- 获取总记录数
SELECT COUNT(*) AS total
FROM usage_event
WHERE user_id = :uid
  AND (:startTime IS NULL OR created_at >= :startTime)
  AND (:endTime IS NULL OR created_at <= :endTime);
```

**基础版SQL（仅请求日志页面）**：
如果不需要计费详情，可以只返回基础字段：
```sql
SELECT
  event_id AS id,
  created_at AS requestTime,
  model,
  input_tokens AS inputTokens,
  output_tokens AS outputTokens,
  request_id AS requestId
FROM usage_event
WHERE user_id = :uid
  AND (:startTime IS NULL OR created_at >= :startTime)
  AND (:endTime IS NULL OR created_at <= :endTime)
ORDER BY created_at DESC
LIMIT :pageSize OFFSET :offset;
```

**建议**：统一返回所有字段（包含扩展字段），简化后端逻辑。

**性能优化建议**
- 利用已有索引 `idx_event_tenant_time (tenant_id, created_at)`
- 建议为 `user_id` 单独建立索引：`CREATE INDEX idx_user_id ON usage_event(user_id)`
- 或创建联合索引：`CREATE INDEX idx_user_time ON usage_event(user_id, created_at DESC)`
- 考虑数据分区（按月）或分表策略
- 大数据量时使用游标分页代替offset

**前后端字段映射表**

| 前端字段 (API响应) | 后端字段 (usage_event表) | 类型转换 | 是否必需 |
|------------------|------------------------|----------|---------|
| id | event_id | BIGINT → string | 是 |
| requestTime | created_at | TIMESTAMP(3) → ISO 8601 string | 是 |
| model | model | VARCHAR → string | 是 |
| inputTokens | input_tokens | INT → integer | 是 |
| outputTokens | output_tokens | INT → integer | 是 |
| requestId | request_id | VARCHAR → string | 是 |
| totalTokens | total_tokens | INT → integer | 否 |
| cacheCreationInputTokens | cache_creation_input_tokens | INT → integer | **是（账单详情）** |
| cacheReadInputTokens | cache_read_input_tokens | INT → integer | **是（账单详情）** |
| costUsd | cost_usd | DECIMAL(12,8) → decimal (保留6位小数) | **是（账单详情）** |
| stream | stream | BOOLEAN → boolean | 否 |

**查询参数映射**

| 前端查询参数 | 后端表字段 | 说明 |
|------------|-----------|------|
| uid | user_id | 用户唯一标识 |
| startTime | created_at >= | 时间范围过滤（开始） |
| endTime | created_at <= | 时间范围过滤（结束） |

**注意事项**
- `created_at` 字段精度为毫秒（TIMESTAMP(3)），返回时需保留毫秒部分
- `event_id` 虽然是BIGINT类型，但返回时转为字符串避免JavaScript大数精度问题
- `cost_usd` 字段为DECIMAL(12,8)，**前端账单详情页面显示时保留6位小数**（格式：$0.000000）
- **强烈建议**：所有请求都返回扩展字段（包括cacheCreationInputTokens、cacheReadInputTokens、costUsd），以便前端统一处理
- 如果某个扩展字段为0或null，也应返回（前端会根据值判断是否显示）
- `cacheCreationInputTokens` 和 `cacheReadInputTokens` 在前端仅当值大于0时显示

---

## 5. 数据表设计建议

### 5.1 用户表 (users)

```sql
CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  uid VARCHAR(50) UNIQUE NOT NULL COMMENT '用户唯一标识',
  phone VARCHAR(20) UNIQUE NOT NULL COMMENT '手机号',
  password VARCHAR(255) NOT NULL COMMENT '密码（加密存储）',
  nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  is_vip BOOLEAN DEFAULT FALSE COMMENT '是否VIP用户',
  vip_expire_at DATETIME NULL COMMENT 'VIP过期时间',
  balance DECIMAL(10,2) DEFAULT 0 COMMENT '账户余额',
  currency VARCHAR(10) DEFAULT 'CNY' COMMENT '货币单位',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_phone (phone),
  INDEX idx_uid (uid)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
```

### 5.2 API令牌表 (api_tokens)

```sql
CREATE TABLE api_tokens (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  uid VARCHAR(50) NOT NULL COMMENT '用户UID',
  api_token VARCHAR(100) UNIQUE NOT NULL COMMENT 'API令牌',
  vip_api_url VARCHAR(255) NULL COMMENT 'VIP专属API地址',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  last_used_at DATETIME NULL COMMENT '最后使用时间',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_uid (uid),
  INDEX idx_api_token (api_token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='API令牌表';
```

### 5.3 请求日志表 (usage_event)

```sql
CREATE TABLE usage_event (
    event_id BIGINT NOT NULL PRIMARY KEY AUTO_INCREMENT,
    request_id VARCHAR(64) NOT NULL,
    tenant_id VARCHAR(64) NOT NULL,
    user_id VARCHAR(64) NOT NULL,
    model VARCHAR(64) NOT NULL,
    stream BOOLEAN NOT NULL DEFAULT FALSE,
    input_tokens INT NOT NULL DEFAULT 0,
    output_tokens INT NOT NULL DEFAULT 0,
    total_tokens INT NOT NULL DEFAULT 0,
    cache_creation_input_tokens INT NOT NULL DEFAULT 0,
    cache_read_input_tokens INT NOT NULL DEFAULT 0,
    pricing_version VARCHAR(16) NOT NULL DEFAULT 'v1',
    cost_usd DECIMAL(12,8) NOT NULL DEFAULT 0,
    raw_usage_json JSON NULL,
    created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX idx_event_request (request_id),
    INDEX idx_event_tenant_time (tenant_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 分区建议（按月）
-- ALTER TABLE api_request_logs PARTITION BY RANGE (TO_DAYS(request_time));
```

---

## 6. 认证流程

### 6.1 登录流程

```mermaid
sequenceDiagram
    participant C as 前端
    participant B as 后端
    participant DB as 数据库

    C->>B: POST /api/auth/login (phone, password)
    B->>DB: 查询用户信息
    DB-->>B: 返回用户数据
    B->>B: 验证密码
    B->>B: 生成JWT Token
    B-->>C: 返回 Token + User
    C->>C: 存储Token到localStorage
```

### 6.2 认证请求流程

```mermaid
sequenceDiagram
    participant C as 前端
    participant B as 后端

    C->>B: API请求 + Authorization Header
    B->>B: 验证JWT Token
    alt Token有效
        B->>B: 解析用户信息
        B-->>C: 返回数据
    else Token无效/过期
        B-->>C: 401 Unauthorized
        C->>C: 清除Token
        C->>C: 跳转到登录页
    end
```

---

## 7. 测试用例

### 7.1 获取令牌信息

**测试场景1：正常获取**
```bash
curl -X GET http://192.168.31.232:3000/api/tokens/info \
  -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9..."
```

**预期结果**: 返回200，包含apiToken、isVip等信息

**测试场景2：未登录**
```bash
curl -X GET http://192.168.31.232:3000/api/tokens/info
```

**预期结果**: 返回401，code=1001

### 7.2 重新生成令牌

**测试场景1：正常重新生成**
```bash
curl -X POST http://192.168.31.232:3000/api/tokens/regenerate \
  -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9..."
```

**预期结果**: 返回200，包含新的apiToken

**测试场景2：频率限制**
```bash
# 短时间内多次调用
for i in {1..5}; do
  curl -X POST http://192.168.31.232:3000/api/tokens/regenerate \
    -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9..."
done
```

**预期结果**: 前3次成功，后续返回429（Too Many Requests）

### 7.3 获取请求日志

**测试场景1：正常分页查询**
```bash
curl -X GET "http://192.168.31.232:3000/api/logs/requests?uid=user-123&page=1&pageSize=10" \
  -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9..."
```

**预期结果**: 返回200，包含records数组和分页信息

**测试场景2：时间范围查询**
```bash
curl -X GET "http://192.168.31.232:3000/api/logs/requests?uid=user-123&startTime=2026-02-01T00:00:00Z&endTime=2026-02-28T23:59:59Z" \
  -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9..."
```

**预期结果**: 返回指定时间范围内的日志

**测试场景3：无数据**
```bash
curl -X GET "http://192.168.31.232:3000/api/logs/requests?uid=user-999" \
  -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9..."
```

**预期结果**: 返回200，records为空数组，total=0

---

## 8. 安全要求

### 8.1 认证安全
- ✅ 所有需要认证的接口必须验证JWT Token
- ✅ Token过期时间建议：7天
- ✅ 密码必须使用bcrypt或类似算法加密存储
- ✅ 登录失败次数限制（如：5次/小时）

### 8.2 数据安全
- ✅ API令牌必须随机生成，不可预测
- ✅ 用户只能查询自己的数据（uid验证）
- ✅ 敏感信息（如密码）不得返回给前端

### 8.3 接口安全
- ✅ 实施HTTPS加密传输（生产环境）
- ✅ 添加请求频率限制（Rate Limiting）
- ✅ 防止SQL注入（使用参数化查询）
- ✅ 防止XSS攻击（输出转义）

---

## 9. 开发优先级

### P0 - 核心功能（必须实现）
1. ✅ 用户登录接口
2. ✅ 获取当前用户信息接口
3. ✅ 获取API令牌信息接口
4. ✅ 重新生成API令牌接口
5. ✅ 获取请求日志列表接口
6. ✅ 获取每日汇总接口

### P1 - 增强功能（建议实现）
1. 🔲 用户登出接口（清理服务端Session）
2. 🔲 请求日志时间范围筛选
3. 🔲 API令牌重新生成频率限制
4. 🔲 VIP用户专属API地址动态配置

### P2 - 优化功能（可选实现）
1. 🔲 请求日志导出（CSV/Excel）
2. 🔲 令牌使用统计（调用次数、消耗Token总数）
3. 🔲 异常请求告警通知

---

## 10. 联调说明

### 10.1 环境配置

**后端服务地址**: `http://192.168.31.232:3000`

**前端开发环境变量** (`.env.development`):
```bash
VITE_API_BASE_URL=http://192.168.31.232:3000
VITE_API_TIMEOUT=10000
```

### 10.2 联调检查清单

- [ ] 所有接口返回格式符合通用响应规范
- [ ] JWT Token认证机制正常工作
- [ ] 错误码与前端定义一致
- [ ] 分页参数计算正确（page从1开始）
- [ ] 时间格式统一为ISO 8601
- [ ] CORS跨域配置正确
- [ ] 数据库字段命名与API文档一致

### 10.3 Mock数据支持

开发初期可提供Mock接口用于前端开发，后端完成后切换到真实接口。

---

## 5. 每日汇总接口

### 5.1 获取每日使用汇总

**接口说明**: 获取租户（用户）每日API使用统计数据，支持日期范围筛选和分页

**请求信息**
- **URL**: `/api/billing/daily-usage`
- **Method**: `GET`
- **认证**: 需要

**请求参数**

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| tenantId | string | 是 | - | 租户ID（前端传入user.uid） |
| startDate | string | 否 | - | 开始日期 (YYYY-MM-DD格式) |
| endDate | string | 否 | - | 结束日期 (YYYY-MM-DD格式) |
| page | integer | 否 | 1 | 页码（从1开始） |
| pageSize | integer | 否 | 10 | 每页记录数（建议范围：10-100） |

**请求示例**

```http
GET /api/billing/daily-usage?tenantId=user-123&startDate=2026-02-01&endDate=2026-02-28&page=1&pageSize=20
Authorization: Bearer eyJhbGciOiJIUzUxMiJ9...
```

**响应示例**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "records": [
      {
        "day": "2026-02-26",
        "requestCount": 1500,
        "successCount": 1450,
        "costUsd": 12.3456,
        "updatedAt": "2026-02-26T10:30:45Z"
      },
      {
        "day": "2026-02-25",
        "requestCount": 1200,
        "successCount": 1180,
        "costUsd": 9.8765,
        "updatedAt": "2026-02-25T23:59:59Z"
      }
    ],
    "total": 30,
    "page": 1,
    "pageSize": 20
  }
}
```

**响应字段说明**

| 字段 | 类型 | 说明 |
|------|------|------|
| records | array | 每日汇总记录列表 |
| records[].day | string | 日期（YYYY-MM-DD格式） |
| records[].requestCount | integer | 当日请求总次数 |
| records[].successCount | integer | 当日成功请求次数 |
| records[].costUsd | decimal | 当日费用（美元，精确到4位小数） |
| records[].updatedAt | string | 数据更新时间（ISO 8601格式） |
| total | integer | 总记录数 |
| page | integer | 当前页码 |
| pageSize | integer | 每页记录数 |

**业务逻辑**
- 根据tenantId（对应user.uid）查询该租户的每日使用汇总
- 按day倒序排列（最新日期在前）
- 支持日期范围筛选（startDate和endDate可选）
- 如果不传日期参数，则返回所有历史数据
- 分页返回数据

**数据库查询建议**

```sql
-- 查询每日汇总数据
SELECT
  day,
  request_count AS requestCount,
  success_count AS successCount,
  cost_usd AS costUsd,
  updated_at AS updatedAt
FROM tenant_daily_usage
WHERE tenant_id = :tenantId
  AND (:startDate IS NULL OR day >= :startDate)
  AND (:endDate IS NULL OR day <= :endDate)
ORDER BY day DESC
LIMIT :pageSize OFFSET :offset;

-- 获取总记录数
SELECT COUNT(*) AS total
FROM tenant_daily_usage
WHERE tenant_id = :tenantId
  AND (:startDate IS NULL OR day >= :startDate)
  AND (:endDate IS NULL OR day <= :endDate);
```

**性能优化建议**
- 对 `tenant_id` 和 `day` 字段建立联合索引
```sql
CREATE INDEX idx_tenant_day ON tenant_daily_usage(tenant_id, day DESC);
```
- 考虑数据归档策略（如保留最近1年的数据，更早数据归档）
- 大数据量时使用游标分页代替offset

**前后端字段映射表**

| 前端字段 (API响应) | 后端字段 (tenant_daily_usage表) | 类型转换 |
|------------------|-------------------------------|----------|
| day | day | DATE → string (YYYY-MM-DD) |
| requestCount | request_count | INT → integer |
| successCount | success_count | INT → integer |
| costUsd | cost_usd | DECIMAL → decimal (保留4位小数) |
| updatedAt | updated_at | TIMESTAMP → ISO 8601 string |

**查询参数映射**

| 前端查询参数 | 后端表字段 | 说明 |
|------------|-----------|------|
| tenantId | tenant_id | 租户唯一标识（对应用户uid） |
| startDate | day >= | 日期范围过滤（开始） |
| endDate | day <= | 日期范围过滤（结束） |

**注意事项**
- `day` 字段为DATE类型，返回时格式化为 `YYYY-MM-DD`
- `cost_usd` 字段为DECIMAL类型，保留4位小数（如 12.3456）
- `updated_at` 字段需转换为ISO 8601格式（如 2026-02-26T10:30:45Z）
- 如果 `startDate` 和 `endDate` 都不传，返回该租户的全部历史数据
- 前端会根据返回数据自动计算：
  - 成功率 = (successCount / requestCount) * 100%
  - 总请求次数、总成功次数、总费用（当前页数据汇总）

**错误场景处理**

| 场景 | HTTP状态码 | 错误码 | 错误信息 |
|------|-----------|--------|---------|
| tenantId缺失 | 400 | 4000 | "参数错误：tenantId不能为空" |
| 日期格式错误 | 400 | 4001 | "参数错误：日期格式必须为YYYY-MM-DD" |
| startDate > endDate | 400 | 4002 | "参数错误：开始日期不能晚于结束日期" |
| 未登录 | 401 | 1001 | "未授权：请先登录" |
| Token过期 | 401 | 1003 | "Token已过期" |

---

## 6. 数据表设计（新增）

### 6.1 租户每日使用汇总表 (tenant_daily_usage)

**表说明**: 存储每个租户每日的API使用统计汇总数据

```sql
CREATE TABLE tenant_daily_usage (
  id BIGINT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  tenant_id VARCHAR(64) NOT NULL COMMENT '租户ID',
  day DATE NOT NULL COMMENT '日期',
  request_count INT NOT NULL DEFAULT 0 COMMENT '请求总次数',
  success_count INT NOT NULL DEFAULT 0 COMMENT '成功请求次数',
  cost_usd DECIMAL(12,4) NOT NULL DEFAULT 0.0000 COMMENT '费用（美元）',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY uk_tenant_day (tenant_id, day),
  INDEX idx_tenant_day (tenant_id, day DESC),
  INDEX idx_day (day)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='租户每日使用汇总表';
```

**字段说明**

| 字段 | 类型 | 说明 | 约束 |
|------|------|------|------|
| id | BIGINT | 主键ID | AUTO_INCREMENT |
| tenant_id | VARCHAR(64) | 租户ID（对应用户uid） | NOT NULL |
| day | DATE | 日期 | NOT NULL |
| request_count | INT | 当日请求总次数 | NOT NULL, DEFAULT 0 |
| success_count | INT | 当日成功请求次数 | NOT NULL, DEFAULT 0 |
| cost_usd | DECIMAL(12,4) | 当日费用（美元） | NOT NULL, DEFAULT 0.0000 |
| created_at | TIMESTAMP | 创建时间 | NOT NULL, DEFAULT CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP | 更新时间 | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP |

**索引说明**

| 索引名 | 类型 | 字段 | 说明 |
|--------|------|------|------|
| uk_tenant_day | UNIQUE | (tenant_id, day) | 保证每个租户每天只有一条记录 |
| idx_tenant_day | INDEX | (tenant_id, day DESC) | 用于按租户和日期查询（倒序） |
| idx_day | INDEX | (day) | 用于按日期范围查询 |

**数据汇总策略**

建议使用定时任务（Cron Job）每天凌晨统计前一天的数据：

```sql
-- 每日汇总统计SQL示例
INSERT INTO tenant_daily_usage (tenant_id, day, request_count, success_count, cost_usd)
SELECT
  user_id AS tenant_id,
  DATE(created_at) AS day,
  COUNT(*) AS request_count,
  SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) AS success_count,
  SUM(cost_usd) AS cost_usd
FROM usage_event
WHERE DATE(created_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
GROUP BY user_id, DATE(created_at)
ON DUPLICATE KEY UPDATE
  request_count = VALUES(request_count),
  success_count = VALUES(success_count),
  cost_usd = VALUES(cost_usd),
  updated_at = CURRENT_TIMESTAMP;
```

---

## 7. 测试用例（新增）

### 7.1 获取每日汇总 - 正常场景

**测试场景1：查询全部历史数据**
```bash
curl -X GET "http://192.168.31.232:3000/api/billing/daily-usage?tenantId=user-123&page=1&pageSize=10" \
  -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9..."
```

**预期结果**: 返回200，包含该租户的全部历史每日汇总数据（按日期倒序）

**测试场景2：按日期范围查询**
```bash
curl -X GET "http://192.168.31.232:3000/api/billing/daily-usage?tenantId=user-123&startDate=2026-02-01&endDate=2026-02-28&page=1&pageSize=20" \
  -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9..."
```

**预期结果**: 返回200，包含2026年2月的每日汇总数据

**测试场景3：查询单日数据**
```bash
curl -X GET "http://192.168.31.232:3000/api/billing/daily-usage?tenantId=user-123&startDate=2026-02-26&endDate=2026-02-26" \
  -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9..."
```

**预期结果**: 返回200，包含2026-02-26这一天的汇总数据

### 7.2 获取每日汇总 - 异常场景

**测试场景4：未传tenantId**
```bash
curl -X GET "http://192.168.31.232:3000/api/billing/daily-usage?page=1&pageSize=10" \
  -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9..."
```

**预期结果**: 返回400，code=4000，message="参数错误：tenantId不能为空"

**测试场景5：日期格式错误**
```bash
curl -X GET "http://192.168.31.232:3000/api/billing/daily-usage?tenantId=user-123&startDate=2026/02/01" \
  -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9..."
```

**预期结果**: 返回400，code=4001，message="参数错误：日期格式必须为YYYY-MM-DD"

**测试场景6：开始日期晚于结束日期**
```bash
curl -X GET "http://192.168.31.232:3000/api/billing/daily-usage?tenantId=user-123&startDate=2026-02-28&endDate=2026-02-01" \
  -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9..."
```

**预期结果**: 返回400，code=4002，message="参数错误：开始日期不能晚于结束日期"

**测试场景7：无数据**
```bash
curl -X GET "http://192.168.31.232:3000/api/billing/daily-usage?tenantId=user-999" \
  -H "Authorization: Bearer eyJhbGciOiJIUzUxMiJ9..."
```

**预期结果**: 返回200，records为空数组，total=0

---

## 11. 通知管理接口

> **文档参考**: 详细技术规范请参阅 `/Users/jianshen/claude/claude-console/client-console-notification-api-spec-v1.md`

### 11.1 获取通知列表

**接口说明**: 获取当前用户可见的通知分页列表，附带已读状态

**请求信息**
- **URL**: `/api/notifications`
- **Method**: `GET`
- **认证**: 需要

**请求参数**

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| page | number | 否 | 1 | 页码 |
| pageSize | number | 否 | 20 | 每页条数（最大100） |
| type | string | 否 | - | 通知类型：info/warning/success/error |
| unreadOnly | boolean | 否 | false | 仅显示未读通知 |

**响应示例**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "records": [
      {
        "id": 12,
        "type": "info",
        "title": "系统维护通知",
        "message": "今晚23:00进行维护",
        "publishAt": "2026-03-04T10:00:00Z",
        "expireAt": "2026-03-05T15:59:59Z",
        "isRead": false,
        "readAt": null
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 20
  }
}
```

**响应字段说明**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 通知ID |
| type | string | 通知类型：info/warning/success/error |
| title | string | 通知标题 |
| message | string | 通知内容 |
| publishAt | string | 发布时间（ISO 8601格式） |
| expireAt | string\|null | 过期时间（null表示永不过期） |
| isRead | boolean | 是否已读 |
| readAt | string\|null | 已读时间（未读时为null） |

**可见性规则**（服务端过滤）:
1. `status = 1`（启用状态）
2. `publish_at <= 当前时间`（已发布）
3. `expire_at IS NULL OR expire_at >= 当前时间`（未过期）
4. 目标用户匹配：`target_type = 'all'` 或 `target_type = 'vip' AND 用户是VIP` 或 `target_type = 'specific' AND 用户ID在target_user_ids中`

---

### 11.2 获取未读通知数

**接口说明**: 返回当前用户可见且未读的通知数量

**请求信息**
- **URL**: `/api/notifications/unread-count`
- **Method**: `GET`
- **认证**: 需要

**请求参数**: 无（从Token中获取用户ID）

**响应示例**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "unreadCount": 3
  }
}
```

**响应字段说明**

| 字段 | 类型 | 说明 |
|------|------|------|
| unreadCount | number | 未读通知数量 |

**前端使用场景**:
- TopBar铃铛图标的Badge数字
- 60秒轮询更新

---

### 11.3 标记单条通知已读

**接口说明**: 将指定通知标记为已读

**请求信息**
- **URL**: `/api/notifications/{id}/read`
- **Method**: `POST`
- **认证**: 需要

**路径参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | 通知ID |

**请求体**: 无

**响应示例**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "notificationId": 12,
    "read": 1,
    "readAt": "2026-03-04T12:30:00Z"
  }
}
```

**响应字段说明**

| 字段 | 类型 | 说明 |
|------|------|------|
| notificationId | number | 通知ID |
| read | number | 已读状态（1-已读） |
| readAt | string | 已读时间（ISO 8601格式） |

**业务规则**:
1. 幂等操作：重复调用应返回成功
2. 必须先校验通知对当前用户可见
3. 不可见通知返回错误码 1002

**前端使用场景**:
- Dashboard通知列表点击行时标记已读
- 可选：通知详情页打开时自动标记

---

### 11.4 标记全部通知已读

**接口说明**: 将当前用户可见且未读的通知全部标记为已读

**请求信息**
- **URL**: `/api/notifications/read-all`
- **Method**: `POST`
- **认证**: 需要

**请求体**: 无

**响应示例**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "updatedCount": 8
  }
}
```

**响应字段说明**

| 字段 | 类型 | 说明 |
|------|------|------|
| updatedCount | number | 实际标记已读的通知数量 |

**业务规则**:
1. 仅标记当前用户可见且未读的通知
2. 返回实际更新条数（可能为0）

**前端使用场景**:
- Dashboard通知卡片的"全部已读"按钮

---

### 11.5 数据表设计

#### notifications 表（通知主表）

```sql
CREATE TABLE notifications (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  type VARCHAR(20) NOT NULL COMMENT '类型：info/warning/success/error',
  title VARCHAR(200) NOT NULL COMMENT '标题',
  message TEXT NOT NULL COMMENT '消息内容',
  target_type VARCHAR(20) NOT NULL COMMENT '目标类型：all/vip/specific',
  target_user_ids TEXT COMMENT '目标用户ID列表（JSON数组，target_type=specific时使用）',
  publish_at DATETIME NOT NULL COMMENT '发布时间',
  expire_at DATETIME COMMENT '过期时间（NULL表示永不过期）',
  status TINYINT DEFAULT 1 COMMENT '状态：1-启用，0-禁用',
  created_by VARCHAR(64) COMMENT '创建人',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_publish_at (publish_at),
  INDEX idx_target_type (target_type),
  INDEX idx_composite (status, publish_at, expire_at, target_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知表';
```

#### user_notifications 表（用户通知关联表）

```sql
CREATE TABLE user_notifications (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id VARCHAR(64) NOT NULL COMMENT '用户ID',
  notification_id BIGINT NOT NULL COMMENT '通知ID',
  `read` TINYINT DEFAULT 0 COMMENT '已读状态：1-已读，0-未读',
  read_at DATETIME COMMENT '已读时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_user_notification (user_id, notification_id),
  INDEX idx_user_read (user_id, `read`, notification_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户通知关联表';
```

---

### 11.6 前端集成说明

**已实现功能**:
1. ✅ Dashboard页面通知列表（替换mock数据）
2. ✅ TopBar铃铛图标 + 未读数徽章
3. ✅ 30秒自动轮询通知列表（Dashboard）
4. ✅ 60秒自动轮询未读数（TopBar）
5. ✅ 点击通知行标记已读
6. ✅ "全部已读"功能按钮
7. ✅ 已读/未读样式区分

**文件变更**:
- 新建: `src/types/notification.ts` - TypeScript类型定义
- 新建: `src/services/api/notification.ts` - API服务
- 修改: `src/pages/Dashboard/index.tsx` - 集成通知API
- 修改: `src/pages/Dashboard/Dashboard.css` - 通知样式
- 修改: `src/components/layout/TopBar.tsx` - 铃铛图标
- 修改: `src/components/layout/TopBar.css` - 铃铛样式

---

## 12. 更新日志

| 日期 | 版本 | 说明 | 作者 |
|------|------|------|------|
| 2026-02-26 | v1.0 | 初始版本，包含令牌管理和请求日志接口 | 前端团队 |
| 2026-02-26 | v1.1 | 新增每日汇总接口和tenant_daily_usage表设计 | 前端团队 |
| 2026-03-04 | v1.2 | 新增通知管理接口（4个端点），完成前端集成 | 前端团队 |

---

## 12. 附录

### 12.1 常见问题

**Q: Token过期后如何处理？**
A: 前端会自动清除Token并跳转到登录页，用户需要重新登录。

**Q: API令牌和JWT Token的区别？**
A: JWT Token用于前端登录认证，API令牌用于调用Claude API服务。

**Q: VIP用户的vipApiUrl如何生成？**
A: 建议格式：`https://{uid}.vdnlink.cn` 或从配置表读取。

**Q: 每日汇总数据何时生成？**
A: 建议使用定时任务（Cron Job）每天凌晨统计前一天的数据，写入tenant_daily_usage表。

**Q: 如果某天没有API使用，是否需要写入记录？**
A: 建议只写入有实际使用的日期记录，没有使用的日期不创建记录，这样可以节省存储空间。

**Q: 每日汇总数据保留多久？**
A: 建议至少保留1年，超过1年的数据可以归档到历史库。

### 12.2 联系方式

- **前端负责人**: [前端团队]
- **后端负责人**: [待指定]
- **项目文档**: `/Users/jianshen/claude/claude-console/API_REQUIREMENTS.md`

---

**文档结束**
