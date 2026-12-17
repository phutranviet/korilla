/*
 * Video giới thiệu căn hộ (hiển thị ở mục "Apartment tour" trang chủ).
 * File mp4 + ảnh bìa nằm trong thư mục videos/. Thêm video: chép file vào videos/ rồi thêm 1 dòng ở đây.
 * orientation: 'landscape' (ngang 16:9) hoặc 'portrait' (dọc 9:16). captionKey: khóa chữ trong locales.js.
 */
window.Korallia = window.Korallia || {};

Korallia.videos = [
    { id: 'tour-full', src: './videos/tour-full.mp4', poster: './videos/tour-full.webp', orientation: 'landscape', captionKey: 'tourCapFull' },
    { id: 'night-portrait', src: './videos/night-portrait.mp4', poster: './videos/night-portrait.webp', orientation: 'portrait', captionKey: 'tourCapNight' },
    { id: 'daytime-portrait', src: './videos/daytime-portrait.mp4', poster: './videos/daytime-portrait.webp', orientation: 'portrait', captionKey: 'tourCapDay' },
    { id: 'rooftop-skyline', src: './videos/rooftop-skyline.mp4', poster: './videos/rooftop-skyline.webp', orientation: 'landscape', captionKey: 'tourCapRooftop' },
    { id: 'evening-aerial', src: './videos/evening-aerial.mp4', poster: './videos/evening-aerial.webp', orientation: 'landscape', captionKey: 'tourCapEvening' }
];
