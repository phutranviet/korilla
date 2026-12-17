Korilla.components = Korilla.components || {};

Korilla.components.LangSwitcher = {
    template: `
        <select class="lang-select" :value="lang" :aria-label="$t('language')" @change="onChange">
            <option v-for="code in codes" :key="code" :value="code">{{ names[code] }}</option>
        </select>
    `,
    data() {
        return { names: Korilla.langNames, codes: Korilla.i18n.supported };
    },
    computed: {
        lang() { return Korilla.i18n.lang.value; }
    },
    methods: {
        onChange(e) { Korilla.i18n.setLang(e.target.value); }
    }
};
