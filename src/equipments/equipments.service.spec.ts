import {
  BadRequestException, ConflictException, NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Prisma, type Equipment } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { EquipmentsService } from './equipments.service.js';

function makeEquipment(overrides: Partial<Equipment> = {}): Equipment {
  return {
    id: 1,
    name: 'กล้อง DSLR Canon EOS 90D',
    assetCode: 'EQ001',
    category: 'camera',
    pricePerDay: new Prisma.Decimal('350.00'),
    stock: 3,
    createdAt: new Date('2026-12-21T00:00:00.000Z'),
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

describe('EquipmentsService', () => {
  let service: EquipmentsService;
  let equipment: {
    count: ReturnType<typeof vi.fn>;
    findMany: ReturnType<typeof vi.fn>;
    findUnique: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
    updateMany: ReturnType<typeof vi.fn>;
  };
  let queryRaw: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    equipment = {
      count: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      updateMany: vi.fn(),
    };
    queryRaw = vi.fn();
    const prisma = {
      equipment,
      $queryRaw: queryRaw,
      $transaction: vi.fn((run: (tx: unknown) => unknown) => run({ equipment })),
    };
    service = new EquipmentsService(prisma as unknown as PrismaService);
  });

  it('paginates the list and converts pricePerDay to a number', async () => {
    equipment.count.mockResolvedValue(10);
    equipment.findMany.mockResolvedValue([
      makeEquipment({ id: 1 }),
      makeEquipment({ id: 2 }),
    ]);

    const result = await service.findAll(undefined, 1, 2);

    expect(equipment.findMany).toHaveBeenCalledWith({
      where: {},
      skip: 0,
      take: 2,
      orderBy: { id: 'asc' },
    });
    expect(result.data.map((e) => e.id)).toEqual([1, 2]);
    expect(result.data[0].pricePerDay).toBe(350);
    expect(result.meta).toEqual({ page: 1, limit: 2, total: 10, totalPages: 5 });
  });

  it('filters by category', async () => {
    equipment.count.mockResolvedValue(1);
    equipment.findMany.mockResolvedValue([makeEquipment({ id: 3, category: 'laptop' })]);

    const result = await service.findAll('laptop', 1, 10);

    expect(equipment.count).toHaveBeenCalledWith({
      where: { category: 'laptop' },
    });
    expect(result.meta.total).toBe(1);
  });

  it('returns no rows when the page is past the last page', async () => {
    equipment.count.mockResolvedValue(2);

    const result = await service.findAll(undefined, 5, 10);

    expect(equipment.findMany).not.toHaveBeenCalled();
    expect(result.data).toEqual([]);
    expect(result.meta.totalPages).toBe(1);
  });

  it('searches by name and converts pricePerDay', async () => {
    queryRaw.mockResolvedValue([makeEquipment({ id: 9 })]);

    const result = await service.search('โปรเจกเตอร์');

    expect(result[0].pricePerDay).toBe(350);
    expect(queryRaw).toHaveBeenCalled();
  });

  it('throws NotFoundException for an unknown id', async () => {
    equipment.findUnique.mockResolvedValue(null);

    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('creates an equipment', async () => {
    equipment.create.mockResolvedValue(makeEquipment({ id: 11 }));

    const result = await service.create({
      name: 'กล้องจุลทรรศน์ Olympus CX23',
      assetCode: 'EQ011',
      category: 'camera',
      pricePerDay: 250,
    });

    expect(result.id).toBe(11);
    expect(result.pricePerDay).toBe(350);
  });

  it('maps a duplicate assetCode to ConflictException with the field', async () => {
    equipment.create.mockRejectedValue(knownError('P2002'));

    const error = await service.create({
      name: 'กล้องซ้ำ',
      assetCode: 'EQ001',
      category: 'camera',
      pricePerDay: 250,
    }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ConflictException);
    expect((error as ConflictException).getResponse()).toMatchObject({
      statusCode: 409,
      errors: [{ field: 'assetCode' }],
    });
  });

  it('maps P2025 on update to NotFoundException', async () => {
    equipment.update.mockRejectedValue(knownError('P2025'));

    await expect(service.update(99, { stock: 1 }))
      .rejects.toThrow(NotFoundException);
  });

  it('maps P2000 to BadRequestException with the column field', async () => {
    equipment.update.mockRejectedValue(knownError('P2000', {
      driverAdapterError: { cause: { column: 'name' } },
    }));

    const error = await service.update(1, { name: 'ยาวเกิน' })
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(BadRequestException);
    expect((error as BadRequestException).getResponse()).toEqual({
      statusCode: 400,
      message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
      errors: [{ field: 'name', message: 'ข้อความยาวเกินขนาดที่ฐานข้อมูลรับได้' }],
    });
  });

  it('removes an equipment and maps P2025 to NotFoundException', async () => {
    equipment.delete.mockResolvedValue(makeEquipment());
    await service.remove(1);
    expect(equipment.delete).toHaveBeenCalledWith({ where: { id: 1 } });

    equipment.delete.mockRejectedValue(knownError('P2025'));
    await expect(service.remove(99)).rejects.toThrow(NotFoundException);
  });

  it('borrows with a conditional stock decrement', async () => {
    equipment.updateMany.mockResolvedValue({ count: 1 });
    equipment.findUnique.mockResolvedValue(makeEquipment({ stock: 2 }));

    const result = await service.borrow(1);

    expect(equipment.updateMany).toHaveBeenCalledWith({
      where: { id: 1, stock: { gt: 0 } },
      data: { stock: { decrement: 1 } },
    });
    expect(result.stock).toBe(2);
  });

  it('rejects a borrow when stock is 0 with 400 and the reason', async () => {
    equipment.updateMany.mockResolvedValue({ count: 0 });
    equipment.findUnique.mockResolvedValue(makeEquipment({ stock: 0 }));

    const error = await service.borrow(1).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(BadRequestException);
    expect((error as BadRequestException).getResponse()).toMatchObject({
      statusCode: 400,
      errors: [{ field: 'stock', message: 'อุปกรณ์มี stock เป็น 0 จึงยืมไม่ได้' }],
    });
  });

  it('returns 404 when borrowing an unknown id', async () => {
    equipment.updateMany.mockResolvedValue({ count: 0 });
    equipment.findUnique.mockResolvedValue(null);

    await expect(service.borrow(99)).rejects.toThrow(NotFoundException);
  });
});
