/* POST /api/upload?path=bikes/<id>/<tên>.webp  (body = ảnh webp, header x-admin-password) -> { url } */
const { checkAuth, readRaw, put } = require('./_lib');

module.exports = async (req, res) => {
    try {
        if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
        if (!checkAuth(req)) return res.status(401).json({ error: 'Wrong password' });
        const path = String((req.query && req.query.path) || '');
        if (!/^bikes\/[a-z0-9-]{1,60}\/[a-z0-9-]{1,60}(-md|-thumb)?\.webp$/.test(path)) return res.status(400).json({ error: 'Bad path' });
        const buf = await readRaw(req, 4 * 1024 * 1024);
        // Kiểm tra đúng là file WebP (RIFF....WEBP)
        if (buf.length < 12 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return res.status(400).json({ error: 'Not a WebP image' });
        const blob = await put(path, buf, { access: 'public', contentType: 'image/webp', addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 31536000 });
        return res.status(200).json({ url: blob.url });
    } catch (e) {
        return res.status(500).json({ error: e.message || 'Server error' });
    }
};
