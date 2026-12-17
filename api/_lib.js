/* Hàm dùng chung cho API: đăng nhập admin, đọc/ghi danh sách xe trong Vercel Blob, làm sạch dữ liệu. */
const crypto = require('crypto');
const { put, list, del } = require('@vercel/blob');

const DATA_PATH = 'data/bikes.json';
const LANGS = ['vi', 'en', 'ja', 'ko', 'ru', 'uk'];

function checkAuth(req) {
    const given = String(req.headers['x-admin-password'] || '');
    const expected = String(process.env.ADMIN_PASSWORD || '');
    if (!expected) return false;
    // So sánh qua hash để độ dài khác nhau vẫn an toàn (timing-safe)
    const a = crypto.createHash('sha256').update(given).digest();
    const b = crypto.createHash('sha256').update(expected).digest();
    return crypto.timingSafeEqual(a, b);
}

async function readBikes() {
    const { blobs } = await list({ prefix: DATA_PATH, limit: 1 });
    const b = blobs.find(x => x.pathname === DATA_PATH);
    if (!b) return null;
    const res = await fetch(b.url + '?v=' + new Date(b.uploadedAt).getTime());
    if (!res.ok) throw new Error('Cannot read bikes.json: ' + res.status);
    return res.json();
}

async function writeBikes(bikes) {
    await put(DATA_PATH, JSON.stringify(bikes), {
        access: 'public',
        contentType: 'application/json',
        addRandomSuffix: false,
        allowOverwrite: true,
        cacheControlMaxAge: 60
    });
}

const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
const num = v => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= 0 ? n : 0; };
const isBlobUrl = u => /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i.test(u);
const isImg = u => typeof u === 'string' && u.length < 500 && (isBlobUrl(u) || /^\.\/images\/bikes\/[\w.-]+\.webp$/.test(u)) && /\.webp$/.test(u);

/* Chỉ giữ các trường hợp lệ, cắt độ dài: không tin dữ liệu gửi lên */
function sanitizeBike(b, i) {
    if (!b || typeof b !== 'object') throw new Error('Invalid bike #' + (i + 1));
    const id = str(b.id, 60).toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/^-+|-+$/g, '') || ('bike-' + Date.now() + '-' + i);
    const name = str(b.name, 80);
    if (!name) throw new Error('Bike #' + (i + 1) + ' needs a name');
    const images = (Array.isArray(b.images) ? b.images : []).filter(isImg).slice(0, 30);
    if (!images.length) throw new Error('"' + name + '" needs at least one photo');
    const owner = b.owner || {};
    const text = {};
    LANGS.forEach(l => {
        const t = b.text && b.text[l];
        if (!t) return;
        const features = (Array.isArray(t.features) ? t.features : []).map(f => str(f, 120)).filter(Boolean).slice(0, 12);
        const clean = { type: str(t.type, 60), desc: str(t.desc, 600), features };
        if (clean.type || clean.desc || features.length) text[l] = clean;
    });
    if (!text.en && !text.vi) throw new Error('"' + name + '" needs a description (English or Vietnamese)');
    if (!text.en) text.en = text.vi; // ngôn ngữ mặc định của site là en
    const phone = str(owner.phone, 20);
    return {
        id, name,
        priceDay: num(b.priceDay),
        priceMonth: num(b.priceMonth),
        owner: { name: str(owner.name, 60), phone, whatsapp: str(owner.whatsapp || phone, 20) },
        images, text
    };
}

/* Xóa khỏi Blob các ảnh (3 cỡ) không còn được dùng */
async function deleteUnusedImages(oldBikes, newBikes) {
    const used = new Set();
    newBikes.forEach(b => b.images.forEach(u => used.add(u)));
    const gone = [];
    (oldBikes || []).forEach(b => (b.images || []).forEach(u => {
        if (isBlobUrl(u) && !used.has(u)) gone.push(u, u.replace(/\.webp$/, '-md.webp'), u.replace(/\.webp$/, '-thumb.webp'));
    }));
    if (gone.length) await del(gone).catch(() => {});
}

function readRaw(req, limit) {
    return new Promise((resolve, reject) => {
        const chunks = []; let size = 0;
        req.on('data', c => { size += c.length; if (size > limit) { reject(new Error('Too large')); req.destroy(); } else chunks.push(c); });
        req.on('end', () => resolve(Buffer.concat(chunks)));
        req.on('error', reject);
    });
}

/* ===== Dữ liệu riêng tư (lịch xem phòng, passport, mã cửa): mã hóa AES-256-GCM bằng DATA_KEY trước khi lưu vào Blob ===== */
function dataKey() {
    const k = Buffer.from(String(process.env.DATA_KEY || ''), 'base64');
    if (k.length !== 32) throw new Error('DATA_KEY is not configured on the server');
    return k;
}
function encrypt(buf) {
    const iv = crypto.randomBytes(12);
    const c = crypto.createCipheriv('aes-256-gcm', dataKey(), iv);
    const ct = Buffer.concat([c.update(buf), c.final()]);
    return Buffer.concat([iv, c.getAuthTag(), ct]);
}
function decrypt(buf) {
    const d = crypto.createDecipheriv('aes-256-gcm', dataKey(), buf.subarray(0, 12));
    d.setAuthTag(buf.subarray(12, 28));
    return Buffer.concat([d.update(buf.subarray(28)), d.final()]);
}
async function putEnc(path, buf) {
    await put(path, encrypt(buf), { access: 'public', contentType: 'application/octet-stream', addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60 });
}
async function fetchBlob(b) {
    const r = await fetch(b.url + '?v=' + new Date(b.uploadedAt).getTime());
    if (!r.ok) throw new Error('Cannot read ' + b.pathname + ': ' + r.status);
    return decrypt(Buffer.from(await r.arrayBuffer()));
}
async function getEnc(path) {
    const { blobs } = await list({ prefix: path, limit: 1 });
    const b = blobs.find(x => x.pathname === path);
    return b ? fetchBlob(b) : null;
}
async function listEnc(prefix) {
    const { blobs } = await list({ prefix, limit: 1000 });
    return Promise.all(blobs.map(async b => { try { return await fetchBlob(b); } catch (e) { return null; } }));
}
async function delPaths(paths) {
    const urls = [];
    for (const p of paths) {
        const { blobs } = await list({ prefix: p, limit: 1 });
        blobs.filter(b => b.pathname === p).forEach(b => urls.push(b.url));
    }
    if (urls.length) await del(urls);
}

/*
 * Báo cho chủ nhà khi có lịch xem phòng mới. Mỗi kênh tự bật khi có biến môi trường tương ứng (không có thì bỏ qua):
 *   Telegram:  TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID
 *   WhatsApp:  CALLMEBOT_PHONE + CALLMEBOT_APIKEY   (dịch vụ CallMeBot, không chính thức)
 *   ntfy.sh:   NTFY_TOPIC                           (app ntfy trên điện thoại)
 * Không bao giờ gửi ảnh passport hay số điện thoại khách qua các kênh này.
 */
async function notify(text, link) {
    const e = process.env, jobs = [];
    const body = text + (link ? '\n' + link : '');
    if (e.TELEGRAM_BOT_TOKEN && e.TELEGRAM_CHAT_ID) jobs.push(fetch('https://api.telegram.org/bot' + e.TELEGRAM_BOT_TOKEN + '/sendMessage', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: e.TELEGRAM_CHAT_ID, text: body, disable_web_page_preview: true })
    }));
    if (e.CALLMEBOT_PHONE && e.CALLMEBOT_APIKEY) jobs.push(fetch('https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(e.CALLMEBOT_PHONE) + '&text=' + encodeURIComponent(body) + '&apikey=' + encodeURIComponent(e.CALLMEBOT_APIKEY)));
    if (e.NTFY_TOPIC) jobs.push(fetch('https://ntfy.sh/' + encodeURIComponent(e.NTFY_TOPIC), { method: 'POST', body: text, headers: Object.assign({ Title: 'New viewing request' }, link ? { Click: link } : {}) }));
    // Chờ tối đa 5 giây, lỗi một kênh không ảnh hưởng việc lưu lịch của khách
    await Promise.race([Promise.allSettled(jobs), new Promise(r => setTimeout(r, 5000))]);
}

module.exports = { notify, encrypt, decrypt, putEnc, getEnc, listEnc, delPaths, del, list, checkAuth, readBikes, writeBikes, sanitizeBike, deleteUnusedImages, readRaw, put, isBlobUrl };
