Korallia.components = Korallia.components || {};

/*
 * Nút chuyển sáng/tối. Theme ban đầu do script nhỏ trong <head> đặt (lưu trong localStorage, nếu chưa chọn thì theo hệ thống).
 * Khi người dùng chưa tự chọn, đổi theme của điện thoại/máy tính sẽ được theo dõi và áp dụng ngay.
 */
(function () {
    const KEY = 'korallia-theme';
    const read = () => { try { return localStorage.getItem(KEY) || localStorage.getItem('korilla-theme'); /* khóa cũ */ } catch (e) { return null; } };
    const root = document.documentElement;

    Korallia.components.ThemeToggle = {
        template: `
            <button type="button" class="theme-toggle" :aria-label="label" :title="label" @click="toggle">
                <svg v-if="theme === 'dark'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="4.5" />
                    <path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
                </svg>
                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
                </svg>
            </button>
        `,
        data() { return { theme: root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light' }; },
        computed: {
            label() { return this.$t(this.theme === 'dark' ? 'toLight' : 'toDark'); }
        },
        methods: {
            apply(theme) {
                this.theme = theme;
                root.setAttribute('data-theme', theme);
            },
            toggle() {
                const next = this.theme === 'dark' ? 'light' : 'dark';
                this.apply(next);
                try { localStorage.setItem(KEY, next); } catch (e) { /* bỏ qua */ }
            }
        },
        mounted() {
            this.mq = window.matchMedia('(prefers-color-scheme: dark)');
            this.onSystem = e => { if (!read()) this.apply(e.matches ? 'dark' : 'light'); };
            this.mq.addEventListener('change', this.onSystem);
        },
        beforeUnmount() {
            this.mq.removeEventListener('change', this.onSystem);
        }
    };
})();
