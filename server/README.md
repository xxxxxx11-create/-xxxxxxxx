# 笃行 DU·XING — 邮箱验证后端

这是「正常网站」式的邮箱验证后端。注册流程：

1. 用户在前端填写邮箱 → 前端调用 `POST /api/send-code`
2. **后端生成 6 位验证码，并通过 SMTP 真实发送到该邮箱**
3. 用户回到注册页输入验证码 → 前端调用 `POST /api/verify`
4. 后端校验通过 → 前端创建账号并登录

> 浏览器无法直接发邮件（SMTP 是服务端协议），所以发件必须由后端完成 ——
> 这正是 `server/` 存在的原因。

## 接口

| 方法 | 路径 | 入参 | 返回 |
| --- | --- | --- | --- |
| GET | `/api/health` | — | `{ ok: true }` |
| POST | `/api/send-code` | `{ email }` | `{ ok: true, preview? }` |
| POST | `/api/verify` | `{ email, code }` | `{ ok: true }` 或 `{ ok:false, error }` |

## 本地运行（开箱即用，无需任何邮箱密码）

```bash
cd server
npm install
npm start          # → http://localhost:8787
```

未配置 SMTP 时，后端使用 **Ethereal** 测试沙箱：它会**真实地发送那封验证码邮件**，
并在终端打印一个 `preview` 链接（前端也会显示）—— 点开即可看到邮件内容，整个流程可走通。

随后在前端项目根目录创建 `.env`，把请求指到后端：

```
VITE_API_BASE=http://localhost:8787/api
```

## 发送真实邮件（任意邮箱服务商）

复制配置模板：

```bash
cp .env.example .env
```

填入你的 SMTP 信息即可（QQ / 163 / Gmail / Outlook 均可）。例如 QQ 邮箱：

1. 登录 QQ 邮箱 → 设置 → 账号 → 开启 **IMAP/SMTP 服务**
2. 获取**授权码**（不是登录密码）
3. 写入 `.env`：

```
SMTP_HOST=smtp.qq.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=你的邮箱@qq.com
SMTP_PASS=你的授权码
MAIL_FROM=笃行 DU·XING <你的邮箱@qq.com>
```

重启后端，注册时就会收到真实邮件了。

## 部署

- 把 `server/` 部署到任意 Node 环境（Vercel/Render/Railway/VPS）。
- 把 `dist/index.html` 部署到同一域名下（前端默认请求同源 `/api`），
  或在前端设置 `VITE_API_BASE` 指向后端域名并重新构建。
- 生产环境建议把 `pending` 换成 Redis / 数据库存验证码，密码用 bcrypt 服务端哈希。
