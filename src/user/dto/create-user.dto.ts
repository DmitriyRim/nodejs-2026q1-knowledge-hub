import { IsEnum, IsString, IsOptional } from 'class-validator';
import { UserRole } from '../interfaces/user.interfaces';

export class CreateUserDto {
  @IsString()
  login: string;

  @IsString()
  password: string;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
