import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { parsePagination } from '../common/validation.js';
import { MenusService } from './menus.service.js';
import { validateCreateMenu } from './dto/create-menu.dto.js';
import { validateUpdateMenu } from './dto/update-menu.dto.js';

@Controller({ path: 'menus', version: '1' })
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Get()
  findAll(
    @Query('shop') shop?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pagination = parsePagination(page, limit);

    let maxPriceNumber: number | undefined;

    if (maxPrice !== undefined) {
      if (maxPrice.trim() === '') {
        throw new BadRequestException(
          'maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป',
        );
      }

      maxPriceNumber = Number(maxPrice);

      if (!Number.isInteger(maxPriceNumber) || maxPriceNumber < 0) {
        throw new BadRequestException(
          'maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป',
        );
      }
    }

    return this.menusService.findAll(
      { shop, maxPrice: maxPriceNumber },
      pagination.page,
      pagination.limit,
    );
  }

  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.menusService.search(q) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.menusService.findOne(id);
  }

  @Post()
  create(@Body() body: unknown) {
    return this.menusService.create(validateCreateMenu(body));
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: unknown) {
    return this.menusService.update(id, validateUpdateMenu(body));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.menusService.remove(id);
  }
}
