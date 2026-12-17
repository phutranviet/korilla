/* Helper ảnh responsive: mỗi ảnh có sẵn name-400w.webp, name-800w.webp và bản đầy đủ (1600w) là name.webp */
window.Korallia = window.Korallia || {};

(function () {
    const CARD_SIZES = '(max-width: 600px) 100vw, (max-width: 1024px) 50vw, 400px';
    const GALLERY_HERO_SIZES = '(max-width: 768px) 100vw, 860px';
    const GALLERY_SIZES = '(max-width: 768px) 50vw, 430px';

    function srcset(src, widths, full) {
        const base = src.replace(/\.webp$/, '');
        const list = widths.map(w => `${base}-${w}w.webp ${w}w`);
        if (full) list.push(`${src} ${full}w`);
        return list.join(', ');
    }

    const cardAttrs = src => ({ src, srcset: srcset(src, [400, 800]), sizes: CARD_SIZES });

    const galleryAttrs = (src, index) => ({
        src,
        srcset: srcset(src, [400, 800], 1600),
        sizes: index === 0 ? GALLERY_HERO_SIZES : GALLERY_SIZES
    });

    /* Tải trước ảnh gallery của 1 phòng (cùng srcset/sizes với modal nên trình duyệt chọn đúng file và dùng lại cache). */
    const warmed = new Set();
    function warm(room) {
        if (warmed.has(room.id)) return;
        warmed.add(room.id);
        room.images.forEach((src, i) => {
            const a = galleryAttrs(src, i);
            const img = new Image();
            img.decoding = 'async';
            img.sizes = a.sizes;
            img.srcset = a.srcset;
            img.src = a.src;
        });
    }

    /* Khi trình duyệt rảnh và mạng ổn: tải trước gallery các phòng (bỏ qua nếu bật tiết kiệm dữ liệu / mạng chậm). */
    function warmAllWhenIdle(rooms) {
        const c = navigator.connection;
        if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))) return;
        const run = () => rooms.forEach(warm);
        window.addEventListener('load', () => {
            if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 4000 });
            else setTimeout(run, 2500);
        }, { once: true });
    }

    Korallia.img = { srcset, cardAttrs, galleryAttrs, warm, warmAllWhenIdle };
})();
