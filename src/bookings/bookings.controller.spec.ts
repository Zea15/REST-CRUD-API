import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { BookingsController } from './bookings.controller.js';
import { BookingsService } from './bookings.service.js';
import {
  CreateBookingSchema,
  QueryBookingsSchema,
  UpdateBookingSchema,
  type QueryBookingsDto,
} from './schemas/booking.schema.js';

const validBody = {
  room: 'R401',
  bookedBy: 'พิมพ์ชนก วงศ์ทอง',
  date: '2026-01-20',
  startHour: 10,
  hours: 2,
};

function parseQuery(value: unknown): QueryBookingsDto {
  return new ZodValidationPipe(QueryBookingsSchema).transform(value);
}

function parseCreate(value: unknown) {
  return new ZodValidationPipe(CreateBookingSchema).transform(value);
}

function parseUpdate(value: unknown) {
  return new ZodValidationPipe(UpdateBookingSchema).transform(value);
}

function errorFields(error: unknown): string[] {
  const response = (error as BadRequestException).getResponse() as {
    errors: { field: string }[];
  };
  return response.errors.map((issue) => issue.field);
}

function captureError(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  throw new Error('expected the validation to fail');
}

describe('BookingsController', () => {
  let controller: BookingsController;

  beforeEach(() => {
    controller = new BookingsController(new BookingsService());
  });

  it('rejects a date filter without the YYYY-MM-DD shape', () => {
    expect(() => parseQuery({ date: '12-01-2026' })).toThrow(
      BadRequestException,
    );
    expect(errorFields(captureError(() => parseQuery({ date: '12-01-2026' }))))
      .toEqual(['date']);
  });

  it('rejects a date that does not exist in the calendar', () => {
    expect(() => parseQuery({ date: '2026-02-31' })).toThrow(
      BadRequestException,
    );
    expect(() => parseCreate({ ...validBody, date: '2026-02-31' })).toThrow(
      BadRequestException,
    );
    expect(() => parseCreate({ ...validBody, date: '2026-02-28' })).not.toThrow();
  });

  it('rejects an unknown room filter', () => {
    expect(() => parseQuery({ room: 'R999' })).toThrow(BadRequestException);
  });

  it('accepts room and date together', () => {
    const query = parseQuery({ room: 'R301', date: '2026-01-12' });
    const result = controller.findAll(query);
    expect(result.data.map((b) => b.id)).toEqual([1, 2]);
  });

  it('rejects a create payload with startHour outside 8 to 18', () => {
    expect(() => parseCreate({ ...validBody, startHour: 21 })).toThrow(
      BadRequestException,
    );
  });

  it('rejects a booking that ends after 20 oclock', () => {
    expect(() => parseCreate({ ...validBody, startHour: 18, hours: 4 })).toThrow(
      BadRequestException,
    );
    expect(
      errorFields(
        captureError(() =>
          parseCreate({ ...validBody, startHour: 18, hours: 4 }),
        ),
      ),
    ).toEqual(['startHour']);
    expect(() =>
      parseCreate({ ...validBody, startHour: 18, hours: 2 }),
    ).not.toThrow();
  });

  it('rejects a patch with hours above 4', () => {
    expect(() => parseUpdate({ hours: 6 })).toThrow(BadRequestException);
  });

  it('rejects an empty patch body and an unknown key', () => {
    expect(() => parseUpdate({})).toThrow(BadRequestException);
    expect(errorFields(captureError(() => parseUpdate({ id: 99 })))).toEqual([
      'body',
      'body',
    ]);
  });

  it('strips id sent in a create body (mass assignment)', () => {
    const created = controller.create(parseCreate({ ...validBody, id: 1 }));
    expect(created.id).toBe(11);
  });

  it('creates and removes a booking', () => {
    const created = controller.create(validBody);
    expect(created.id).toBe(11);
    expect(() => controller.remove(created.id)).not.toThrow();
  });
});
