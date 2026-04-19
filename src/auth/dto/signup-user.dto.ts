import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SignupUserDto {
  @ApiProperty({ type: String })
  @IsString()
  login: string;

  @ApiProperty({ type: String })
  @IsString()
  password: string;
}
