Korallia.components = Korallia.components || {};

/* Icon mạng xã hội. Prop whatsapp: số WhatsApp hiển thị (mặc định = số căn hộ; trang xe truyền số chủ xe). */
Korallia.components.SocialLinks = {
    props: { whatsapp: { type: String, default: '' } },
    template: `
        <div class="social-list">
            <a v-for="s in links" :key="s.key" :href="s.href" :class="['social-link', s.key]"
               :aria-label="s.label" target="_blank" rel="noopener">
                <svg v-if="s.key === 'zalo'" width="20" height="20" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18.3333 21.6667H81.6667C86.269 21.6667 90 25.3976 90 30V70C90 74.6024 86.269 78.3333 81.6667 78.3333H56.6667L45 90V78.3333H18.3333C13.731 78.3333 10 74.6024 10 70V30C10 25.3976 13.731 21.6667 18.3333 21.6667Z"
                          stroke="white" stroke-width="8" />
                    <text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" fill="white"
                          font-family="Arial, sans-serif" font-weight="bold" font-size="35">Zalo</text>
                </svg>
                <svg v-else class="social-icon" :viewBox="s.icon.viewBox" aria-hidden="true"><path :d="s.icon.path" fill="currentColor" /></svg>
            </a>
        </div>
    `,
    computed: {
        links() {
            const cfg = Korallia.config;
            const wa = {
                key: 'wa', label: 'WhatsApp',
                href: Korallia.waLink(this.whatsapp || cfg.whatsapp),
                icon: cfg.whatsappIcon
            };
            return [...cfg.social, wa];
        }
    }
};
