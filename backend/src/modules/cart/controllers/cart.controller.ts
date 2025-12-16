import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { CartService } from '../services/cart.service';
import { AddItemToCartDto } from '../dtos/add-item-to-cart.dto';
import { UpdateCartItemDto } from '../dtos/update-cart-item.dto';
import { GetCartDto } from '../dtos/get-cart.dto';
import { RemoveCartItemParamsDto } from '../dtos/remove-cart-item-params.dto';
import {
  CreateCartResponse,
  GetCartResponse,
  UpdateCartResponse,
  DeleteCartResponse,
} from '@global-types/responses/cart.responses';

@ApiTags('cart')
@Controller({ path: 'cart', version: '1' })
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new cart',
    description: 'Create a new empty shopping cart. Returns a cart ID that can be used for subsequent operations.',
  })
  @ApiResponse({
    status: 201,
    description: 'Cart created successfully',
    schema: {
      example: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        items: [],
        subtotal: 0,
        discounts: 0,
        freeItems: [],
        total: 0,
        createdAt: '2024-01-15T10:30:00.000Z',
      },
    },
  })
  async createCart(): Promise<CreateCartResponse> {
    return await this.cartService.createCart();
  }

  @Get(':cartId')
  @ApiOperation({
    summary: 'Get cart by ID',
    description: 'Retrieve a cart with all its items, subtotal, discounts, free items, and total. Prices are returned in dollars.',
  })
  @ApiParam({
    name: 'cartId',
    description: 'Cart unique identifier (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Cart retrieved successfully',
    schema: {
      example: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        items: [
          {
            sku: '120P90',
            name: 'Google Home',
            price: 49.99,
            quantity: 3,
          },
        ],
        subtotal: 149.97,
        discounts: 49.99,
        freeItems: [],
        total: 99.98,
        createdAt: '2024-01-15T10:30:00.000Z',
        updatedAt: '2024-01-15T10:35:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Cart not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'Cart not found',
        error: 'Not Found',
      },
    },
  })
  async getCart(@Param() params: GetCartDto): Promise<GetCartResponse> {
    return await this.cartService.getCart(params.cartId);
  }

  @Post(':cartId/items')
  @ApiOperation({
    summary: 'Add item to cart',
    description: 'Add a product to the cart. If the product already exists, the quantity will be increased.',
  })
  @ApiParam({
    name: 'cartId',
    description: 'Cart unique identifier (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Item added to cart successfully',
    schema: {
      example: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        items: [
          {
            sku: '120P90',
            name: 'Google Home',
            price: 49.99,
            quantity: 2,
          },
        ],
        subtotal: 99.98,
        discounts: 0,
        freeItems: [],
        total: 99.98,
        createdAt: '2024-01-15T10:30:00.000Z',
        updatedAt: '2024-01-15T10:35:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Cart or product not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'Cart or product not found',
        error: 'Not Found',
      },
    },
  })
  async addItemToCart(
    @Param() params: GetCartDto,
    @Body() addItemDto: AddItemToCartDto,
  ): Promise<UpdateCartResponse> {
    return await this.cartService.addItemToCart(
      params.cartId,
      addItemDto.sku,
      addItemDto.quantity,
    );
  }

  @Put(':cartId/items')
  @ApiOperation({
    summary: 'Update cart item quantity',
    description: 'Update the quantity of an existing item in the cart.',
  })
  @ApiParam({
    name: 'cartId',
    description: 'Cart unique identifier (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Cart item updated successfully',
    schema: {
      example: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        items: [
          {
            sku: '120P90',
            name: 'Google Home',
            price: 49.99,
            quantity: 5,
          },
        ],
        subtotal: 249.95,
        discounts: 0,
        freeItems: [],
        total: 249.95,
        createdAt: '2024-01-15T10:30:00.000Z',
        updatedAt: '2024-01-15T10:40:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Cart or item not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'Cart or item not found',
        error: 'Not Found',
      },
    },
  })
  async updateCartItem(
    @Param() params: GetCartDto,
    @Body() updateItemDto: UpdateCartItemDto,
  ): Promise<UpdateCartResponse> {
    return await this.cartService.updateCartItem(
      params.cartId,
      updateItemDto.sku,
      updateItemDto.quantity,
    );
  }

  @Delete(':cartId/items/:sku')
  @ApiOperation({
    summary: 'Remove item from cart',
    description: 'Remove a specific item from the cart by SKU.',
  })
  @ApiParam({
    name: 'cartId',
    description: 'Cart unique identifier (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiParam({
    name: 'sku',
    description: 'Product SKU to remove from cart',
    example: '120P90',
  })
  @ApiResponse({
    status: 200,
    description: 'Item removed from cart successfully',
    schema: {
      example: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        items: [],
        subtotal: 0,
        discounts: 0,
        freeItems: [],
        total: 0,
        createdAt: '2024-01-15T10:30:00.000Z',
        updatedAt: '2024-01-15T10:45:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Cart or item not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'Cart or item not found',
        error: 'Not Found',
      },
    },
  })
  async removeItemFromCart(
    @Param() params: RemoveCartItemParamsDto,
  ): Promise<UpdateCartResponse> {
    return await this.cartService.removeItemFromCart(params.cartId, params.sku);
  }

  @Delete(':cartId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Delete cart',
    description: 'Delete a cart and all its items.',
  })
  @ApiParam({
    name: 'cartId',
    description: 'Cart unique identifier (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Cart deleted successfully',
    schema: {
      example: {
        success: true,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Cart not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'Cart not found',
        error: 'Not Found',
      },
    },
  })
  async deleteCart(@Param() params: GetCartDto): Promise<DeleteCartResponse> {
    await this.cartService.deleteCart(params.cartId);
    return { success: true };
  }
}
