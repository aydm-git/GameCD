'use strict';

let cart = getCart();

const checkoutBtn = document.getElementById('checkoutBtn');

function clearErrors() {
  ['name', 'email', 'phone', 'promo', 'agree'].forEach(function (id) {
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

function validateForm() {
  clearErrors();
  let ok = true;

  const name = document.getElementById('name').value.trim();
  const namePattern = /^[А-Яа-яЁёA-Za-z][А-Яа-яЁёA-Za-z\s-]{1,49}$/;
  if (!namePattern.test(name) || name.split(/\s+/).length < 2) {
    setError('name', 'Укажите фамилию и имя (только буквы, минимум два слова)');
    ok = false;
  }

  const email = document.getElementById('email').value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
  if (!emailPattern.test(email)) {
    setError('email', 'Введите корректный e-mail, например ivan@mail.ru');
    ok = false;
  }

  const phoneDigits = document.getElementById('phone').value.replace(/\D/g, '');
  if (phoneDigits.length < 10 || phoneDigits.length > 11) {
    setError('phone', 'Телефон должен содержать 10–11 цифр');
    ok = false;
  }

  const promoCode = document.getElementById('promo').value.trim().toUpperCase();
  if (promoCode !== '' && !(promoCode in PROMOS)) {
    setError('promo', 'Неверный промокод. Доступен: GAME2026');
    ok = false;
  }

  if (!document.getElementById('agree').checked) {
    setError('agree', 'Необходимо согласиться с условиями заказа');
    ok = false;
  }

  return ok;
}

function saveFormState() {
  localStorage.setItem(FORM_KEY, JSON.stringify({
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    promo: document.getElementById('promo').value,
    delivery: document.querySelector('input[name="delivery"]:checked').value,
    gift: document.getElementById('gift').checked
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
}

function prefillFromProfile() {
  const user = getCurrentUser();
  if (!user) return;
  document.getElementById('name').value = user.name;
  document.getElementById('email').value = user.email;
  document.getElementById('phone').value = user.phone;
}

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

  saveFormState();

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

(function () {
  const saved = loadFormState();
  if (saved) applyFormState(saved);
  else prefillFromProfile();

  renderCart();
  updateCartBadge();
})();