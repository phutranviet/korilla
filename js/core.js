/* Khởi tạo Vue app dùng chung cho mọi trang: gắn $t/$money và đăng ký component toàn cục. */
(function () {
    const K = window.Korallia;
    const REGISTER = {
        'app-header': 'AppHeader',
        'app-footer': 'AppFooter',
        'lang-switcher': 'LangSwitcher',
        'theme-toggle': 'ThemeToggle',
        'social-links': 'SocialLinks',
        'room-card': 'RoomCard',
        'room-modal': 'RoomModal',
        'booking-form': 'BookingForm',
        'bike-card': 'BikeCard',
        'bike-tile': 'BikeTile',
        'bike-modal': 'BikeModal',
        'whatsapp-button': 'WhatsappButton',
        lightbox: 'Lightbox',
        'video-card': 'VideoCard'
    };

    K.mountPage = function (options) {
        const app = Vue.createApp(options);
        app.config.globalProperties.$t = K.i18n.t;
        app.config.globalProperties.$money = K.i18n.money;
        app.config.globalProperties.$moneyNote = K.i18n.moneyNote;
        Object.entries(REGISTER).forEach(([tag, name]) => {
            if (K.components[name]) app.component(tag, K.components[name]);
        });
        return app.mount('#app');
    };
})();
