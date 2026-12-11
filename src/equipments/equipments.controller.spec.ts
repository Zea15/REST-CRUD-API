import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { EquipmentsController } from './equipments.controller.js';
import { EquipmentsService } from './equipments.service.js';

const validBody = {
  name: 'กล้องจุลทรรศน์ Olympus CX23',
  type: 'camera',
  status: 'available',
  pricePerDay: 250,
  year: 2567,
};

describe('EquipmentsController', () => {
  let controller: EquipmentsController;

  beforeEach(() => {
    controller = new EquipmentsController(new EquipmentsService());
  });

  it('rejects an unknown type or status filter with 400', () => {
    expect(() => controller.findAll('printer', undefined, undefined, undefined))
      .toThrow(BadRequestException);
    expect(() => controller.findAll(undefined, 'lost', undefined, undefined))
      .toThrow(BadRequestException);
  });

  it('rejects pagination outside the allowed range', () => {
    expect(() => controller.findAll(undefined, undefined, '0', undefined))
      .toThrow(BadRequestException);
    expect(() => controller.findAll(undefined, undefined, undefined, '100'))
      .toThrow(BadRequestException);
  });

  it('accepts combined filters within the allowed values', () => {
    const result = controller.findAll('laptop', 'available', '1', '10');
    expect(result.meta.total).toBe(1);
  });

  it('rejects a create payload with an out-of-range pricePerDay', () => {
    expect(() => controller.create({ ...validBody, pricePerDay: 9000 }))
      .toThrow(BadRequestException);
  });

  it('rejects a patch with an out-of-range year', () => {
    expect(() => controller.update(3, { year: 2500 }))
      .toThrow(BadRequestException);
  });

  it('rejects a search without q', () => {
    expect(() => controller.search('  ')).toThrow(BadRequestException);
  });

  it('creates and removes an equipment', () => {
    const created = controller.create(validBody);
    expect(created.id).toBe(11);
    expect(() => controller.remove(created.id)).not.toThrow();
  });
});
