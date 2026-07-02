/* ============================================================
   Frontend client for the REAL auth backend (server/).
   Base URL defaults to same-origin "/api" so it works when the site
   is served behind the backend. Override with VITE_API_BASE, e.g.
   VITE_API_BASE=http://localhost:8787/api during local dev.
   ============================================================ */

const API_BASE = (import.meta.env.VITE_API_BASE || "/api").replace(/\/$/, "");

export type ApiResult = { ok: boolean; error?: string; preview?: string };

async function post(path: string, body: unknown): Promise<ApiResult> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    let data: Partial<ApiResult> = {};
    try {
      data = await res.json();
    } catch {
      /* non-json */
    }
    if (!res.ok) return { ok: false, error: data.error || "请求失败，请重试" };
    return { ok: true, preview: data.preview };
  } catch {
    return {
      ok: false,
      error: "无法连接验证服务后端。请启动后端（见 server/README）或配置 VITE_API_BASE。",
    };
  }
}

/** Ask the backend to email a 6-digit code to the address. */
export function apiSendCode(email: string): Promise<ApiResult> {
  return post("/send-code", { email });
}

/** Ask the backend to verify the code. */
export function apiVerify(email: string, code: string): Promise<ApiResult> {
  return post("/verify", { email, code });
}

/** Is the backend reachable? */
export async function apiHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/health`, { method: "GET" });
    return res.ok;
  } catch {
    return false;
  }
}

export { API_BASE };
