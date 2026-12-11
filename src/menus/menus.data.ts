export type Menu = {
    id: number;
    name: string;
    shop: string;
    category: string;
    price: number;
    spicyLevel: number;
};

export const menus: Menu[] = [
    {
        id: 1, name: 'ข้าวผัดกะเพราหมู', shop: 'ครัวป้าแดง',
        category: 'rice', price: 60, spicyLevel: 2
    },
    {
        id: 2, name: 'ข้าวมันไก่', shop: 'ร้านเจ๊หมวย',
        category: 'rice', price: 55, spicyLevel: 0
    },
    {
        id: 3, name: 'ผัดไทยกุ้งสด', shop: 'ครัวป้าแดง',
        category: 'noodle', price: 70, spicyLevel: 1
    },
    {
        id: 4, name: 'ก๋วยเตี๋ยวเรือเนื้อ', shop: 'ร้านลุงชัย',
        category: 'noodle', price: 65, spicyLevel: 0
    },
    {
        id: 5, name: 'ชาไทยเย็น', shop: 'น้ำป้าแอ๊ว',
        category: 'drink', price: 35, spicyLevel: 0
    },
    {
        id: 6, name: 'กาแฟเย็น', shop: 'น้ำป้าแอ๊ว',
        category: 'drink', price: 45, spicyLevel: 0
    },
    {
        id: 7, name: 'ขนมครก', shop: 'ร้านขนมไทย',
        category: 'dessert', price: 40, spicyLevel: 0
    },
    {
        id: 8, name: 'บัวลอยน้ำขิง', shop: 'ร้านขนมไทย',
        category: 'dessert', price: 35, spicyLevel: 0
    },
    {
        id: 9, name: 'ข้าวกะเพราทะเล', shop: 'ร้านเจ๊หมวย',
        category: 'rice', price: 80, spicyLevel: 3
    },
    {
        id: 10, name: 'บะหมี่เกี๊ยวหมูแดง', shop: 'ร้านลุงชัย',
        category: 'noodle', price: 55, spicyLevel: 0
    },
];
