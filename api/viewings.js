/*
 * Lịch xem phòng (dữ liệu nhạy cảm: tên, SĐT, passport) - mọi thứ được mã hóa trước khi lưu.
 *   POST   /api/viewings                 (công khai) khách đặt lịch + gửi ảnh passport
 *   GET    /api/viewings                 (admin) danh sách lịch
 *   GET    /api/viewings?passport=<id>   (admin) ảnh passport đã giải mã
 *   PATCH  /api/viewings                 (admin) {id, status, adminNote}
 *   DELETE /api/viewings?id=<id>         (admin) xóa lịch + passport
 */
const crypto = require('crypto');
const { checkAuth, readRaw, putEnc, getEnc, listEnc, delPaths, notify } = require('./_lib');

const LANGS = ['vi', 'en', 'ja', 'ko', 'ru', 'uk'];
const STATUSES = ['pending', 'approved', 'rejected', 'done'];
const RETENTION_DAYS = 30; // xóa lịch + passport sau số ngày này kể từ ngày xem
const MAX_PASSPORT = 3 * 1024 * 1024;

const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
const vnNow = () => new Date(Date.now() + 7 * 3600 * 1000);
const viewMs = r => Date.parse(r.date + 'T' + r.time + ':00+07:00');

function imageType(buf) {
    if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8) return 'image/jpeg';
    if (buf.length > 12 && buf.toString('ascii', 1, 4) === 'PNG') return 'image/png';
    if (buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
    return null;
}

async function loadAll() {
    const rows = (await listEnc('viewings/')).filter(Boolean).map(b => JSON.parse(b.toString('utf8')));
    // Dọn dữ liệu quá hạn lưu trữ (passport là dữ liệu nhạy cảm, không giữ lâu hơn cần thiết)
    const limit = Date.now() - RETENTION_DAYS * 86400000;
    const old = rows.filter(r => viewMs(r) < limit);
    if (old.length) await delPaths(old.flatMap(r => ['viewings/' + r.id + '.bin', 'vpass/' + r.id + '.bin'])).catch(() => {});
    return rows.filter(r => !old.includes(r));
}

async function create(req, res) {
    const b = JSON.parse((await readRaw(req, 4.3 * 1024 * 1024)).toString('utf8') || 'null') || {};
    if (b.website) return res.status(200).json({ ok: true }); // ô ẩn dành cho bot: giả vờ thành công
    const phone = String(b.phone || '').replace(/[^\d+]/g, '');
    const digits = phone.replace(/\D/g, '');
    const rec = {
        id: crypto.randomBytes(16).toString('hex'),
        createdAt: new Date().toISOString(),
        status: 'pending',
        name: str(b.name, 80),
        contactType: b.contactType === 'zalo' ? 'zalo' : 'whatsapp',
        phone,
        lang: LANGS.includes(b.lang) ? b.lang : 'en',
        roomId: str(b.roomId, 20),
        roomTitle: str(b.roomTitle, 80),
        date: str(b.date, 10),
        time: str(b.time, 5),
        note: str(b.note, 300),
        adminNote: ''
    };
    if (!rec.name) return res.status(400).json({ error: 'name' });
    if (digits.length < 8 || digits.length > 15) return res.status(400).json({ error: 'phone' });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(rec.date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(rec.time)) return res.status(400).json({ error: 'datetime' });
    const at = viewMs(rec);
    if (!(at > Date.now()) || at > Date.now() + 90 * 86400000) return res.status(400).json({ error: 'datetime' });
    if (b.consent !== true) return res.status(400).json({ error: 'consent' });

    const m = /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(b.passport || ''));
    const img = m ? Buffer.from(m[1], 'base64') : null;
    if (!img || !imageType(img) || img.length > MAX_PASSPORT) return res.status(400).json({ error: 'passport' });

    // Chống spam: tối đa 3 lịch đang chờ cho 1 số điện thoại, 300 lịch cho cả hệ thống
    const all = await loadAll();
    if (all.length >= 300 || all.filter(r => r.phone === rec.phone && r.status === 'pending').length >= 3) return res.status(429).json({ error: 'limit' });

    await putEnc('vpass/' + rec.id + '.bin', img);
    await putEnc('viewings/' + rec.id + '.bin', Buffer.from(JSON.stringify(rec)));
    const when = rec.date.split('-').reverse().join('/') + ' ' + rec.time;
    await notify('Lịch xem phòng mới\n' + rec.name + ' (' + (rec.contactType === 'zalo' ? 'Zalo' : 'WhatsApp') + ')\n' + (rec.roomTitle || 'Phòng') + '\n' + when, 'https://' + (req.headers.host || 'korallia-apartment.vercel.app') + '/admin.html').catch(() => {});
    return res.status(200).json({ ok: true });
}

module.exports = async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
        if (req.method === 'POST') return await create(req, res);
        if (!['GET', 'PATCH', 'DELETE'].includes(req.method)) return res.status(405).json({ error: 'Method not allowed' });
        if (!checkAuth(req)) return res.status(401).json({ error: 'Wrong password' });
        const q = req.query || {};
        const idOk = v => /^[a-f0-9]{32}$/.test(String(v || ''));

        if (req.method === 'GET' && q.passport) {
            if (!idOk(q.passport)) return res.status(400).json({ error: 'Bad id' });
            const img = await getEnc('vpass/' + q.passport + '.bin');
            if (!img) return res.status(404).json({ error: 'Not found' });
            res.setHeader('Content-Type', imageType(img) || 'application/octet-stream');
            return res.status(200).send(img);
        }
        if (req.method === 'GET') {
            const rows = await loadAll();
            rows.sort((a, b) => viewMs(a) - viewMs(b));
            return res.status(200).json(rows);
        }
        if (req.method === 'PATCH') {
            const b = JSON.parse((await readRaw(req, 20000)).toString('utf8') || 'null') || {};
            if (!idOk(b.id) || !STATUSES.includes(b.status)) return res.status(400).json({ error: 'Bad request' });
            const raw = await getEnc('viewings/' + b.id + '.bin');
            if (!raw) return res.status(404).json({ error: 'Not found' });
            const rec = JSON.parse(raw.toString('utf8'));
            rec.status = b.status;
            rec.adminNote = str(b.adminNote, 500);
            await putEnc('viewings/' + rec.id + '.bin', Buffer.from(JSON.stringify(rec)));
            return res.status(200).json(rec);
        }
        if (!idOk(q.id)) return res.status(400).json({ error: 'Bad id' });
        await delPaths(['viewings/' + q.id + '.bin', 'vpass/' + q.id + '.bin']);
        return res.status(200).json({ ok: true });
    } catch (e) {
        return res.status(500).json({ error: e.message || 'Server error' });
    }
};
