import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { BooksService } from './books.service.js';

describe('BooksService', () => {
  let service: BooksService;

  beforeEach(() => {
    service = new BooksService();
  });

  it('paginates the default list with data and meta', () => {
    const result = service.findAll(undefined, 1, 3);
    expect(result.data.map((b) => b.id)).toEqual([1, 2, 3]);
    expect(result.meta).toEqual({ page: 1, limit: 3, total: 10, totalPages: 4 });
  });

  it('filters by category before paginating', () => {
    const result = service.findAll('programming', 1, 10);
    expect(result.data.map((b) => b.id)).toEqual([3, 6, 8]);
    expect(result.meta.total).toBe(3);
  });

  it('searches title and author case-insensitively', () => {
    expect(service.search('ฐานข้อมูล').map((b) => b.id)).toEqual([4, 10]);
    expect(service.search('THANKRIT')).toEqual([]);
  });

  it('throws NotFoundException for an unknown id', () => {
    expect(() => service.findOne(99)).toThrow(NotFoundException);
  });

  it('creates, updates and removes a book', () => {
    const created = service.create({
      title: 'วิศวกรรมซอฟต์แวร์',
      author: 'สิรินทร์ ใจงาม',
      category: 'programming',
      price: 440,
      year: 2567,
    });
    expect(created.id).toBe(11);

    const updated = service.update(created.id, { price: 350 });
    expect(updated.price).toBe(350);
    expect(updated.title).toBe('วิศวกรรมซอฟต์แวร์');

    service.remove(created.id);
    expect(() => service.findOne(created.id)).toThrow(NotFoundException);
    expect(service.findAll(undefined, 1, 50).meta.total).toBe(10);
  });
});
