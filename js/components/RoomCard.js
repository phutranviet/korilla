Korallia.components = Korallia.components || {};

Korallia.components.RoomCard = {
    props: {
        room: { type: Object, required: true },
        priority: { type: Boolean, default: false } // card đầu tiên: tải ngay, ưu tiên cao
    },
    emits: ['open', 'warm'],
    template: `
        <div class="room-card" @click="$emit('open', room.id)"
             @pointerenter="$emit('warm', room)" @touchstart.passive="$emit('warm', room)" @focusin="$emit('warm', room)">
            <img class="card-img" :alt="room.title + ' - ' + text.type + ' - Korallia Da Nang'" decoding="async"
                 :src="img.src" :srcset="img.srcset" :sizes="img.sizes"
                 :loading="priority ? 'eager' : 'lazy'" :fetchpriority="priority ? 'high' : null">
            <div class="card-info">
                <div class="card-type">{{ text.type }}</div>
                <h3 class="card-title">{{ room.title }}</h3>
                <button type="button" class="card-btn">{{ $t('detail') }}</button>
            </div>
        </div>
    `,
    computed: {
        text() { return Korallia.i18n.roomText(this.room); },
        img() { return Korallia.img.cardAttrs(this.room.thumbnail); }
    }
};
