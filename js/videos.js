/*
 * Video giới thiệu căn hộ (hiển thị ở mục "Apartment tour" trang chủ).
 * File mp4 + ảnh bìa nằm trong thư mục videos/. Thêm video: chép file vào videos/ rồi thêm 1 dòng ở đây.
 * orientation: 'landscape' (ngang 16:9) hoặc 'portrait' (dọc 9:16). captionKey: khóa chữ trong locales.js.
 */
window.Korallia = window.Korallia || {};

Korallia.videos = [
    { id: 'tour-2', src: './videos/tour-2.mp4', poster: './videos/tour-2.webp', orientation: 'landscape', captionKey: 'tourCap2' },
    { id: 'tour-1', src: './videos/tour-1.mp4', poster: './videos/tour-1.webp', orientation: 'portrait', captionKey: 'tourCap1' }
];
