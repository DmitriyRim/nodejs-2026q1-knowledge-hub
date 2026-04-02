import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  HttpStatus,
  HttpException,
  Post,
  Body,
  Put,
} from '@nestjs/common';
import { User } from './interfaces/user.interfaces';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { ValidatorPipe } from 'src/validator/validator.pipe';
import { UpdatePasswordDto } from './dto/update-password.dto';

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
      throw new HttpException('Not found', HttpStatus.NOT_FOUND);
    }

    return data;
  }

  @Post()
  async create(@Body(new ValidatorPipe()) createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Put(':id')
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(new ValidatorPipe()) updatePasswordDto: UpdatePasswordDto,
  ) {
    const result = this.usersService.update(id, updatePasswordDto);

    if (result.statusCode === 404) {
      throw new HttpException('Not found', HttpStatus.NOT_FOUND);
    }

    if (result.statusCode === 403) {
      throw new HttpException('oldPassword is wrong', HttpStatus.FORBIDDEN);
    }

    return result.data;
  }
}
