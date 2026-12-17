'use strict';

if (!getCurrentUser()) {
  window.location.href = 'login.html';
} else {
  renderAccountPage();
}

function renderAccountPage() {
  const user = getCurrentUser();
  document.getElementById('profileName').textContent  = user.name;
  document.getElementById('profileEmail').textContent = user.email;
  document.getElementById('profilePhone').textContent = user.phone;
  renderOrderHistory(user.email);
}

function renderOrderHistory(email) {
  const orders = getOrders(email);
  const el = document.getElementById('orderHistory');

  if (orders.length === 0) {
    el.innerHTML = '<p class="empty">Заказов пока нет</p>';
    return;
  }

  el.innerHTML = '';
  orders.slice().reverse().forEach(function (order) {
    const card = document.createElement('div');
    card.className = 'order-card';

    let itemsHtml = '';
    order.items.forEach(function (item) {
      itemsHtml += '<p>• ' + item.title + ' — ' + item.qty + ' шт. — ' +
                   money(item.price * item.qty) + '</p>';
    });

    card.innerHTML =
      '<div class="order-head">' +
        '<span>Заказ №' + order.id + '</span>' +
        '<span>' + order.date + '</span>' +
        '<span>' + money(order.total) + '</span>' +
      '</div>' +
      '<div class="order-body">' +
        itemsHtml +
        '<p>Способ получения: ' + order.deliveryLabel + '</p>' +
        '<p>Покупатель: ' + order.customer + '</p>' +
        '<p>Телефон: ' + order.phone + '</p>' +
        '<p class="order-total">Итого: ' + money(order.total) + '</p>' +
      '</div>';

    card.querySelector('.order-head').addEventListener('click', function () {
      card.classList.toggle('open');
    });

    el.appendChild(card);
  });
}