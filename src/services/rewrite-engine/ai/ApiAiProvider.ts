/**
 * API AI Provider: calls backend (Node server with OpenAI).
 * Uses POST /api/ai/rewrite-section. Structured error handling (rate limit, timeout, etc.).
 */
import type { IRewriteAiProvider } from './IAiProvider';
import type { RewriteSectionParams, RewriteSectionResult } from './IAiProvider';

export interface ApiAiProviderOptions {
  baseUrl: string;
  timeoutMs?: number;
  userId?: string;
  jobId?: string;
}

interface ApiErrorBody {
  error?: string;
  code?: string;
  retryable?: boolean;
}

export class ApiAiProvider implements IRewriteAiProvider {
  constructor(private options: ApiAiProviderOptions) {}

  async rewriteSection(params: RewriteSectionParams): Promise<RewriteSectionResult> {
    const { baseUrl, timeoutMs = 90000, userId, jobId } = this.options;
    const url = `${baseUrl.replace(/\/$/, '')}/api/ai/rewrite-section`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...params, userId, jobId }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const body = (await res.json().catch(() => ({}))) as { text?: string; tokenUsage?: RewriteSectionResult['tokenUsage'] } & ApiErrorBody;
    if (!res.ok) {
      const msg = body?.error ?? `API ${res.status}`;
      const err = new Error(msg) as Error & { code?: string; retryable?: boolean };
      err.code = body?.code;
      err.retryable = body?.retryable;
      throw err;
    }
    const text = body.text ?? '';
    if (!text) throw new Error('Empty rewrite response');
    return { text, tokenUsage: body.tokenUsage };
  }
}
