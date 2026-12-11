import { Injectable, NotFoundException } from '@nestjs/common';
import { paginate } from '../common/validation.js';
import { Booking, bookings } from './bookings.data.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';

type BookingFilter = {
  room?: string;
  date?: string;
};

@Injectable()
export class BookingsService {
  private items: Booking[] = bookings.map((booking) => ({ ...booking }));
  private nextId = 11;

  findAll(filter: BookingFilter, page: number, limit: number) {
    const filtered = this.items.filter(
      (booking) =>
        (!filter.room || booking.room === filter.room) &&
        (!filter.date || booking.date === filter.date),
    );
    return paginate(filtered, page, limit);
  }

  search(keyword: string): Booking[] {
    const k = keyword.toLowerCase();
    return this.items.filter((booking) =>
      booking.bookedBy.toLowerCase().includes(k),
    );
  }

  findOne(id: number): Booking {
    const booking = this.items.find((item) => item.id === id);
    if (!booking) {
      throw new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    }
    return booking;
  }

  create(input: CreateBookingDto): Booking {
    const booking: Booking = { id: this.nextId++, ...input };
    this.items.push(booking);
    return booking;
  }

  update(id: number, changes: UpdateBookingDto): Booking {
    const booking = this.findOne(id);
    Object.assign(booking, changes);
    return booking;
  }

  remove(id: number): void {
    const booking = this.findOne(id);
    this.items.splice(this.items.indexOf(booking), 1);
  }
}
