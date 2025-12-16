import { PromotionEntity, PromotionType } from '@global-types/entities/promotion.entity';

export const promotionsSeeded: PromotionEntity[] = [
  {
    type: PromotionType.BUY_X_GET_Y,
    name: 'Buy 3 Google Homes for the price of 2',
    description: 'Buy 3 Google Homes and pay for only 2',
    buyQuantity: 3,
    getQuantity: 2,
    targetSku: '120P90', // Google Home
    active: true,
  },
  {
    type: PromotionType.FREE_ITEM,
    name: 'Free Raspberry Pi with MacBook Pro',
    description: 'Each sale of a MacBook Pro comes with a free Raspberry Pi',
    triggerSku: '43N23P', // Mac Pro
    freeSku: '344222', // Raspberry Pi
    targetSku: '43N23P',
    active: true,
  },
  {
    type: PromotionType.DISCOUNT,
    name: '10% discount on Alexa Speakers',
    description: 'Buying more than 3 Alexa Speakers will have a 10% discount on all Alexa speakers',
    minQuantity: 3,
    discountPercentage: 10,
    targetSku: 'A304SD', // Alexa Speaker
    active: true,
  },
];
