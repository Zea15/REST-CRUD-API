import {
  assertDateString,
  assertIntInRange,
  assertOneOf,
  assertString,
} from '../../common/validation.js';
import { BOOKING_ROOMS } from './create-booking.dto.js';

export class UpdateBookingDto {
  room?: string;
  bookedBy?: string;
  date?: string;
  startHour?: number;
  hours?: number;
}

export function validateUpdateBooking(input: unknown): UpdateBookingDto {
  const body = (input ?? {}) as Record<string, unknown>;
  const dto: UpdateBookingDto = {};

  if (body.room !== undefined) {
    assertOneOf(body.room, 'room', BOOKING_ROOMS);
    dto.room = body.room;
  }

  if (body.bookedBy !== undefined) {
    assertString(body.bookedBy, 'bookedBy', 80);
    dto.bookedBy = body.bookedBy;
  }

  if (body.date !== undefined) {
    assertDateString(body.date, 'date');
    dto.date = body.date;
  }

  if (body.startHour !== undefined) {
    assertIntInRange(body.startHour, 'startHour', 8, 18);
    dto.startHour = body.startHour;
  }

  if (body.hours !== undefined) {
    assertIntInRange(body.hours, 'hours', 1, 4);
    dto.hours = body.hours;
  }

  return dto;
}
