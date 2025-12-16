import { IsString, IsNotEmpty, Matches } from 'class-validator';

export class RemoveCartItemDto {
  @IsNotEmpty()
  @IsString()
  @Matches(/^[A-Z0-9]+$/, {
    message: 'SKU must contain only uppercase letters and numbers',
  })
  sku: string;
}
