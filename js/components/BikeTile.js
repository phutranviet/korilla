Korallia.components = Korallia.components || {};

/* Thẻ xe gọn trên lưới: ảnh đại diện + tên + giá. Bấm để mở chi tiết (BikeModal). */
Korallia.components.BikeTile = {
    props: {
        bike: { type: Object, required: true },
        priority: { type: Boolean, default: false }
    },
    emits: ['open'],
    template: `
        <article class="bike-tile" tabindex="0" role="button" :aria-label="bike.name" @click="$emit('open')" @keydown.enter.prevent="$emit('open')">
            <div class="tile-img">
                <img :src="cover" :alt="bike.name + ' for rent in Da Nang'" decoding="async"
                     :loading="priority ? 'eager' : 'lazy'" :fetchpriority="priority ? 'high' : null">
                <span class="tile-count" v-if="bike.images.length > 1">{{ bike.images.length }}</span>
            </div>
            <div class="tile-info">
                <div class="card-type">{{ text.type }}</div>
                <h2 class="tile-name">{{ bike.name }}</h2>
                <div class="tile-prices">
                    <div><span>{{ $t('perDay') }}</span><strong>{{ $money(bike.priceDay) }}</strong></div>
                    <div><span>{{ $t('perMonth') }}</span><strong>{{ $money(bike.priceMonth) }}</strong></div>
                </div>
                <span class="tile-more">{{ $t('bikeDetails') }} &rarr;</span>
            </div>
        </article>
    `,
    computed: {
        text() { return Korallia.i18n.roomText(this.bike); },
        cover() { return this.bike.images[0].replace(/\.webp$/, '-md.webp'); }
    }
};
