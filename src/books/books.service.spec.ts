import {
  BadRequestException, ConflictException, NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Prisma, type Book } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { BooksService } from './books.service.js';

function makeBook(overrides: Partial<Book> = {}): Book {
  return {
    id: 1,
    title: 'วิศวกรรมซอฟต์แวร์',
    author: 'สิรินทร์ ใจงาม',
    category: 'programming',
    price: new Prisma.Decimal('440.00'),
    year: 2567,
    isbn: null,
    stock: 0,
    createdAt: new Date('2026-12-14T00:00:00.000Z'),
    ...overrides,
  };
}

function knownError(code: string, meta?: Record<string, unknown>) {
  return new Prisma.PrismaClientKnownRequestError('db error', {
    code,
    clientVersion: '7.10.1',
    meta,
  });
}

describe('BooksService', () => {
  let service: BooksService;
  let book: {
    count: ReturnType<typeof vi.fn>;
    findMany: ReturnType<typeof vi.fn>;
    findUnique: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let queryRaw: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    book = {
      count: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };
    queryRaw = vi.fn();
    const prisma = {
      book,
      $queryRaw: queryRaw,
      $transaction: vi.fn((run: (tx: unknown) => unknown) => run({ book })),
    };
    service = new BooksService(prisma as unknown as PrismaService);
  });

  it('paginates the list and converts price to a number', async () => {
    book.count.mockResolvedValue(10);
    book.findMany.mockResolvedValue([makeBook({ id: 1 }), makeBook({ id: 2 })]);

    const result = await service.findAll(undefined, 1, 2);

    expect(book.findMany).toHaveBeenCalledWith({
      where: {},
      skip: 0,
      take: 2,
      orderBy: { id: 'asc' },
    });
    expect(result.data.map((b) => b.id)).toEqual([1, 2]);
    expect(result.data[0].price).toBe(440);
    expect(result.meta).toEqual({ page: 1, limit: 2, total: 10, totalPages: 5 });
  });

  it('filters by category', async () => {
    book.count.mockResolvedValue(1);
    book.findMany.mockResolvedValue([makeBook({ id: 3 })]);

    const result = await service.findAll('programming', 1, 10);

    expect(book.count).toHaveBeenCalledWith({ where: { category: 'programming' } });
    expect(result.meta.total).toBe(1);
  });

  it('returns no rows when the page is past the last page', async () => {
    book.count.mockResolvedValue(2);

    const result = await service.findAll(undefined, 5, 10);

    expect(book.findMany).not.toHaveBeenCalled();
    expect(result.data).toEqual([]);
    expect(result.meta.totalPages).toBe(1);
  });

  it('searches with the lowered keyword and converts price', async () => {
    queryRaw.mockResolvedValue([makeBook({ id: 4 })]);

    const result = await service.search('ฐานข้อมูล');

    expect(result[0].price).toBe(440);
    expect(queryRaw).toHaveBeenCalled();
  });

  it('throws NotFoundException for an unknown id', async () => {
    book.findUnique.mockResolvedValue(null);

    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('creates a book', async () => {
    book.create.mockResolvedValue(makeBook({ id: 11 }));

    const result = await service.create({
      title: 'วิศวกรรมซอฟต์แวร์',
      author: 'สิรินทร์ ใจงาม',
      category: 'programming',
      price: 440,
      year: 2567,
    });

    expect(result.id).toBe(11);
    expect(result.price).toBe(440);
  });

  it('maps a duplicate isbn to ConflictException', async () => {
    book.create.mockRejectedValue(knownError('P2002', { target: ['isbn'] }));

    await expect(service.create({
      title: 'ซ้ำ',
      author: 'ผู้แต่ง',
      category: 'programming',
      price: 100,
      year: 2567,
      isbn: '9780000000001',
    })).rejects.toThrow(ConflictException);
  });

  it('maps P2025 on update to NotFoundException', async () => {
    book.update.mockRejectedValue(knownError('P2025'));

    await expect(service.update(99, { price: 300 })).rejects.toThrow(NotFoundException);
  });

  it('maps P2000 to BadRequestException with the column field', async () => {
    book.update.mockRejectedValue(knownError('P2000', {
      driverAdapterError: { cause: { column: 'title' } },
    }));

    const error = await service.update(1, { title: 'ยาวเกิน' }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(BadRequestException);
    expect((error as BadRequestException).getResponse()).toEqual({
      statusCode: 400,
      message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
      errors: [{ field: 'title', message: 'ข้อความยาวเกินขนาดที่ฐานข้อมูลรับได้' }],
    });
  });

  it('removes a book and maps P2025 to NotFoundException', async () => {
    book.delete.mockResolvedValue(makeBook());
    await service.remove(1);
    expect(book.delete).toHaveBeenCalledWith({ where: { id: 1 } });

    book.delete.mockRejectedValue(knownError('P2025'));
    await expect(service.remove(99)).rejects.toThrow(NotFoundException);
  });
});
