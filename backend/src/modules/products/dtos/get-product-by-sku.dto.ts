import { IsString, IsNotEmpty, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GetProductBySkuDto {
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
