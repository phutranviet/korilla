Korilla.components = Korilla.components || {};

/* Footer dùng chung. Slot mặc định: thêm dòng thông tin liên hệ riêng của từng trang. */
Korilla.components.AppFooter = {
    props: { whatsapp: { type: String, default: '' } },
    template: `
        <footer>
            <div class="footer-info">
                <h3>{{ cfg.brandFull }}</h3>
                <p id="contact">{{ $t('hotline') }}: <a class="footer-tel" :href="'tel:' + cfg.hotline">{{ cfg.hotline }}</a></p>
                <p>{{ $t('hotlineBike') }}: <a class="footer-tel" :href="'tel:' + cfg.bikeHotline">{{ cfg.bikeHotline }}</a></p>
                <p>Email: {{ cfg.email }}</p>
                <p>{{ $t('address') }}: {{ cfg.address[0] }}<br>{{ cfg.address[1] }}</p>
            </div>

            <social-links :whatsapp="whatsapp"></social-links>

            <p class="copyright">&copy; {{ cfg.brandFull }}. {{ $t('est', { year: cfg.foundedYear }) }} {{ $t('rights') }}</p>
        </footer>
    `,
    data() { return { cfg: Korilla.config }; }
};
