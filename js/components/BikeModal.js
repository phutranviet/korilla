Korallia.components = Korallia.components || {};

/* Cửa sổ chi tiết xe: bọc BikeCard (gallery + giá + nút gọi) trong modal */
Korallia.components.BikeModal = {
    props: { bike: { type: Object, required: true } },
    emits: ['close'],
    template: `
        <div class="modal" @click.self="$emit('close')">
            <div class="modal-content bike-modal" role="dialog" aria-modal="true" :aria-label="bike.name">
                <button type="button" class="close-btn bike-modal-close" :aria-label="$t('close')" @click="$emit('close')">&times;</button>
                <div class="bike-modal-body">
                    <bike-card :bike="bike" :priority="true"></bike-card>
                </div>
            </div>
        </div>
    `
};
