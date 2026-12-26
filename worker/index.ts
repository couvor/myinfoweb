// Worker 脚本：处理 /api/contact —— Turnstile 优先，reCAPTCHA 为独立兜底。
// 验证当前提供的唯一 token 通过后写入 D1，其余请求透传给 ASSETS。
// 静态资产请求默认不经过本脚本，只有 /api/* 这类未命中路径会进来。

interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  TURNSTILE_SECRET_KEY?: string;
  RECAPTCHA_SECRET_KEY?: string;
  MESSAGES_DB: {
    prepare: (sql: string) => {
      bind: (...values: (string | null)[]) => { run: () => Promise<unknown> };
    };
  };
}

interface VerifyResult {
  success: boolean;
  hostname?: string;
  action?: string;
  "error-codes"?: string[];
}

const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const RECAPTCHA_VERIFY_URL = "https://www.recaptcha.net/recaptcha/api/siteverify";
// 出站 host 白名单（recaptcha.net 是 Google 官方国内可访问镜像，与 google.com 等价）
const VERIFY_HOSTS = new Set(["challenges.cloudflare.com", "www.recaptcha.net", "www.google.com"]);
const ALLOWED_HOSTNAMES = ["mingyanginfo.com", "www.mingyanginfo.com"];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

// 统一的 siteverify 调用：返回 null 表示服务不可用/配置错误，否则返回核验结果
async function verifyToken(
  url: string,
  secret: string,
  token: string,
  ip: string | null,
): Promise<VerifyResult | null> {
  const target = new URL(url);
  if (target.protocol !== "https:" || !VERIFY_HOSTS.has(target.hostname)) return null;
  const params = new URLSearchParams({ secret, response: token });
  if (ip) params.set("remoteip", ip);
  try {
    const res = await fetch(target, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: params,
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const result = await res.json() as VerifyResult | null;
    return result && typeof result.success === "boolean" ? result : null;
  } catch {
    return null;
  }
}

const hostnameAllowed = (host: string, requestHost: string) =>
  host === requestHost && (
    ALLOWED_HOSTNAMES.includes(host) || host.endsWith(".workers.dev")
  );

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
      return handleContact(request, env, url.hostname);
    }
    return env.ASSETS.fetch(request);
  },
};

async function handleContact(request: Request, env: Env, requestHost: string): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return json({ ok: false, error: "invalid_body" }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: "invalid_body" }, 400);
  }

  const name = str(body.name);
  const email = str(body.email);
  const message = str(body.message);
  const turnstileToken = str(body.turnstileToken);
  const recaptchaToken = str(body.recaptchaToken);
  if (!email || !message) return json({ ok: false, error: "missing_fields" }, 400);
  if (name.length > 80 || email.length > 200 || message.length > 5000) {
    return json({ ok: false, error: "invalid_body" }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ ok: false, error: "invalid_email" }, 400);
  }
  if (!turnstileToken && !recaptchaToken) return json({ ok: false, error: "captcha_missing" }, 403);
  if (turnstileToken && recaptchaToken) return json({ ok: false, error: "invalid_body" }, 400);
  if (turnstileToken.length > 2048 || recaptchaToken.length > 8192) {
    return json({ ok: false, error: "invalid_body" }, 400);
  }

  const ip = request.headers.get("cf-connecting-ip");
  const userAgent = request.headers.get("user-agent");
  const provider = turnstileToken ? "turnstile" : "recaptcha";
  const secret = provider === "turnstile" ? env.TURNSTILE_SECRET_KEY : env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    console.error(JSON.stringify({ event: "contact_verifier_unconfigured", provider }));
    return json({ ok: false, error: "server_config" }, 503);
  }

  // 前端只会渲染其中一种验证组件。验证当前 provider，而不是要求同时提供两种 token。
  const result = await verifyToken(
    provider === "turnstile" ? TURNSTILE_VERIFY_URL : RECAPTCHA_VERIFY_URL,
    secret,
    turnstileToken || recaptchaToken,
    ip,
  );
  if (!result) return json({ ok: false, error: "verify_unavailable" }, 502);
  if (!result.success) {
    const codes = Array.isArray(result["error-codes"]) ? result["error-codes"] : [];
    console.warn(JSON.stringify({ event: "contact_verification_rejected", provider, codes }));
    if (codes.includes("invalid-input-secret") || codes.includes("missing-input-secret")) {
      return json({ ok: false, error: "server_config" }, 503);
    }
    if (codes.includes("internal-error")) return json({ ok: false, error: "verify_unavailable" }, 502);
    return json({ ok: false, error: provider + "_failed" }, 403);
  }
  if (!hostnameAllowed(result.hostname ?? "", requestHost) ||
      (provider === "turnstile" && result.action !== "contact")) {
    return json({ ok: false, error: provider + "_failed" }, 403);
  }

  // 只有验证成功才允许写入 D1；日志中不记录留言明文和个人信息。
  try {
    const stored = await env.MESSAGES_DB.prepare(
      "INSERT INTO messages (name, email, message, ip, user_agent) VALUES (?, ?, ?, ?, ?)",
    ).bind(name || null, email, message, ip, userAgent).run();
    if (stored && typeof stored === "object" && "success" in stored && stored.success === false) {
      throw new Error("D1 insert unsuccessful");
    }
  } catch (e) {
    console.log(JSON.stringify({ event: "storage_failed", error: String(e).slice(0, 500) }));
    return json({ ok: false, error: "storage_failed" }, 503);
  }
  console.log(JSON.stringify({ event: "contact_submission", provider }));
  return json({ ok: true });
}
