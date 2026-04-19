import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { CategoryService } from './category.service';
import { ValidatorPipe } from 'src/validator/validator.pipe';
import { CreateCategoryDto } from './dto/create-user.dto';
import { ApiQuery } from '@nestjs/swagger';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from 'src/auth/interfaces/role.enum';

@Controller('category')
export class CategoryController {
  constructor(private categoryService: CategoryService) {}

  @Get()
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'page', required: false })
  async findAll(@Query('page') page: string, @Query('limit') limit: string) {
    return await this.categoryService.findAll({ page, limit });
  }

  @Get(':id')
  async findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return await this.categoryService.findOne(id);
  }

  @Roles(Role.ADMIN)
  @Post()
  async create(
    @Body(new ValidatorPipe()) createCategoryDto: CreateCategoryDto,
  ) {
    return await this.categoryService.create(createCategoryDto);
  }

  @Roles(Role.ADMIN)
  @Put(':id')
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(new ValidatorPipe()) updateCategoryDto: CreateCategoryDto,
  ) {
    return await this.categoryService.update(id, updateCategoryDto);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id', new ParseUUIDPipe()) id: string) {
    await this.categoryService.delete(id);
  }
}
