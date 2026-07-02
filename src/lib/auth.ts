/* ============================================================
   Auth store (client-side account/session persistence).
   Accounts live in localStorage so login + the leaderboard keep
   working without a database. The email-verification step, however,
   is handled by the REAL backend in server/ (POST /api/send-code +
   /api/verify). An account is only created after the backend has
   confirmed the code — exactly like a normal website.
   ============================================================ */

export type Account = {
  email: string;
  name: string;
  passHash: string;
  createdAt: number;
};

export type Session = {
  email: string;
  name: string;
  loginAt: number;
};

const ACCOUNTS = "duxing.accounts.v1";
const SESSION = "duxing.session.v1";

/** Non-crypto hash (obfuscation only). A production backend would bcrypt. */
function hash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = (h * 33) ^ s.charCodeAt(i);
  return (h >>> 0).toString(16);
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, val: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    /* ignore */
  }
}

export function getAccounts(): Account[] {
  return read<Account[]>(ACCOUNTS, []);
}
function saveAccounts(a: Account[]) {
  write(ACCOUNTS, a);
}
export function findAccount(email: string): Account | undefined {
  return getAccounts().find((a) => a.email.toLowerCase() === email.toLowerCase());
}

export function getSession(): Session | null {
  return read<Session | null>(SESSION, null);
}
export function setSession(s: Session | null) {
  if (s) write(SESSION, s);
  else localStorage.removeItem(SESSION);
  window.dispatchEvent(new Event("duxing-auth"));
}
export function logout() {
  setSession(null);
}

/**
 * Create an account AND log in. Call this ONLY after the backend has
 * verified the email code via apiVerify().
 */
export function createAccount(email: string, name: string, password: string): { ok: boolean; error?: string } {
  if (findAccount(email)) return { ok: false, error: "该邮箱已注册，请直接登录。" };
  const displayName = name || email.split("@")[0];
  const accounts = getAccounts();
  accounts.push({ email, name: displayName, passHash: hash(password), createdAt: Date.now() });
  saveAccounts(accounts);
  setSession({ email, name: displayName, loginAt: Date.now() });
  return { ok: true };
}

export function login(email: string, password: string): { ok: boolean; error?: string } {
  const acc = findAccount(email);
  if (!acc) return { ok: false, error: "账号不存在，请先注册。" };
  if (acc.passHash !== hash(password)) return { ok: false, error: "密码不正确。" };
  setSession({ email: acc.email, name: acc.name, loginAt: Date.now() });
  return { ok: true };
}

/** Reset password (after backend code verification). */
export function resetPassword(email: string, password: string): { ok: boolean; error?: string } {
  const acc = findAccount(email);
  if (!acc) return { ok: false, error: "账号不存在。" };
  acc.passHash = hash(password);
  saveAccounts(getAccounts().map((a) => (a.email.toLowerCase() === email.toLowerCase() ? acc : a)));
  setSession({ email: acc.email, name: acc.name, loginAt: Date.now() });
  return { ok: true };
}
