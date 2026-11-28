'use strict';
/* ===== MA'LUMOTLAR =====
   price (so'm, raqam), year (raqam), status ("Yangi" | "Mavjud"), engine, hp,
   transmission, fuel, specs ([]) maydonlarini FAQAT rasmiy dilerlardan
   (jetour.com.uz, jetour-motor.uz, jetourglobal.com) tasdiqlab to'ldiring.
   null bo'lsa, saytda "Diler bilan aniqlang" ko'rsatiladi. */
const CARS = [
  { id: 't1', name: 'JETOUR T1', img: 'https://jetour.com.uz/uploads/model-show/6965c1cc02e96_1768276428.webp', local: 'images/jetour-t1.jpg' },
  { id: 't2', name: 'JETOUR T2', img: 'https://jetour.com.uz/uploads/model-show/6965c1c47cfe5_1768276420.webp', local: 'images/jetour-t2.jpg' },
  { id: 'x50', name: 'JETOUR X50+', img: 'https://jetour.com.uz/uploads/model-show/6a7af5f4d3f63_1786443252.webp', local: 'images/jetour-x50.jpg' },
  { id: 'x70', name: 'JETOUR X70+', img: 'https://jetour.com.uz/uploads/model-show/6a7d624d45390_1786602061.png', local: 'images/jetour-x70.jpg' },
  { id: 'dashing', name: 'JETOUR DASHING', img: 'https://jetour.com.uz/uploads/model-show/6a7d621369927_1786602003.png', local: 'images/jetour-dashing.jpg' }
].map(c => Object.assign({ price: null, year: null, status: 'Mavjud', engine: null, hp: null, transmission: null, fuel: null, specs: [] }, c));

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const TBA = 'Diler bilan aniqlang';
const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const FALLBACK = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><rect width="640" height="400" fill="#1a1a1a"/><text x="320" y="205" fill="#c9a45c" font-family="sans-serif" font-size="28" text-anchor="middle" letter-spacing="8">JETOUR</text></svg>');
const fmtPrice = p => p == null ? 'Narx so‘rov bo‘yicha' : p.toLocaleString('ru-RU') + " so'm dan boshlab";
const val = (v, suf = '') => v == null || v === '' ? TBA : v + suf;

/* ===== LOADER ===== */
window.addEventListener('load', () => setTimeout(() => $('#loader').classList.add('off'), 400));

/* ===== NAVBAR / MOBIL MENYU ===== */
const burger = $('#burger'), menu = $('#menu');
const setMenu = o => { menu.classList.toggle('open', o); burger.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
$$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));

/* ===== SCROLL: reveal, parallax, back to top ===== */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
const observeReveal = () => $$('.reveal:not(.in)').forEach(el => io.observe(el));
observeReveal();
const heroBg = $('#heroBg'), topBtn = $('#top');
let ticking = false;
window.addEventListener('scroll', () => {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => {
    const y = window.scrollY;
    if (y < 1200) heroBg.style.transform = `translate3d(0,${y * .25}px,0)`;
    topBtn.classList.toggle('show', y > 600);
    ticking = false;
  });
}, { passive: true });
topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ===== KATALOG ===== */
const grid = $('#grid');
function fillSelect(sel, values) { values.forEach(v => sel.append(new Option(v, v))); }
fillSelect($('#fModel'), CARS.map(c => c.name));
fillSelect($('#fYear'), [...new Set(CARS.map(c => c.year).filter(Boolean))].sort((a, b) => b - a));
fillSelect($('#fStatus'), [...new Set(CARS.map(c => c.status).filter(Boolean))]);
fillSelect($('#tdModel'), CARS.map(c => c.name));
$('#chips').innerHTML = CARS.map(c => `<button data-model="${esc(c.name)}">${esc(c.name)}</button>`).join('');
$('#chips').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $('#fModel').value = b.dataset.model; render();
  $('#cars').scrollIntoView({ behavior: 'smooth' });
});

function cardHTML(c) {
  return `<article class="card reveal">
    <div class="pic"><img src="${esc(c.img)}" alt="${esc(c.name)} avtomobili" loading="lazy" data-fb data-local="${esc(c.local)}"></div>
    <div class="body"><h3>${esc(c.name)}</h3><div class="price">${fmtPrice(c.price)}</div>
    <div class="meta"><span>Yil: ${val(c.year)}</span><span>Holat: ${val(c.status)}</span><span>Dvigatel: ${val(c.engine)}</span></div>
    <button class="btn ghost" data-detail="${c.id}">Batafsil ko‘rish</button></div></article>`;
}
function render() {
  const q = $('#q').value.trim().toLowerCase(), m = $('#fModel').value, y = $('#fYear').value, s = $('#fStatus').value, so = $('#fSort').value;
  let list = CARS.filter(c => (!q || c.name.toLowerCase().includes(q)) && (!m || c.name === m) && (!y || String(c.year) === y) && (!s || c.status === s));
  if (so) list.sort((a, b) => {
    if (a.price == null) return 1; if (b.price == null) return -1;
    return so === 'asc' ? a.price - b.price : b.price - a.price;
  });
  grid.innerHTML = list.length ? list.map(cardHTML).join('') : '<p class="empty">Hech narsa topilmadi.</p>';
  bindImgFallback(grid); observeReveal();
}
function bindImgFallback(root) {
  $$('img[data-fb]', root).forEach(img => {
    const loc = img.dataset.local;
    img.addEventListener('error', function h() {
      if (loc && img.src.indexOf(loc) === -1) { img.src = loc; } else { img.removeEventListener('error', h); img.src = FALLBACK; }
    });
    if (img.complete && img.naturalWidth === 0) img.dispatchEvent(new Event('error'));
  });
}
['#q', '#fModel', '#fYear', '#fStatus', '#fSort'].forEach(id => $(id).addEventListener('input', render));
$('#clear').addEventListener('click', () => { ['#q', '#fModel', '#fYear', '#fStatus', '#fSort'].forEach(id => $(id).value = ''); render(); });
render();

/* ===== MODAL ===== */
let lastFocus = null;
function openModal(m) { lastFocus = document.activeElement; m.classList.add('open'); document.body.style.overflow = 'hidden'; const f = $('button,input', m); f && f.focus(); }
function closeModal() { $$('.modal.open').forEach(m => m.classList.remove('open')); document.body.style.overflow = ''; lastFocus && lastFocus.focus(); }
$$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m || e.target.hasAttribute('data-close')) closeModal(); }));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

grid.addEventListener('click', e => {
  const b = e.target.closest('[data-detail]'); if (!b) return;
  const c = CARS.find(x => x.id === b.dataset.detail);
  $('#carBody').innerHTML = `<h2>${esc(c.name)}</h2>
    <div class="det-pic"><img src="${esc(c.img)}" alt="${esc(c.name)} katta rasm" data-fb data-local="${esc(c.local)}"></div>
    <p class="price">${fmtPrice(c.price)}</p>
    <div class="spec">
      <div><span>Ishlab chiqarilgan yili</span>${val(c.year)}</div><div><span>Holati</span>${val(c.status)}</div>
      <div><span>Dvigatel</span>${val(c.engine)}</div><div><span>Ot kuchi</span>${val(c.hp, ' ot kuchi')}</div>
      <div><span>Transmissiya</span>${val(c.transmission)}</div><div><span>Yoqilg‘i turi</span>${val(c.fuel)}</div>
    </div>
    ${c.specs.length ? '<ul>' + c.specs.map(s => `<li>${esc(s)}</li>`).join('') + '</ul>' : `<p class="note">Texnik xususiyatlar ${TBA.toLowerCase()}: rasmiy dilerlarda tasdiqlangan ma'lumotlargina ko‘rsatiladi.</p>`}
    <button class="btn gold" id="tdFromCar" data-model="${esc(c.name)}">Test-drayvga yozilish</button>`;
  bindImgFallback($('#carBody')); openModal($('#carModal'));
});
$('#carBody').addEventListener('click', e => {
  const b = e.target.closest('#tdFromCar'); if (!b) return;
  closeModal(); $('#tdModel').value = b.dataset.model; $('#testdrive').scrollIntoView({ behavior: 'smooth' });
});

/* ===== LOGIN / RO'YXATDAN O'TISH (frontend demo) ===== */
const authModal = $('#authModal'), loginForm = $('#loginForm'), regForm = $('#regForm');
function setTab(t) {
  loginForm.classList.toggle('on', t === 'login'); regForm.classList.toggle('on', t === 'register');
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
}
$$('[data-auth]').forEach(b => b.addEventListener('click', () => { setMenu(false); setTab(b.dataset.auth); openModal(authModal); }));
$$('.tabs button').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
$$('.eye').forEach(b => b.addEventListener('click', () => {
  const i = b.previousElementSibling, show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.textContent = show ? 'Yashir' : 'Ko‘rsat';
}));

const rules = {
  name: v => /^\S+\s+\S+/.test(v.trim()) || 'Ism va familiyani kiriting.',
  phone: v => /^\+?998\d{9}$/.test(v.replace(/[\s()-]/g, '')) || 'Telefon: +998901234567 formatida.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Email noto‘g‘ri.',
  password: v => v.length >= 8 && /\d/.test(v) && /[A-Za-z]/.test(v) || 'Parol kamida 8 belgi, harf va raqamdan iborat bo‘lsin.'
};
function validate(form) {
  let ok = true;
  $$('input', form).forEach(inp => {
    const n = inp.name; let r = true;
    if (rules[n]) r = rules[n](inp.value);
    if (n === 'confirm') r = inp.value === form.password.value && inp.value !== '' || 'Parollar mos emas.';
    if (form === loginForm && n === 'password') r = inp.value ? true : 'Parolni kiriting.';
    const err = r === true ? '' : r;
    inp.classList.toggle('bad', !!err); inp.closest('label').querySelector('small').textContent = err;
    if (err) ok = false;
  });
  return ok;
}
const msg = (f, t, bad) => { const p = $('.msg', f); p.textContent = t; p.classList.toggle('err', !!bad); };
const users = () => { try { return JSON.parse(localStorage.getItem('jt_users') || '[]'); } catch { return []; } };
regForm.addEventListener('submit', e => {
  e.preventDefault(); if (!validate(regForm)) return msg(regForm, '', 0);
  const list = users(), email = regForm.email.value.trim().toLowerCase();
  if (list.some(u => u.email === email)) return msg(regForm, 'Bu email allaqachon ro‘yxatdan o‘tgan.', 1);
  list.push({ name: regForm.name.value.trim(), phone: regForm.phone.value.trim(), email, password: regForm.password.value });
  try { localStorage.setItem('jt_users', JSON.stringify(list)); } catch { return msg(regForm, 'Brauzer xotirasi mavjud emas.', 1); }
  msg(regForm, 'Muvaffaqiyatli ro‘yxatdan o‘tdingiz! (demo)'); regForm.reset();
});
loginForm.addEventListener('submit', e => {
  e.preventDefault(); if (!validate(loginForm)) return msg(loginForm, '', 0);
  const u = users().find(x => x.email === loginForm.email.value.trim().toLowerCase() && x.password === loginForm.password.value);
  if (!u) return msg(loginForm, 'Email yoki parol noto‘g‘ri.', 1);
  msg(loginForm, `Xush kelibsiz, ${u.name}! (demo)`);
});

/* ===== TEST-DRAYV FORMASI ===== */
const td = $('#tdForm'), tdMsg = $('#tdMsg');
td.date.min = new Date().toISOString().slice(0, 10);
td.addEventListener('submit', e => {
  e.preventDefault();
  const bad = !td.name.value.trim() ? 'Ismingizni kiriting.' : rules.phone(td.phone.value) !== true ? 'Telefon raqam noto‘g‘ri.' :
    !td.model.value ? 'Modelni tanlang.' : !td.date.value ? 'Sanani tanlang.' : '';
  tdMsg.classList.toggle('err', !!bad);
  if (bad) { tdMsg.textContent = bad; return; }
  tdMsg.textContent = `Rahmat, ${td.name.value.trim()}! So‘rov qabul qilindi (demo, serverga yuborilmaydi).`; td.reset();
});
