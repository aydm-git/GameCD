'use strict';

const GAMES = [
  {
    id: 'g1', title: 'ВЕДЬМАК 3', genre: 'RPG', price: 4493,
    badge: '🔥 Хит продаж', badgeType: '',
    image: 'image/witcher3.jpg'
  },
  {
    id: 'g2', title: 'Red Dead Redemtion 2', genre: 'Экшен', price: 3599,
    badge: '⚡ Новинка', badgeType: 'badge-new',
    image: 'image/rdr2.jpg'
  },
  {
    id: 'g3', title: 'Grand Theft Auto 6', genre: 'Экшен', price: 7999,
    badge: '🔥 Акция', badgeType: 'badge-sale', timer: '05:24:15',
    image: 'image/gta6.png'
  },
  {
    id: 'g4', title: 'Subnautica 2', genre: 'Выживание', price: 1800,
    badge: '🔥 Хит продаж', badgeType: '',
    image: 'image/subnautica2.jpg'
  },
  {
    id: 'g5', title: 'Watch Dogs', genre: 'Экшен', price: 1099,
    badge: '', badgeType: '',
    image: 'image/watchdogs1.jpg'
  },
  {
    id: 'g6', title: 'Watch Dogs 2', genre: 'Экшен', price: 2499,
    badge: '', badgeType: '',
    image: 'image/watchdogs2.jpg'
  },
  {
    id: 'g7', title: 'PRAGMATA', genre: 'Экшен', price: 3500,
    badge: '⚡ Новинка', badgeType: 'badge-new',
    image: 'image/pragmata.jpg'
  },
  {
    id: 'g8', title: '007 First Light', genre: 'Экшен', price: 4591,
    badge: '⚡ Новинка', badgeType: 'badge-new',
    image: 'image/007-first-light.jpg'
  },
  {
    id: 'g9', title: 'The Last of Us Part I', genre: 'Экшен', price: 6520,
    badge: '🔥 Хит продаж', badgeType: '',
    image: 'image/tlou1.jpg'
  },
  {
    id: 'g10', title: 'The Last of Us Part II Remastered', genre: 'Экшен', price: 2897,
    badge: '', badgeType: '',
    image: 'image/tlou2.jpg'
  },
  {
    id: 'g11', title: 'Forza Horizon 5', genre: 'Гонки', price: 2999,
    badge: '🔥 Хит продаж', badgeType: '',
    image: 'image/forza5.jpg'
  },
  {
    id: 'g12', title: 'Forza Horizon 6', genre: 'Гонки', price: 5299,
    badge: '⚡ Новинка', badgeType: 'badge-new',
    image: 'image/forza6.jpg'
  },
  {
    id: 'g13', title: 'Hollow Knight: Silksong', genre: 'Экшен', price: 710,
    badge: '⚡ Новинка', badgeType: 'badge-new',
    image: 'image/silksong.jpg'
  },
  {
    id: 'g14', title: 'Mortal Kombat 11', genre: 'Файтинг', price: 507,
    badge: '', badgeType: '',
    image: 'image/mk11.jpg'
  },
  {
    id: 'g15', title: 'Mortal Kombat 1', genre: 'Файтинг', price: 1740,
    badge: '🔥 Акция', badgeType: 'badge-sale',
    image: 'image/mk1.jpg'
  },
  {
    id: 'g16', title: 'Silent Hill 2 Remake', genre: 'Хоррор', price: 3999,
    badge: '', badgeType: '',
    image: 'image/silent_hill2.jpg'
  },
  {
    id: 'g17', title: 'The Forest', genre: 'Выживание', price: 435,
    badge: '', badgeType: '',
    image: 'image/the_forest.jpg'
  }
];

const PROMOS = { GAME10: 0.10, CD2024: 0.15 };
const FREE_DELIVERY_FROM = 3000;
const MAX_QTY = 10;
const CART_KEY = 'gamecd_cart';
const FORM_KEY = 'gamecd_form';
const PRESELECT_KEY = 'gamecd_preselect';

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
  catch (e) { return []; }
}

function saveCartToStorage(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function updateCartBadge(pulse) {
  const badgeEl = document.getElementById('cartBadge');
  if (!badgeEl) return;
  const cart = getCart();
  const totalCount = cart.reduce(function (s, item) { return s + item.qty; }, 0);
  badgeEl.textContent = totalCount;
  if (pulse) {
    badgeEl.classList.remove('pulse');
    void badgeEl.offsetWidth;
    badgeEl.classList.add('pulse');
  }
}

/* УВЕДОМЛЕНИЕ */
function showToast(text) {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = text;
  container.appendChild(toast);
  requestAnimationFrame(function () { toast.classList.add('show'); });
  setTimeout(function () {
    toast.classList.remove('show');
    setTimeout(function () { toast.remove(); }, 300);
  }, 1800);
}

/* КАТАЛОГ */
const catalogEl = document.getElementById('catalog');

if (catalogEl) {
  const gameSelect = document.getElementById('game');
  const gamesCount = document.getElementById('gamesCount');

  if (gameSelect) {
    GAMES.forEach(function (game) {
      const option = document.createElement('option');
      option.value = game.id;
      option.textContent = game.title + ' — ' + money(game.price);
      gameSelect.appendChild(option);
    });
  }

  function getFilters() {
    const minVal = Number(document.getElementById('priceMin').value);
    const maxVal = Number(document.getElementById('priceMax').value);
    const range  = document.querySelector('input[name="priceRange"]:checked').value;
    const genre  = document.querySelector('input[name="genreFilter"]:checked').value;
    const search = document.getElementById('catalogSearch').value.trim().toLowerCase();
    const sort   = document.getElementById('catalogSort').value;

    return {
      min: Number.isFinite(minVal) && minVal > 0 ? minVal : 0,
      max: Number.isFinite(maxVal) && maxVal > 0 ? maxVal : Infinity,
      range: range,
      genre: genre,
      search: search,
      sort: sort
    };
  }

  function renderCatalog() {
    const f = getFilters();
    let list = GAMES.slice();

    list = list.filter(function (g) {
      if (g.price < f.min || g.price > f.max) return false;
      if (f.range !== 'all') {
        const parts = f.range.split('-').map(Number);
        if (g.price < parts[0] || g.price > parts[1]) return false;
      }
      if (f.genre !== 'all' && g.genre !== f.genre) return false;
      if (f.search && !g.title.toLowerCase().includes(f.search)) return false;
      return true;
    });

    if (f.sort === 'cheap') list.sort(function (a, b) { return a.price - b.price; });
    if (f.sort === 'expensive') list.sort(function (a, b) { return b.price - a.price; });

    if (gamesCount) {
      gamesCount.textContent = list.length + ' ' +
        (list.length === 1 ? 'игра' : (list.length > 1 && list.length < 5 ? 'игры' : 'игр'));
    }

    catalogEl.innerHTML = '';
    if (list.length === 0) {
      catalogEl.innerHTML = '<p class="empty">Ничего не найдено. Измените фильтры.</p>';
      return;
    }

    list.forEach(function (game) {
      const fallbackUrl = 'https://placehold.co/400x560/2a1b4d/a29bfe?text=' +
                          encodeURIComponent(game.title);

      const card = document.createElement('article');
      card.className = 'card';
      card.dataset.id = game.id;
      card.innerHTML =
        '<div class="card-img">' +
          (game.badge ? '<span class="badge ' + (game.badgeType || '') + '">' + game.badge + '</span>' : '') +
          (game.timer ? '<span class="timer">' + game.timer + '</span>' : '') +
          '<span class="card-in-cart"></span>' +
          '<img src="' + game.image + '" alt="' + game.title + '" ' +
          'onerror="this.onerror=null;this.src=\'' + fallbackUrl + '\'">' +
        '</div>' +
        '<div class="card-body">' +
          '<h3>' + game.title + '</h3>' +
          '<p class="genre">' + game.genre + '</p>' +
          '<p class="price">' + money(game.price) + '</p>' +
          '<button type="button" data-id="' + game.id + '">Выбрать</button>' +
        '</div>';
      catalogEl.appendChild(card);
    });

    refreshCardCounts();
  }

  function refreshCardCounts() {
    const cart = getCart();
    catalogEl.querySelectorAll('.card').forEach(function (card) {
      const id = card.dataset.id;
      const item = cart.find(function (i) { return i.id === id; });
      const indicator = card.querySelector('.card-in-cart');
      if (item && item.qty > 0) {
        indicator.textContent = item.qty;
        indicator.classList.add('visible');
        card.classList.add('in-cart');
      } else {
        indicator.textContent = '';
        indicator.classList.remove('visible');
        card.classList.remove('in-cart');
      }
    });
  }

  catalogEl.addEventListener('click', function (e) {
    const btn = e.target.closest('button[data-id]');
    if (!btn) return;

    const gameId = btn.dataset.id;
    const game   = GAMES.find(function (g) { return g.id === gameId; });
    if (!game) return;

    const cart = getCart();
    const existing = cart.find(function (item) { return item.id === gameId; });

    if (existing && existing.qty >= MAX_QTY) {
      showToast('Достигнут лимит: максимум ' + MAX_QTY + ' шт. «' + game.title + '»');
      return;
    }

    if (existing) {
      existing.qty = Math.min(MAX_QTY, existing.qty + 1);
      existing.image = game.image;
    } else {
      cart.push({
        id: game.id,
        title: game.title,
        price: game.price,
        qty: 1,
        image: game.image
      });
    }

    saveCartToStorage(cart);
    updateCartBadge(true);

    const card = btn.closest('.card');
    const indicator = card.querySelector('.card-in-cart');
    const qtyNow = cart.find(function (i) { return i.id === gameId; }).qty;

    indicator.textContent = qtyNow;
    indicator.classList.add('visible');
    card.classList.add('in-cart');

    card.classList.remove('selected');
    void card.offsetWidth;
    card.classList.add('selected');
    setTimeout(function () { card.classList.remove('selected'); }, 700);

    const originalText = 'Выбрать';
    btn.textContent = '✓ В корзине';
    btn.classList.add('added');
    setTimeout(function () {
      btn.textContent = originalText;
      btn.classList.remove('added');
    }, 900);

    showToast('«' + game.title + '» — в корзине (' + qtyNow + ' шт.)');
  });

  ['priceMin', 'priceMax', 'catalogSearch', 'catalogSort'].forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', renderCatalog);
    el.addEventListener('change', renderCatalog);
  });

  document.querySelectorAll('input[name="priceRange"], input[name="genreFilter"]').forEach(function (el) {
    el.addEventListener('change', renderCatalog);
  });

  const chipStock = document.getElementById('chipStock');
  if (chipStock) {
    chipStock.addEventListener('click', function () {
      document.getElementById('toggleStock').checked = false;
      renderCatalog();
    });
  }

  const chipClear = document.getElementById('chipClear');
  if (chipClear) {
    chipClear.addEventListener('click', function () {
      document.getElementById('priceMin').value = '';
      document.getElementById('priceMax').value = '';
      document.getElementById('catalogSearch').value = '';
      document.getElementById('catalogSort').value = 'popular';
      document.querySelector('input[name="priceRange"][value="all"]').checked = true;
      document.querySelector('input[name="genreFilter"][value="all"]').checked = true;
      document.getElementById('toggleStock').checked = true;
      renderCatalog();
    });
  }

  const topSearchBtn = document.getElementById('topSearchBtn');
  if (topSearchBtn) {
    topSearchBtn.addEventListener('click', function () {
      document.getElementById('catalogSearch').scrollIntoView({ behavior: 'smooth', block: 'center' });
      document.getElementById('catalogSearch').focus();
    });
  }

  renderCatalog();
}

updateCartBadge();