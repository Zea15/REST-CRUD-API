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
import { assertOneOf, parsePagination } from '../common/validation.js';
import { EquipmentsService } from './equipments.service.js';
import {
  EQUIPMENT_STATUSES,
  EQUIPMENT_TYPES,
  validateCreateEquipment,
} from './dto/create-equipment.dto.js';
import { validateUpdateEquipment } from './dto/update-equipment.dto.js';

@Controller({ path: 'equipments', version: '1' })
export class EquipmentsController {
  constructor(private readonly equipmentsService: EquipmentsService) {}

  @Get()
  findAll(
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pagination = parsePagination(page, limit);

    if (type !== undefined) {
      assertOneOf(type, 'type', EQUIPMENT_TYPES);
    }

    if (status !== undefined) {
      assertOneOf(status, 'status', EQUIPMENT_STATUSES);
    }

    return this.equipmentsService.findAll(
      { type, status },
      pagination.page,
      pagination.limit,
    );
  }

  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.equipmentsService.search(q) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.equipmentsService.findOne(id);
  }

  @Post()
  create(@Body() body: unknown) {
    return this.equipmentsService.create(validateCreateEquipment(body));
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: unknown) {
    return this.equipmentsService.update(id, validateUpdateEquipment(body));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.equipmentsService.remove(id);
  }
}
