(function () {
  window.App = window.App || {};
  window.App.Pages = window.App.Pages || {};

  function renderAdminPage(container, currentUser) {
    var Store = window.App.Store;
    var UI = window.App.UI;
    var db = Store.getDb();

    var roleNames = { customer: 'ลูกค้า', merchant: 'ร้านค้า', admin: 'ผู้ดูแลระบบ' };

    var userCards = db.users.map(function (u) {
      var isSelf = u.id === currentUser.id;
      return '<article class="card">' +
        '<div class="row-between">' +
        '<div>' +
        '<div class="font-bold">' + UI.escapeHtml(u.name) + (isSelf ? ' <span class="text-muted">(คุณ)</span>' : '') + '</div>' +
        '<div class="text-muted" style="font-size:0.82rem;">' + UI.escapeHtml(u.email) + ' • บทบาท: ' + (roleNames[u.role] || u.role) + '</div>' +
        '</div>' +
        '<div style="display:flex; align-items:center; gap:0.5rem;">' +
        (u.active
          ? '<span class="status-badge status-available">' + UI.ICONS.check + ' ปกติ</span>'
          : '<span class="status-badge status-soldout">' + UI.ICONS.ban + ' ระงับ</span>') +
        (!isSelf
          ? '<button type="button" class="btn btn-secondary btn-sm" data-action="toggle-user-active" data-id="' + u.id + '">' + (u.active ? 'ระงับบัญชี' : 'เปิดใช้งาน') + '</button>'
          : '') +
        '</div>' +
        '</div>' +
        '</article>';
    }).join('');

    container.innerHTML =
      '<div class="page-enter">' +
      '<h2 style="font-size:1.3rem; margin-bottom:1rem;">ส่วนผู้ดูแลระบบ</h2>' +
      '<div class="kpi-grid mb-4">' +
      '<div class="card kpi-card"><div class="text-muted" style="font-size:0.8rem;">ผู้ใช้งานทั้งหมด</div><div class="kpi-value">' + db.users.length + '</div></div>' +
      '<div class="card kpi-card"><div class="text-muted" style="font-size:0.8rem;">เมนูทั้งหมด</div><div class="kpi-value">' + db.menus.length + '</div></div>' +
      '<div class="card kpi-card"><div class="text-muted" style="font-size:0.8rem;">คำสั่งซื้อทั้งหมด</div><div class="kpi-value">' + db.orders.length + '</div></div>' +
      '<div class="card kpi-card"><div class="text-muted" style="font-size:0.8rem;">สถานะร้าน</div><div class="kpi-value" style="font-size:1.1rem;">' + (db.storeSettings.isAcceptingOrders ? 'เปิดรับ' : 'หยุดรับ') + '</div></div>' +
      '</div>' +
      '<h3 style="font-size:1.05rem; margin-bottom:0.75rem;">จัดการบัญชีผู้ใช้งาน</h3>' +
      '<div class="stack-list">' + userCards + '</div>' +
      '</div>';
  }

  window.App.Pages.Admin = {
    renderAdminPage: renderAdminPage
  };
})();
