import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GetCartDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'Cart unique identifier (UUID)',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  cartId: string;
}
