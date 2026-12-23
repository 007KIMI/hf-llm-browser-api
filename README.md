# LLM Browser API

Next.js gateway deployed on Vercel. Provides a web chat, a settings dashboard, direct inference, and browser automation through Browserless cloud Chromium.

## Endpoints

| Route | Purpose |
| --- | --- |
| `/` | Web chat using the configured browser-chat endpoint |
| `/settings` | Settings form; password is required to access its API |
| `POST /api/browser-chat` | Send a prompt to the configured website |
| `POST /api/chat` | Call an inference provider directly |
| `GET /api/settings` | Read settings using `x-settings-password` header |
| `PUT /api/settings` | Save settings using the same header |

## Deploy

Import this repository into Vercel with its Next.js defaults. Add environment variables in the project settings, then deploy. Environment changes require a new deployment.

| Variable | Purpose |
| --- | --- |
| `SETTINGS_PASSWORD` | Settings password; development fallback is `admin123` |
| `API_KEY` | Shared chat Bearer key; endpoints are public if omitted |
| `UPSTASH_REDIS_REST_URL` | Upstash HTTPS REST URL |
| `UPSTASH_REDIS_REST_TOKEN` | Full read/write REST token, not the read-only token or CLI command |
| `BROWSERLESS_TOKEN` | Cloud browser service token |
| `BROWSERLESS_URL` | Optional base URL; default `https://production-sfo.browserless.io` |
| `LLM_PROVIDER` | Direct inference: `huggingface` or `openai-compatible` |
| `LLM_TOKEN` | Direct inference token |
| `LLM_MODEL` | Direct inference model |
| `LLM_BASE_URL` | Optional direct inference base URL |

Store real secrets in Vercel or an ignored `.env.local`. Change the development password before sharing the deployment. Free database storage does not guarantee free or unlimited browser/inference usage; check each service's quotas.

## Browser settings

Open https://hf-llm-browser-api.vercel.app/settings, enter the password, and save. Success displays `Saved.`. Settings persist in Upstash Redis and are read by `/api/browser-chat`. The form currently starts with defaults rather than loading saved values.

Default website and selectors:

```json
{
  "siteUrl": "https://chatgpt.com/",
  "inputSelector": "#prompt-textarea",
  "submitSelector": "button[data-testid=\"send-button\"]",
  "responseSelector": "[data-message-author-role=\"assistant\"]"
}
```

Changing sites requires selectors matching that site's controls. Each call starts a fresh cloud browser session. Anonymous ChatGPT access is not guaranteed: login, challenges, region restrictions, and usage limits can block it. The extractor currently returns the first nonempty matching response and may return before generation finishes. Saved provider/model fields do not currently configure `/api/chat`; that endpoint uses environment variables.

## Connect your app

Call the gateway from your app's backend to keep the shared API key private. Your frontend calls your own backend route.

Set these variables in your application's backend:

```env
LLM_GATEWAY_URL=https://hf-llm-browser-api.vercel.app
LLM_GATEWAY_KEY=the-value-of-API_KEY-in-Vercel
```

Node.js backend example:

```javascript
export async function ask(prompt) {
  const response = await fetch(`${process.env.LLM_GATEWAY_URL}/api/browser-chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.LLM_GATEWAY_KEY}`
    },
    body: JSON.stringify({ prompt })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Chat request failed');
  return data.text;
}
```

Command-line example:

```bash
curl https://hf-llm-browser-api.vercel.app/api/browser-chat \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_API_KEY' \
  -d '{"prompt":"Explain APIs simply"}'
```

Success: `{ "text": "...", "url": "..." }`. Optional request overrides: `siteUrl`, `inputSelector`, `submitSelector`, `responseSelector`.

For direct inference, use `/api/chat` with `{ "prompt": "Hello", "max_new_tokens": 256, "temperature": 0.7 }`. Success: `{ "text": "...", "model": "...", "provider": "..." }`. Configure its provider through Vercel variables. Its Hugging Face adapter uses a legacy inference URL whose availability must be checked with the provider.

## Local development

```bash
npm ci
cp .env.example .env.local
# Replace placeholders with your configuration.
npm run dev
```

Open http://localhost:3000/settings. Run `npm run build` for a production build.

## Troubleshooting

| Error | Resolution |
| --- | --- |
| `Unauthorized` | Check password or Bearer key; redeploy after environment changes |
| `NOPERM ... set` | Use the full read/write Upstash REST token |
| `BROWSERLESS_TOKEN is not configured` | Add the Browserless token and redeploy |
| `/settings` returns 404 | Deploy latest `main` |
| Selector timeout | Check controls, website availability, and login requirements |

## Verification and limitations

Playwright verification against the deployed dashboard confirmed ChatGPT defaults display and the password input works. Saving with `admin123` reached Redis but failed with `NOPERM ... set`, confirming the deployed token lacks write permission. A deployed browser-chat request returned `BROWSERLESS_TOKEN is not configured`. End-to-end ChatGPT generation is therefore not verified.

This prototype does not implement durable rate limiting, streaming, conversation persistence, or guaranteed generation completion. Its Next.js version has reported security advisories and needs upgrading before production use.
