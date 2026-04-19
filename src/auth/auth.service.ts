import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { UserRole } from 'generated/prisma/enums';
import { prisma } from 'lib/prisma';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  async signup({ login, password }) {
    try {
      const results = await prisma.user.create({
        data: {
          login,
          password: await this.hashPassword(password),
          role: UserRole.VIEWER,
        },
      });

      delete results.password;
      return {
        ...results,
        role: results.role.toLowerCase(),
        createdAt: new Date(results.createdAt).getTime(),
        updatedAt: new Date(results.updatedAt).getTime(),
      };
    } catch (error) {
      console.log(error);
      throw new BadRequestException();
    }
  }
  async login({ login, password }) {
    const user = await prisma.user.findUnique({ where: { login } });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new ForbiddenException('Invalid username or password');
    }

    const payload = { userId: user.id, login, role: user.role };
    return this.getNewTokens(payload);
  }
  async refresh({ refreshToken }) {
    if (!refreshToken) {
      throw new UnauthorizedException();
    }

    try {
      await this.jwtService.verifyAsync(refreshToken, {
        secret: process.env.JWT_SECRET_REFRESH_KEY,
      });
    } catch (error) {
      throw new ForbiddenException('The renewal token is invalid or expired');
    }

    const { userId, login, role } = this.jwtService.decode(refreshToken);
    return this.getNewTokens({ userId, login, role });
  }

  async getNewTokens(payload) {
    return {
      accessToken: await this.jwtService.signAsync(payload, {
        secret: process.env.JWT_SECRET_KEY,
        expiresIn: process.env.TOKEN_EXPIRE_TIME,
      }),
      refreshToken: await this.jwtService.signAsync(payload, {
        secret: process.env.JWT_SECRET_REFRESH_KEY,
        expiresIn: process.env.TOKEN_REFRESH_EXPIRE_TIME,
      }),
    };
  }

  async hashPassword(password: string) {
    try {
      const salt = await bcrypt.genSalt(10);

      return await bcrypt.hash(password, salt);
    } catch (error) {
      throw new Error('Bcrypt error');
    }
  }
}
