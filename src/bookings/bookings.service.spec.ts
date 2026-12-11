import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { BookingsService } from './bookings.service.js';

describe('BookingsService', () => {
  let service: BookingsService;

  beforeEach(() => {
    service = new BookingsService();
  });

  it('paginates the default list with data and meta', () => {
    const result = service.findAll({}, 1, 3);
    expect(result.data.map((b) => b.id)).toEqual([1, 2, 3]);
    expect(result.meta).toEqual({ page: 1, limit: 3, total: 10, totalPages: 4 });
  });

  it('filters by room and date together', () => {
    const result = service.findAll(
      { room: 'R301', date: '2026-01-12' },
      1,
      10,
    );
    expect(result.data.map((b) => b.id)).toEqual([1, 2]);
  });

  it('searches the booker name case-insensitively', () => {
    expect(service.search('สมชาย').map((b) => b.id)).toEqual([1, 7]);
  });

  it('throws NotFoundException for an unknown id', () => {
    expect(() => service.findOne(99)).toThrow(NotFoundException);
  });

  it('creates, updates and removes a booking', () => {
    const created = service.create({
      room: 'R401',
      bookedBy: 'พิมพ์ชนก วงศ์ทอง',
      date: '2026-01-20',
      startHour: 10,
      hours: 2,
    });
    expect(created.id).toBe(11);

    const updated = service.update(created.id, { startHour: 9 });
    expect(updated.startHour).toBe(9);
    expect(updated.room).toBe('R401');

    service.remove(created.id);
    expect(() => service.findOne(created.id)).toThrow(NotFoundException);
    expect(service.findAll({}, 1, 50).meta.total).toBe(10);
  });
});
