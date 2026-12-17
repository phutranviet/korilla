/* Trang thuê xe */
(function () {
    const K = window.Korallia;

    K.loadBikes().then(() => K.mountPage({
        data() {
            return { cfg: K.config, bikes: K.bikes, owner: K.bikes[0].owner };
        }
    }));
})();
