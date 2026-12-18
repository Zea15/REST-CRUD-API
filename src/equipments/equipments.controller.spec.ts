import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { EquipmentsController } from './equipments.controller.js';
import { EquipmentsService } from './equipments.service.js';
import {
  CreateEquipmentSchema,
  QueryEquipmentsSchema,
  SearchEquipmentsSchema,
  UpdateEquipmentSchema,
  type QueryEquipmentsDto,
} from './schemas/equipment.schema.js';

const validBody = {
  name: 'กล้องจุลทรรศน์ Olympus CX23',
  type: 'camera',
  status: 'available',
  pricePerDay: 250,
  year: 2567,
};

function parseQuery(value: unknown): QueryEquipmentsDto {
  return new ZodValidationPipe(QueryEquipmentsSchema).transform(value);
}

function parseCreate(value: unknown) {
  return new ZodValidationPipe(CreateEquipmentSchema).transform(value);
}

function parseUpdate(value: unknown) {
  return new ZodValidationPipe(UpdateEquipmentSchema).transform(value);
}

function errorFields(error: unknown): string[] {
  const response = (error as BadRequestException).getResponse() as {
    errors: { field: string }[];
  };
  return response.errors.map((issue) => issue.field);
}

describe('EquipmentsController', () => {
  let controller: EquipmentsController;

  beforeEach(() => {
    controller = new EquipmentsController(new EquipmentsService());
  });

  it('rejects an unknown type, category or status filter with 400', () => {
    expect(() => parseQuery({ type: 'printer' })).toThrow(BadRequestException);
    expect(() => parseQuery({ category: 'printer' })).toThrow(BadRequestException);
    expect(() => parseQuery({ status: 'lost' })).toThrow(BadRequestException);
  });

  it('rejects pagination outside the allowed range', () => {
    expect(() => parseQuery({ page: '0' })).toThrow(BadRequestException);
    expect(() => parseQuery({ limit: '100' })).toThrow(BadRequestException);
    expect(errorFields(captureError(() => parseQuery({ page: '0' })))).toEqual([
      'page',
    ]);
  });

  it('fills in the default page and limit', () => {
    expect(parseQuery({})).toEqual({ page: 1, limit: 10 });
  });

  it('accepts combined filters within the allowed values', () => {
    const query = parseQuery({ category: 'laptop', status: 'available' });
    const result = controller.findAll(query);
    expect(result.meta.total).toBe(1);
  });

  it('rejects an equipment under repair that still has a rental price', () => {
    expect(() =>
      parseCreate({ ...validBody, status: 'repair', pricePerDay: 350 }),
    ).toThrow(BadRequestException);
    expect(errorFields(captureError(() =>
      parseCreate({ ...validBody, status: 'repair', pricePerDay: 350 }),
    ))).toEqual(['pricePerDay']);
    expect(() =>
      parseCreate({ ...validBody, status: 'repair', pricePerDay: 0 }),
    ).not.toThrow();
  });

  it('rejects a create payload with an out-of-range pricePerDay or year', () => {
    expect(() => parseCreate({ ...validBody, pricePerDay: 9000 }))
      .toThrow(BadRequestException);
    expect(() => parseCreate({ ...validBody, year: 2500 }))
      .toThrow(BadRequestException);
  });

  it('strips id sent in a create body (mass assignment)', () => {
    const created = controller.create(parseCreate({ ...validBody, id: 1 }));
    expect(created.id).toBe(11);
    expect(created).not.toHaveProperty('id', 1);
  });

  it('rejects an empty patch body and an unknown key', () => {
    expect(() => parseUpdate({})).toThrow(BadRequestException);
    expect(errorFields(captureError(() => parseUpdate({ id: 99 })))).toEqual([
      'body',
      'body',
    ]);
  });

  it('rejects a patch with an out-of-range year', () => {
    expect(() => parseUpdate({ year: 2500 })).toThrow(BadRequestException);
  });

  it('rejects a search without q', () => {
    const parseSearch = (value: unknown) =>
      new ZodValidationPipe(SearchEquipmentsSchema).transform(value);
    expect(() => parseSearch({})).toThrow(BadRequestException);
    expect(() => parseSearch({ q: '   ' })).toThrow(BadRequestException);
  });

  it('creates and removes an equipment', () => {
    const created = controller.create(validBody);
    expect(created.id).toBe(11);
    expect(() => controller.remove(created.id)).not.toThrow();
  });
});

function captureError(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  throw new Error('expected the validation to fail');
}
