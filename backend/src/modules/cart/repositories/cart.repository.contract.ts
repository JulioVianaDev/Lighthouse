import { CartEntity } from '@global-types/entities/cart.entity';

export interface CartRepositoryContract {
  create(cart: CartEntity): Promise<CartEntity>;
  findById(id: string): Promise<CartEntity | null>;
  update(id: string, cart: Partial<CartEntity>): Promise<CartEntity>;
  delete(id: string): Promise<void>;
}
