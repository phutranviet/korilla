/*
 * Dữ liệu xe cho thuê. Thêm xe mới = thêm 1 object vào mảng này.
 * Ảnh: chạy `python scripts/optimize-bike-images.py <thư_mục_ảnh> <prefix>` rồi dán danh sách ảnh vào `images`.
 * Mỗi ảnh có sẵn <name>.webp (nét nhất, dùng khi bấm xem lớn), <name>-md.webp (ảnh chính trên trang) và <name>-thumb.webp (ảnh nhỏ).
 */
window.Korallia = window.Korallia || {};

Korallia.bikes = [
    {
        id: 'pcx',
        name: 'Honda PCX',
        priceDay: 120000,      // VND / ngày
        priceMonth: 2400000,   // VND / tháng
        owner: { name: 'Rich', phone: Korallia.config.bikeHotline, whatsapp: Korallia.config.bikeHotline },
        // Ảnh đầu tiên = ảnh đại diện (banner trang chủ + ảnh chính): chọn ảnh ngang thấy trọn xe
        images: [
            './images/bikes/pcx-03.webp',
            './images/bikes/pcx-08.webp',
            './images/bikes/pcx-02.webp',
            './images/bikes/pcx-01.webp',
            './images/bikes/pcx-04.webp',
            './images/bikes/pcx-05.webp',
            './images/bikes/pcx-06.webp',
            './images/bikes/pcx-07.webp',
            './images/bikes/pcx-09.webp',
            './images/bikes/pcx-10.webp'
        ],
        text: {
            vi: { type: 'Xe tay ga', desc: 'Xe tay ga Honda PCX màu trắng cho thuê tại Đà\u00A0Nẵng.', features: ['Xe tay ga', 'Màu trắng', 'Thuê theo ngày hoặc tháng'] },
            en: { type: 'Scooter', desc: 'White Honda PCX scooter available for rent in Da\u00A0Nang.', features: ['Automatic scooter', 'White', 'Daily & monthly rental'] },
            ja: { type: 'スクーター', desc: 'ダナンでレンタルできる、白のホンダPCXスクーター。', features: ['オートマチック', 'ホワイト', '日貸し・月貸し対応'] },
            ko: { type: '스쿠터', desc: '다낭에서 대여할 수 있는 화이트 혼다 PCX 스쿠터.', features: ['자동 변속', '화이트', '일 단위·월 단위 대여'] },
            ru: { type: 'Скутер', desc: 'Белый скутер Honda PCX в аренду в Дананге.', features: ['Автомат', 'Белый', 'Аренда на день и на месяц'] },
            uk: { type: 'Скутер', desc: 'Білий скутер Honda PCX в оренду в Дананзі.', features: ['Автомат', 'Білий', 'Оренда на добу та на місяць'] }
        }
    }
];
