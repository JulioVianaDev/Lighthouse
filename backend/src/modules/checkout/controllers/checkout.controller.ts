import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { CheckoutService } from '../services/checkout.service';
import { CreateCheckoutDto } from '../dtos/create-checkout.dto';
import { CreateCheckoutResponse } from '@global-types/responses/checkout.responses';

@ApiTags('checkout')
@Controller({ path: 'checkout', version: '1' })
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create checkout from cart',
    description: 'Process a checkout from a cart by cartId. Fetches all items from the cart and applies all active promotions automatically (BUY_X_GET_Y, FREE_ITEM, DISCOUNT). Returns detailed breakdown with original prices, discounts applied, and promotions used. Prices are returned in dollars.',
  })
  @ApiResponse({
    status: 201,
    description: 'Checkout processed successfully',
    schema: {
      example: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        items: [
          {
            sku: '120P90',
            name: 'Google Home',
            price: 49.99,
            quantity: 3,
            originalPrice: 149.97,
            discountApplied: 49.99,
            promotionApplied: 'Buy 3 Google Homes for the price of 2',
          },
        ],
        freeItems: [],
        subtotal: 149.97,
        discounts: 49.99,
        total: 99.98,
        promotionsApplied: [
          {
            id: '550e8400-e29b-41d4-a716-446655440001',
            type: 'BUY_X_GET_Y',
            name: 'Buy 3 Google Homes for the price of 2',
            description: 'Buy 3 Google Homes and pay for only 2',
            buyQuantity: 3,
            getQuantity: 2,
            targetSku: '120P90',
            active: true,
          },
        ],
        createdAt: '2024-01-15T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
    schema: {
      example: {
        statusCode: 400,
        message: ['cartId should not be empty'],
        error: 'Bad Request',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Cart not found or cart is empty',
    schema: {
      example: {
        statusCode: 404,
        message: 'Cart with id 550e8400-e29b-41d4-a716-446655440000 not found',
        error: 'Not Found',
      },
    },
  })
  async createCheckout(
    @Body() createDto: CreateCheckoutDto,
  ): Promise<CreateCheckoutResponse> {
    return await this.checkoutService.createCheckout(createDto.cartId);
  }
}
