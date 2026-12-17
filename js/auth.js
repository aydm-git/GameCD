'use strict';

/* ПОЛЬЗОВАТЕЛИ */
function getUsers() {
  return JSON.parse(localStorage.getItem('gamecd_users') || '[]');
}
function saveUsers(users) {
  localStorage.setItem('gamecd_users', JSON.stringify(users));
}
function getCurrentUser() {
  const email = localStorage.getItem('gamecd_currentUser');
  if (!email) return null;
  return getUsers().find(function (u) { return u.email === email; }) || null;
}
function setCurrentUser(email) {
  if (email) localStorage.setItem('gamecd_currentUser', email);
  else localStorage.removeItem('gamecd_currentUser');
}

/* ЗАКАЗЫ */
function getOrders(email) {
  return JSON.parse(localStorage.getItem('gamecd_orders_' + email) || '[]');
}
function saveOrders(email, orders) {
  localStorage.setItem('gamecd_orders_' + email, JSON.stringify(orders));
}
function addOrder(email, order) {
  const orders = getOrders(email);
  orders.push(order);
  saveOrders(email, orders);
}

function clearFormState() {
  localStorage.removeItem('gamecd_form');
}

function money(v) {
  return Math.round(v).toLocaleString('ru-RU') + ' ₽';
}

function setError(id, msg) {
  const errEl = document.getElementById('err-' + id);
  const inputEl = document.getElementById(id);
  if (errEl) errEl.textContent = msg || '';
  if (inputEl) inputEl.classList.toggle('invalid', Boolean(msg));
}

function renderHeaderNav() {
  const nav = document.getElementById('headerNav');
  if (!nav) return;
  const user = getCurrentUser();
  if (user) {
    const firstName = user.name.split(' ')[0];
    nav.innerHTML =
      '<a href="account.html" class="primary">👤 ' + firstName + '</a>' +
      '<a href="#" id="logoutLink" class="secondary">Выйти</a>';
    document.getElementById('logoutLink').addEventListener('click', function (e) {
      e.preventDefault();
      clearFormState();
      setCurrentUser(null);
      window.location.href = 'index.html';
    });
  } else {
    nav.innerHTML =
      '<a href="login.html" class="primary">Войти</a>' +
      '<a href="register.html" class="secondary">Регистрация</a>';
  }
}

renderHeaderNav();