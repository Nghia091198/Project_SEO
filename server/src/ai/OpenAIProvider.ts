/**
 * OpenAI ChatGPT implementation of IAIProvider.
 * - Secure key from env
 * - Timeout handling
 * - Retry with exponential backoff
 * - Error classification (rate limit, timeout, invalid response, API error)
 * System never crashes on OpenAI failure; returns structured errors.
 */
import OpenAI from 'openai';
import { env, isOpenAIConfigured } from '../config/env.js';
import { AIProviderError } from '../utils/errors.js';
import { withRetry } from '../utils/retry.js';
import type { IAIProvider } from './IAIProvider.js';
import type {
  RewriteSectionParams,
  RewriteSectionResult,
  StrategySuggestionsParams,
  StrategySuggestionsResult,
  StrategicSuggestions,
  TokenUsage,
} from './types.js';

const REWRITE_SYSTEM = `You are an SEO expert. Rewrite ONLY the given section. Rules:
- Do NOT add new factual information.
- Do NOT modify numbers, dates, or data.
- Do NOT change the main argument or meaning.
- Only improve: clarity, structure, keyword placement, readability.
- Output ONLY the rewritten section text, no explanation.`;

const STRATEGY_SYSTEM = `You are an SEO content strategist. Analyze the article and SEO issues. Return a JSON object with exactly these keys (each an array of strings):
- missingSections: sections that should exist but are missing (e.g. "Hướng dẫn sử dụng", "Thông số kỹ thuật")
- suggestedHeadings: suggested H2/H3 headings to add
- topicClusters: related topic clusters for internal linking
- faqSuggestions: suggested FAQ questions based on content
- internalLinkingOpportunities: short phrases or topics to link to other pages

Return only valid JSON, no markdown.`;

export class OpenAIProvider implements IAIProvider {
  private client: OpenAI | null = null;

  constructor() {
    if (isOpenAIConfigured()) {
      this.client = new OpenAI({ apiKey: env.OPENAI_API_KEY });
    }
  }

  private async completion(
    system: string,
    user: string,
    model: string
  ): Promise<{ text: string; tokenUsage?: TokenUsage }> {
    if (!this.client) {
      throw new AIProviderError('OpenAI API key not configured', 'CONFIG_ERROR', 503, false);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), env.OPENAI_TIMEOUT_MS);

    const fn = async () => {
      try {
        const res = await this.client!.chat.completions.create(
          {
            model,
            messages: [
              { role: 'system', content: system },
              { role: 'user', content: user },
            ],
            max_tokens: 2048,
            temperature: 0.4,
          },
          { signal: controller.signal }
        );
        clearTimeout(timeoutId);
        const choice = res.choices?.[0];
        if (!choice?.message?.content) {
          throw new AIProviderError('Empty or invalid OpenAI response', 'INVALID_RESPONSE', 502, false);
        }
        const u = res.usage;
        const tokenUsage: TokenUsage | undefined = u
          ? {
              promptTokens: u.prompt_tokens ?? 0,
              completionTokens: u.completion_tokens ?? 0,
              totalTokens: u.total_tokens ?? 0,
              model,
            }
          : undefined;
        return { text: choice.message.content.trim(), tokenUsage };
      } catch (err: unknown) {
        clearTimeout(timeoutId);
        if (err instanceof Error) {
          if (err.name === 'AbortError') {
            throw new AIProviderError('OpenAI request timeout', 'TIMEOUT', 504, true);
          }
          const msg = err.message.toLowerCase();
          if (msg.includes('rate limit') || (err as { status?: number }).status === 429) {
            throw new AIProviderError('OpenAI rate limit', 'RATE_LIMIT', 429, true);
          }
          if ((err as { status?: number }).status === 401) {
            throw new AIProviderError('OpenAI API key invalid', 'AUTH_ERROR', 401, false);
          }
        }
        throw new AIProviderError(
          err instanceof Error ? err.message : String(err),
          'API_ERROR',
          502,
          true
        );
      }
    };

    return withRetry(fn, {
      maxRetries: env.OPENAI_MAX_RETRIES,
      baseDelayMs: 1000,
      maxDelayMs: 30000,
      isRetryable: (e) => e instanceof AIProviderError && (e.retryable === true),
    });
  }

  async rewriteSection(params: RewriteSectionParams): Promise<RewriteSectionResult> {
    const { sectionKind, original, instructions, targetKeyword, toneOfVoice, constraints } = params;
    const user = [
      `Section type: ${sectionKind}`,
      `Target keyword: ${targetKeyword}`,
      toneOfVoice ? `Tone: ${toneOfVoice}` : '',
      'Instructions:',
      ...instructions.map((i) => `- ${i}`),
      'Constraints:',
      ...constraints.map((c) => `- ${c}`),
      'Original content to rewrite:',
      original,
    ]
      .filter(Boolean)
      .join('\n\n');

    const { text, tokenUsage } = await this.completion(
      REWRITE_SYSTEM,
      user,
      env.OPENAI_REWRITE_MODEL
    );
    return { text, tokenUsage };
  }

  async getStrategySuggestions(params: StrategySuggestionsParams): Promise<StrategySuggestionsResult> {
    const { content, title, seoIssues, targetKeyword, contentType } = params;
    const issuesText = seoIssues
      .map((s) => `[${s.title}] Issues: ${s.issues.join('; ')}. Suggestions: ${s.suggestions.join('; ')}`)
      .join('\n');
    const user = [
      title ? `Title: ${title}` : '',
      `Target keyword: ${targetKeyword}`,
      contentType ? `Content type: ${contentType}` : '',
      'SEO issues and suggestions:',
      issuesText,
      'Content (excerpt):',
      content.slice(0, 6000),
    ]
      .filter(Boolean)
      .join('\n\n');

    const { text, tokenUsage } = await this.completion(
      STRATEGY_SYSTEM,
      user,
      env.OPENAI_STRATEGY_MODEL
    );

    let suggestions: StrategicSuggestions;
    try {
      const raw = text.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim();
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      suggestions = {
        missingSections: Array.isArray(parsed.missingSections) ? parsed.missingSections : [],
        suggestedHeadings: Array.isArray(parsed.suggestedHeadings) ? parsed.suggestedHeadings : [],
        topicClusters: Array.isArray(parsed.topicClusters) ? parsed.topicClusters : [],
        faqSuggestions: Array.isArray(parsed.faqSuggestions) ? parsed.faqSuggestions : [],
        internalLinkingOpportunities: Array.isArray(parsed.internalLinkingOpportunities)
          ? parsed.internalLinkingOpportunities
          : [],
      };
    } catch {
      suggestions = {
        missingSections: [],
        suggestedHeadings: [],
        topicClusters: [],
        faqSuggestions: [],
        internalLinkingOpportunities: [],
      };
    }

    return { suggestions, tokenUsage };
  }
}
