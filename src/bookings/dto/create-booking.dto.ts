import {
  assertDateString,
  assertIntInRange,
  assertOneOf,
  assertString,
} from '../../common/validation.js';

export const BOOKING_ROOMS = ['R301', 'R302', 'R401', 'R402'] as const;

export class CreateBookingDto {
  room: string;
  bookedBy: string;
  date: string;
  startHour: number;
  hours: number;
}

export function validateCreateBooking(input: unknown): CreateBookingDto {
  const body = (input ?? {}) as Record<string, unknown>;

  assertOneOf(body.room, 'room', BOOKING_ROOMS);
  assertString(body.bookedBy, 'bookedBy', 80);
  assertDateString(body.date, 'date');
  assertIntInRange(body.startHour, 'startHour', 8, 18);
  assertIntInRange(body.hours, 'hours', 1, 4);

  return {
    room: body.room,
    bookedBy: body.bookedBy,
    date: body.date,
    startHour: body.startHour,
    hours: body.hours,
  };
}
