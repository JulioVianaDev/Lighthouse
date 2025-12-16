import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCheckoutDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'Cart ID to checkout from. All items in the cart will be processed with promotions applied.',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  cartId: string;
}
