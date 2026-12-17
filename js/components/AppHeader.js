Korallia.components = Korallia.components || {};

/* Header dùng chung cho mọi trang. active: 'rooms' | 'bikes' */
Korallia.components.AppHeader = {
    props: { active: { type: String, default: 'rooms' } },
    template: `
        <header>
            <a class="logo" href="index.html">{{ cfg.brand }}</a>
            <nav class="main-nav">
                <a href="index.html" :class="{ active: active === 'rooms' }" :aria-current="active === 'rooms' ? 'page' : null">{{ $t('navRooms') }}</a>
                <a href="bikes.html" :class="{ active: active === 'bikes' }" :aria-current="active === 'bikes' ? 'page' : null">{{ $t('navBikes') }}</a>
            </nav>
            <div class="header-actions">
                <theme-toggle></theme-toggle>
                <lang-switcher></lang-switcher>
                <a href="#contact" class="btn-cta" id="contactBtn">{{ $t('contact') }}</a>
            </div>
        </header>
    `,
    data() { return { cfg: Korallia.config }; }
};
