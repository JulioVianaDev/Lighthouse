import { IsString, IsNotEmpty, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RemoveCartItemParamsDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'Cart unique identifier (UUID)',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  cartId: string;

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
}
