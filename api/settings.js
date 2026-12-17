/* Mã vào tòa nhà/thang máy/cầu thang dùng để soạn tin nhắn gửi khách xem phòng. Mã hóa khi lưu, chỉ admin đọc/ghi.
 *   GET /api/settings   POST /api/settings  (header x-admin-password) */
const { checkAuth, readRaw, putEnc, getEnc } = require('./_lib');

const PATH = 'data/settings.bin';
const FIELDS = ['elevator', 'door', 'stairs', 'note'];

module.exports = async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
        if (!['GET', 'POST'].includes(req.method)) return res.status(405).json({ error: 'Method not allowed' });
        if (!checkAuth(req)) return res.status(401).json({ error: 'Wrong password' });
        if (req.method === 'GET') {
            const raw = await getEnc(PATH);
            return res.status(200).json(raw ? JSON.parse(raw.toString('utf8')) : {});
        }
        const b = JSON.parse((await readRaw(req, 20000)).toString('utf8') || 'null') || {};
        const out = {};
        FIELDS.forEach(k => { out[k] = String(b[k] == null ? '' : b[k]).trim().slice(0, 300); });
        await putEnc(PATH, Buffer.from(JSON.stringify(out)));
        return res.status(200).json(out);
    } catch (e) {
        return res.status(500).json({ error: e.message || 'Server error' });
    }
};
