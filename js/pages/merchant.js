(function () {
  window.App = window.App || {};
  window.App.Pages = window.App.Pages || {};

  var merchantState = {
    activeTab: 'orders', // 'orders' | 'menus' | 'slots'
    orderFilter: 'all'
  };

  /* Screen 9: Merchant Dashboard, Menu Management & Slot Settings */
  function renderMerchantPage(container) {
    var Store = window.App.Store;
    var UI = window.App.UI;
    var db = Store.getDb();

    var pendingCount = db.orders.filter(function (o) { return o.status === 'pending'; }).length;
    var preparingCount = db.orders.filter(function (o) { return o.status === 'preparing'; }).length;
    var readyCount = db.orders.filter(function (o) { return o.status === 'ready'; }).length;
    var totalSales = db.orders
      .filter(function (o) { return o.status !== 'cancelled'; })
      .reduce(function (sum, o) { return sum + o.total; }, 0);

    var isOpen = db.storeSettings.isAcceptingOrders;

    var tabContent = '';
    if (merchantState.activeTab === 'orders') {
      var filteredOrders = db.orders.filter(function (o) {
        return merchantState.orderFilter === 'all' || o.status === merchantState.orderFilter;
      });
      // Sort by pickupDate + slotLabel
      filteredOrders.sort(function (a, b) {
        return (a.pickupDate + a.slotLabel).localeCompare(b.pickupDate + b.slotLabel);
      });

      tabContent =
        '<div class="chip-row mb-3">' +
        '<button type="button" class="chip ' + (merchantState.orderFilter === 'all' ? 'active' : '') + '" data-action="merchant-order-filter" data-filter="all">ทั้งหมด (' + db.orders.length + ')</button>' +
        '<button type="button" class="chip ' + (merchantState.orderFilter === 'pending' ? 'active' : '') + '" data-action="merchant-order-filter" data-filter="pending">รอร้านยืนยัน (' + pendingCount + ')</button>' +
        '<button type="button" class="chip ' + (merchantState.orderFilter === 'preparing' ? 'active' : '') + '" data-action="merchant-order-filter" data-filter="preparing">กำลังเตรียม (' + preparingCount + ')</button>' +
        '<button type="button" class="chip ' + (merchantState.orderFilter === 'ready' ? 'active' : '') + '" data-action="merchant-order-filter" data-filter="ready">พร้อมรับ (' + readyCount + ')</button>' +
        '</div>' +
        (filteredOrders.length === 0
          ? '<div class="empty-state"><h3>ไม่มีคำสั่งซื้อในหมวดนี้</h3></div>'
          : '<div class="stack-list">' + filteredOrders.map(function (o) {
              var qtySum = o.items.reduce(function (s, i) { return s + i.quantity; }, 0);
              return '<article class="card">' +
                '<div class="row-between mb-2">' +
                '<div><strong>#' + o.id + '</strong> • <span class="text-muted">' + UI.escapeHtml(o.customerName) + '</span></div>' +
                UI.renderOrderStatusBadge(o.status) +
                '</div>' +
                '<div class="text-muted" style="font-size:0.85rem;">รับวันที่ ' + UI.formatThaiDate(o.pickupDate) + ' • เวลา <strong>' + UI.escapeHtml(o.slotLabel) + '</strong></div>' +
                '<div class="row-between mt-3">' +
                '<span>' + qtySum + ' รายการ • <strong class="price-tag" style="font-size:1rem;">' + o.total + ' บาท</strong></span>' +
                '<button type="button" class="btn btn-primary btn-sm" data-nav="#/merchant/order/' + o.id + '">ดูรายละเอียด</button>' +
                '</div>' +
                '</article>';
            }).join('') + '</div>');
    } else if (merchantState.activeTab === 'menus') {
      tabContent =
        '<div class="row-between mb-3">' +
        '<h3 style="margin:0;">รายการเมนูอาหาร (' + db.menus.length + ')</h3>' +
        '<button type="button" class="btn btn-primary btn-sm" data-action="open-menu-modal">+ เพิ่มเมนูใหม่</button>' +
        '</div>' +
        '<div class="stack-list">' + db.menus.map(function (m) {
          return '<article class="card">' +
            '<div class="row-between">' +
            '<div style="display:flex; gap:0.75rem; align-items:center;">' +
            '<img src="' + m.image + '" alt="' + UI.escapeHtml(m.name) + '" style="width:64px; height:64px; border-radius:0.5rem; object-fit:cover;" />' +
            '<div>' +
            '<div class="font-bold">' + UI.escapeHtml(m.name) + '</div>' +
            '<div class="text-muted" style="font-size:0.82rem;">' + UI.escapeHtml(m.category) + ' • ' + m.price + ' บาท</div>' +
            '<div class="mt-1">' + UI.renderMenuStatusBadge(m.available) + '</div>' +
            '</div>' +
            '</div>' +
            '<div style="display:flex; gap:0.4rem; flex-wrap:wrap;">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="toggle-menu-avail" data-id="' + m.id + '">' + (m.available ? 'ตั้งเป็นหมด' : 'เปิดขาย') + '</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="open-menu-modal" data-id="' + m.id + '">แก้ไข</button>' +
            '<button type="button" class="btn btn-danger btn-sm" data-action="delete-menu" data-id="' + m.id + '">ลบ</button>' +
            '</div>' +
            '</div>' +
            '</article>';
        }).join('') + '</div>';
    } else {
      var today = window.App.Data.getTodayISO();
      var slotsInfo = Store.getSlotsForDate(today);
      tabContent =
        '<h3 class="mb-3">ตั้งค่าช่วงเวลาและโควตาการรับออเดอร์</h3>' +
        '<div class="stack-list">' + slotsInfo.map(function (s) {
          return '<form class="card merchant-slot-form" data-slot-id="' + s.id + '">' +
            '<div class="row-between">' +
            '<div>' +
            '<strong>ช่วงเวลา ' + UI.escapeHtml(s.label) + '</strong>' +
            '<div class="text-muted" style="font-size:0.82rem;">จองแล้ววันนี้: ' + s.used + ' ออเดอร์</div>' +
            '</div>' +
            '<div style="display:flex; gap:0.75rem; align-items:center; flex-wrap:wrap;">' +
            '<label style="font-size:0.82rem;">จำกัดออเดอร์: <input type="number" name="maxOrders" min="1" max="100" value="' + s.maxOrders + '" class="form-control" style="width:84px; display:inline-block; min-height:36px;" /></label>' +
            '<label style="font-size:0.85rem; display:inline-flex; align-items:center; gap:0.35rem;"><input type="checkbox" name="isOpen" ' + (s.isOpen ? 'checked' : '') + ' /> เปิดรับ</label>' +
            '<button type="submit" class="btn btn-primary btn-sm">บันทึก</button>' +
            '</div>' +
            '</div>' +
            '</form>';
        }).join('') + '</div>';
    }

    container.innerHTML =
      '<div class="page-enter">' +
      '<div class="card mb-4">' +
      '<div class="row-between">' +
      '<div>' +
      '<h2 style="font-size:1.25rem; margin-bottom:0.2rem;">' + UI.escapeHtml(db.storeSettings.storeName) + '</h2>' +
      '<div class="text-muted" style="font-size:0.85rem;">สถานะร้าน: ' + (isOpen ? '<strong class="text-success">เปิดรับคำสั่งซื้อล่วงหน้า</strong>' : '<strong class="text-danger">หยุดรับคำสั่งซื้อชั่วคราว</strong>') + '</div>' +
      '</div>' +
      '<button type="button" class="btn ' + (isOpen ? 'btn-danger' : 'btn-success') + ' btn-sm" data-action="toggle-store">' + (isOpen ? 'หยุดรับออเดอร์ชั่วคราว' : 'เปิดรับออเดอร์') + '</button>' +
      '</div>' +
      '</div>' +
      '<div class="kpi-grid mb-4">' +
      '<div class="card kpi-card"><div class="text-muted" style="font-size:0.8rem;">ออเดอร์ใหม่รอร้านยืนยัน</div><div class="kpi-value" style="color:var(--color-warning);">' + pendingCount + '</div></div>' +
      '<div class="card kpi-card"><div class="text-muted" style="font-size:0.8rem;">กำลังเตรียม</div><div class="kpi-value" style="color:var(--color-info);">' + preparingCount + '</div></div>' +
      '<div class="card kpi-card"><div class="text-muted" style="font-size:0.8rem;">พร้อมรับ</div><div class="kpi-value" style="color:var(--color-success);">' + readyCount + '</div></div>' +
      '<div class="card kpi-card"><div class="text-muted" style="font-size:0.8rem;">ยอดขายสะสม</div><div class="kpi-value">' + totalSales + ' ฿</div></div>' +
      '</div>' +
      '<div class="chip-row mb-4">' +
      '<button type="button" class="chip ' + (merchantState.activeTab === 'orders' ? 'active' : '') + '" data-action="merchant-tab" data-tab="orders">รายการคำสั่งซื้อ</button>' +
      '<button type="button" class="chip ' + (merchantState.activeTab === 'menus' ? 'active' : '') + '" data-action="merchant-tab" data-tab="menus">จัดการเมนูอาหาร</button>' +
      '<button type="button" class="chip ' + (merchantState.activeTab === 'slots' ? 'active' : '') + '" data-action="merchant-tab" data-tab="slots">ตั้งค่าเวลารับออเดอร์</button>' +
      '</div>' +
      tabContent +
      '</div>';
  }

  /* Screen 10: Merchant Order Detail */
  function renderMerchantOrderDetailPage(container, orderId) {
    var Store = window.App.Store;
    var UI = window.App.UI;
    var db = Store.getDb();
    var order = db.orders.find(function (o) { return o.id === orderId; });

    if (!order) {
      container.innerHTML = '<div class="empty-state page-enter"><h2>ไม่พบคำสั่งซื้อ</h2><button type="button" class="btn btn-primary mt-3" data-nav="#/merchant">กลับหน้าจัดการร้านค้า</button></div>';
      return;
    }

    var itemsHtml = order.items.map(function (i) {
      return '<div class="summary-row"><span>' + UI.escapeHtml(i.name) + ' x ' + i.quantity + '</span><strong>' + (i.price * i.quantity) + ' บาท</strong></div>';
    }).join('');

    var statusOptions = [
      { value: 'pending', label: 'รอร้านยืนยัน' },
      { value: 'preparing', label: 'กำลังเตรียม' },
      { value: 'ready', label: 'พร้อมรับ' },
      { value: 'completed', label: 'รับอาหารแล้ว' },
      { value: 'cancelled', label: 'ยกเลิก' }
    ];

    container.innerHTML =
      '<div class="page-enter" style="max-width:680px; margin:0 auto;">' +
      '<div class="card mb-4">' +
      '<div class="row-between mb-2">' +
      '<h2 style="font-size:1.25rem; margin:0;">คำสั่งซื้อ #' + order.id + '</h2>' +
      UI.renderOrderStatusBadge(order.status) +
      '</div>' +
      '<div class="text-muted" style="font-size:0.875rem;">ผู้สั่ง: <strong>' + UI.escapeHtml(order.customerName) + '</strong></div>' +
      '<div class="text-muted mb-3" style="font-size:0.875rem;">วันที่รับ: ' + UI.formatThaiDate(order.pickupDate) + ' • เวลา <strong>' + UI.escapeHtml(order.slotLabel) + '</strong></div>' +
      '<h3 style="font-size:1rem; margin-bottom:0.5rem;">รายการอาหาร</h3>' +
      itemsHtml +
      (order.note ? '<div class="alert alert-info mt-3"><span>หมายเหตุลูกค้า: ' + UI.escapeHtml(order.note) + '</span></div>' : '') +
      '<div class="summary-row summary-total"><span>ยอดรวม</span><span class="price-tag">' + order.total + ' บาท</span></div>' +
      '<div class="text-muted mb-4" style="font-size:0.85rem;">วิธีชำระ: จ่ายที่ร้าน</div>' +
      '<form id="merchant-status-form" data-order-id="' + order.id + '">' +
      '<div class="form-group">' +
      '<label class="form-label" for="merchant-status-select">ปรับสถานะคำสั่งซื้อ</label>' +
      '<select id="merchant-status-select" name="status" class="form-control">' +
      statusOptions.map(function (opt) {
        return '<option value="' + opt.value + '" ' + (order.status === opt.value ? 'selected' : '') + '>' + opt.label + '</option>';
      }).join('') +
      '</select>' +
      '</div>' +
      '<button type="submit" class="btn btn-primary btn-block">บันทึกสถานะ</button>' +
      '</form>' +
      '</div>' +
      '</div>';
  }

  function openMenuFormModal(menuId, errors, draft) {
    var UI = window.App.UI;
    var db = window.App.Store.getDb();
    var existing = menuId ? db.menus.find(function (m) { return m.id === menuId; }) : null;
    var data = draft || existing || { name: '', category: 'อาหารจานเดียว', price: '', description: '', available: true };
    var errs = errors || {};
    var categories = db.categories.filter(function (c) { return c !== 'ทั้งหมด'; });

    var html =
      '<form id="menu-crud-form" data-edit-id="' + (menuId || '') + '" novalidate>' +
      '<div class="form-group">' +
      '<label class="form-label" for="menu-name">ชื่อเมนูอาหาร</label>' +
      '<input id="menu-name" name="name" type="text" class="form-control ' + (errs.name ? 'is-invalid' : '') + '" value="' + UI.escapeHtml(data.name) + '" placeholder="เช่น ข้าวหมูกระเทียม" />' +
      (errs.name ? '<div class="form-error">' + UI.escapeHtml(errs.name) + '</div>' : '') +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="menu-cat">หมวดหมู่</label>' +
      '<select id="menu-cat" name="category" class="form-control ' + (errs.category ? 'is-invalid' : '') + '">' +
      categories.map(function (c) {
        return '<option value="' + UI.escapeHtml(c) + '" ' + (data.category === c ? 'selected' : '') + '>' + UI.escapeHtml(c) + '</option>';
      }).join('') +
      '</select>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="menu-price">ราคา (บาท)</label>' +
      '<input id="menu-price" name="price" type="number" min="1" max="5000" class="form-control ' + (errs.price ? 'is-invalid' : '') + '" value="' + UI.escapeHtml(data.price) + '" placeholder="45" />' +
      (errs.price ? '<div class="form-error">' + UI.escapeHtml(errs.price) + '</div>' : '') +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="menu-desc">รายละเอียดอาหาร</label>' +
      '<textarea id="menu-desc" name="description" class="form-control ' + (errs.description ? 'is-invalid' : '') + '" placeholder="คำอธิบายสั้นๆ ของเมนู">' + UI.escapeHtml(data.description) + '</textarea>' +
      (errs.description ? '<div class="form-error">' + UI.escapeHtml(errs.description) + '</div>' : '') +
      '</div>' +
      '<div class="form-group">' +
      '<label style="display:inline-flex; align-items:center; gap:0.5rem; font-weight:600;"><input type="checkbox" name="available" ' + (data.available ? 'checked' : '') + ' /> มีสินค้าพร้อมจำหน่าย</label>' +
      '</div>' +
      '<div style="display:flex; gap:0.5rem; justify-content:flex-end;">' +
      '<button type="button" class="btn btn-secondary" data-action="close-modal">ยกเลิก</button>' +
      '<button type="submit" class="btn btn-primary">' + (menuId ? 'บันทึกการแก้ไข' : 'เพิ่มเมนู') + '</button>' +
      '</div>' +
      '</form>';

    UI.openModal(menuId ? 'แก้ไขเมนูอาหาร' : 'เพิ่มเมนูอาหารใหม่', html);
  }

  window.App.Pages.Merchant = {
    state: merchantState,
    renderMerchantPage: renderMerchantPage,
    renderMerchantOrderDetailPage: renderMerchantOrderDetailPage,
    openMenuFormModal: openMenuFormModal
  };
})();
