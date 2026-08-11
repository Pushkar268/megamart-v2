import { IsArray, IsEmail, IsEnum, IsOptional, IsString, IsUUID, Matches, MinLength } from 'class-validator';

export const TENANT_ROLE_NAMES = [
  'TENANT_ADMIN',
  'TENANT_MANAGER',
  'STORE_MANAGER',
  'CASHIER',
  'INVENTORY_USER',
  'REPORTING_USER',
] as const;
export type TenantRoleName = (typeof TENANT_ROLE_NAMES)[number];

export class CreateUserDto {
  @IsString()
  @MinLength(1)
  fullName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[A-Za-z])(?=.*\d).+$/, {
    message: 'Password must include at least one letter and one number',
  })
  password!: string;

  @IsEnum(TENANT_ROLE_NAMES)
  roleName!: TenantRoleName;

  // Required for STORE-scope roles (STORE_MANAGER, CASHIER, INVENTORY_USER,
  // REPORTING_USER) — ignored for TENANT-scope roles, which operate across
  // every store in the tenant implicitly.
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  storeIds?: string[];
}
