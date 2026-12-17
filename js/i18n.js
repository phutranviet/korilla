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

    /*
     * Giá lưu bằng VND. Tiếng Việt hiện nguyên VND; các ngôn ngữ khác hiện giá quy đổi gần đúng (~, làm tròn 2 chữ số có nghĩa)
     * sang USD/JPY/KRW/RUB/UAH. Tỉ giá lấy live từ open.er-api.com (cache 12 giờ), lỗi thì dùng tỉ giá dự phòng trong config.
     */
    const INTL = { vi: 'vi-VN', en: 'en-US', ja: 'ja-JP', ko: 'ko-KR', ru: 'ru-RU', uk: 'uk-UA' };
    const RATE_KEY = 'korallia-rates';
    const rates = ref(Object.assign({}, K.config.fallbackRates));

    (function loadRates() {
        try {
            const c = JSON.parse(localStorage.getItem(RATE_KEY) || 'null');
            if (c && c.rates) { Object.assign(rates.value, c.rates); if (Date.now() - c.at < 12 * 3600 * 1000) return; }
        } catch (e) { /* bỏ qua */ }
        const go = () => fetch('https://open.er-api.com/v6/latest/VND')
            .then(r => r.ok ? r.json() : null)
            .then(d => {
                if (!d || !d.rates) return;
                const next = {};
                Object.keys(K.config.fallbackRates).forEach(k => { if (d.rates[k] > 0) next[k] = d.rates[k]; });
                Object.assign(rates.value, next);
                try { localStorage.setItem(RATE_KEY, JSON.stringify({ at: Date.now(), rates: next })); } catch (e) { /* bỏ qua */ }
            }).catch(() => {});
        (window.requestIdleCallback || setTimeout)(go);
    })();

    const approx = n => { const p = Math.pow(10, Math.floor(Math.log10(n)) - 1); return Math.round(n / p) * p; };
    const fmt = (code, n) => new Intl.NumberFormat(INTL[lang.value] || 'en-US', { style: 'currency', currency: code, maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(n);

    function money(amount) {
        const code = K.config.currencies[lang.value] || 'USD';
        if (code === 'VND') return fmt('VND', amount);
        const rate = rates.value[code];
        return rate && amount > 0 ? '\u2248\u00A0' + fmt(code, approx(amount * rate)) : fmt('VND', amount);
    }

    /* Dòng phụ: giá gốc VND, chỉ hiện khi đang xem bằng ngôn ngữ khác tiếng Việt */
    function moneyNote(amount) {
        const code = K.config.currencies[lang.value] || 'USD';
        return code === 'VND' || !rates.value[code] ? '' : fmt('VND', amount);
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

    K.i18n = { lang, supported: SUPPORTED, t, money, moneyNote, roomText, setLang };
})();
