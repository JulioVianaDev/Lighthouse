import {
  IsOptional,
  IsString,
  IsNumber,
  IsEnum,
  IsInt,
  Min,
} from 'class-validator';
import { Transform, TransformFnParams } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Exact } from '@global-types/exact';
import { GetProductsParams, OrderProduct } from '@global-types/params/product.params';

export class GetProductsDto implements Exact<GetProductsDto, GetProductsParams> {
  @ApiProperty({
    example: 'Google',
    description: 'Search term to filter products by name',
    required: false,
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({
    example: 10.0,
    description: 'Minimum price filter (in dollars)',
    required: false,
    type: Number,
  })
  @IsOptional()
  @Transform(({ value }: TransformFnParams) => {
    if (typeof value === 'string') {
      return parseFloat(value);
    }
    return value;
  })
  @IsNumber()
  minPrice?: number;

  @ApiProperty({
    example: 100.0,
    description: 'Maximum price filter (in dollars)',
    required: false,
    type: Number,
  })
  @IsOptional()
  @Transform(({ value }: TransformFnParams) => {
    if (typeof value === 'string') {
      return parseFloat(value);
    }
    return value;
  })
  @IsNumber()
  maxPrice?: number;

  @ApiProperty({
    example: '2024-01-01',
    description: 'Start date for expiration filter (ISO date string)',
    required: false,
  })
  @IsOptional()
  @IsString()
  expirationStart?: string;

  @ApiProperty({
    example: '2024-12-31',
    description: 'End date for expiration filter (ISO date string)',
    required: false,
  })
  @IsOptional()
  @IsString()
  expirationEnd?: string;

  @ApiProperty({
    example: 'price-asc',
    description: 'Sort order for products',
    enum: ['name-a-z', 'name-z-a', 'price-asc', 'price-desc', 'expiration-asc', 'expiration-desc'],
    required: false,
  })
  @IsOptional()
  @IsEnum([
    'name-a-z',
    'name-z-a',
    'price-asc',
    'price-desc',
    'expiration-asc',
    'expiration-desc',
  ])
  order?: OrderProduct;

  @ApiProperty({
    example: 1,
    description: 'Page number for pagination',
    required: false,
    default: 1,
    minimum: 1,
  })
  @IsOptional()
  @Transform(({ value }: TransformFnParams) => {
    if (typeof value === 'string') {
      return parseInt(value, 10);
    }
    return value;
  })
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiProperty({
    example: 10,
    description: 'Number of items per page',
    required: false,
    default: 10,
    minimum: 1,
  })
  @IsOptional()
  @Transform(({ value }: TransformFnParams) => {
    if (typeof value === 'string') {
      return parseInt(value, 10);
    }
    return value;
  })
  @IsInt()
  @Min(1)
  pageSize: number = 10;
}
