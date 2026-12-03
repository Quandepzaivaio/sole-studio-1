'use strict';
/* =====================================================================
   SOLE STUDIO — cửa hàng trực tuyến.
   Mọi dữ liệu lưu trong localStorage của trình duyệt (tiền tố "sole2_").
   ===================================================================== */

/* ---------- tiện ích ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => new Intl.NumberFormat('vi-VN').format(Math.round(n || 0)) + ' ₫';
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const fmtDate = d => new Date(d).toLocaleString('vi-VN');
const isHex = c => /^#[0-9a-f]{6}$/i.test(c);
const okPhone = p => /^(\+84|0)\d{9}$/.test(String(p).replace(/[\s.\-()]/g, ''));
const okEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const hash = s => { let h = 5381; for (const c of 'sole|' + s) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return 'h' + (h >>> 0).toString(36); }; // hashing nội bộ; không thay thế bảo mật máy chủ
const mem = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem('sole2_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem('sole2_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }

/* ---------- Supabase products sync ---------- */
const SUPABASE_URL = 'https://dvtmtmkwbpijwmecgwgu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_NsMaNbYQ6RmHVtwgRbfH6w_siBUzOYM';
let remoteReady = false;
async function remoteLoadProducts() {
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/products?select=id,payload`, {headers:{apikey:SUPABASE_KEY, Authorization:`Bearer ${SUPABASE_KEY}`}});
    if (!r.ok) throw new Error(await r.text());
    const rows = await r.json();
    if (rows.length && rows.every(x => x.payload)) products = rows.map(x => x.payload);
    remoteReady = true;
    store.set('products', products);
    return true;
  } catch(e) { console.warn('Supabase product load failed',e); return false; }
}
async function remoteSaveProducts() {
  if (!remoteReady) return;
  try {
    const rows = products.map(p => ({id:String(p.id), payload:p, name:p.name, price:p.price||0, old_price:p.oldPrice||0, category:p.cat||'', description:p.desc||'', stock:p.stock||0, image:(p.images||[])[0]||''}));
    const r = await fetch(`${SUPABASE_URL}/rest/v1/products?on_conflict=id`, {method:'POST', headers:{apikey:SUPABASE_KEY, Authorization:`Bearer ${SUPABASE_KEY}`, 'Content-Type':'application/json', Prefer:'resolution=merge-duplicates'}, body:JSON.stringify(rows)});
    if (!r.ok) throw new Error(await r.text());
  } catch(e) { console.warn('Supabase product save failed',e); toast('Không đồng bộ được Supabase.'); }
}

/* ---------- dữ liệu mẫu ---------- */
const SIZES = [39, 40, 41, 42, 43, 44];
const LONG = 'Upper: vải canvas dệt dày, thoáng khí\nĐế ngoài: cao su, rãnh chống trượt\nLót trong: mút êm, thoát ẩm\nPhom: chuẩn size, nên đo chân trước khi chọn';
function seedProducts() {
  const D = Date.now(), day = 864e5;
  return [
    { id: 1, name: 'SOLE Form 001', cat: 'Low-top', desc: 'Low-profile silhouette · Cream / Olive', long: LONG, price: 799000, oldPrice: 0, tag: 'BESTSELLER', colorName: 'Kem', art: { color: '#f5f4ec', accent: '#aab29a', bg: '#e9e8e0' }, stock: 24, created: D - 40 * day, images: [] },
    { id: 2, name: 'SOLE Mono 002', cat: 'Low-top', desc: 'Minimal everyday · Black / Chalk', long: LONG, price: 849000, oldPrice: 0, tag: 'NEW DESIGN', colorName: 'Đen', art: { color: '#292a27', accent: '#777a72', bg: '#deded8' }, stock: 18, created: D - 5 * day, images: [] },
    { id: 3, name: 'SOLE Court 003', cat: 'Retro Court', desc: 'Retro court-inspired · White / Grey', long: LONG, price: 699000, oldPrice: 799000, tag: 'DAILY ESSENTIAL', colorName: 'Trắng', art: { color: '#f7f6f0', accent: '#b9b8b0', bg: '#e7e5df' }, stock: 30, created: D - 25 * day, images: [] },
    { id: 5, name: 'SOLE Terra 005', cat: 'Retro Court', desc: 'Court classic · Clay / Cream', long: LONG, price: 729000, oldPrice: 849000, tag: '', colorName: 'Đất nung', art: { color: '#d99a7a', accent: '#8a4b33', bg: '#efe1d8' }, stock: 9, created: D - 18 * day, images: [] },
  ];
}
function seedReviews() {
  const D = Date.now(), day = 864e5;
  return [
    { id: 1, pid: 1, uid: null, name: 'Khách mẫu A', rating: 5, text: 'Form gọn, dễ phối đồ. Đi cả ngày vẫn thoải mái.', date: D - 12 * day, sample: true, reply: '' },
    { id: 2, pid: 1, uid: null, name: 'Khách mẫu B', rating: 4, text: 'Màu đẹp ngoài đời, đế hơi cứng lúc đầu nhưng đi vài hôm là êm.', date: D - 8 * day, sample: true, reply: 'Cảm ơn bạn đã góp ý! (phản hồi mẫu)' },
    { id: 3, pid: 2, uid: null, name: 'Khách mẫu C', rating: 5, text: 'Đen tối giản, hợp đi làm lẫn đi chơi.', date: D - 4 * day, sample: true, reply: '' },
    { id: 4, pid: 3, uid: null, name: 'Khách mẫu D', rating: 4, text: 'Giá tốt, kiểu retro dễ nhìn.', date: D - 10 * day, sample: true, reply: '' }
  ];
}
function seedUsers() {
  return [
    { id: 1, name: 'Quản trị viên', email: 'admin@solestudio.vn', pass: hash('admin123'), role: 'admin', created: Date.now() },
    { id: 2, name: 'Khách hàng', email: 'khach@solestudio.vn', pass: hash('khach123'), role: 'customer', created: Date.now() }
  ];
}
const seedPromos = () => [
  { id: 1, code: 'SOLE10', type: 'percent', value: 10, min: 500000, desc: 'Giảm 10% cho đơn từ 500.000 ₫', active: true },
  { id: 2, code: 'WELCOME50', type: 'amount', value: 50000, min: 700000, desc: 'Giảm 50.000 ₫ cho đơn từ 700.000 ₫', active: true },
  { id: 3, code: 'FREESHIP', type: 'ship', value: 0, min: 0, desc: 'Miễn phí vận chuyển tiêu chuẩn', active: true }
];
const DEF_SETTINGS = {
  address: 'Nhà thờ Đức Bà Sài Gòn, 01 Công xã Paris, Bến Nghé, Quận 1, TP.HCM',
  phone: '0900 000 000', email: 'hello@solestudio.vn', hours: '09:00 – 21:00 (Thứ 2 – Chủ nhật)',
  topbar: 'DESIGNED WITH INTENTION — MADE FOR EVERYDAY MOVEMENT',
  shipFee: 30000, expressFee: 50000, freeShipFrom: 1500000, returnDays: 7, warrantyMonths: 6, saleEnd: 0, bankId: 'VCB', bankName: 'Vietcombank', bankAccount: '', bankAccountName: ''
};

/* ---------- trạng thái ---------- */
let products = store.get('products', null) || seedProducts();
let users = store.get('users', null) || seedUsers();
let orders = store.get('orders', []);
let reviews = store.get('reviews', null) || seedReviews();
let feedback = store.get('feedback', []);
let promos = store.get('promos', null) || seedPromos();
let S = { ...DEF_SETTINGS, ...store.get('settings', {}) };
if (!S.saleEnd) { S.saleEnd = Date.now() + 7 * 864e5; store.set('settings', S); }
let cart = store.get('cart', []);
let promoCode = store.get('promo', '');
let session = store.get('session', null);
const save = {
  products: () => { store.set('products', products); remoteSaveProducts(); return true; }, users: () => store.set('users', users), orders: () => store.set('orders', orders),
  reviews: () => store.set('reviews', reviews), feedback: () => store.set('feedback', feedback), promos: () => store.set('promos', promos),
  settings: () => store.set('settings', S), cart: () => { store.set('cart', cart); updateCartCount(); }
};
if (!store.get('products', null)) { save.products(); save.users(); save.reviews(); save.promos(); }

const prod = id => products.find(p => p.id === id);
const me = () => users.find(u => u.id === session) || null;
const isAdmin = () => { const u = me(); return !!u && u.role === 'admin'; };
const isSale = p => p.oldPrice > p.price;
const offPct = p => isSale(p) ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
function rating(pid) {
  const l = reviews.filter(r => r.pid === pid);
  return { n: l.length, avg: l.length ? l.reduce((s, r) => s + r.rating, 0) / l.length : 0 };
}
const starsHtml = avg => `<span class="stars" style="--r:${(avg / 5 * 100).toFixed(0)}%" aria-hidden="true">★★★★★</span>`;

/* ---------- ảnh sản phẩm (SVG minh họa + ảnh tải lên) ---------- */
function lum(h) { const n = parseInt(h.slice(1), 16); return .299 * (n >> 16) + .587 * ((n >> 8) & 255) + .114 * (n & 255); }
function shade(h, a) { const n = parseInt(h.slice(1), 16); const f = c => Math.max(0, Math.min(255, Math.round(c + a * (a < 0 ? c : 255 - c)))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(c => f(c).toString(16).padStart(2, '0')).join(''); }
const VIEWS = ['side', 'top', 'sole'];
const VIEW_LBL = { side: 'góc nghiêng', top: 'nhìn từ trên', sole: 'đế giày' };
function shoeSvg(p, view = 'side') {
  const a = p.art, c = isHex(a.color) ? a.color : '#f5f4ec', ac = isHex(a.accent) ? a.accent : '#aab29a';
  const dark = lum(c) < 110, stroke = dark ? '#eee' : '#454640', txt = dark ? '#fff' : '#333', midsole = dark ? '#e9e8e1' : '#faf9f4';
  let b = '';
  if (view === 'side') {
    const high = p.cat === 'High-top', retro = p.cat === 'Retro Court';
    const upper = high ? 'M72 216 Q100 190 118 125 L146 52 Q175 36 214 52 L262 92 L345 158 Q387 187 455 195 L516 218 Q543 230 538 253 Q534 272 497 277 L130 277 Q78 273 62 251 Q50 232 72 216Z'
      : 'M72 216 Q118 201 155 160 L223 83 Q243 69 263 88 L345 158 Q387 187 455 195 L516 218 Q543 230 538 253 Q534 272 497 277 L130 277 Q78 273 62 251 Q50 232 72 216Z';
    b = `<path d="${upper}" fill="${c}" stroke="${stroke}" stroke-width="4"/>
<path d="M65 244 Q170 260 270 250 Q409 260 536 239 L536 260 Q530 283 492 285 L130 285 Q81 281 65 260Z" fill="${midsole}" stroke="${stroke}" stroke-width="4"/>
<path d="M155 162 L201 194 L260 203 L302 177 M201 194 L188 220 M230 199 L218 226 M260 203 L251 229 M290 190 L282 231${high ? ' M140 120 L190 150 M146 92 L196 120' : ''}" stroke="${ac}" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="${high ? 'M146 60 L205 70 L225 100 L150 118Z' : 'M166 151 L205 111 L237 137 L199 177Z'}" fill="${ac}" stroke="${stroke}" stroke-width="3"/>
${retro ? `<path d="M300 180 Q352 215 385 250" stroke="${ac}" stroke-width="12" fill="none" stroke-linecap="round"/>` : `<path d="M346 160 Q371 204 389 234" stroke="${shade(c, dark ? .3 : -.12)}" stroke-width="4" fill="none"/>`}
<text x="396" y="222" font-size="17" font-family="Arial" font-weight="bold" fill="${txt}" letter-spacing="3">SOLE</text>`;
  } else if (view === 'top') {
    const lace = [270, 300, 330, 360, 390, 420].map(x => `<path d="M${x} 150 L${x + 22} 200 M${x + 22} 150 L${x} 200" stroke="${ac}" stroke-width="6" stroke-linecap="round"/>`).join('');
    b = `<path d="M70 175 Q70 118 135 110 L335 104 Q475 100 535 150 Q565 176 535 202 Q475 252 335 246 L135 240 Q70 232 70 175Z" fill="${c}" stroke="${stroke}" stroke-width="4"/>
<path d="M112 175 Q112 140 152 138 L238 140 Q258 175 238 212 L152 212 Q112 210 112 175Z" fill="${shade(c, dark ? .25 : -.35)}" stroke="${stroke}" stroke-width="3"/>
<rect x="250" y="146" width="190" height="58" rx="8" fill="${shade(c, dark ? .15 : -.08)}" stroke="${stroke}" stroke-width="2"/>${lace}
<path d="M470 175 Q500 160 520 172" stroke="${ac}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  } else {
    const tread = Array.from({ length: 12 }, (_, i) => `<path d="M${120 + i * 33} 135 L${130 + i * 33} 220" stroke="#4a4a46" stroke-width="5" stroke-linecap="round"/>`).join('');
    b = `<path d="M60 175 Q60 118 125 110 L340 106 Q480 100 545 150 Q575 176 545 204 Q480 250 340 244 L125 240 Q60 232 60 175Z" fill="#2b2b29" stroke="${stroke}" stroke-width="4"/>${tread}
<circle cx="300" cy="175" r="26" fill="${ac}"/><text x="300" y="179" text-anchor="middle" font-size="10" font-family="Arial" font-weight="bold" fill="#222" letter-spacing="1">SOLE</text>`;
  }
  return `<svg viewBox="0 0 600 350" role="img" aria-label="Minh họa ${esc(p.name)} — ${VIEW_LBL[view]}">${b}</svg>`;
}
const imgs = p => (p.images || []).filter(s => typeof s === 'string' && s.startsWith('data:image/'));
function visual(p, i = 0) {
  const l = imgs(p);
  if (l.length) return `<img src="${l[i % l.length]}" alt="${esc(p.name)} — ảnh ${(i % l.length) + 1}">`;
  return shoeSvg(p, VIEWS[i] || 'side');
}
const visualCount = p => imgs(p).length || 3;
const bgOf = p => isHex(p.art.bg) ? p.art.bg : '#e9e8e0';

/* ---------- cửa hàng: lọc, tìm kiếm, sắp xếp ---------- */
const F = { q: '', cat: '', color: '', stock: false, price: '', sale: false, sort: 'featured' };
function filtered() {
  const q = norm(F.q.trim());
  let l = products.filter(p => {
    if (q && !norm([p.name, p.desc, p.cat, p.colorName, p.tag].join(' ')).includes(q)) return false;
    if (F.cat && p.cat !== F.cat) return false;
    if (F.color && p.colorName !== F.color) return false;
    if (F.stock && p.stock <= 0) return false;
    if (F.sale && !isSale(p)) return false;
    if (F.price) { const [a, b] = F.price.split('-').map(Number); if (p.price < a || p.price > b) return false; }
    return true;
  });
  const by = {
    featured: (a, b) => a.id - b.id, new: (a, b) => b.created - a.created, priceAsc: (a, b) => a.price - b.price, priceDesc: (a, b) => b.price - a.price,
    discount: (a, b) => offPct(b) - offPct(a) || a.id - b.id, rating: (a, b) => rating(b.id).avg - rating(a.id).avg || rating(b.id).n - rating(a.id).n,
    name: (a, b) => a.name.localeCompare(b.name, 'vi')
  };
  return l.sort(by[F.sort] || by.featured);
}
function card(p) {
  const r = rating(p.id), sale = isSale(p), out = p.stock <= 0;
  return `<article class="product ${out ? 'soldout' : ''}">
<button class="pimg" style="background:${bgOf(p)}" onclick="openProduct(${p.id})" aria-label="Xem chi tiết ${esc(p.name)}">
${p.tag ? `<span class="tag">${esc(p.tag)}</span>` : ''}${sale ? `<span class="off">-${offPct(p)}%</span>` : ''}${visual(p, 0)}${out ? '<span class="soldlbl">HẾT HÀNG</span>' : ''}</button>
<div class="product-info"><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>
<div class="rate-line">${r.n ? `${starsHtml(r.avg)} ${r.avg.toFixed(1)} (${r.n})` : 'Chưa có đánh giá'}</div>
<div class="price-row"><span class="price ${sale ? 'sale' : ''}">${money(p.price)}${sale ? `<span class="price-old">${money(p.oldPrice)}</span>` : ''}</span>
<button class="add" onclick="openProduct(${p.id})">${out ? 'XEM CHI TIẾT' : 'CHỌN SIZE +'}</button></div></div></article>`;
}
function renderGrid() {
  const l = filtered();
  $('#productGrid').innerHTML = l.length ? l.map(card).join('') : '<div class="empty"><b>Không tìm thấy sản phẩm phù hợp.</b><p class="muted">Thử đổi từ khóa hoặc <button class="linkbtn" onclick="resetFilters()">xóa bộ lọc</button>.</p></div>';
  $('#resultCount').textContent = `${l.length} / ${products.length} sản phẩm`;
}
function renderShop() {
  const cats = [...new Set(products.map(p => p.cat))];
  if (F.cat && !cats.includes(F.cat)) F.cat = '';
  $('#catChips').innerHTML = ['', ...cats].map(c => `<button class="chip ${F.cat === c ? 'on' : ''}" data-c="${esc(c)}" aria-pressed="${F.cat === c}">${c ? esc(c) : 'Tất cả'}</button>`).join('');
  const colors = [...new Set(products.map(p => p.colorName).filter(Boolean))];
  $('#fColor').innerHTML = '<option value="">Mọi màu</option>' + colors.map(c => `<option ${F.color === c ? 'selected' : ''} value="${esc(c)}">${esc(c)}</option>`).join('');
  renderSale(); renderGrid();
}
function resetFilters() {
  Object.assign(F, { q: '', cat: '', color: '', stock: false, price: '', sale: false });
  $('#fQ').value = ''; $('#fPrice').value = ''; $('#fSale').checked = false; $('#fStock').checked = false; renderShop();
}
function showSaleOnly() { F.sale = true; $('#fSale').checked = true; renderGrid(); $('#shop').scrollIntoView(); }
function renderSale() {
  const s = products.filter(isSale), el = $('#sale');
  el.hidden = !s.length; $('#navSale').style.display = s.length ? '' : 'none';
  if (s.length) { $('#saleText').textContent = `${s.length} thiết kế đang ưu đãi · giảm đến ${Math.max(...s.map(offPct))}%`; const showcase = $('#saleShowcase'); if(showcase) showcase.innerHTML = s.sort((a,b)=>offPct(b)-offPct(a)).slice(0,3).map((p,i)=>`<button class="sale-product sale-product-${i+1}" onclick="openProduct(${p.id})" aria-label="Xem ${esc(p.name)}"><span class="sale-product-badge">-${offPct(p)}%</span><span class="sale-product-image" style="background:${bgOf(p)}">${visual(p,0)}</span><span class="sale-product-meta"><span>${esc(p.name)}</span><b>${money(p.price)}</b><small>${money(p.oldPrice)} <i>giá trước</i></small></span></button>`).join(''); }
  tick();
}
function tick() {
  const el = $('#countdown'); if (!el) return;
  const d = Math.max(0, S.saleEnd - Date.now());
  if (!d) { el.innerHTML = '<i>Đã kết thúc</i>'; return; }
  const v = [[Math.floor(d / 864e5), 'NGÀY'], [Math.floor(d % 864e5 / 36e5), 'GIỜ'], [Math.floor(d % 36e5 / 6e4), 'PHÚT'], [Math.floor(d % 6e4 / 1e3), 'GIÂY']];
  el.innerHTML = v.map(([x, l]) => `<i>${String(x).padStart(2, '0')}<small>${l}</small></i>`).join('');
}

/* ---------- modal dùng chung ---------- */
let lastFocus = null;
function openModal(html, cls = '') {
  lastFocus = document.activeElement;
  const m = $('#modal');
  m.innerHTML = `<div class="modal-card ${cls}" role="dialog" aria-modal="true"><button class="close" onclick="closeModal()" aria-label="Đóng">×</button>${html}</div>`;
  m.classList.add('show'); document.body.classList.add('lock');
}
function closeModal() {
  $('#modal').classList.remove('show'); $('#modal').innerHTML = '';
  if (!$('#admin').classList.contains('show')) document.body.classList.remove('lock');
  if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) { }
}

/* ---------- chi tiết sản phẩm, ảnh, đánh giá & bình luận ---------- */
let PD = { id: 0, view: 0, size: null, qty: 1, rate: 0 };
function openProduct(id) {
  const p = prod(id); if (!p) return;
  PD = { id, view: 0, size: null, qty: 1, rate: 0 };
  const sale = isSale(p), out = p.stock <= 0;
  const thumbs = Array.from({ length: visualCount(p) }, (_, i) => `<button class="${i === 0 ? 'on' : ''}" onclick="pdView(${i})" style="background:${bgOf(p)}" aria-label="Ảnh ${i + 1}">${visual(p, i)}</button>`).join('');
  openModal(`<div class="pd">
<div><div class="pd-main" id="pdMain" style="background:${bgOf(p)}" onclick="this.classList.toggle('zoom')" onmousemove="zoomMove(event,this)" title="Nhấn để phóng to">${visual(p, 0)}</div><div class="pd-thumbs" id="pdThumbs">${thumbs}</div></div>
<div class="pd-info"><div class="eyebrow">${esc(p.cat)} · ${esc(p.colorName)}</div><h2>${esc(p.name)}</h2>
<div class="rate-line" id="pdRate"></div>
<div class="pd-price"><span class="${sale ? 'price sale' : ''}">${money(p.price)}</span>${sale ? `<span class="price-old">${money(p.oldPrice)}</span> <span class="pill bad">-${offPct(p)}%</span>` : ''}</div>
<p style="font-size:14px;line-height:1.6;color:#444">${esc(p.desc)}</p>
<ul class="spec">${esc(p.long || '').split('\n').filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ul>
<div class="lbl">Chọn size EU</div><div class="sizes" id="pdSizes">${SIZES.map(s => `<button class="size-btn" ${out ? 'disabled' : ''} onclick="pdSize(${s})">${s}</button>`).join('')}</div>
<div class="lbl">Số lượng</div><div class="qty" style="margin:6px 0 16px"><button onclick="pdQty(-1)" aria-label="Giảm">−</button><span id="pdQ">1</span><button onclick="pdQty(1)" aria-label="Tăng">+</button></div>
<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" ${out ? 'disabled' : ''} onclick="pdAdd()">${out ? 'HẾT HÀNG' : 'THÊM VÀO GIỎ ↗'}</button><a class="btn light" href="#sizeguide" onclick="closeModal()">BẢNG SIZE</a><a class="btn light" href="#policy" onclick="closeModal()">CHÍNH SÁCH ĐỔI TRẢ</a></div>
<p class="muted">${out ? 'Sản phẩm tạm hết hàng.' : `Còn ${p.stock} đôi.`} Hình ảnh và thông số tham khảo. Hãy đo chiều dài bàn chân trước khi chọn size.</p></div></div>
<div class="reviews" id="pdRev"></div>`, 'wide');
  renderReviews();
}
function zoomMove(e, el) { const t = el.firstElementChild; if (!t) return; const r = el.getBoundingClientRect(); t.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%'; }
function pdView(i) {
  const p = prod(PD.id); PD.view = i;
  const m = $('#pdMain'); m.classList.remove('zoom'); m.innerHTML = visual(p, i);
  $$('#pdThumbs button').forEach((b, j) => b.classList.toggle('on', j === i));
}
function pdSize(s) { PD.size = s; $$('#pdSizes .size-btn').forEach(b => b.classList.toggle('on', +b.textContent === s)); }
function pdQty(d) { const p = prod(PD.id); PD.qty = Math.max(1, Math.min(Math.max(1, p.stock), PD.qty + d)); $('#pdQ').textContent = PD.qty; }
function pdAdd() {
  const p = prod(PD.id);
  if (p.stock <= 0) return toast('Sản phẩm đã hết hàng');
  if (!PD.size) return toast('Hãy chọn size trước khi thêm vào giỏ');
  if (addToCart(p.id, PD.size, PD.qty)) { closeModal(); toast('Đã thêm vào giỏ hàng'); }
}
function verifiedBuyer(pid) {
  const u = me(); if (!u) return false;
  return orders.some(o => o.uid === u.id && o.status !== 'cancelled' && o.items.some(i => i.id === pid));
}
function renderReviews() {
  const p = prod(PD.id), l = reviews.filter(r => r.pid === p.id).sort((a, b) => b.date - a.date), r = rating(p.id);
  $('#pdRate').innerHTML = r.n ? `${starsHtml(r.avg)} ${r.avg.toFixed(1)} · ${r.n} đánh giá` : 'Chưa có đánh giá';
  const dist = [5, 4, 3, 2, 1].map(k => { const c = l.filter(x => x.rating === k).length; return `<div class="bar-row"><span>${k}★</span><i><b style="width:${r.n ? c / r.n * 100 : 0}%"></b></i><span>${c}</span></div>`; }).join('');
  const u = me();
  $('#pdRev').innerHTML = `<div class="eyebrow">ĐÁNH GIÁ &amp; BÌNH LUẬN</div><h3 style="margin:8px 0 14px">Khách hàng nói gì</h3>
<div class="rv-top"><div><div class="rv-avg">${r.n ? r.avg.toFixed(1) : '–'}</div>${starsHtml(r.avg)}<div class="muted">${r.n} đánh giá</div></div><div>${dist}</div></div>
<form class="card" onsubmit="submitReview(event)" novalidate style="margin-bottom:16px">
<div class="lbl">Viết đánh giá của bạn</div>
<div class="rating-input" id="rvStars" role="group" aria-label="Chọn số sao">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="${PD.rate >= n ? 'on' : ''}" onclick="setRate(${n})" aria-label="${n} sao">★</button>`).join('')}</div>
<div class="row2"><div class="field"><label for="rvName">Tên hiển thị</label><input id="rvName" maxlength="60" value="${esc(u ? u.name : '')}" placeholder="Tên của bạn"></div></div>
<div class="field" style="margin-top:0"><label for="rvText">Bình luận</label><textarea id="rvText" rows="3" maxlength="500" placeholder="Chia sẻ trải nghiệm về size, chất liệu, độ êm…"></textarea></div>
<div class="err" id="rvErr" role="alert"></div><button class="btn small" type="submit">GỬI ĐÁNH GIÁ</button></form>
${l.length ? l.map(x => `<div class="review"><div class="meta"><b style="color:var(--ink);font-size:13px">${esc(x.name)}</b>${starsHtml(x.rating)}<span>${fmtDate(x.date)}</span>${x.sample ? '<span class="pill">DỮ LIỆU MẪU</span>' : ''}${x.uid && orders.some(o => o.uid === x.uid && o.status !== 'cancelled' && o.items.some(i => i.id === x.pid)) ? '<span class="pill ok">ĐÃ MUA HÀNG</span>' : ''}${(isAdmin() || (u && x.uid === u.id)) ? `<button class="linkbtn" onclick="delReview(${x.id})">Xóa</button>` : ''}</div>${esc(x.text)}${x.reply ? `<div class="reply"><b>SOLE STUDIO trả lời:</b> ${esc(x.reply)}</div>` : ''}</div>`).join('') : '<p class="muted">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>'}`;
}
function setRate(n) { PD.rate = n; $$('#rvStars button').forEach((b, i) => b.classList.toggle('on', i < n)); }
function submitReview(e) {
  e.preventDefault();
  const name = $('#rvName').value.trim(), text = $('#rvText').value.trim(), err = $('#rvErr');
  if (!PD.rate) return err.textContent = 'Vui lòng chọn số sao.';
  if (!name) return err.textContent = 'Vui lòng nhập tên hiển thị.';
  if (text.length < 5) return err.textContent = 'Bình luận cần ít nhất 5 ký tự.';
  const u = me();
  if (!u) return err.textContent = 'Vui lòng đăng nhập để đánh giá.';
  if (!verifiedBuyer(PD.id)) return err.textContent = 'Chỉ khách đã đặt sản phẩm này mới đánh giá được.';
  if (reviews.some(x => x.pid === PD.id && x.uid === u.id)) return err.textContent = 'Bạn đã đánh giá sản phẩm này rồi.';
  reviews.push({ id: Date.now(), pid: PD.id, uid: u ? u.id : null, name, rating: PD.rate, text, date: Date.now(), reply: '' });
  save.reviews(); PD.rate = 0; renderReviews(); renderGrid(); toast('Cảm ơn bạn đã đánh giá!');
}
function delReview(id) {
  const r = reviews.find(x => x.id === id), u = me(); if (!r) return;
  if (!(isAdmin() || (u && r.uid === u.id))) return toast('Bạn không có quyền xóa đánh giá này');
  if (!confirm('Xóa đánh giá này?')) return;
  reviews = reviews.filter(x => x.id !== id); save.reviews();
  if ($('#pdRev')) renderReviews(); renderGrid();
  if ($('#admin').classList.contains('show')) adminRender();
}

/* ---------- giỏ hàng, khuyến mại, thanh toán ---------- */
function updateCartCount() { $('#cartCount').textContent = cart.reduce((s, x) => s + x.qty, 0); }
function addToCart(id, size, qty = 1) {
  const p = prod(id); if (!p) return false;
  const f = cart.find(x => x.id === id && x.size === size), have = cart.filter(x => x.id === id).reduce((s, x) => s + x.qty, 0);
  if (have + qty > p.stock) { toast(`Chỉ còn ${p.stock} đôi — bạn đã có ${have} trong giỏ`); return false; }
  if (f) f.qty += qty; else cart.push({ id, size, qty });
  save.cart(); return true;
}
const cartLines = () => cart.map((x, i) => ({ ...x, i, p: prod(x.id) })).filter(l => l.p);
const promoObj = () => promos.find(p => p.active && p.code === promoCode) || null;
function totals(method = 'standard') {
  const L = cartLines(), sub = L.reduce((s, l) => s + l.p.price * l.qty, 0), pr = promoObj();
  let disc = 0, freeShip = false;
  if (pr && sub >= pr.min) { if (pr.type === 'percent') disc = Math.round(sub * pr.value / 100); else if (pr.type === 'amount') disc = Math.min(pr.value, sub); else freeShip = true; }
  let ship = sub ? (method === 'express' ? S.expressFee : S.shipFee) : 0;
  if (sub && (sub - disc >= S.freeShipFrom || freeShip)) ship = Math.max(0, ship - S.shipFee);
  return { L, sub, disc, ship, total: sub - disc + ship, pr };
}
function sumHtml(t) {
  return `<div class="sum"><div><span>Tạm tính</span><span>${money(t.sub)}</span></div>
${t.pr && t.sub >= t.pr.min ? `<div><span>Mã ${esc(t.pr.code)}</span><span>${t.disc ? '−' + money(t.disc) : 'Miễn phí ship'}</span></div>` : ''}
<div><span>Vận chuyển</span><span>${t.ship ? money(t.ship) : 'Miễn phí'}</span></div><div class="tot"><span>Tổng cộng</span><span>${money(t.total)}</span></div></div>`;
}
function openCart() {
  const t = totals(), pr = promoObj();
  const lines = t.L.length ? t.L.map(l => `<div class="cart-line"><div class="cart-thumb" style="background:${bgOf(l.p)}">${visual(l.p, 0)}</div>
<div class="grow"><b>${esc(l.p.name)}</b><small>Size EU ${l.size}${isSale(l.p) ? ' · <span style="color:var(--danger)">đang giảm giá</span>' : ''}</small>
<div class="qty"><button onclick="chgQty(${l.i},-1)" aria-label="Giảm">−</button><span>${l.qty}</span><button onclick="chgQty(${l.i},1)" aria-label="Tăng">+</button></div> <button class="linkbtn" onclick="removeCart(${l.i})">Xóa</button></div>
<b>${money(l.p.price * l.qty)}</b></div>`).join('') : '<p>Giỏ hàng đang trống.</p>';
  openModal(`<div class="eyebrow">YOUR SELECTION</div><h2>Giỏ hàng</h2>${lines}
${t.L.length ? `<div class="promo-row"><input id="promoIn" placeholder="Mã khuyến mại" value="${esc(promoCode)}" aria-label="Mã khuyến mại" maxlength="20"><button class="btn light small" onclick="applyPromo()">ÁP DỤNG</button>${pr ? '<button class="btn light small" onclick="removePromo()">BỎ MÃ</button>' : ''}</div>
<p class="muted">${pr && t.sub < pr.min ? `<span style="color:var(--danger)">Mã ${esc(pr.code)} cần đơn tối thiểu ${money(pr.min)}.</span>` : promos.filter(x => x.active).map(x => `<b>${esc(x.code)}</b>: ${esc(x.desc)}`).join(' · ')}</p>` : ''}
<div style="margin:14px 0">${sumHtml(t)}</div>
<button class="btn" onclick="openCheckout()" ${t.L.length ? '' : 'disabled'}>TIẾN HÀNH ĐẶT HÀNG DEMO</button>
<p class="muted">Miễn phí vận chuyển cho đơn từ ${money(S.freeShipFrom)}. </p>`);
}
function chgQty(i, d) {
  const x = cart[i]; if (!x) return; const p = prod(x.id); if (!p) return;
  const have = cart.filter(y => y.id === x.id).reduce((s, y) => s + y.qty, 0);
  if (d > 0 && have >= p.stock) return toast(`Chỉ còn ${p.stock} đôi`);
  x.qty += d; if (x.qty <= 0) cart.splice(i, 1); save.cart(); openCart();
}
function removeCart(i) { cart.splice(i, 1); save.cart(); openCart(); }
function applyPromo() {
  const c = $('#promoIn').value.trim().toUpperCase(), p = promos.find(x => x.active && x.code === c);
  if (!p) { toast('Mã không hợp lệ hoặc đã hết hạn'); return; }
  const sub = totals().sub; if (sub < p.min) { toast(`Mã cần đơn tối thiểu ${money(p.min)}`); }
  promoCode = c; store.set('promo', c); openCart();
}
function removePromo() { promoCode = ''; store.set('promo', ''); openCart(); }

function openCheckout() {
  if (!cartLines().length) return toast('Giỏ hàng đang trống');
  const u = me();
  if (!u) { toast('Vui lòng đăng nhập để đặt hàng'); return openAuth('login', openCheckout); }
  const t = totals();
  const paymentInfo = S.bankAccount ? `<div class="pay-detail"><b>Chuyển khoản ngân hàng</b><p>Chuyển tiền trực tiếp qua ứng dụng ngân hàng. QR sẽ được tạo theo tổng tiền và mã đơn sau khi đặt hàng.</p><small>${esc(S.bankName)} · STK ${esc(S.bankAccount)} · ${esc(S.bankAccountName || 'Chủ tài khoản chưa cấu hình')}</small></div>` : `<div class="pay-detail"><b>Chuyển khoản ngân hàng</b><p>Chưa cấu hình tài khoản nhận tiền. Chủ shop cần thiết lập trong Quản trị → Cài đặt trước khi sử dụng.</p></div>`;
  openModal(`<div class="checkout-shell"><div class="checkout-main"><div class="eyebrow">SECURE CHECKOUT / SOLE STUDIO</div><h2>Hoàn tất đơn hàng</h2><div class="checkout-step"><span>01</span><b>Thông tin nhận hàng</b></div>
<form id="checkoutForm" onsubmit="submitOrder(event)" novalidate>
<div class="row2"><div class="field"><label for="coName">Họ và tên *</label><input id="coName" required maxlength="80" value="${esc(u.name)}" placeholder="Nguyễn Văn A" autocomplete="name"></div><div class="field"><label for="coPhone">Số điện thoại *</label><input id="coPhone" required maxlength="16" value="${esc(u.phone || '')}" placeholder="09xxxxxxxx" autocomplete="tel"></div></div>
<div class="field"><label for="coEmail">Email (không bắt buộc)</label><input id="coEmail" type="email" maxlength="120" value="${esc(u.email || '')}" placeholder="email@example.com" autocomplete="email"></div>
<div class="field"><label for="coAddr">Địa chỉ giao hàng *</label><textarea id="coAddr" required rows="3" maxlength="250" placeholder="Số nhà, tên đường, phường/xã, tỉnh/thành phố">${esc(u.address || '')}</textarea></div>
<div class="checkout-step"><span>02</span><b>Phương thức vận chuyển</b></div>
<label class="radio checkout-option on"><input type="radio" name="ship" value="standard" checked onchange="coUpd()"><span><b>Giao hàng tiêu chuẩn</b><small>Khoảng 3–5 ngày làm việc</small></span><strong>${money(S.shipFee)}</strong></label>
<label class="radio checkout-option"><input type="radio" name="ship" value="express" onchange="coUpd()"><span><b>Giao hàng nhanh</b><small>Khoảng 1–2 ngày làm việc</small></span><strong>${money(S.expressFee)}</strong></label>
<div class="checkout-step"><span>03</span><b>Phương thức thanh toán</b></div>
<label class="radio checkout-option payment-option on"><input type="radio" name="pay" value="cod" checked onchange="coPayUpd()"><span><b>Thanh toán khi nhận hàng (COD)</b><small>Thanh toán tiền mặt cho đơn vị giao hàng khi nhận sản phẩm.</small></span><strong>COD</strong></label>
<label class="radio checkout-option payment-option"><input type="radio" name="pay" value="bank" onchange="coPayUpd()"><span><b>Chuyển khoản ngân hàng / VietQR</b><small>Quét QR hoặc chuyển khoản thủ công sau khi tạo đơn.</small></span><strong>QR</strong></label>
<div id="coPayInfo">${paymentInfo}</div>
<div class="field"><label for="coNote">Ghi chú cho đơn hàng</label><textarea id="coNote" rows="2" maxlength="200" placeholder="Ví dụ: giao giờ hành chính, gọi trước khi giao…"></textarea></div>
<div id="coSum">${sumHtml(t)}</div><div class="err" id="coErr" role="alert"></div>
<button class="btn checkout-submit" type="submit">ĐẶT HÀNG <span>·</span> ${money(t.total)}</button><button class="btn light" type="button" onclick="openCart()">← QUAY LẠI GIỎ HÀNG</button></form>
<p class="muted checkout-disclaimer">Thông tin đơn hàng được lưu trên trình duyệt này. Website hiện chưa có máy chủ xử lý giao dịch hoặc bảo vệ dữ liệu phía backend.</p></div><aside class="checkout-aside"><div class="checkout-step"><span>04</span><b>Đơn hàng của bạn</b></div>${t.L.map(l=>`<div class="checkout-product"><div class="checkout-thumb" style="background:${bgOf(l.p)}">${visual(l.p,0)}</div><div><b>${esc(l.p.name)}</b><small>Size ${l.size} · SL ${l.qty}</small><strong>${money(l.p.price*l.qty)}</strong></div></div>`).join('')}<div class="checkout-aside-sum">${sumHtml(t)}</div><div class="checkout-assurance"><b>SOLE STUDIO</b><p>Thông tin sản phẩm, phí giao hàng và tổng thanh toán được hiển thị trước khi xác nhận.</p></div></aside></div>`, 'wide'); coPayUpd();
}
const shipMethod = () => ($('input[name=ship]:checked') || {}).value || 'standard';
const payMethod = () => ($('input[name=pay]:checked') || {}).value || 'cod';
function coUpd() { $$('.checkout-option').forEach(r => r.classList.toggle('on', r.querySelector('input').checked)); const t=totals(shipMethod()); $('#coSum').innerHTML=sumHtml(t); const b=$('.checkout-submit'); if(b) b.innerHTML=`ĐẶT HÀNG <span>·</span> ${money(t.total)}`; }
function coPayUpd() { $$('.payment-option').forEach(r => r.classList.toggle('on', r.querySelector('input').checked)); const el=$('#coPayInfo'); if(el) el.innerHTML=payMethod()==='bank' ? (S.bankAccount ? `<div class="pay-detail"><b>Chuyển khoản ngân hàng</b><p>QR sẽ được tạo theo tổng tiền và mã đơn hàng sau khi đặt đơn.</p><small>${esc(S.bankName)} · STK ${esc(S.bankAccount)} · ${esc(S.bankAccountName || 'Chủ tài khoản chưa cấu hình')}</small></div>` : `<div class="pay-detail"><b>Chưa cấu hình tài khoản nhận tiền</b><p>Shop cần thiết lập trong Quản trị → Cài đặt trước khi sử dụng chuyển khoản.</p></div>`) : `<div class="pay-detail"><b>Thanh toán khi nhận hàng</b><p>Bạn thanh toán trực tiếp cho nhân viên giao hàng khi nhận và kiểm tra gói hàng theo chính sách vận chuyển.</p></div>`; }
function submitOrder(e) {
  e.preventDefault();
  const u = me(); if (!u) return openAuth('login', openCheckout);
  const name = $('#coName').value.trim(), phone = $('#coPhone').value.trim(), addr = $('#coAddr').value.trim(), err = $('#coErr');
  if (name.length < 2) return err.textContent = 'Vui lòng nhập họ tên.';
  if (!okPhone(phone)) return err.textContent = 'Số điện thoại không hợp lệ (ví dụ: 0901234567).';
  if (addr.length < 8) return err.textContent = 'Vui lòng nhập địa chỉ giao hàng đầy đủ.';
  const method = shipMethod(), t = totals(method), payment=payMethod();
  if (payment==='bank' && !S.bankAccount) return err.textContent='Shop chưa cấu hình tài khoản nhận chuyển khoản. Vui lòng chọn COD hoặc liên hệ shop.';
  for (const l of t.L) { const have = cart.filter(x => x.id === l.id).reduce((s, x) => s + x.qty, 0); if (have > l.p.stock) return err.textContent = `"${l.p.name}" chỉ còn ${l.p.stock} đôi. Vui lòng cập nhật giỏ hàng.`; }
  const order = { code: 'SOLE-' + Math.random().toString(36).slice(2, 8).toUpperCase(), uid: u.id, name, phone, address: addr, method, payment, note: $('#coNote').value.trim(), items: t.L.map(l => ({ id: l.p.id, name: l.p.name, size: l.size, qty: l.qty, price: l.p.price })), subtotal: t.sub, discount: t.disc, promo: t.pr && t.sub >= t.pr.min ? t.pr.code : '', shipping: t.ship, total: t.total, status: 'new', paymentStatus: payment==='bank'?'pending':'unpaid', date: Date.now() };
  t.L.forEach(l => { l.p.stock = Math.max(0, l.p.stock - l.qty); });
  orders.unshift(order); u.phone = phone; u.address = addr; if($('#coEmail').value.trim()) u.email=$('#coEmail').value.trim();
  save.orders(); save.products(); save.users(); cart = []; promoCode = ''; store.set('promo', ''); save.cart(); renderGrid();
  if (order.payment === 'bank') openPaymentQR(order); else openOrderSuccess(order);
}
let paymentCheckTimers = {};
async function checkTransferForOrder(code) {
  const order = orders.find(o => o.code === code);
  if (!order || order.paymentStatus === 'paid') return false;
  try {
    const url = `${SUPABASE_URL}/rest/v1/sepay_transactions?select=id,amount,content,reference_code&or=(reference_code.eq.${encodeURIComponent(code)},content.ilike.*${encodeURIComponent(code)}*)&limit=5`;
    const res = await fetch(url, {headers:{apikey:SUPABASE_KEY, Authorization:`Bearer ${SUPABASE_KEY}`}});
    if (!res.ok) return false;
    const rows = await res.json();
    const match = rows.find(r => (String(r.reference_code||'').trim() === code || String(r.content||'').toUpperCase().includes(code.toUpperCase())) && Number(r.amount) >= Number(order.total));
    if (match) {
      order.paymentStatus = 'paid'; order.status = 'confirmed'; order.paidAt = Date.now();
      save.orders();
      if ($('#modal').classList.contains('show')) openPaymentQR(order, true);
      toast('Đã xác nhận thanh toán đơn ' + code);
      return true;
    }
  } catch (e) { console.warn('Payment status check failed', e); }
  return false;
}
function startPaymentCheck(code) {
  if (paymentCheckTimers[code]) clearInterval(paymentCheckTimers[code]);
  checkTransferForOrder(code);
  paymentCheckTimers[code] = setInterval(async () => {
    const paid = await checkTransferForOrder(code);
    if (paid) { clearInterval(paymentCheckTimers[code]); delete paymentCheckTimers[code]; }
  }, 5000);
}
function openPaymentQR(order, confirmed = false) {
  if (order.paymentStatus === 'paid' || confirmed) {
    openModal(`<div class="payment-page"><div class="eyebrow">PAYMENT / SOLE STUDIO</div><h2 style="color:#16834a">Thanh toán thành công</h2><p>Giao dịch cho đơn hàng <b>${order.code}</b> đã được xác nhận. Shop sẽ sớm xử lý đơn hàng của bạn.</p><div class="note"><b>ĐÃ THANH TOÁN</b><br>Tổng tiền: ${money(order.total)}<br>Mã đơn: ${order.code}</div><button class="btn" style="width:100%;margin-top:16px" onclick="openAccount('orders')">XEM ĐƠN CỦA TÔI</button><button class="btn light" style="width:100%;margin-top:8px" onclick="closeModal()">TIẾP TỤC MUA SẮM</button></div>`,'wide');
    return;
  }
  const bank = S.bankId || 'VCB', account = S.bankAccount, accountName = S.bankAccountName || 'SOLE STUDIO';
  const qrUrl = `https://img.vietqr.io/image/${encodeURIComponent(bank)}-${encodeURIComponent(account)}-compact2.png?amount=${order.total}&addInfo=${encodeURIComponent(order.code)}&accountName=${encodeURIComponent(accountName)}`;
  openModal(`<div class="payment-page"><div class="eyebrow">PAYMENT / BANK TRANSFER</div><h2>Hoàn tất thanh toán</h2><p>Đơn hàng <b>${order.code}</b> đã được tạo. Quét QR bằng ứng dụng ngân hàng hoặc nhập thông tin bên dưới.</p><div class="payment-grid"><div class="qr-panel"><img src="${qrUrl}" alt="QR chuyển khoản VietQR" style="width:min(320px,100%);height:auto" onerror="this.alt='QR không tải được. Vui lòng dùng thông tin chuyển khoản bên cạnh.'"><small>Quét QR — kiểm tra đúng người nhận và số tiền trước khi xác nhận.</small></div><div class="bank-details"><div class="bank-line"><small>Ngân hàng</small><b>${esc(S.bankName || bank)}</b></div><div class="bank-line"><small>Số tài khoản</small><b>${esc(account)}</b><button class="btn light small" onclick="GenCopy('${esc(account)}')">SAO CHÉP</button></div><div class="bank-line"><small>Chủ tài khoản</small><b>${esc(accountName)}</b></div><div class="bank-line"><small>Số tiền</small><b class="payment-amount">${money(order.total)}</b><button class="btn light small" onclick="GenCopy('${order.total}')">SAO CHÉP</button></div><div class="bank-line"><small>Nội dung chuyển khoản — bắt buộc</small><b>${order.code}</b><button class="btn light small" onclick="GenCopy('${order.code}')">SAO CHÉP</button></div></div></div><div class="note" id="transferStatus"><b>Đang chờ giao dịch...</b><br>Website tự kiểm tra giao dịch mỗi 5 giây. Giữ trang này mở sau khi chuyển khoản.</div><button class="btn light" style="width:100%;margin-top:8px" onclick="openOrderSuccess(orders.find(o=>o.code==='${order.code}'))">XEM ĐƠN / ĐỂ SAU</button></div>`,'wide');
  startPaymentCheck(order.code);
}
function GenCopy(text) { navigator.clipboard?.writeText(String(text)).then(()=>toast('Đã sao chép')).catch(()=>toast('Không thể sao chép tự động')); }
function reportTransfer(code) { const o=orders.find(x=>x.code===code); if(!o)return; o.paymentStatus='reported'; o.paymentReportedAt=Date.now(); save.orders(); toast('Đã ghi nhận yêu cầu đối soát — chưa xác nhận thanh toán'); openOrderSuccess(o); }
function confirmPayment(code) { const o=orders.find(x=>x.code===code); if(!o)return; o.paymentStatus='paid';o.status='confirmed';save.orders();toast('Đã xác nhận giao dịch (dành cho quản trị)');openOrderSuccess(o); }
function openOrderSuccess(order) {
  openModal(`<div class="eyebrow">ORDER / SOLE STUDIO</div><h2>${order.payment==='bank'?'Đơn hàng đã được tạo':'Đặt hàng thành công'}</h2><p>Cảm ơn bạn, ${esc(order.name)}. Mã đơn hàng: <b style="font-size:20px">${order.code}</b></p><div class="sum">${order.items.map(i=>`<div><span>${esc(i.name)} · size ${i.size} × ${i.qty}</span><span>${money(i.price*i.qty)}</span></div>`).join('')}<div class="tot"><span>Tổng cộng</span><span>${money(order.total)}</span></div></div>${order.payment==='bank'?`<div class="note"><b>Trạng thái thanh toán:</b> ${order.paymentStatus==='paid'?'<span class="pill ok">ĐÃ XÁC NHẬN</span>':order.paymentStatus==='reported'?'ĐÃ BÁO CHUYỂN — CHỜ ĐỐI SOÁT':'CHỜ THANH TOÁN'}<br>${esc(S.bankName||S.bankId)} · STK ${esc(S.bankAccount||'Chưa cấu hình')} · Nội dung: ${order.code}<br><small>Không tự xác minh giao dịch.</small></div>`:'<div class="note">Thanh toán khi nhận hàng. Bạn thanh toán cho đơn vị giao hàng khi nhận sản phẩm.</div>'}<div style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn" onclick="openAccount('orders')">XEM ĐƠN CỦA TÔI</button><button class="btn light" onclick="closeModal()">TIẾP TỤC MUA SẮM</button></div>`);
}

/* ---------- đăng nhập / đăng ký / đăng xuất / tài khoản ---------- */
let afterAuth = null;
function updateAuthUI() {
  const u = me();
  $('#accBtn').textContent = u ? ('👤 ' + (u.role === 'admin' ? 'ADMIN' : u.name.split(' ').slice(-1)[0].toUpperCase())) : 'ĐĂNG NHẬP';
  $('#logoutBtn').hidden = !u; $('#adminBtn').hidden = !isAdmin(); $('#drLogout').hidden = !u; $('#drAdmin').hidden = !isAdmin();
}
const onAccountClick = () => me() ? openAccount('orders') : openAuth('login');
function openAuth(tab = 'login', next = null) {
  afterAuth = next;
  const login = tab === 'login';
  openModal(`<div class="eyebrow">TÀI KHOẢN</div><h2>${login ? 'Đăng nhập' : 'Tạo tài khoản'}</h2>
<div class="tabs" style="margin-bottom:6px"><button class="tab ${login ? 'on' : ''}" onclick="openAuth('login',afterAuth)">ĐĂNG NHẬP</button><button class="tab ${login ? '' : 'on'}" onclick="openAuth('register',afterAuth)">ĐĂNG KÝ</button></div>
${login ? `<form onsubmit="doLogin(event)" novalidate><div class="field"><label for="auEmail">Email</label><input id="auEmail" type="email" required autocomplete="username"></div>
<div class="field"><label for="auPass">Mật khẩu</label><input id="auPass" type="password" required autocomplete="current-password"></div><div class="err" id="auErr" role="alert"></div><button class="btn" type="submit">ĐĂNG NHẬP</button></form>
<div class="note"><b>Tài khoản:</b><br>Khách: khach@solestudio.vn / khach123 <button class="linkbtn" onclick="fillDemo('khach@solestudio.vn','khach123')">điền sẵn</button><br>Quản trị: admin@solestudio.vn / admin123 <button class="linkbtn" onclick="fillDemo('admin@solestudio.vn','admin123')">điền sẵn</button></div>`
      : `<form onsubmit="doRegister(event)" novalidate><div class="field"><label for="auName">Họ và tên</label><input id="auName" required maxlength="60" autocomplete="name"></div>
<div class="field"><label for="auEmail">Email</label><input id="auEmail" type="email" required maxlength="120" autocomplete="username"></div>
<div class="row2"><div class="field"><label for="auPass">Mật khẩu (≥ 6 ký tự)</label><input id="auPass" type="password" required autocomplete="new-password"></div><div class="field"><label for="auPass2">Nhập lại mật khẩu</label><input id="auPass2" type="password" required autocomplete="new-password"></div></div>
<label class="chk"><input type="checkbox" id="auConsent"> Tôi đồng ý với <a href="#policy" onclick="closeModal();renderPolicy('privacy')">Chính sách bảo mật</a>.</label>
<div class="err" id="auErr" role="alert"></div><button class="btn" type="submit">TẠO TÀI KHOẢN</button></form>`}
<p class="muted">Thông tin tài khoản hiện được lưu trên trình duyệt. Không sử dụng mật khẩu quan trọng.</p>`);
}
function fillDemo(e, p) { $('#auEmail').value = e; $('#auPass').value = p; }
function finishAuth(u) {
  session = u.id; store.set('session', session); updateAuthUI(); closeModal(); toast('Xin chào, ' + u.name + '!');
  const n = afterAuth; afterAuth = null; if (n) n();
}
function doLogin(e) {
  e.preventDefault();
  const em = $('#auEmail').value.trim().toLowerCase(), u = users.find(x => x.email === em && x.pass === hash($('#auPass').value));
  if (!u) return $('#auErr').textContent = 'Email hoặc mật khẩu không đúng.';
  finishAuth(u);
}
function doRegister(e) {
  e.preventDefault();
  const name = $('#auName').value.trim(), em = $('#auEmail').value.trim().toLowerCase(), p = $('#auPass').value, err = $('#auErr');
  if (name.length < 2) return err.textContent = 'Vui lòng nhập họ tên.';
  if (!okEmail(em)) return err.textContent = 'Email không hợp lệ.';
  if (p.length < 6) return err.textContent = 'Mật khẩu cần ít nhất 6 ký tự.';
  if (p !== $('#auPass2').value) return err.textContent = 'Mật khẩu nhập lại không khớp.';
  if (users.some(x => x.email === em)) return err.textContent = 'Email này đã được đăng ký.';
  if (!$('#auConsent').checked) return err.textContent = 'Vui lòng đồng ý Chính sách bảo mật.';
  const u = { id: Date.now(), name, email: em, pass: hash(p), role: 'customer', created: Date.now() };
  users.push(u); save.users(); finishAuth(u);
}
function logout() {
  session = null; store.set('session', null); closeAdmin(); updateAuthUI(); closeModal(); toast('Bạn đã đăng xuất');
  if ($('#pdRev')) return; renderGrid();
}
function openAccount(tab = 'orders') {
  const u = me(); if (!u) return openAuth('login');
  const mine = orders.filter(o => o.uid === u.id);
  openModal(`<div class="eyebrow">TÀI KHOẢN</div><h2>${esc(u.name)}</h2><p class="muted">${esc(u.email)} · ${u.role === 'admin' ? 'Quản trị viên' : 'Khách hàng'}</p>
<div class="tabs" style="margin-bottom:12px"><button class="tab ${tab === 'orders' ? 'on' : ''}" onclick="openAccount('orders')">ĐƠN HÀNG CỦA TÔI (${mine.length})</button><button class="tab ${tab === 'info' ? 'on' : ''}" onclick="openAccount('info')">THÔNG TIN</button></div>
${tab === 'orders' ? (mine.length ? mine.map(o => { const st = ST[o.status]; return `<div class="ord"><div class="ord-h"><b>${o.code}</b><span class="pill ${st[1]}">${st[0]}</span></div>${fmtDate(o.date)}<br>${o.items.map(i => `${esc(i.name)} · size ${i.size} × ${i.qty}`).join('<br>')}<br><b>${money(o.total)}</b> · ${o.payment === 'bank' ? 'Chuyển khoản' : 'COD'}${o.status === 'new' ? ` <button class="btn light small" onclick="cancelOrder('${o.code}')">HỦY ĐƠN</button>` : ''}${extra(o)}</div>`; }).join('') : '<p class="muted">Bạn chưa có đơn hàng nào.</p>')
      : `<form onsubmit="saveProfile(event)" novalidate><div class="field"><label for="pfName">Họ và tên</label><input id="pfName" value="${esc(u.name)}" maxlength="60"></div><div class="field"><label for="pfPhone">Số điện thoại</label><input id="pfPhone" value="${esc(u.phone || '')}" maxlength="16"></div><div class="field"><label for="pfAddr">Địa chỉ</label><textarea id="pfAddr" rows="2" maxlength="250">${esc(u.address || '')}</textarea></div><button class="btn small" type="submit">LƯU THÔNG TIN</button></form>`}
<div style="margin-top:18px;display:flex;gap:8px;flex-wrap:wrap">${isAdmin() ? '<button class="btn green small" onclick="closeModal();openAdmin()">TRANG QUẢN TRỊ</button>' : ''}<button class="btn light small" onclick="logout()">ĐĂNG XUẤT</button></div>`);
}
function saveProfile(e) {
  e.preventDefault(); const u = me(), n = $('#pfName').value.trim(); if (n.length < 2) return toast('Vui lòng nhập họ tên');
  const ph = $('#pfPhone').value.trim(); if (ph && !okPhone(ph)) return toast('Số điện thoại không hợp lệ');
  u.name = n; u.phone = $('#pfPhone').value.trim(); u.address = $('#pfAddr').value.trim(); save.users(); updateAuthUI(); toast('Đã lưu thông tin'); openAccount('info');
}
function cancelOrder(code) {
  const o = orders.find(x => x.code === code), u = me();
  if (!o || !u || (o.uid !== u.id && !isAdmin()) || o.status !== 'new') return toast('Không thể hủy đơn này');
  if (!confirm('Hủy đơn ' + code + '?')) return;
  setOrderStatus(code, 'cancelled'); openAccount('orders'); toast('Đã hủy đơn ' + code);
}
const canReturn = o => o.status === 'done' && !o.returnReq && Date.now() - (o.doneAt || o.date) <= S.returnDays * 864e5;
const extra = o => (o.tracking ? `<br>Vận đơn: ${esc(o.carrier || '')} <b>${esc(o.tracking)}</b>` : '') + (o.returnReq ? '<br><span class="pill warn">ĐÃ GỬI YÊU CẦU ĐỔI/TRẢ</span>' : '') + (canReturn(o) ? ` <button class="btn light small" onclick="requestReturn('${o.code}')">YÊU CẦU ĐỔI SIZE / TRẢ HÀNG</button>` : '');
function requestReturn(code) {
  const o = orders.find(x => x.code === code), u = me(); if (!o || !u || o.uid !== u.id || !canReturn(o)) return toast('Đơn này không còn trong thời hạn đổi/trả');
  const why = prompt('Lý do đổi size / trả hàng (ghi rõ size muốn đổi nếu có):', ''); if (why === null) return;
  if (why.trim().length < 5) return toast('Vui lòng ghi rõ lý do (≥ 5 ký tự)');
  feedback.unshift({ id: Date.now(), type: 'Hỗ trợ đơn hàng', name: u.name, phone: u.phone || '', email: u.email, msg: `[Yêu cầu đổi/trả] Đơn ${code}: ${why.trim().slice(0, 300)}`, rating: 0, date: Date.now(), status: 'new' });
  o.returnReq = true; save.feedback(); save.orders(); openAccount('orders'); toast('Đã gửi yêu cầu. Cửa hàng sẽ liên hệ bạn.');
}
const ST = { new: ['Mới đặt', 'blue'], confirmed: ['Đã xác nhận', 'warn'], shipping: ['Đang giao', 'warn'], done: ['Hoàn tất', 'ok'], cancelled: ['Đã hủy', 'bad'] };
function setOrderStatus(code, st) {
  const o = orders.find(x => x.code === code); if (!o || !ST[st] || o.status === st) return;
  const wasC = o.status === 'cancelled', toC = st === 'cancelled';
  if (toC && !wasC) o.items.forEach(i => { const p = prod(i.id); if (p) p.stock += i.qty; });
  if (!toC && wasC) o.items.forEach(i => { const p = prod(i.id); if (p) p.stock = Math.max(0, p.stock - i.qty); });
  if (st === 'done') o.doneAt = Date.now();
  o.status = st; save.orders(); save.products(); renderGrid();
}

/* ---------- liên hệ, feedback, bản tin, chính sách, bản đồ ---------- */
let cRate = 0;
function renderRateInput() { $('#cRating').innerHTML = [1, 2, 3, 4, 5].map(n => `<button type="button" class="${cRate >= n ? 'on' : ''}" onclick="cRate=cRate===${n}?0:${n};renderRateInput()" aria-label="${n} sao">★</button>`).join(''); }
function submitContact(e) {
  e.preventDefault();
  const name = $('#cName').value.trim(), email = $('#cEmail').value.trim(), msg = $('#cMsg').value.trim(), err = $('#cErr');
  if (name.length < 2) return err.textContent = 'Vui lòng nhập họ tên.';
  if (!okEmail(email)) return err.textContent = 'Email không hợp lệ.';
  if ($('#cPhone').value.trim() && !okPhone($('#cPhone').value.trim())) return err.textContent = 'Số điện thoại không hợp lệ (ví dụ: 0901234567).';
  if (msg.length < 5) return err.textContent = 'Nội dung cần ít nhất 5 ký tự.';
  if (!$('#cConsent').checked) return err.textContent = 'Vui lòng đồng ý để chúng tôi lưu thông tin phản hồi.';
  feedback.unshift({ id: Date.now(), type: $('#cType').value, name, phone: $('#cPhone').value.trim(), email, msg, rating: cRate, date: Date.now(), status: 'new' });
  save.feedback(); err.textContent = ''; e.target.reset(); cRate = 0; renderRateInput(); toast('Đã gửi! Cảm ơn bạn đã liên hệ .');
}
function subscribe(e) {
  e.preventDefault(); const em = $('#emailSignup').value.trim().toLowerCase(), l = store.get('subs', []);
  if (!l.includes(em)) l.push(em); store.set('subs', l); e.target.reset(); toast('Đã đăng ký nhận tin');
}
function renderStore() {
  $('#topbarMsg').textContent = S.topbar;
  $('#storeInfo').innerHTML = `<li>📍 ${esc(S.address)}</li><li>☎ ${esc(S.phone)}</li><li>✉ ${esc(S.email)}</li><li>🕘 ${esc(S.hours)}</li>`;
  const q = encodeURIComponent(S.address);
  $('#mapFrame').src = `https://www.google.com/maps?q=${q}&output=embed&hl=vi`;
  $('#mapOpen').href = `https://www.google.com/maps/search/?api=1&query=${q}`;
  $('#mapDir').href = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
  renderPolicy(($('#policyTabs .on') || {}).dataset?.t || 'return');
}
function renderPolicy(t) {
  $$('#policyTabs .tab').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  const P = {
    return: `<div class="panel-grid"><div><h3>Chính sách đổi trả</h3><ul><li>Đổi size/mẫu trong <b>${S.returnDays} ngày</b> kể từ khi nhận hàng.</li><li>Sản phẩm chưa qua sử dụng, còn nguyên tem, hộp và phụ kiện.</li><li>Đổi size lần đầu: cửa hàng hỗ trợ phí vận chuyển chiều đổi.</li><li>Hoàn tiền trong 3–5 ngày làm việc sau khi nhận lại hàng hợp lệ.</li></ul></div><div><h3>Trường hợp không áp dụng</h3><ul><li>Giày đã mang, bẩn, biến dạng hoặc mất hộp.</li><li>Quá thời hạn đổi trả.</li><li>Sản phẩm giảm giá sâu (nếu có ghi chú riêng).</li></ul></div></div>`,
    warranty: `<div class="panel-grid"><div><h3>Bảo hành ${S.warrantyMonths} tháng</h3><ul><li>Bong keo, hở đế do lỗi sản xuất.</li><li>Đứt chỉ ở các đường may chính.</li><li>Lỗi phom giày so với mẫu công bố.</li></ul></div><div><h3>Không thuộc phạm vi bảo hành</h3><ul><li>Hao mòn tự nhiên khi sử dụng.</li><li>Hư hỏng do nước, hóa chất, nhiệt độ cao, tự sửa chữa.</li><li>Biến dạng do bảo quản không đúng cách.</li></ul><p class="muted">Mang theo mã đơn hàng hoặc liên hệ cửa hàng để được hỗ trợ.</p></div></div>`,
    privacy: `<div class="panel-grid"><div><h3>Dữ liệu chúng tôi thu thập</h3><ul><li>Họ tên, email, số điện thoại, địa chỉ nhận hàng khi bạn đăng ký, đặt hàng hoặc liên hệ.</li><li>Nội dung đánh giá, phản hồi và email đăng ký nhận tin.</li></ul><h3>Mục đích sử dụng</h3><ul><li>Xử lý đơn, giao hàng, đổi trả, chăm sóc sau mua và trả lời phản hồi.</li><li>Gửi thông tin mẫu mới nếu bạn đã đăng ký nhận tin.</li></ul></div><div><h3>Quyền của bạn</h3><ul><li>Yêu cầu xem, sửa hoặc xóa dữ liệu cá nhân qua email ${esc(S.email)}.</li><li>Hủy nhận tin bất cứ lúc nào.</li></ul><h3>Chia sẻ &amp; bảo vệ</h3><ul><li>Chỉ chia sẻ thông tin cần thiết cho đơn vị giao hàng; không bán dữ liệu cho bên thứ ba.</li><li>Tuân thủ Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 (hiệu lực từ 01/01/2026).</li></ul></div></div>`,
    ship: `<div class="panel-grid"><div><h3>Phí &amp; thời gian giao</h3><ul><li><b>Tiêu chuẩn:</b> 3–5 ngày · ${money(S.shipFee)}</li><li><b>Nhanh:</b> 1–2 ngày · ${money(S.expressFee)}</li><li><b>Miễn phí</b> vận chuyển tiêu chuẩn cho đơn từ ${money(S.freeShipFrom)}.</li></ul></div><div><h3>Lưu ý</h3><ul><li>Cho phép kiểm tra ngoại quan khi nhận hàng.</li><li>Thời gian có thể thay đổi vào dịp lễ, khuyến mại lớn.</li><li>Cung cấp đúng số điện thoại để shipper liên hệ.</li></ul></div></div>`
  };
  $('#policyPanel').innerHTML = P[t] + '<div class="note">Điều khoản cửa hàng cần được rà soát và cập nhật trước khi vận hành chính thức.</div>';
}
function toggleDrawer() { const d = $('#drawer'); d.classList.toggle('show'); document.querySelector('.hamburger').setAttribute('aria-expanded', d.classList.contains('show')); }

/* =====================================================================
   TRANG QUẢN TRỊ (chỉ ẩn/hiện ở phía trình duyệt — không phải bảo mật thật)
   ===================================================================== */
const A = {};
const def = (n, fn) => { A[n] = (...a) => { if (!isAdmin()) { toast('Cần quyền quản trị'); return; } return fn(...a); }; };
let adminTab = 'dash', oFilter = '', pQ = '';
const TABS = [['dash', 'Tổng quan'], ['products', 'Sản phẩm'], ['orders', 'Đơn hàng'], ['reviews', 'Đánh giá'], ['feedback', 'Liên hệ & góp ý'], ['promos', 'Khuyến mại'], ['users', 'Người dùng'], ['settings', 'Cài đặt']];
function openAdmin() {
  if (!isAdmin()) { toast('Vui lòng đăng nhập bằng tài khoản quản trị'); return openAuth('login', () => { if (isAdmin()) openAdmin(); else toast('Tài khoản này không có quyền quản trị'); }); }
  $('#admin').classList.add('show'); document.body.classList.add('lock'); adminRender();
}
function closeAdmin() { $('#admin').classList.remove('show'); if (!$('#modal').classList.contains('show')) document.body.classList.remove('lock'); }
function adminRender() {
  if (!isAdmin()) return closeAdmin();
  const nNew = orders.filter(o => o.status === 'new').length, nFb = feedback.filter(f => f.status === 'new').length;
  const badge = k => k === 'orders' && nNew ? `<span class="n">${nNew}</span>` : k === 'feedback' && nFb ? `<span class="n">${nFb}</span>` : '';
  $('#admin').innerHTML = `<div class="admin-bar"><div class="logo">SOLE<span style="color:var(--accent)">.</span>STUDIO / ADMIN</div><div style="display:flex;gap:8px"><button class="btn green small" onclick="closeAdmin()">← VỀ CỬA HÀNG</button><button class="btn light small" style="color:#fff;border-color:#fff" onclick="logout()">ĐĂNG XUẤT</button></div></div>
<div class="admin-layout"><div class="admin-side">${TABS.map(([k, l]) => `<button class="${adminTab === k ? 'on' : ''}" onclick="adminGo('${k}')">${l}${badge(k)}</button>`).join('')}</div><div class="admin-main" id="adminBody">${adminBody()}</div></div>`;
}
function adminGo(t) { adminTab = t; adminRender(); $('#admin').scrollTop = 0; }
function adminBody() {
  return ({ dash: aDash, products: aProducts, orders: aOrders, reviews: aReviews, feedback: aFeedback, promos: aPromos, users: aUsers, settings: aSettings }[adminTab] || aDash)();
}
const tbl = (head, rows) => `<div class="tbl-wrap"><table class="tbl"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td colspan="${head.length}" class="muted">Chưa có dữ liệu.</td></tr>`}</tbody></table></div>`;
const live = () => orders.filter(o => o.status !== 'cancelled');

function aDash() {
  const rev = orders.filter(o => o.status === 'done').reduce((s, o) => s + o.total, 0), low = products.filter(p => p.stock <= 5), ra = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (6 - i)); return d; });
  const vals = days.map(d => live().filter(o => new Date(o.date).toDateString() === d.toDateString()).reduce((s, o) => s + o.total, 0)), mx = Math.max(...vals, 1);
  const top = {}; live().forEach(o => o.items.forEach(i => top[i.name] = (top[i.name] || 0) + i.qty));
  const topL = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return `<h2>Tổng quan</h2><div class="admin-stats">
<div class="stat"><small>Đơn hàng</small><b>${orders.length}</b></div><div class="stat"><small>Doanh thu (đơn hoàn tất)</small><b>${money(rev)}</b></div><div class="stat"><small>Đơn chờ xử lý</small><b>${orders.filter(o => o.status === 'new').length}</b></div>
<div class="stat"><small>Sản phẩm</small><b>${products.length}</b></div><div class="stat"><small>Sắp hết hàng (≤5)</small><b>${low.length}</b></div><div class="stat"><small>Đánh giá TB</small><b>${ra ? ra.toFixed(1) + ' ★' : '–'}</b></div></div>
<h3>Doanh thu 7 ngày gần nhất</h3><div class="chart" role="img" aria-label="Biểu đồ doanh thu 7 ngày">${vals.map((v, i) => `<div title="${days[i].toLocaleDateString('vi-VN')}: ${money(v)}"><span>${v ? Math.round(v / 1000) + 'k' : ''}</span><i style="height:${v / mx * 100 * .8}%"></i></div>`).join('')}</div>
<div class="chart-lbl">${days.map(d => `<span>${d.getDate()}/${d.getMonth() + 1}</span>`).join('')}</div>
<div class="row2"><div><h3>Bán chạy</h3>${topL.length ? tbl(['Sản phẩm', 'Đã bán'], topL.map(([n, c]) => `<tr><td>${esc(n)}</td><td>${c}</td></tr>`)) : '<p class="muted">Chưa có đơn hàng. Thử đặt hàng từ cửa hàng để xem dữ liệu.</p>'}</div>
<div><h3>Cảnh báo tồn kho</h3>${low.length ? tbl(['Sản phẩm', 'Tồn'], low.map(p => `<tr><td>${esc(p.name)}</td><td>${p.stock <= 0 ? '<span class="pill bad">HẾT</span>' : p.stock}</td></tr>`)) : '<p class="muted">Tồn kho ổn.</p>'}</div></div>`;
}
function aProducts() {
  const l = products.filter(p => !pQ || norm(p.name + p.cat).includes(norm(pQ)));
  return `<h2>Sản phẩm</h2><div class="toolrow"><input placeholder="Tìm sản phẩm…" value="${esc(pQ)}" oninput="pQ=this.value;aProdRows()" aria-label="Tìm sản phẩm"><button class="btn small" onclick="A.editProduct(0)">+ THÊM SẢN PHẨM</button></div><div id="pRows">${prodTable(l)}</div>`;
}
const prodTable = l => tbl(['Ảnh', 'Tên', 'Danh mục', 'Giá', 'Tồn', ''], l.map(p => `<tr><td><span class="thumb" style="background:${bgOf(p)}">${visual(p, 0)}</span></td><td><b>${esc(p.name)}</b><br><span class="muted">${esc(p.colorName)}${p.tag ? ' · ' + esc(p.tag) : ''}</span></td><td>${esc(p.cat)}</td><td>${money(p.price)}${isSale(p) ? `<br><span class="price-old" style="margin:0">${money(p.oldPrice)}</span> <span class="pill bad">-${offPct(p)}%</span>` : ''}</td><td>${p.stock <= 0 ? '<span class="pill bad">HẾT</span>' : p.stock}</td><td><div class="acts"><button class="btn light small" onclick="A.editProduct(${p.id})">SỬA</button><button class="btn light small" onclick="A.delProduct(${p.id})">XÓA</button></div></td></tr>`));
function aProdRows() { $('#pRows').innerHTML = prodTable(products.filter(p => !pQ || norm(p.name + p.cat).includes(norm(pQ)))); }
let EI = [];
def('editProduct', id => {
  const p = id ? prod(id) : { id: 0, name: '', cat: 'Low-top', desc: '', long: LONG, price: 799000, oldPrice: 0, tag: '', colorName: '', art: { color: '#f5f4ec', accent: '#aab29a', bg: '#e9e8e0' }, stock: 10, images: [] };
  EI = imgs(p).slice();
  const cats = [...new Set(['Low-top', 'High-top', 'Retro Court', ...products.map(x => x.cat)])];
  openModal(`<div class="eyebrow">QUẢN TRỊ</div><h2>${id ? 'Sửa' : 'Thêm'} sản phẩm</h2><form onsubmit="A.saveProduct(event,${id})" novalidate>
<div class="row2"><div class="field"><label for="pName">Tên sản phẩm *</label><input id="pName" required maxlength="80" value="${esc(p.name)}"></div><div class="field"><label for="pCat">Danh mục</label><input id="pCat" list="catList" maxlength="40" value="${esc(p.cat)}"><datalist id="catList">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist></div></div>
<div class="field"><label for="pDesc">Mô tả ngắn</label><input id="pDesc" maxlength="140" value="${esc(p.desc)}"></div>
<div class="field"><label for="pLong">Thông số (mỗi dòng một ý)</label><textarea id="pLong" rows="4" maxlength="600">${esc(p.long)}</textarea></div>
<div class="row3"><div class="field"><label for="pPrice">Giá bán hiện tại (₫) *</label><input id="pPrice" type="number" min="1000" step="1000" value="${p.price}"></div><div class="field"><label for="pOld">Giá cũ (₫) — để 0 nếu không giảm</label><input id="pOld" type="number" min="0" step="1000" value="${p.oldPrice || 0}"></div><div class="field"><label for="pStock">Tồn kho</label><input id="pStock" type="number" min="0" step="1" value="${p.stock}"></div></div>
<div class="row2"><div class="field"><label for="pColor">Tên màu</label><input id="pColor" maxlength="30" value="${esc(p.colorName)}"></div><div class="field"><label for="pTag">Nhãn (vd. NEW DESIGN)</label><input id="pTag" maxlength="24" value="${esc(p.tag)}"></div></div>
<div class="lbl">Màu minh họa SVG</div><div class="colorrow" style="margin:8px 0 14px"><label>Thân giày <input type="color" id="cUp" value="${isHex(p.art.color) ? p.art.color : '#f5f4ec'}"></label><label>Chi tiết <input type="color" id="cAc" value="${isHex(p.art.accent) ? p.art.accent : '#aab29a'}"></label><label>Nền <input type="color" id="cBg" value="${isHex(p.art.bg) ? p.art.bg : '#e9e8e0'}"></label></div>
<div class="lbl">Ảnh sản phẩm tải lên (tối đa 3, tự động thu nhỏ)</div><div class="img-edit" id="imgEdit"></div><input type="file" accept="image/png,image/jpeg,image/webp" multiple onchange="A.pickImgs(this)" aria-label="Tải ảnh">
<p class="muted">Nếu không tải ảnh, hệ thống dùng 3 góc nhìn minh họa SVG theo màu bên trên.</p><div class="err" id="pErr" role="alert"></div>
<button class="btn" type="submit">LƯU SẢN PHẨM</button></form>`, 'wide');
  renderImgEdit();
});
function renderImgEdit() { const el = $('#imgEdit'); if (el) el.innerHTML = EI.map((s, i) => `<div><img src="${s}" alt="Ảnh ${i + 1}"><button type="button" onclick="EI.splice(${i},1);renderImgEdit()" aria-label="Xóa ảnh">×</button></div>`).join(''); }
def('pickImgs', input => {
  [...input.files].slice(0, 3 - EI.length).forEach(f => {
    if (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 6e6) return toast('Chỉ nhận PNG/JPG/WEBP dưới 6MB');
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => { const k = Math.min(1, 720 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); EI.push(c.toDataURL('image/jpeg', .8)); URL.revokeObjectURL(url); renderImgEdit(); };
    im.onerror = () => { URL.revokeObjectURL(url); toast('Không đọc được ảnh'); }; im.src = url;
  }); input.value = '';
});
def('saveProduct', (e, id) => {
  e.preventDefault(); const err = $('#pErr');
  const name = $('#pName').value.trim(), price = Math.round(+$('#pPrice').value), old = Math.round(+$('#pOld').value || 0), stock = Math.round(+$('#pStock').value);
  if (name.length < 2) return err.textContent = 'Vui lòng nhập tên sản phẩm.';
  if (!(price >= 1000)) return err.textContent = 'Giá bán không hợp lệ.';
  if (old && old <= price) return err.textContent = 'Giá cũ phải lớn hơn giá bán hiện tại (hoặc để 0).';
  if (!(stock >= 0)) return err.textContent = 'Tồn kho không hợp lệ.';
  const d = { name, cat: $('#pCat').value.trim() || 'Khác', desc: $('#pDesc').value.trim(), long: $('#pLong').value.trim(), price, oldPrice: old, stock, colorName: $('#pColor').value.trim(), tag: $('#pTag').value.trim(), art: { color: $('#cUp').value, accent: $('#cAc').value, bg: $('#cBg').value }, images: EI.slice(0, 3) };
  if (id) Object.assign(prod(id), d); else products.push({ id: Math.max(0, ...products.map(p => p.id)) + 1, created: Date.now(), ...d });
  if (!save.products()) toast('Không lưu được: bộ nhớ trình duyệt đầy (thử bớt ảnh)');
  closeModal(); renderShop(); adminRender(); toast('Đã lưu sản phẩm');
});
def('delProduct', id => {
  const p = prod(id); if (!p || !confirm(`Xóa "${p.name}"? Đánh giá của sản phẩm cũng bị xóa.`)) return;
  products = products.filter(x => x.id !== id); reviews = reviews.filter(r => r.pid !== id); cart = cart.filter(x => x.id !== id);
  save.products(); save.reviews(); save.cart(); renderShop(); adminRender(); toast('Đã xóa sản phẩm');
});
function aOrders() {
  const l = orders.filter(o => !oFilter || o.status === oFilter);
  return `<h2>Đơn hàng</h2><div class="toolrow"><select onchange="oFilter=this.value;adminRender()" aria-label="Lọc trạng thái"><option value="">Tất cả trạng thái</option>${Object.entries(ST).map(([k, v]) => `<option value="${k}" ${oFilter === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select><span class="muted">${l.length} đơn</span></div>
${l.length ? l.map(o => `<div class="ord"><div class="ord-h"><div><b>${o.code}</b> · ${fmtDate(o.date)}</div><label>Trạng thái <select onchange="A.setStatus('${o.code}',this.value)">${Object.entries(ST).map(([k, v]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></label> <button class="btn light small" onclick="A.setTracking('${o.code}')">MÃ VẬN ĐƠN</button></div>
<b>${esc(o.name)}</b> · ${esc(o.phone)}<br>${esc(o.address)}${o.note ? `<br><i>Ghi chú: ${esc(o.note)}</i>` : ''}<br>${o.items.map(i => `${esc(i.name)} · size ${i.size} × ${i.qty} (${money(i.price)})`).join('<br>')}<br>
Tạm tính ${money(o.subtotal)}${o.discount ? ` · giảm ${money(o.discount)}` : ''}${o.promo ? ` (mã ${esc(o.promo)})` : ''} · ship ${money(o.shipping)} (${o.method === 'express' ? 'nhanh' : 'tiêu chuẩn'}) · <b>Tổng ${money(o.total)}</b> · ${o.payment === 'bank' ? 'Chuyển khoản' : 'COD'}${o.tracking ? ' · Vận đơn: ' + esc(o.carrier || '') + ' ' + esc(o.tracking) : ''}</div>`).join('') : '<p class="muted">Chưa có đơn hàng. Thử đặt hàng từ cửa hàng để xem dữ liệu ở đây.</p>'}`;
}
def('setTracking', c => { const o = orders.find(x => x.code === c); if (!o) return; const t = prompt('Đơn vị giao hàng và mã vận đơn (vd: GHN GHN123456):', o.tracking ? (o.carrier + ' ' + o.tracking).trim() : ''); if (t === null) return; const [a, ...r] = t.trim().split(/\s+/); o.carrier = r.length ? a : ''; o.tracking = r.length ? r.join(' ') : (a || ''); save.orders(); adminRender(); toast('Đã lưu mã vận đơn'); });
def('setStatus', (c, v) => { setOrderStatus(c, v); adminRender(); toast('Đã cập nhật trạng thái'); });
function aReviews() {
  const l = [...reviews].sort((a, b) => b.date - a.date);
  return `<h2>Đánh giá &amp; bình luận</h2>${l.length ? l.map(r => { const p = prod(r.pid); return `<div class="ord"><div class="ord-h"><div><b>${esc(r.name)}</b> ${starsHtml(r.rating)} · ${fmtDate(r.date)} ${r.sample ? '<span class="pill">MẪU</span>' : ''}</div><div class="acts"><button class="btn light small" onclick="A.replyReview(${r.id})">TRẢ LỜI</button><button class="btn light small" onclick="delReview(${r.id})">XÓA</button></div></div>Sản phẩm: <b>${p ? esc(p.name) : '(đã xóa)'}</b><br>${esc(r.text)}${r.reply ? `<div class="review reply" style="margin:8px 0 0"><b>Trả lời:</b> ${esc(r.reply)}</div>` : ''}</div>`; }).join('') : '<p class="muted">Chưa có đánh giá.</p>'}`;
}
def('replyReview', id => { const r = reviews.find(x => x.id === id); if (!r) return; const t = prompt('Nội dung trả lời (để trống để xóa trả lời):', r.reply || ''); if (t === null) return; r.reply = t.trim().slice(0, 400); save.reviews(); adminRender(); });
function aFeedback() {
  return `<h2>Liên hệ &amp; góp ý</h2>${feedback.length ? feedback.map(f => `<div class="ord"><div class="ord-h"><div><span class="pill ${f.status === 'new' ? 'blue' : 'ok'}">${f.status === 'new' ? 'MỚI' : 'ĐÃ XỬ LÝ'}</span> <b>${esc(f.type)}</b> · ${fmtDate(f.date)}</div><div class="acts"><button class="btn light small" onclick="A.toggleFb(${f.id})">${f.status === 'new' ? 'ĐÁNH DẤU ĐÃ XỬ LÝ' : 'MỞ LẠI'}</button><button class="btn light small" onclick="A.delFb(${f.id})">XÓA</button></div></div><b>${esc(f.name)}</b> · <a href="mailto:${esc(f.email)}">${esc(f.email)}</a>${f.phone ? ' · ' + esc(f.phone) : ''}${f.rating ? ` · hài lòng ${f.rating}/5` : ''}<br>${esc(f.msg)}</div>`).join('') : '<p class="muted">Chưa có tin nhắn. Thử gửi từ form Liên hệ trên trang chủ.</p>'}
<h3 style="margin-top:22px">Đăng ký nhận tin (${store.get('subs', []).length})</h3>${store.get('subs', []).length ? store.get('subs', []).map(esc).join('<br>') : '<p class="muted">Chưa có email đăng ký.</p>'}`;
}
def('toggleFb', id => { const f = feedback.find(x => x.id === id); if (f) { f.status = f.status === 'new' ? 'done' : 'new'; save.feedback(); adminRender(); } });
def('delFb', id => { if (!confirm('Xóa tin nhắn này?')) return; feedback = feedback.filter(x => x.id !== id); save.feedback(); adminRender(); });
function aPromos() {
  const TY = { percent: 'Giảm %', amount: 'Giảm tiền', ship: 'Miễn phí ship' };
  return `<h2>Khuyến mại</h2><form class="card" onsubmit="A.addPromo(event)" novalidate style="margin-bottom:16px"><div class="lbl">Thêm mã khuyến mại</div><div class="row3"><div class="field"><label for="prCode">Mã</label><input id="prCode" maxlength="20" required></div><div class="field"><label for="prType">Loại</label><select id="prType"><option value="percent">Giảm theo %</option><option value="amount">Giảm số tiền</option><option value="ship">Miễn phí ship</option></select></div><div class="field"><label for="prVal">Giá trị (% hoặc ₫)</label><input id="prVal" type="number" min="0" value="10"></div></div><div class="row2"><div class="field"><label for="prMin">Đơn tối thiểu (₫)</label><input id="prMin" type="number" min="0" step="1000" value="0"></div><div class="field"><label for="prDesc">Mô tả</label><input id="prDesc" maxlength="100"></div></div><div class="err" id="prErr"></div><button class="btn small" type="submit">THÊM MÃ</button></form>
${tbl(['Mã', 'Loại', 'Giá trị', 'Tối thiểu', 'Mô tả', 'Trạng thái', ''], promos.map(p => `<tr><td><b>${esc(p.code)}</b></td><td>${TY[p.type]}</td><td>${p.type === 'percent' ? p.value + '%' : p.type === 'amount' ? money(p.value) : '—'}</td><td>${money(p.min)}</td><td>${esc(p.desc)}</td><td><span class="pill ${p.active ? 'ok' : ''}">${p.active ? 'ĐANG BẬT' : 'TẮT'}</span></td><td><div class="acts"><button class="btn light small" onclick="A.togglePromo(${p.id})">${p.active ? 'TẮT' : 'BẬT'}</button><button class="btn light small" onclick="A.delPromo(${p.id})">XÓA</button></div></td></tr>`))}
<p class="muted">Giá cũ / giá mới của từng sản phẩm được đặt trong mục Sản phẩm (nhập "Giá cũ" lớn hơn giá bán để bật giảm giá).</p>`;
}
def('addPromo', e => {
  e.preventDefault(); const code = $('#prCode').value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, ''), type = $('#prType').value, val = +$('#prVal').value, err = $('#prErr');
  if (!code) return err.textContent = 'Mã chỉ gồm chữ, số, gạch.'; if (promos.some(p => p.code === code)) return err.textContent = 'Mã đã tồn tại.';
  if (type === 'percent' && !(val > 0 && val <= 90)) return err.textContent = 'Phần trăm từ 1 đến 90.'; if (type === 'amount' && !(val > 0)) return err.textContent = 'Số tiền phải > 0.';
  promos.push({ id: Date.now(), code, type, value: type === 'ship' ? 0 : val, min: Math.max(0, +$('#prMin').value || 0), desc: $('#prDesc').value.trim(), active: true }); save.promos(); adminRender(); toast('Đã thêm mã ' + code);
});
def('togglePromo', id => { const p = promos.find(x => x.id === id); if (p) { p.active = !p.active; save.promos(); adminRender(); } });
def('delPromo', id => { if (!confirm('Xóa mã này?')) return; promos = promos.filter(x => x.id !== id); save.promos(); adminRender(); });
function aUsers() {
  return `<h2>Người dùng</h2>${tbl(['Tên', 'Email', 'Vai trò', 'Ngày tạo', 'Đơn', ''], users.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td><span class="pill ${u.role === 'admin' ? 'warn' : ''}">${u.role === 'admin' ? 'QUẢN TRỊ' : 'KHÁCH'}</span></td><td>${new Date(u.created).toLocaleDateString('vi-VN')}</td><td>${orders.filter(o => o.uid === u.id).length}</td><td>${u.role !== 'admin' ? `<button class="btn light small" onclick="A.delUser(${u.id})">XÓA</button>` : ''}</td></tr>`))}`;
}
def('delUser', id => { if (!confirm('Xóa tài khoản này? Đơn hàng cũ vẫn được giữ.')) return; users = users.filter(u => u.id !== id || u.role === 'admin'); save.users(); adminRender(); });
function aSettings() {
  return `<h2>Cài đặt cửa hàng</h2><form class="card" onsubmit="A.saveSettings(event)" novalidate>
<div class="field" style="margin-top:0"><label for="sTop">Dòng thông báo trên cùng</label><input id="sTop" maxlength="120" value="${esc(S.topbar)}"></div>
<div class="field"><label for="sAddr">Địa chỉ cửa hàng (dùng cho Google Maps)</label><input id="sAddr" maxlength="200" value="${esc(S.address)}"></div>
<div class="row3"><div class="field"><label for="sPhone">Điện thoại</label><input id="sPhone" maxlength="30" value="${esc(S.phone)}"></div><div class="field"><label for="sEmail">Email</label><input id="sEmail" maxlength="80" value="${esc(S.email)}"></div><div class="field"><label for="sHours">Giờ mở cửa</label><input id="sHours" maxlength="60" value="${esc(S.hours)}"></div></div>
<div class="row3"><div class="field"><label for="sShip">Phí ship tiêu chuẩn (₫)</label><input id="sShip" type="number" min="0" step="1000" value="${S.shipFee}"></div><div class="field"><label for="sExp">Phí ship nhanh (₫)</label><input id="sExp" type="number" min="0" step="1000" value="${S.expressFee}"></div><div class="field"><label for="sFree">Miễn phí ship từ (₫)</label><input id="sFree" type="number" min="0" step="10000" value="${S.freeShipFrom}"></div></div>
<div class="row2"><div class="field"><label for="sBankId">Mã ngân hàng VietQR (vd VCB, MB, TPB)</label><input id="sBankId" maxlength="20" value="${esc(S.bankId || 'VCB')}"></div><div class="field"><label for="sBankName">Tên ngân hàng</label><input id="sBankName" maxlength="60" value="${esc(S.bankName || 'Vietcombank')}"></div></div><div class="row2"><div class="field"><label for="sBankAccount">Số tài khoản nhận tiền</label><input id="sBankAccount" maxlength="30" value="${esc(S.bankAccount || '')}"></div><div class="field"><label for="sBankAccountName">Tên chủ tài khoản</label><input id="sBankAccountName" maxlength="80" value="${esc(S.bankAccountName || '')}"></div></div><p class="muted">Tài khoản này sẽ được dùng để tạo QR VietQR. Không dùng tài khoản giả khi nhận tiền thật.</p><div class="row2"><div class="field"><label for="sRet">Số ngày đổi trả</label><input id="sRet" type="number" min="0" value="${S.returnDays}"></div><div class="field"><label for="sWar">Số tháng bảo hành</label><input id="sWar" type="number" min="0" value="${S.warrantyMonths}"></div></div>
<div class="field"><label for="sSale">Hạn kết thúc Flash Sale</label><input id="sSale" type="datetime-local" value="${new Date(S.saleEnd - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16)}"></div>
<button class="btn" type="submit">LƯU CÀI ĐẶT</button></form>
<h3 style="margin-top:26px">Dữ liệu cửa hàng</h3><div class="acts"><button class="btn light small" onclick="A.exportData()">XUẤT DỮ LIỆU (JSON)</button><button class="btn danger small" onclick="A.resetAll()">XÓA TOÀN BỘ & KHÔI PHỤC DỮ LIỆU MẪU</button></div>`;
}
def('saveSettings', e => {
  e.preventDefault(); const n = id => Math.max(0, Math.round(+$(id).value || 0));
  S = { ...S, topbar: $('#sTop').value.trim(), address: $('#sAddr').value.trim() || DEF_SETTINGS.address, phone: $('#sPhone').value.trim(), email: $('#sEmail').value.trim(), hours: $('#sHours').value.trim(), shipFee: n('#sShip'), expressFee: n('#sExp'), freeShipFrom: n('#sFree'), returnDays: n('#sRet'), warrantyMonths: n('#sWar'), saleEnd: $('#sSale').value ? new Date($('#sSale').value).getTime() : S.saleEnd, bankId: $('#sBankId').value.trim() || 'VCB', bankName: $('#sBankName').value.trim(), bankAccount: $('#sBankAccount').value.trim(), bankAccountName: $('#sBankAccountName').value.trim() };
  save.settings(); renderStore(); renderSale(); toast('Đã lưu cài đặt');
});
def('exportData', () => {
  const data = { exportedAt: new Date().toISOString(), products, orders, reviews, feedback, promos, settings: S, subscribers: store.get('subs', []), users: users.map(({ pass, ...u }) => u) };
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); a.download = 'sole-studio-data.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
def('resetAll', () => {
  if (!confirm('Xóa toàn bộ dữ liệu (sản phẩm, đơn, đánh giá, tài khoản...) và khôi phục dữ liệu ban đầu?')) return;
  try { Object.keys(localStorage).filter(k => k.startsWith('sole2_')).forEach(k => localStorage.removeItem(k)); } catch (e) { }
  location.reload();
});


/* ---------- slide navigation between store sections ---------- */
let soleSlideCurrent = null;
// Trang chủ là một màn hình độc lập; các mục điều hướng mở màn hình riêng.
function soleHome(){
  const hero=document.querySelector('#top > section.hero');
  document.body.classList.add('slide-view');
  document.querySelectorAll('#top > section.slide-active').forEach(x=>x.classList.remove('slide-active'));
  if(hero) hero.classList.add('slide-active');
  soleSlideCurrent='home'; window.scrollTo({top:0,behavior:'smooth'});
}
function soleSlideTo(id){
  const target=document.getElementById(id); if(!target || !target.matches('main#top > section')) return;
  document.body.classList.add('slide-view'); document.querySelectorAll('#top > section.slide-active').forEach(x=>x.classList.remove('slide-active'));
  target.classList.add('slide-active'); soleSlideCurrent=id;
  window.scrollTo({top:0,behavior:'smooth'});
}
function soleRouteHash(hash){
  if(!hash || hash==='#top' || hash==='#' || hash==='#home'){soleHome();return true;}
  const id=hash.slice(1); const target=document.getElementById(id);
  if(target && target.matches('main#top > section')){soleSlideTo(id);return true;}
  return false;
}
document.addEventListener('click',function(e){
 const a=e.target.closest('a[href^="#"]'); if(!a)return; const hash=a.getAttribute('href');
 if(hash==='#top'||hash==='#'){e.preventDefault();soleHome();return;}
 if(soleRouteHash(hash)){e.preventDefault(); if(document.getElementById('drawer')?.classList.contains('show'))toggleDrawer();}
});

/* ---------- khởi tạo ---------- */
$('#fQ').addEventListener('input', e => { F.q = e.target.value; renderGrid(); });
$('#fSort').addEventListener('change', e => { F.sort = e.target.value; renderGrid(); });
$('#fPrice').addEventListener('change', e => { F.price = e.target.value; renderGrid(); });
$('#fColor').addEventListener('change', e => { F.color = e.target.value; renderGrid(); });
$('#fStock').addEventListener('change', e => { F.stock = e.target.checked; renderGrid(); });
$('#fSale').addEventListener('change', e => { F.sale = e.target.checked; renderGrid(); });
$('#catChips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; F.cat = b.dataset.c; renderShop(); });
$('#policyTabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) renderPolicy(b.dataset.t); });
if (session && !me()) { session = null; store.set('session', null); }
remoteLoadProducts().then(ok => { if (ok) { renderShop(); renderStore(); updateAuthUI(); updateCartCount(); } });
renderShop(); renderStore(); renderRateInput(); updateAuthUI(); updateCartCount();
// Luon mo website tai Trang chu rieng khi khoi dong, tranh hien section cu/Flash Sale.
soleHome();
setInterval(tick, 1000);
