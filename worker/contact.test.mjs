import test from "node:test";
import assert from "node:assert/strict";
import worker from "./index.ts";

const validForm = { name: "Local test", email: "local@example.com", message: "Regression test" };

function harness(t, { verification = {}, storageError = false, envOverrides = {} } = {}) {
  const verifies = [];
  const inserts = [];
  const env = {
    ASSETS: { fetch: async () => new Response("static") },
    TURNSTILE_SECRET_KEY: "mock-ts-secret",
    RECAPTCHA_SECRET_KEY: "mock-rc-secret",
    MESSAGES_DB: {
      prepare(sql) {
        assert.match(sql, /^INSERT INTO messages/);
        return {
          bind(...args) {
            return {
              async run() {
                if (storageError) throw new Error("Mock D1 failure");
                inserts.push(args);
                return { success: true };
              },
            };
          },
        };
      },
    },
    ...envOverrides,
  };
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    verifies.push({ hostname: url.hostname, body: new URLSearchParams(opts.body) });
    return Response.json({ success: true, hostname: "mingyanginfo.com", action: "contact", ...verification });
  });
  async function submit(data, host = "mingyanginfo.com") {
    const response = await worker.fetch(new Request("https://"+host+"/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    }), env);
    assert.match(response.headers.get("content-type"), /application\/json/);
    assert.equal(response.headers.get("cache-control"), "no-store");
    return [response.status, await response.json()];
  }
  return { env, verifies, inserts, submit };
}

test("Turnstile alone verifies and stores exactly once", async t => {
  const h = harness(t);
  assert.deepEqual(await h.submit({ ...validForm, turnstileToken: "local-token" }), [200, { ok: true }]);
  assert.equal(h.verifies.length, 1);
  assert.equal(h.verifies[0].hostname, "challenges.cloudflare.com");
  assert.equal(h.verifies[0].body.get("secret"), "mock-ts-secret");
  assert.equal(h.verifies[0].body.get("response"), "local-token");
  assert.equal(h.inserts.length, 1);
  assert.deepEqual(h.inserts[0].slice(0, 3), [validForm.name, validForm.email, validForm.message]);
});

test("reCAPTCHA fallback alone verifies and stores exactly once", async t => {
  const h = harness(t, { verification: { action: undefined }, envOverrides: { TURNSTILE_SECRET_KEY: undefined } });
  assert.deepEqual(await h.submit({ ...validForm, recaptchaToken: "local-token" }), [200, { ok: true }]);
  assert.equal(h.verifies.length, 1);
  assert.equal(h.verifies[0].hostname, "www.recaptcha.net");
  assert.equal(h.verifies[0].body.get("secret"), "mock-rc-secret");
  assert.equal(h.inserts.length, 1);
});

test("invalid inputs or absent/ambiguous tokens never verify or store", async t => {
  const h = harness(t);
  for (const [data, status, error] of [
    [null, 400, "invalid_body"],
    [[], 400, "invalid_body"],
    [{ ...validForm, email: " " }, 400, "missing_fields"],
    [{ ...validForm, email: "invalid" }, 400, "invalid_email"],
    [{ ...validForm, message: "x".repeat(5001) }, 400, "invalid_body"],
    [validForm, 403, "captcha_missing"],
    [{ ...validForm, turnstileToken: "ts", recaptchaToken: "rc" }, 400, "invalid_body"],
  ]) assert.deepEqual(await h.submit(data), [status, { ok: false, error }]);
  assert.equal(h.verifies.length, 0);
  assert.equal(h.inserts.length, 0);
});

test("missing secret is explicit and never verifies or stores", async t => {
  const h = harness(t, { envOverrides: { TURNSTILE_SECRET_KEY: undefined } });
  assert.deepEqual(await h.submit({ ...validForm, turnstileToken: "ts" }), [503, { ok: false, error: "server_config" }]);
  assert.equal(h.verifies.length, 0);
  assert.equal(h.inserts.length, 0);
});

test("expired or reused token cannot be stored", async t => {
  const h = harness(t, { verification: { success: false, "error-codes": ["timeout-or-duplicate"] } });
  assert.deepEqual(await h.submit({ ...validForm, turnstileToken: "expired" }), [403, { ok: false, error: "turnstile_failed" }]);
  assert.deepEqual(await h.submit({ ...validForm, recaptchaToken: "expired" }), [403, { ok: false, error: "recaptcha_failed" }]);
  assert.equal(h.inserts.length, 0);
});

test("provider failure and wrong credentials fail closed", async t => {
  const h = harness(t, { verification: { success: false, "error-codes": ["invalid-input-secret"] } });
  assert.deepEqual(await h.submit({ ...validForm, turnstileToken: "ts" }), [503, { ok: false, error: "server_config" }]);
  globalThis.fetch = async () => { throw new Error("mock provider unavailable"); };
  assert.deepEqual(await h.submit({ ...validForm, recaptchaToken: "rc" }), [502, { ok: false, error: "verify_unavailable" }]);
  assert.equal(h.inserts.length, 0);
});

test("a successful token from another hostname is rejected", async t => {
  const h = harness(t, { verification: { hostname: "another.workers.dev" } });
  assert.deepEqual(await h.submit({ ...validForm, turnstileToken: "ts" }), [403, { ok: false, error: "turnstile_failed" }]);
  assert.deepEqual(await h.submit({ ...validForm, recaptchaToken: "rc" }), [403, { ok: false, error: "recaptcha_failed" }]);
  assert.equal(h.inserts.length, 0);
});

test("Turnstile must have contact action", async t => {
  const h = harness(t, { verification: { action: "sign-in" } });
  assert.deepEqual(await h.submit({ ...validForm, turnstileToken: "ts" }), [403, { ok: false, error: "turnstile_failed" }]);
  assert.equal(h.inserts.length, 0);
});

test("D1 storage error never reports success", async t => {
  const h = harness(t, { storageError: true });
  assert.deepEqual(await h.submit({ ...validForm, turnstileToken: "ts" }), [503, { ok: false, error: "storage_failed" }]);
  assert.equal(h.inserts.length, 0);
});

test("contact is a JSON-only API and normal pages still serve static assets", async t => {
  const h = harness(t);
  assert.equal((await worker.fetch(new Request("https://mingyanginfo.com/api/contact"), h.env)).status, 405);
  assert.equal(await (await worker.fetch(new Request("https://mingyanginfo.com/"), h.env)).text(), "static");
});
