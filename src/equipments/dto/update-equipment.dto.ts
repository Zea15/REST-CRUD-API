import {
  assertIntInRange,
  assertOneOf,
  assertString,
} from '../../common/validation.js';
import {
  EQUIPMENT_STATUSES,
  EQUIPMENT_TYPES,
} from './create-equipment.dto.js';

export class UpdateEquipmentDto {
  name?: string;
  type?: string;
  status?: string;
  pricePerDay?: number;
  year?: number;
}

export function validateUpdateEquipment(input: unknown): UpdateEquipmentDto {
  const body = (input ?? {}) as Record<string, unknown>;
  const dto: UpdateEquipmentDto = {};

  if (body.name !== undefined) {
    assertString(body.name, 'name', 120);
    dto.name = body.name;
  }

  if (body.type !== undefined) {
    assertOneOf(body.type, 'type', EQUIPMENT_TYPES);
    dto.type = body.type;
  }

  if (body.status !== undefined) {
    assertOneOf(body.status, 'status', EQUIPMENT_STATUSES);
    dto.status = body.status;
  }

  if (body.pricePerDay !== undefined) {
    assertIntInRange(body.pricePerDay, 'pricePerDay', 0, 5000);
    dto.pricePerDay = body.pricePerDay;
  }

  if (body.year !== undefined) {
    assertIntInRange(body.year, 'year', 2550, 2569);
    dto.year = body.year;
  }

  return dto;
}
