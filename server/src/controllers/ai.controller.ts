/**
 * AI controller: rewrite + strategy endpoints.
 * Returns structured errors; never throws to crash server.
 */
import type { Request, Response } from 'express';
import { OpenAIProvider } from '../ai/OpenAIProvider.js';
import { RewriteService } from '../services/RewriteService.js';
import { ContentStrategyService } from '../services/ContentStrategyService.js';
import { tokenUsageLogger } from '../services/TokenUsageLogger.js';
import { toStructuredErrorResponse } from '../utils/errors.js';
import { isOpenAIConfigured } from '../config/env.js';

const aiProvider = new OpenAIProvider();
const rewriteService = new RewriteService({ aiProvider, tokenLogger: tokenUsageLogger });
const contentStrategyService = new ContentStrategyService({
  aiProvider,
  tokenLogger: tokenUsageLogger,
});

/**
 * POST /api/ai/rewrite-section
 * Body: RewriteSectionParams + { userId?: string, jobId?: string }
 */
export async function rewriteSection(req: Request, res: Response): Promise<void> {
  if (!isOpenAIConfigured()) {
    res.status(503).json({
      error: 'OpenAI API key not configured',
      code: 'CONFIG_ERROR',
      retryable: false,
    });
    return;
  }
  try {
    const { userId, jobId, ...params } = req.body || {};
    const result = await rewriteService.rewriteSection(params, { userId, jobId });
    res.json({ text: result.text, tokenUsage: result.tokenUsage });
  } catch (err) {
    const structured = toStructuredErrorResponse(err);
    const status = structured.code === 'RATE_LIMIT' ? 429 : structured.code === 'AUTH_ERROR' ? 401 : 502;
    res.status(status).json(structured);
  }
}

/**
 * POST /api/ai/strategy
 * Body: StrategySuggestionsParams + { userId?: string, jobId?: string }
 * Returns: { strategic_suggestions, token_usage }
 */
export async function strategySuggestions(req: Request, res: Response): Promise<void> {
  if (!isOpenAIConfigured()) {
    res.status(503).json({
      error: 'OpenAI API key not configured',
      code: 'CONFIG_ERROR',
      retryable: false,
    });
    return;
  }
  try {
    const { userId, jobId, ...params } = req.body || {};
    const result = await contentStrategyService.getSuggestions(params, { userId, jobId });
    res.json({
      strategic_suggestions: result.suggestions,
      token_usage: result.tokenUsage,
    });
  } catch (err) {
    const structured = toStructuredErrorResponse(err);
    const status = structured.code === 'RATE_LIMIT' ? 429 : structured.code === 'AUTH_ERROR' ? 401 : 502;
    res.status(status).json(structured);
  }
}
