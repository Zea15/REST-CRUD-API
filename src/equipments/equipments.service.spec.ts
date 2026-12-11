import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { EquipmentsService } from './equipments.service.js';

describe('EquipmentsService', () => {
  let service: EquipmentsService;

  beforeEach(() => {
    service = new EquipmentsService();
  });

  it('paginates the default list with data and meta', () => {
    const result = service.findAll({}, 1, 3);
    expect(result.data.map((e) => e.id)).toEqual([1, 2, 3]);
    expect(result.meta).toEqual({ page: 1, limit: 3, total: 10, totalPages: 4 });
  });

  it('filters by type and status together', () => {
    const result = service.findAll({ type: 'laptop', status: 'available' }, 1, 10);
    expect(result.data.map((e) => e.id)).toEqual([3]);
    expect(result.meta.total).toBe(1);
  });

  it('searches by name case-insensitively', () => {
    expect(service.search('โปรเจกเตอร์').map((e) => e.id)).toEqual([9, 10]);
    expect(service.search('SONY').map((e) => e.id)).toEqual([2]);
  });

  it('throws NotFoundException for an unknown id', () => {
    expect(() => service.findOne(99)).toThrow(NotFoundException);
  });

  it('creates, updates and removes an equipment', () => {
    const created = service.create({
      name: 'กล้องจุลทรรศน์ Olympus CX23',
      type: 'camera',
      status: 'available',
      pricePerDay: 250,
      year: 2567,
    });
    expect(created.id).toBe(11);

    const updated = service.update(created.id, { status: 'borrowed' });
    expect(updated.status).toBe('borrowed');
    expect(updated.name).toBe('กล้องจุลทรรศน์ Olympus CX23');

    service.remove(created.id);
    expect(() => service.findOne(created.id)).toThrow(NotFoundException);
    expect(service.findAll({}, 1, 50).meta.total).toBe(10);
  });
});
