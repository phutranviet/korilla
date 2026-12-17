Korallia.components = Korallia.components || {};

/*
 * Xem ảnh toàn màn hình: bấm ảnh để mở. Vuốt trái/phải (hoặc nút/phím ← →) để đổi ảnh, Esc / nút X / bấm nền để đóng.
 * Trên điện thoại có thể chụm 2 ngón để phóng to.
 * Dùng: Korallia.openLightbox(danhSachAnh, viTriBatDau, (i) => {...callback khi đổi ảnh})
 */
Korallia.lightbox = Vue.reactive({ open: false, images: [], index: 0, onChange: null });

Korallia.openLightbox = function (images, index, onChange) {
    Object.assign(Korallia.lightbox, { open: true, images, index: index || 0, onChange: onChange || null });
};

Korallia.components.Lightbox = {
    template: `
        <div v-if="s.open" class="lightbox" role="dialog" aria-modal="true" @click.self="close"
             @touchstart.passive="touchStart" @touchend.passive="touchEnd">
            <button type="button" class="lb-close" :aria-label="$t('close')" @click="close">&times;</button>
            <button v-if="many" type="button" class="lb-nav prev" :aria-label="$t('prev')" @click.stop="step(-1)">&#8249;</button>
            <img class="lb-img" :src="s.images[s.index]" alt="" decoding="async" draggable="false">
            <button v-if="many" type="button" class="lb-nav next" :aria-label="$t('next')" @click.stop="step(1)">&#8250;</button>
            <span v-if="many" class="lb-counter">{{ s.index + 1 }} / {{ s.images.length }}</span>
        </div>
    `,
    data() { return { s: Korallia.lightbox, touchX: null, prevOverflow: '', layer: null }; },
    computed: {
        many() { return this.s.images.length > 1; }
    },
    methods: {
        close() { this.s.open = false; },
        step(d) {
            const n = this.s.images.length;
            this.s.index = (this.s.index + d + n) % n;
            if (this.s.onChange) this.s.onChange(this.s.index);
        },
        zoomed() { return window.visualViewport && window.visualViewport.scale > 1.05; },
        touchStart(e) { this.touchX = e.touches.length === 1 && !this.zoomed() ? e.touches[0].clientX : null; },
        touchEnd(e) {
            if (this.touchX === null || this.zoomed()) return;
            const dx = e.changedTouches[0].clientX - this.touchX;
            this.touchX = null;
            if (Math.abs(dx) > 50) this.step(dx < 0 ? 1 : -1);
        },
        onKey(e) {
            if (!this.s.open) return;
            if (e.key === 'Escape') { e.preventDefault(); this.close(); }
            else if (e.key === 'ArrowLeft') this.step(-1);
            else if (e.key === 'ArrowRight') this.step(1);
        }
    },
    watch: {
        's.open'(open) {
            // Khóa cuộn trang khi mở, trả lại trạng thái cũ khi đóng (modal phòng phía dưới vẫn giữ khóa của nó)
            if (open) {
                this.prevOverflow = document.body.style.overflow;
                document.body.style.overflow = 'hidden';
                // Nút Back / vuốt Back trên điện thoại đóng ảnh lớn
                this.layer = Korallia.layers.open(() => { this.layer = null; this.s.open = false; });
            } else {
                document.body.style.overflow = this.prevOverflow;
                if (this.layer) { Korallia.layers.release(this.layer); this.layer = null; }
            }
        },
        's.index'(i) {
            // Tải trước ảnh kế bên
            const n = this.s.images.length;
            [i + 1, i - 1].forEach(k => { new Image().src = this.s.images[(k + n) % n]; });
        }
    },
    mounted() { window.addEventListener('keydown', this.onKey); },
    beforeUnmount() { window.removeEventListener('keydown', this.onKey); }
};
