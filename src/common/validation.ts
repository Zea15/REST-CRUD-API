import { BadRequestException } from '@nestjs/common';

export const MAX_LIMIT = 50;

export function parsePagination(page?: string, limit?: string) {
  const pageNumber = Number(page ?? 1);
  const limitNumber = Number(limit ?? 10);

  if (!Number.isInteger(pageNumber) || pageNumber < 1) {
    throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
  }

  if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > MAX_LIMIT) {
    throw new BadRequestException(
      `limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง ${MAX_LIMIT}`,
    );
  }

  return { page: pageNumber, limit: limitNumber };
}

export function paginate<T>(items: T[], page: number, limit: number) {
  const start = (page - 1) * limit;
  return {
    data: items.slice(start, start + limit),
    meta: {
      page,
      limit,
      total: items.length,
      totalPages: Math.ceil(items.length / limit),
    },
  };
}

export function assertString(
  value: unknown,
  field: string,
  maxLength: number,
): asserts value is string {
  if (typeof value !== 'string' || value.trim() === '' || value.length > maxLength) {
    throw new BadRequestException(
      `${field} ต้องเป็นข้อความความยาว 1 ถึง ${maxLength} อักขระ`,
    );
  }
}

export function assertOneOf(
  value: unknown,
  field: string,
  allowed: readonly string[],
): asserts value is string {
  if (typeof value !== 'string' || !allowed.includes(value)) {
    throw new BadRequestException(
      `${field} ต้องเป็นหนึ่งใน ${allowed.join(', ')}`,
    );
  }
}

export function assertIntInRange(
  value: unknown,
  field: string,
  min: number,
  max: number,
): asserts value is number {
  if (!Number.isInteger(value) || (value as number) < min || (value as number) > max) {
    throw new BadRequestException(
      `${field} ต้องเป็นจำนวนเต็มตั้งแต่ ${min} ถึง ${max}`,
    );
  }
}

export function assertDateString(
  value: unknown,
  field: string,
): asserts value is string {
  const validShape = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
  const parsed = validShape ? new Date(`${value}T00:00:00Z`) : null;

  if (
    !validShape ||
    !parsed ||
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== value
  ) {
    throw new BadRequestException(`${field} ต้องอยู่ในรูปแบบ YYYY-MM-DD`);
  }
}
