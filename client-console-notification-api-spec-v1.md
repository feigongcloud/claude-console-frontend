# 客户控制台通知 API 开发说明 v1

## 1. 目标与范围

本文档定义客户控制台（非管理后台）通知中心相关接口，基于以下两张表实现：
- `notifications`（通知主表）
- `user_notifications`（用户通知已读关联表）

本期范围：
1. 获取当前登录用户可见的通知分页列表
2. 获取未读数
3. 标记单条已读
4. 一键全部已读

---

## 2. 基础约定

### 2.1 Base Path
- 客户端接口统一前缀：`/api`

### 2.2 Header
- `Content-Type: application/json`
- `Authorization: Bearer {userToken}`

### 2.3 统一响应体

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

### 2.4 错误码

| code | 含义 |
|---|---|
| 0 | 成功 |
| 1001 | 参数校验失败 |
| 1002 | 资源不存在 |
| 1003 | 状态不允许该操作 |
| 2001 | 鉴权失败 |
| 9999 | 服务器内部错误 |

---

## 3. 可见性与过滤规则

后端必须按“当前登录用户”做服务端过滤，不能信任前端传用户ID。

设：
- `currentUserId`: 当前登录用户ID（建议对应 `user_notifications.user_id`）
- `currentUserIsVip`: 当前用户是否VIP
- `now`: 当前系统时间

通知可见需同时满足：
1. `n.status = 1`
2. `n.publish_at <= now`
3. `n.expire_at IS NULL OR n.expire_at >= now`
4. 目标命中：
   - `n.target_type = 'all'`
   - 或 `n.target_type = 'vip' AND currentUserIsVip = 1`
   - 或 `n.target_type = 'specific' AND target_user_ids 包含 currentUserId`

### 3.1 关于 `target_user_ids`
`notifications.target_user_ids` 当前是 `text`，约定存储 JSON 数组。

例如：
```json
[1001,1002,1003]
```

MySQL 8 过滤建议：
```sql
JSON_CONTAINS(n.target_user_ids, CAST(:currentUserId AS JSON), '$')
```

如果线上历史数据是字符串数组（如 `["u1001"]`），需统一数据格式，或在服务层做兼容转换。

---

## 4. 接口定义

## 4.1 获取通知分页

### GET `/api/notifications`

用途：获取“当前登录用户可见”的通知列表，附带已读状态。

Query 参数：
- `page` int，默认 `1`
- `pageSize` int，默认 `20`，最大 `100`
- `type` string，可选：`info/warning/success/error`
- `unreadOnly` bool，可选，默认 `false`

响应 `data`：

```json
{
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
```

实现要点：
1. `notifications` 左连接 `user_notifications`（按 `notification_id + user_id`）
2. `isRead = (un.read = 1)`
3. `unreadOnly=true` 时加条件：`un.read IS NULL OR un.read = 0`
4. 排序建议：`publish_at DESC, id DESC`

---

## 4.2 获取未读数

### GET `/api/notifications/unread-count`

用途：返回当前用户可见且未读的通知数量。

响应 `data`：

```json
{
  "unreadCount": 3
}
```

---

## 4.3 标记单条已读

### POST `/api/notifications/{id}/read`

用途：将指定通知标记为已读。

路径参数：
- `id`：通知ID

返回 `data`：

```json
{
  "notificationId": 12,
  "read": 1,
  "readAt": "2026-03-04T12:30:00Z"
}
```

规则：
1. 先校验该通知对当前用户“可见”，不可见返回 `1002`
2. 幂等：重复调用应返回成功，不重复插入
3. 写库使用 upsert：
   - insert `(user_id, notification_id, read=1, read_at=now)`
   - on duplicate key update `read=1, read_at=values(read_at)`

---

## 4.4 一键全部已读

### POST `/api/notifications/read-all`

用途：将当前用户“可见且未读”的通知全部标记已读。

请求体：无

响应 `data`：

```json
{
  "updatedCount": 8
}
```

实现建议：
1. 先查当前可见且未读通知ID列表
2. 批量 upsert 到 `user_notifications`
3. 返回实际更新条数

---

## 5. SQL 参考

## 5.1 列表查询（示意）

```sql
SELECT
  n.id,
  n.type,
  n.title,
  n.message,
  n.publish_at,
  n.expire_at,
  IFNULL(un.`read`, 0) AS is_read,
  un.read_at
FROM notifications n
LEFT JOIN user_notifications un
  ON un.notification_id = n.id
 AND un.user_id = :currentUserId
WHERE n.status = 1
  AND n.publish_at <= NOW()
  AND (n.expire_at IS NULL OR n.expire_at >= NOW())
  AND (
    n.target_type = 'all'
    OR (n.target_type = 'vip' AND :currentUserIsVip = 1)
    OR (
      n.target_type = 'specific'
      AND n.target_user_ids IS NOT NULL
      AND JSON_CONTAINS(n.target_user_ids, CAST(:currentUserId AS JSON), '$')
    )
  )
ORDER BY n.publish_at DESC, n.id DESC
LIMIT :offset, :pageSize;
```

## 5.2 未读数查询（示意）

```sql
SELECT COUNT(1)
FROM notifications n
LEFT JOIN user_notifications un
  ON un.notification_id = n.id
 AND un.user_id = :currentUserId
WHERE n.status = 1
  AND n.publish_at <= NOW()
  AND (n.expire_at IS NULL OR n.expire_at >= NOW())
  AND (un.`read` IS NULL OR un.`read` = 0)
  AND (
    n.target_type = 'all'
    OR (n.target_type = 'vip' AND :currentUserIsVip = 1)
    OR (
      n.target_type = 'specific'
      AND n.target_user_ids IS NOT NULL
      AND JSON_CONTAINS(n.target_user_ids, CAST(:currentUserId AS JSON), '$')
    )
  );
```

---

## 6. 性能与索引建议

当前已有索引可用，但建议补充：

1. `notifications`：
- 现有：`idx_status`, `idx_publish_at`, `idx_target_type`
- 建议新增复合索引：`(status, publish_at, expire_at, target_type)`

2. `user_notifications`：
- 已有唯一键：`uk_user_notification(user_id, notification_id)`
- 建议新增复合索引：`(user_id, read, notification_id)`（优化未读数）

---

## 7. 安全与一致性

1. 所有接口必须基于登录态解析 `currentUserId`，禁止从请求参数读取用户ID。
2. 标记已读接口必须校验通知可见性，避免越权读。
3. `read` 接口要求幂等，避免重复点击造成异常。
4. 时间统一由服务端生成（`read_at`），避免客户端时间漂移。

---

## 8. cURL 联调示例

```bash
BASE_URL="http://localhost:8080"
TOKEN="your-user-token"

# 1) 通知列表
curl -X GET "$BASE_URL/api/notifications?page=1&pageSize=20&unreadOnly=false" \
  -H "Authorization: Bearer $TOKEN"

# 2) 未读数
curl -X GET "$BASE_URL/api/notifications/unread-count" \
  -H "Authorization: Bearer $TOKEN"

# 3) 标记已读
curl -X POST "$BASE_URL/api/notifications/12/read" \
  -H "Authorization: Bearer $TOKEN"

# 4) 全部已读
curl -X POST "$BASE_URL/api/notifications/read-all" \
  -H "Authorization: Bearer $TOKEN"
```

---

## 9. 验收清单

1. `target_type=all/vip/specific` 三类通知过滤正确。
2. `publish_at` 未到时间时不可见。
3. `expire_at` 过期后不可见。
4. 单条已读与全部已读后，未读数实时减少。
5. 重复标记已读无副作用（幂等）。
6. 非可见通知调用已读接口返回 `1002`。
