/* Trang admin: thêm/sửa/xóa xe, upload ảnh. Ảnh được nén sang WebP 3 cỡ ngay trên trình duyệt rồi gửi lên /api/upload. */
(function () {
    const K = window.Korallia;
    const LANGS = [
        { code: 'vi', label: 'Tiếng Việt' }, { code: 'en', label: 'English' }, { code: 'ja', label: '日本語' },
        { code: 'ko', label: '한국어' }, { code: 'ru', label: 'Русский' }, { code: 'uk', label: 'Українська' }
    ];
    const SIZES = [['', 2000, 0.88], ['-md', 800, 0.8], ['-thumb', 320, 0.75]];
    const PW_KEY = 'korallia_admin_pw';

    const rand = () => Math.random().toString(36).slice(2, 6);

    function toEdit(bike) {
        const text = {};
        LANGS.forEach(({ code }) => {
            const t = (bike.text && bike.text[code]) || {};
            text[code] = { type: t.type || '', desc: t.desc || '', featuresText: (t.features || []).join('\n') };
        });
        return {
            id: bike.id, name: bike.name || '', priceDay: bike.priceDay || 0, priceMonth: bike.priceMonth || 0,
            owner: { name: (bike.owner && bike.owner.name) || '', phone: (bike.owner && bike.owner.phone) || '', whatsapp: (bike.owner && bike.owner.whatsapp) || '' },
            images: (bike.images || []).slice(), text
        };
    }

    function toSave(b) {
        const text = {};
        LANGS.forEach(({ code }) => {
            const t = b.text[code];
            const features = t.featuresText.split('\n').map(x => x.trim()).filter(Boolean);
            if (t.type.trim() || t.desc.trim() || features.length) text[code] = { type: t.type.trim(), desc: t.desc.trim(), features };
        });
        const phone = b.owner.phone.trim();
        return { id: b.id, name: b.name.trim(), priceDay: b.priceDay, priceMonth: b.priceMonth, owner: { name: b.owner.name.trim(), phone, whatsapp: phone }, images: b.images, text };
    }

    /* File ảnh -> canvas thu nhỏ -> Blob WebP */
    async function resize(bitmap, max, quality) {
        const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
        const c = document.createElement('canvas');
        c.width = Math.round(bitmap.width * scale); c.height = Math.round(bitmap.height * scale);
        c.getContext('2d').drawImage(bitmap, 0, 0, c.width, c.height);
        const blob = await new Promise(r => c.toBlob(r, 'image/webp', quality));
        if (!blob) throw new Error('Trình duyệt không xuất được ảnh WebP');
        return blob;
    }


    /* Tin nhắn gửi khách theo ngôn ngữ của khách */
    const MSG = {
        vi: { hi: 'Chào {name}, lịch xem phòng {room} tại Korallia Apartment đã được xác nhận: {time} ngày {date}.', addr: 'Địa chỉ: {v}', access: 'Cách vào tòa nhà:', elevator: 'Mã thang máy: {v}', door: 'Mã cửa ra vào: {v}', stairs: 'Mã lên cầu thang: {v}', bye: 'Vui lòng không chia sẻ các mã này. Cần hỗ trợ xin gọi {v}.' },
        en: { hi: 'Hello {name}, your viewing of {room} at Korallia Apartment is confirmed for {time} on {date}.', addr: 'Address: {v}', access: 'How to enter the building:', elevator: 'Elevator code: {v}', door: 'Entrance door code: {v}', stairs: 'Stairs code: {v}', bye: 'Please keep these codes private. Call {v} if you need help.' },
        ja: { hi: '{name}様、Korallia Apartmentの{room}の内見を{date} {time}で確定しました。', addr: '住所: {v}', access: '建物への入り方:', elevator: 'エレベーターのコード: {v}', door: '入口ドアのコード: {v}', stairs: '階段のコード: {v}', bye: 'これらのコードは他の方に共有しないでください。ご不明な点は {v} までお電話ください。' },
        ko: { hi: '{name}님, Korallia Apartment {room} 방문이 {date} {time}로 확정되었습니다.', addr: '주소: {v}', access: '건물 출입 방법:', elevator: '엘리베이터 코드: {v}', door: '출입문 코드: {v}', stairs: '계단 코드: {v}', bye: '이 코드는 다른 사람과 공유하지 마세요. 도움이 필요하면 {v}로 전화해 주세요.' },
        ru: { hi: 'Здравствуйте, {name}! Ваш просмотр {room} в Korallia Apartment подтверждён на {date} в {time}.', addr: 'Адрес: {v}', access: 'Как попасть в здание:', elevator: 'Код лифта: {v}', door: 'Код входной двери: {v}', stairs: 'Код лестницы: {v}', bye: 'Пожалуйста, не передавайте эти коды другим. Если нужна помощь, звоните {v}.' },
        uk: { hi: 'Вітаємо, {name}! Ваш перегляд {room} у Korallia Apartment підтверджено на {date} о {time}.', addr: 'Адреса: {v}', access: 'Як потрапити до будівлі:', elevator: 'Код ліфта: {v}', door: 'Код вхідних дверей: {v}', stairs: 'Код сходів: {v}', bye: 'Будь ласка, не передавайте ці коди іншим. Якщо потрібна допомога, телефонуйте {v}.' }
    };
    const fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m));
    const fmtDate = d => (d || '').split('-').reverse().join('/');
    const chatDigits = phone => { const d = String(phone).replace(/\D/g, ''); return !String(phone).startsWith('+') && d.startsWith('0') ? '84' + d.slice(1) : d; };

    function buildMessage(r, st) {
        const m = MSG[r.lang] || MSG.en;
        const lines = [fill(m.hi, { name: r.name, room: r.roomTitle, time: r.time, date: fmtDate(r.date) }), '', fill(m.addr, { v: K.config.address.replace(/\u00A0/g, ' ') })];
        const codes = [['elevator', st.elevator], ['door', st.door], ['stairs', st.stairs]].filter(c => c[1]);
        if (codes.length) { lines.push('', m.access); codes.forEach(([k, v], i) => lines.push((i + 1) + '. ' + fill(m[k], { v }))); }
        if (st.note) lines.push('', st.note);
        lines.push('', fill(m.bye, { v: K.config.hotline }));
        return lines.join('\n');
    }

    Vue.createApp({
        data() {
            return {
                langs: LANGS, password: sessionStorage.getItem(PW_KEY) || '', authed: false, busy: false, loading: false,
                error: '', message: '', bikes: [], snapshot: '', seeded: false, tab: {}, uploading: {}, editId: null, q: '', dragging: false,
                section: 'bikes', viewings: [], vLoading: false, vError: '', vFilter: 'pending', openId: null, passportUrls: {}, passBusy: '',
                composeId: null, composeText: '', copied: false, vBusy: false, showSettings: false, settings: { elevator: '', door: '', stairs: '', note: '' }, sBusy: false, sMsg: '',
                statusLabel: { pending: 'Chờ duyệt', approved: 'Đã duyệt', done: 'Đã xem', rejected: 'Từ chối' },
                vFilters: [{ k: 'pending', label: 'Chờ duyệt' }, { k: 'approved', label: 'Đã duyệt' }, { k: 'done', label: 'Đã xem' }, { k: 'rejected', label: 'Từ chối' }, { k: 'all', label: 'Tất cả' }]
            };
        },
        computed: {
            dirty() { return JSON.stringify(this.bikes) !== this.snapshot; },
            pendingCount() { return this.viewings.filter(r => r.status === 'pending').length; },
            vShown() {
                const rows = this.vFilter === 'all' ? this.viewings.slice() : this.viewings.filter(r => r.status === this.vFilter || r.id === this.openId); // dòng đang mở luôn hiện, kể cả khi vừa đổi trạng thái
                const key = r => r.date + r.time;
                rows.sort((a, b) => (['done', 'rejected'].includes(this.vFilter) ? key(b).localeCompare(key(a)) : key(a).localeCompare(key(b))));
                return rows;
            },
            current() { return this.bikes.find(b => b.id === this.editId) || null; },
            filtered() {
                const q = this.q.trim().toLowerCase();
                return q ? this.bikes.filter(b => b.name.toLowerCase().includes(q)) : this.bikes;
            }
        },
        mounted() {
            if (this.password) this.login();
            window.addEventListener('beforeunload', e => { if (this.authed && this.dirty) { e.preventDefault(); e.returnValue = ''; } });
        },
        methods: {
            headers(extra) { return Object.assign({ 'x-admin-password': this.password }, extra || {}); },
            async api(url, opts) {
                const res = await fetch(url, opts);
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data.error || ('Lỗi ' + res.status));
                return data;
            },
            async login() {
                this.busy = true; this.error = '';
                try {
                    await this.api('/api/login', { method: 'POST', headers: this.headers() });
                    sessionStorage.setItem(PW_KEY, this.password);
                    this.authed = true;
                    await this.load();
                    this.loadViewings();
                } catch (e) {
                    this.authed = false; sessionStorage.removeItem(PW_KEY);
                    this.error = /fetch|Failed|JSON/i.test(e.message) ? 'Không kết nối được server' : e.message;
                } finally { this.busy = false; }
            },
            logout() {
                if (this.dirty && !confirm('Còn thay đổi chưa lưu, vẫn đăng xuất?')) return;
                sessionStorage.removeItem(PW_KEY); this.password = ''; this.authed = false; this.bikes = []; this.viewings = []; this.passportUrls = {}; this.section = 'bikes';
            },
            async load() {
                this.loading = true;
                try {
                    const list = await this.api('/api/bikes', { cache: 'no-store' });
                    this.seeded = !list.length;
                    const src = list.length ? list : JSON.parse(JSON.stringify(K.fallbackBikes));
                    this.bikes = src.map(toEdit);
                    this.snapshot = this.seeded ? '' : JSON.stringify(this.bikes);
                } catch (e) { this.error = e.message; } finally { this.loading = false; }
            },

            /* ===== Lịch xem phòng ===== */
            fmtDate,
            countOf(k) { return k === 'all' ? this.viewings.length : this.viewings.filter(r => r.status === k).length; },
            openViewings() { this.section = 'viewings'; this.loadViewings(); this.loadSettings(); },
            async loadViewings() {
                this.vLoading = true; this.vError = '';
                try { this.viewings = await this.api('/api/viewings', { headers: this.headers(), cache: 'no-store' }); }
                catch (e) { this.vError = e.message; } finally { this.vLoading = false; }
            },
            async loadSettings() {
                try { Object.assign(this.settings, await this.api('/api/settings', { headers: this.headers(), cache: 'no-store' })); } catch (e) { /* hiện lỗi ở bước lưu */ }
            },
            async saveSettings() {
                this.sBusy = true; this.sMsg = '';
                try {
                    Object.assign(this.settings, await this.api('/api/settings', { method: 'POST', headers: this.headers({ 'Content-Type': 'application/json' }), body: JSON.stringify(this.settings) }));
                    this.sMsg = 'Đã lưu';
                } catch (e) { this.vError = e.message; } finally { this.sBusy = false; }
            },
            toggleV(r) { this.openId = this.openId === r.id ? null : r.id; this.composeId = null; this.copied = false; },
            async showPassport(r) {
                this.passBusy = r.id;
                try {
                    const res = await fetch('/api/viewings?passport=' + r.id, { headers: this.headers(), cache: 'no-store' });
                    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Lỗi ' + res.status);
                    this.passportUrls[r.id] = URL.createObjectURL(await res.blob());
                } catch (e) { this.vError = e.message; } finally { this.passBusy = ''; }
            },
            openImg(u) { window.open(u, '_blank'); },
            async patch(r, status) {
                this.vBusy = true; this.vError = '';
                try {
                    const rec = await this.api('/api/viewings', { method: 'PATCH', headers: this.headers({ 'Content-Type': 'application/json' }), body: JSON.stringify({ id: r.id, status, adminNote: r.adminNote }) });
                    Object.assign(r, rec);
                    return true;
                } catch (e) { this.vError = e.message; return false; } finally { this.vBusy = false; }
            },
            setStatus(r, status) { return this.patch(r, status); },
            async approve(r) {
                if (r.status !== 'approved' && !(await this.patch(r, 'approved'))) return;
                await this.loadSettings();
                this.composeId = r.id; this.composeText = buildMessage(r, this.settings); this.copied = false;
            },
            sendWhatsApp(r) { window.open('https://wa.me/' + chatDigits(r.phone) + '?text=' + encodeURIComponent(this.composeText), '_blank'); },
            async copyText() { try { await navigator.clipboard.writeText(this.composeText); this.copied = true; } catch (e) { this.vError = 'Không sao chép được, hãy bôi đen và copy tay'; } },
            async sendZalo(r) { await this.copyText(); window.open('https://zalo.me/' + chatDigits(r.phone), '_blank'); },
            async removeV(r) {
                if (!confirm('Xóa lịch của "' + r.name + '" và ảnh passport? Không khôi phục được.')) return;
                this.vBusy = true;
                try {
                    await this.api('/api/viewings?id=' + r.id, { method: 'DELETE', headers: this.headers() });
                    this.viewings = this.viewings.filter(x => x.id !== r.id); this.openId = null;
                } catch (e) { this.vError = e.message; } finally { this.vBusy = false; }
            },
            filled(b, code) { const t = b.text[code]; return !!(t.type.trim() || t.desc.trim() || t.featuresText.trim()); },
            langOf(b) { return this.tab[b.id] || 'vi'; },
            thumb(u) { return u.replace(/\.webp$/, '-thumb.webp'); },
            vnd(n) { return new Intl.NumberFormat('vi-VN').format(n || 0) + '₫'; },
            openBike(id) { this.editId = id; this.error = ''; window.scrollTo(0, 0); },
            back() { this.editId = null; this.error = ''; },
            addBike() {
                const b = toEdit({ id: 'bike-' + Date.now().toString(36) + rand(), name: '', owner: { name: 'Rich', phone: K.config.bikeHotline }, images: [], text: {} });
                this.bikes.push(b);
                this.openBike(b.id);
            },
            removeBike() {
                const b = this.current;
                if (!b || !confirm('Xóa xe "' + (b.name || 'chưa đặt tên') + '"? (Ảnh sẽ bị xóa khi bấm Lưu tất cả)')) return;
                this.bikes.splice(this.bikes.indexOf(b), 1);
                this.back();
            },
            makeCover(b, i) { b.images.unshift(b.images.splice(i, 1)[0]); },
            moveBike(i, d) { const a = this.bikes; [a[i], a[i + d]] = [a[i + d], a[i]]; },
            moveImg(b, i, d) { const a = b.images; [a[i], a[i + d]] = [a[i + d], a[i]]; },
            async addImages(b, fileList) {
                const files = Array.from(fileList || []).filter(f => /^image\//.test(f.type));
                if (!files.length) return;
                const base = 'bikes/' + b.id;
                this.error = '';
                try {
                    for (let n = 0; n < files.length; n++) {
                        this.uploading[b.id] = 'Đang tải ' + (n + 1) + '/' + files.length + '...';
                        const bitmap = await createImageBitmap(files[n], { imageOrientation: 'from-image' });
                        const name = Date.now().toString(36) + '-' + rand();
                        let fullUrl = '';
                        for (const [suffix, max, q] of SIZES) {
                            const blob = await resize(bitmap, max, q);
                            const r = await this.api('/api/upload?path=' + encodeURIComponent(base + '/' + name + suffix + '.webp'), {
                                method: 'POST', headers: this.headers({ 'Content-Type': 'image/webp' }), body: blob
                            });
                            if (!suffix) fullUrl = r.url;
                        }
                        bitmap.close && bitmap.close();
                        b.images.push(fullUrl);
                    }
                } catch (e) { this.error = 'Tải ảnh lỗi: ' + e.message; }
                this.uploading[b.id] = '';
            },
            async save() {
                this.error = ''; this.message = '';
                for (const b of this.bikes) {
                    if (!b.name.trim()) return this.error = 'Có xe chưa nhập tên';
                    if (!b.images.length) return this.error = '"' + b.name + '" chưa có ảnh';
                    if (!this.filled(b, 'vi') && !this.filled(b, 'en')) return this.error = '"' + b.name + '" chưa có mô tả (Tiếng Việt hoặc English)';
                }
                if (!this.bikes.length) return this.error = 'Phải còn ít nhất 1 xe';
                this.busy = true;
                try {
                    const r = await this.api('/api/bikes', { method: 'POST', headers: this.headers({ 'Content-Type': 'application/json' }), body: JSON.stringify(this.bikes.map(toSave)) });
                    this.bikes = r.bikes.map(toEdit);
                    this.snapshot = JSON.stringify(this.bikes); this.seeded = false;
                    this.message = 'Đã lưu. Trang web sẽ cập nhật trong vòng ~1 phút.';
                    setTimeout(() => { this.message = ''; }, 6000);
                } catch (e) { this.error = e.message; } finally { this.busy = false; }
            }
        }
    }).mount('#admin');
})();
