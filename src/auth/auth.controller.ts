import { Body, Controller, Post } from '@nestjs/common';
import { ValidatorPipe } from 'src/validator/validator.pipe';
import { SignupUserDto } from './dtd/signup-user.dto';
import { AuthService } from './auth.service';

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

  @Post('refresh ')
  async refresh() {
    return 'login';
  }
}
