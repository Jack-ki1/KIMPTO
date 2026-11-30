# KIMPTO Security Architecture & Safeguards

KIMPTO is engineered with defense-in-depth across credential boundaries, API route validation, HTTP response headers, browser storage parsing, and dependency hygiene.

---

## 1. Trust Boundaries & Credential Isolation

| Boundary | Rule | Implementation |
| --- | --- | --- |
| **Provider Secrets** | `GEMINI_API_KEY` must exist exclusively on the server. | Read only via `process.env.GEMINI_API_KEY` in `app/api/generate/route.ts` and boolean-checked in `app/api/status/route.ts`. Never prefixed with `NEXT_PUBLIC_`, never logged, and never serialized to client HTML or JSON. |
| **Browser UI Policy** | No API key input boxes in the frontend. | `SettingsView.tsx` configures model preferences and local free tool presets only; server credentials live strictly in `.env.local` or Vercel Environment Variables. |
| **Local History / Vault** | Never store images or secrets in `localStorage`. | Only generated text packages and validated UI preferences are persisted in `localStorage`. |

---

## 2. Server-Side API Hardening (`app/api/generate/route.ts`)

Every `POST /api/generate` request passes through strict pre-flight validation before invoking `@google/genai`:

1. **Per-IP Rate Limiting + Memory Cleanup**:
   - Limits each client IP (`x-forwarded-for` / `x-real-ip`) to `16` requests per `60s` window, returning HTTP `429` with a `Retry-After` header.
   - Automatically prunes expired buckets when map size exceeds `500` entries to prevent unbounded memory growth.
2. **Content-Type & Payload Size Caps**:
   - Requires `application/json` (`415` otherwise).
   - Rejects payloads above `4,200,000` bytes (`413`) before parsing.
   - Caps text fields (`idea <= 6,000` chars, `additionalNotes <= 3,000` chars).
3. **Strict Enum & Model Allowlists**:
   - Validates `goal` (`build | study | design | write`), `mode` (`idea | image | combined`), `craftPreset`, and `target` (`SUPPORTED_TARGETS`).
   - Validates `model` against `ALLOWED_MODELS` (`gemini-4-hydrogen`, `gemini-2.5-flash`, `gemini-2.5-pro`, `gemini-3.8-flash`, `gemini-3.5-flash`, plus configured `process.env.GEMINI_MODEL`), blocking arbitrary client-supplied model strings.
4. **Image Payload & Telemetry Sanitization**:
   - Caps reference attachments at `2` images.
   - Enforces `image/png`, `image/jpeg`, or `image/webp` MIME types.
   - Validates `base64` payloads against `/^[A-Za-z0-9+/]+={0,2}$/` and limits size (`2.5 MB` per image, `2.9 MB` combined).
   - Sanitizes client-supplied `visualReports` (numeric bounds clamping, array length caps, string truncation) before interpolating telemetry into prompts.
5. **Prompt Injection Isolation & Safe Error Boundaries**:
   - System instruction explicitly isolates user-supplied text and images as untrusted data to analyze.
   - Upstream failures return a sanitized `502` JSON message without exposing internal stack traces or raw SDK headers.
   - All `/api/*` responses emit `Cache-Control: no-store, max-age=0`.

---

## 3. HTTP Security Headers (`next.config.ts`)

Every route emits hardened browser security headers:
- **`Content-Security-Policy`**: Restricts `default-src 'self'`, locks `script-src` in production to `'self' 'unsafe-inline'` (adding `'unsafe-eval'` only when `NODE_ENV !== 'production'` for Next.js Fast Refresh/webpack dev chunks), allows Google Fonts stylesheets/fonts, permits `data:` and `blob:` for local Canvas image previews, locks `connect-src 'self'` (blocking client-side exfiltration), sets `object-src 'none'`, `base-uri 'self'`, and `form-action 'self'`.
- **`X-Content-Type-Options: nosniff`**: Prevents MIME-type sniffing.
- **`Referrer-Policy: strict-origin-when-cross-origin`**: Limits cross-origin referrer leakage.
- **`Permissions-Policy`**: Disables unused `camera`, `microphone`, `geolocation`, and `browsing-topics`.
- **`Strict-Transport-Security`**: Enforces HTTPS (`max-age=63072000; includeSubDomains; preload`) on production TLS hosts.
- **`poweredByHeader: false`**: Removes `X-Powered-By: Next.js`.

---

## 4. Client-Side Input & Storage Hygiene

- **No Raw HTML Injection**: Prompt outputs, summaries, and history cards are rendered exclusively through React JSX text bindings and `<pre>` elements—never `dangerouslySetInnerHTML`, `innerHTML`, or `eval`.
- **Safe `localStorage` Restoration**:
  - `loadStudioSettings()` in `lib/settings.ts` validates themes, engine modes, goals, font stacks, and corner presets against allowlists, clamps numeric slider ranges (`baseFontSize`, `promptFontSize`, `promptLineHeight`), and enforces `http:` / `https:` URLs on `localEndpoint`.
  - `app/page.tsx` validates restored `history` and `library` arrays element-by-element so malformed storage entries cannot break the UI.
- **External Links**: All outbound links to free AI tools use `rel="noopener noreferrer"`.

---

## 5. Dependency Hygiene & Production Recommendations

- Runtime framework pinned to patched **`next@15.5.29`**. Run `bun audit` regularly before releases.
- **Public Multi-User Scaling**: The built-in rate limiter operates per serverless instance in memory. If exposing a shared `GEMINI_API_KEY` to high-volume public traffic on Vercel, add distributed Redis rate limiting (e.g., Upstash Ratelimit) and user authentication before opening public access.
