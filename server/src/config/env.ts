/**
 * Secure config from environment. Never commit .env; key only on server.
 */
import dotenv from 'dotenv';

dotenv.config();

function optionalEnv(name: string, defaultVal: string): string {
  const v = process.env[name];
  return (v && v.trim()) || defaultVal;
}

export const env = {
  NODE_ENV: optionalEnv('NODE_ENV', 'development'),
  PORT: parseInt(optionalEnv('PORT', '4000'), 10),

  /** OpenAI API key - must be set for AI features */
  OPENAI_API_KEY: process.env.OPENAI_API_KEY?.trim() || '',

  /** Model for rewrite; fallback for strategy */
  OPENAI_REWRITE_MODEL: optionalEnv('OPENAI_REWRITE_MODEL', 'gpt-4o-mini'),
  OPENAI_STRATEGY_MODEL: optionalEnv('OPENAI_STRATEGY_MODEL', 'gpt-4o-mini'),

  /** Timeout ms for OpenAI completion */
  OPENAI_TIMEOUT_MS: parseInt(optionalEnv('OPENAI_TIMEOUT_MS', '60000'), 10),

  /** Max retries with backoff */
  OPENAI_MAX_RETRIES: parseInt(optionalEnv('OPENAI_MAX_RETRIES', '3'), 10),
} as const;

export function isOpenAIConfigured(): boolean {
  return Boolean(env.OPENAI_API_KEY);
}
