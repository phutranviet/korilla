/* Trang chủ: danh sách phòng + modal chi tiết */
(function () {
    const K = window.Korallia;

    K.mountPage({
        data() {
            return {
                cfg: K.config,
                rooms: K.rooms,
                bike: K.bikes[0],
                videos: K.videos,
                selectedId: null,
                layer: null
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
                // Thêm vào lịch sử để nút Back/vuốt Back trên điện thoại đóng modal thay vì rời trang
                if (room) {
                    this.layer = K.layers.open(() => { this.layer = null; this.selectedId = null; });
                } else if (this.layer) {
                    K.layers.release(this.layer);
                    this.layer = null;
                }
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
            // Banner xe nằm dưới màn hình đầu: hiện xe dự phòng trước, có dữ liệu từ API thì đổi sang xe đầu tiên thật
            K.loadBikes().then(() => { this.bike = K.bikes[0]; });
        },
        beforeUnmount() {
            window.removeEventListener('keydown', this.onKeydown);
        }
    });
})();
