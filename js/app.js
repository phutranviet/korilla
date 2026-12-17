/* Trang chủ: danh sách phòng + modal chi tiết */
(function () {
    const K = window.Korilla;

    K.mountPage({
        data() {
            return {
                cfg: K.config,
                rooms: K.rooms,
                bike: K.bikes[0],
                selectedId: null
            };
        },
        computed: {
            selectedRoom() {
                return this.rooms.find(r => r.id === this.selectedId) || null;
            },
            promoText() { return K.i18n.roomText(this.bike); }
        },
        watch: {
            // Chặn cuộn trang chính khi modal mở
            selectedRoom(room) {
                document.body.style.overflow = room ? 'hidden' : 'auto';
            }
        },
        methods: {
            warmRoom(room) { K.img.warm(room); },
            openRoom(id) { this.selectedId = id; },
            closeRoom() { this.selectedId = null; },
            onKeydown(e) {
                if (e.defaultPrevented || K.lightbox.open) return; // Esc đang dùng để đóng ảnh lớn
                if (e.key === 'Escape' && this.selectedId !== null) this.closeRoom();
            }
        },
        mounted() {
            window.addEventListener('keydown', this.onKeydown);
            K.img.warmAllWhenIdle(this.rooms);
        },
        beforeUnmount() {
            window.removeEventListener('keydown', this.onKeydown);
        }
    });
})();
