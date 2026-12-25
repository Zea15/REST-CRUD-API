export type Equipment = {
    id: number;
    name: string;
    assetCode: string;
    category: string;
    pricePerDay: number;
    stock: number;
};

export const equipments: Equipment[] = [
    {
        id: 1, name: 'กล้อง DSLR Canon EOS 90D', assetCode: 'EQ001',
        category: 'camera', pricePerDay: 350, stock: 3
    },
    {
        id: 2, name: 'กล้องวิดีโอ Sony HXR-NX80', assetCode: 'EQ002',
        category: 'camera', pricePerDay: 500, stock: 1
    },
    {
        id: 3, name: 'โน้ตบุ๊ก Dell Latitude 5440', assetCode: 'EQ003',
        category: 'laptop', pricePerDay: 300, stock: 4
    },
    {
        id: 4, name: 'โน้ตบุ๊ก MacBook Pro 14 นิ้ว', assetCode: 'EQ004',
        category: 'laptop', pricePerDay: 800, stock: 2
    },
    {
        id: 5, name: 'โน้ตบุ๊ก ASUS VivoBook 15', assetCode: 'EQ005',
        category: 'laptop', pricePerDay: 150, stock: 0
    },
    {
        id: 6, name: 'เซ็นเซอร์วัดอุณหภูมิ DHT22', assetCode: 'EQ006',
        category: 'sensor', pricePerDay: 20, stock: 10
    },
    {
        id: 7, name: 'เซ็นเซอร์วัดความชื้นในดิน', assetCode: 'EQ007',
        category: 'sensor', pricePerDay: 35, stock: 6
    },
    {
        id: 8, name: 'เซ็นเซอร์ตรวจจับการเคลื่อนไหว HC-SR501', assetCode: 'EQ008',
        category: 'sensor', pricePerDay: 60, stock: 0
    },
    {
        id: 9, name: 'โปรเจกเตอร์ Epson EB-X06', assetCode: 'EQ009',
        category: 'projector', pricePerDay: 450, stock: 2
    },
    {
        id: 10, name: 'โปรเจกเตอร์ BenQ MH550', assetCode: 'EQ010',
        category: 'projector', pricePerDay: 400, stock: 1
    },
];
