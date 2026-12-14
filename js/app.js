(function () {
  window.App = window.App || {};

  function getDefaultHashForRole(role) {
    if (role === 'merchant') return '#/merchant';
    if (role === 'admin') return '#/admin';
    return '#/menu';
  }

  function parseRoute(hash) {
    var clean = (hash || '#/auth').split('?')[0];
    var queryPart = (hash || '').split('?')[1] || '';
    var params = new URLSearchParams(queryPart);

    if (clean === '#/auth' || clean === '') {
      return { name: 'auth', title: 'เข้าสู่ระบบ', hideBottomNav: true };
    }
    if (clean === '#/menu') {
      return { name: 'menu', title: 'ระบบสั่งอาหาร', role: 'customer' };
    }
    if (clean.indexOf('#/menu/') === 0) {
      return { name: 'menu-detail', id: clean.replace('#/menu/', ''), title: 'รายละเอียดเมนู', backRoute: '#/menu', hideBottomNav: true, role: 'customer' };
    }
    if (clean === '#/cart') {
      return { name: 'cart', title: 'ตะกร้าของฉัน', backRoute: '#/menu', hideBottomNav: true, role: 'customer' };
    }
    if (clean === '#/pickup') {
      return { name: 'pickup', title: 'กำหนดเวลารับ', backRoute: '#/cart', hideBottomNav: true, role: 'customer' };
    }
    if (clean === '#/checkout') {
      return { name: 'checkout', title: 'ตรวจสอบคำสั่งซื้อ', backRoute: '#/pickup', hideBottomNav: true, role: 'customer' };
    }
    if (clean.indexOf('#/order/') === 0) {
      return {
        name: 'order-detail',
        id: clean.replace('#/order/', ''),
        placed: params.get('placed') === '1',
        title: 'ติดตามสถานะคำสั่งซื้อ',
        backRoute: '#/orders',
        hideBottomNav: true,
        role: 'customer'
      };
    }
    if (clean === '#/orders') {
      return { name: 'orders', title: 'ประวัติคำสั่งซื้อ', role: 'customer' };
    }
    if (clean === '#/notifications') {
      return { name: 'notifications', title: 'การแจ้งเตือน', role: 'customer' };
    }
    if (clean === '#/merchant') {
      return { name: 'merchant', title: 'จัดการร้านค้า', role: 'merchant' };
    }
    if (clean.indexOf('#/merchant/order/') === 0) {
      return {
        name: 'merchant-order-detail',
        id: clean.replace('#/merchant/order/', ''),
        title: 'รายละเอียดออเดอร์',
        backRoute: '#/merchant',
        hideBottomNav: true,
        role: 'merchant'
      };
    }
    if (clean === '#/admin') {
      return { name: 'admin', title: 'ผู้ดูแลระบบ', role: 'admin' };
    }
    if (clean === '#/account') {
      return { name: 'account', title: 'บัญชีของฉัน' };
    }
    return { name: 'not-found', title: 'ไม่พบหน้า' };
  }

  function renderApp() {
    var Store = window.App.Store;
    var UI = window.App.UI;
    var Pages = window.App.Pages;
    var user = Store.getCurrentUser();
    var route = parseRoute(window.location.hash);
    var main = document.getElementById('app-main');

    if (!user && route.name !== 'auth') {
      window.location.hash = '#/auth';
      return;
    }

    if (user && route.name === 'auth') {
      window.location.hash = getDefaultHashForRole(user.role);
      return;
    }

    // Role-based access control (NFR-03)
    if (user && route.role && route.role !== user.role) {
      UI.showToast('ไม่มีสิทธิ์เข้าถึงหน้านี้ ระบบนำทางไปยังหน้าหลักของคุณ', 'warning');
      window.location.hash = getDefaultHashForRole(user.role);
      return;
    }

    UI.renderHeader(user, route);
    UI.renderBottomNav(user, route);

    main.classList.toggle('is-auth-page', route.name === 'auth');

    switch (route.name) {
      case 'auth':
        Pages.Auth.render(main);
        break;
      case 'menu':
        Pages.Customer.renderMenuPage(main, user);
        break;
      case 'menu-detail':
        Pages.Customer.renderMenuDetailPage(main, route.id);
        break;
      case 'cart':
        Pages.Customer.renderCartPage(main);
        break;
      case 'pickup':
        Pages.Customer.renderPickupPage(main);
        break;
      case 'checkout':
        Pages.Customer.renderCheckoutPage(main);
        break;
      case 'order-detail':
        Pages.Customer.renderOrderDetailPage(main, user, route.id, route.placed);
        break;
      case 'orders':
        Pages.Customer.renderOrdersPage(main, user);
        break;
      case 'notifications':
        Pages.Customer.renderNotificationsPage(main, user);
        break;
      case 'merchant':
        Pages.Merchant.renderMerchantPage(main);
        break;
      case 'merchant-order-detail':
        Pages.Merchant.renderMerchantOrderDetailPage(main, route.id);
        break;
      case 'admin':
        Pages.Admin.renderAdminPage(main, user);
        break;
      case 'account':
        Pages.Customer.renderAccountPage(main, user);
        break;
      default:
        window.location.hash = user ? getDefaultHashForRole(user.role) : '#/auth';
    }
  }

  function bindGlobalEvents() {
    var Store = window.App.Store;
    var UI = window.App.UI;
    var Pages = window.App.Pages;

    window.addEventListener('hashchange', renderApp);

    // Click delegation for navigation & actions
    document.addEventListener('click', function (e) {
      var navTarget = e.target.closest('[data-nav]');
      if (navTarget) {
        window.location.hash = navTarget.getAttribute('data-nav');
        return;
      }

      var actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;

      var action = actionEl.getAttribute('data-action');

      if (action === 'close-modal') {
        UI.closeModal();
        return;
      }

      if (action === 'auth-mode') {
        Pages.Auth.setMode(actionEl.getAttribute('data-mode'));
        renderApp();
        return;
      }

      if (action === 'demo-login') {
        var email = actionEl.getAttribute('data-email');
        var res = Store.login(email, 'password123');
        if (res.ok) {
          UI.showToast('เข้าสู่ระบบสำเร็จ: ' + res.user.name, 'success');
          window.location.hash = getDefaultHashForRole(res.user.role);
        }
        return;
      }

      if (action === 'filter-category') {
        Pages.Customer.state.selectedCategory = actionEl.getAttribute('data-category');
        renderApp();
        return;
      }

      if (action === 'detail-qty') {
        var delta = parseInt(actionEl.getAttribute('data-delta'), 10);
        Pages.Customer.state.detailQty = Math.max(1, Math.min(20, Pages.Customer.state.detailQty + delta));
        renderApp();
        return;
      }

      if (action === 'add-to-cart') {
        var menuId = actionEl.getAttribute('data-id');
        var addRes = Store.addToCart(menuId, Pages.Customer.state.detailQty);
        UI.showToast(addRes.message, addRes.ok ? 'success' : 'danger');
        if (addRes.ok) {
          Pages.Customer.state.detailQty = 1;
          window.location.hash = '#/menu';
        }
        return;
      }

      if (action === 'cart-qty') {
        Store.updateCartQuantity(actionEl.getAttribute('data-id'), parseInt(actionEl.getAttribute('data-delta'), 10));
        renderApp();
        return;
      }

      if (action === 'cart-remove') {
        Store.removeFromCart(actionEl.getAttribute('data-id'));
        UI.showToast('ลบรายการออกจากตะกร้าแล้ว');
        renderApp();
        return;
      }

      if (action === 'select-slot') {
        var db = Store.getDb();
        Store.setCheckoutPickup(db.checkoutDraft.pickupDate, actionEl.getAttribute('data-slot-id'));
        Pages.Customer.state.pickupError = '';
        renderApp();
        return;
      }

      if (action === 'confirm-pickup') {
        var draft = Store.getDb().checkoutDraft;
        var today = window.App.Data.getTodayISO();
        var check = window.App.Validators.validatePickupSelection(draft.pickupDate, draft.slotId, today);
        if (!check.isValid) {
          Pages.Customer.state.pickupError = check.errors.pickupDate || check.errors.slotId;
          renderApp();
          return;
        }
        Pages.Customer.state.pickupError = '';
        window.location.hash = '#/checkout';
        return;
      }

      if (action === 'place-order') {
        var orderRes = Store.placeOrder();
        if (!orderRes.ok) {
          UI.showToast(orderRes.message, 'danger');
          return;
        }
        UI.showToast('สั่งอาหารสำเร็จ!', 'success');
        window.location.hash = '#/order/' + orderRes.order.id + '?placed=1';
        return;
      }

      if (action === 'cancel-order') {
        var cancelId = actionEl.getAttribute('data-id');
        var cancelRes = Store.cancelCustomerOrder(cancelId);
        UI.showToast(cancelRes.ok ? 'ยกเลิกคำสั่งซื้อแล้ว' : cancelRes.message, cancelRes.ok ? 'warning' : 'danger');
        renderApp();
        return;
      }

      if (action === 'orders-tab') {
        Pages.Customer.state.ordersTab = actionEl.getAttribute('data-tab');
        renderApp();
        return;
      }

      if (action === 'mark-all-read') {
        var curUser = Store.getCurrentUser();
        if (curUser) Store.markNotificationsRead(curUser.id);
        renderApp();
        return;
      }

      if (action === 'logout') {
        Store.logout();
        UI.showToast('ออกจากระบบเรียบร้อยแล้ว');
        window.location.hash = '#/auth';
        return;
      }

      if (action === 'reset-demo') {
        Store.resetAll();
        UI.showToast('รีเซ็ตข้อมูลจำลองเริ่มต้นแล้ว', 'success');
        window.location.hash = '#/auth';
        return;
      }

      // Merchant actions
      if (action === 'merchant-tab') {
        Pages.Merchant.state.activeTab = actionEl.getAttribute('data-tab');
        renderApp();
        return;
      }

      if (action === 'merchant-order-filter') {
        Pages.Merchant.state.orderFilter = actionEl.getAttribute('data-filter');
        renderApp();
        return;
      }

      if (action === 'toggle-store') {
        var openNow = Store.toggleStoreAccepting();
        UI.showToast(openNow ? 'เปิดรับคำสั่งซื้อแล้ว' : 'หยุดรับคำสั่งซื้อชั่วคราวแล้ว', openNow ? 'success' : 'warning');
        renderApp();
        return;
      }

      if (action === 'toggle-menu-avail') {
        var updatedMenu = Store.toggleMenuAvailability(actionEl.getAttribute('data-id'));
        if (updatedMenu) {
          UI.showToast(updatedMenu.name + ': ' + (updatedMenu.available ? 'มีสินค้า' : 'หมด'), 'success');
        }
        renderApp();
        return;
      }

      if (action === 'open-menu-modal') {
        Pages.Merchant.openMenuFormModal(actionEl.getAttribute('data-id') || null);
        return;
      }

      if (action === 'delete-menu') {
        var delId = actionEl.getAttribute('data-id');
        Store.deleteMenu(delId);
        UI.showToast('ลบเมนูเรียบร้อยแล้ว', 'warning');
        renderApp();
        return;
      }

      // Admin actions
      if (action === 'toggle-user-active') {
        var toggleRes = Store.toggleUserActive(actionEl.getAttribute('data-id'));
        if (!toggleRes.ok) {
          UI.showToast(toggleRes.message, 'danger');
        } else {
          UI.showToast('อัปเดตสถานะบัญชีผู้ใช้แล้ว', 'success');
        }
        renderApp();
      }
    });

    // Input delegation (live search, pickup date, checkout note)
    document.addEventListener('input', function (e) {
      if (e.target.id === 'menu-search-input') {
        var pos = e.target.selectionStart;
        Pages.Customer.state.searchQuery = e.target.value;
        renderApp();
        var newInput = document.getElementById('menu-search-input');
        if (newInput) {
          newInput.focus();
          if (pos != null) newInput.setSelectionRange(pos, pos);
        }
      } else if (e.target.id === 'checkout-note') {
        Store.setCheckoutDraftField('note', e.target.value);
      }
    });

    document.addEventListener('change', function (e) {
      if (e.target.id === 'pickup-date-input') {
        Store.setCheckoutPickup(e.target.value, '');
        Pages.Customer.state.pickupError = '';
        renderApp();
      }
    });

    // Form submit delegation
    document.addEventListener('submit', function (e) {
      var form = e.target;
      if (form.id === 'login-form') {
        e.preventDefault();
        var loginRes = Pages.Auth.handleLoginSubmit(form);
        if (loginRes.ok) {
          UI.showToast('ยินดีต้อนรับ, ' + loginRes.user.name, 'success');
          window.location.hash = getDefaultHashForRole(loginRes.user.role);
        } else {
          renderApp();
        }
      } else if (form.id === 'register-form') {
        e.preventDefault();
        var regRes = Pages.Auth.handleRegisterSubmit(form);
        if (regRes.ok) {
          UI.showToast('สมัครสมาชิกสำเร็จ!', 'success');
          window.location.hash = getDefaultHashForRole(regRes.user.role);
        } else {
          renderApp();
        }
      } else if (form.id === 'merchant-status-form') {
        e.preventDefault();
        var ordId = form.getAttribute('data-order-id');
        var newStatus = form.status.value;
        var stRes = Store.updateOrderStatus(ordId, newStatus);
        if (stRes.ok) {
          UI.showToast('บันทึกสถานะคำสั่งซื้อ #' + ordId + ' แล้ว', 'success');
          renderApp();
        }
      } else if (form.id === 'menu-crud-form') {
        e.preventDefault();
        var editId = form.getAttribute('data-edit-id') || null;
        var fields = {
          name: form.name.value,
          category: form.category.value,
          price: form.price.value,
          description: form.description.value,
          available: form.available.checked
        };
        var check = window.App.Validators.validateMenuForm(fields);
        if (!check.isValid) {
          Pages.Merchant.openMenuFormModal(editId, check.errors, fields);
          return;
        }
        var saveRes = Store.saveMenu(fields, editId);
        UI.closeModal();
        UI.showToast(saveRes.message, saveRes.ok ? 'success' : 'danger');
        renderApp();
      } else if (form.classList.contains('merchant-slot-form')) {
        e.preventDefault();
        var slotId = form.getAttribute('data-slot-id');
        Store.updateSlotSetting(slotId, form.maxOrders.value, form.isOpen.checked);
        UI.showToast('บันทึกการตั้งค่าเวลารับแล้ว', 'success');
        renderApp();
      }
    });

    // Close modal when clicking backdrop
    document.getElementById('modal-root').addEventListener('click', function (e) {
      if (e.target.id === 'modal-root') {
        UI.closeModal();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindGlobalEvents();
    if (!window.location.hash) {
      window.location.hash = '#/auth';
    }
    renderApp();
  });
})();
