import { IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class UpdateCustomerDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[\d\s+\-()]{8,20}$/, {
    message: 'Mobile must be 8–20 digits (formatting characters allowed)',
  })
  mobile?: string;
}
