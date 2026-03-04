/**
 * n8n Webhook AI provider: sends rewrite request to your workflow, expects { text, tokenUsage? }.
 * Use when AI runs in n8n (OpenAI/Anthropic node). Easy to add rate limit and cost in n8n.
 */

import type { IRewriteAiProvider } from './IAiProvider';
import type { RewriteSectionParams, RewriteSectionResult } from './IAiProvider';

export interface N8nAiProviderOptions {
  webhookUrl: string;
  timeoutMs?: number;
}

export class N8nAiProvider implements IRewriteAiProvider {
  constructor(private options: N8nAiProviderOptions) {}

  async rewriteSection(params: RewriteSectionParams): Promise<RewriteSectionResult> {
    const { webhookUrl, timeoutMs = 60000 } = this.options;
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'rewrite_section',
        ...params,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) throw new Error(`Rewrite API ${res.status}: ${await res.text()}`);
    const data = (await res.json()) as { text?: string; tokenUsage?: RewriteSectionResult['tokenUsage'] };
    const text = data.text ?? '';
    if (!text) throw new Error('Empty rewrite response');
    return { text, tokenUsage: data.tokenUsage };
  }
}
