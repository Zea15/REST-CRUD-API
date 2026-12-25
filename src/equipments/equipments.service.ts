import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { Prisma, type Equipment } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateEquipmentDto, QueryEquipmentsDto, UpdateEquipmentDto,
} from './schemas/equipment.schema.js';

@Injectable()
export class EquipmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(category: QueryEquipmentsDto['category'], page: number, limit: number) {
    const where = category ? { category } : {};
    return this.prisma.$transaction(async (tx) => {
      const total = await tx.equipment.count({ where });
      const totalPages = Math.ceil(total / limit);
      const data = page > totalPages ? [] : await tx.equipment.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
      });
      return {
        data: data.map((equipment) => this.toResponse(equipment)),
        meta: { page, limit, total, totalPages },
      };
    });
  }

  async search(keyword: string) {
    const needle = keyword.toLowerCase();
    const rows = await this.prisma.$queryRaw<Equipment[]>`
      SELECT id, name, assetCode, category, pricePerDay, stock, createdAt
      FROM equipments
      WHERE LOCATE(
        CAST(${needle} AS BINARY),
        CAST(LOWER(name) AS BINARY)
      ) > 0
      ORDER BY id ASC
    `;
    return rows.map((equipment) => this.toResponse(equipment));
  }

  async findOne(id: number) {
    const equipment = await this.prisma.equipment.findUnique({ where: { id } });
    if (!equipment) throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    return this.toResponse(equipment);
  }

  async create(data: CreateEquipmentDto) {
    try {
      const equipment = await this.prisma.equipment.create({ data });
      return this.toResponse(equipment);
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  async update(id: number, data: UpdateEquipmentDto) {
    try {
      const equipment = await this.prisma.equipment.update({ where: { id }, data });
      return this.toResponse(equipment);
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  async borrow(id: number) {
    const result = await this.prisma.equipment.updateMany({
      where: { id, stock: { gt: 0 } },
      data: { stock: { decrement: 1 } },
    });
    if (result.count === 0) {
      const exists = await this.prisma.equipment.findUnique({ where: { id } });
      if (!exists) throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
      throw new BadRequestException({
        statusCode: 400,
        message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
        errors: [{
          field: 'stock',
          message: 'อุปกรณ์มี stock เป็น 0 จึงยืมไม่ได้',
        }],
      });
    }
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.equipment.delete({ where: { id } });
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  private toResponse(equipment: Equipment) {
    return { ...equipment, pricePerDay: equipment.pricePerDay.toNumber() };
  }

  private toHttpError(error: unknown, id?: number): unknown {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
      return error;
    }

    if (error.code === 'P2025' && id !== undefined) {
      return new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }

    if (error.code === 'P2002') {
      return new ConflictException({
        statusCode: 409,
        message: 'ข้อมูลซ้ำกับรายการที่มีอยู่แล้ว',
        errors: [{ field: 'assetCode', message: 'assetCode นี้ถูกใช้ไปแล้ว' }],
      });
    }

    if (error.code === 'P2000') {
      const details = error.meta?.driverAdapterError as {
        cause?: { column?: string };
      } | undefined;
      const column = details?.cause?.column ?? error.meta?.column_name;
      return new BadRequestException({
        statusCode: 400,
        message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
        errors: [{
          field: typeof column === 'string' ? column : 'body',
          message: 'ข้อความยาวเกินขนาดที่ฐานข้อมูลรับได้',
        }],
      });
    }

    return error;
  }
}
