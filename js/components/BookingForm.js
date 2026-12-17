Korallia.components = Korallia.components || {};

/*
 * Form đặt lịch xem phòng: tên, WhatsApp/Zalo, ngày giờ, ảnh passport.
 * Gửi tới /api/viewings (lưu mã hóa). Ảnh passport được thu nhỏ + chuyển JPEG ngay trên trình duyệt.
 * Đồng thời báo email cho chủ nhà qua Formspree (tên, SĐT, phòng, ngày giờ; KHÔNG gửi ảnh passport).
 */
Korallia.components.BookingForm = {
    props: { room: { type: Object, required: true } },
    template: `
        <div class="booking-done" v-if="done">
            <h5>{{ $t('bkDoneTitle') }}</h5>
            <p>{{ $t('bkDoneDesc', { via: via }) }}</p>
        </div>
        <form v-else class="booking-form" @submit.prevent="submit" novalidate>
            <input type="text" name="website" v-model="f.website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
            <div class="form-row">
                <input type="text" :placeholder="$t('name')" v-model.trim="f.name" maxlength="80" autocomplete="name" required>
            </div>
            <div class="form-row">
                <select v-model="f.contactType" :aria-label="$t('bkContactType')">
                    <option value="whatsapp">WhatsApp</option>
                    <option value="zalo">Zalo</option>
                </select>
                <input type="tel" :placeholder="$t('bkPhone')" v-model.trim="f.phone" maxlength="20" autocomplete="tel" required>
            </div>
            <div class="form-row">
                <label class="fld">{{ $t('bkDate') }}
                    <input type="date" v-model="f.date" :min="minDate" :max="maxDate" required>
                </label>
                <label class="fld">{{ $t('bkTime') }}
                    <input type="time" v-model="f.time" required>
                </label>
            </div>
            <div class="passport-box">
                <label class="passport-pick">
                    <span class="btn-cta btn-outline">{{ passportUrl ? '✓ ' + $t('bkPassport') : $t('bkPassportPick') }}</span>
                    <input type="file" accept="image/*" @change="onFile">
                </label>
                <img v-if="passportUrl" :src="passportUrl" alt="" class="passport-thumb">
                <p class="passport-hint">{{ $t('bkPassportHint') }}</p>
            </div>
            <label class="consent"><input type="checkbox" v-model="f.consent"> <span>{{ $t('bkConsent') }}</span></label>
            <p class="form-err" v-if="error">{{ error }}</p>
            <button type="submit" class="btn-cta btn-submit" :disabled="busy">{{ busy ? $t('bkSending') : $t('bkSend') }}</button>
        </form>
    `,
    data() {
        const vn = d => new Date(Date.now() + 7 * 3600 * 1000 + d * 86400000).toISOString().slice(0, 10); // ngày theo giờ Việt Nam
        return {
            f: { name: '', contactType: 'whatsapp', phone: '', date: vn(1), time: '10:00', consent: false, website: '' },
            minDate: vn(0), maxDate: vn(90),
            passport: '', passportUrl: '', busy: false, done: false, error: ''
        };
    },
    computed: {
        via() { return this.f.contactType === 'zalo' ? 'Zalo' : 'WhatsApp'; }
    },
    methods: {
        async onFile(e) {
            const file = e.target.files && e.target.files[0];
            e.target.value = '';
            if (!file) return;
            try {
                const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
                const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
                const c = document.createElement('canvas');
                c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
                c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
                this.passport = c.toDataURL('image/jpeg', 0.82);
                this.passportUrl = this.passport;
                this.error = '';
            } catch (err) { this.passport = ''; this.passportUrl = ''; this.error = this.$t('bkErrPassport'); }
        },
        async submit() {
            const f = this.f;
            this.error = '';
            if (!f.name || !f.phone || !f.date || !f.time || !f.consent) { this.error = this.$t('bkErr'); return; }
            if (!this.passport) { this.error = this.$t('bkErrPassport'); return; }
            if (Date.parse(f.date + 'T' + f.time + ':00+07:00') <= Date.now()) { this.error = this.$t('bkErrTime'); return; }
            this.busy = true;
            try {
                const res = await fetch('/api/viewings', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(Object.assign({}, f, { lang: Korallia.i18n.lang.value, roomId: String(this.room.id), roomTitle: this.room.title, passport: this.passport }))
                });
                if (!res.ok) {
                    const d = await res.json().catch(() => ({}));
                    this.error = d.error === 'limit' ? this.$t('bkErrLimit') : d.error === 'datetime' ? this.$t('bkErrTime') : d.error === 'passport' ? this.$t('bkErrPassport') : this.$t('bkErr');
                    return;
                }
                // Báo email cho chủ nhà (không kèm passport)
                const fd = new FormData();
                fd.append('Ten_Phong', this.room.title); fd.append('Ten_Khach', f.name); fd.append('So_Dien_Thoai', f.phone + ' (' + this.via + ')');
                fd.append('Ngay_Xem', f.date); fd.append('Gio_Xem', f.time);
                fd.append('Ghi_Chu', 'Xem passport + duyet tai trang admin: /admin.html');
                fetch(Korallia.config.formAction, { method: 'POST', body: fd, headers: { Accept: 'application/json' } }).catch(() => {});
                this.done = true;
            } catch (err) { this.error = this.$t('bkErr'); } finally { this.busy = false; }
        }
    }
};
