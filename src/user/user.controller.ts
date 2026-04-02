import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { User } from './interfaces/user.interfaces';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
  constructor(private usersService: UserService) {}

  @Get()
  async findAll(): Promise<User[]> {
    return this.usersService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    const data = this.usersService.findOne(id);

    if (!data) {
      throw new HttpException('', HttpStatus.NOT_FOUND);
    }

    return data;
  }
}
