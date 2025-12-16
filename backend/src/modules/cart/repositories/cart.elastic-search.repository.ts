import { Injectable, Inject } from '@nestjs/common';
import { Client } from '@elastic/elasticsearch';
import { ELASTICSEARCH_TOKEN } from 'src/infra/elasticsearch/tokens/elasticsearch-token';
import { CartEntity } from '@global-types/entities/cart.entity';
import { CartRepositoryContract } from './cart.repository.contract';
import { randomUUID } from 'crypto';

@Injectable()
export class CartElasticSearchRepository implements CartRepositoryContract {
  private readonly index = 'carts';

  constructor(@Inject(ELASTICSEARCH_TOKEN) private readonly client: Client) {}

  async create(cart: CartEntity): Promise<CartEntity> {
    const id = cart.id || randomUUID();
    const document: CartEntity = {
      ...cart,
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

  async findById(id: string): Promise<CartEntity | null> {
    try {
      const result = await this.client.get<CartEntity>({
        index: this.index,
        id,
      });

      return result._source as CartEntity;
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

  async update(id: string, cart: Partial<CartEntity>): Promise<CartEntity> {
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error(`Cart with id ${id} not found`);
    }

    const updated: CartEntity = {
      ...existing,
      ...cart,
      id,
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
}
