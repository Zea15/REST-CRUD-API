import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { EquipmentsController } from './equipments.controller.js';
import { EquipmentsService } from './equipments.service.js';
import {
  CreateEquipmentSchema,
  EquipmentIdSchema,
  QueryEquipmentsSchema,
  SearchEquipmentsSchema,
  UpdateEquipmentSchema,
  type QueryEquipmentsDto,
} from './schemas/equipment.schema.js';

const validBody = {
  name: 'กล้องจุลทรรศน์ Olympus CX23',
  assetCode: 'EQ011',
  category: 'camera',
  pricePerDay: 250,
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

function parseId(value: unknown): number {
  return new ZodValidationPipe(EquipmentIdSchema).transform({ id: value }).id;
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

describe('EquipmentsController', () => {
  let controller: EquipmentsController;
  let service: {
    findAll: ReturnType<typeof vi.fn>;
    search: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    borrow: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    service = {
      findAll: vi.fn(),
      search: vi.fn(),
      findOne: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      borrow: vi.fn(),
      remove: vi.fn(),
    };
    controller = new EquipmentsController(
      service as unknown as EquipmentsService,
    );
  });

  it('rejects an unknown category filter with 400', () => {
    expect(() => parseQuery({ category: 'printer' })).toThrow(BadRequestException);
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

  it('forwards category, page and limit to findAll', () => {
    controller.findAll(parseQuery({ category: 'laptop' }));
    expect(service.findAll).toHaveBeenCalledWith('laptop', 1, 10);
  });

  it('rejects a create payload with a negative pricePerDay or stock', () => {
    expect(() => parseCreate({ ...validBody, pricePerDay: -1 }))
      .toThrow(BadRequestException);
    expect(() => parseCreate({ ...validBody, stock: -1 }))
      .toThrow(BadRequestException);
    expect(() => parseCreate({ ...validBody, pricePerDay: 9000 }))
      .toThrow(BadRequestException);
  });

  it('accepts a price per day with two decimal places', () => {
    const parsed = parseCreate({ ...validBody, pricePerDay: 250.5 }) as {
      pricePerDay: number;
    };
    expect(parsed.pricePerDay).toBe(250.5);
  });

  it('rejects a create payload without assetCode or with an over-long one', () => {
    const { assetCode: _drop, ...withoutCode } = validBody;
    expect(() => parseCreate(withoutCode)).toThrow(BadRequestException);
    expect(errorFields(captureError(() => parseCreate(withoutCode))))
      .toEqual(['assetCode']);
    expect(() => parseCreate({ ...validBody, assetCode: 'A'.repeat(21) }))
      .toThrow(BadRequestException);
    expect(() => parseCreate({ ...validBody, name: '' }))
      .toThrow(BadRequestException);
  });

  it('strips id sent in a create body (mass assignment)', () => {
    controller.create(parseCreate({ ...validBody, id: 1 }));
    const passed = service.create.mock.calls[0][0];
    expect(passed).not.toHaveProperty('id');
    expect(passed.assetCode).toBe('EQ011');
  });

  it('rejects an empty patch body and an unknown key', () => {
    expect(() => parseUpdate({})).toThrow(BadRequestException);
    expect(errorFields(captureError(() => parseUpdate({ id: 99 })))).toEqual([
      'body',
      'body',
    ]);
  });

  it('rejects a search without q', () => {
    const parseSearch = (value: unknown) =>
      new ZodValidationPipe(SearchEquipmentsSchema).transform(value);
    expect(() => parseSearch({})).toThrow(BadRequestException);
    expect(() => parseSearch({ q: '   ' })).toThrow(BadRequestException);
  });

  it('rejects a non-numeric id with a 400 that has an errors field', () => {
    expect(() => parseId('abc')).toThrow(BadRequestException);
    expect(errorFields(captureError(() => parseId('abc')))).toEqual(['id']);
    expect(parseId('7')).toBe(7);
  });

  it('forwards id and body to update, remove and borrow', () => {
    controller.update({ id: 3 }, { stock: 1 });
    expect(service.update).toHaveBeenCalledWith(3, { stock: 1 });

    controller.remove({ id: 11 });
    expect(service.remove).toHaveBeenCalledWith(11);

    controller.borrow({ id: 1 });
    expect(service.borrow).toHaveBeenCalledWith(1);
  });
});
