// ============================================================
// Khan Kitchen & Culinary — Staff Dashboard (local demo)
// Reads orders / reservations / reviews from THIS browser's
// localStorage only. Relies on js/shared.js being loaded first.
// ============================================================

const ADMIN_PIN = '1234'; // demo only — not real security, see admin-banner note

document.addEventListener('DOMContentLoaded', () => {

  const gate = document.getElementById('adminGate');
  const dashboard = document.getElementById('adminDashboard');
  const pinForm = document.getElementById('pinForm');
  const pinInput = document.getElementById('pinInput');
  const pinError = document.getElementById('pinError');

  pinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (pinInput.value === ADMIN_PIN) {
      gate.style.display = 'none';
      dashboard.style.display = 'block';
      renderOrders();
      renderReservations();
      renderReviewsAdmin();
    } else {
      pinError.style.display = 'block';
      pinInput.value = '';
      pinInput.focus();
    }
  });

  /* ---------- Tabs ---------- */
  const tabs = document.querySelectorAll('.admin-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.admin-panel').forEach(p => p.style.display = 'none');
      document.getElementById(`panel-${tab.dataset.tab}`).style.display = 'block';
    });
  });

  /* ---------- Orders ---------- */
  function renderOrders() {
    const orders = loadOrders();
    document.getElementById('ordersCount').textContent = orders.length;
    const list = document.getElementById('ordersList');

    if (orders.length === 0) {
      list.innerHTML = `<div class="admin-empty"><i class="fa-solid fa-receipt"></i><p>No orders placed from this browser yet.</p></div>`;
      return;
    }

    list.innerHTML = orders.map((order, idx) => {
      const stages = orderStatusStages(order.type);
      const status = computeOrderStatus(order);
      const itemsLine = order.items.map(i => `${i.qty}× ${i.name}`).join(', ');
      return `
        <div class="admin-card">
          <div class="admin-card-top">
            <div>
              <strong>${order.id}</strong>
              <span class="admin-sub">${new Date(order.placedAt).toLocaleString()}</span>
            </div>
            <span class="admin-badge">${order.type}</span>
          </div>
          <p class="admin-items">${itemsLine}</p>
          <p class="admin-sub">Subtotal: ৳${order.subtotalBDT} &middot; ${order.name} &middot; ${order.phone}</p>
          ${order.address ? `<p class="admin-sub">Address: ${order.address}</p>` : ''}
          ${order.notes ? `<p class="admin-sub">Notes: ${order.notes}</p>` : ''}
          <div class="admin-status-row">
            <label>Status:</label>
            <select class="admin-status-select" data-index="${idx}">
              ${stages.map(s => `<option value="${s}" ${s === status ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('.admin-status-select').forEach(sel => {
      sel.addEventListener('change', () => {
        const orders = loadOrders();
        orders[parseInt(sel.dataset.index, 10)].manualStatus = sel.value;
        saveOrders(orders);
      });
    });
  }

  document.getElementById('clearOrders').addEventListener('click', () => {
    if (confirm('Clear all orders stored on this device?')) {
      saveOrders([]);
      renderOrders();
    }
  });

  /* ---------- Reservations ---------- */
  function renderReservations() {
    const list = loadReservations();
    document.getElementById('reservationsCount').textContent = list.length;
    const el = document.getElementById('reservationsList');

    if (list.length === 0) {
      el.innerHTML = `<div class="admin-empty"><i class="fa-solid fa-calendar"></i><p>No reservations placed from this browser yet.</p></div>`;
      return;
    }

    el.innerHTML = list.map(r => `
      <div class="admin-card">
        <div class="admin-card-top">
          <strong>${r.name}</strong>
          <span class="admin-badge">${r.guests} guests</span>
        </div>
        <p class="admin-sub">${r.date} at ${r.time} &middot; ${r.phone}</p>
        ${r.notes ? `<p class="admin-sub">Notes: ${r.notes}</p>` : ''}
        <p class="admin-sub">Requested ${new Date(r.placedAt).toLocaleString()}</p>
      </div>
    `).join('');
  }

  document.getElementById('clearReservations').addEventListener('click', () => {
    if (confirm('Clear all reservations stored on this device?')) {
      saveReservations([]);
      renderReservations();
    }
  });

  /* ---------- Reviews ---------- */
  function renderReviewsAdmin() {
    const reviews = loadReviews();
    document.getElementById('reviewsCount').textContent = reviews.length;
    const el = document.getElementById('reviewsList');

    if (reviews.length === 0) {
      el.innerHTML = `<div class="admin-empty"><i class="fa-solid fa-star"></i><p>No reviews submitted from this browser yet.</p></div>`;
      return;
    }

    el.innerHTML = reviews.map(r => `
      <div class="admin-card">
        <div class="admin-card-top">
          <strong>${r.name}</strong>
          <span class="admin-badge">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
        </div>
        <p class="admin-items">"${r.comment}"</p>
        <p class="admin-sub">${new Date(r.date).toLocaleDateString()}</p>
      </div>
    `).join('');
  }

  document.getElementById('clearReviews').addEventListener('click', () => {
    if (confirm('Clear all reviews stored on this device?')) {
      saveReviews([]);
      renderReviewsAdmin();
    }
  });

});
