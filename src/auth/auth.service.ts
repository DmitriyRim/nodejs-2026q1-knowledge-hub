import {
  Injectable,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { UserRole } from 'generated/prisma/enums';
import { prisma } from 'lib/prisma';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}
  async signup({ login, password }) {
    try {
      const results = await prisma.user.create({
        data: {
          login,
          password: password,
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
      throw new BadRequestException();
    }
  }
  async login({ login, password }) {
    const user = await prisma.user.findUnique({ where: { login } });

    if (!user || user.password !== password) {
      throw new ForbiddenException('Invalid username or password');
    }

    const payload = { userId: user.id, login, role: user.role };
    return {
      accessToken: await this.jwtService.signAsync(payload, {
        secret: process.env.JWT_SECRET_KEY,
        expiresIn: '15m',
      }),
      refreshToken: await this.jwtService.signAsync(payload, {
        secret: process.env.JWT_SECRET_REFRESH_KEY,
        expiresIn: '7d',
      }),
    };
  }
  refresh() {}
}
