/*
 * Gắn các lớp phủ (modal phòng, ảnh lớn) vào lịch sử trình duyệt.
 * Nhờ vậy nút Back / vuốt cạnh màn hình của điện thoại sẽ ĐÓNG lớp phủ đang mở thay vì quay về trang trước.
 *
 *   const id = Korallia.layers.open(() => { ...đóng lớp phủ... });   // khi mở
 *   Korallia.layers.release(id);                                      // khi người dùng tự đóng bằng nút X / Esc / bấm nền
 */
window.Korallia = window.Korallia || {};

(function () {
    const stack = [];   // các lớp đang mở (lớp trên cùng ở cuối)
    let seq = 0;
    let ignore = 0;     // số lần popstate do chính mình gọi history.back() cần bỏ qua

    function open(close) {
        const id = ++seq;
        stack.push({ id, close });
        history.pushState({ koralliaLayer: id }, '');
        return id;
    }

    function release(id) {
        const top = stack[stack.length - 1];
        if (!top || top.id !== id) return; // đã bị đóng bởi nút Back rồi
        stack.pop();
        ignore++;
        history.back(); // bỏ mục lịch sử mà lớp phủ đã thêm
    }

    window.addEventListener('popstate', () => {
        if (ignore > 0) { ignore--; return; }
        const top = stack.pop();
        if (top) top.close(); // người dùng bấm Back: đóng lớp phủ trên cùng
    });

    Korallia.layers = { open, release };
})();
