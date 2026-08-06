import { IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';

export class CreateCustomerDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  name!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[\d\s+\-()]{8,20}$/, {
    message: 'Mobile must be 8–20 digits (formatting characters allowed)',
  })
  mobile!: string;
}
