import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { PromotionsService } from '../services/promotions.service';
import { CreatePromotionDto } from '../dtos/create-promotion.dto';
import { UpdatePromotionDto } from '../dtos/update-promotion.dto';
import { GetPromotionsDto } from '../dtos/get-promotions.dto';
import { GetPromotionByIdDto } from '../dtos/get-promotion-by-id.dto';
import {
  CreatePromotionResponse,
  GetPromotionResponse,
  GetPromotionsResponse,
  UpdatePromotionResponse,
  DeletePromotionResponse,
} from '@global-types/responses/promotion.responses';

@ApiTags('promotions')
@Controller({ path: 'promotions', version: '1' })
export class PromotionsController {
  constructor(private readonly promotionsService: PromotionsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new promotion',
    description: 'Create a new promotion. Supports three types: BUY_X_GET_Y (e.g., buy 3 get 2), FREE_ITEM (e.g., buy MacBook get free Raspberry Pi), and DISCOUNT (e.g., 10% off when buying more than 3)',
  })
  @ApiBody({
    type: CreatePromotionDto,
    description: 'Promotion data. Different fields are required based on the promotion type.',
    examples: {
      buyXGetY: {
        summary: 'BUY_X_GET_Y Example',
        description: 'Example for Buy X Get Y promotion (buy 3, pay for 2)',
        value: {
          type: 'BUY_X_GET_Y',
          name: 'Buy 3 Google Homes for the price of 2',
          description: 'Buy 3 Google Homes and pay for only 2',
          buyQuantity: 3,
          getQuantity: 2,
          targetSku: '120P90',
          active: true,
        },
      },
      freeItem: {
        summary: 'FREE_ITEM Example',
        description: 'Example for Free Item promotion (buy MacBook, get free Raspberry Pi)',
        value: {
          type: 'FREE_ITEM',
          name: 'Free Raspberry Pi with MacBook Pro',
          description: 'Each sale of a MacBook Pro comes with a free Raspberry Pi',
          triggerSku: '43N23P',
          freeSku: '344222',
          targetSku: '43N23P',
          active: true,
        },
      },
      discount: {
        summary: 'DISCOUNT Example',
        description: 'Example for Percentage Discount promotion (10% off when buying more than 3)',
        value: {
          type: 'DISCOUNT',
          name: '10% discount on Alexa Speakers',
          description: 'Buying more than 3 Alexa Speakers will have a 10% discount on all Alexa speakers',
          minQuantity: 3,
          discountPercentage: 10,
          targetSku: 'A304SD',
          active: true,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Promotion created successfully',
    schema: {
      example: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        type: 'BUY_X_GET_Y',
        name: 'Buy 3 Google Homes for the price of 2',
        description: 'Buy 3 Google Homes and pay for only 2',
        buyQuantity: 3,
        getQuantity: 2,
        targetSku: '120P90',
        active: true,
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
        message: ['type must be a valid enum value', 'targetSku should not be empty'],
        error: 'Bad Request',
      },
    },
  })
  async createPromotion(
    @Body() createDto: CreatePromotionDto,
  ): Promise<CreatePromotionResponse> {
    return await this.promotionsService.createPromotion(createDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all promotions',
    description: 'Retrieve a paginated list of all promotions',
  })
  @ApiResponse({
    status: 200,
    description: 'List of promotions retrieved successfully',
    schema: {
      example: {
        data: [
          {
            id: '550e8400-e29b-41d4-a716-446655440000',
            type: 'BUY_X_GET_Y',
            name: 'Buy 3 Google Homes for the price of 2',
            description: 'Buy 3 Google Homes and pay for only 2',
            buyQuantity: 3,
            getQuantity: 2,
            targetSku: '120P90',
            active: true,
            createdAt: '2024-01-15T10:30:00.000Z',
          },
          {
            id: '550e8400-e29b-41d4-a716-446655440001',
            type: 'FREE_ITEM',
            name: 'Free Raspberry Pi with MacBook Pro',
            description: 'Each sale of a MacBook Pro comes with a free Raspberry Pi',
            triggerSku: '43N23P',
            freeSku: '344222',
            targetSku: '43N23P',
            active: true,
            createdAt: '2024-01-15T10:35:00.000Z',
          },
        ],
        metadata: {
          page: 1,
          hasNextPage: false,
          total: 2,
          hasPreviousPage: false,
        },
      },
    },
  })
  async getPromotions(
    @Query() queryDto: GetPromotionsDto,
  ): Promise<GetPromotionsResponse> {
    return await this.promotionsService.getAllPromotions(
      queryDto.page ?? 1,
      queryDto.pageSize ?? 10,
    );
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get promotion by ID',
    description: 'Retrieve a single promotion by its unique identifier',
  })
  @ApiParam({
    name: 'id',
    description: 'Promotion unique identifier (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Promotion retrieved successfully',
    schema: {
      example: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        type: 'BUY_X_GET_Y',
        name: 'Buy 3 Google Homes for the price of 2',
        description: 'Buy 3 Google Homes and pay for only 2',
        buyQuantity: 3,
        getQuantity: 2,
        targetSku: '120P90',
        active: true,
        createdAt: '2024-01-15T10:30:00.000Z',
        updatedAt: '2024-01-15T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Promotion not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'Promotion not found',
        error: 'Not Found',
      },
    },
  })
  async getPromotionById(@Param() params: GetPromotionByIdDto): Promise<GetPromotionResponse> {
    return await this.promotionsService.getPromotionById(params.id);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update a promotion',
    description: 'Update an existing promotion by ID. Only provided fields will be updated.',
  })
  @ApiParam({
    name: 'id',
    description: 'Promotion unique identifier (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Promotion updated successfully',
    schema: {
      example: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        type: 'BUY_X_GET_Y',
        name: 'Buy 3 Google Homes for the price of 2 (Updated)',
        description: 'Buy 3 Google Homes and pay for only 2',
        buyQuantity: 3,
        getQuantity: 2,
        targetSku: '120P90',
        active: true,
        createdAt: '2024-01-15T10:30:00.000Z',
        updatedAt: '2024-01-16T14:20:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Promotion not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'Promotion not found',
        error: 'Not Found',
      },
    },
  })
  async updatePromotion(
    @Param() params: GetPromotionByIdDto,
    @Body() updateDto: UpdatePromotionDto,
  ): Promise<UpdatePromotionResponse> {
    return await this.promotionsService.updatePromotion(params.id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Delete a promotion',
    description: 'Delete a promotion by its unique identifier',
  })
  @ApiParam({
    name: 'id',
    description: 'Promotion unique identifier (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiResponse({
    status: 200,
    description: 'Promotion deleted successfully',
    schema: {
      example: {
        success: true,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Promotion not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'Promotion not found',
        error: 'Not Found',
      },
    },
  })
  async deletePromotion(@Param() params: GetPromotionByIdDto): Promise<DeletePromotionResponse> {
    await this.promotionsService.deletePromotion(params.id);
    return { success: true };
  }
}
