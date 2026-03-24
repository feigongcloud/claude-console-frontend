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
- `token`: 格式为 `aicoding-{32位随机字符}`
- `vip_api_url`: VIP 用户独享的 API 地址
- `request_count`: 累计请求次数统计

---

### 3. 配额表 (quotas)

存储用户主账号的配额信息

```sql
CREATE TABLE `quotas` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '配额ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `total` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '总配额（tokens）',
  `used` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '已使用（tokens）',
  `remaining` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '剩余配额（tokens）',
  `expire_at` DATETIME DEFAULT NULL COMMENT '过期时间',
  `last_recharge_at` DATETIME DEFAULT NULL COMMENT '最后充值时间',
  `last_recharge_amount` BIGINT UNSIGNED DEFAULT NULL COMMENT '最后充值数量',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_id` (`user_id`),
  KEY `idx_expire_at` (`expire_at`),
  CONSTRAINT `fk_quotas_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='配额表';
```

**字段说明**:
- `total`: 总配额，购买或充值累加
- `used`: 已使用量，每次请求后更新
- `remaining`: 剩余配额，通过触发器自动计算

**触发器示例**:
```sql
DELIMITER ;;
CREATE TRIGGER `tr_quotas_remaining` BEFORE UPDATE ON `quotas`
FOR EACH ROW
BEGIN
  SET NEW.remaining = NEW.total - NEW.used;
END;;
DELIMITER ;
```

---

### 4. 令牌配额表 (token_quotas)

存储每个 API 令牌的配额使用情况

```sql
CREATE TABLE `token_quotas` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `token_id` BIGINT UNSIGNED NOT NULL COMMENT '令牌ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `quota` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '分配配额（tokens）',
  `used` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '已使用（tokens）',
  `remaining` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '剩余配额（tokens）',
  `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-正常',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_token_id` (`token_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_token_quotas_token_id` FOREIGN KEY (`token_id`) REFERENCES `api_tokens` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_token_quotas_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='令牌配额表';
```

---

### 5. 使用趋势表 (usage_trends)

存储每日使用量数据，用于绘制趋势图

```sql
CREATE TABLE `usage_trends` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `date` DATE NOT NULL COMMENT '日期',
  `usage` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '使用量（tokens）',
  `request_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '请求次数',
  `cost` DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT '消费金额',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_date` (`user_id`, `date`),
  KEY `idx_date` (`date`),
  CONSTRAINT `fk_usage_trends_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='使用趋势表';
```

---

### 6. 账单记录表 (billing_records)

存储详细的 API 调用账单记录

```sql
CREATE TABLE `billing_records` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '账单ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `token_id` BIGINT UNSIGNED NOT NULL COMMENT '令牌ID',
  `request_id` VARCHAR(50) NOT NULL COMMENT '请求ID',
  `model` VARCHAR(50) NOT NULL COMMENT '模型名称',
  `request_type` VARCHAR(20) NOT NULL COMMENT '请求类型：chat/embedding/completion',
  `input_tokens` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '输入tokens',
  `output_tokens` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '输出tokens',
  `total_tokens` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '总tokens',
  `cost` DECIMAL(10, 6) NOT NULL DEFAULT 0.000000 COMMENT '消费金额',
  `status` VARCHAR(20) NOT NULL DEFAULT 'success' COMMENT '状态：success/failed/timeout',
  `error_message` TEXT DEFAULT NULL COMMENT '错误信息',
  `request_time` DATETIME NOT NULL COMMENT '请求时间',
  `response_time` INT UNSIGNED DEFAULT NULL COMMENT '响应时间（毫秒）',
  `ip_address` VARCHAR(50) DEFAULT NULL COMMENT 'IP地址',
  `user_agent` VARCHAR(500) DEFAULT NULL COMMENT 'User Agent',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_request_id` (`request_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_token_id` (`token_id`),
  KEY `idx_model` (`model`),
  KEY `idx_request_time` (`request_time`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_billing_records_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_billing_records_token_id` FOREIGN KEY (`token_id`) REFERENCES `api_tokens` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='账单记录表';
```

**字段说明**:
- `request_id`: 唯一请求标识，用于追踪和去重
- `cost`: 精确到百万分之一美元
- `response_time`: API 响应耗时统计

**分区建议**:
```sql
-- 按月分区，提升查询性能
ALTER TABLE billing_records
PARTITION BY RANGE (YEAR(request_time) * 100 + MONTH(request_time)) (
  PARTITION p202601 VALUES LESS THAN (202602),
  PARTITION p202602 VALUES LESS THAN (202603),
  -- 继续添加...
  PARTITION p_future VALUES LESS THAN MAXVALUE
);
```

---

### 7. 充值订单表 (recharge_orders)

存储用户充值订单信息

```sql
CREATE TABLE `recharge_orders` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '订单ID',
  `order_id` VARCHAR(50) NOT NULL COMMENT '订单号',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `amount` DECIMAL(10, 2) NOT NULL COMMENT '充值金额',
  `tokens` BIGINT UNSIGNED NOT NULL COMMENT '获得tokens',
  `payment_method` VARCHAR(20) NOT NULL COMMENT '支付方式：alipay/wechat/stripe',
  `payment_url` VARCHAR(500) DEFAULT NULL COMMENT '支付链接',
  `qr_code` TEXT DEFAULT NULL COMMENT '二维码（Base64）',
  `status` VARCHAR(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/success/failed/cancelled',
  `paid_at` DATETIME DEFAULT NULL COMMENT '支付时间',
  `expire_at` DATETIME NOT NULL COMMENT '过期时间',
  `callback_data` TEXT DEFAULT NULL COMMENT '回调数据（JSON）',
  `remark` VARCHAR(255) DEFAULT NULL COMMENT '备注',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_id` (`order_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_recharge_orders_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='充值订单表';
```

**字段说明**:
- `order_id`: 格式 `order_{timestamp}_{random}`
- `tokens`: 按充值套餐计算获得的 tokens 数量
- `callback_data`: 存储第三方支付回调的原始数据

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
  KEY `idx_read` (`read`),
  CONSTRAINT `fk_user_notifications_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_user_notifications_notification_id` FOREIGN KEY (`notification_id`) REFERENCES `notifications` (`id`) ON DELETE CASCADE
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

### 1. 复合索引
```sql
-- 账单记录表：用户ID + 请求时间
ALTER TABLE billing_records
ADD INDEX idx_user_time (user_id, request_time);

-- 账单记录表：令牌ID + 请求时间
ALTER TABLE billing_records
ADD INDEX idx_token_time (token_id, request_time);

-- 用户通知关联表：用户ID + 已读状态
ALTER TABLE user_notifications
ADD INDEX idx_user_read (user_id, `read`);
```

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

## 存储过程示例

### 1. 充值成功处理
```sql
DELIMITER ;;
CREATE PROCEDURE sp_recharge_success(
  IN p_order_id VARCHAR(50),
  IN p_tokens BIGINT UNSIGNED
)
BEGIN
  DECLARE v_user_id BIGINT UNSIGNED;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
  END;

  START TRANSACTION;

  -- 更新订单状态
  UPDATE recharge_orders
  SET status = 'success', paid_at = NOW()
  WHERE order_id = p_order_id AND status = 'pending';

  -- 获取用户ID
  SELECT user_id INTO v_user_id
  FROM recharge_orders
  WHERE order_id = p_order_id;

  -- 增加用户配额
  UPDATE quotas
  SET total = total + p_tokens,
      remaining = remaining + p_tokens,
      last_recharge_at = NOW(),
      last_recharge_amount = p_tokens
  WHERE user_id = v_user_id;

  COMMIT;
END;;
DELIMITER ;
```

---

## 定时任务建议

### 1. 清理过期数据
```sql
-- 每天凌晨 2 点执行
-- 清理 30 天前的验证码
DELETE FROM verification_codes
WHERE created_at < DATE_SUB(NOW(), INTERVAL 30 DAY);

-- 清理过期的充值订单（7天未支付）
UPDATE recharge_orders
SET status = 'cancelled'
WHERE status = 'pending'
  AND expire_at < NOW()
  AND created_at < DATE_SUB(NOW(), INTERVAL 7 DAY);
```

### 2. 统计数据更新
```sql
-- 每小时执行一次
-- 更新每日使用趋势
INSERT INTO usage_trends (user_id, date, usage, request_count, cost)
SELECT
  user_id,
  CURDATE() AS date,
  SUM(total_tokens) AS usage,
  COUNT(*) AS request_count,
  SUM(cost) AS cost
FROM billing_records
WHERE DATE(request_time) = CURDATE()
GROUP BY user_id
ON DUPLICATE KEY UPDATE
  usage = VALUES(usage),
  request_count = VALUES(request_count),
  cost = VALUES(cost);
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
-- 创建数据库
CREATE DATABASE IF NOT EXISTS ai_coding_db
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE ai_coding_db;

-- 执行上述所有表创建语句
-- ...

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
