import { Injectable, BadRequestException } from '@nestjs/common';
import { UserRole } from 'generated/prisma/enums';
import { prisma } from 'lib/prisma';

@Injectable()
export class AuthService {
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
  login() {}
  refresh() {}
}
