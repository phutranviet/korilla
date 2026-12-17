/*
 * Dữ liệu xe cho thuê. Dữ liệu thật được quản lý ở trang /admin.html (lưu trên Vercel Blob, lấy qua /api/bikes).
 * Mảng dưới đây chỉ là DỰ PHÒNG: dùng khi API chưa cấu hình hoặc bị lỗi, và làm dữ liệu mẫu lần đầu cho trang admin.
 * Mỗi ảnh có <name>.webp (nét nhất, dùng khi bấm xem lớn), <name>-md.webp (ảnh chính) và <name>-thumb.webp (ảnh nhỏ).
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

/*
 * Lấy danh sách xe từ API trước khi dựng trang. Quá 3 giây hoặc lỗi -> dùng mảng dự phòng ở trên.
 * Trả về Promise (luôn resolve) để trang chờ rồi mới mount.
 */
Korallia.fallbackBikes = Korallia.bikes;
Korallia.loadBikes = function () {
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = setTimeout(() => ctrl && ctrl.abort(), 3000);
    return fetch('/api/bikes', ctrl ? { signal: ctrl.signal } : undefined)
        .then(r => r.ok ? r.json() : [])
        .then(list => { if (Array.isArray(list) && list.length) Korallia.bikes = list; })
        .catch(() => {})
        .then(() => clearTimeout(timer));
};
