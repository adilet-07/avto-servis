// Меню на телефоне
const burger = document.querySelector('.burger');
const menu = document.getElementById('menu');
burger.addEventListener('click', () => {
  const open = menu.classList.toggle('is-open');
  burger.setAttribute('aria-expanded', open);
});
menu.addEventListener('click', (e) => {
  if (e.target.tagName === 'A') {
    menu.classList.remove('is-open');
    burger.setAttribute('aria-expanded', false);
  }
});

// Ползунок «До / После»
const ba = document.getElementById('ba');
const range = document.getElementById('ba-range');
range.addEventListener('input', () => ba.style.setProperty('--pos', range.value + '%'));

// Форма расчёта: пока никуда не отправляет, только проверяет поля
const form = document.getElementById('calc-form');
const msg = document.getElementById('form-msg');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  let ok = true;
  form.querySelectorAll('[required]').forEach((el) => {
    const bad = !el.value.trim() || (el.type === 'email' && !el.checkValidity());
    el.classList.toggle('is-error', bad);
    if (bad) ok = false;
  });
  msg.hidden = false;
  msg.textContent = ok
    ? 'Форма пока не подключена: заявка никуда не отправлена. Это демонстрация сайта.'
    : 'Заполните поля со звёздочкой — они подсвечены красным.';
});

// Подписка на новости: тоже пока не подключена
const subForm = document.getElementById('sub-form');
const subMsg = document.getElementById('sub-msg');
subForm.addEventListener('submit', (e) => {
  e.preventDefault();
  subMsg.hidden = false;
  subMsg.textContent = 'Подписка пока не подключена: адрес никуда не отправлен.';
});

// Карта с тремя адресами сервисов (бесплатная карта OpenStreetMap)
const addresses = document.getElementById('addresses');
if (window.L) {
  const map = L.map('map', { scrollWheelZoom: false });
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; участники OpenStreetMap',
  }).addTo(map);
  const points = [];
  addresses.querySelectorAll('button').forEach((btn) => {
    const pos = [Number(btn.dataset.lat), Number(btn.dataset.lon)];
    const link = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(btn.dataset.addr);
    const marker = L.marker(pos).addTo(map).bindPopup(
      '<b>' + btn.dataset.name + '</b><br>' + btn.dataset.addr +
      '<br><a href="' + link + '" target="_blank" rel="noopener">Открыть в Google Картах</a>'
    );
    points.push(pos);
    const select = () => addresses.querySelectorAll('button').forEach((b) => b.classList.toggle('is-active', b === btn));
    marker.on('click', select);
    btn.addEventListener('click', () => { select(); map.setView(pos, 15); marker.openPopup(); });
  });
  map.fitBounds(points, { padding: [40, 40] });
} else {
  document.getElementById('map').textContent = 'Карта не загрузилась — проверьте интернет.';
}

// Слайдер на первом экране: точки, автолистание раз в 5 секунд, листание пальцем
const hero = document.getElementById('hero');
const slides = hero.querySelectorAll('.hero__img');
const dots = hero.querySelectorAll('.hero__dots button');
const heroText = document.getElementById('hero-text');
let current = 0;
let timer = null;
function showSlide(n) {
  current = (n + slides.length) % slides.length;
  slides.forEach((s, i) => s.classList.toggle('is-active', i === current));
  dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
  heroText.innerHTML = '';
  dots[current].dataset.title.split('|').forEach((line, i) => {
    if (i) heroText.appendChild(document.createElement('br'));
    heroText.appendChild(document.createTextNode(line));
  });
}
function startAuto() { stopAuto(); timer = setInterval(() => showSlide(current + 1), 5000); }
function stopAuto() { clearInterval(timer); }
dots.forEach((d, i) => d.addEventListener('click', () => { showSlide(i); startAuto(); }));
hero.addEventListener('mouseenter', stopAuto);
hero.addEventListener('mouseleave', startAuto);
let touchX = null;
hero.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
hero.addEventListener('touchend', (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 40) { showSlide(current + (dx < 0 ? 1 : -1)); startAuto(); }
  touchX = null;
});
startAuto();
