export type Booking = {
    id: number;
    room: string;
    bookedBy: string;
    date: string;
    startHour: number;
    hours: number;
};

export const bookings: Booking[] = [
    {
        id: 1, room: 'R301', bookedBy: 'สมชาย ใจดี',
        date: '2026-01-12', startHour: 9, hours: 2
    },
    {
        id: 2, room: 'R301', bookedBy: 'ปวีณา สุขเจริญ',
        date: '2026-01-12', startHour: 13, hours: 3
    },
    {
        id: 3, room: 'R302', bookedBy: 'อนุชา พรหมมา',
        date: '2026-01-13', startHour: 8, hours: 1
    },
    {
        id: 4, room: 'R401', bookedBy: 'สิรินทร์ ใจงาม',
        date: '2026-01-13', startHour: 10, hours: 4
    },
    {
        id: 5, room: 'R402', bookedBy: 'ธนกฤต วงศ์เรือง',
        date: '2026-01-14', startHour: 15, hours: 2
    },
    {
        id: 6, room: 'R302', bookedBy: 'นภัสสร แก้วตา',
        date: '2026-01-14', startHour: 11, hours: 2
    },
    {
        id: 7, room: 'R401', bookedBy: 'สมชาย ใจดี',
        date: '2026-01-15', startHour: 16, hours: 1
    },
    {
        id: 8, room: 'R402', bookedBy: 'ณัฐพล ดีเลิศ',
        date: '2026-01-15', startHour: 9, hours: 3
    },
    {
        id: 9, room: 'R301', bookedBy: 'กมลชนก ศรีสุข',
        date: '2026-01-16', startHour: 14, hours: 4
    },
    {
        id: 10, room: 'R302', bookedBy: 'วีระชัย มั่นคง',
        date: '2026-01-16', startHour: 8, hours: 2
    },
];
