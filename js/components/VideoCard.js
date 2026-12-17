Korallia.components = Korallia.components || {};

/*
 * Thẻ video: chỉ hiện ảnh bìa, KHÔNG tải video cho tới khi người dùng bấm phát (preload="none").
 * Ảnh bìa cũng chỉ tải khi thẻ gần vào màn hình. Phát video này thì tự dừng video kia.
 */
Korallia.components.VideoCard = {
    props: { video: { type: Object, required: true } },
    template: `
        <figure class="video-card" :class="video.orientation">
            <video controls playsinline preload="none" :poster="visible ? video.poster : null"
                   :src="video.src" @play="onPlay" :aria-label="$t(video.captionKey)"></video>
            <figcaption>{{ $t(video.captionKey) }}</figcaption>
        </figure>
    `,
    data() { return { visible: false }; },
    methods: {
        onPlay(e) {
            document.querySelectorAll('.video-card video').forEach(v => { if (v !== e.target) v.pause(); });
        }
    },
    mounted() {
        if (!('IntersectionObserver' in window)) { this.visible = true; return; }
        this.io = new IntersectionObserver(entries => {
            if (entries.some(en => en.isIntersecting)) { this.visible = true; this.io.disconnect(); }
        }, { rootMargin: '400px' });
        this.io.observe(this.$el);
    },
    beforeUnmount() { if (this.io) this.io.disconnect(); }
};
