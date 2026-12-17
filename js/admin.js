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

    Vue.createApp({
        data() {
            return {
                langs: LANGS, password: sessionStorage.getItem(PW_KEY) || '', authed: false, busy: false, loading: false,
                error: '', message: '', bikes: [], snapshot: '', seeded: false, tab: {}, uploading: {}, editId: null, q: '', dragging: false
            };
        },
        computed: {
            dirty() { return JSON.stringify(this.bikes) !== this.snapshot; },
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
                } catch (e) {
                    this.authed = false; sessionStorage.removeItem(PW_KEY);
                    this.error = /fetch|Failed|JSON/i.test(e.message) ? 'Không kết nối được server' : e.message;
                } finally { this.busy = false; }
            },
            logout() {
                if (this.dirty && !confirm('Còn thay đổi chưa lưu, vẫn đăng xuất?')) return;
                sessionStorage.removeItem(PW_KEY); this.password = ''; this.authed = false; this.bikes = [];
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
