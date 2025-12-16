import { Injectable, Inject } from '@nestjs/common';
import { Client } from '@elastic/elasticsearch';
import { ELASTICSEARCH_TOKEN } from 'src/infra/elasticsearch/tokens/elasticsearch-token';
import { LogEntity, LogAction } from '@global-types/entities/log.entity';
import { LogRepositoryContract } from './log.repository.contract';
import { randomUUID } from 'crypto';

@Injectable()
export class LogElasticSearchRepository implements LogRepositoryContract {
  private readonly index = 'logs';

  constructor(@Inject(ELASTICSEARCH_TOKEN) private readonly client: Client) {}

  async create(log: LogEntity): Promise<LogEntity> {
    const id = log.id || randomUUID();
    const document = {
      ...log,
      id,
      createdAt: new Date(),
    };

    await this.client.index({
      index: this.index,
      id,
      document,
      refresh: true,
    });

    return document;
  }

  async findAll(
    page: number = 1,
    pageSize: number = 10,
    action?: string,
  ): Promise<{
    data: LogEntity[];
    metadata: {
      page: number;
      hasNextPage: boolean;
      total: number;
      hasPreviousPage: boolean;
    };
  }> {
    const query: any = {
      bool: {},
    };

    if (action) {
      query.bool.must = [{ term: { 'action.keyword': action } }];
    }

    const countResult = await this.client.count({
      index: this.index,
      query: Object.keys(query.bool).length > 0 ? query : undefined,
    });

    const total = countResult.count;
    const lastPage = Math.ceil(total / pageSize);
    const hasNextPage = page * pageSize < total;
    const hasPreviousPage = page > 1;

    const result = await this.client.search({
      index: this.index,
      query: Object.keys(query.bool).length > 0 ? query : undefined,
      from: (page - 1) * pageSize,
      size: pageSize,
      sort: [{ createdAt: { order: 'desc' } }],
    });

    return {
      data: result.hits.hits.map((hit: any) => hit._source as LogEntity),
      metadata: {
        page,
        hasNextPage,
        total,
        hasPreviousPage,
      },
    };
  }
}
