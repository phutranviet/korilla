Korallia.components = Korallia.components || {};

Korallia.components.LangSwitcher = {
    template: `
        <select class="lang-select" :value="lang" :aria-label="$t('language')" @change="onChange">
            <option v-for="code in codes" :key="code" :value="code">{{ names[code] }}</option>
        </select>
    `,
    data() {
        return { names: Korallia.langNames, codes: Korallia.i18n.supported };
    },
    computed: {
        lang() { return Korallia.i18n.lang.value; }
    },
    methods: {
        onChange(e) { Korallia.i18n.setLang(e.target.value); }
    }
};
