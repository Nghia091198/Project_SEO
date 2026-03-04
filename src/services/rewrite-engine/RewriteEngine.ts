/**
 * SEO Controlled Rewrite Engine - Orchestrator
 *
 * Flow:
 * 1. Detect sections (title, meta, intro, headings, body)
 * 2. Select sections to rewrite from SEO issues
 * 3. For each: AI rewrite → semantic validation → retry if needed
 * 4. Format output; log usage and history
 *
 * Dependency injection: AI provider, embedding provider, logger, config.
 */

import type { RewriteRequest, RewriteResult, SectionRewriteResult, ContentSection, IRewriteLogger, TokenUsage } from './types';
import { DEFAULT_REWRITE_ENGINE_CONFIG } from './config';
import type { RewriteEngineConfig } from './types';
import { SemanticValidator } from './validation/SemanticValidator';
import type { IEmbeddingProvider } from './embedding/IEmbeddingProvider';
import type { IRewriteAiProvider } from './ai/IAiProvider';
import { detectAllSections } from './strategy/SectionDetector';
import { selectSectionsToRewrite, attachRelatedSeoIds } from './strategy/RewriteStrategy';
import { rewriteOneSection } from './strategy/SectionRewriter';
import { formatOutput } from './formatter/OutputFormatter';

export interface RewriteEngineDeps {
  aiProvider: IRewriteAiProvider;
  embeddingProvider: IEmbeddingProvider;
  logger?: IRewriteLogger | null;
  config?: Partial<RewriteEngineConfig>;
}

export class RewriteEngine {
  private config: RewriteEngineConfig;
  private validator: SemanticValidator;

  constructor(private deps: RewriteEngineDeps) {
    this.config = { ...DEFAULT_REWRITE_ENGINE_CONFIG, ...deps.config };
    this.validator = new SemanticValidator(deps.embeddingProvider, {
      similarityThreshold: this.config.semanticSimilarityThreshold,
    });
  }

  async rewrite(request: RewriteRequest): Promise<RewriteResult> {
    const start = Date.now();
    const version = 1;
    const tokenUsage: TokenUsage = { promptTokens: 0, completionTokens: 0, totalTokens: 0 };

    try {
      const bodyHtml = request.originalContent || '';
      const allSections = detectAllSections({
        title: request.title,
        metaDescription: request.metaDescription,
        bodyHtml,
      });
      const withSeo = attachRelatedSeoIds(allSections, request.seoIssues);
      const toRewrite = selectSectionsToRewrite(
        withSeo,
        request.seoIssues,
        this.config.maxSectionsPerRun
      );
      const skipped = allSections.filter(
        (s) => !toRewrite.some((r) => r.index === s.index && r.kind === s.kind)
      );

      const sectionResults: SectionRewriteResult[] = [];
      for (const section of toRewrite) {
        const result = await rewriteOneSection(
          {
            ai: this.deps.aiProvider,
            validator: this.validator,
            maxRetries: this.config.maxRetriesPerSection,
            similarityThreshold: this.config.semanticSimilarityThreshold,
            maxSectionLength: this.config.maxSectionLengthChars,
          },
          section,
          {
            targetKeyword: request.targetKeyword,
            toneOfVoice: request.toneOfVoice,
            seoIssues: request.seoIssues,
          }
        );
        sectionResults.push(result);
        if (result.tokenUsage) {
          tokenUsage.promptTokens += result.tokenUsage.promptTokens ?? 0;
          tokenUsage.completionTokens += result.tokenUsage.completionTokens ?? 0;
          tokenUsage.totalTokens += result.tokenUsage.totalTokens ?? 0;
        }
      }

      const output = formatOutput({
        originalBodyHtml: bodyHtml,
        originalTitle: request.title,
        originalMeta: request.metaDescription,
        sectionResults,
        skippedSections: skipped,
      });

      const flagged = sectionResults.some((r) => r.flagged);
      const result: RewriteResult = {
        success: !flagged,
        output,
        sectionResults,
        skippedSections: skipped,
        tokenUsage: tokenUsage.totalTokens > 0 ? tokenUsage : undefined,
        version,
        timestamp: new Date().toISOString(),
        jobId: request.jobId,
        flagged: flagged || undefined,
      };

      const durationMs = Date.now() - start;
      await this.deps.logger?.logRewrite?.({
        userId: request.userId,
        jobId: request.jobId,
        request,
        result,
        durationMs,
      });
      if (tokenUsage.totalTokens > 0) {
        await this.deps.logger?.logTokenUsage?.(tokenUsage, {
          userId: request.userId,
          jobId: request.jobId,
        });
      }
      return result;
    } catch (err) {
      const result: RewriteResult = {
        success: false,
        output: {
          bodyHtml: request.originalContent || '',
          title: request.title,
          metaDescription: request.metaDescription,
        },
        sectionResults: [],
        skippedSections: [],
        version: 1,
        timestamp: new Date().toISOString(),
        jobId: request.jobId,
        error: err instanceof Error ? err.message : String(err),
      };
      await this.deps.logger?.logRewrite?.({
        userId: request.userId,
        jobId: request.jobId,
        request,
        result,
        durationMs: Date.now() - start,
      });
      return result;
    }
  }
}
