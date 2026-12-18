import { z } from 'zod';

export const MENU_CATEGORIES = ['rice', 'noodle', 'drink', 'dessert'] as const;

export const MenuCategorySchema = z.enum(MENU_CATEGORIES);

const drinkSpicyMessage =
  'เมนูหมวด drink หรือ dessert ต้องมี spicyLevel เป็น 0';

const CreateMenuBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่อเมนู')
    .max(120, 'name ต้องมีความยาว 1 ถึง 120 อักขระ'),
  shop: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่อร้าน')
    .max(60, 'shop ต้องมีความยาว 1 ถึง 60 อักขระ'),
  category: MenuCategorySchema,
  price: z
    .number()
    .int('price ต้องเป็นจำนวนเต็ม')
    .min(10, 'price ต้องอยู่ระหว่าง 10 ถึง 500')
    .max(500, 'price ต้องอยู่ระหว่าง 10 ถึง 500'),
  spicyLevel: z
    .number()
    .int('spicyLevel ต้องเป็นจำนวนเต็ม')
    .min(0, 'spicyLevel ต้องอยู่ระหว่าง 0 ถึง 5')
    .max(5, 'spicyLevel ต้องอยู่ระหว่าง 0 ถึง 5'),
});

export const CreateMenuSchema = CreateMenuBaseSchema.refine(
  (data) =>
    !(
      (data.category === 'drink' || data.category === 'dessert') &&
      data.spicyLevel !== 0
    ),
  { message: drinkSpicyMessage, path: ['spicyLevel'] },
);

export const UpdateMenuSchema = CreateMenuBaseSchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(
    (data) =>
      !(
        (data.category === 'drink' || data.category === 'dessert') &&
        data.spicyLevel !== undefined &&
        data.spicyLevel !== 0
      ),
    { message: drinkSpicyMessage, path: ['spicyLevel'] },
  );

export const QueryMenusSchema = z.object({
  shop: z
    .string()
    .trim()
    .min(1, 'shop ต้องมีความยาว 1 ถึง 60 อักขระ')
    .max(60, 'shop ต้องมีความยาว 1 ถึง 60 อักขระ')
    .optional(),
  category: MenuCategorySchema.optional(),
  maxPrice: z.coerce
    .number()
    .int('maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป')
    .min(0, 'maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป')
    .optional(),
  page: z.coerce
    .number()
    .int('page ต้องเป็นจำนวนเต็ม')
    .min(1, 'page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .default(1),
  limit: z.coerce
    .number()
    .int('limit ต้องเป็นจำนวนเต็ม')
    .min(1, 'limit ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .max(50, 'limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง 50')
    .default(10),
});

export const SearchMenusSchema = z.object({
  q: z
    .string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateMenuDto = z.infer<typeof CreateMenuSchema>;
export type UpdateMenuDto = z.infer<typeof UpdateMenuSchema>;
export type QueryMenusDto = z.infer<typeof QueryMenusSchema>;
export type SearchMenusDto = z.infer<typeof SearchMenusSchema>;
