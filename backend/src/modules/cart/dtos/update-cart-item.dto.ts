import { IsString, IsNotEmpty, IsInt, Min, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateCartItemDto {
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
    example: 3,
    description: 'New quantity for the cart item',
    required: true,
    minimum: 1,
  })
  @IsNotEmpty()
  @IsInt()
  @Min(1, { message: 'Quantity must be at least 1' })
  quantity: number;
}
