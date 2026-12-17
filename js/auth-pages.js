'use strict';

if (document.getElementById('loginForm')) {
  initLoginPage();
} else if (document.getElementById('registerForm')) {
  initRegisterPage();
}

function initLoginPage() {
  if (getCurrentUser()) {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('loginBtn').addEventListener('click', function () {
    setError('loginEmail', '');
    setError('loginPassword', '');

    const email = document.getElementById('loginEmail').value.trim();
    const pwd   = document.getElementById('loginPassword').value;

    if (!email) { setError('loginEmail', 'Введите e-mail'); return; }
    if (!pwd)   { setError('loginPassword', 'Введите пароль'); return; }

    const user = getUsers().find(function (u) {
      return u.email === email && u.password === pwd;
    });
    if (!user) {
      setError('loginPassword', 'Неверный e-mail или пароль');
      return;
    }

    setCurrentUser(email);
    clearFormState();
    window.location.href = 'index.html';
  });

  document.getElementById('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    document.getElementById('loginBtn').click();
  });
}

function initRegisterPage() {
  if (getCurrentUser()) {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('registerBtn').addEventListener('click', function () {
    ['regName', 'regEmail', 'regPhone', 'regPassword'].forEach(function (id) {
      setError(id, '');
    });

    let ok = true;

    /* ФИО */
    const name = document.getElementById('regName').value.trim();
    const namePattern = /^[А-Яа-яЁёA-Za-z][А-Яа-яЁёA-Za-z\s-]{1,49}$/;
    if (!namePattern.test(name) || name.split(/\s+/).length < 2) {
      setError('regName', 'Укажите фамилию и имя');
      ok = false;
    }

    /* EMAIL */
    const email = document.getElementById('regEmail').value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
    if (!emailPattern.test(email)) {
      setError('regEmail', 'Некорректный e-mail');
      ok = false;
    } else if (getUsers().some(function (u) { return u.email === email; })) {
      setError('regEmail', 'Пользователь с таким e-mail уже зарегистрирован');
      ok = false;
    }

    /* ТЕЛЕФОН */
    const phoneDigits = document.getElementById('regPhone').value.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      setError('regPhone', 'Телефон: 10–11 цифр');
      ok = false;
    }

    /* ПАРОЛЬ */
    const pwd = document.getElementById('regPassword').value;
    if (pwd.length < 6) {
      setError('regPassword', 'Пароль: минимум 6 символов');
      ok = false;
    }

    if (!ok) return;

    const users = getUsers();
    users.push({
      name: name,
      email: email,
      phone: document.getElementById('regPhone').value.trim(),
      password: pwd
    });
    saveUsers(users);
    setCurrentUser(email);
    clearFormState();
    window.location.href = 'index.html';
  });

  document.getElementById('registerForm').addEventListener('submit', function (e) {
    e.preventDefault();
    document.getElementById('registerBtn').click();
  });
}