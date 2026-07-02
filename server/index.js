/* ============================================================
   笃行 DU·XING — real auth backend.
   The "normal website" email-verification flow:
     1. POST /api/send-code { email }   → backend emails a 6-digit code
     2. POST /api/verify { email, code } → backend confirms the code

   Mail transport:
     - If SMTP_* env vars are set, sends via real SMTP (works with ANY
       provider: QQ, Gmail, Outlook, 163, your own domain…). See .env.example.
     - Otherwise uses Ethereal (nodemailer's sandbox): it genuinely sends
       the message and returns a public preview URL, so the FULL flow works
       for local testing without any real mailbox credentials.

   Pending codes are kept in memory (swap for Redis/DB in production).
   Run:  npm install  &&  npm start
   ============================================================ */

import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import crypto from "node:crypto";

const app = express();
const PORT = process.env.PORT || 8787;

app.use(cors());
app.use(express.json());

// email -> { code, expires, attempts }
const pending = new Map();

const REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const useRealSmtp = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER);
const MAIL_FROM =
  process.env.MAIL_FROM || "笃行 DU·XING <no-reply@duxing.app>";

let transporterPromise = null;

async function getTransporter() {
  if (transporterPromise) return transporterPromise;

  transporterPromise = (async () => {
    if (useRealSmtp) {
      console.log("[mail] Real SMTP:", process.env.SMTP_HOST, "port", process.env.SMTP_PORT || 587);
      return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: String(process.env.SMTP_SECURE) === "true",
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
    }
    // Ethereal sandbox — no credentials needed, viewable preview URL.
    const account = await nodemailer.createTestAccount();
    console.log("[mail] Ethereal test account:", account.user);
    return nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: { user: account.user, pass: account.pass },
    });
  })();

  return transporterPromise;
}

function genCode() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, "0");
}

function emailHtml(code) {
  return `<!doctype html>
<html lang="zh-CN"><body style="margin:0;background:#17140f;font-family:-apple-system,'Helvetica Neue',Arial,sans-serif">
  <div style="max-width:480px;margin:0 auto;padding:40px 28px;color:#f3eddf">
    <div style="font-family:Georgia,serif;font-size:28px;letter-spacing:2px;color:#f3eddf">笃行 <span style="color:#bd4a29;font-size:12px;letter-spacing:3px">DU·XING</span></div>
    <h1 style="font-family:Georgia,serif;font-weight:400;font-size:24px;margin:28px 0 8px">邮箱验证</h1>
    <p style="color:#bdb6a3;line-height:1.7;font-size:15px">欢迎加入修行。请使用下方验证码完成注册：</p>
    <div style="margin:24px 0;padding:24px;background:#242019;border-left:3px solid #bd4a29;text-align:center">
      <div style="font-family:'Courier New',monospace;font-size:40px;letter-spacing:14px;color:#f3cf86">${code}</div>
    </div>
    <p style="color:#8a8270;font-size:13px;line-height:1.6">此验证码 10 分钟内有效。如非本人操作，请忽略此邮件。</p>
    <hr style="border:none;border-top:1px solid #3a342a;margin:28px 0" />
    <p style="color:#6a604c;font-size:12px">笃行 — 一份关于动与静、晨与暮的练习。</p>
  </div>
</body></html>`;
}

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/send-code", async (req, res) => {
  const { email } = req.body || {};
  if (!email || !REGEX.test(email)) {
    return res.status(400).json({ ok: false, error: "邮箱地址格式无效" });
  }
  const code = genCode();
  pending.set(email.toLowerCase(), {
    code,
    expires: Date.now() + 10 * 60 * 1000,
    attempts: 0,
  });

  try {
    const transporter = await getTransporter();
    const info = await transporter.sendMail({
      from: MAIL_FROM,
      to: email,
      subject: "【笃行】您的邮箱验证码",
      html: emailHtml(code),
      text: `您的笃行验证码是 ${code}，10 分钟内有效。`,
    });
    const preview = nodemailer.getTestMessageUrl(info);
    if (!useRealSmtp && preview) {
      console.log(`[mail] -> ${email}  code=${code}  preview=${preview}`);
    } else {
      console.log(`[mail] -> ${email}  (id ${info.messageId})`);
    }
    res.json({ ok: true, preview: !useRealSmtp && preview ? preview : undefined });
  } catch (e) {
    console.error("[mail] send error:", e.message);
    res.status(500).json({ ok: false, error: "验证码发送失败，请检查邮箱地址或稍后重试" });
  }
});

app.post("/api/verify", (req, res) => {
  const { email, code } = req.body || {};
  const key = String(email || "").toLowerCase();
  const entry = pending.get(key);
  if (!entry) {
    return res.status(400).json({ ok: false, error: "未发送验证码或已过期，请重新获取" });
  }
  if (Date.now() > entry.expires) {
    pending.delete(key);
    return res.status(400).json({ ok: false, error: "验证码已过期，请重新获取" });
  }
  entry.attempts += 1;
  if (entry.code !== String(code || "").trim()) {
    if (entry.attempts >= 5) {
      pending.delete(key);
      return res.status(400).json({ ok: false, error: "尝试次数过多，请重新获取验证码" });
    }
    return res.status(400).json({ ok: false, error: "验证码不正确" });
  }
  pending.delete(key);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`[笃行] auth backend running → http://localhost:${PORT}`);
  console.log(useRealSmtp ? "[mail] mode: real SMTP" : "[mail] mode: Ethereal test (no creds needed — preview URL is logged)");
});
