import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { QueryRestaurantDto } from './restaurant.schema.js';

@Injectable()
export class RestaurantsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ page, limit, province, foodType, q, michelinOnly }: QueryRestaurantDto) {
    const where = this.buildWhere({ province, foodType, q, michelinOnly });
    const total = await this.prisma.restaurant.count({ where });
    const totalPages = Math.ceil(total / limit);
    const data = page > totalPages ? [] : await this.prisma.restaurant.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { id: 'asc' },
      select: {
        id: true,
        nameTh: true,
        nameEn: true,
        district: { select: { name: true, province: { select: { name: true } } } },
        foodTypes: { select: { foodType: { select: { name: true } } } },
        _count: { select: { michelinAwards: true } },
      },
    });

    return {
      data: data.map((r) => ({
        id: r.id,
        nameTh: r.nameTh,
        nameEn: r.nameEn,
        district: r.district.name,
        province: r.district.province.name,
        foodTypes: r.foodTypes.map((f) => f.foodType.name),
        michelinCount: r._count.michelinAwards,
      })),
      meta: { page, limit, total, totalPages },
    };
  }

  private buildWhere({ province, foodType, q, michelinOnly }: Partial<QueryRestaurantDto>) {
    return {
      ...(province ? { district: { province: { name: province } } } : {}),
      ...(foodType ? { foodTypes: { some: { foodType: { name: foodType } } } } : {}),
      ...(q ? { nameTh: { startsWith: q } } : {}),
      ...(michelinOnly ? { michelinAwards: { some: {} } } : {}),
    };
  }

  async findOne(id: number) {
    try {
      const restaurant = await this.prisma.restaurant.findUnique({
        where: { id },
        include: {
          district: {
            select: {
              name: true,
              province: {
                select: {
                  name: true,
                  region: { select: { name: true } },
                },
              },
            },
          },
        },
      });
      if (!restaurant) throw new NotFoundException(`ไม่พบร้านอาหารรหัส ${id}`);
      const { district, ...rest } = restaurant;
      return {
        ...rest,
        district: district.name,
        province: district.province.name,
        region: district.province.region.name,
      };
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  // แบบที่หนึ่ง เขียนคำสั่งเอง
  async searchRaw(keyword: string) {
    return this.prisma.$queryRaw<{ id: number; nameTh: string }[]>`
      SELECT id, nameTh
      FROM restaurants
      WHERE LOCATE(CAST(${keyword} AS BINARY), CAST(nameTh AS BINARY)) > 0
      ORDER BY id ASC
      LIMIT 20
    `;
  }

  // แบบที่สอง เขียนผ่าน ORM
  async searchOrm(keyword: string) {
    return this.prisma.restaurant.findMany({
      where: { nameTh: { contains: keyword } },
      select: { id: true, nameTh: true },
      orderBy: { id: 'asc' },
      take: 20,
    });
  }

  private toHttpError(error: unknown): unknown {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
      return error;
    }

    if (error.code === 'P2003') {
      return new ConflictException({
        statusCode: 409,
        message: 'ลบไม่ได้เพราะมีข้อมูลอื่นอ้างถึงอยู่',
        errors: [{ field: 'id', message: 'ยังมีข้อมูลในตารางอื่นอ้างถึงแถวนี้' }],
      });
    }

    return error;
  }
}
