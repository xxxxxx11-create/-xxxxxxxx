/* ============================================================
   Deep email validator — a browser-native port of the checks that
   deep-email-validator runs on a server:
     1. regex     — well-formed address?
     2. typo      — common misspellings of popular providers?
     3. disposable — throwaway / temp-mail domain?
     4. role      — admin@, info@, support@, … (not a person)
     5. mx        — does the domain actually have mail servers?
                    (via DNS-over-HTTPS — works client-side, CORS-enabled)

   The SMTP mailbox-probe step can't run in a browser (raw TCP to
   port 25 is blocked), so MX is the deepest check we can reach here.
   With a Node backend this module is directly swappable for
   deep-email-validator + nodemailer (see server/README note below).
   ============================================================ */

export type ValidationReason = "regex" | "typo" | "disposable" | "role" | "mx";

export type ValidationStep = { valid: boolean; reason: ValidationReason | null };

export type ValidationResult = {
  valid: boolean;
  reason: ValidationReason | null;
  suggestion?: string; // corrected address when a typo is detected
  steps: Record<ValidationReason, ValidationStep>;
};

const REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Popular providers — used for typo detection & suggestions.
const POPULAR = [
  "gmail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "yahoo.com",
  "yahoo.co.jp",
  "icloud.com",
  "me.com",
  "proton.me",
  "protonmail.com",
  "zoho.com",
  "aol.com",
  "msn.com",
  "gmx.com",
  "gmx.net",
  "mail.com",
  "qq.com",
  "foxmail.com",
  "vip.qq.com",
  "163.com",
  "126.com",
  "yeah.net",
  "sina.com",
  "sina.cn",
  "sohu.com",
  "aliyun.com",
  "139.com",
  "189.cn",
  "wo.cn",
  "edu.cn",
];

// A curated disposable/temporary-mail blocklist. Extended subset of the
// well-known public lists (kept compact for bundle size; covers the bulk).
const DISPOSABLE = new Set<string>([
  "mailinator.com","guerrillamail.com","guerrillamail.net","guerrillamail.org",
  "guerrillamailblock.com","sharklasers.com","tempmail.com","tempmail.net",
  "temp-mail.org","10minutemail.com","10minutemail.net","throwaway.email",
  "throwawaymail.com","yopmail.com","yopmail.net","trashmail.com","trashmail.net",
  "trashmail.org","trash-mail.de","maildrop.cc","getnada.com","dispostable.com",
  "fakeinbox.com","mailnesia.com","mintemail.com","mohmal.com","moakt.com",
  "tmpmail.org","tmail.io","tmails.net","tempr.email","tempmailo.com",
  "emailondeck.com","spambog.com","spambog.ru","mytemp.email","tempr.email",
  "mailcatch.com","spamfree24.org","bitwhites.org","emltmp.com","incognitomail.com",
  "mailpoof.com","smailpro.com","tmpbox.net","1secmail.com","1secmail.org",
  "1secmail.net","esiix.com","wwjmp.com","xmaily.com","exelica.com",
  "randomail.net","trbvm.com","dvrdns.org","0815.ru","6paq.com","abyssmail.com",
  "boximail.com","boxtemp.com.br","crazymailing.com","disbox.net","dropmail.me",
  "edu.bf","edu.cg","fexbox.org","fexpost.com","gsxoc.com","guerrillamail.biz",
  "incognitomail.net","kopqi.com","lavabit.com","linshiyou.com","linshiyou.net",
  "nada.email","nada.ltd","nekrasov.ed","p33r.com","physalea.com","pooae.com",
  "rhyta.com","sabrestlouis.com","safetymail.info","scatmail.com","sify.com",
  "snoopymail.com","stop-my-spam.com","tafmail.com","telegmail.com","tempemail.com",
  "tempinbox.com","tempmailaddress.com","tempmaildemo.com","tormail.org",
  "up15 mail.com","upolmail.com","vmani.com","wuzup.net","yomail.info",
]);

const ROLES = new Set([
  "admin","administrator","info","support","sales","help","contact","office",
  "noreply","no-reply","donotreply","postmaster","webmaster","abuse","root",
  "mailer-daemon","mailerdaemon","team","hr","billing","marketing","service",
]);

/* Levenshtein distance — small, no deps. */
function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const prev = new Array(n + 1);
  const curr = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}

const REASON_CN: Record<ValidationReason, string> = {
  regex: "邮箱格式不正确",
  typo: "拼写可能有误",
  disposable: "一次性邮箱不可用",
  role: "请使用个人邮箱（非 admin/info 等公共账号）",
  mx: "该邮箱域名不存在或无法收信",
};

export function reasonText(r: ValidationReason | null): string {
  return r ? REASON_CN[r] : "";
}

function split(email: string): { local: string; domain: string } | null {
  const at = email.lastIndexOf("@");
  if (at < 1) return null;
  return { local: email.slice(0, at), domain: email.slice(at + 1).toLowerCase() };
}

/** Check whether a domain has MX records, via DNS-over-HTTPS. */
export async function hasMxRecord(domain: string): Promise<boolean> {
  const endpoints = [
    `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`,
    `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=MX`,
  ];
  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        headers: { Accept: "application/dns-json" },
      });
      if (!res.ok) continue;
      const data = await res.json();
      const answer = data.Answer as { type: number }[] | undefined;
      // type 15 == MX; some domains use A/AAAA fallback, but for email MX is decisive.
      if (answer && answer.some((a) => a.type === 15)) return true;
      // If Status === 0 (NOERROR) with no MX, domain resolves but has no mail.
      // NXDOMAIN (Status 3) → domain doesn't exist at all.
      if (data.Status === 3) return false;
      // NOERROR but no MX record: treat as no deliverable mail.
      if (data.Status === 0 && (!answer || answer.length === 0)) return false;
    } catch {
      // network/CORS failure on this endpoint → try next
    }
  }
  // Could not determine — fail open (don't block real users on a network hiccup).
  return true;
}

/**
 * Synchronous subset (fast, runs on every keystroke):
 * regex + typo + disposable + role. No network.
 */
export function validateSync(email: string): ValidationResult {
  const steps: Record<ValidationReason, ValidationStep> = {
    regex: { valid: true, reason: null },
    typo: { valid: true, reason: null },
    disposable: { valid: true, reason: null },
    role: { valid: true, reason: null },
    mx: { valid: true, reason: null },
  };

  const parts = split(email.trim());
  if (!parts || !REGEX.test(email.trim())) {
    steps.regex = { valid: false, reason: "regex" };
    return { valid: false, reason: "regex", steps };
  }
  const { local, domain } = parts;

  // typo detection against popular providers
  if (!POPULAR.includes(domain)) {
    let best: { domain: string; dist: number } | null = null;
    for (const p of POPULAR) {
      const dist = levenshtein(domain, p);
      if (dist <= 2 && domain.length > 3) {
        if (!best || dist < best.dist) best = { domain: p, dist };
      }
    }
    if (best && best.dist > 0) {
      steps.typo = { valid: false, reason: "typo" };
      return {
        valid: false,
        reason: "typo",
        suggestion: `${local}@${best.domain}`,
        steps,
      };
    }
  }

  // disposable
  if (DISPOSABLE.has(domain) || DISPOSABLE.has(domain.replace(/^[^.]+\./, ""))) {
    steps.disposable = { valid: false, reason: "disposable" };
    return { valid: false, reason: "disposable", steps };
  }

  // role-based
  if (ROLES.has(local.toLowerCase())) {
    steps.role = { valid: false, reason: "role" };
    return { valid: false, reason: "role", steps };
  }

  return { valid: true, reason: null, steps };
}

/**
 * Full validation including async MX lookup. Returns the first failing
 * reason, or valid when everything passes.
 */
export async function validateDeep(email: string): Promise<ValidationResult> {
  const sync = validateSync(email);
  if (!sync.valid) return sync;

  const parts = split(email.trim())!;
  const ok = await hasMxRecord(parts.domain);
  if (!ok) {
    sync.steps.mx = { valid: false, reason: "mx" };
    return { ...sync, valid: false, reason: "mx" };
  }
  sync.steps.mx = { valid: true, reason: null };
  return sync;
}
