/**
 * Error classification for AI provider: rate limit, timeout, invalid response, API error.
 * Enables structured error responses and retry decisions.
 */

export class AIProviderError extends Error {
  constructor(
    message: string,
    public readonly code: AIErrorCode,
    public readonly statusCode?: number,
    public readonly retryable?: boolean
  ) {
    super(message);
    this.name = 'AIProviderError';
  }
}

export type AIErrorCode =
  | 'RATE_LIMIT'
  | 'TIMEOUT'
  | 'INVALID_RESPONSE'
  | 'API_ERROR'
  | 'AUTH_ERROR'
  | 'CONFIG_ERROR';

export function isRetryable(code: AIErrorCode): boolean {
  return code === 'RATE_LIMIT' || code === 'TIMEOUT' || code === 'API_ERROR';
}

export function toStructuredErrorResponse(err: unknown): {
  error: string;
  code: AIErrorCode;
  retryable: boolean;
} {
  if (err instanceof AIProviderError) {
    return {
      error: err.message,
      code: err.code,
      retryable: err.retryable ?? isRetryable(err.code),
    };
  }
  const message = err instanceof Error ? err.message : String(err);
  let code: AIErrorCode = 'API_ERROR';
  let retryable = false;
  if (message.includes('rate limit') || message.includes('429')) {
    code = 'RATE_LIMIT';
    retryable = true;
  } else if (message.includes('timeout') || message.includes('ETIMEDOUT') || message.includes('timed out')) {
    code = 'TIMEOUT';
    retryable = true;
  } else if (message.includes('401') || message.includes('invalid api key')) {
    code = 'AUTH_ERROR';
  }
  return { error: message, code, retryable };
}
