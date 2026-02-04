# IPTV自动签到GitHub Action

自动登录IPTV网站并执行每日签到的GitHub Actions工作流。

## 配置步骤

### 1. Fork或克隆此仓库

### 2. 设置GitHub Secrets

在仓库的 **Settings → Secrets and variables → Actions** 中，添加以下secrets：

- `IPTV_USERNAME`: 你的IPTV用户名
- `IPTV_PASSWORD`: 你的IPTV密码

可选的通知配置（失败时发送邮件）：
- `MAIL_USERNAME`: 发件邮箱
- `MAIL_PASSWORD`: 邮箱密码/授权码

### 3. 手动触发第一次运行

1. 进入仓库的 **Actions** 标签页
2. 选择 **"IPTV Auto Checkin"** 工作流
3. 点击 **"Run workflow"** 按钮

### 4. 查看运行结果

在Actions页面可以查看每次运行的日志：
- 绿色勾号：运行成功
- 红色叉号：运行失败（可查看详细错误）

## 定时设置

默认每天UTC时间0点（北京时间8点）执行签到。

如需修改时间，编辑 `.github/workflows/auto-checkin.yml` 中的cron表达式：

```yaml
schedule:
  - cron: '0 0 * * *'  # 格式：分 时 日 月 星期
