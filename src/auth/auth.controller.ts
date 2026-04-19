import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ValidatorPipe } from 'src/validator/validator.pipe';
import { SignupUserDto } from './dto/signup-user.dto';
import { AuthService } from './auth.service';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}
  @Post('signup')
  async signup(@Body(new ValidatorPipe()) signupUserDto: SignupUserDto) {
    return await this.authService.signup(signupUserDto);
  }

  @Post('login')
  async login(@Body(new ValidatorPipe()) signupUserDto: SignupUserDto) {
    return await this.authService.login(signupUserDto);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() refreshTokenDto: RefreshTokenDto) {
    return await this.authService.refresh(refreshTokenDto);
  }
}
