import { IsEmail, IsEnum, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @MinLength(1)
  fullName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsEnum(['ADMIN', 'MANAGER', 'STAFF'])
  roleName!: 'ADMIN' | 'MANAGER' | 'STAFF';
}
