(function () {
  window.App = window.App || {};
  window.App.Pages = window.App.Pages || {};

  var uiState = {
    searchQuery: '',
    selectedCategory: 'ทั้งหมด',
    detailQty: 1,
    detailMenuId: null,
    ordersTab: 'all',
    pickupError: ''
  };

  /* Screen 2: Customer Home / Menu Catalog */
  function renderMenuPage(container, user) {
    var Store = window.App.Store;
    var UI = window.App.UI;
    var db = Store.getDb();
    var storeOpen = db.storeSettings.isAcceptingOrders;

    var q = uiState.searchQuery.trim().toLowerCase();
    var filteredMenus = db.menus.filter(function (m) {
      var matchCategory = uiState.selectedCategory === 'ทั้งหมด' || m.category === uiState.selectedCategory;
      var matchSearch = !q || m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });

    var bannerHtml = !storeOpen
      ? '<div class="alert alert-danger mb-4">' + UI.ICONS.alert + '<div><strong>ร้านค้าหยุดรับคำสั่งซื้อชั่วคราว</strong><div class="text-muted">สามารถดูรายการอาหารได้ แต่ยังไม่สามารถสั่งซื้อในขณะนี้</div></div></div>'
      : '<div class="alert alert-info mb-4">' + UI.ICONS.clock + '<div><strong>' + UI.escapeHtml(db.storeSettings.storeName) + '</strong><div>เปิดรับออเดอร์ล่วงหน้าเวลา ' + UI.escapeHtml(db.storeSettings.openTimeText) + '</div></div></div>';

    var chipsHtml = db.categories.map(function (cat) {
      var active = uiState.selectedCategory === cat ? 'active' : '';
      return '<button type="button" class="chip ' + active + '" data-action="filter-category" data-category="' + UI.escapeHtml(cat) + '">' + UI.escapeHtml(cat) + '</button>';
    }).join('');

    var cardsHtml = filteredMenus.length === 0
      ? '<div class="empty-state"><div class="empty-state-icon">' + UI.ICONS.search + '</div><h3>ไม่พบเมนูอาหารที่ค้นหา</h3><p class="text-muted">ลองเปลี่ยนคำค้นหาหรือเลือกหมวดหมู่ทั้งหมด</p></div>'
      : '<div class="menu-grid">' + filteredMenus.map(function (m) {
          return '<article class="card card-interactive menu-card">' +
            '<div class="menu-thumb"><img src="' + m.image + '" alt="' + UI.escapeHtml(m.name) + '" /></div>' +
            '<div class="menu-card-body">' +
            '<div>' +
            '<div class="row-between mb-1">' +
            '<span class="text-subtle" style="font-size:0.75rem;">' + UI.escapeHtml(m.category) + '</span>' +
            UI.renderMenuStatusBadge(m.available) +
            '</div>' +
            '<h2 style="font-size:1.05rem; margin-bottom:0.25rem;">' + UI.escapeHtml(m.name) + '</h2>' +
            '<p class="text-muted" style="font-size:0.82rem; margin-bottom:0;">' + UI.escapeHtml(m.description) + '</p>' +
            '</div>' +
            '<div class="menu-card-footer">' +
            '<span class="price-tag">' + m.price + ' บาท</span>' +
            (m.available
              ? '<button type="button" class="btn btn-primary btn-sm" data-nav="#/menu/' + m.id + '">ดูรายละเอียด</button>'
              : '<button type="button" class="btn btn-secondary btn-sm" disabled>ไม่พร้อมขาย</button>') +
            '</div>' +
            '</div>' +
            '</article>';
        }).join('') + '</div>';

    container.innerHTML =
      '<div class="page-enter">' +
      '<div class="mb-3">' +
      '<p class="text-muted" style="margin-bottom:0.2rem;">สวัสดี, <strong>' + UI.escapeHtml(user.name) + '</strong></p>' +
      '<h2 style="font-size:1.35rem; margin-bottom:0;">เลือกเมนูอาหารล่วงหน้า</h2>' +
      '</div>' +
      bannerHtml +
      '<div class="form-group search-box">' +
      UI.ICONS.search +
      '<label for="menu-search-input" class="sr-only">ค้นหาเมนูอาหาร</label>' +
      '<input id="menu-search-input" type="search" class="form-control" value="' + UI.escapeHtml(uiState.searchQuery) + '" placeholder="ค้นหาเมนูอาหาร เช่น กะเพรา, ชาไทย..." />' +
      '</div>' +
      '<div class="mb-4">' +
      '<div class="form-label">หมวดหมู่อาหาร</div>' +
      '<div class="chip-row">' + chipsHtml + '</div>' +
      '</div>' +
      '<section aria-label="รายการอาหาร">' +
      '<div class="row-between mb-3"><h3 style="font-size:1.05rem; margin:0;">รายการอาหาร (' + filteredMenus.length + ')</h3></div>' +
      cardsHtml +
      '</section>' +
      '</div>';
  }

  /* Screen 3: Menu Detail */
  function renderMenuDetailPage(container, menuId) {
    var Store = window.App.Store;
    var UI = window.App.UI;
    var db = Store.getDb();
    var menu = db.menus.find(function (m) { return m.id === menuId; });

    if (!menu) {
      container.innerHTML =
        '<div class="empty-state page-enter">' +
        '<h2>ไม่พบเมนูอาหาร</h2>' +
        '<button type="button" class="btn btn-primary mt-3" data-nav="#/menu">กลับหน้ารายการเมนู</button>' +
        '</div>';
      return;
    }

    if (uiState.detailMenuId !== menuId) {
      uiState.detailMenuId = menuId;
      uiState.detailQty = 1;
    }

    var canOrder = menu.available && db.storeSettings.isAcceptingOrders;

    container.innerHTML =
      '<div class="page-enter detail-layout">' +
      '<div class="detail-hero-img"><img src="' + menu.image + '" alt="' + UI.escapeHtml(menu.name) + '" /></div>' +
      '<div class="card">' +
      '<div class="row-between mb-2">' +
      '<span class="text-subtle" style="font-size:0.85rem;">' + UI.escapeHtml(menu.category) + '</span>' +
      UI.renderMenuStatusBadge(menu.available) +
      '</div>' +
      '<h2 style="font-size:1.4rem; margin-bottom:0.25rem;">' + UI.escapeHtml(menu.name) + '</h2>' +
      '<div class="price-tag mb-3" style="font-size:1.4rem;">' + menu.price + ' บาท</div>' +
      '<p class="text-muted mb-4">' + UI.escapeHtml(menu.description) + '</p>' +
      (!menu.available ? '<div class="alert alert-danger mb-4">' + UI.ICONS.ban + '<span>เมนูนี้หมดแล้ว กรุณาเลือกเมนูอื่น</span></div>' : '') +
      (!db.storeSettings.isAcceptingOrders ? '<div class="alert alert-warning mb-4">' + UI.ICONS.alert + '<span>ร้านค้าหยุดรับคำสั่งซื้อชั่วคราว</span></div>' : '') +
      '<div class="row-between mb-4">' +
      '<span class="font-semibold">จำนวน</span>' +
      '<div class="qty-stepper">' +
      '<button type="button" data-action="detail-qty" data-delta="-1" aria-label="ลดจำนวน" ' + (!canOrder || uiState.detailQty <= 1 ? 'disabled' : '') + '>−</button>' +
      '<span class="qty-value">' + uiState.detailQty + '</span>' +
      '<button type="button" data-action="detail-qty" data-delta="1" aria-label="เพิ่มจำนวน" ' + (!canOrder || uiState.detailQty >= 20 ? 'disabled' : '') + '>+</button>' +
      '</div>' +
      '</div>' +
      '<button type="button" class="btn btn-primary btn-block" data-action="add-to-cart" data-id="' + menu.id + '" ' + (!canOrder ? 'disabled' : '') + '>' +
      (canOrder ? 'เพิ่มลงตะกร้า (' + (menu.price * uiState.detailQty) + ' บาท)' : 'ไม่พร้อมขาย') +
      '</button>' +
      '</div>' +
      '</div>';
  }

  /* Screen 4: Cart */
  function renderCartPage(container) {
    var Store = window.App.Store;
    var UI = window.App.UI;
    var db = Store.getDb();
    var cart = Store.getCartDetails();

    if (cart.items.length === 0) {
      container.innerHTML =
        '<div class="empty-state page-enter">' +
        '<div class="empty-state-icon">' + UI.ICONS.cart + '</div>' +
        '<h2>ตะกร้าอาหารว่างเปล่า</h2>' +
        '<p class="text-muted">เลือกเมนูที่ต้องการสั่งล่วงหน้าจากหน้าหลัก</p>' +
        '<button type="button" class="btn btn-primary mt-2" data-nav="#/menu">เลือกดูเมนูอาหาร</button>' +
        '</div>';
      return;
    }

    var itemsHtml = cart.items.map(function (item) {
      return '<div class="cart-item-row">' +
        '<div class="cart-item-thumb"><img src="' + item.image + '" alt="' + UI.escapeHtml(item.name) + '" /></div>' +
        '<div style="flex:1; min-width:0;">' +
        '<div class="row-between">' +
        '<strong style="font-size:0.95rem;">' + UI.escapeHtml(item.name) + '</strong>' +
        '<span class="font-bold">' + item.lineTotal + ' บาท</span>' +
        '</div>' +
        '<div class="text-muted" style="font-size:0.82rem;">ราคาต่อหน่วย ' + item.price + ' บาท ' + (!item.available ? '• <span class="text-danger font-semibold">เมนูนี้หมดแล้ว</span>' : '') + '</div>' +
        '<div class="row-between mt-2">' +
        '<div class="qty-stepper">' +
        '<button type="button" data-action="cart-qty" data-id="' + item.menuId + '" data-delta="-1" aria-label="ลดจำนวน">−</button>' +
        '<span class="qty-value">' + item.quantity + '</span>' +
        '<button type="button" data-action="cart-qty" data-id="' + item.menuId + '" data-delta="1" aria-label="เพิ่มจำนวน">+</button>' +
        '</div>' +
        '<button type="button" class="btn btn-danger btn-sm" data-action="cart-remove" data-id="' + item.menuId + '">' + UI.ICONS.trash + ' ลบรายการ</button>' +
        '</div>' +
        '</div>' +
        '</div>';
    }).join('');

    var blockReason = '';
    if (!db.storeSettings.isAcceptingOrders) {
      blockReason = 'ร้านค้าหยุดรับคำสั่งซื้อชั่วคราว';
    } else if (cart.hasUnavailable) {
      blockReason = 'มีเมนูที่หมดแล้วในตะกร้า กรุณาลบรายการดังกล่าวออกก่อนดำเนินการต่อ';
    }

    container.innerHTML =
      '<div class="page-enter checkout-grid">' +
      '<section class="card">' +
      '<h2 style="font-size:1.15rem; margin-bottom:0.5rem;">รายการอาหารในตะกร้า</h2>' +
      itemsHtml +
      '</section>' +
      '<aside class="card">' +
      '<h3 style="font-size:1.05rem; margin-bottom:0.75rem;">สรุปยอดตะกร้า</h3>' +
      '<div class="summary-row"><span class="text-muted">จำนวนรายการ</span><span>' + Store.getCartCount() + ' ชิ้น</span></div>' +
      '<div class="summary-row summary-total"><span>รวมทั้งหมด</span><span class="price-tag">' + cart.total + ' บาท</span></div>' +
      (blockReason ? '<div class="alert alert-danger mt-3 mb-3">' + UI.ICONS.alert + '<span>' + UI.escapeHtml(blockReason) + '</span></div>' : '') +
      '<button type="button" class="btn btn-primary btn-block mt-4" data-nav="#/pickup" ' + (blockReason ? 'disabled' : '') + '>ดำเนินการต่อ (เลือกเวลารับ)</button>' +
      '</aside>' +
      '</div>';
  }

  /* Screen 5: Pickup Date & Time Slot */
  function renderPickupPage(container) {
    var Store = window.App.Store;
    var UI = window.App.UI;
    var db = Store.getDb();
    var cart = Store.getCartDetails();

    if (cart.items.length === 0) {
      window.location.hash = '#/cart';
      return;
    }

    var today = window.App.Data.getTodayISO();
    var selectedDate = db.checkoutDraft.pickupDate || today;
    var slots = Store.getSlotsForDate(selectedDate);

    var slotsHtml = slots.map(function (slot) {
      var disabled = !slot.isOpen || slot.isFull;
      var selected = db.checkoutDraft.slotId === slot.id && !disabled;
      var statusBadge = !slot.isOpen
        ? '<span class="status-badge status-soldout">' + UI.ICONS.ban + ' ปิดรับ</span>'
        : slot.isFull
        ? '<span class="status-badge status-soldout">' + UI.ICONS.ban + ' เต็มแล้ว</span>'
        : '<span class="status-badge status-available">' + UI.ICONS.clock + ' เหลือ ' + slot.remaining + '/' + slot.maxOrders + ' ออเดอร์</span>';

      return '<button type="button" class="slot-card ' + (selected ? 'is-selected' : '') + '" data-action="select-slot" data-slot-id="' + slot.id + '" ' + (disabled ? 'disabled' : '') + '>' +
        '<div>' +
        '<div class="font-bold" style="font-size:1rem;">' + UI.escapeHtml(slot.label) + '</div>' +
        '<div class="text-muted" style="font-size:0.8rem;">' + (disabled ? 'ไม่สามารถเลือกช่วงเวลานี้ได้' : 'คลิกเพื่อเลือกเวลารับนี้') + '</div>' +
        '</div>' +
        statusBadge +
        '</button>';
    }).join('');

    container.innerHTML =
      '<div class="page-enter" style="max-width:760px; margin:0 auto;">' +
      '<div class="card">' +
      '<h2 style="font-size:1.2rem; margin-bottom:1rem;">กำหนดวันและเวลารับอาหาร</h2>' +
      (uiState.pickupError ? '<div class="alert alert-danger mb-4">' + UI.ICONS.alert + '<span>' + UI.escapeHtml(uiState.pickupError) + '</span></div>' : '') +
      '<div class="form-group">' +
      '<label class="form-label" for="pickup-date-input">เลือกวันที่รับอาหาร</label>' +
      '<input id="pickup-date-input" type="date" class="form-control" min="' + today + '" value="' + UI.escapeHtml(selectedDate) + '" />' +
      '<div class="form-hint">วันที่ที่เลือก: ' + UI.formatThaiDate(selectedDate) + '</div>' +
      '</div>' +
      '<div class="form-group">' +
      '<div class="form-label">เลือกช่วงเวลารับอาหาร</div>' +
      '<div class="slot-grid">' + slotsHtml + '</div>' +
      '</div>' +
      '<div class="alert alert-info mb-4">' + UI.ICONS.clock + '<div><strong>หมายเหตุ</strong><div>เลือกได้เฉพาะช่วงเวลาที่ร้านเปิดและยังมีจำนวนรับออเดอร์เหลือ</div></div></div>' +
      '<button type="button" class="btn btn-primary btn-block" data-action="confirm-pickup">ยืนยันเวลารับ</button>' +
      '</div>' +
      '</div>';
  }

  /* Screen 6: Order Review & Payment Method */
  function renderCheckoutPage(container) {
    var Store = window.App.Store;
    var UI = window.App.UI;
    var db = Store.getDb();
    var cart = Store.getCartDetails();
    var draft = db.checkoutDraft;

    if (cart.items.length === 0) {
      window.location.hash = '#/cart';
      return;
    }

    var slots = Store.getSlotsForDate(draft.pickupDate);
    var slot = slots.find(function (s) { return s.id === draft.slotId; });
    if (!slot || !slot.isOpen || slot.isFull) {
      uiState.pickupError = 'ช่วงเวลารับไม่พร้อมใช้งาน กรุณาเลือกเวลาใหม่';
      window.location.hash = '#/pickup';
      return;
    }

    var itemsHtml = cart.items.map(function (i) {
      return '<div class="summary-row"><span>' + UI.escapeHtml(i.name) + ' x ' + i.quantity + '</span><span class="font-semibold">' + i.lineTotal + ' บาท</span></div>';
    }).join('');

    container.innerHTML =
      '<div class="page-enter checkout-grid">' +
      '<section class="card">' +
      '<h2 style="font-size:1.15rem; margin-bottom:0.75rem;">ตรวจสอบรายการอาหารและเวลารับ</h2>' +
      itemsHtml +
      '<div class="summary-row mt-2" style="border-top:1px solid var(--color-border); padding-top:0.75rem;"><span class="text-muted">วันที่รับอาหาร</span><strong>' + UI.formatThaiDate(draft.pickupDate) + '</strong></div>' +
      '<div class="summary-row"><span class="text-muted">ช่วงเวลารับ</span><strong>' + UI.escapeHtml(slot.label) + '</strong></div>' +
      '<div class="summary-row summary-total"><span>ยอดรวมทั้งหมด</span><span class="price-tag">' + cart.total + ' บาท</span></div>' +
      '<div class="form-group mt-4">' +
      '<label class="form-label" for="checkout-note">หมายเหตุเพิ่มเติมถึงร้านค้า (ถ้ามี)</label>' +
      '<textarea id="checkout-note" class="form-control" placeholder="เช่น ไม่ใส่พริก, แยกน้ำซุป">' + UI.escapeHtml(draft.note || '') + '</textarea>' +
      '</div>' +
      '</section>' +
      '<aside class="card">' +
      '<h3 style="font-size:1.05rem; margin-bottom:0.75rem;">วิธีชำระเงิน</h3>' +
      '<div class="stack-list mb-4">' +
      '<label class="radio-card is-selected">' +
      '<input type="radio" name="paymentMethod" value="pay_at_shop" checked />' +
      '<div><div class="font-semibold">ชำระเงินที่ร้าน</div><div class="text-muted" style="font-size:0.8rem;">ชำระเงินสดหรือสแกนจ่ายที่หน้าร้านเมื่อมารับอาหาร</div></div>' +
      '</label>' +
      '<label class="radio-card is-disabled">' +
      '<input type="radio" name="paymentMethod" value="online" disabled />' +
      '<div><div class="font-semibold">ชำระเงินออนไลน์ (รองรับในอนาคต)</div><div class="text-muted" style="font-size:0.8rem;">ยังไม่เปิดใช้งานในระยะปัจจุบัน</div></div>' +
      '</label>' +
      '</div>' +
      '<div class="alert alert-warning mb-4">' + UI.ICONS.alert + '<span>' + UI.escapeHtml(db.storeSettings.cancelRuleText) + '</span></div>' +
      '<button type="button" class="btn btn-primary btn-block" data-action="place-order">ยืนยันคำสั่งซื้อ</button>' +
      '</aside>' +
      '</div>';
  }

  /* Screen 7: Order Success & Live Status Tracking */
  function renderOrderDetailPage(container, user, orderId, isNewlyPlaced) {
    var Store = window.App.Store;
    var UI = window.App.UI;
    var db = Store.getDb();
    var order = db.orders.find(function (o) { return o.id === orderId && o.userId === user.id; });

    if (!order) {
      container.innerHTML = '<div class="empty-state page-enter"><h2>ไม่พบคำสั่งซื้อ</h2><button type="button" class="btn btn-primary mt-3" data-nav="#/orders">กลับไปประวัติคำสั่งซื้อ</button></div>';
      return;
    }

    var steps = [
      { key: 'pending', title: 'รอร้านยืนยัน', desc: 'ส่งคำสั่งซื้อแล้ว กำลังรอร้านค้าตรวจสอบ' },
      { key: 'preparing', title: 'กำลังเตรียม', desc: 'ร้านยืนยันออเดอร์และกำลังทำอาหาร' },
      { key: 'ready', title: 'พร้อมรับ', desc: 'อาหารเสร็จแล้ว สามารถมารับได้ที่หน้าร้าน' },
      { key: 'completed', title: 'รับอาหารแล้ว', desc: 'การรับอาหารเสร็จสมบูรณ์' }
    ];

    var currentIndex = steps.findIndex(function (s) { return s.key === order.status; });
    var stepperHtml = order.status === 'cancelled'
      ? '<div class="alert alert-danger">' + UI.ICONS.ban + '<div><strong>คำสั่งซื้อนี้ถูกยกเลิกแล้ว</strong><div>หากต้องการสั่งใหม่ สามารถเลือกเมนูจากหน้าแรกได้</div></div></div>'
      : '<div class="order-stepper">' + steps.map(function (step, idx) {
          var cls = idx < currentIndex ? 'is-done' : idx === currentIndex ? (order.status === 'completed' ? 'is-done' : 'is-current') : '';
          var markerIcon = idx <= currentIndex ? UI.ICONS.check : (idx + 1);
          return '<div class="step-item ' + cls + '">' +
            '<div class="step-marker">' + markerIcon + '</div>' +
            '<div><div class="step-title">' + step.title + '</div><div class="step-desc">' + step.desc + '</div></div>' +
            '</div>';
        }).join('') + '</div>';

    var itemsHtml = order.items.map(function (i) {
      return '<div class="summary-row"><span>' + UI.escapeHtml(i.name) + ' x ' + i.quantity + '</span><span>' + (i.price * i.quantity) + ' บาท</span></div>';
    }).join('');

    var successHeader = isNewlyPlaced
      ? '<div class="card mb-4" style="text-align:center;">' +
        '<div class="success-badge-circle">' + UI.ICONS.check + '</div>' +
        '<h2 style="font-size:1.35rem; margin-bottom:0.25rem;">สั่งอาหารสำเร็จ</h2>' +
        '<p class="text-muted" style="margin-bottom:0;">เลขที่คำสั่งซื้อ #' + order.id + ' • เวลารับ ' + UI.escapeHtml(order.slotLabel) + '</p>' +
        '</div>'
      : '';

    var canCancel = order.status === 'pending';

    container.innerHTML =
      '<div class="page-enter" style="max-width:720px; margin:0 auto;">' +
      successHeader +
      '<div class="card mb-4">' +
      '<div class="row-between mb-3">' +
      '<h3 style="margin:0;">คำสั่งซื้อ #' + order.id + '</h3>' +
      UI.renderOrderStatusBadge(order.status) +
      '</div>' +
      '<div class="text-muted mb-4" style="font-size:0.875rem;">วันที่รับ: ' + UI.formatThaiDate(order.pickupDate) + ' • เวลา: ' + UI.escapeHtml(order.slotLabel) + '</div>' +
      stepperHtml +
      '</div>' +
      '<div class="card mb-4">' +
      '<h3 style="font-size:1.05rem; margin-bottom:0.5rem;">รายละเอียดรายการอาหาร</h3>' +
      itemsHtml +
      (order.note ? '<div class="mt-2 text-muted" style="font-size:0.85rem;">หมายเหตุ: ' + UI.escapeHtml(order.note) + '</div>' : '') +
      '<div class="summary-row summary-total"><span>ยอดรวมทั้งหมด</span><span class="price-tag">' + order.total + ' บาท</span></div>' +
      '<div class="text-muted" style="font-size:0.82rem;">วิธีชำระเงิน: ชำระเงินที่ร้าน</div>' +
      '</div>' +
      '<div class="stack-list">' +
      (canCancel ? '<button type="button" class="btn btn-danger btn-block" data-action="cancel-order" data-id="' + order.id + '">ยกเลิกคำสั่งซื้อ</button>' : '') +
      '<button type="button" class="btn btn-secondary btn-block" data-nav="#/orders">ดูประวัติคำสั่งซื้อ</button>' +
      '<button type="button" class="btn btn-primary btn-block" data-nav="#/menu">กลับหน้าหลัก</button>' +
      '</div>' +
      '</div>';
  }

  /* Screen 8: Order History */
  function renderOrdersPage(container, user) {
    var Store = window.App.Store;
    var UI = window.App.UI;
    var db = Store.getDb();

    var myOrders = db.orders.filter(function (o) { return o.userId === user.id; });
    var filtered = myOrders.filter(function (o) {
      if (uiState.ordersTab === 'active') return o.status === 'pending' || o.status === 'preparing' || o.status === 'ready';
      if (uiState.ordersTab === 'history') return o.status === 'completed' || o.status === 'cancelled';
      return true;
    });

    var listHtml = filtered.length === 0
      ? '<div class="empty-state"><div class="empty-state-icon">' + UI.ICONS.receipt + '</div><h3>ยังไม่มีรายการคำสั่งซื้อ</h3><p class="text-muted">คำสั่งซื้อของคุณจะแสดงที่นี่</p><button type="button" class="btn btn-primary mt-2" data-nav="#/menu">สั่งอาหารเลย</button></div>'
      : '<div class="stack-list">' + filtered.map(function (o) {
          var itemNames = o.items.map(function (i) { return i.name + ' x' + i.quantity; }).join(', ');
          return '<article class="card">' +
            '<div class="row-between mb-2">' +
            '<strong>คำสั่งซื้อ #' + o.id + '</strong>' +
            UI.renderOrderStatusBadge(o.status) +
            '</div>' +
            '<div class="text-muted" style="font-size:0.85rem;">รับวันที่ ' + UI.formatThaiDate(o.pickupDate) + ' • เวลา ' + UI.escapeHtml(o.slotLabel) + '</div>' +
            '<div class="mt-2" style="font-size:0.9rem;">' + UI.escapeHtml(itemNames) + '</div>' +
            '<div class="row-between mt-3">' +
            '<span class="price-tag" style="font-size:1.05rem;">ยอดรวม ' + o.total + ' บาท</span>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-nav="#/order/' + o.id + '">ดูรายละเอียด</button>' +
            '</div>' +
            '</article>';
        }).join('') + '</div>';

    container.innerHTML =
      '<div class="page-enter">' +
      '<h2 style="font-size:1.3rem; margin-bottom:0.75rem;">คำสั่งซื้อและประวัติของฉัน</h2>' +
      '<div class="chip-row mb-4">' +
      '<button type="button" class="chip ' + (uiState.ordersTab === 'all' ? 'active' : '') + '" data-action="orders-tab" data-tab="all">ทั้งหมด (' + myOrders.length + ')</button>' +
      '<button type="button" class="chip ' + (uiState.ordersTab === 'active' ? 'active' : '') + '" data-action="orders-tab" data-tab="active">กำลังดำเนินการ</button>' +
      '<button type="button" class="chip ' + (uiState.ordersTab === 'history' ? 'active' : '') + '" data-action="orders-tab" data-tab="history">เสร็จสิ้น / ยกเลิก</button>' +
      '</div>' +
      listHtml +
      '</div>';
  }

  /* Notifications Page (FR-09) */
  function renderNotificationsPage(container, user) {
    var Store = window.App.Store;
    var UI = window.App.UI;
    var db = Store.getDb();

    var items = db.notifications.filter(function (n) { return n.userId === user.id; });
    var unread = items.filter(function (n) { return !n.read; }).length;

    var listHtml = items.length === 0
      ? '<div class="empty-state"><div class="empty-state-icon">' + UI.ICONS.bell + '</div><h3>ไม่มีการแจ้งเตือน</h3></div>'
      : '<div class="stack-list">' + items.map(function (n) {
          return '<div class="card" style="' + (!n.read ? 'border-color:var(--color-primary-border); background:var(--color-primary-soft);' : '') + '">' +
            '<div class="row-between">' +
            '<div>' +
            '<div class="font-semibold">' + UI.escapeHtml(n.message) + '</div>' +
            '<div class="text-subtle" style="font-size:0.78rem;">' + UI.formatTimeAgo(n.createdAt) + '</div>' +
            '</div>' +
            (n.orderId ? '<button type="button" class="btn btn-secondary btn-sm" data-nav="#/order/' + n.orderId + '">ดูออเดอร์</button>' : '') +
            '</div>' +
            '</div>';
        }).join('') + '</div>';

    container.innerHTML =
      '<div class="page-enter">' +
      '<div class="row-between mb-4">' +
      '<h2 style="font-size:1.3rem; margin:0;">การแจ้งเตือน</h2>' +
      (unread > 0 ? '<button type="button" class="btn btn-secondary btn-sm" data-action="mark-all-read">อ่านทั้งหมดแล้ว</button>' : '') +
      '</div>' +
      listHtml +
      '</div>';
  }

  /* Account Page */
  function renderAccountPage(container, user) {
    var UI = window.App.UI;
    var roleLabels = { customer: 'ลูกค้า / นักเรียน / บุคลากร', merchant: 'ร้านค้า / ผู้ขาย', admin: 'ผู้ดูแลระบบ' };

    container.innerHTML =
      '<div class="page-enter" style="max-width:600px; margin:0 auto;">' +
      '<div class="card mb-4">' +
      '<div class="row-between mb-3">' +
      '<div>' +
      '<h2 style="font-size:1.25rem; margin-bottom:0.2rem;">' + UI.escapeHtml(user.name) + '</h2>' +
      '<div class="text-muted" style="font-size:0.875rem;">' + UI.escapeHtml(user.email) + '</div>' +
      '</div>' +
      '<span class="status-badge status-preparing">' + UI.escapeHtml(roleLabels[user.role] || user.role) + '</span>' +
      '</div>' +
      '<hr style="border:0; border-top:1px solid var(--color-border); margin:1rem 0;" />' +
      '<div class="stack-list">' +
      '<button type="button" class="btn btn-danger btn-block" data-action="logout">ออกจากระบบ</button>' +
      '<button type="button" class="btn btn-secondary btn-block" data-action="reset-demo">รีเซ็ตข้อมูลจำลองเริ่มต้น</button>' +
      '</div>' +
      '</div>' +
      '</div>';
  }

  window.App.Pages.Customer = {
    state: uiState,
    renderMenuPage: renderMenuPage,
    renderMenuDetailPage: renderMenuDetailPage,
    renderCartPage: renderCartPage,
    renderPickupPage: renderPickupPage,
    renderCheckoutPage: renderCheckoutPage,
    renderOrderDetailPage: renderOrderDetailPage,
    renderOrdersPage: renderOrdersPage,
    renderNotificationsPage: renderNotificationsPage,
    renderAccountPage: renderAccountPage
  };
})();
