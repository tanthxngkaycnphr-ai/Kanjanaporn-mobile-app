(function () {
  window.App = window.App || {};

  function validateLogin(fields) {
    var errors = {};
    var identity = (fields.identity || '').trim();
    var password = fields.password || '';

    if (!identity) {
      errors.identity = 'กรุณากรอกอีเมลหรือชื่อผู้ใช้';
    } else if (identity.length < 3) {
      errors.identity = 'อีเมลหรือชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร';
    }

    if (!password) {
      errors.password = 'กรุณากรอกรหัสผ่าน';
    } else if (password.length < 6) {
      errors.password = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors: errors
    };
  }

  function validateRegister(fields, existingUsers) {
    var errors = {};
    var name = (fields.name || '').trim();
    var email = (fields.email || '').trim().toLowerCase();
    var password = fields.password || '';
    var confirmPassword = fields.confirmPassword || '';

    if (!name) {
      errors.name = 'กรุณากรอกชื่อ-นามสกุล';
    } else if (name.length < 2) {
      errors.name = 'ชื่อต้องมีอย่างน้อย 2 ตัวอักษร';
    }

    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      errors.email = 'กรุณากรอกอีเมล';
    } else if (!emailPattern.test(email)) {
      errors.email = 'รูปแบบอีเมลไม่ถูกต้อง (ตัวอย่าง: name@school.ac.th)';
    } else if (existingUsers.some(function (u) { return u.email.toLowerCase() === email; })) {
      errors.email = 'อีเมลนี้ถูกใช้งานแล้ว กรุณาใช้อีเมลอื่น';
    }

    if (!password) {
      errors.password = 'กรุณากำหนดรหัสผ่าน';
    } else if (password.length < 6) {
      errors.password = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'กรุณายืนยันรหัสผ่าน';
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'รหัสผ่านยืนยันไม่ตรงกัน';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors: errors
    };
  }

  function validateMenuForm(fields) {
    var errors = {};
    var name = (fields.name || '').trim();
    var category = (fields.category || '').trim();
    var price = Number(fields.price);
    var description = (fields.description || '').trim();

    if (!name) {
      errors.name = 'กรุณากรอกชื่อเมนูอาหาร';
    } else if (name.length < 2) {
      errors.name = 'ชื่อเมนูต้องมีอย่างน้อย 2 ตัวอักษร';
    }

    if (!category) {
      errors.category = 'กรุณาเลือกหมวดหมู่';
    }

    if (fields.price === '' || isNaN(price)) {
      errors.price = 'กรุณากรอกราคาเป็นตัวเลข';
    } else if (price <= 0 || price > 5000) {
      errors.price = 'ราคาต้องอยู่ระหว่าง 1 - 5,000 บาท';
    }

    if (!description) {
      errors.description = 'กรุณากรอกรายละเอียดอาหาร';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors: errors
    };
  }

  function validatePickupSelection(pickupDate, slotId, todayISO) {
    var errors = {};
    if (!pickupDate) {
      errors.pickupDate = 'กรุณาเลือกวันที่รับอาหาร';
    } else if (pickupDate < todayISO) {
      errors.pickupDate = 'ไม่สามารถเลือกวันที่ผ่านมาแล้วได้';
    }

    if (!slotId) {
      errors.slotId = 'กรุณาเลือกช่วงเวลารับอาหาร';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors: errors
    };
  }

  window.App.Validators = {
    validateLogin: validateLogin,
    validateRegister: validateRegister,
    validateMenuForm: validateMenuForm,
    validatePickupSelection: validatePickupSelection
  };
})();
