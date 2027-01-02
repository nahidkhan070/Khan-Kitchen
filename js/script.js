// ============================================================
// Khan Kitchen & Culinary — Customer Site JS
// Cart + WhatsApp checkout + multi-currency + reservations +
// reviews + order tracking.
// Relies on js/shared.js (MENU_DATA, currency, orders, reviews,
// reservations helpers) being loaded first.
// ============================================================

// ---------- Cart ----------
const CART_KEY = 'khanKitchenCart';
let cart = loadCart();

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function saveCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
}

function cartCount() {
  return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
}

function cartSubtotalBDT() {
  return Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = MENU_DATA.find(m => m.id === id);
    return sum + (item ? item.price * qty : 0);
  }, 0);
}

function setQty(id, qty) {
  if (qty <= 0) delete cart[id];
  else cart[id] = qty;
  saveCart();
  renderAll();
}

function renderAll() {
  renderMenuGrid();
  renderCartCounts();
  renderCartDrawer();
}

function renderMenuGrid() {
  const grid = document.getElementById('menuGrid');
  if (!grid) return;
  const activeFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';

  grid.innerHTML = MENU_DATA.map(item => {
    const qty = cart[item.id] || 0;
    const hideClass = (activeFilter !== 'all' && item.category !== activeFilter) ? 'hide' : '';
    return `
      <div class="menu-item ${hideClass}" data-category="${item.category}">
        <div class="menu-item-top">
          <span class="menu-item-name">${item.name}</span>
          <span class="menu-item-price">${formatPrice(item.price)}</span>
        </div>
        <p class="menu-item-desc">${item.desc}</p>
        <div class="menu-item-actions">
          ${qty > 0 ? `
            <div class="qty-stepper">
              <button type="button" data-action="dec" data-id="${item.id}" aria-label="Decrease quantity">-</button>
              <span>${qty}</span>
              <button type="button" data-action="inc" data-id="${item.id}" aria-label="Increase quantity">+</button>
            </div>
          ` : `<span></span>`}
          <button type="button" class="add-btn ${qty > 0 ? 'in-cart' : ''}" data-action="add" data-id="${item.id}">
            <i class="fa-solid ${qty > 0 ? 'fa-check' : 'fa-plus'}"></i> ${qty > 0 ? 'Added' : 'Add'}
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function renderCartCounts() {
  const count = cartCount();
  ['cartCount', 'heroCartCount', 'floatingCartCount'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = count;
  });
}

function renderCartDrawer() {
  const itemsEl = document.getElementById('cartItems');
  const footerEl = document.getElementById('cartFooter');
  const subtotalEl = document.getElementById('cartSubtotal');
  if (!itemsEl) return;

  const entries = Object.entries(cart).filter(([, qty]) => qty > 0);

  if (entries.length === 0) {
    // Rebuilt directly each time, rather than moving the original static
    // #cartEmpty node around — once that node was replaced by real cart
    // lines below, it's gone for good and re-querying it returns null.
    itemsEl.innerHTML = `
      <div class="cart-empty" id="cartEmpty">
        <i class="fa-solid fa-utensils"></i>
        <p>Your cart is empty.<br>Add something delicious from the menu.</p>
      </div>
    `;
    footerEl.style.display = 'none';
    return;
  }

  footerEl.style.display = 'block';
  itemsEl.innerHTML = entries.map(([id, qty]) => {
    const item = MENU_DATA.find(m => m.id === id);
    if (!item) return '';
    return `
      <div class="cart-line">
        <div class="cart-line-info">
          <div class="cart-line-name">${item.name}</div>
          <div class="cart-line-price">${qty} &times; ${formatPrice(item.price)} = ${formatPrice(item.price * qty)}</div>
        </div>
        <div class="qty-stepper">
          <button type="button" data-action="dec" data-id="${id}">-</button>
          <span>${qty}</span>
          <button type="button" data-action="inc" data-id="${id}">+</button>
        </div>
        <button class="cart-line-remove" data-action="remove" data-id="${id}" aria-label="Remove"><i class="fa-solid fa-trash"></i></button>
      </div>
    `;
  }).join('');

  subtotalEl.textContent = formatPrice(cartSubtotalBDT());
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${message}`;
  toast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove('show'), 2200);
}

function renderReviews() {
  const grid = document.getElementById('reviewsGrid');
  if (!grid) return;
  const reviews = loadReviews();
  if (reviews.length === 0) {
    // Reviews load from Firebase a moment after the page opens; this empty
    // state can flash briefly even when reviews exist. See the listener
    // started in DOMContentLoaded below.
    grid.innerHTML = `
      <div class="reviews-empty">
        <i class="fa-solid fa-comment-dots"></i>
        <p>No reviews yet — be the first to share your experience.</p>
      </div>
    `;
    return;
  }
  grid.innerHTML = reviews.map(r => `
    <div class="review-card">
      <div class="review-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
      <p class="review-comment">"${r.comment}"</p>
      <div class="review-author">${r.name}</div>
      <div class="review-date">${new Date(r.date).toLocaleDateString()}</div>
    </div>
  `).join('');
}

document.addEventListener('DOMContentLoaded', () => {

  fetchLiveRates(renderAll);

  /* ---------- Reviews: live from Firebase, shown to every visitor ---------- */
  onReviewsChange(renderReviews);
  startReviewsListener();

  /* ---------- Loader ---------- */
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => setTimeout(() => loader.classList.add('hidden'), 350));
  setTimeout(() => loader && loader.classList.add('hidden'), 1800);

  /* ---------- Navbar scroll state ---------- */
  const navbar = document.getElementById('navbar');
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  /* ---------- Active nav link on scroll ---------- */
  const sections = document.querySelectorAll('section[id], header[id]');
  const navItems = document.querySelectorAll('.nav-link');
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navItems.forEach(link => link.classList.toggle('active', link.dataset.section === id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
  sections.forEach(sec => navObserver.observe(sec));

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 50);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------- Currency selector ---------- */
  const currencySelect = document.getElementById('currencySelect');
  currencySelect.value = currentCurrency;
  currencySelect.addEventListener('change', () => {
    currentCurrency = currencySelect.value;
    localStorage.setItem(CURRENCY_KEY, currentCurrency);
    renderAll();
  });

  /* ---------- Menu filter tabs ---------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderMenuGrid();
    });
  });

  /* ---------- Menu grid click delegation (add/inc/dec) ---------- */
  document.getElementById('menuGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    const item = MENU_DATA.find(m => m.id === id);
    if (btn.dataset.action === 'add') {
      setQty(id, (cart[id] || 0) + 1);
      showToast(`${item.name} added to cart`);
    } else if (btn.dataset.action === 'inc') {
      setQty(id, (cart[id] || 0) + 1);
    } else if (btn.dataset.action === 'dec') {
      setQty(id, (cart[id] || 0) - 1);
    }
  });

  /* ---------- Cart drawer open/close ---------- */
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  const openCart = () => { cartDrawer.classList.add('open'); cartOverlay.classList.add('open'); };
  const closeCart = () => { cartDrawer.classList.remove('open'); cartOverlay.classList.remove('open'); };

  document.getElementById('cartToggle').addEventListener('click', openCart);
  document.getElementById('heroCartBtn').addEventListener('click', openCart);
  document.getElementById('floatingCart').addEventListener('click', openCart);
  document.getElementById('cartClose').addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  document.getElementById('cartItems').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.dataset.action === 'inc') setQty(id, (cart[id] || 0) + 1);
    else if (btn.dataset.action === 'dec') setQty(id, (cart[id] || 0) - 1);
    else if (btn.dataset.action === 'remove') setQty(id, 0);
  });

  /* ---------- Checkout modal ---------- */
  const checkoutOverlay = document.getElementById('checkoutOverlay');
  const checkoutModal = document.getElementById('checkoutModal');
  const checkoutForm = document.getElementById('checkoutForm');

  const openCheckout = () => {
    if (cartCount() === 0) return;
    checkoutModal.classList.remove('confirmed');
    checkoutForm.reset();
    document.getElementById('addressGroup').style.display = 'none';
    renderCheckoutSummary();
    closeCart();
    checkoutOverlay.classList.add('open');
    checkoutModal.classList.add('open');
  };
  const closeCheckout = () => {
    checkoutOverlay.classList.remove('open');
    checkoutModal.classList.remove('open');
  };
  document.getElementById('checkoutBtn').addEventListener('click', openCheckout);
  document.getElementById('checkoutClose').addEventListener('click', closeCheckout);
  checkoutOverlay.addEventListener('click', closeCheckout);
  document.getElementById('confirmCloseBtn').addEventListener('click', closeCheckout);
  document.getElementById('confirmTrackBtn').addEventListener('click', () => {
    const orderId = document.getElementById('confirmOrderId').textContent;
    closeCheckout();
    document.getElementById('trackOrderId').value = orderId;
    document.getElementById('track').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => runTrackLookup(orderId), 500);
  });

  function renderCheckoutSummary() {
    const summaryEl = document.getElementById('checkoutSummary');
    const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
    const lines = entries.map(([id, qty]) => {
      const item = MENU_DATA.find(m => m.id === id);
      return `<div class="checkout-summary-line"><span>${qty} &times; ${item.name}</span><span>${formatPrice(item.price * qty)}</span></div>`;
    }).join('');
    summaryEl.innerHTML = lines + `<div class="checkout-summary-total"><span>Subtotal</span><span>${formatPrice(cartSubtotalBDT())}</span></div>`;
  }

  /* ---------- Order type toggle (pickup/delivery) ---------- */
  const addressGroup = document.getElementById('addressGroup');
  document.querySelectorAll('input[name="orderType"]').forEach(radio => {
    radio.addEventListener('change', () => {
      if (radio.checked) addressGroup.style.display = radio.value === 'Delivery' ? 'block' : 'none';
    });
  });

  /* ---------- Submit order via WhatsApp ---------- */
  checkoutForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('custName').value.trim();
    const phone = document.getElementById('custPhone').value.trim();
    const orderType = document.querySelector('input[name="orderType"]:checked').value;
    const address = document.getElementById('custAddress').value.trim();
    const notes = document.getElementById('custNotes').value.trim();

    const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
    if (entries.length === 0) return;

    const subtotalBDT = cartSubtotalBDT();
    const orderId = genOrderId();
    const showingOtherCurrency = currentCurrency !== 'BDT';

    let message = `*New Order — Khan Kitchen & Culinary*\n*Order ID:* ${orderId}\n\n`;
    entries.forEach(([id, qty]) => {
      const item = MENU_DATA.find(m => m.id === id);
      message += `• ${qty} x ${item.name} — ৳${item.price * qty}\n`;
    });
    message += `\n*Subtotal:* ৳${subtotalBDT}`;
    if (showingOtherCurrency) message += ` (${formatPrice(subtotalBDT)} shown to customer)`;
    message += `\n\n*Name:* ${name}`;
    message += `\n*Phone:* ${phone}`;
    message += `\n*Order Type:* ${orderType}`;
    if (orderType === 'Delivery' && address) message += `\n*Address:* ${address}`;
    if (notes) message += `\n*Notes:* ${notes}`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    // Open WhatsApp first, synchronously, in direct response to the click —
    // browsers block popups opened after an `await`, so this has to come
    // before the Firebase write below.
    window.open(url, '_blank');

    try {
      await addOrder({
        id: orderId,
        items: entries.map(([id, qty]) => {
          const item = MENU_DATA.find(m => m.id === id);
          return { id, name: item.name, qty, price: item.price };
        }),
        subtotalBDT,
        currency: currentCurrency,
        name, phone, type: orderType, address, notes,
        placedAt: Date.now(),
        manualStatus: null,
      });
    } catch (err) {
      // The WhatsApp message already went out, so the order itself isn't
      // lost — but it won't show up in tracking or the admin dashboard.
      console.error('Could not save order to Firebase:', err);
      showToast("Order sent on WhatsApp, but couldn't save it for tracking — check your connection.");
    }

    document.getElementById('confirmOrderId').textContent = orderId;
    checkoutModal.classList.add('confirmed');

    // clear the cart now that the order has been placed
    cart = {};
    saveCart();
    renderAll();
  });

  /* ---------- Table reservation ---------- */
  const reserveForm = document.getElementById('reserveForm');
  reserveForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('resName').value.trim();
    const phone = document.getElementById('resPhone').value.trim();
    const date = document.getElementById('resDate').value;
    const time = document.getElementById('resTime').value;
    const guests = document.getElementById('resGuests').value;
    const notes = document.getElementById('resNotes').value.trim();

    let message = `*New Table Reservation — Khan Kitchen & Culinary*\n\n`;
    message += `*Name:* ${name}\n*Phone:* ${phone}\n*Date:* ${date}\n*Time:* ${time}\n*Guests:* ${guests}`;
    if (notes) message += `\n*Notes:* ${notes}`;

    // Open WhatsApp first, synchronously — see the note in the checkout handler.
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');

    try {
      await addReservation({ name, phone, date, time, guests, notes, placedAt: Date.now() });
      showToast('Reservation request sent — confirm it on WhatsApp!');
    } catch (err) {
      console.error('Could not save reservation to Firebase:', err);
      showToast("Reservation sent on WhatsApp, but couldn't save it — check your connection.");
    }
    reserveForm.reset();
  });

  /* ---------- Reviews ---------- */
  const starInput = document.getElementById('starInput');
  const reviewRating = document.getElementById('reviewRating');
  starInput.querySelectorAll('i').forEach(star => {
    star.addEventListener('click', () => {
      const val = parseInt(star.dataset.star, 10);
      reviewRating.value = val;
      starInput.querySelectorAll('i').forEach(s => {
        s.classList.toggle('active', parseInt(s.dataset.star, 10) <= val);
      });
    });
  });

  document.getElementById('reviewForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const rating = parseInt(reviewRating.value, 10);
    if (!rating) { showToast('Please pick a star rating'); return; }
    const name = document.getElementById('reviewName').value.trim();
    const comment = document.getElementById('reviewComment').value.trim();
    const submitBtn = e.target.querySelector('button[type="submit"]');

    submitBtn.disabled = true;
    try {
      await addReview({ name, rating, comment, date: Date.now() });
      // no need to call renderReviews() here — the live Firebase listener
      // (onReviewsChange) picks this up and re-renders automatically
      showToast('Thanks for your review!');
      e.target.reset();
      reviewRating.value = 0;
      starInput.querySelectorAll('i').forEach(s => s.classList.remove('active'));
    } catch (err) {
      console.error('Could not submit review:', err);
      showToast("Couldn't submit your review — check your connection and try again.");
    } finally {
      submitBtn.disabled = false;
    }
  });

  /* ---------- Order tracking ---------- */
  async function runTrackLookup(idOverride) {
    const resultEl = document.getElementById('trackResult');
    const id = (idOverride || document.getElementById('trackOrderId').value).trim().toUpperCase();
    if (!id) return;

    resultEl.innerHTML = `<div class="track-meta">Looking up order…</div>`;

    let order;
    try {
      // Fetches just this one order document from Firebase, rather than
      // syncing every order to every visitor's browser — works from any
      // device now, not just the one the order was placed from.
      order = await getOrderById(id);
    } catch (err) {
      console.error('Could not look up order:', err);
      resultEl.innerHTML = `<div class="track-error">Couldn't look up that order — check your connection and try again.</div>`;
      return;
    }

    if (!order) {
      resultEl.innerHTML = `<div class="track-error">No order found with ID "${id}".<br>Double-check the order ID and try again.</div>`;
      return;
    }

    const status = computeOrderStatus(order);
    const stages = orderStatusStages(order.type);
    const currentIndex = stages.indexOf(status);

    resultEl.innerHTML = `
      <div class="track-order-id">${order.id}</div>
      <div class="track-meta">${order.type} &middot; placed ${new Date(order.placedAt).toLocaleString()}</div>
      <div class="track-timeline">
        ${stages.map((stage, i) => `
          <div class="track-step ${i < currentIndex ? 'done' : ''} ${i === currentIndex ? 'current' : ''}">
            <div class="track-step-dot"><i class="fa-solid ${i < currentIndex ? 'fa-check' : 'fa-circle'}"></i></div>
            <span>${stage}</span>
          </div>
        `).join('')}
      </div>
    `;
  }
  document.getElementById('trackBtn').addEventListener('click', () => runTrackLookup());
  document.getElementById('trackOrderId').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') runTrackLookup();
  });

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Initial render ---------- */
  renderAll();
});
