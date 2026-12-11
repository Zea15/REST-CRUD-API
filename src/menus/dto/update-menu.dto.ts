import {
  assertIntInRange,
  assertOneOf,
  assertString,
} from '../../common/validation.js';
import { MENU_CATEGORIES } from './create-menu.dto.js';

export class UpdateMenuDto {
  name?: string;
  shop?: string;
  category?: string;
  price?: number;
  spicyLevel?: number;
}

export function validateUpdateMenu(input: unknown): UpdateMenuDto {
  const body = (input ?? {}) as Record<string, unknown>;
  const dto: UpdateMenuDto = {};

  if (body.name !== undefined) {
    assertString(body.name, 'name', 120);
    dto.name = body.name;
  }

  if (body.shop !== undefined) {
    assertString(body.shop, 'shop', 60);
    dto.shop = body.shop;
  }

  if (body.category !== undefined) {
    assertOneOf(body.category, 'category', MENU_CATEGORIES);
    dto.category = body.category;
  }

  if (body.price !== undefined) {
    assertIntInRange(body.price, 'price', 10, 500);
    dto.price = body.price;
  }

  if (body.spicyLevel !== undefined) {
    assertIntInRange(body.spicyLevel, 'spicyLevel', 0, 5);
    dto.spicyLevel = body.spicyLevel;
  }

  return dto;
}
