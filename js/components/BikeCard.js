Korallia.components = Korallia.components || {};

/* Thẻ xe cho thuê: gallery (ảnh chính + dải ảnh nhỏ, vuốt/phím mũi tên) + giá + nút gọi chủ xe */
Korallia.components.BikeCard = {
    props: {
        bike: { type: Object, required: true },
        priority: { type: Boolean, default: false } // xe đầu tiên: tải ảnh chính ngay
    },
    template: `
        <article class="bike-card">
            <div class="bike-gallery">
                <div class="bike-stage" tabindex="0" @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)"
                     @touchstart.passive="touchStart" @touchend.passive="touchEnd">
                    <img class="bike-bg" :src="md(bike.images[index])" alt="" aria-hidden="true">
                    <img class="bike-main zoomable" :src="md(bike.images[index])" :alt="bike.name + ' for rent in Da Nang - ' + (index + 1)" decoding="async" @click="zoom"
                         :loading="priority && index === 0 ? 'eager' : 'lazy'" :fetchpriority="priority && index === 0 ? 'high' : null">
                    <button type="button" class="bike-nav prev" :aria-label="$t('prev')" @click="step(-1)">&#8249;</button>
                    <button type="button" class="bike-nav next" :aria-label="$t('next')" @click="step(1)">&#8250;</button>
                    <span class="bike-counter">{{ index + 1 }} / {{ bike.images.length }}</span>
                </div>
                <div class="bike-thumbs" ref="thumbs">
                    <button v-for="(img, i) in bike.images" :key="img" type="button" class="bike-thumb"
                            :class="{ active: i === index }" :aria-label="bike.name + ' ' + (i + 1)" @click="go(i)">
                        <img :src="thumb(img)" alt="" loading="lazy" decoding="async">
                    </button>
                </div>
            </div>

            <div class="bike-info">
                <div class="card-type">{{ text.type }}</div>
                <h2 class="bike-name">{{ bike.name }}</h2>
                <p class="bike-desc">{{ text.desc }}</p>
                <ul class="modal-features">
                    <li v-for="f in text.features" :key="f">{{ f }}</li>
                </ul>

                <div class="price-grid">
                    <div class="price-box">
                        <span class="price-label">{{ $t('perDay') }}</span>
                        <strong class="price-value">{{ $money(bike.priceDay) }}</strong>
                        <small class="price-note" v-if="$moneyNote(bike.priceDay)">{{ $moneyNote(bike.priceDay) }}</small>
                    </div>
                    <div class="price-box">
                        <span class="price-label">{{ $t('perMonth') }}</span>
                        <strong class="price-value">{{ $money(bike.priceMonth) }}</strong>
                        <small class="price-note" v-if="$moneyNote(bike.priceMonth)">{{ $moneyNote(bike.priceMonth) }}</small>
                    </div>
                </div>

                <p class="bike-owner">{{ $t('owner') }}: <strong>{{ bike.owner.name }}</strong></p>
                <div class="contact-row">
                    <a class="btn-cta btn-call" :href="'tel:' + bike.owner.phone">
                        {{ $t('callOwner', { name: bike.owner.name }) }} &middot; {{ bike.owner.phone }}
                    </a>
                    <whatsapp-button :phone="bike.owner.whatsapp"></whatsapp-button>
                </div>
            </div>
        </article>
    `,
    data() { return { index: 0, touchX: null }; },
    computed: {
        text() { return Korallia.i18n.roomText(this.bike); }
    },
    methods: {
        md(src) { return src.replace(/\.webp$/, '-md.webp'); },
        thumb(src) { return src.replace(/\.webp$/, '-thumb.webp'); },
        zoom() { Korallia.openLightbox(this.bike.images, this.index, i => this.go(i)); },
        go(i) {
            const n = this.bike.images.length;
            this.index = (i + n) % n;
        },
        step(d) { this.go(this.index + d); },
        touchStart(e) { this.touchX = e.changedTouches[0].clientX; },
        touchEnd(e) {
            if (this.touchX === null) return;
            const dx = e.changedTouches[0].clientX - this.touchX;
            this.touchX = null;
            if (Math.abs(dx) > 40) this.step(dx < 0 ? 1 : -1);
        }
    },
    watch: {
        index(i) {
            // Tải trước ảnh kế bên cho mượt, và cuộn dải ảnh nhỏ tới ảnh đang chọn
            const n = this.bike.images.length;
            [i + 1, i - 1].forEach(k => { new Image().src = this.md(this.bike.images[(k + n) % n]); });
            this.$nextTick(() => {
                const el = this.$refs.thumbs && this.$refs.thumbs.children[i];
                if (el) el.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
            });
        }
    }
};
