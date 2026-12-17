Korallia.components = Korallia.components || {};

Korallia.components.RoomModal = {
    props: { room: { type: Object, required: true } },
    emits: ['close'],
    template: `
        <div class="modal" @click.self="$emit('close')">
            <div class="modal-content" role="dialog" aria-modal="true" :aria-label="room.title">
                <div class="modal-header">
                    <h2>{{ room.title }}</h2>
                    <button type="button" class="close-btn" :aria-label="$t('close')" @click="$emit('close')">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="modal-gallery">
                        <img v-for="(img, i) in gallery" :key="img.src" :src="img.src" :srcset="img.srcset" :sizes="img.sizes"
                             :alt="room.title + ' - Korallia Da Nang - ' + (i + 1)" decoding="async" :loading="i === 0 ? 'eager' : 'lazy'"
                             class="zoomable" @click="zoom(i)">
                    </div>
                    <div class="modal-details">
                        <h3>{{ $t('price') }}{{ $t('priceContact') }}</h3>
                        <ul class="modal-features">
                            <li v-for="f in text.features" :key="f">{{ f }}</li>
                        </ul>
                        <p>{{ text.desc }}</p>
                    </div>
                </div>
                <div class="booking-form-container">
                    <h4>{{ $t('register') }}</h4>
                    <form :action="cfg.formAction" method="POST">
                        <input type="hidden" name="Ten_Phong" :value="room.title">
                        <div class="form-row">
                            <input type="text" name="Ten_Khach" :placeholder="$t('name')" required>
                            <input type="tel" name="So_Dien_Thoai" :placeholder="$t('phone')" required>
                        </div>
                        <button type="submit" class="btn-cta btn-submit">{{ $t('send') }}</button>
                    </form>
                    <p class="call-now">
                        {{ $t('call') }} <a :href="'tel:' + cfg.hotline">{{ cfg.hotline }}</a>
                    </p>
                    <div class="quick-contact">
                        <whatsapp-button :phone="cfg.whatsapp"></whatsapp-button>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() { return { cfg: Korallia.config }; },
    methods: {
        zoom(i) { Korallia.openLightbox(this.room.images, i); }
    },
    computed: {
        text() { return Korallia.i18n.roomText(this.room); },
        gallery() { return this.room.images.map((src, i) => Korallia.img.galleryAttrs(src, i)); }
    }
};
