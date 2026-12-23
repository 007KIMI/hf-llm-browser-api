# LLM Browser API

Vercel-ready Next.js site and API gateway for Hugging Face inference.

## Run locally

```bash
npm install
cp .env.example .env.local
# add your Hugging Face token and change API_KEY
npm run dev
```

## Call from another app

```bash
curl -X POST https://YOUR-APP.vercel.app/api/chat \
  -H 'Authorization: Bearer change-this-for-your-client-apps' \
  -H 'Content-Type: application/json' \
  -d '{"prompt":"Explain APIs in one sentence"}'
```

Set `LLM_PROVIDER`, `LLM_TOKEN`, `LLM_MODEL`, and `API_KEY` in Vercel Project Settings → Environment Variables. Use `LLM_PROVIDER=huggingface` for Hugging Face, or `LLM_PROVIDER=openai-compatible` plus `LLM_BASE_URL` for OpenAI, Together, Groq, OpenRouter, or another compatible API. `ALLOWED_ORIGIN` can restrict which browser app calls the API. The provider token stays server-side, so your app only needs the API URL and `API_KEY`.

## Browser-based LLM websites

Set `BROWSERLESS_TOKEN` in Vercel, then call `/api/browser-chat` with a different `siteUrl` whenever you want to switch websites. Custom sites can provide CSS selectors for the input, send button, and response element. Browserless runs the cloud Chromium session; Vercel remains the API layer.

Open `/settings` to manage these values. Settings are stored in free-tier Upstash Redis. Add `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, and `SETTINGS_PASSWORD` in Vercel. The initial suggested password is `admin123`; change it before making the site public.

```json
{
  "siteUrl": "https://your-llm-site.example/chat",
  "prompt": "Explain APIs simply",
  "inputSelector": "textarea",
  "submitSelector": "button[type=submit]",
  "responseSelector": ".assistant-message"
}
```
