/**
 * ElasticSearch Repository Injection Tokens
 * Use these symbols for type-safe dependency injection
 */
export const ELASTICSEARCH_REPOSITORY_TOKENS = {
  // Products
  PRODUCT_REPOSITORY: Symbol('PRODUCT_REPOSITORY'),

  // Promotions
  PROMOTION_REPOSITORY: Symbol('PROMOTION_REPOSITORY'),

  // Carts
  CART_REPOSITORY: Symbol('CART_REPOSITORY'),

  // Logs
  LOG_REPOSITORY: Symbol('LOG_REPOSITORY'),

} as const;

export type ElasticSearchRepositoryTokens =
  (typeof ELASTICSEARCH_REPOSITORY_TOKENS)[keyof typeof ELASTICSEARCH_REPOSITORY_TOKENS];

