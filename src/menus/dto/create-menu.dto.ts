import {
  assertIntInRange,
  assertOneOf,
  assertString,
} from '../../common/validation.js';

export const MENU_CATEGORIES = ['rice', 'noodle', 'drink', 'dessert'] as const;

export class CreateMenuDto {
  name: string;
  shop: string;
  category: string;
  price: number;
  spicyLevel: number;
}

export function validateCreateMenu(input: unknown): CreateMenuDto {
  const body = (input ?? {}) as Record<string, unknown>;

  assertString(body.name, 'name', 120);
  assertString(body.shop, 'shop', 60);
  assertOneOf(body.category, 'category', MENU_CATEGORIES);
  assertIntInRange(body.price, 'price', 10, 500);
  assertIntInRange(body.spicyLevel, 'spicyLevel', 0, 5);

  return {
    name: body.name,
    shop: body.shop,
    category: body.category,
    price: body.price,
    spicyLevel: body.spicyLevel,
  };
}
