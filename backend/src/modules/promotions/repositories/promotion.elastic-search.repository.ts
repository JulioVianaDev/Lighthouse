import { Injectable, Inject } from '@nestjs/common';
import { Client } from '@elastic/elasticsearch';
import { ELASTICSEARCH_TOKEN } from 'src/infra/elasticsearch/tokens/elasticsearch-token';
import { PromotionEntity } from '@global-types/entities/promotion.entity';
import { PromotionRepositoryContract } from './promotion.repository.contract';
import { randomUUID } from 'crypto';

@Injectable()
export class PromotionElasticSearchRepository
  implements PromotionRepositoryContract
{
  private readonly index = 'promotions';

  constructor(@Inject(ELASTICSEARCH_TOKEN) private readonly client: Client) {}

  async create(promotion: PromotionEntity): Promise<PromotionEntity> {
    const id = promotion.id || randomUUID();
    const document = {
      ...promotion,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await this.client.index({
      index: this.index,
      id,
      document,
      refresh: true,
    });

    return document;
  }

  async findById(id: string): Promise<PromotionEntity | null> {
    try {
      const result = await this.client.get({
        index: this.index,
        id,
      });

      return result._source as PromotionEntity;
    } catch (error: any) {
      if (error.statusCode === 404) {
        return null;
      }
      throw error;
    }
  }

  async findByTargetSku(sku: string): Promise<PromotionEntity[]> {
    const result = await this.client.search({
      index: this.index,
      query: {
        bool: {
          must: [
            { term: { 'targetSku.keyword': sku } },
            { term: { active: true } },
          ],
        },
      },
    });

    return result.hits.hits.map(
      (hit: any) => hit._source as PromotionEntity,
    );
  }

  async findAll(
    page: number = 1,
    pageSize: number = 10,
  ): Promise<{
    data: PromotionEntity[];
    metadata: {
      page: number;
      hasNextPage: boolean;
      total: number;
      hasPreviousPage: boolean;
    };
  }> {
    const countResult = await this.client.count({
      index: this.index,
    });

    const total = countResult.count;
    const lastPage = Math.ceil(total / pageSize);
    const hasNextPage = page * pageSize < total;
    const hasPreviousPage = page > 1;

    const result = await this.client.search({
      index: this.index,
      from: (page - 1) * pageSize,
      size: pageSize,
      sort: [{ createdAt: { order: 'desc' } }],
    });

    return {
      data: result.hits.hits.map((hit: any) => hit._source as PromotionEntity),
      metadata: {
        page,
        hasNextPage,
        total,
        hasPreviousPage,
      },
    };
  }

  async update(
    id: string,
    promotion: Partial<PromotionEntity>,
  ): Promise<PromotionEntity> {
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error(`Promotion with id ${id} not found`);
    }

    const updated = {
      ...existing,
      ...promotion,
      updatedAt: new Date(),
    };

    await this.client.index({
      index: this.index,
      id,
      document: updated,
      refresh: true,
    });

    return updated;
  }

  async delete(id: string): Promise<void> {
    await this.client.delete({
      index: this.index,
      id,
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
