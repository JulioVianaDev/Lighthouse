import { CartEntity } from '../entities/cart.entity';

export type CreateCartResponse = CartEntity;
export type GetCartResponse = CartEntity | null;
export type UpdateCartResponse = CartEntity;
export type DeleteCartResponse = { success: boolean };
