# AI Coding 控制台数据库设计文档

## 数据库信息

- **数据库引擎**: MySQL 8.0+
- **字符集**: utf8mb4
- **排序规则**: utf8mb4_unicode_ci
- **时区**: UTC

---

## 表结构设计

### 1. 用户表 (users)

存储用户基本信息

```sql
CREATE TABLE `users` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `uid` VARCHAR(20) NOT NULL COMMENT '用户唯一标识',
  `phone` VARCHAR(20) NOT NULL COMMENT '手机号',
  `password` VARCHAR(255) NOT NULL COMMENT '密码（加密）',
  `nickname` VARCHAR(50) DEFAULT NULL COMMENT '昵称',
  `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
  `is_vip` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否VIP：0-否，1-是',
  `vip_expire_at` DATETIME DEFAULT NULL COMMENT 'VIP过期时间',
  `balance` DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '账户余额',
  `currency` VARCHAR(10) NOT NULL DEFAULT 'USD' COMMENT '货币单位',
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-正常',
  `last_login_at` DATETIME DEFAULT NULL COMMENT '最后登录时间',
  `last_login_ip` VARCHAR(50) DEFAULT NULL COMMENT '最后登录IP',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_uid` (`uid`),
  UNIQUE KEY `uk_phone` (`phone`),
  KEY `idx_status` (`status`),
  KEY `idx_is_vip` (`is_vip`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';
```

**字段说明**:
- `uid`: 6位随机字符串，对外展示的用户标识
- `phone`: 手机号，唯一索引，用于登录
- `password`: 使用 bcrypt 加密存储
- `is_vip`: VIP 标识，用于权限判断
- `balance`: 账户余额，精确到分

---

### 2. API令牌表 (api_tokens)

存储用户的 API 访问令牌

```sql
CREATE TABLE `api_tokens` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '令牌ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `token` VARCHAR(100) NOT NULL COMMENT 'API令牌',
  `vip_api_url` VARCHAR(255) DEFAULT NULL COMMENT 'VIP专属API地址',
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-正常',
  `last_used_at` DATETIME DEFAULT NULL COMMENT '最后使用时间',
  `last_used_ip` VARCHAR(50) DEFAULT NULL COMMENT '最后使用IP',
  `request_count` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '请求总次数',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_token` (`token`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_api_tokens_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='API令牌表';
```

**字段说明**:
- `token`: 格式为 `vdn-{32位随机字符}`
- `vip_api_url`: VIP 用户独享的 API 地址
- `request_count`: 累计请求次数统计

---



### 8. 系统通知表 (notifications)

存储系统级别的通知消息

```sql
CREATE TABLE `notifications` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '通知ID',
  `type` VARCHAR(20) NOT NULL COMMENT '类型：info/warning/success/error',
  `title` VARCHAR(100) NOT NULL COMMENT '标题',
  `message` TEXT NOT NULL COMMENT '消息内容',
  `target_type` VARCHAR(20) NOT NULL DEFAULT 'all' COMMENT '目标类型：all/vip/specific',
  `target_user_ids` TEXT DEFAULT NULL COMMENT '目标用户ID列表（JSON数组）',
  `publish_at` DATETIME NOT NULL COMMENT '发布时间',
  `expire_at` DATETIME DEFAULT NULL COMMENT '过期时间',
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `created_by` BIGINT UNSIGNED DEFAULT NULL COMMENT '创建人',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_type` (`type`),
  KEY `idx_target_type` (`target_type`),
  KEY `idx_publish_at` (`publish_at`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统通知表';
```

**字段说明**:
- `target_type`:
  - `all`: 所有用户
  - `vip`: VIP 用户
  - `specific`: 特定用户（需设置 target_user_ids）
- `target_user_ids`: JSON 格式的用户 ID 数组

---

### 9. 用户通知关联表 (user_notifications)

存储用户和通知的关联关系及阅读状态

```sql
CREATE TABLE `user_notifications` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `notification_id` BIGINT UNSIGNED NOT NULL COMMENT '通知ID',
  `read` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已读：0-未读，1-已读',
  `read_at` DATETIME DEFAULT NULL COMMENT '阅读时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_notification` (`user_id`, `notification_id`),
  KEY `idx_notification_id` (`notification_id`),
  KEY `idx_read` (`read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户通知关联表';
```

---

### 10. 验证码表 (verification_codes)

存储短信验证码信息

```sql
CREATE TABLE `verification_codes` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `phone` VARCHAR(20) NOT NULL COMMENT '手机号',
  `code` VARCHAR(10) NOT NULL COMMENT '验证码',
  `type` VARCHAR(20) NOT NULL COMMENT '类型：reset_password/login/register',
  `status` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '状态：0-未使用，1-已使用，2-已过期',
  `expire_at` DATETIME NOT NULL COMMENT '过期时间',
  `verified_at` DATETIME DEFAULT NULL COMMENT '验证时间',
  `ip_address` VARCHAR(50) DEFAULT NULL COMMENT '请求IP',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_phone` (`phone`),
  KEY `idx_type` (`type`),
  KEY `idx_status` (`status`),
  KEY `idx_expire_at` (`expire_at`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='验证码表';
```

**字段说明**:
- `code`: 6位数字验证码
- `type`: 验证码用途类型
- `expire_at`: 通常为发送后 5 分钟

**清理策略**:
```sql
-- 定期清理过期验证码（建议每天执行一次）
DELETE FROM verification_codes
WHERE expire_at < DATE_SUB(NOW(), INTERVAL 7 DAY);
```

---

### 11. 操作日志表 (operation_logs)

记录重要操作的审计日志

```sql
CREATE TABLE `operation_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '日志ID',
  `user_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '用户ID',
  `action` VARCHAR(50) NOT NULL COMMENT '操作动作',
  `resource_type` VARCHAR(50) DEFAULT NULL COMMENT '资源类型',
  `resource_id` VARCHAR(50) DEFAULT NULL COMMENT '资源ID',
  `description` VARCHAR(500) DEFAULT NULL COMMENT '操作描述',
  `ip_address` VARCHAR(50) DEFAULT NULL COMMENT 'IP地址',
  `user_agent` VARCHAR(500) DEFAULT NULL COMMENT 'User Agent',
  `request_data` TEXT DEFAULT NULL COMMENT '请求数据（JSON）',
  `response_data` TEXT DEFAULT NULL COMMENT '响应数据（JSON）',
  `status` VARCHAR(20) NOT NULL DEFAULT 'success' COMMENT '状态：success/failed',
  `error_message` TEXT DEFAULT NULL COMMENT '错误信息',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_action` (`action`),
  KEY `idx_resource_type` (`resource_type`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='操作日志表';
```

**常见操作类型**:
- `user.login` - 用户登录
- `user.logout` - 用户登出
- `user.reset_password` - 重置密码
- `token.regenerate` - 重新生成令牌
- `recharge.create` - 创建充值订单
- `recharge.success` - 充值成功

---

## 索引优化建议



### 2. 全文索引
```sql
-- 系统通知表：标题和内容
ALTER TABLE notifications
ADD FULLTEXT INDEX ft_title_message (title, message);
```

---

## 视图定义

### 1. 用户统计视图
```sql
CREATE VIEW v_user_statistics AS
SELECT
  u.id,
  u.uid,
  u.phone,
  u.is_vip,
  q.total AS quota_total,
  q.used AS quota_used,
  q.remaining AS quota_remaining,
  u.balance,
  COUNT(DISTINCT at.id) AS token_count,
  COUNT(DISTINCT br.id) AS request_count,
  SUM(br.cost) AS total_cost
FROM users u
LEFT JOIN quotas q ON u.id = q.user_id
LEFT JOIN api_tokens at ON u.id = at.user_id AND at.status = 1
LEFT JOIN billing_records br ON u.id = br.user_id
GROUP BY u.id;
```

### 2. 每日统计视图
```sql
CREATE VIEW v_daily_statistics AS
SELECT
  DATE(request_time) AS date,
  COUNT(*) AS request_count,
  SUM(total_tokens) AS total_tokens,
  SUM(cost) AS total_cost,
  COUNT(DISTINCT user_id) AS active_users,
  AVG(response_time) AS avg_response_time
FROM billing_records
WHERE status = 'success'
GROUP BY DATE(request_time);
```

---

## 数据备份策略

### 1. 全量备份
```bash
# 每天凌晨 1 点执行全量备份
mysqldump -h localhost -u root -p \
  --single-transaction \
  --routines \
  --triggers \
  --events \
  ai_coding_db > /backup/ai_coding_full_$(date +%Y%m%d).sql
```

### 2. 增量备份
```bash
# 每小时执行增量备份（使用 binlog）
mysqlbinlog --read-from-remote-server \
  --host=localhost \
  --user=root \
  --password=xxx \
  --raw \
  --stop-never \
  mysql-bin.000001 > /backup/incremental/
```

---

## 性能优化建议

### 1. 查询优化
- 使用 `EXPLAIN` 分析慢查询
- 避免 `SELECT *`，只查询需要的字段
- 合理使用索引，避免索引失效
- 大表查询使用分页，避免一次性加载过多数据

### 2. 表优化
- 定期执行 `OPTIMIZE TABLE` 整理表碎片
- 合理设置表的存储引擎（InnoDB）
- 大表考虑分区或分表策略

### 3. 缓存策略
- 热点数据使用 Redis 缓存
- 配额信息缓存，减少数据库查询
- 使用读写分离，主库写入，从库查询

---

## 安全建议

### 1. 数据加密
- 密码使用 bcrypt 加密存储
- 敏感数据（手机号）考虑脱敏展示
- API Token 使用安全的随机算法生成

### 2. 访问控制
- 数据库账号使用最小权限原则
- 限制外网访问，仅允许应用服务器连接
- 定期审计操作日志

### 3. 防注入
- 使用参数化查询，避免 SQL 注入
- 对用户输入进行严格验证和过滤

---

## 初始化脚本

```sql

-- 初始化管理员账号
INSERT INTO users (uid, phone, password, nickname, is_vip, status)
VALUES ('ADMIN1', '13800000000', '$2b$10$encrypted_password', '系统管理员', 1, 1);

-- 初始化配额
INSERT INTO quotas (user_id, total, used, remaining)
VALUES (1, 1000000, 0, 1000000);
```

---

## 更新日志

### v1.0.0 (2026-01-29)
- 初始数据库设计
- 包含用户、令牌、配额、账单、通知等核心表
- 提供视图、存储过程、定时任务等辅助功能
