const LEGACY_TERM_TO_LESSON: Record<string, string> = {
  tokens: "tokenization-and-tokens",
  embeddings: "embeddings-vector-space",
  llm: "how-llms-generate",
  temperature: "how-llms-generate",
  "prompt-engineering": "prompt-engineering-system-prompts",
  "context-window": "context-windows-engineering",
  "context-engineering": "context-windows-engineering",
  "function-calling": "function-calling-tools",
  "structured-outputs": "structured-outputs-streaming",
  chunking: "document-ingestion-chunking",
  "vector-db": "vector-databases-hnsw",
  rag: "rag-architecture-pipeline",
  "hybrid-search": "hybrid-search-reranking",
  reranking: "hybrid-search-reranking",
  "agentic-rag": "advanced-agentic-rag",
  "workflow-vs-agent": "agent-architecture-workflows",
  "multi-agent": "multi-agent-systems",
  mcp: "mcp-model-context-protocol",
  hitl: "human-in-the-loop-orchestration",
  "fine-tuning": "fine-tuning-lora",
  evals: "ai-evals-hallucination",
  guardrails: "guardrails-ai-security",
  observability: "ai-tracing-observability"
};

const LEGACY_SD_FUND_TO_LESSON: Record<string, string> = {
  "url-to-browser-milestone": "http-dns-tcp-lifecycle",
  "tcp-vs-udp": "computer-networking",
  "realtime-transport": "realtime-protocols-sse-ws",
  "rest-graphql-grpc": "api-development",
  "auth-oauth-jwt": "auth-oauth-jwt",
  "acid-normalization": "acid-mvcc-isolation",
  "btree-hash-indexing": "indexing-query-optimization",
  "wal-locking-pooling": "acid-mvcc-isolation",
  "metrics-availability-math": "requirements-capacity-estimation"
};

const LEGACY_SD_LLD_TO_LESSON: Record<string, string> = {
  "solid-dependency-inversion": "solid-principles-ood",
  "strategy-factory": "design-patterns-python",
  "state-machine-observer": "design-patterns-python",
  "lru-cache-ttl": "concurrency-thread-safety-lld",
  "locker-allocator": "concurrency-thread-safety-lld"
};

const LEGACY_SD_HLD_TO_LESSON: Record<string, string> = {
  "scaling-load-balancing": "load-balancing",
  "caching-cdns-stampede": "caching-and-cdns",
  "data-scaling-sharding": "partitioning-sharding",
  "queues-dlq-backpressure": "message-queues-event-driven",
  "rate-limiting-gateways": "api-gateways-rate-limiting",
  "cap-pacelc-consistency": "cap-pacelc-consistency",
  "consensus-locks-snowflake": "consensus-leader-election",
  "fault-tolerance-resilience": "fault-tolerance-circuit-breakers",
  "saga-outbox-cdc-multiregion": "distributed-transactions-saga",
  "five-step-design-framework": "requirements-capacity-estimation",
  "case-notification-system": "case-notification-system",
  "case-news-feed": "case-instagram-feed",
  "case-realtime-chat": "case-whatsapp-chat",
  "case-video-streaming": "case-youtube-netflix",
  "case-ride-dispatch": "case-uber-dispatch"
};

export function getCanonicalLessonHrefFromLegacy(
  kind: "ai-term" | "sd-fund" | "sd-lld" | "sd-hld",
  legacyId: string
): string | null {
  const map =
    kind === "ai-term"
      ? LEGACY_TERM_TO_LESSON
      : kind === "sd-fund"
        ? LEGACY_SD_FUND_TO_LESSON
        : kind === "sd-lld"
          ? LEGACY_SD_LLD_TO_LESSON
          : LEGACY_SD_HLD_TO_LESSON;

  const target = map[legacyId];
  return target ? `/learn/${target}` : null;
}
