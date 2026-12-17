Korilla.components = Korilla.components || {};

/* Nút WhatsApp màu xanh. Prop phone: số dạng 0xxx (tự đổi sang +84). */
Korilla.components.WhatsappButton = {
    props: { phone: { type: String, required: true } },
    template: `
        <a class="btn-wa" :href="href" target="_blank" rel="noopener">
            <svg viewBox="0 0 448 512" width="20" height="20" aria-hidden="true"><path :d="icon.path" fill="currentColor" /></svg>
            <span>WhatsApp</span>
        </a>
    `,
    computed: {
        href() { return Korilla.waLink(this.phone); },
        icon() { return Korilla.config.whatsappIcon; }
    }
};
