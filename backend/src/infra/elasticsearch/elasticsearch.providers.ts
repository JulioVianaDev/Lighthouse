import { Provider } from '@nestjs/common';
import { Client as ElasticSearchClient } from '@elastic/elasticsearch';
import { ELASTICSEARCH_TOKEN } from './tokens/elasticsearch-token';
import { ELASTICSEARCH_REPOSITORY_TOKENS } from './tokens/repository-tokens';
import { ProductElasticSearchRepository } from '../../modules/products/repositories/product.elastic-search.repository';
import { PromotionElasticSearchRepository } from '../../modules/promotions/repositories/promotion.elastic-search.repository';
import { CartElasticSearchRepository } from '../../modules/cart/repositories/cart.elastic-search.repository';
import { LogElasticSearchRepository } from '../../modules/logs/repositories/log.elastic-search.repository';

/**
 * ElasticSearch client provider
 */
export const elasticsearchProvider: Provider = {
  provide: ELASTICSEARCH_TOKEN,
  useFactory: () => {
    const client = new ElasticSearchClient({
      node: process.env.ELASTIC_SEARCH_URL,
      maxRetries: 3,
      requestTimeout: 60000,
    });
    return client;
  },
};

/**
 * All ElasticSearch repository providers
 */
export const elasticsearchRepositoryProviders: Provider[] = [
  // Products
  ProductElasticSearchRepository,
  {
    provide: ELASTICSEARCH_REPOSITORY_TOKENS.PRODUCT_REPOSITORY,
    useExisting: ProductElasticSearchRepository,
  },

  // Promotions
  PromotionElasticSearchRepository,
  {
    provide: ELASTICSEARCH_REPOSITORY_TOKENS.PROMOTION_REPOSITORY,
    useExisting: PromotionElasticSearchRepository,
  },

  // Carts
  CartElasticSearchRepository,
  {
    provide: ELASTICSEARCH_REPOSITORY_TOKENS.CART_REPOSITORY,
    useExisting: CartElasticSearchRepository,
  },

  // Logs
  LogElasticSearchRepository,
  {
    provide: ELASTICSEARCH_REPOSITORY_TOKENS.LOG_REPOSITORY,
    useExisting: LogElasticSearchRepository,
  },
];

