// ============================================================
// Khan Kitchen & Culinary — Shared data & helpers
// Used by both js/script.js (customer site) and js/admin.js
// (staff dashboard demo). Load this file before either.
// ============================================================

const WHATSAPP_NUMBER = '8801609597666'; // digits only, country code first

// All prices are stored in BDT (the restaurant's real currency) and
// converted for display only.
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

  { id: 'coke',            name: 'Coca-Cola',              price: 4,  category: 'drinks', desc: 'Chilled classic cola, 250ml.' },
  { id: 'sprite',          name: 'Sprite',                 price: 4,  category: 'drinks', desc: 'Crisp lemon-lime soda, 250ml.' },
  { id: 'fanta',           name: 'Fanta Orange',           price: 4,  category: 'drinks', desc: 'Fizzy orange soda, 250ml.' },
  { id: 'lime-soda',       name: 'Fresh Lime Soda',        price: 6,  category: 'drinks', desc: 'Housemade lime soda, sweet or salted.' },
  { id: 'mango-lassi',     name: 'Mango Lassi',            price: 8,  category: 'drinks', desc: 'Creamy yogurt mango smoothie.' },
  { id: 'mineral-water',   name: 'Mineral Water',          price: 3,  category: 'drinks', desc: '500ml bottled water.' },
];

// ---------- Currency ----------
const CURRENCY_KEY = 'khanKitchenCurrency';
const RATES_CACHE_KEY = 'khanKitchenRates';
const RATES_CACHE_HOURS = 6;
const CURRENCY_SYMBOLS = { BDT: '৳', USD: '$', EUR: '€', GBP: '£' };
// Fallback approximate rates (per 1 BDT) used only if the live rate fetch fails.
const FALLBACK_RATES = { BDT: 1, USD: 0.0084, EUR: 0.0078, GBP: 0.0067 };

let currentCurrency = localStorage.getItem(CURRENCY_KEY) || 'BDT';
let rates = { ...FALLBACK_RATES };

function loadCachedRates() {
  try {
    const raw = localStorage.getItem(RATES_CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw);
    const ageHours = (Date.now() - cached.fetchedAt) / 3600000;
    if (ageHours > RATES_CACHE_HOURS) return null;
    return cached.rates;
  } catch (e) {
    return null;
  }
}

function fetchLiveRates(onUpdate) {
  const cached = loadCachedRates();
  if (cached) { rates = cached; return; }

  fetch('https://open.er-api.com/v6/latest/BDT')
    .then(res => res.ok ? res.json() : Promise.reject(res.status))
    .then(data => {
      if (data && data.rates && data.rates.USD && data.rates.EUR && data.rates.GBP) {
        rates = { BDT: 1, USD: data.rates.USD, EUR: data.rates.EUR, GBP: data.rates.GBP };
        try { localStorage.setItem(RATES_CACHE_KEY, JSON.stringify({ rates, fetchedAt: Date.now() })); } catch (e) {}
        if (onUpdate) onUpdate();
      }
    })
    .catch(() => { /* keep fallback rates silently */ });
}

function convert(amountBDT, currency) {
  return amountBDT * (rates[currency] ?? FALLBACK_RATES[currency]);
}

function formatPrice(amountBDT, currency) {
  currency = currency || currentCurrency;
  const value = convert(amountBDT, currency);
  const symbol = CURRENCY_SYMBOLS[currency];
  const formatted = currency === 'BDT' ? Math.round(value).toString() : value.toFixed(2);
  return `${symbol}${formatted}`;
}

// ---------- Orders (shared by site + admin dashboard) ----------
const ORDERS_KEY = 'khanKitchenOrders';

function genOrderId() {
  return 'KK' + Math.floor(100000 + Math.random() * 900000);
}
function loadOrders() {
  try { return JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; } catch (e) { return []; }
}
function saveOrders(orders) {
  try { localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); } catch (e) {}
}
function addOrder(order) {
  const orders = loadOrders();
  orders.unshift(order);
  saveOrders(orders);
}
function orderStatusStages(type) {
  return type === 'Delivery'
    ? ['Received', 'Preparing', 'Out for Delivery', 'Delivered']
    : ['Received', 'Preparing', 'Ready for Pickup', 'Picked Up'];
}
function computeOrderStatus(order) {
  if (order.manualStatus) return order.manualStatus;
  const mins = (Date.now() - order.placedAt) / 60000;
  const stages = orderStatusStages(order.type);
  if (mins < 2) return stages[0];
  if (mins < 8) return stages[1];
  if (mins < 20) return stages[2];
  return stages[3];
}

// ---------- Reservations ----------
const RESERVATIONS_KEY = 'khanKitchenReservations';
function loadReservations() {
  try { return JSON.parse(localStorage.getItem(RESERVATIONS_KEY)) || []; } catch (e) { return []; }
}
function saveReservations(list) {
  try { localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(list)); } catch (e) {}
}
function addReservation(res) {
  const list = loadReservations();
  list.unshift(res);
  saveReservations(list);
}

// ---------- Reviews ----------
const REVIEWS_KEY = 'khanKitchenReviews';
function loadReviews() {
  try { return JSON.parse(localStorage.getItem(REVIEWS_KEY)) || []; } catch (e) { return []; }
}
function saveReviews(reviews) {
  try { localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews)); } catch (e) {}
}
