/* POST /api/login (header x-admin-password) -> 200 nếu đúng mật khẩu */
const { checkAuth } = require('./_lib');

module.exports = (req, res) => {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (!process.env.ADMIN_PASSWORD) return res.status(500).json({ error: 'ADMIN_PASSWORD is not set on the server' });
    return checkAuth(req) ? res.status(200).json({ ok: true }) : res.status(401).json({ error: 'Wrong password' });
};
