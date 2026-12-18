import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { MenusController } from './menus.controller.js';
import { MenusService } from './menus.service.js';
import {
  CreateMenuSchema,
  QueryMenusSchema,
  UpdateMenuSchema,
  type QueryMenusDto,
} from './schemas/menu.schema.js';

const validBody = {
  name: 'ข้าวเหนียวมะม่วง',
  shop: 'ร้านขนมไทย',
  category: 'dessert',
  price: 90,
  spicyLevel: 0,
};

function parseQuery(value: unknown): QueryMenusDto {
  return new ZodValidationPipe(QueryMenusSchema).transform(value);
}

function parseCreate(value: unknown) {
  return new ZodValidationPipe(CreateMenuSchema).transform(value);
}

function parseUpdate(value: unknown) {
  return new ZodValidationPipe(UpdateMenuSchema).transform(value);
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

describe('MenusController', () => {
  let controller: MenusController;

  beforeEach(() => {
    controller = new MenusController(new MenusService());
  });

  it('rejects a non-integer or negative maxPrice with 400', () => {
    expect(() => parseQuery({ maxPrice: 'abc' })).toThrow(BadRequestException);
    expect(() => parseQuery({ maxPrice: '-5' })).toThrow(BadRequestException);
    expect(errorFields(captureError(() => parseQuery({ maxPrice: 'abc' }))))
      .toEqual(['maxPrice']);
  });

  it('rejects an unknown category filter', () => {
    expect(() => parseQuery({ category: 'salad' })).toThrow(BadRequestException);
  });

  it('accepts shop, category and maxPrice together', () => {
    const query = parseQuery({
      shop: 'ร้านลุงชัย',
      category: 'noodle',
      maxPrice: '65',
    });
    const result = controller.findAll(query);
    expect(result.data.map((m) => m.id)).toEqual([4, 10]);
  });

  it('rejects a create payload with an unknown category', () => {
    expect(() => parseCreate({ ...validBody, category: 'salad' }))
      .toThrow(BadRequestException);
  });

  it('rejects a drink or dessert with a spicy level above 0', () => {
    expect(() => parseCreate({ ...validBody, category: 'drink', spicyLevel: 2 }))
      .toThrow(BadRequestException);
    expect(
      errorFields(
        captureError(() =>
          parseCreate({ ...validBody, category: 'drink', spicyLevel: 2 }),
        ),
      ),
    ).toEqual(['spicyLevel']);
    expect(() =>
      parseCreate({ ...validBody, category: 'rice', spicyLevel: 3 }),
    ).not.toThrow();
  });

  it('rejects a patch with spicyLevel above 5', () => {
    expect(() => parseUpdate({ spicyLevel: 9 })).toThrow(BadRequestException);
  });

  it('rejects an empty patch body and an unknown key', () => {
    expect(() => parseUpdate({})).toThrow(BadRequestException);
    expect(errorFields(captureError(() => parseUpdate({ id: 99 })))).toEqual([
      'body',
      'body',
    ]);
  });

  it('rejects a price below 10', () => {
    expect(() => parseCreate({ ...validBody, price: 5 }))
      .toThrow(BadRequestException);
  });

  it('strips id sent in a create body (mass assignment)', () => {
    const created = controller.create(parseCreate({ ...validBody, id: 1 }));
    expect(created.id).toBe(11);
  });

  it('creates and removes a menu', () => {
    const created = controller.create(validBody);
    expect(created.id).toBe(11);
    expect(() => controller.remove(created.id)).not.toThrow();
  });
});
