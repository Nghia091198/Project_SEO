/**
 * Retry with exponential backoff. Used by OpenAI provider for rate limit / timeout.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries: number;
    baseDelayMs: number;
    maxDelayMs: number;
    isRetryable?: (err: unknown) => boolean;
  }
): Promise<T> {
  const { maxRetries, baseDelayMs, maxDelayMs, isRetryable = () => true } = options;
  let lastErr: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt === maxRetries || !isRetryable(err)) throw err;
      const delay = Math.min(maxDelayMs, baseDelayMs * Math.pow(2, attempt));
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr;
}
