import {
  IsString,
  IsNumber,
  IsNotEmpty,
  Min,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({
    example: '120P90',
    description: 'Product SKU (Stock Keeping Unit) - must contain only uppercase letters and numbers',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  @Matches(/^[A-Z0-9]+$/, {
    message: 'SKU must contain only uppercase letters and numbers',
  })
  sku: string;

  @ApiProperty({
    example: 'Google Home',
    description: 'Product name',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    example: 49.99,
    description: 'Product price in dollars (will be converted to cents for storage)',
    minimum: 0.01,
    required: true,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(0.01, { message: 'Price must be greater than 0' })
  price: number; // in dollars, will be converted to cents
}
