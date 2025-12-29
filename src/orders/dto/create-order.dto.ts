import { IsNotEmpty, IsNumber, IsString, MaxLength, Min } from 'class-validator';

export class CreateOrderDto {
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  userId: number;

  @IsNotEmpty()
  @IsString()
  @MaxLength(200)
  product: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(0.01)
  amount: number;
}