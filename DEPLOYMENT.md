# 前端部署文档

## 1. 本地构建

```bash
# 安装依赖
npm install

# 构建生产版本
npm run build
```

构建完成后，生成 `dist` 目录。

## 2. 上传到服务器

```bash
# 压缩构建文件
tar -czf dist.tar.gz dist/

# 上传到服务器（替换为实际的服务器地址和路径）
scp dist.tar.gz root@your-server:/var/www/

# SSH登录服务器
ssh root@your-server

# 解压文件
cd /var/www/
tar -xzf dist.tar.gz
rm dist.tar.gz
```

## 3. Nginx配置

创建配置文件：`/etc/nginx/conf.d/claude-console.conf`

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 替换为实际域名或IP

    # 静态文件目录
    root /var/www/dist;
    index index.html;

    # 日志
    access_log /var/log/nginx/claude-console-access.log;
    error_log /var/log/nginx/claude-console-error.log;

    # Gzip压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript;
    gzip_min_length 1000;

    # SPA路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API代理（如果后端在同一服务器）
    location /api/ {
        proxy_pass http://192.168.31.232:3000;  # 替换为实际后端地址
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

## 4. 启动服务

```bash
# 测试配置
nginx -t

# 重载Nginx
nginx -s reload

# 或重启Nginx
systemctl restart nginx
```

## 5. 验证部署

访问: `http://your-domain.com`

## 6. 更新部署

```bash
# 本地构建新版本
npm run build

# 上传并解压（同步骤2）
scp dist.tar.gz root@your-server:/var/www/
ssh root@your-server
cd /var/www/
rm -rf dist
tar -xzf dist.tar.gz
rm dist.tar.gz

# 清理浏览器缓存或强制刷新（Ctrl+Shift+R）
```

## 常见问题

### 1. 页面刷新404
确保Nginx配置了 `try_files $uri $uri/ /index.html;`

### 2. API跨域问题
- 方案1：使用Nginx代理（推荐，如上配置）
- 方案2：后端配置CORS

### 3. 静态资源加载失败
检查 `root` 路径和文件权限：
```bash
chmod -R 755 /var/www/dist
```
