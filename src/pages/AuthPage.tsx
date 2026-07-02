import { useEffect, useRef, useState } from "react";
import { MagneticButton } from "@/components/ui";
import { navigate } from "@/lib/router";
import { createAccount, findAccount, login, resetPassword } from "@/lib/auth";
import { apiHealth, apiSendCode, apiVerify } from "@/lib/api";
import { reasonText, validateDeep, validateSync, type ValidationResult } from "@/lib/emailValidator";

type Mode = "login" | "register";
type Stage = "form" | "verify";
const PROVIDERS = ["Gmail", "Outlook", "QQ", "163", "126", "iCloud", "Proton", "Yahoo"];

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>("register");
  const [stage, setStage] = useState<Stage>("form");

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [backendUp, setBackendUp] = useState<boolean | null>(null);
  const [countdown, setCountdown] = useState(0);

  const [emailStatus, setEmailStatus] = useState<ValidationResult | null>(null);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    apiHealth().then(setBackendUp);
  }, []);

  // resend countdown ticker
  useEffect(() => {
    if (countdown <= 0) return;
    const id = window.setTimeout(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [countdown]);

  const reset = () => {
    setError("");
    setInfo("");
    setPreview(null);
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    setStage("form");
    reset();
    setCode("");
  };

  const onEmailChange = (v: string) => {
    setEmail(v);
    setError("");
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    if (!v.trim()) {
      setEmailStatus(null);
      return;
    }
    debounceRef.current = window.setTimeout(() => setEmailStatus(validateSync(v)), 280);
  };

  useEffect(() => () => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
  }, []);

  const applySuggestion = () => {
    if (emailStatus?.suggestion) {
      setEmail(emailStatus.suggestion);
      setEmailStatus(validateSync(emailStatus.suggestion));
    }
  };

  // Step 1 — send a real code from the backend.
  const sendCode = async () => {
    reset();
    setChecking(true);
    const result = await validateDeep(email);
    setChecking(false);
    setEmailStatus(result);
    if (!result.valid) return setError(reasonText(result.reason ?? "regex"));

    if (mode === "register") {
      if (!name.trim()) return setError("请填写你的名字（或昵称）。");
      if (password.length < 6) return setError("密码至少 6 位。");
      if (findAccount(email)) return setError("该邮箱已注册，请直接登录。");
    } else {
      if (!findAccount(email)) return setError("账号不存在，请先注册。");
      if (password.length < 6) return setError("请先设置新密码（至少 6 位）。");
    }

    setBusy(true);
    const res = await apiSendCode(email);
    setBusy(false);
    if (!res.ok) return setError(res.error || "验证码发送失败。");

    setCountdown(60);
    setInfo(`验证码已发送至 ${email}，10 分钟内有效。请查收（含垃圾邮件夹）。`);
    if (res.preview) setPreview(res.preview);
    setStage("verify");
  };

  // Step 2 — verify the code with the backend, then create the account.
  const verify = async () => {
    reset();
    if (code.trim().length !== 6) return setError("请输入 6 位验证码。");
    setBusy(true);
    const res = await apiVerify(email, code.trim());
    setBusy(false);
    if (!res.ok) return setError(res.error || "验证失败。");

    // Backend confirmed the email — now create the account / reset password.
    if (mode === "register") {
      const r = createAccount(email, name.trim(), password);
      if (!r.ok) return setError(r.error || "注册失败。");
    } else {
      const r = resetPassword(email, password);
      if (!r.ok) return setError(r.error || "重置失败。");
    }
    navigate("");
  };

  const doLogin = () => {
    reset();
    if (!email.trim()) return setError("请输入邮箱地址。");
    if (!password) return setError("请输入密码。");
    const res = login(email, password);
    if (!res.ok) return setError(res.error || "登录失败。");
    navigate("");
  };

  return (
    <section className="grain relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-ink px-5 py-28 text-cream">
      <div className="pointer-events-none absolute inset-0">
        <div className="animate-drift absolute -left-24 top-20 h-72 w-72 rounded-full bg-clay/15 blur-3xl" />
        <div className="animate-floaty absolute right-[-6rem] top-1/3 h-80 w-80 rounded-full bg-gold/10 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-6 text-center">
          <button onClick={() => navigate("")} className="group inline-flex items-baseline gap-2" data-cursor="hover">
            <span className="font-cn text-4xl leading-none">笃行</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-cream/50 group-hover:text-clay">DU·XING</span>
          </button>
          <p className="mt-4 font-cn text-base text-cream/70">
            {mode === "register" ? "加入修行，记录你的每一步。" : "欢迎回来，继续修行。"}
          </p>
        </div>

        {backendUp === false && (
          <div className="mb-5 rounded-xl border border-clay/40 bg-clay/10 p-4 text-sm leading-relaxed text-cream/80">
            <p className="font-cn text-base text-clay">验证服务未连接</p>
            <p className="mt-1 text-cream/65">
              当前未连接到邮箱验证后端。请启动后端服务
              <code className="mx-1 rounded bg-ink/40 px-1.5 py-0.5 font-mono text-[11px]">cd server &amp;&amp; npm install &amp;&amp; npm start</code>
              ，或在项目根目录设置 <code className="mx-1 rounded bg-ink/40 px-1.5 py-0.5 font-mono text-[11px]">VITE_API_BASE</code> 指向后端地址。
            </p>
          </div>
        )}

        <div className="rounded-2xl border border-cream/12 bg-ink-2/60 p-7 backdrop-blur-sm sm:p-9">
          <div className="mb-7 grid grid-cols-2 gap-1 rounded-full border border-cream/15 p-1">
            {(["register", "login"] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => switchMode(m)}
                data-cursor="hover"
                className={`rounded-full py-2.5 font-cn text-sm transition-colors ${mode === m ? "bg-clay text-cream" : "text-cream/60 hover:text-cream"}`}
              >
                {m === "register" ? "注册" : "登录"}
              </button>
            ))}
          </div>

          {stage === "form" ? (
            <div className="space-y-5">
              {mode === "register" && (
                <Field label="名字 / 昵称" value={name} onChange={setName} placeholder="如何称呼你？" />
              )}

              <div>
                <label className="block">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cream/50">邮箱</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => onEmailChange(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className={`mt-2 w-full border-b bg-transparent py-2.5 font-sans text-base text-cream placeholder:text-cream/30 focus:outline-none ${
                      emailStatus?.valid === false ? "border-clay" : emailStatus?.valid ? "border-moss" : "border-cream/20 focus:border-clay"
                    }`}
                  />
                </label>
                {email && emailStatus && (
                  <div className="mt-1.5 min-h-[1.1rem]">
                    {emailStatus.valid ? (
                      <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.15em] text-moss">
                        <Dot ok /> 邮箱有效，可接收验证码
                      </span>
                    ) : (
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] uppercase tracking-[0.12em] text-clay">
                        <Dot /> {reasonText(emailStatus.reason)}
                        {emailStatus.suggestion && (
                          <button onClick={applySuggestion} data-cursor="hover" className="rounded border border-clay/50 px-1.5 py-0.5 normal-case tracking-normal text-cream/85 hover:bg-clay hover:text-cream">
                            改为 {emailStatus.suggestion}
                          </button>
                        )}
                      </span>
                    )}
                  </div>
                )}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PROVIDERS.map((p) => (
                    <span key={p} className="rounded-full border border-cream/10 px-2 py-0.5 font-mono text-[9px] tracking-wide text-cream/40">{p}</span>
                  ))}
                </div>
              </div>

              <Field
                label={mode === "register" ? "设置密码" : "密码"}
                type="password"
                value={password}
                onChange={setPassword}
                placeholder={mode === "register" ? "至少 6 位" : "你的密码"}
              />

              {mode === "login" ? (
                <div className="space-y-3">
                  <MagneticButton onClick={doLogin} className="w-full rounded-full bg-cream py-4 text-center font-mono text-[12px] uppercase tracking-[0.2em] text-ink transition-colors hover:bg-clay hover:text-cream">
                    登录
                  </MagneticButton>
                  <button onClick={sendCode} disabled={busy || checking} data-cursor="hover" className="w-full rounded-full border border-cream/25 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-cream/70 transition-colors hover:border-cream disabled:opacity-50">
                    {checking ? "校验中…" : busy ? "发送中…" : "忘记密码 · 邮箱验证重置"}
                  </button>
                </div>
              ) : (
                <MagneticButton onClick={sendCode} className="w-full rounded-full bg-clay py-4 text-center font-mono text-[12px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-clay-deep">
                  {checking ? "校验邮箱中…" : busy ? "发送验证码…" : "发送验证码到邮箱"}
                </MagneticButton>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              <p className="text-sm leading-relaxed text-cream/70">
                后端已向 <span className="text-cream">{email}</span> 发送了 6 位验证码，请查收后填入下方。
              </p>
              <div>
                <label className="font-mono text-[10px] uppercase tracking-[0.2em] text-cream/50">邮箱验证码</label>
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  placeholder="••••••"
                  className="mt-2 w-full rounded-lg border border-cream/20 bg-ink/40 py-4 text-center font-display text-3xl tracking-[0.5em] text-cream placeholder:text-cream/25 focus:border-clay focus:outline-none"
                />
              </div>
              {preview && (
                <a href={preview} target="_blank" rel="noreferrer" className="block rounded-lg border border-gold/30 bg-gold/10 p-3 text-center font-mono text-[10px] uppercase tracking-[0.15em] text-gold/80 hover:bg-gold/15">
                  测试模式 · 点此查看已发送的邮件 →
                </a>
              )}
              <MagneticButton onClick={verify} className="w-full rounded-full bg-cream py-4 text-center font-mono text-[12px] uppercase tracking-[0.2em] text-ink transition-colors hover:bg-clay hover:text-cream">
                {busy ? "验证中…" : mode === "register" ? "验证并完成注册" : "验证并重置密码"}
              </MagneticButton>
              <div className="flex items-center justify-between">
                <button onClick={() => setStage("form")} data-cursor="hover" className="font-mono text-[11px] uppercase tracking-[0.2em] text-cream/50 hover:text-cream">
                  ← 返回修改
                </button>
                {countdown > 0 ? (
                  <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-cream/35">{countdown}s 后可重发</span>
                ) : (
                  <button onClick={sendCode} disabled={busy} data-cursor="hover" className="font-mono text-[10px] uppercase tracking-[0.15em] text-cream/60 hover:text-clay disabled:opacity-40">
                    重新发送
                  </button>
                )}
              </div>
            </div>
          )}

          {info && <p className="mt-5 text-center text-xs leading-relaxed text-cream/55">{info}</p>}
          {error && <p className="mt-5 text-center font-mono text-[11px] text-clay">{error}</p>}
        </div>

        <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-cream/35">
          后端发送真实验证码 · 验证通过方可注册 · 数据仅存本机
        </p>
      </div>
    </section>
  );
}

function Dot({ ok }: { ok?: boolean }) {
  return <span className={`inline-block h-1.5 w-1.5 rounded-full ${ok ? "bg-moss" : "bg-clay"}`} aria-hidden />;
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cream/50">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-2 w-full border-b border-cream/20 bg-transparent py-2.5 font-sans text-base text-cream placeholder:text-cream/30 focus:border-clay focus:outline-none"
      />
    </label>
  );
}
