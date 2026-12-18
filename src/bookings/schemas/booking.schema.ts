import { z } from 'zod';

export const BOOKING_ROOMS = ['R301', 'R302', 'R401', 'R402'] as const;

export const RoomSchema = z.enum(BOOKING_ROOMS);

export const BookingDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'date ต้องอยู่ในรูปแบบ YYYY-MM-DD')
  .refine((value) => {
    // ตรวจความมีอยู่จริงเฉพาะเมื่อรูปแบบถูกต้อง เพื่อไม่ให้รายงานซ้ำสองครั้ง
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return true;
    }
    const [y, m, d] = value.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
      dt.getUTCFullYear() === y &&
      dt.getUTCMonth() === m - 1 &&
      dt.getUTCDate() === d
    );
  }, 'date ต้องเป็นวันที่ที่มีอยู่จริงตามปฏิทิน');

const endHourMessage =
  'เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา';

const CreateBookingBaseSchema = z.object({
  room: RoomSchema,
  bookedBy: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่อผู้จอง')
    .max(80, 'bookedBy ต้องมีความยาว 1 ถึง 80 อักขระ'),
  date: BookingDateSchema,
  startHour: z
    .number()
    .int('startHour ต้องเป็นจำนวนเต็ม')
    .min(8, 'startHour ต้องอยู่ระหว่าง 8 ถึง 18')
    .max(18, 'startHour ต้องอยู่ระหว่าง 8 ถึง 18'),
  hours: z
    .number()
    .int('hours ต้องเป็นจำนวนเต็ม')
    .min(1, 'hours ต้องอยู่ระหว่าง 1 ถึง 4')
    .max(4, 'hours ต้องอยู่ระหว่าง 1 ถึง 4'),
});

export const CreateBookingSchema = CreateBookingBaseSchema.refine(
  (data) => data.startHour + data.hours <= 20,
  { message: endHourMessage, path: ['startHour'] },
);

export const UpdateBookingSchema = CreateBookingBaseSchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(
    (data) =>
      !(
        data.startHour !== undefined &&
        data.hours !== undefined &&
        data.startHour + data.hours > 20
      ),
    { message: endHourMessage, path: ['startHour'] },
  );

export const QueryBookingsSchema = z.object({
  room: RoomSchema.optional(),
  date: BookingDateSchema.optional(),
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

export const SearchBookingsSchema = z.object({
  q: z
    .string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;
export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;
export type QueryBookingsDto = z.infer<typeof QueryBookingsSchema>;
export type SearchBookingsDto = z.infer<typeof SearchBookingsSchema>;
