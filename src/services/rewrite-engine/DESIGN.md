# SEO Controlled Rewrite Engine – Design

## Goal
Tự động sửa lỗi SEO bằng cách viết lại **từng section** (title, meta, intro, heading, body) **không thay đổi ý nghĩa**, với lớp kiểm tra tương đồng ngữ nghĩa và retry.

## File structure

```
rewrite-engine/
  types.ts           # RewriteRequest, RewriteResult, SectionKind, TokenUsage, IRewriteLogger
  config.ts          # DEFAULT_REWRITE_ENGINE_CONFIG
  constants.ts       # REWRITE_CONSTRAINTS, REWRITE_SECTION_INSTRUCTIONS
  RewriteEngine.ts   # Orchestrator: detect → select → rewrite → validate → format → log
  index.ts           # Public API, createRewriteEngineWithMocks / WithN8n

  ai/
    IAiProvider.ts       # Interface: rewriteSection(params) → { text, tokenUsage? }
    MockAiProvider.ts    # No network; trim + keyword hint
    N8nAiProvider.ts     # POST to webhook; swap for OpenAI/Anthropic in n8n

  embedding/
    IEmbeddingProvider.ts   # embed(text) → number[]
    MockEmbeddingProvider.ts # Fixed vector → similarity always 1 (dev)

  validation/
    SemanticValidator.ts  # embed(original), embed(rewritten), cosine similarity ≥ threshold

  strategy/
    SectionDetector.ts    # detectBodySections(html), detectAllSections({ title, meta, bodyHtml })
    RewriteStrategy.ts    # selectSectionsToRewrite(), attachRelatedSeoIds()
    SectionRewriter.ts   # rewriteOneSection(): AI → validate → retry up to maxRetries

  formatter/
    OutputFormatter.ts   # formatOutput(): merge section results + skipped → { title, meta, bodyHtml }
```

## Data flow

1. **Input**: `RewriteRequest` (originalContent, title, metaDescription, seoIssues[], targetKeyword, toneOfVoice, allowedRewritePercentage, userId?, jobId?).
2. **Section detection**: `detectAllSections()` → title, meta, intro, heading, body blocks (with index).
3. **Strategy**: `selectSectionsToRewrite(sections, seoIssues, maxSections)` → chỉ sections cần sửa; `attachRelatedSeoIds` gắn SEO section id (1–8) để build instructions.
4. **Per section**:
   - Gọi `ai.rewriteSection(sectionKind, original, instructions, targetKeyword, constraints)`.
   - `SemanticValidator.validate(originalPlain, rewrittenPlain)` → cosine similarity; nếu < threshold thì retry (tối đa `maxRetriesPerSection`).
   - Nếu sau retry vẫn fail → đánh dấu `flagged`, vẫn trả về bản đã rewrite.
5. **Format**: `formatOutput(sectionResults, skippedSections)` → lắp lại title, meta, bodyHtml theo index.
6. **Log**: `logger.logRewrite?.(request, result, durationMs)`, `logger.logTokenUsage?.(usage)` (nếu có).

## Rewrite rules (constants)

- Không thêm thông tin mới.
- Không sửa dữ liệu thực tế (số, tên, ngày).
- Chỉ cải thiện: rõ ràng, cấu trúc SEO, vị trí từ khóa.

Title / meta / intro / heading / body có instruction riêng trong `REWRITE_SECTION_INSTRUCTIONS`.

## Semantic safety

- **SemanticValidator**: dùng `IEmbeddingProvider` (swappable) → embed(original), embed(rewritten) → cosine similarity.
- Threshold mặc định **0.9**: chỉ chấp nhận bản rewrite rất gần nghĩa gốc.
- Mock embedding trả về vector cố định → similarity = 1 (luôn pass khi dev không có API embedding).

## Retry

- Mỗi section: tối đa `maxRetriesPerSection + 1` lần (mặc định 2 retry = 3 lần gọi AI).
- Nếu vẫn không đạt threshold → `flagged: true` trong result; vẫn trả về bản đã rewrite để user xem và chỉnh tay.

## SaaS / multi-tenant

- **Token usage**: mỗi `rewriteSection` trả về `tokenUsage?`; engine cộng dồn vào `RewriteResult.tokenUsage` (billing/cost control).
- **Logger**: `IRewriteLogger` inject; có thể ghi DB (rewrite history, version, userId, jobId).
- **Config**: `maxSectionsPerRun`, `maxSectionLengthChars` giới hạn cost; có thể tune theo plan (per user).

## Future-ready

- **Multi AI**: thay `IRewriteAiProvider` (OpenAI, Anthropic, local) không đổi engine.
- **Embedding**: thay `IEmbeddingProvider` (OpenAI, Cohere, local) không đổi validator.
- **Background queue**: engine chỉ nhận `RewriteRequest` và trả `RewriteResult`; queue (Bull, SQS, n8n) gọi engine và lưu result.
- **Async job**: thêm `jobId` vào request/result; logger lưu status (pending/done/failed) và output.
- **Rate limit / cost**: xử lý ngoài engine (queue, API gateway, n8n); engine chỉ log tokenUsage để tính cost.

## Tradeoffs

| Decision | Tradeoff |
|----------|----------|
| Section-based rewrite | Tốn nhiều lần gọi AI hơn full-article nhưng an toàn hơn (ít drift), dễ validate từng đoạn. |
| Cosine ≥ 0.9 | Strict → ít “sáng tạo” AI, giảm rủi ro sai lệch nội dung. |
| Retry 2 lần | Cân bằng chất lượng vs latency/cost; có thể tăng nếu cần. |
| Mock embedding similarity = 1 | Dev không cần API; production bắt buộc dùng embedding thật. |
| Flagged vẫn trả về bản rewrite | User vẫn nhận được bản đã sửa để review thay vì lỗi cứng. |
