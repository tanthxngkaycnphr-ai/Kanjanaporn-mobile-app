(function () {
  window.App = window.App || {};

  var ICONS = {
    utensils: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
    cart: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
    bell: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    home: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    receipt: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    store: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1-5h16l1 5"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    flame: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
    ban: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>',
    alert: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>'
  };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatThaiDate(isoDate) {
    if (!isoDate) return '-';
    var parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    var months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    var yearBE = parseInt(parts[0], 10) + 543;
    var monthLabel = months[parseInt(parts[1], 10) - 1] || parts[1];
    var day = parseInt(parts[2], 10);
    return day + ' ' + monthLabel + ' ' + yearBE;
  }

  function formatTimeAgo(isoString) {
    if (!isoString) return '';
    var diffMin = Math.max(1, Math.floor((Date.now() - new Date(isoString).getTime()) / 60000));
    if (diffMin < 60) return diffMin + ' นาทีที่แล้ว';
    var diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return diffHr + ' ชั่วโมงที่แล้ว';
    return Math.floor(diffHr / 24) + ' วันที่แล้ว';
  }

  function renderMenuStatusBadge(available) {
    if (available) {
      return '<span class="status-badge status-available">' + ICONS.check + ' มีสินค้า</span>';
    }
    return '<span class="status-badge status-soldout">' + ICONS.ban + ' หมด</span>';
  }

  function getOrderStatusMeta(status) {
    var map = {
      pending: { label: 'รอร้านยืนยัน', cls: 'status-pending', icon: ICONS.clock },
      preparing: { label: 'กำลังเตรียม', cls: 'status-preparing', icon: ICONS.flame },
      ready: { label: 'พร้อมรับ', cls: 'status-ready', icon: ICONS.bell },
      completed: { label: 'รับอาหารแล้ว', cls: 'status-completed', icon: ICONS.check },
      cancelled: { label: 'ยกเลิก', cls: 'status-cancelled', icon: ICONS.ban }
    };
    return map[status] || map.pending;
  }

  function renderOrderStatusBadge(status) {
    var meta = getOrderStatusMeta(status);
    return '<span class="status-badge ' + meta.cls + '">' + meta.icon + ' ' + meta.label + '</span>';
  }

  function showToast(message, type) {
    var container = document.getElementById('toast-container');
    if (!container) return;
    var el = document.createElement('div');
    el.className = 'toast ' + (type ? 'toast-' + type : '');
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }

  function openModal(title, bodyHtml) {
    var root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML =
      '<div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="modal-title-text">' +
      '<div class="modal-header">' +
      '<h2 id="modal-title-text" class="modal-title">' + escapeHtml(title) + '</h2>' +
      '<button type="button" class="icon-btn" data-action="close-modal" aria-label="ปิดหน้าต่าง">✕</button>' +
      '</div>' +
      '<div class="modal-body">' + bodyHtml + '</div>' +
      '</div>';
    root.classList.add('is-open');
    root.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    var root = document.getElementById('modal-root');
    if (!root) return;
    root.classList.remove('is-open');
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '';
  }

  function renderHeader(user, route) {
    var header = document.getElementById('app-header');
    if (!header) return;

    if (!user) {
      header.innerHTML =
        '<div class="header-inner">' +
        '<div class="header-left">' +
        '<span class="brand-mark">' + ICONS.utensils + '</span>' +
        '<span class="header-title">ระบบสั่งอาหารล่วงหน้า</span>' +
        '</div>' +
        '</div>';
      return;
    }

    var cartCount = window.App.Store.getCartCount();
    var unreadCount = window.App.Store.getUnreadNotificationCount(user.id);
    var isSubPage = route.backRoute != null;

    var desktopLinks = '';
    if (user.role === 'customer') {
      desktopLinks =
        '<nav class="desktop-nav" aria-label="เมนูหลัก">' +
        '<button type="button" class="desktop-nav-btn ' + (route.name === 'menu' ? 'active' : '') + '" data-nav="#/menu">' + ICONS.home + ' หน้าแรก</button>' +
        '<button type="button" class="desktop-nav-btn ' + (route.name === 'orders' ? 'active' : '') + '" data-nav="#/orders">' + ICONS.receipt + ' คำสั่งซื้อ</button>' +
        '<button type="button" class="desktop-nav-btn ' + (route.name === 'notifications' ? 'active' : '') + '" data-nav="#/notifications">' + ICONS.bell + ' แจ้งเตือน' + (unreadCount ? ' (' + unreadCount + ')' : '') + '</button>' +
        '<button type="button" class="desktop-nav-btn ' + (route.name === 'account' ? 'active' : '') + '" data-nav="#/account">' + ICONS.user + ' บัญชี</button>' +
        '</nav>';
    } else if (user.role === 'merchant') {
      desktopLinks =
        '<nav class="desktop-nav" aria-label="เมนูร้านค้า">' +
        '<button type="button" class="desktop-nav-btn ' + (route.name === 'merchant' ? 'active' : '') + '" data-nav="#/merchant">' + ICONS.store + ' จัดการร้านค้า</button>' +
        '<button type="button" class="desktop-nav-btn ' + (route.name === 'account' ? 'active' : '') + '" data-nav="#/account">' + ICONS.user + ' บัญชีร้านค้า</button>' +
        '</nav>';
    } else if (user.role === 'admin') {
      desktopLinks =
        '<nav class="desktop-nav" aria-label="เมนูผู้ดูแลระบบ">' +
        '<button type="button" class="desktop-nav-btn ' + (route.name === 'admin' ? 'active' : '') + '" data-nav="#/admin">' + ICONS.shield + ' ผู้ดูแลระบบ</button>' +
        '<button type="button" class="desktop-nav-btn ' + (route.name === 'account' ? 'active' : '') + '" data-nav="#/account">' + ICONS.user + ' บัญชี</button>' +
        '</nav>';
    }

    var leftHtml = isSubPage
      ? '<button type="button" class="btn btn-ghost btn-sm" data-nav="' + route.backRoute + '">' + ICONS.back + ' กลับ</button>' +
        '<h1 class="header-title">' + escapeHtml(route.title) + '</h1>'
      : '<button type="button" class="brand-btn" data-nav="' + (user.role === 'merchant' ? '#/merchant' : user.role === 'admin' ? '#/admin' : '#/menu') + '">' +
        '<span class="brand-mark">' + ICONS.utensils + '</span>' +
        '<span class="header-title">' + escapeHtml(route.title) + '</span>' +
        '</button>';

    var rightActions = '';
    if (user.role === 'customer') {
      rightActions =
        '<button type="button" class="icon-btn" data-nav="#/notifications" aria-label="การแจ้งเตือน">' +
        ICONS.bell +
        (unreadCount > 0 ? '<span class="badge-count">' + unreadCount + '</span>' : '') +
        '</button>' +
        '<button type="button" class="icon-btn" data-nav="#/cart" aria-label="ตะกร้าอาหาร">' +
        ICONS.cart +
        (cartCount > 0 ? '<span class="badge-count">' + cartCount + '</span>' : '') +
        '</button>';
    }

    header.innerHTML =
      '<div class="header-inner">' +
      '<div class="header-left">' + leftHtml + '</div>' +
      (isSubPage ? '' : desktopLinks) +
      '<div class="header-right">' + rightActions + '</div>' +
      '</div>';
  }

  function renderBottomNav(user, route) {
    var nav = document.getElementById('app-bottom-nav');
    if (!nav) return;

    if (!user || route.hideBottomNav) {
      nav.classList.add('is-hidden');
      nav.innerHTML = '';
      return;
    }

    nav.classList.remove('is-hidden');

    if (user.role === 'customer') {
      var unread = window.App.Store.getUnreadNotificationCount(user.id);
      nav.innerHTML =
        '<button type="button" class="bottom-nav-item ' + (route.name === 'menu' ? 'active' : '') + '" data-nav="#/menu">' + ICONS.home + '<span>หน้าแรก</span></button>' +
        '<button type="button" class="bottom-nav-item ' + (route.name === 'orders' ? 'active' : '') + '" data-nav="#/orders">' + ICONS.receipt + '<span>คำสั่งซื้อ</span></button>' +
        '<button type="button" class="bottom-nav-item ' + (route.name === 'notifications' ? 'active' : '') + '" data-nav="#/notifications">' + ICONS.bell + (unread > 0 ? '<span class="nav-dot-badge">' + unread + '</span>' : '') + '<span>แจ้งเตือน</span></button>' +
        '<button type="button" class="bottom-nav-item ' + (route.name === 'account' ? 'active' : '') + '" data-nav="#/account">' + ICONS.user + '<span>บัญชี</span></button>';
    } else if (user.role === 'merchant') {
      nav.innerHTML =
        '<button type="button" class="bottom-nav-item ' + (route.name === 'merchant' ? 'active' : '') + '" data-nav="#/merchant">' + ICONS.store + '<span>จัดการร้านค้า</span></button>' +
        '<button type="button" class="bottom-nav-item ' + (route.name === 'account' ? 'active' : '') + '" data-nav="#/account">' + ICONS.user + '<span>บัญชีร้านค้า</span></button>';
    } else {
      nav.innerHTML =
        '<button type="button" class="bottom-nav-item ' + (route.name === 'admin' ? 'active' : '') + '" data-nav="#/admin">' + ICONS.shield + '<span>ผู้ดูแลระบบ</span></button>' +
        '<button type="button" class="bottom-nav-item ' + (route.name === 'account' ? 'active' : '') + '" data-nav="#/account">' + ICONS.user + '<span>บัญชี</span></button>';
    }
  }

  window.App.UI = {
    ICONS: ICONS,
    escapeHtml: escapeHtml,
    formatThaiDate: formatThaiDate,
    formatTimeAgo: formatTimeAgo,
    renderMenuStatusBadge: renderMenuStatusBadge,
    getOrderStatusMeta: getOrderStatusMeta,
    renderOrderStatusBadge: renderOrderStatusBadge,
    showToast: showToast,
    openModal: openModal,
    closeModal: closeModal,
    renderHeader: renderHeader,
    renderBottomNav: renderBottomNav
  };
})();
