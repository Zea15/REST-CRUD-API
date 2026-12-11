import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { BookingsController } from './bookings.controller.js';
import { BookingsService } from './bookings.service.js';

const validBody = {
  room: 'R401',
  bookedBy: 'พิมพ์ชนก วงศ์ทอง',
  date: '2026-01-20',
  startHour: 10,
  hours: 2,
};

describe('BookingsController', () => {
  let controller: BookingsController;

  beforeEach(() => {
    controller = new BookingsController(new BookingsService());
  });

  it('rejects a date filter without the YYYY-MM-DD shape', () => {
    expect(() => controller.findAll(undefined, '12-01-2026', undefined, undefined))
      .toThrow(BadRequestException);
    expect(() => controller.findAll(undefined, '2026-02-31', undefined, undefined))
      .toThrow(BadRequestException);
  });

  it('rejects an unknown room filter', () => {
    expect(() => controller.findAll('R999', undefined, undefined, undefined))
      .toThrow(BadRequestException);
  });

  it('accepts room and date together', () => {
    const result = controller.findAll('R301', '2026-01-12', '1', '10');
    expect(result.data.map((b) => b.id)).toEqual([1, 2]);
  });

  it('rejects a create payload with startHour outside 8 to 18', () => {
    expect(() => controller.create({ ...validBody, startHour: 21 }))
      .toThrow(BadRequestException);
  });

  it('rejects a patch with hours above 4', () => {
    expect(() => controller.update(3, { hours: 6 }))
      .toThrow(BadRequestException);
  });

  it('creates and removes a booking', () => {
    const created = controller.create(validBody);
    expect(created.id).toBe(11);
    expect(() => controller.remove(created.id)).not.toThrow();
  });
});
