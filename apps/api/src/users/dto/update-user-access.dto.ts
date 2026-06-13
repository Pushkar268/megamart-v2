import { IsEnum, IsOptional } from 'class-validator';

export enum AccessLevelDto {
  NONE = 'NONE',
  READ = 'READ',
  FULL = 'FULL',
}

export class UpdateUserAccessDto {
  @IsOptional()
  @IsEnum(AccessLevelDto)
  products?: AccessLevelDto;

  @IsOptional()
  @IsEnum(AccessLevelDto)
  inventory?: AccessLevelDto;

  @IsOptional()
  @IsEnum(AccessLevelDto)
  sales?: AccessLevelDto;

  @IsOptional()
  @IsEnum(AccessLevelDto)
  users?: AccessLevelDto;

  @IsOptional()
  @IsEnum(AccessLevelDto)
  reports?: AccessLevelDto;

  @IsOptional()
  @IsEnum(AccessLevelDto)
  purchaseOrders?: AccessLevelDto;
}
