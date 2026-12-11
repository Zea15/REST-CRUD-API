import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { MenusService } from './menus.service.js';

describe('MenusService', () => {
  let service: MenusService;

  beforeEach(() => {
    service = new MenusService();
  });

  it('paginates the default list with data and meta', () => {
    const result = service.findAll({}, 1, 4);
    expect(result.data.map((m) => m.id)).toEqual([1, 2, 3, 4]);
    expect(result.meta).toEqual({ page: 1, limit: 4, total: 10, totalPages: 3 });
  });

  it('filters by shop and maxPrice together', () => {
    const result = service.findAll(
      { shop: 'ร้านลุงชัย', maxPrice: 65 },
      1,
      10,
    );
    expect(result.data.map((m) => m.id)).toEqual([4, 10]);
  });

  it('searches name and shop case-insensitively', () => {
    expect(service.search('ป้าแอ๊ว').map((m) => m.id)).toEqual([5, 6]);
    expect(service.search('ขนม').map((m) => m.id)).toEqual([7, 8]);
  });

  it('throws NotFoundException for an unknown id', () => {
    expect(() => service.findOne(99)).toThrow(NotFoundException);
  });

  it('creates, updates and removes a menu', () => {
    const created = service.create({
      name: 'ข้าวเหนียวมะม่วง',
      shop: 'ร้านขนมไทย',
      category: 'dessert',
      price: 90,
      spicyLevel: 0,
    });
    expect(created.id).toBe(11);

    const updated = service.update(created.id, { price: 100 });
    expect(updated.price).toBe(100);

    service.remove(created.id);
    expect(() => service.findOne(created.id)).toThrow(NotFoundException);
    expect(service.findAll({}, 1, 50).meta.total).toBe(10);
  });
});
