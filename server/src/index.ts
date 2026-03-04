/**
 * Haravan SEO AI - Backend API
 * - AI Provider layer (OpenAI; pluggable for Anthropic/local later)
 * - Rewrite Service (section-based controlled rewrite)
 * - Content Strategy Service (suggestions only)
 * - Token usage logging for billing/quota
 */
import express from 'express';
import cors from 'cors';
import { env, isOpenAIConfigured } from './config/env.js';
import aiRoutes from './routes/ai.routes.js';

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));

app.use('/api/ai', aiRoutes);

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    openai_configured: isOpenAIConfigured(),
  });
});

app.listen(env.PORT, () => {
  console.log(`Server listening on port ${env.PORT}`);
  if (!isOpenAIConfigured()) {
    console.warn('OPENAI_API_KEY not set; AI endpoints will return 503.');
  }
});
