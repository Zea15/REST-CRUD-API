export type Equipment = {
    id: number;
    name: string;
    type: string;
    status: string;
    pricePerDay: number;
    year: number;
};

export const equipments: Equipment[] = [
    {
        id: 1, name: 'กล้อง DSLR Canon EOS 90D', type: 'camera',
        status: 'available', pricePerDay: 350, year: 2565
    },
    {
        id: 2, name: 'กล้องวิดีโอ Sony HXR-NX80', type: 'camera',
        status: 'borrowed', pricePerDay: 500, year: 2564
    },
    {
        id: 3, name: 'โน้ตบุ๊ก Dell Latitude 5440', type: 'laptop',
        status: 'available', pricePerDay: 300, year: 2566
    },
    {
        id: 4, name: 'โน้ตบุ๊ก MacBook Pro 14 นิ้ว', type: 'laptop',
        status: 'borrowed', pricePerDay: 800, year: 2567
    },
    {
        id: 5, name: 'โน้ตบุ๊ก ASUS VivoBook 15', type: 'laptop',
        status: 'repair', pricePerDay: 150, year: 2563
    },
    {
        id: 6, name: 'เซ็นเซอร์วัดอุณหภูมิ DHT22', type: 'sensor',
        status: 'available', pricePerDay: 20, year: 2564
    },
    {
        id: 7, name: 'เซ็นเซอร์วัดความชื้นในดิน', type: 'sensor',
        status: 'available', pricePerDay: 35, year: 2565
    },
    {
        id: 8, name: 'เซ็นเซอร์ตรวจจับการเคลื่อนไหว HC-SR501', type: 'sensor',
        status: 'repair', pricePerDay: 60, year: 2562
    },
    {
        id: 9, name: 'โปรเจกเตอร์ Epson EB-X06', type: 'projector',
        status: 'available', pricePerDay: 450, year: 2566
    },
    {
        id: 10, name: 'โปรเจกเตอร์ BenQ MH550', type: 'projector',
        status: 'borrowed', pricePerDay: 400, year: 2565
    },
];
