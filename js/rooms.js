/* Dữ liệu phòng. Ảnh + tên phòng dùng chung, phần chữ (type/desc/features) theo từng ngôn ngữ. */
window.Korallia = window.Korallia || {};

Korallia.rooms = [
    {
        id: 1,
        title: 'Korallia Penthouse',
        thumbnail: './images/apartments/korallia-apartment-danang-penh.webp',
        images: [
            './images/apartments/korallia-apartment-danang-penhBR.webp',
            './images/apartments/korallia-apartment-danang-penhBathR.webp',
            './images/apartments/korallia-apartment-danang-penhLVR.webp'
        ],
        text: {
            vi: {
                type: 'Penthouse',
                desc: 'Căn Penthouse với tầm nhìn toàn cảnh thành phố Đà\u00A0Nẵng.',
                features: ['2 Phòng ngủ', '84m2', 'Ban công', 'BBQ', 'Full nội thất']
            },
            en: {
                type: 'Penthouse',
                desc: 'Luxury penthouse with panoramic views of Da\u00A0Nang City.',
                features: ['2 Bedrooms', '84m²', 'Balcony', 'BBQ Area', 'Fully Furnished']
            },
            ja: {
                type: 'ペントハウス',
                desc: 'ダナン市街を一望できるパノラマビューの高級ペントハウス。',
                features: ['ベッドルーム2室', '84m²', 'バルコニー', 'BBQエリア', '家具完備']
            },
            ko: {
                type: '펜트하우스',
                desc: '다낭 시내가 한눈에 내려다보이는 파노라마 뷰의 럭셔리 펜트하우스.',
                features: ['침실 2개', '84m²', '발코니', 'BBQ 공간', '풀옵션']
            },
            ru: {
                type: 'Пентхаус',
                desc: 'Роскошный пентхаус с панорамным видом на город Дананг.',
                features: ['2 спальни', '84 м²', 'Балкон', 'Зона барбекю', 'Полностью меблирован']
            },
            uk: {
                type: 'Пентхаус',
                desc: 'Розкішний пентхаус із панорамним видом на місто Дананг.',
                features: ['2 спальні', '84 м²', 'Балкон', 'Зона барбекю', 'Повністю мебльовано']
            }
        }
    },
    {
        id: 2,
        title: 'Studio Modern Art',
        thumbnail: './images/apartments/korallia-apartment-danang-1PN.webp',
        images: [
            './images/apartments/korallia-apartment-danang-1PNLiv.webp',
            './images/apartments/korallia-apartment-danang-1PNBR.webp',
            './images/apartments/korallia-apartment-danang-1PNBalcony.webp'
        ],
        text: {
            vi: {
                type: 'Luxury Studio',
                desc: 'Căn hộ Studio thiết kế theo phong cách tối giản. Đầy đủ tiện nghi bếp, máy giặt sấy. An ninh 24/7.',
                features: ['1 Phòng ngủ', '28m2', 'Ban công', 'BBQ', 'Full nội thất']
            },
            en: {
                type: 'Premium Studio',
                desc: 'Modern minimalist studio apartment with kitchen, washer and dryer. 24/7 security.',
                features: ['1 Bedroom', '28m²', 'Balcony', 'BBQ Area', 'Fully Furnished']
            },
            ja: {
                type: 'プレミアムスタジオ',
                desc: 'ミニマルなデザインのモダンなスタジオアパートメント。キッチン、洗濯乾燥機を完備。24時間セキュリティ。',
                features: ['ベッドルーム1室', '28m²', 'バルコニー', 'BBQエリア', '家具完備']
            },
            ko: {
                type: '프리미엄 스튜디오',
                desc: '주방, 세탁기와 건조기를 갖춘 모던하고 미니멀한 스튜디오 아파트. 24시간 보안.',
                features: ['침실 1개', '28m²', '발코니', 'BBQ 공간', '풀옵션']
            },
            ru: {
                type: 'Премиум-студия',
                desc: 'Современная минималистичная студия с кухней, стиральной и сушильной машинами. Круглосуточная охрана.',
                features: ['1 спальня', '28 м²', 'Балкон', 'Зона барбекю', 'Полностью меблирована']
            },
            uk: {
                type: 'Преміум-студія',
                desc: 'Сучасна мінімалістична студія з кухнею, пральною та сушильною машинами. Цілодобова охорона.',
                features: ['1 спальня', '28 м²', 'Балкон', 'Зона барбекю', 'Повністю мебльована']
            }
        }
    },
    {
        id: 3,
        title: 'Green Life Apartment',
        thumbnail: './images/apartments/korallia-apartment-danang-2PN1.webp',
        images: [
            './images/apartments/korallia-apartment-danang-1PNLVR.webp',
            './images/apartments/korallia-apartment-danang-2PN.webp',
            './images/apartments/korallia-apartment-danang-2PNBal.webp'
        ],
        text: {
            vi: {
                type: 'Deluxe Two-Bedroom Apartment',
                desc: 'Không gian xanh mát, yên tĩnh. Phù hợp cho mọi gia đình. Trung tâm thành phố gần trường và siêu thị.',
                features: ['2 Phòng ngủ', '38m2', 'Ban công', 'BBQ', 'Full nội thất']
            },
            en: {
                type: '2 Bedroom Apartment',
                desc: 'Quiet green living space near schools and supermarkets.',
                features: ['2 Bedrooms', '38m²', 'Balcony', 'BBQ Area', 'Fully Furnished']
            },
            ja: {
                type: '2ベッドルームアパートメント',
                desc: '緑豊かで静かな住空間。学校やスーパーマーケットに近い立地。',
                features: ['ベッドルーム2室', '38m²', 'バルコニー', 'BBQエリア', '家具完備']
            },
            ko: {
                type: '침실 2개 아파트',
                desc: '학교와 슈퍼마켓 근처의 조용하고 푸른 주거 공간.',
                features: ['침실 2개', '38m²', '발코니', 'BBQ 공간', '풀옵션']
            },
            ru: {
                type: 'Апартаменты с 2 спальнями',
                desc: 'Тихое зелёное пространство рядом со школами и супермаркетами.',
                features: ['2 спальни', '38 м²', 'Балкон', 'Зона барбекю', 'Полностью меблированы']
            },
            uk: {
                type: 'Апартаменти з 2 спальнями',
                desc: 'Тиха зелена територія поруч зі школами та супермаркетами.',
                features: ['2 спальні', '38 м²', 'Балкон', 'Зона барбекю', 'Повністю мебльовані']
            }
        }
    }
];
