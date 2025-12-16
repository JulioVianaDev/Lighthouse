import {
  IsEnum,
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsBoolean,
  Min,
  Max,
  ValidateIf,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PromotionType } from '@global-types/entities/promotion.entity';

export class CreatePromotionDto {
  @ApiProperty({
    example: PromotionType.BUY_X_GET_Y,
    description: 'Type of promotion',
    enum: PromotionType,
    required: true,
  })
  @IsNotEmpty()
  @IsEnum(PromotionType)
  type: PromotionType;

  @ApiProperty({
    example: 'Buy 3 Google Homes for the price of 2',
    description: 'Promotion name',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    example: 'Buy 3 Google Homes and pay for only 2',
    description: 'Promotion description',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({
    example: 3,
    description: 'Quantity to buy (required for BUY_X_GET_Y type)',
    required: false,
    minimum: 1,
  })
  @ValidateIf((o) => o.type === PromotionType.BUY_X_GET_Y)
  @IsOptional()
  @IsNumber()
  @Min(1)
  buyQuantity?: number;

  @ApiProperty({
    example: 2,
    description: 'Quantity to get/pay for (required for BUY_X_GET_Y type)',
    required: false,
    minimum: 1,
  })
  @ValidateIf((o) => o.type === PromotionType.BUY_X_GET_Y)
  @IsOptional()
  @IsNumber()
  @Min(1)
  getQuantity?: number;

  @ApiProperty({
    example: '43N23P',
    description: 'SKU that triggers the free item (required for FREE_ITEM type)',
    required: false,
  })
  @ValidateIf((o) => o.type === PromotionType.FREE_ITEM)
  @IsOptional()
  @IsString()
  triggerSku?: string;

  @ApiProperty({
    example: '234234',
    description: 'SKU of the free item (required for FREE_ITEM type)',
    required: false,
  })
  @ValidateIf((o) => o.type === PromotionType.FREE_ITEM)
  @IsOptional()
  @IsString()
  freeSku?: string;

  @ApiProperty({
    example: 3,
    description: 'Minimum quantity to trigger discount (required for DISCOUNT type)',
    required: false,
    minimum: 1,
  })
  @ValidateIf((o) => o.type === PromotionType.DISCOUNT)
  @IsOptional()
  @IsNumber()
  @Min(1)
  minQuantity?: number;

  @ApiProperty({
    example: 10,
    description: 'Discount percentage (required for DISCOUNT type, 0-100)',
    required: false,
    minimum: 0,
    maximum: 100,
  })
  @ValidateIf((o) => o.type === PromotionType.DISCOUNT)
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  discountPercentage?: number;

  @ApiProperty({
    example: '120P90',
    description: 'Target product SKU for the promotion',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  targetSku: string;

  @ApiProperty({
    example: true,
    description: 'Whether the promotion is active',
    required: false,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
