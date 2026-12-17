/* i18n tối giản: ngôn ngữ hiện tại là reactive, mọi template gọi $t('key') sẽ tự cập nhật khi đổi ngôn ngữ. */
(function () {
    const { ref } = Vue;
    const K = window.Korallia;

    const SUPPORTED = Object.keys(K.langNames);
    const DEFAULT_LANG = 'en';
    const STORAGE_KEY = 'korallia-lang';

    function readStored() {
        try { return localStorage.getItem(STORAGE_KEY) || localStorage.getItem('korilla-lang'); /* khóa cũ: giữ lựa chọn đã lưu */ } catch (e) { return null; }
    }

    const lang = ref(SUPPORTED.includes(readStored()) ? readStored() : DEFAULT_LANG);

    /* t('key') hoặc t('key', { name: 'Rich' }) để thay {name} trong chuỗi */
    function t(key, params) {
        const cur = K.locales[lang.value] || {};
        let str = cur[key] ?? K.locales[DEFAULT_LANG][key] ?? key;
        if (params) str = str.replace(/\{(\w+)\}/g, (m, k) => (k in params ? params[k] : m));
        return str;
    }

    /* Định dạng tiền VND theo ngôn ngữ hiện tại (120.000 ₫ / ₫120,000 ...) */
    const INTL = { vi: 'vi-VN', en: 'en-US', ja: 'ja-JP', ko: 'ko-KR', ru: 'ru-RU', uk: 'uk-UA' };
    function money(amount) {
        return new Intl.NumberFormat(INTL[lang.value] || 'en-US', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(amount);
    }

    /* Lấy phần chữ (type/desc/features) của phòng theo ngôn ngữ hiện tại, thiếu thì dùng English. */
    function roomText(item) {
        return item.text[lang.value] || item.text[DEFAULT_LANG];
    }

    function setLang(code) {
        if (!SUPPORTED.includes(code)) return;
        lang.value = code;
        document.documentElement.lang = code;
        try { localStorage.setItem(STORAGE_KEY, code); } catch (e) { /* bỏ qua */ }
    }

    document.documentElement.lang = lang.value;

    K.i18n = { lang, supported: SUPPORTED, t, money, roomText, setLang };
})();
