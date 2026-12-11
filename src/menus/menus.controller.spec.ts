import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { MenusController } from './menus.controller.js';
import { MenusService } from './menus.service.js';

const validBody = {
  name: 'ข้าวเหนียวมะม่วง',
  shop: 'ร้านขนมไทย',
  category: 'dessert',
  price: 90,
  spicyLevel: 0,
};

describe('MenusController', () => {
  let controller: MenusController;

  beforeEach(() => {
    controller = new MenusController(new MenusService());
  });

  it('rejects a non-integer maxPrice with 400', () => {
    expect(() => controller.findAll(undefined, 'abc', undefined, undefined))
      .toThrow(BadRequestException);
    expect(() => controller.findAll(undefined, '-5', undefined, undefined))
      .toThrow(BadRequestException);
  });

  it('accepts shop and maxPrice together', () => {
    const result = controller.findAll('ร้านลุงชัย', '65', '1', '10');
    expect(result.data.map((m) => m.id)).toEqual([4, 10]);
  });

  it('rejects a create payload with an unknown category', () => {
    expect(() => controller.create({ ...validBody, category: 'salad' }))
      .toThrow(BadRequestException);
  });

  it('rejects a patch with spicyLevel above 5', () => {
    expect(() => controller.update(9, { spicyLevel: 9 }))
      .toThrow(BadRequestException);
  });

  it('rejects a price below 10', () => {
    expect(() => controller.create({ ...validBody, price: 5 }))
      .toThrow(BadRequestException);
  });

  it('creates and removes a menu', () => {
    const created = controller.create(validBody);
    expect(created.id).toBe(11);
    expect(() => controller.remove(created.id)).not.toThrow();
  });
});
