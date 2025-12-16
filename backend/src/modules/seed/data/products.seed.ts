import { ProductEntity } from '@global-types/entities/product.entity';
import { dollarsToCents } from 'src/common/utils/price.util';

export const productsSeeded: ProductEntity[] = [
  {
    sku: '120P90',
    name: 'Google Home',
    price: dollarsToCents(49.99), // Convert to cents
  },
  {
    sku: '43N23P',
    name: 'Mac Pro',
    price: dollarsToCents(5399.99), // Convert to cents
  },
  {
    sku: 'A304SD',
    name: 'Alexa Speaker',
    price: dollarsToCents(109.50), // Convert to cents
  },
  {
    sku: '344222',
    name: 'Raspberry Pi',
    price: dollarsToCents(30.0), // Convert to cents
  },
];

