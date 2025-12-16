import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdatePromotionDto {
  @ApiProperty({
    example: 'Buy 3 Google Homes for the price of 2',
    description: 'Promotion name',
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    example: 'Buy 3 Google Homes and pay for only 2',
    description: 'Promotion description',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: 3,
    description: 'Quantity to buy',
    required: false,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  buyQuantity?: number;

  @ApiProperty({
    example: 2,
    description: 'Quantity to get/pay for',
    required: false,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  getQuantity?: number;

  @ApiProperty({
    example: '43N23P',
    description: 'SKU that triggers the free item',
    required: false,
  })
  @IsOptional()
  @IsString()
  triggerSku?: string;

  @ApiProperty({
    example: '234234',
    description: 'SKU of the free item',
    required: false,
  })
  @IsOptional()
  @IsString()
  freeSku?: string;

  @ApiProperty({
    example: 3,
    description: 'Minimum quantity to trigger discount',
    required: false,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  minQuantity?: number;

  @ApiProperty({
    example: 10,
    description: 'Discount percentage (0-100)',
    required: false,
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  discountPercentage?: number;

  @ApiProperty({
    example: '120P90',
    description: 'Target product SKU for the promotion',
    required: false,
  })
  @IsOptional()
  @IsString()
  targetSku?: string;

  @ApiProperty({
    example: true,
    description: 'Whether the promotion is active',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
