import { IsEnum, IsString, IsOptional } from 'class-validator';
import { UserRole } from '../interfaces/user.interfaces';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ type: String })
  @IsString()
  login: string;

  @ApiProperty({ type: String })
  @IsString()
  password: string;

  @ApiProperty({ enum: UserRole, required: false })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
