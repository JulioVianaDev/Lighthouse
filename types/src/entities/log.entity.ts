export enum LogAction {
  CART_CREATED = 'CART_CREATED',
  CART_UPDATED = 'CART_UPDATED',
  CHECKOUT_CREATED = 'CHECKOUT_CREATED',
  PRODUCT_VIEWED = 'PRODUCT_VIEWED',
  PRODUCT_CREATED = 'PRODUCT_CREATED',
  PRODUCT_UPDATED = 'PRODUCT_UPDATED',
  PRODUCT_DELETED = 'PRODUCT_DELETED',
}

export interface LogEntity {
  id?: string;
  action: LogAction;
  userId?: string;
  sessionId?: string;
  metadata?: Record<string, any>;
  createdAt?: Date;
}
