(function () {
  window.App = window.App || {};

  var STORAGE_KEY = 'preorder_food_db_v1';

  /**
   * Generate a crisp offline SVG data URL artwork for each menu item.
   */
  function makeFoodSvg(title, c1, c2, badgeText) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + c1 + '"/>' +
      '<stop offset="100%" stop-color="' + c2 + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="400" height="260" fill="url(#g)"/>' +
      '<circle cx="200" cy="118" r="74" fill="#ffffff" opacity="0.92"/>' +
      '<circle cx="200" cy="118" r="58" fill="' + c1 + '" opacity="0.16"/>' +
      '<text x="200" y="130" text-anchor="middle" font-family="sans-serif" font-size="34" font-weight="700" fill="' + c2 + '">' + badgeText + '</text>' +
      '<rect x="24" y="204" width="352" height="36" rx="18" fill="rgba(28,25,23,0.72)"/>' +
      '<text x="200" y="227" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="600" fill="#ffffff">' + title + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function getTodayISO() {
    var d = new Date();
    var yyyy = d.getFullYear();
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return yyyy + '-' + mm + '-' + dd;
  }

  function getTomorrowISO() {
    var d = new Date();
    d.setDate(d.getDate() + 1);
    var yyyy = d.getFullYear();
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return yyyy + '-' + mm + '-' + dd;
  }

  function createSeedData() {
    var today = getTodayISO();
    var tomorrow = getTomorrowISO();

    return {
      version: 1,
      storeSettings: {
        storeName: 'โรงอาหารกลาง - ร้านป้าแจ๋วตามสั่ง',
        isAcceptingOrders: true,
        openTimeText: '07:00 - 14:00 น.',
        cancelRuleText: 'ยกเลิกได้เฉพาะคำสั่งซื้อที่สถานะยังเป็น "รอร้านยืนยัน" ก่อนร้านเริ่มเตรียมอาหาร'
      },
      users: [
        {
          id: 'u-cust-1',
          name: 'กัญจนพร นักเรียน',
          email: 'student@school.ac.th',
          password: 'password123',
          role: 'customer',
          active: true
        },
        {
          id: 'u-merch-1',
          name: 'ร้านป้าแจ๋ว (ผู้ขาย)',
          email: 'shop@school.ac.th',
          password: 'password123',
          role: 'merchant',
          active: true
        },
        {
          id: 'u-admin-1',
          name: 'ผู้ดูแลระบบกลาง',
          email: 'admin@school.ac.th',
          password: 'password123',
          role: 'admin',
          active: true
        }
      ],
      categories: ['ทั้งหมด', 'อาหารจานเดียว', 'ก๋วยเตี๋ยว', 'เครื่องดื่ม', 'ของว่าง'],
      menus: [
        {
          id: 'm-1',
          name: 'ข้าวกะเพราไก่ไข่ดาว',
          category: 'อาหารจานเดียว',
          price: 45,
          description: 'ผัดกะเพราไก่สับใบกะเพราหอม เสิร์ฟพร้อมข้าวหอมมะลิและไข่ดาวกรอบ',
          available: true,
          image: makeFoodSvg('ข้าวกะเพราไก่ไข่ดาว', '#f97316', '#9a3412', 'กะเพรา')
        },
        {
          id: 'm-2',
          name: 'ข้าวผัดหมู',
          category: 'อาหารจานเดียว',
          price: 40,
          description: 'ข้าวผัดหมูนุ่มใส่ไข่และคะน้า รสกลมกล่อม พร้อมแตงกวาและมะนาว',
          available: false,
          image: makeFoodSvg('ข้าวผัดหมู', '#f59e0b', '#92400e', 'ข้าวผัด')
        },
        {
          id: 'm-3',
          name: 'ข้าวไข่เจียวหมูสับ',
          category: 'อาหารจานเดียว',
          price: 35,
          description: 'ไข่เจียวฟูกรอบนอกนุ่มในใส่หมูสับ ราดซอสพริกตามชอบ',
          available: true,
          image: makeFoodSvg('ข้าวไข่เจียวหมูสับ', '#eab308', '#854d0e', 'ไข่เจียว')
        },
        {
          id: 'm-4',
          name: 'ก๋วยเตี๋ยวต้มยำหมูเด้ง',
          category: 'ก๋วยเตี๋ยว',
          price: 45,
          description: 'น้ำซุปต้มยำมะนาวแท้ ถั่วลิสงคั่วใหม่ หมูเด้งและเกี๊ยวกรอบ',
          available: true,
          image: makeFoodSvg('ก๋วยเตี๋ยวต้มยำหมูเด้ง', '#ef4444', '#991b1b', 'ต้มยำ')
        },
        {
          id: 'm-5',
          name: 'สุกี้น้ำไก่',
          category: 'ก๋วยเตี๋ยว',
          price: 45,
          description: 'วุ้นเส้นเหนียวนุ่ม ผักกาดขาว ผักบุ้ง อกไก่หมัก และน้ำจิ้มสุกี้สูตรเด็ด',
          available: true,
          image: makeFoodSvg('สุกี้น้ำไก่', '#ec4899', '#9d174d', 'สุกี้')
        },
        {
          id: 'm-6',
          name: 'ชาไทยเย็น',
          category: 'เครื่องดื่ม',
          price: 25,
          description: 'ชาไทยเข้มข้นหอมมัน หวานกำลังดี ใส่น้ำแข็งเต็มแก้ว',
          available: true,
          image: makeFoodSvg('ชาไทยเย็น', '#fb923c', '#c2410c', 'ชาไทย')
        },
        {
          id: 'm-7',
          name: 'น้ำลำไยสด',
          category: 'เครื่องดื่ม',
          price: 20,
          description: 'น้ำลำไยต้มเองหวานธรรมชาติ พร้อมเนื้อลำไย',
          available: true,
          image: makeFoodSvg('น้ำลำไยสด', '#d97706', '#78350f', 'ลำไย')
        },
        {
          id: 'm-8',
          name: 'ขนมปังปิ้งสังขยาใบเตย',
          category: 'ของว่าง',
          price: 25,
          description: 'ขนมปังปิ้งเนยหอม ราดสังขยาใบเตยโฮมเมด 2 แผ่น',
          available: true,
          image: makeFoodSvg('ขนมปังปิ้งสังขยา', '#10b981', '#065f46', 'สังขยา')
        }
      ],
      slots: [
        { id: 's-1', label: '11:00 - 11:30', maxOrders: 8, isOpen: true },
        { id: 's-2', label: '11:30 - 12:00', maxOrders: 2, isOpen: true },
        { id: 's-3', label: '12:00 - 12:30', maxOrders: 10, isOpen: true },
        { id: 's-4', label: '12:30 - 13:00', maxOrders: 8, isOpen: true }
      ],
      orders: [
        {
          id: '00001',
          userId: 'u-cust-1',
          customerName: 'กัญจนพร นักเรียน',
          pickupDate: today,
          slotId: 's-2',
          slotLabel: '11:30 - 12:00',
          items: [
            { menuId: 'm-1', name: 'ข้าวกะเพราไก่ไข่ดาว', price: 45, quantity: 1 },
            { menuId: 'm-6', name: 'ชาไทยเย็น', price: 25, quantity: 1 }
          ],
          total: 70,
          paymentMethod: 'pay_at_shop',
          note: 'ไม่ใส่พริก',
          status: 'preparing',
          createdAt: new Date(Date.now() - 3600 * 1000).toISOString()
        },
        {
          id: '00002',
          userId: 'u-cust-1',
          customerName: 'กัญจนพร นักเรียน',
          pickupDate: today,
          slotId: 's-2',
          slotLabel: '11:30 - 12:00',
          items: [
            { menuId: 'm-4', name: 'ก๋วยเตี๋ยวต้มยำหมูเด้ง', price: 45, quantity: 1 }
          ],
          total: 45,
          paymentMethod: 'pay_at_shop',
          note: '',
          status: 'pending',
          createdAt: new Date(Date.now() - 1800 * 1000).toISOString()
        },
        {
          id: '00003',
          userId: 'u-cust-1',
          customerName: 'กัญจนพร นักเรียน',
          pickupDate: tomorrow,
          slotId: 's-1',
          slotLabel: '11:00 - 11:30',
          items: [
            { menuId: 'm-3', name: 'ข้าวไข่เจียวหมูสับ', price: 35, quantity: 2 }
          ],
          total: 70,
          paymentMethod: 'pay_at_shop',
          note: 'ขอซอสพริกแยกซอง',
          status: 'completed',
          createdAt: new Date(Date.now() - 86400 * 1000).toISOString()
        }
      ],
      notifications: [
        {
          id: 'n-1',
          userId: 'u-cust-1',
          orderId: '00001',
          message: 'ร้านยืนยันคำสั่งซื้อ #00001 แล้ว และกำลังเตรียมอาหาร',
          read: false,
          createdAt: new Date(Date.now() - 2400 * 1000).toISOString()
        },
        {
          id: 'n-2',
          userId: 'u-cust-1',
          orderId: '00003',
          message: 'คำสั่งซื้อ #00003 รับอาหารเรียบร้อยแล้ว ขอบคุณที่ใช้บริการ',
          read: true,
          createdAt: new Date(Date.now() - 82000 * 1000).toISOString()
        }
      ],
      sessionUserId: null,
      cart: [],
      checkoutDraft: {
        pickupDate: today,
        slotId: '',
        paymentMethod: 'pay_at_shop',
        note: ''
      }
    };
  }

  function loadDatabase() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        var seed = createSeedData();
        saveDatabase(seed);
        return seed;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1) {
        var fresh = createSeedData();
        saveDatabase(fresh);
        return fresh;
      }
      return parsed;
    } catch (err) {
      return createSeedData();
    }
  }

  function saveDatabase(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (err) {
      // Ignore storage quota errors in restricted modes
    }
  }

  function resetDatabase() {
    var seed = createSeedData();
    saveDatabase(seed);
    return seed;
  }

  window.App.Data = {
    getTodayISO: getTodayISO,
    getTomorrowISO: getTomorrowISO,
    makeFoodSvg: makeFoodSvg,
    loadDatabase: loadDatabase,
    saveDatabase: saveDatabase,
    resetDatabase: resetDatabase
  };
})();
