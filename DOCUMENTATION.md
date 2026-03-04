# Haravan SEO AI SaaS — Tài liệu tổng hợp

Tài liệu gộp: Structure · Hướng dẫn · Bố cục · Tính năng · Docs.

---

## Mục lục

1. [Tổng quan](#1-tổng-quan)
2. [Cấu trúc thư mục (Structure)](#2-cấu-trúc-thư-mục-structure)
3. [Tính năng](#3-tính-năng)
4. [Bố cục & luồng hoạt động](#4-bố-cục--luồng-hoạt-động)
5. [Hướng dẫn sử dụng & Chạy dự án](#5-hướng-dẫn-sử-dụng--chạy-dự-án)
6. [Docs kỹ thuật](#6-docs-kỹ-thuật)
7. [Refactor & cleanup](#7-refactor--cleanup)
8. [TODO / Tương lai](#8-todo--tương-lai)

---

## 1. Tổng quan

- **Mục đích**: SaaS tối ưu SEO cho sản phẩm Haravan bằng AI — phân tích và cải thiện nội dung mô tả (`body_html`).
- **Stack**: Frontend (React, Vite, TypeScript) + Backend Node (Express, OpenAI) + n8n/Haravan API.
- **Core**: Rewrite từng section (title, meta, intro, heading, body) không đổi nghĩa; kiểm tra tương đồng ngữ nghĩa + retry.

---

## 2. Cấu trúc thư mục (Structure)

```
haravan-seo-ai-saas/
├── server/                          # Backend Node (OpenAI)
│   ├── src/
│   │   ├── config/env.ts            # OPENAI_API_KEY, timeouts, model names
│   │   ├── utils/errors.ts, retry.ts
│   │   ├── ai/
│   │   │   ├── types.ts
│   │   │   ├── IAIProvider.ts
│   │   │   └── OpenAIProvider.ts
│   │   ├── services/
│   │   │   ├── TokenUsageLogger.ts
│   │   │   ├── RewriteService.ts
│   │   │   └── ContentStrategyService.ts
│   │   ├── controllers/ai.controller.ts
│   │   ├── routes/ai.routes.ts
│   │   └── index.ts
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── src/
│   ├── app/
│   │   ├── App.tsx                  # Main app, navigation, state
│   │   └── index.tsx                # React entry
│   ├── components/
│   │   ├── common/
│   │   ├── editor/                  # DescriptionEditor, EditorToolbar
│   │   ├── layout/                  # Dashboard, ProductInventory, Login, ContentReview, PublishModal, ContentHistory
│   │   └── seo-panel/               # SeoAnalysisPanel, FocusKeywords, KeywordDetected, KeywordSuggestions, SeoActions
│   ├── pages/Products/
│   │   └── ProductEditor.tsx
│   ├── hooks/
│   │   ├── useProductEditor.ts
│   │   ├── useSeoAnalysis.ts
│   │   ├── useAiSeo.ts
│   │   ├── useSeoKeywords.ts
│   │   └── useRewriteEngine.ts      # Prefers OpenAI API when AI_API_BASE_URL set
│   ├── services/
│   │   ├── productService.ts
│   │   ├── seoService.ts
│   │   ├── haravanApiService.ts
│   │   └── rewrite-engine/
│   │       ├── types.ts, config.ts, constants.ts
│   │       ├── RewriteEngine.ts
│   │       ├── index.ts             # createRewriteEngineWithOpenAI, WithN8n, WithMocks
│   │       ├── ai/                  # IAiProvider, MockAiProvider, N8nAiProvider, ApiAiProvider
│   │       ├── embedding/           # IEmbeddingProvider, MockEmbeddingProvider
│   │       ├── validation/          # SemanticValidator
│   │       ├── strategy/            # SectionDetector, RewriteStrategy, SectionRewriter
│   │       └── formatter/           # OutputFormatter
│   ├── types/                       # product.ts, seo.ts
│   ├── utils/                       # keywordDetector.ts, apiHelpers.ts
│   ├── config/api.ts                # AI_API_BASE_URL, data source config
│   └── constants/seo.ts
│
├── docs/
│   └── (file này: DOCUMENTATION.md)
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## 3. Tính năng

| Khu vực | Tính năng |
|--------|-----------|
| **Product Inventory** | Fetch sản phẩm từ n8n Webhook hoặc Haravan API; filter Optimized/Pending/High Priority; search; click Edit → Editor. |
| **Editor** | WYSIWYG + source view; format (bold, italic, list, heading); word count; sync `body_html`. |
| **SEO Analysis** | Phân tích: word count, completeness, clarity, intent match, keywords (main/potential/missing); score 0–100; issues + suggestions. |
| **AI Rewrite** | Rewrite từng section (title, meta, intro, heading, body); không thêm sự kiện/số liệu; semantic validation (cosine ≥ 0.9); retry; token logging. |
| **Strategic mode** | Gợi ý: missing sections, headings, FAQs, internal links; không trả về nội dung đã rewrite. |
| **Data source** | Chọn n8n Webhook hoặc Haravan API (Access Token); cấu hình trong session. |
| **Dashboard** | Tổng quan products/collections/blogs; SEO Health; Today's Suggestions; Quick Scan. |
| **Khác** | Content Review (so sánh bản gốc vs AI); Content History; Publish Modal. |

---

## 4. Bố cục & luồng hoạt động

### Bố cục

- **App**: `App.tsx` quản lý `currentView`, `activeProduct`, `apiUrl` / data source config; sidebar NavButton; `renderView()`.
- **Editor page**: 3 cột — Product context (trái), Editor (giữa), SEO Panel (phải). Hooks: `useProductEditor`, `useSeoAnalysis`, `useAiSeo` (và rewrite engine khi dùng “Cải thiện theo gợi ý”).

### Luồng chính

1. **Dashboard** → `renderView('dashboard')` → `Dashboard.tsx`.
2. **Inventory** → `ProductInventory` → `fetchProducts()` (productService) → hiển thị list.
3. **Mở Editor** → Click Edit → `handleEditProduct(id)` → `fetchProductById()` → `setActiveProduct` + `setCurrentView('editor')` → `ProductEditor`.
4. **Phân tích SEO** → “Bắt đầu Phân tích” → `useSeoAnalysis.analyzeContent()` → `seoService.analyzeSeoContent()` → hiển thị trong `SeoAnalysisPanel`.
5. **AI Rewrite** → “Cải thiện theo gợi ý” → rewrite engine (ApiAiProvider khi có `AI_API_BASE_URL`) → backend `POST /api/ai/rewrite-section` (từng section) → validate semantic → merge → cập nhật editor.
6. **AI Generate (mock)** → “Apply AI Suggestions” → `useAiSeo.generateSeoDescription()` → `seoService.generateSeoContent()` → cập nhật content.

---

## 5. Hướng dẫn sử dụng & Chạy dự án

### Chạy Backend (OpenAI)

1. `cp server/.env.example server/.env` → set `OPENAI_API_KEY`.
2. `cd server && npm i && npm run dev` (hoặc `npm run build && npm start`).
3. Mặc định port 4000.

### Chạy Frontend

1. `npm install`.
2. (Tùy chọn) `.env.local`: `VITE_AI_API_URL=http://localhost:4000` (mặc định api.ts đã trỏ localhost:4000).
3. `npm run dev`.
4. “Cải thiện theo gợi ý” dùng OpenAI qua backend khi `AI_API_BASE_URL` được set.

### Không dùng backend AI

- Để trống `AI_API_BASE_URL` hoặc dùng `rewriteWebhookUrl` (n8n) / mock.

### Data source — Products

**n8n Webhook (mặc định)**  
- Vào Inventory → Data Source Configuration → “n8n Webhook” → nhập URL → “Load Data”.

**Haravan API**  
- Lấy Access Token (Admin → Apps → Private apps → Create; scopes: `read_products`, `read_product_listings`).  
- Inventory → “Haravan API” → nhập Token (và Store Domain nếu cần) → “Load Data from Haravan”.

**Lưu ý**: Cấu hình lưu trong session; refresh sẽ reset về mặc định (n8n).

### Build production

- Frontend: `npm run build`.
- Backend: `cd server && npm run build && npm start`.

---

## 6. Docs kỹ thuật

### 6.1 AI Backend (server)

| Layer | Nhiệm vụ |
|-------|----------|
| Controller | HTTP: parse body, gọi service, trả JSON hoặc structured error (code, retryable). |
| Rewrite Service | `rewriteSection(params, context)`; gọi AI provider; log token (user_id, job_id). |
| Content Strategy Service | `getSuggestions(params, context)`; chỉ trả strategic_suggestions + token_usage. |
| AI Provider | `IAIProvider`: rewriteSection, getStrategySuggestions. OpenAIProvider: timeout, retry, error classification. |
| Token Logger | Ghi mỗi request: userId, operation, tokens, estimatedCostUsd (có thể thay bằng DB/queue cho billing). |

- **API key chỉ ở server**: `OPENAI_API_KEY` trong `server/src/config/env.ts`; frontend gọi backend.
- **Lỗi**: Mọi lỗi AI map về `{ error, code, retryable }`.
- **Strategic mode**: Endpoint `POST /api/ai/strategy` → chỉ `strategic_suggestions` + `token_usage`.

**Endpoints**

- `POST /api/ai/rewrite-section` — rewrite một section.
- `POST /api/ai/strategy` — gợi ý chiến lược (không rewrite).

### 6.2 Rewrite Engine (frontend)

- **Input**: `RewriteRequest` (originalContent, title, metaDescription, seoIssues[], targetKeyword, toneOfVoice, allowedRewritePercentage, userId?, jobId?).
- **Luồng**: detect sections → strategy chọn section cần sửa → từng section: AI rewrite → SemanticValidator (cosine ≥ 0.9) → retry tối đa → format output → log.
- **Rules**: Không thêm thông tin mới; không sửa số/ngày/tên; chỉ cải thiện cấu trúc/từ khóa/clarity.
- **Semantic**: `IEmbeddingProvider` → embed(original), embed(rewritten) → cosine ≥ 0.9 (mock embedding = 1 để dev).
- **Retry**: mỗi section tối đa `maxRetriesPerSection + 1` lần; fail vẫn trả bản rewrite với `flagged: true`.

### 6.3 Data source API

**Haravan**

- `GET https://apis.haravan.com/com/products.json` — Header: `Authorization: Bearer {token}`.
- `GET https://apis.haravan.com/com/products/{id}.json` — Chi tiết 1 sản phẩm.

**n8n**

- `GET {webhook_url}` — danh sách.
- `GET {webhook_url}?productid={id}` — một sản phẩm.

### 6.4 Token tracking

- Mỗi request: promptTokens, completionTokens, totalTokens, model.
- Gắn user_id, job_id khi có.
- TokenUsageLogger ước tính cost; sẵn sàng cho billing/quota.

### 6.5 Rủi ro & giảm thiểu

| Rủi ro | Cách xử lý |
|--------|------------|
| Rate limit OpenAI | Retry + backoff; trả 429 + retryable; queue job nặng. |
| Single server | Nhiều instance + load balancer; token logger → shared store (DB/Redis). |
| Cost/user | Log user_id; thêm cap và pre-billing. |
| Key rotation | Env + restart; hoặc multi-key failover trong provider. |

---

## 7. Refactor & cleanup

- **Đã làm**: Cấu trúc `src/app/`, `src/components/layout|editor|seo-panel/`, `src/services/`, `src/config/`, `src/constants/`; productService, seoService; hooks dùng service; index từ `src/app/index.tsx`.
- **Cần xóa (sau khi test)**:
  - Root: `components/*.tsx`, `App.tsx`, `index.tsx` nếu trùng với `src/`.
  - Folder `front-end/` nếu không dùng.
- **Kiểm tra**: `npm run dev`; imports trỏ đúng `/src/`; test navigation, Inventory, Editor, SEO, AI.

---

## 8. TODO / Tương lai

- Tích hợp Gemini API thật trong `seoService` (phân tích/generate).
- Auth trong `Login.tsx`.
- Error boundaries; unit test services/hooks.
- Thay provider: Anthropic / local LLM qua `IAIProvider` (server) và frontend engine; đổi embedding provider không đổi validator.
- Background queue (Bull, SQS, n8n) gọi engine; async job + jobId + status.
- Per-user config: maxSectionsPerRun, maxSectionLengthChars (cost control).

---

*Tài liệu gộp từ: AI_BACKEND_ARCHITECTURE.md, rewrite-engine/DESIGN.md, DATA_SOURCE_SETUP.md, REFACTOR_SUMMARY.md, DOCS.md, ANALYSIS.md.*
