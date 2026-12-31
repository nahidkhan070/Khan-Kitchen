// ============================================================
// Khan Kitchen & Culinary — Premium Site JS
// Full cart + WhatsApp checkout
// ============================================================

const WHATSAPP_NUMBER = '8801609597666'; // digits only, country code first

const MENU_DATA = [
  { id: 'chicken-seekh',   name: 'Chicken Seekh Kebab',    price: 14, category: 'seekh',  desc: 'Minced chicken, hand-shaped and charcoal-grilled with house spices.' },
  { id: 'beef-seekh',      name: 'Beef Seekh Kebab',       price: 16, category: 'seekh',  desc: 'Classic minced beef skewer, smoky and robust.' },
  { id: 'mutton-seekh',    name: 'Mutton Seekh Kebab',     price: 18, category: 'seekh',  desc: 'Rich minced mutton, our boldest traditional seekh.' },
  { id: 'shami',           name: 'Shami Kebab',            price: 12, category: 'seekh',  desc: 'Pan-seared lentil & meat patty kebab, delicately spiced.' },
  { id: 'chapli',          name: 'Chapli Kebab',           price: 14, category: 'seekh',  desc: 'Flattened, crisp-edged kebab in the Peshawari style.' },

  { id: 'chicken-boti',    name: 'Chicken Boti Kebab',     price: 15, category: 'boti',   desc: 'Cubed chicken marinated overnight, grilled to a smoky char.' },
  { id: 'beef-boti',       name: 'Beef Boti Kebab',        price: 17, category: 'boti',   desc: 'Tender cubed beef, charcoal-grilled with a deep marinade.' },
  { id: 'malai-chicken',   name: 'Malai Chicken Kebab',    price: 15, category: 'boti',   desc: 'Creamy, cheese-marinated chicken — mild and rich.' },
  { id: 'reshmi',          name: 'Reshmi Kebab',           price: 16, category: 'boti',   desc: 'Silky, yogurt-marinated chicken kebab.' },
  { id: 'tandoori',        name: 'Tandoori Chicken Kebab', price: 16, category: 'boti',   desc: 'Classic tandoori spice blend, charred at high heat.' },
  { id: 'hariyali',        name: 'Hariyali Chicken Kebab', price: 15, category: 'boti',   desc: 'Marinated in fresh herbs and green chili for a bright finish.' },
  { id: 'afghani',         name: 'Afghani Chicken Kebab',  price: 17, category: 'boti',   desc: 'Mild, creamy marinade with a subtle smoky finish.' },

  { id: 'doner',           name: 'Doner Kebab',            price: 13, category: 'fusion', desc: 'Stacked, slow-roasted layers shaved fresh to order.' },
  { id: 'adana',           name: 'Turkish Adana Kebab',    price: 19, category: 'fusion', desc: 'Hand-minced, hand-pulled, and laced with Aleppo pepper.' },
  { id: 'shish-taouk',     name: 'Shish Taouk Kebab',      price: 15, category: 'fusion', desc: 'Garlic-and-lemon marinated chicken, Levantine style.' },
];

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

function cartSubtotal() {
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
          <span class="menu-item-price">${item.price}</span>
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
  const emptyEl = document.getElementById('cartEmpty');
  const footerEl = document.getElementById('cartFooter');
  const subtotalEl = document.getElementById('cartSubtotal');
  if (!itemsEl) return;

  const entries = Object.entries(cart).filter(([, qty]) => qty > 0);

  if (entries.length === 0) {
    itemsEl.innerHTML = '';
    itemsEl.appendChild(emptyEl);
    emptyEl.style.display = 'block';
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
          <div class="cart-line-price">${qty} &times; ${item.price} = ${qty * item.price}</div>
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

  subtotalEl.textContent = cartSubtotal();
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${message}`;
  toast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove('show'), 2200);
}

document.addEventListener('DOMContentLoaded', () => {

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
  const openCheckout = () => {
    if (cartCount() === 0) return;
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

  function renderCheckoutSummary() {
    const summaryEl = document.getElementById('checkoutSummary');
    const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
    const lines = entries.map(([id, qty]) => {
      const item = MENU_DATA.find(m => m.id === id);
      return `<div class="checkout-summary-line"><span>${qty} &times; ${item.name}</span><span>${qty * item.price}</span></div>`;
    }).join('');
    summaryEl.innerHTML = lines + `<div class="checkout-summary-total"><span>Subtotal</span><span>${cartSubtotal()}</span></div>`;
  }

  /* ---------- Order type toggle (pickup/delivery) ---------- */
  const addressGroup = document.getElementById('addressGroup');
  document.querySelectorAll('input[name="orderType"]').forEach(radio => {
    radio.addEventListener('change', () => {
      addressGroup.style.display = radio.value === 'Delivery' && radio.checked ? 'block' : addressGroup.style.display;
      if (radio.checked) addressGroup.style.display = radio.value === 'Delivery' ? 'block' : 'none';
    });
  });

  /* ---------- Submit order via WhatsApp ---------- */
  document.getElementById('checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('custName').value.trim();
    const phone = document.getElementById('custPhone').value.trim();
    const orderType = document.querySelector('input[name="orderType"]:checked').value;
    const address = document.getElementById('custAddress').value.trim();
    const notes = document.getElementById('custNotes').value.trim();

    const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
    if (entries.length === 0) return;

    let message = `*New Order — Khan Kitchen & Culinary*\n\n`;
    entries.forEach(([id, qty]) => {
      const item = MENU_DATA.find(m => m.id === id);
      message += `• ${qty} x ${item.name} — ${qty * item.price}\n`;
    });
    message += `\n*Subtotal:* ${cartSubtotal()}\n`;
    message += `\n*Name:* ${name}`;
    message += `\n*Phone:* ${phone}`;
    message += `\n*Order Type:* ${orderType}`;
    if (orderType === 'Delivery' && address) message += `\n*Address:* ${address}`;
    if (notes) message += `\n*Notes:* ${notes}`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');

    showToast('Order ready — confirm it on WhatsApp!');
    closeCheckout();
  });

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Initial render ---------- */
  renderAll();
});
