/* ===== Контакты: меняются только здесь, на всех страницах сразу ===== */
const LINKS = {
  telegram: 'https://t.me/stalfitykt',
  whatsapp: 'https://wa.me/79243695111',
  phone: 'tel:+79243695111',
  vk: 'https://vk.ru/id710633212',
  email: 'mailto:stal.fit_ykt@mail.ru',
  // Ссылку на профиль MAX (вида https://max.ru/u/...) берут в приложении MAX
  max: ''
};

/* Подставляем адреса во все элементы с data-link="..." */
function applyLinks(root) {
  root.querySelectorAll('[data-link]').forEach(a => {
    a.href = LINKS[a.dataset.link];
    if (a.href.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
  });
}

/* ===== Бургер-меню ===== */
const burger = document.querySelector('.burger');
const nav = document.querySelector('.nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  document.body.classList.toggle('lock', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}
burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a, button')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
const wide = matchMedia('(min-width: 900px)');
if (wide.addEventListener) wide.addEventListener('change', () => setMenu(false)); // старые iPhone это не умеют

/* ===== Окно записи: создаётся скриптом, в HTML его копировать не нужно =====
   Кнопка открытия: любой элемент с атрибутом data-modal. Формы нет. */
document.body.insertAdjacentHTML('beforeend', `
<dialog class="modal" aria-labelledby="modal-title">
  <h3 id="modal-title">Запись на тренировку</h3>
  <p class="muted">Напишите или позвоните нам и назовите удобный филиал и время.</p>
  <div class="actions">
    <a class="btn btn-accent" data-link="phone">Позвонить</a>
    <button class="btn" type="button" data-max>MAX: скопировать номер</button>
    <a class="btn" data-link="telegram">Написать в Telegram</a>
    <a class="btn" data-link="whatsapp">Написать в WhatsApp</a>
    <button class="btn" type="button" data-close>Закрыть</button>
  </div>
</dialog>`);
const modal = document.querySelector('.modal:not(#buy)');
document.addEventListener('click', e => {
  const opener = e.target.closest('[data-modal]');
  if (opener) {
    const club = opener.dataset.club; // название филиала, если кнопка из его карточки
    modal.querySelector('p').textContent = 'Напишите или позвоните нам и назовите '
      + (club ? 'удобное время. Филиал: ' + club + '.' : 'удобный филиал и время.');
    modal.showModal();
    document.body.classList.add('lock');
  }
  if (e.target === modal || e.target.closest('[data-close]')) modal.close(); // фон или кнопка
});
modal.addEventListener('close', () => document.body.classList.remove('lock'));

/* ===== Общее: ссылки, активный пункт меню, год ===== */
applyLinks(document);
const page = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav a[href="' + page + '"]').forEach(a => a.setAttribute('aria-current', 'page'));
document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

/* ===== Вкладки филиалов (работает только на clubs.html) ===== */
const tabs = document.querySelectorAll('[data-tab]');
if (tabs.length) {
  const panels = document.querySelectorAll('[data-branch]');
  const showBranch = () => {
    const hash = location.hash.slice(1);
    const id = [...tabs].some(t => t.dataset.tab === hash) ? hash : 'branch-1';
    panels.forEach(p => p.hidden = id !== 'all' && p.dataset.branch !== id);
    tabs.forEach(t => {
      const active = t.dataset.tab === id;
      t.setAttribute('aria-pressed', active);
      // прокручиваем только ленту вкладок, а не всю страницу
      if (active) t.parentElement.scrollTo({ left: t.offsetLeft - 4 });
    });
  };
  tabs.forEach(t => t.addEventListener('click', () => {
    history.replaceState(null, '', '#' + t.dataset.tab);
    showBranch();
  }));
  window.addEventListener('hashchange', showBranch);
  showBranch();
}

/* ===== Калькулятор абонементов (только prices.html) ===== */
const tariffs = document.querySelectorAll('[data-prices]');
if (tariffs.length) {
  const TERMS = [1, 2, 3, 6, 12];
  const buy = document.getElementById('buy');
  const hint = document.querySelector('.hint');
  const rub = n => n.toLocaleString('ru-RU') + ' ₽';
  let term = 1, discount = 0, label = 'Без льгот (0%)';

  function render() {
    document.querySelectorAll('[data-term]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.term === term));
    document.querySelectorAll('[data-discount]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.discount === discount));
    tariffs.forEach(card => {
      const base = +card.dataset.prices.split(',')[TERMS.indexOf(term)];
      const price = Math.round(base * (100 - discount) / 100);
      const amount = card.querySelector('.amount');
      card.querySelector('.price').textContent = rub(price);
      card.querySelector('s').textContent = rub(base);
      card.querySelector('s').hidden = !discount;
      card.querySelector('.per').textContent = term > 1 ? '~' + rub(Math.round(price / term)) + ' / мес' : '';
      amount.classList.remove('flash');
      void amount.offsetWidth; // перезапуск анимации
      amount.classList.add('flash');
    });
  }

  document.querySelectorAll('[data-term]').forEach(b => b.addEventListener('click', () => {
    term = +b.dataset.term;
    hint.textContent = '';
    if (discount === 35 && term !== 1) {
      discount = 0; label = 'Без льгот (0%)';
      hint.textContent = 'Скидка 35% для сотрудников МВД действует только на абонемент сроком 1 месяц, поэтому здесь цены без скидки.';
    }
    render();
  }));
  document.querySelectorAll('[data-discount]').forEach(b => b.addEventListener('click', () => {
    discount = +b.dataset.discount;
    label = b.textContent;
    hint.textContent = '';
    if (discount === 35 && term !== 1) {
      term = 1;
      hint.textContent = 'Скидка 35% для сотрудников МВД действует только на абонемент сроком 1 месяц. Срок переключён на 1 мес.';
    }
    render();
  }));

  tariffs.forEach(card => card.querySelector('[data-buy]').addEventListener('click', () => {
    const name = card.querySelector('h3').textContent;
    const price = card.querySelector('.price').textContent;
    const text = `Здравствуйте! Хочу оформить абонемент «${name}», ${term} мес, цена на сайте ${price}.`
      + (discount ? ` Скидка ${discount}%.` : '');
    buy.querySelector('#buy-summary').textContent = `${name}, ${term} мес: ${price}`;
    buy.querySelectorAll('.wa').forEach(a => a.href = `https://wa.me/${a.dataset.phone}?text=${encodeURIComponent(text)}`);
    buy.showModal();
    document.body.classList.add('lock');
  }));
  buy.addEventListener('click', e => { if (e.target === buy || e.target.closest('[data-buy-close]')) buy.close(); });
  buy.addEventListener('close', () => document.body.classList.remove('lock'));
  render();
}

/* ===== MAX: открываем профиль, а пока ссылки нет, копируем номер ===== */
document.addEventListener('click', e => {
  const button = e.target.closest('[data-max]');
  if (!button) return;
  if (LINKS.max) { window.open(LINKS.max, '_blank', 'noopener'); return; }
  const fail = () => { button.textContent = 'MAX: +7 924-369-51-11'; };
  if (!navigator.clipboard) return fail();
  navigator.clipboard.writeText('+79243695111')
    .then(() => { button.textContent = 'Номер скопирован: найдите нас в MAX'; })
    .catch(fail);
});

/* ===== Уведомление о cookie ===== */
let seen = false;
try { seen = localStorage.getItem('cookie-ok') === '1'; } catch (e) {}
if (!seen) {
  document.body.insertAdjacentHTML('beforeend', `<div class="cookie" role="region" aria-label="Уведомление о cookie">
    <span>Мы используем cookie и технические данные. <a href="privacy.html">Подробнее</a></span>
    <button class="btn" type="button">Понятно</button></div>`);
  const bar = document.querySelector('.cookie');
  bar.querySelector('button').addEventListener('click', () => {
    try { localStorage.setItem('cookie-ok', '1'); } catch (e) {}
    bar.remove();
  });
}
