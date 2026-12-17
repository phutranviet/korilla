/* GET /api/bikes  -> danh sách xe (công khai)   |   POST /api/bikes -> lưu danh sách xe (cần mật khẩu admin) */
const { checkAuth, readBikes, writeBikes, sanitizeBike, deleteUnusedImages, readRaw } = require('./_lib');

module.exports = async (req, res) => {
    try {
        if (req.method === 'GET') {
            const bikes = await readBikes();
            res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=300');
            return res.status(200).json(Array.isArray(bikes) ? bikes : []);
        }
        if (req.method === 'POST') {
            if (!checkAuth(req)) return res.status(401).json({ error: 'Wrong password' });
            const body = JSON.parse((await readRaw(req, 1024 * 1024)).toString('utf8') || 'null');
            if (!Array.isArray(body) || !body.length || body.length > 100) return res.status(400).json({ error: 'Need 1-100 bikes' });
            const bikes = body.map(sanitizeBike);
            if (new Set(bikes.map(b => b.id)).size !== bikes.length) return res.status(400).json({ error: 'Duplicate bike id' });
            const old = await readBikes().catch(() => null);
            await writeBikes(bikes);
            await deleteUnusedImages(old, bikes);
            res.setHeader('Cache-Control', 'no-store');
            return res.status(200).json({ ok: true, bikes });
        }
        res.setHeader('Allow', 'GET, POST');
        return res.status(405).json({ error: 'Method not allowed' });
    } catch (e) {
        return res.status(e.message && e.message.startsWith('Invalid') ? 400 : 500).json({ error: e.message || 'Server error' });
    }
};
