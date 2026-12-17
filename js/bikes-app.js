/* Trang thuê xe */
(function () {
    const K = window.Korilla;

    K.mountPage({
        data() {
            return { cfg: K.config, bikes: K.bikes, owner: K.bikes[0].owner };
        }
    });
})();
