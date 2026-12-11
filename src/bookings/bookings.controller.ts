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
import {
  assertDateString,
  assertOneOf,
  parsePagination,
} from '../common/validation.js';
import { BookingsService } from './bookings.service.js';
import {
  BOOKING_ROOMS,
  validateCreateBooking,
} from './dto/create-booking.dto.js';
import { validateUpdateBooking } from './dto/update-booking.dto.js';

@Controller({ path: 'bookings', version: '1' })
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  findAll(
    @Query('room') room?: string,
    @Query('date') date?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pagination = parsePagination(page, limit);

    if (room !== undefined) {
      assertOneOf(room, 'room', BOOKING_ROOMS);
    }

    if (date !== undefined) {
      assertDateString(date, 'date');
    }

    return this.bookingsService.findAll(
      { room, date },
      pagination.page,
      pagination.limit,
    );
  }

  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.bookingsService.search(q) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.findOne(id);
  }

  @Post()
  create(@Body() body: unknown) {
    return this.bookingsService.create(validateCreateBooking(body));
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: unknown) {
    return this.bookingsService.update(id, validateUpdateBooking(body));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.bookingsService.remove(id);
  }
}
