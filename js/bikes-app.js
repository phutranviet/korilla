/* Trang thuê xe: lưới xe gọn, bấm vào một xe để mở chi tiết (gallery, giá, gọi chủ xe) */
(function () {
    const K = window.Korallia;

    K.loadBikes().then(() => K.mountPage({
        data() {
            return { cfg: K.config, bikes: K.bikes, owner: K.bikes[0].owner, selectedId: null, layer: null };
        },
        computed: {
            selected() { return this.bikes.find(b => b.id === this.selectedId) || null; }
        },
        watch: {
            selected(bike) {
                document.body.style.overflow = bike ? 'hidden' : 'auto';
                // Nút Back / vuốt Back trên điện thoại đóng chi tiết thay vì rời trang
                if (bike) {
                    this.layer = K.layers.open(() => { this.layer = null; this.selectedId = null; });
                } else if (this.layer) {
                    K.layers.release(this.layer);
                    this.layer = null;
                }
            }
        },
        methods: {
            openBike(id) { this.selectedId = id; },
            closeBike() { this.selectedId = null; },
            onKeydown(e) {
                if (e.defaultPrevented || K.lightbox.open) return; // Esc đang dùng để đóng ảnh lớn
                if (e.key === 'Escape' && this.selectedId !== null) this.closeBike();
            }
        },
        mounted() {
            window.addEventListener('keydown', this.onKeydown);
            // Chỉ có 1 xe thì mở thẳng chi tiết cho đỡ thêm một bước bấm
            if (this.bikes.length === 1) this.selectedId = this.bikes[0].id;
        },
        beforeUnmount() { window.removeEventListener('keydown', this.onKeydown); }
    }));
})();
