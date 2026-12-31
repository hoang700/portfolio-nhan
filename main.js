'use strict';


const CONTACT_EMAIL = 'nhan60753@gmail.com';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

/* localStorage có thể bị trình duyệt chặn nên luôn bọc try/catch */
const storage = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* bỏ qua */ } }
};

/* Menu mobile */
const menu = $('#menu');
const menuToggle = $('#menuToggle');
function setMenu(open) {
  menu.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}
menuToggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });

/* Dark Mode */
const themeToggle = $('#themeToggle');
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
}
setTheme(storage.get('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  storage.set('theme', next);
});

/* Hiệu ứng gõ chữ */
const typing = $('#typing');
const topics = ['Android với Kotlin', 'Hệ quản trị cơ sở dữ liệu', 'Lập trình web'];
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let topic = 0;
  let length = topics[0].length;
  let step = -1;
  const type = () => {
    length += step;
    typing.textContent = topics[topic].slice(0, length);
    let delay = step > 0 ? 90 : 45;
    if (length === 0) { step = 1; topic = (topic + 1) % topics.length; }
    if (step > 0 && length === topics[topic].length) { step = -1; delay = 1800; }
    setTimeout(type, delay);
  };
  setTimeout(type, 1800);
}

/* Lọc dự án */
const filters = $$('.filter');
filters.forEach((button) => button.addEventListener('click', () => {
  filters.forEach((item) => {
    item.classList.toggle('active', item === button);
    item.setAttribute('aria-pressed', String(item === button));
  });
  const { filter } = button.dataset;
  $$('.project').forEach((card) => { card.hidden = filter !== 'all' && card.dataset.category !== filter; });
}));

/* Modal chi tiết dự án */
const modal = $('#projectModal');
$$('.detail-btn').forEach((button) => button.addEventListener('click', () => {
  const card = button.closest('.project');
  $('#modalTitle').textContent = card.querySelector('h3').textContent;
  $('#modalBody').replaceChildren(card.querySelector('template').content.cloneNode(true));
  modal.showModal();
}));
$('#modalClose').addEventListener('click', () => modal.close());
modal.addEventListener('click', (event) => { if (event.target === modal) modal.close(); });

/* Kiểm tra form liên hệ */
const form = $('#contactForm');
const rules = {
  name: (value) => (value.length >= 2 ? '' : 'Vui lòng nhập họ tên (ít nhất 2 ký tự).'),
  email: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? '' : 'Email chưa đúng định dạng.'),
  message: (value) => (value.length >= 10 ? '' : 'Lời nhắn cần ít nhất 10 ký tự.')
};
function validate(field) {
  const error = rules[field](form.elements[field].value.trim());
  $(`#${field}Error`).textContent = error;
  form.elements[field].setAttribute('aria-invalid', String(Boolean(error)));
  return !error;
}
Object.keys(rules).forEach((field) => form.elements[field].addEventListener('blur', () => validate(field)));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  $('#formStatus').textContent = '';
  const invalid = Object.keys(rules).filter((field) => !validate(field));
  if (invalid.length) { form.elements[invalid[0]].focus(); return; }
  if (!CONTACT_EMAIL) {
    $('#formStatus').textContent = 'Dữ liệu hợp lệ. Form chưa cấu hình email nên lời nhắn chưa được gửi.';
    return;
  }
  const { name, email, message } = Object.fromEntries(new FormData(form));
  const subject = encodeURIComponent(`Liên hệ từ ${name}`);
  const body = encodeURIComponent(`${message}\n\n${name} - ${email}`);
  location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  $('#formStatus').textContent = 'Đang mở ứng dụng mail, hãy bấm Gửi để hoàn tất.';
});

/* Cuộn: nút lên đầu trang, hiện dần section, đánh dấu menu */
const toTop = $('#toTop');
addEventListener('scroll', () => toTop.classList.toggle('show', scrollY > 500), { passive: true });
toTop.addEventListener('click', () => scrollTo({ top: 0 }));

if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const revealer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  }), { rootMargin: '0px 0px -60px' });
  $$('.reveal').forEach((section) => revealer.observe(section));

  const spy = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    $$('.menu a').forEach((link) => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
  }), { rootMargin: '-40% 0px -55%' });
  $$('main section').forEach((section) => spy.observe(section));
}

$('#year').textContent = new Date().getFullYear();
