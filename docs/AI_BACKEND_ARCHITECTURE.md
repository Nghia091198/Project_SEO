# AI Backend Architecture — Production SaaS

## 1. Updated Folder Structure

```
haravan-seo-ai-saas/
├── server/                          # Node backend (OpenAI)
│   ├── src/
│   │   ├── config/
│   │   │   └── env.ts               # OPENAI_API_KEY, timeouts, model names
│   │   ├── utils/
│   │   │   ├── errors.ts            # AIProviderError, toStructuredErrorResponse
│   │   │   └── retry.ts             # Exponential backoff
│   │   ├── ai/
│   │   │   ├── types.ts             # SectionKind, TokenUsage, RewriteSectionParams, StrategicSuggestions
│   │   │   ├── IAIProvider.ts       # Abstraction: rewriteSection, getStrategySuggestions
│   │   │   └── OpenAIProvider.ts    # ChatGPT implementation
│   │   ├── services/
│   │   │   ├── TokenUsageLogger.ts # Log tokens + cost, user_id, job_id
│   │   │   ├── RewriteService.ts   # Orchestrates rewrite-section, logs tokens
│   │   │   └── ContentStrategyService.ts # Strategy suggestions only
│   │   ├── controllers/
│   │   │   └── ai.controller.ts     # rewriteSection, strategySuggestions handlers
│   │   ├── routes/
│   │   │   └── ai.routes.ts         # POST /api/ai/rewrite-section, /api/ai/strategy
│   │   └── index.ts                 # Express app, CORS, mount routes
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── src/
│   ├── config/
│   │   └── api.ts                   # AI_API_BASE_URL (VITE_AI_API_URL)
│   ├── services/
│   │   └── rewrite-engine/
│   │       ├── ai/
│   │       │   ├── IAiProvider.ts
│   │       │   ├── MockAiProvider.ts   # Dev fallback
│   │       │   ├── N8nAiProvider.ts    # n8n webhook
│   │       │   └── ApiAiProvider.ts    # Calls server /api/ai/rewrite-section
│   │       ├── ...
│   │       └── index.ts             # createRewriteEngineWithOpenAI, WithN8n, WithMocks
│   └── hooks/
│       └── useRewriteEngine.ts     # Prefers OpenAI API when AI_API_BASE_URL set
└── docs/
    └── AI_BACKEND_ARCHITECTURE.md   # This file
```

---

## 2. Refactored Service Architecture

| Layer | Responsibility |
|-------|----------------|
| **Controller** | HTTP: parse body, call service, return JSON or structured error (code, retryable). |
| **Rewrite Service** | Single method: `rewriteSection(params, context)`. Calls AI provider, logs token usage with user_id/job_id. |
| **Content Strategy Service** | `getSuggestions(params, context)`. Returns strategic_suggestions only; logs tokens. |
| **AI Provider** | `IAIProvider`: rewriteSection, getStrategySuggestions. OpenAIProvider implements with timeout, retry, error classification. |
| **Token Logger** | Log each request: userId, operation, tokens, estimatedCostUsd. In-memory by default; replace with DB/queue for billing. |
| **Retry & validation** | Retry in OpenAIProvider (exponential backoff). Validation: empty response → INVALID_RESPONSE. |

---

## 3. Design Decisions

- **Key only on server**  
  OPENAI_API_KEY loaded in `server/src/config/env.ts`. Frontend never sees the key; it calls the backend.

- **Abstraction over OpenAI**  
  `IAIProvider` in server and `IRewriteAiProvider` in frontend allow swapping to Anthropic or local LLM without changing Rewrite/ContentStrategy services or frontend engine.

- **Section-based rewrite only**  
  Backend exposes “rewrite one section”. Frontend engine does section detection, selection, and assembly. No “rewrite full article” endpoint to avoid drift and cost spikes.

- **Structured errors**  
  All AI errors mapped to `{ error, code, retryable }`. Frontend can show “Rate limit, retry later” or “Invalid key” without crashing.

- **Strategic mode separate**  
  Strategy returns only suggestions (missing sections, headings, FAQs, internal links). Combined response shape: `rewritten_sections` (from frontend assembly) + `strategic_suggestions` + `token_usage` when both are used; backend strategy endpoint returns only `strategic_suggestions` and `token_usage`.

- **Token logging with user_id**  
  Every rewrite/strategy call can pass userId/jobId; TokenUsageLogger stores them for future billing and quota.

---

## 4. Rewrite Mode (Controlled)

- **Input**: original content (per section), SEO issue list, target keyword, tone, allowed rewrite %.
- **Rules**: No new facts, no data/number changes, only structure/keyword/clarity.
- **Sections**: Title, meta, intro, heading, body — each rewritten separately via `POST /api/ai/rewrite-section`.

---

## 5. Strategic Content Mode

- **Endpoint**: `POST /api/ai/strategy`.
- **Returns**: `strategic_suggestions` (missingSections, suggestedHeadings, topicClusters, faqSuggestions, internalLinkingOpportunities) and `token_usage`.
- **No rewritten content**; suggestions only.

---

## 6. Token Tracking

- Per request: promptTokens, completionTokens, totalTokens, model.
- Associated with user_id and job_id when provided.
- Cost estimation via TokenUsageLogger (per-model rates); structure ready for billing and quota.

---

## 7. Future-Ready Design

- **Anthropic / local LLM**  
  Implement another class that implements `IAIProvider` (server) and/or frontend calls a different backend route. No change to RewriteService/ContentStrategyService or frontend engine logic.

- **Fallback model**  
  Config (e.g. OPENAI_REWRITE_MODEL) can point to a cheaper model; add a second provider that tries primary then fallback in RewriteService if you need resilience.

- **No tight coupling to OpenAI SDK**  
  Only OpenAIProvider imports `openai`. Rest of server and frontend depend on interfaces and HTTP contracts.

---

## 8. Scalability Risks and Mitigations

| Risk | Mitigation |
|------|------------|
| **OpenAI rate limits** | Retry with backoff; return 429 + retryable to client; queue heavy jobs later. |
| **Single server** | Run multiple instances behind load balancer; token logger should go to shared store (DB/Redis). |
| **Cost per user** | Token logger already has user_id; add per-user caps and pre-billing checks. |
| **Long-running rewrite** | Frontend already does section-by-section; each call is one section. For many sections, consider background job + polling. |
| **Key rotation** | Key in env; restart or config reload. For zero-downtime, support multiple keys and failover in provider. |

---

## 9. Running the System

1. **Backend**  
   - Copy `server/.env.example` to `server/.env`, set `OPENAI_API_KEY`.  
   - `cd server && npm i && npm run dev` (or `npm run build && npm start`).  
   - Listens on PORT (default 4000).

2. **Frontend**  
   - Set `VITE_AI_API_URL=http://localhost:4000` if needed (default in api.ts is already localhost:4000).  
   - `npm run dev`.  
   - “Cải thiện theo gợi ý” uses OpenAI via backend when AI_API_BASE_URL is set.

3. **Without backend**  
   - Leave AI_API_BASE_URL empty or use `rewriteWebhookUrl` (n8n) or fallback to mock.
