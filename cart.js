'use strict';

let cart = getCart();

const gameSelect = document.getElementById('game');
const addBtn     = document.getElementById('addBtn');
const checkoutBtn = document.getElementById('checkoutBtn');

GAMES.forEach(function (game) {
  const option = document.createElement('option');
  option.value = game.id;
  option.textContent = game.title + ' — ' + money(game.price);
  gameSelect.appendChild(option);
});

function clearErrors() {
  ['name', 'email', 'phone', 'game', 'qty', 'promo', 'agree'].forEach(function (id) {
    setError(id, '');
  });
}

function getOrderSettings() {
  const deliveryRadio = document.querySelector('input[name="delivery"]:checked');
  const promoCode = document.getElementById('promo').value.trim().toUpperCase();
  return {
    delivery: Number(deliveryRadio.value),
    deliveryLabel: deliveryRadio.parentElement.textContent.trim(),
    gift: document.getElementById('gift').checked,
    promo: promoCode ? PROMOS[promoCode] : 0,
    promoCode: promoCode,
    customer: document.getElementById('name').value.trim(),
    phone: document.getElementById('phone').value.trim()
  };
}

/* ВАЛИДАЦИЯ */
function validateForm() {
  clearErrors();
  let ok = true;

  /* ФИО */
  const name = document.getElementById('name').value.trim();
  const namePattern = /^[А-Яа-яЁёA-Za-z][А-Яа-яЁёA-Za-z\s-]{1,49}$/;
  if (!namePattern.test(name) || name.split(/\s+/).length < 2) {
    setError('name', 'Укажите фамилию и имя (только буквы, минимум два слова)');
    ok = false;
  }

  /* EMAIL */
  const email = document.getElementById('email').value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
  if (!emailPattern.test(email)) {
    setError('email', 'Введите корректный e-mail, например ivan@mail.ru');
    ok = false;
  }

  /* ТЕЛЕФОН */
  const phoneDigits = document.getElementById('phone').value.replace(/\D/g, '');
  if (phoneDigits.length < 10 || phoneDigits.length > 11) {
    setError('phone', 'Телефон должен содержать 10–11 цифр');
    ok = false;
  }

  /* ИГРА */
  if (!gameSelect.value) {
    setError('game', 'Выберите игру из каталога');
    ok = false;
  }

  /* КОЛИЧЕСТВО */
  const qty = Number(document.getElementById('qty').value);
  if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
    setError('qty', 'Количество — целое число от 1 до ' + MAX_QTY);
    ok = false;
  }

  /* ПРОМОКОД */
  const promoCode = document.getElementById('promo').value.trim().toUpperCase();
  if (promoCode !== '' && !(promoCode in PROMOS)) {
    setError('promo', 'Неверный промокод. Доступны: GAME10, CD2024');
    ok = false;
  }

  /* СОГЛАСИЕ */
  if (!document.getElementById('agree').checked) {
    setError('agree', 'Необходимо согласиться с условиями заказа');
    ok = false;
  }

  return ok;
}

/* ФОРМА */
function saveFormState() {
  localStorage.setItem(FORM_KEY, JSON.stringify({
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    promo: document.getElementById('promo').value,
    delivery: document.querySelector('input[name="delivery"]:checked').value,
    gift: document.getElementById('gift').checked,
    game: gameSelect.value,
    qty: document.getElementById('qty').value
  }));
}

function loadFormState() {
  try { return JSON.parse(localStorage.getItem(FORM_KEY) || 'null'); }
  catch (e) { return null; }
}

function applyFormState(state) {
  if (!state) return;
  document.getElementById('name').value = state.name || '';
  document.getElementById('email').value = state.email || '';
  document.getElementById('phone').value = state.phone || '';
  document.getElementById('promo').value = state.promo || '';
  const radio = document.querySelector('input[name="delivery"][value="' + state.delivery + '"]');
  if (radio) radio.checked = true;
  document.getElementById('gift').checked = Boolean(state.gift);
  if (state.game && GAMES.some(function (g) { return g.id === state.game; })) {
    gameSelect.value = state.game;
  }
  if (state.qty) document.getElementById('qty').value = state.qty;
}

function prefillFromProfile() {
  const user = getCurrentUser();
  if (!user) return;
  document.getElementById('name').value = user.name;
  document.getElementById('email').value = user.email;
  document.getElementById('phone').value = user.phone;
}

/* ДОБАВЛЕНИЕ В КОРЗИНУ */
addBtn.addEventListener('click', function () {
  if (!validateForm()) {
    const firstInvalid = document.querySelector('.invalid');
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  const gameId = gameSelect.value;
  const game   = GAMES.find(function (g) { return g.id === gameId; });
  const qty    = Number(document.getElementById('qty').value);

  const existing = cart.find(function (item) { return item.id === game.id; });
  if (existing) {
    existing.qty = Math.min(MAX_QTY, existing.qty + qty);
    existing.image = game.image;
  } else {
    cart.push({
      id: game.id,
      title: game.title,
      price: game.price,
      qty: qty,
      image: game.image
    });
  }

  saveCartToStorage(cart);
  saveFormState();
  document.getElementById('orderResult').style.display = 'none';
  renderCart();
  updateCartBadge();
  document.getElementById('cartSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

/* РАСЧЁТ */
function calcTotals() {
  const settings = getOrderSettings();
  let subtotal    = 0;
  let qtyDiscount = 0;

  cart.forEach(function (item) {
    const lineSum = item.price * item.qty;
    subtotal += lineSum;
    let rate = 0;
    if (item.qty >= 5)      rate = 0.15;
    else if (item.qty >= 3) rate = 0.10;
    rate = Math.min(0.15, rate);
    qtyDiscount += lineSum * rate;
  });

  const afterQty    = subtotal - qtyDiscount;
  const promoDisc   = afterQty * settings.promo;
  const afterPromo  = afterQty - promoDisc;
  const gift        = settings.gift ? afterPromo * 0.05 : 0;

  let delivery = settings.delivery;
  if (afterPromo + gift >= FREE_DELIVERY_FROM) delivery = 0;
  delivery = Math.max(0, delivery);

  const total = Math.round(Math.max(0, afterPromo + gift + delivery));

  return {
    subtotal:      Math.round(subtotal),
    qtyDiscount:   Math.round(qtyDiscount),
    promoDisc:     Math.round(promoDisc),
    gift:          Math.round(gift),
    delivery:      delivery,
    deliveryCost:  settings.delivery,
    deliveryLabel: settings.deliveryLabel,
    promoCode:     settings.promoCode,
    total:         total
  };
}

/* КОРЗИНА */
function renderCart() {
  const emptyEl     = document.getElementById('cartEmpty');
  const tableEl     = document.getElementById('cartTable');
  const bodyEl      = document.getElementById('cartBody');
  const summaryEl   = document.getElementById('cartSummary');
  const checkoutBtnEl = document.getElementById('checkoutBtn');

  if (cart.length === 0) {
    emptyEl.style.display = 'block';
    tableEl.style.display = 'none';
    summaryEl.innerHTML = '';
    checkoutBtnEl.disabled = true;
    return;
  }

  emptyEl.style.display = 'none';
  tableEl.style.display = 'table';
  checkoutBtnEl.disabled = false;

  bodyEl.innerHTML = '';
  cart.forEach(function (item, index) {
    const lineSum = item.price * item.qty;
    let rate = 0;
    if (item.qty >= 5)      rate = 0.15;
    else if (item.qty >= 3) rate = 0.10;

    const thumbHtml = item.image ? '<img src="' + item.image + '" alt="">' : '';

    const tr = document.createElement('tr');
    tr.innerHTML =
      '<td><div class="cart-item">' + thumbHtml + '<span>' + item.title + '</span></div></td>' +
      '<td>' + money(item.price) + '</td>' +
      '<td>' + item.qty + ' шт.</td>' +
      '<td>' + (rate > 0 ? Math.round(rate * 100) + ' %' : '—') + '</td>' +
      '<td>' + money(lineSum * (1 - rate)) + '</td>' +
      '<td><button type="button" class="del" data-index="' + index + '">✕</button></td>';
    bodyEl.appendChild(tr);
  });

  const t = calcTotals();
  let html = '';

  html += '<div class="row"><span>Стоимость дисков:</span><span>' + money(t.subtotal) + '</span></div>';

  if (t.qtyDiscount > 0) {
    html += '<div class="row discount"><span>Скидка за количество:</span><span>− ' + money(t.qtyDiscount) + '</span></div>';
  }
  if (t.promoDisc > 0) {
    html += '<div class="row discount"><span>Промокод ' + t.promoCode + ':</span><span>− ' + money(t.promoDisc) + '</span></div>';
  }
  if (t.gift > 0) {
    html += '<div class="row"><span>Подарочная упаковка (5 %):</span><span>' + money(t.gift) + '</span></div>';
  }

  let deliveryText;
  if (t.delivery > 0) {
    deliveryText = money(t.delivery);
  } else if (t.deliveryCost > 0) {
    deliveryText = 'бесплатно (заказ от ' + money(FREE_DELIVERY_FROM) + ')';
  } else {
    deliveryText = 'самовывоз';
  }
  html += '<div class="row"><span>Доставка:</span><span>' + deliveryText + '</span></div>';
  html += '<div class="row total"><span>ИТОГО К ОПЛАТЕ:</span><span>' + money(t.total) + '</span></div>';

  summaryEl.innerHTML = html;
}

document.getElementById('cartBody').addEventListener('click', function (e) {
  const btn = e.target.closest('button.del');
  if (!btn) return;
  cart.splice(Number(btn.dataset.index), 1);
  saveCartToStorage(cart);
  renderCart();
  updateCartBadge();
});

document.getElementById('clearCartBtn').addEventListener('click', function () {
  cart = [];
  saveCartToStorage(cart);
  document.getElementById('orderResult').style.display = 'none';
  renderCart();
  updateCartBadge();
});

document.getElementById('orderForm').addEventListener('reset', function () {
  clearErrors();
});

/* ОФОРМЛЕНИЕ */
checkoutBtn.addEventListener('click', function () {
  if (cart.length === 0) return;

  const user = getCurrentUser();
  if (!user) {
    alert('Для оформления заказа войдите в личный кабинет.');
    window.location.href = 'login.html';
    return;
  }

  if (!validateForm()) {
    const firstInvalid = document.querySelector('.invalid');
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  const settings   = getOrderSettings();
  const totals     = calcTotals();
  const totalDiscs = cart.reduce(function (s, item) { return s + item.qty; }, 0);
  const orderNumber = Math.floor(Math.random() * 9000) + 1000;

  addOrder(user.email, {
    id: orderNumber,
    date: new Date().toLocaleDateString('ru-RU'),
    items: cart.map(function (item) {
      return { title: item.title, qty: item.qty, price: item.price };
    }),
    total: totals.total,
    deliveryLabel: totals.deliveryLabel,
    customer: settings.customer,
    phone: settings.phone
  });

  let itemsHtml = '';
  cart.forEach(function (item) {
    itemsHtml += '<p>• ' + item.title + ' — ' + item.qty + ' шт. — ' + money(item.price * item.qty) + '</p>';
  });

  const resultEl = document.getElementById('orderResult');
  resultEl.innerHTML =
    '<h3>✅ Заказ №' + orderNumber + ' успешно оформлен!</h3>' +
    '<p><b>Покупатель:</b> ' + settings.customer + '</p>' +
    '<p><b>Телефон:</b> ' + settings.phone + '</p>' +
    itemsHtml +
    '<p><b>Всего дисков:</b> ' + totalDiscs + ' шт.</p>' +
    '<p><b>Способ получения:</b> ' + totals.deliveryLabel + '</p>' +
    '<p><b>Сумма к оплате:</b> ' + money(totals.total) + '</p>' +
    '<p>Наш менеджер свяжется с вами в ближайшее время.</p>';
  resultEl.style.display = 'block';

  cart = [];
  saveCartToStorage(cart);
  renderCart();
  updateCartBadge();
  resultEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

/* СТАРТ */
(function () {
  const preselect = localStorage.getItem(PRESELECT_KEY);
  const saved = loadFormState();

  if (saved) applyFormState(saved);
  else prefillFromProfile();

  if (preselect) {
    gameSelect.value = preselect;
    localStorage.removeItem(PRESELECT_KEY);
    clearErrors();
    if (window.location.hash === '#orderSection') {
      document.getElementById('orderSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  renderCart();
  updateCartBadge();
})();