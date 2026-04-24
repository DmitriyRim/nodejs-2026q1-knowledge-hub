import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Body,
  Put,
  Delete,
  HttpStatus,
  HttpCode,
  Query,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { ValidatorPipe } from '../validator/validator.pipe';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { ApiQuery } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/interfaces/role.enum';
import { Payload } from '../auth/interfaces/payload.interface';

@Controller('user')
export class UserController {
  constructor(private usersService: UserService) {}

  @Get()
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'page', required: false })
  async findAll(@Query('page') page: string, @Query('limit') limit: string) {
    return await this.usersService.findAll({ page, limit });
  }

  @Get(':id')
  async findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return await this.usersService.findOne(id);
  }

  @Roles(Role.ADMIN)
  @Post()
  async create(@Body(new ValidatorPipe()) createUserDto: CreateUserDto) {
    return await this.usersService.create(createUserDto);
  }

  @Put(':id')
  async update(
    @Req() req: Payload,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(new ValidatorPipe()) updatePasswordDto: UpdatePasswordDto,
  ) {
    const user = req['user'] as Payload;
    return await this.usersService.update(user, id, updatePasswordDto);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id', new ParseUUIDPipe()) id: string) {
    await this.usersService.delete(id);
  }
}
