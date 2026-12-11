import {
  assertIntInRange,
  assertOneOf,
  assertString,
} from '../../common/validation.js';

export const EQUIPMENT_TYPES = [
  'camera',
  'laptop',
  'sensor',
  'projector',
] as const;

export const EQUIPMENT_STATUSES = ['available', 'borrowed', 'repair'] as const;

export class CreateEquipmentDto {
  name: string;
  type: string;
  status: string;
  pricePerDay: number;
  year: number;
}

export function validateCreateEquipment(input: unknown): CreateEquipmentDto {
  const body = (input ?? {}) as Record<string, unknown>;

  assertString(body.name, 'name', 120);
  assertOneOf(body.type, 'type', EQUIPMENT_TYPES);
  assertOneOf(body.status, 'status', EQUIPMENT_STATUSES);
  assertIntInRange(body.pricePerDay, 'pricePerDay', 0, 5000);
  assertIntInRange(body.year, 'year', 2550, 2569);

  return {
    name: body.name,
    type: body.type,
    status: body.status,
    pricePerDay: body.pricePerDay,
    year: body.year,
  };
}
