(function () {
  window.App = window.App || {};

  var db = window.App.Data.loadDatabase();

  function persist() {
    window.App.Data.saveDatabase(db);
  }

  function getDb() {
    return db;
  }

  function resetAll() {
    db = window.App.Data.resetDatabase();
    return db;
  }

  function getCurrentUser() {
    if (!db.sessionUserId) return null;
    var user = db.users.find(function (u) { return u.id === db.sessionUserId; });
    if (!user || !user.active) {
      db.sessionUserId = null;
      persist();
      return null;
    }
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      active: user.active
    };
  }

  function login(identity, password) {
    var key = (identity || '').trim().toLowerCase();
    var found = db.users.find(function (u) {
      return (u.email.toLowerCase() === key || u.name.toLowerCase() === key) && u.password === password;
    });
    if (!found) {
      return { ok: false, message: 'อีเมล/ชื่อผู้ใช้ หรือรหัสผ่านไม่ถูกต้อง' };
    }
    if (!found.active) {
      return { ok: false, message: 'บัญชีนี้ถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ' };
    }
    db.sessionUserId = found.id;
    persist();
    return { ok: true, user: getCurrentUser() };
  }

  function register(fields) {
    var newUser = {
      id: 'u-' + Date.now(),
      name: fields.name.trim(),
      email: fields.email.trim().toLowerCase(),
      password: fields.password,
      role: fields.role === 'merchant' ? 'merchant' : 'customer',
      active: true
    };
    db.users.push(newUser);
    db.sessionUserId = newUser.id;
    persist();
    return { ok: true, user: getCurrentUser() };
  }

  function logout() {
    db.sessionUserId = null;
    persist();
  }

  function getCartCount() {
    return db.cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);
  }

  function getCartDetails() {
    var items = [];
    var total = 0;
    var hasUnavailable = false;

    db.cart.forEach(function (entry) {
      var menu = db.menus.find(function (m) { return m.id === entry.menuId; });
      if (!menu) return;
      var lineTotal = menu.price * entry.quantity;
      if (!menu.available) hasUnavailable = true;
      total += lineTotal;
      items.push({
        menuId: menu.id,
        name: menu.name,
        price: menu.price,
        image: menu.image,
        available: menu.available,
        quantity: entry.quantity,
        lineTotal: lineTotal
      });
    });

    return { items: items, total: total, hasUnavailable: hasUnavailable };
  }

  function addToCart(menuId, quantity) {
    if (!db.storeSettings.isAcceptingOrders) {
      return { ok: false, message: 'ร้านค้าหยุดรับคำสั่งซื้อชั่วคราว' };
    }
    var menu = db.menus.find(function (m) { return m.id === menuId; });
    if (!menu) {
      return { ok: false, message: 'ไม่พบเมนูอาหารที่เลือก' };
    }
    if (!menu.available) {
      return { ok: false, message: 'เมนูนี้หมดแล้ว กรุณาเลือกเมนูอื่น' };
    }
    var qty = Math.max(1, Math.min(20, parseInt(quantity, 10) || 1));
    var existing = db.cart.find(function (item) { return item.menuId === menuId; });
    if (existing) {
      existing.quantity = Math.min(20, existing.quantity + qty);
    } else {
      db.cart.push({ menuId: menuId, quantity: qty });
    }
    persist();
    return { ok: true, message: 'เพิ่มอาหารลงตะกร้าแล้ว' };
  }

  function updateCartQuantity(menuId, delta) {
    var item = db.cart.find(function (entry) { return entry.menuId === menuId; });
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
      db.cart = db.cart.filter(function (entry) { return entry.menuId !== menuId; });
    } else if (item.quantity > 20) {
      item.quantity = 20;
    }
    persist();
  }

  function removeFromCart(menuId) {
    db.cart = db.cart.filter(function (entry) { return entry.menuId !== menuId; });
    persist();
  }

  function getSlotUsage(pickupDate, slotId) {
    return db.orders.filter(function (o) {
      return o.pickupDate === pickupDate && o.slotId === slotId && o.status !== 'cancelled';
    }).length;
  }

  function getSlotsForDate(pickupDate) {
    return db.slots.map(function (slot) {
      var used = getSlotUsage(pickupDate, slot.id);
      var remaining = Math.max(0, slot.maxOrders - used);
      return {
        id: slot.id,
        label: slot.label,
        maxOrders: slot.maxOrders,
        isOpen: slot.isOpen,
        used: used,
        remaining: remaining,
        isFull: remaining === 0
      };
    });
  }

  function setCheckoutPickup(pickupDate, slotId) {
    db.checkoutDraft.pickupDate = pickupDate;
    db.checkoutDraft.slotId = slotId;
    persist();
  }

  function setCheckoutDraftField(key, value) {
    db.checkoutDraft[key] = value;
    persist();
  }

  function placeOrder() {
    var user = getCurrentUser();
    if (!user) return { ok: false, message: 'กรุณาเข้าสู่ระบบก่อนสั่งอาหาร' };

    if (!db.storeSettings.isAcceptingOrders) {
      return { ok: false, message: 'ร้านค้าหยุดรับคำสั่งซื้อชั่วคราว' };
    }

    var cart = getCartDetails();
    if (cart.items.length === 0) {
      return { ok: false, message: 'ไม่มีรายการอาหารในตะกร้า' };
    }
    if (cart.hasUnavailable) {
      return { ok: false, message: 'มีเมนูที่หมดแล้วในตะกร้า กรุณานำออกก่อนยืนยัน' };
    }

    var draft = db.checkoutDraft;
    var slots = getSlotsForDate(draft.pickupDate);
    var selectedSlot = slots.find(function (s) { return s.id === draft.slotId; });
    if (!selectedSlot || !selectedSlot.isOpen) {
      return { ok: false, message: 'ช่วงเวลารับอาหารที่เลือกปิดรับแล้ว กรุณาเลือกเวลาใหม่' };
    }
    if (selectedSlot.remaining <= 0) {
      return { ok: false, message: 'ช่วงเวลานี้เต็มแล้ว กรุณาเลือกเวลาใหม่' };
    }

    var nextNum = db.orders.length + 1;
    var orderId = String(nextNum).padStart(5, '0');
    var newOrder = {
      id: orderId,
      userId: user.id,
      customerName: user.name,
      pickupDate: draft.pickupDate,
      slotId: selectedSlot.id,
      slotLabel: selectedSlot.label,
      items: cart.items.map(function (i) {
        return { menuId: i.menuId, name: i.name, price: i.price, quantity: i.quantity };
      }),
      total: cart.total,
      paymentMethod: 'pay_at_shop',
      note: (draft.note || '').trim(),
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    db.orders.unshift(newOrder);
    db.cart = [];
    db.checkoutDraft.slotId = '';
    db.checkoutDraft.note = '';

    db.notifications.unshift({
      id: 'n-' + Date.now(),
      userId: user.id,
      orderId: orderId,
      message: 'ส่งคำสั่งซื้อ #' + orderId + ' เรียบร้อยแล้ว (รอร้านยืนยัน)',
      read: false,
      createdAt: new Date().toISOString()
    });

    persist();
    return { ok: true, order: newOrder };
  }

  function cancelCustomerOrder(orderId) {
    var user = getCurrentUser();
    var order = db.orders.find(function (o) { return o.id === orderId && o.userId === (user && user.id); });
    if (!order) return { ok: false, message: 'ไม่พบคำสั่งซื้อ' };
    if (order.status !== 'pending') {
      return { ok: false, message: 'ไม่สามารถยกเลิกได้ เนื่องจากร้านเริ่มดำเนินการแล้ว' };
    }
    order.status = 'cancelled';
    db.notifications.unshift({
      id: 'n-' + Date.now(),
      userId: order.userId,
      orderId: order.id,
      message: 'ยกเลิกคำสั่งซื้อ #' + order.id + ' เรียบร้อยแล้ว',
      read: false,
      createdAt: new Date().toISOString()
    });
    persist();
    return { ok: true };
  }

  function updateOrderStatus(orderId, newStatus) {
    var order = db.orders.find(function (o) { return o.id === orderId; });
    if (!order) return { ok: false, message: 'ไม่พบคำสั่งซื้อ' };

    var statusMessages = {
      pending: 'คำสั่งซื้อ #' + orderId + ' อยู่ในสถานะรอร้านยืนยัน',
      preparing: 'ร้านยืนยันคำสั่งซื้อ #' + orderId + ' และกำลังเตรียมอาหารแล้ว',
      ready: 'อาหารของคำสั่งซื้อ #' + orderId + ' พร้อมรับแล้ว! กรุณามารับตามเวลาที่นัดหมาย',
      completed: 'คำสั่งซื้อ #' + orderId + ' รับอาหารเรียบร้อยแล้ว',
      cancelled: 'คำสั่งซื้อ #' + orderId + ' ถูกยกเลิกโดยร้านค้า'
    };

    order.status = newStatus;
    db.notifications.unshift({
      id: 'n-' + Date.now(),
      userId: order.userId,
      orderId: order.id,
      message: statusMessages[newStatus] || 'อัปเดตสถานะคำสั่งซื้อ #' + orderId,
      read: false,
      createdAt: new Date().toISOString()
    });
    persist();
    return { ok: true, order: order };
  }

  function toggleMenuAvailability(menuId) {
    var menu = db.menus.find(function (m) { return m.id === menuId; });
    if (!menu) return;
    menu.available = !menu.available;
    persist();
    return menu;
  }

  function saveMenu(fields, editMenuId) {
    var palette = {
      'อาหารจานเดียว': ['#f97316', '#9a3412'],
      'ก๋วยเตี๋ยว': ['#ef4444', '#991b1b'],
      'เครื่องดื่ม': ['#0ea5e9', '#0369a1'],
      'ของว่าง': ['#10b981', '#065f46']
    };
    var colors = palette[fields.category] || ['#f97316', '#9a3412'];
    var badge = fields.name.trim().slice(0, 6);

    if (editMenuId) {
      var target = db.menus.find(function (m) { return m.id === editMenuId; });
      if (!target) return { ok: false, message: 'ไม่พบเมนูที่ต้องการแก้ไข' };
      target.name = fields.name.trim();
      target.category = fields.category;
      target.price = Number(fields.price);
      target.description = fields.description.trim();
      target.available = Boolean(fields.available);
      target.image = window.App.Data.makeFoodSvg(target.name, colors[0], colors[1], badge);
      persist();
      return { ok: true, message: 'บันทึกการแก้ไขเมนูเรียบร้อยแล้ว' };
    }

    var newMenu = {
      id: 'm-' + Date.now(),
      name: fields.name.trim(),
      category: fields.category,
      price: Number(fields.price),
      description: fields.description.trim(),
      available: Boolean(fields.available),
      image: window.App.Data.makeFoodSvg(fields.name.trim(), colors[0], colors[1], badge)
    };
    db.menus.unshift(newMenu);
    persist();
    return { ok: true, message: 'เพิ่มเมนูใหม่เรียบร้อยแล้ว' };
  }

  function deleteMenu(menuId) {
    db.menus = db.menus.filter(function (m) { return m.id !== menuId; });
    db.cart = db.cart.filter(function (c) { return c.menuId !== menuId; });
    persist();
  }

  function toggleStoreAccepting() {
    db.storeSettings.isAcceptingOrders = !db.storeSettings.isAcceptingOrders;
    persist();
    return db.storeSettings.isAcceptingOrders;
  }

  function updateSlotSetting(slotId, maxOrders, isOpen) {
    var slot = db.slots.find(function (s) { return s.id === slotId; });
    if (!slot) return;
    slot.maxOrders = Math.max(1, Math.min(100, parseInt(maxOrders, 10) || 1));
    slot.isOpen = Boolean(isOpen);
    persist();
  }

  function getUnreadNotificationCount(userId) {
    return db.notifications.filter(function (n) { return n.userId === userId && !n.read; }).length;
  }

  function markNotificationsRead(userId) {
    db.notifications.forEach(function (n) {
      if (n.userId === userId) n.read = true;
    });
    persist();
  }

  function toggleUserActive(userId) {
    var current = getCurrentUser();
    if (current && current.id === userId) {
      return { ok: false, message: 'ไม่สามารถระงับบัญชีที่กำลังใช้งานอยู่ได้' };
    }
    var user = db.users.find(function (u) { return u.id === userId; });
    if (!user) return { ok: false, message: 'ไม่พบผู้ใช้' };
    user.active = !user.active;
    persist();
    return { ok: true };
  }

  window.App.Store = {
    getDb: getDb,
    resetAll: resetAll,
    getCurrentUser: getCurrentUser,
    login: login,
    register: register,
    logout: logout,
    getCartCount: getCartCount,
    getCartDetails: getCartDetails,
    addToCart: addToCart,
    updateCartQuantity: updateCartQuantity,
    removeFromCart: removeFromCart,
    getSlotsForDate: getSlotsForDate,
    setCheckoutPickup: setCheckoutPickup,
    setCheckoutDraftField: setCheckoutDraftField,
    placeOrder: placeOrder,
    cancelCustomerOrder: cancelCustomerOrder,
    updateOrderStatus: updateOrderStatus,
    toggleMenuAvailability: toggleMenuAvailability,
    saveMenu: saveMenu,
    deleteMenu: deleteMenu,
    toggleStoreAccepting: toggleStoreAccepting,
    updateSlotSetting: updateSlotSetting,
    getUnreadNotificationCount: getUnreadNotificationCount,
    markNotificationsRead: markNotificationsRead,
    toggleUserActive: toggleUserActive
  };
})();
