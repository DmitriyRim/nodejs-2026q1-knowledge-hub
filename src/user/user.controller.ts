import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  HttpStatus,
  HttpException,
  Post,
  Body,
} from '@nestjs/common';
import { User } from './interfaces/user.interfaces';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { ValidatorPipe } from 'src/validator/validator.pipe';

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

  @Post()
  async create(@Body(new ValidatorPipe()) createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }
}
