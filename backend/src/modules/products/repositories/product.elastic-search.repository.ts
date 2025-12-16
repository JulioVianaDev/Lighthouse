import { Injectable, Inject } from '@nestjs/common';
import { Client } from '@elastic/elasticsearch';
import { ELASTICSEARCH_TOKEN } from 'src/infra/elasticsearch/tokens/elasticsearch-token';
import { ProductEntity } from '@global-types/entities/product.entity';
import { GetProductsDto } from '../dtos/products.dto';
import { ProductsRepositoryContract } from './product.repository.contract';
import {
  ElasticsearchQuery,
  ElasticsearchMustQuery,
  ElasticsearchWildcardQuery,
  ElasticsearchSort,
  ElasticsearchSortItem,
} from '../types/elasticsearch-query.types';

@Injectable()
export class ProductElasticSearchRepository
  implements ProductsRepositoryContract
{
  private readonly index = 'products';

  constructor(@Inject(ELASTICSEARCH_TOKEN) private readonly client: Client) {}

  async insertProduct(product: ProductEntity): Promise<ProductEntity> {
    await this.client.index({
      index: this.index,
      id: product.sku,
      document: product,
      refresh: true,
    });

    return product;
  }

  async insertProducts(products: ProductEntity[]): Promise<void> {
    const operations = products.flatMap((product) => [
      { index: { _index: this.index, _id: product.sku } },
      product,
    ]);

    await this.client.bulk({
      operations,
      refresh: true,
    });
  }

  async getProductBySku(sku: string): Promise<ProductEntity | null> {
    try {
      const result = await this.client.get<ProductEntity>({
        index: this.index,
        id: sku,
      });

      return result._source as ProductEntity;
    } catch (error: unknown) {
      if (
        error &&
        typeof error === 'object' &&
        'statusCode' in error &&
        (error as { statusCode: number }).statusCode === 404
      ) {
        return null;
      }
      throw error;
    }
  }

  async getProducts(params: GetProductsDto): Promise<{
    data: ProductEntity[];
    metadata: {
      page: number;
      hasNextPage: boolean;
      total: number;
      hasPreviousPage: boolean;
    };
  }> {
    const must: ElasticsearchMustQuery[] = [];
    const should: ElasticsearchWildcardQuery[] = [];

    if (params.search) {
      const searchWildcard: ElasticsearchWildcardQuery = {
        wildcard: { 'name.keyword': `*${params.search}*` },
      };
      should.push(searchWildcard);
      
      const skuWildcard: ElasticsearchWildcardQuery = {
        wildcard: { 'sku.keyword': `*${params.search}*` },
      };
      should.push(skuWildcard);
    }

    if (params.minPrice !== undefined) {
      const minPriceRange: ElasticsearchMustQuery = {
        range: {
          price: {
            gte: params.minPrice * 100, // Convert to cents
          },
        },
      };
      must.push(minPriceRange);
    }

    if (params.maxPrice !== undefined) {
      const maxPriceRange: ElasticsearchMustQuery = {
        range: {
          price: {
            lte: params.maxPrice * 100, // Convert to cents
          },
        },
      };
      must.push(maxPriceRange);
    }

    const query: ElasticsearchQuery = {
      bool: {},
    };

    if (must.length > 0) {
      query.bool.must = must;
    }

    if (should.length > 0) {
      query.bool.should = should;
      query.bool.minimum_should_match = 1;
    }

    // Sorting
    let sort: ElasticsearchSort = [];
    if (params.order) {
      switch (params.order) {
        case 'name-a-z': {
          const sortItem: ElasticsearchSortItem = {
            'name.keyword': { order: 'asc' },
          };
          sort = [sortItem];
          break;
        }
        case 'name-z-a': {
          const sortItem: ElasticsearchSortItem = {
            'name.keyword': { order: 'desc' },
          };
          sort = [sortItem];
          break;
        }
        case 'price-asc': {
          const sortItem: ElasticsearchSortItem = {
            price: { order: 'asc' },
          };
          sort = [sortItem];
          break;
        }
        case 'price-desc': {
          const sortItem: ElasticsearchSortItem = {
            price: { order: 'desc' },
          };
          sort = [sortItem];
          break;
        }
      }
    }

    const hasQuery = Object.keys(query.bool).length > 0;
    const queryForCount = hasQuery ? query : undefined;

    const countResult = await this.client.count({
      index: this.index,
      query: queryForCount,
    });

    const total = countResult.count;
    const page = params.page || 1;
    const pageSize = params.pageSize || 10;
    const hasNextPage = page * pageSize < total;
    const hasPreviousPage = page > 1;

    const searchResult = await this.client.search<ProductEntity>({
      index: this.index,
      query: queryForCount,
      from: (page - 1) * pageSize,
      size: pageSize,
      sort: sort.length > 0 ? sort : undefined,
    });

    return {
      data: searchResult.hits.hits.map((hit) => hit._source as ProductEntity),
      metadata: {
        hasNextPage,
        hasPreviousPage,
        total,
        page,
      },
    };
  }

  async updateProduct(
    sku: string,
    product: Partial<ProductEntity>,
  ): Promise<ProductEntity> {
    const existing = await this.getProductBySku(sku);
    if (!existing) {
      throw new Error(`Product with SKU ${sku} not found`);
    }

    const updated = {
      ...existing,
      ...product,
    };

    await this.client.index({
      index: this.index,
      id: sku,
      document: updated,
      refresh: true,
    });

    return updated;
  }

  async deleteProduct(sku: string): Promise<void> {
    await this.client.delete({
      index: this.index,
      id: sku,
      refresh: true,
    });
  }

  async deleteAll(): Promise<void> {
    await this.client.deleteByQuery({
      index: this.index,
      query: {
        match_all: {},
      },
      refresh: true,
    });
  }
}
