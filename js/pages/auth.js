(function () {
  window.App = window.App || {};
  window.App.Pages = window.App.Pages || {};

  var authState = {
    mode: 'login',
    errors: {},
    formError: '',
    draft: {
      identity: '',
      name: '',
      email: '',
      role: 'customer'
    }
  };

  function renderAuthPage(container) {
    var UI = window.App.UI;
    var isLogin = authState.mode === 'login';

    var formHtml = isLogin
      ? '<form id="login-form" novalidate>' +
        (authState.formError ? '<div class="alert alert-danger mb-4">' + UI.ICONS.alert + '<span>' + UI.escapeHtml(authState.formError) + '</span></div>' : '') +
        '<div class="form-group">' +
        '<label class="form-label" for="login-identity">อีเมล หรือ ชื่อผู้ใช้</label>' +
        '<input id="login-identity" name="identity" type="text" class="form-control ' + (authState.errors.identity ? 'is-invalid' : '') + '" value="' + UI.escapeHtml(authState.draft.identity) + '" placeholder="เช่น student@school.ac.th" autocomplete="username" />' +
        (authState.errors.identity ? '<div class="form-error">' + UI.escapeHtml(authState.errors.identity) + '</div>' : '') +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label" for="login-password">รหัสผ่าน</label>' +
        '<input id="login-password" name="password" type="password" class="form-control ' + (authState.errors.password ? 'is-invalid' : '') + '" placeholder="กรอกรหัสผ่านอย่างน้อย 6 ตัวอักษร" autocomplete="current-password" />' +
        (authState.errors.password ? '<div class="form-error">' + UI.escapeHtml(authState.errors.password) + '</div>' : '') +
        '</div>' +
        '<button type="submit" class="btn btn-primary btn-block">เข้าสู่ระบบ</button>' +
        '</form>'
      : '<form id="register-form" novalidate>' +
        '<div class="form-group">' +
        '<label class="form-label" for="reg-name">ชื่อ-นามสกุล</label>' +
        '<input id="reg-name" name="name" type="text" class="form-control ' + (authState.errors.name ? 'is-invalid' : '') + '" value="' + UI.escapeHtml(authState.draft.name) + '" placeholder="เช่น สมชาย ใจดี" />' +
        (authState.errors.name ? '<div class="form-error">' + UI.escapeHtml(authState.errors.name) + '</div>' : '') +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label" for="reg-email">อีเมล</label>' +
        '<input id="reg-email" name="email" type="email" class="form-control ' + (authState.errors.email ? 'is-invalid' : '') + '" value="' + UI.escapeHtml(authState.draft.email) + '" placeholder="name@school.ac.th" />' +
        (authState.errors.email ? '<div class="form-error">' + UI.escapeHtml(authState.errors.email) + '</div>' : '') +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label" for="reg-role">ประเภทผู้ใช้งาน</label>' +
        '<select id="reg-role" name="role" class="form-control">' +
        '<option value="customer" ' + (authState.draft.role === 'customer' ? 'selected' : '') + '>ลูกค้า / นักเรียน / บุคลากร</option>' +
        '<option value="merchant" ' + (authState.draft.role === 'merchant' ? 'selected' : '') + '>ร้านค้า / ผู้ขาย</option>' +
        '</select>' +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label" for="reg-password">รหัสผ่าน</label>' +
        '<input id="reg-password" name="password" type="password" class="form-control ' + (authState.errors.password ? 'is-invalid' : '') + '" placeholder="อย่างน้อย 6 ตัวอักษร" />' +
        (authState.errors.password ? '<div class="form-error">' + UI.escapeHtml(authState.errors.password) + '</div>' : '') +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label" for="reg-confirm">ยืนยันรหัสผ่าน</label>' +
        '<input id="reg-confirm" name="confirmPassword" type="password" class="form-control ' + (authState.errors.confirmPassword ? 'is-invalid' : '') + '" placeholder="กรอกรหัสผ่านอีกครั้ง" />' +
        (authState.errors.confirmPassword ? '<div class="form-error">' + UI.escapeHtml(authState.errors.confirmPassword) + '</div>' : '') +
        '</div>' +
        '<button type="submit" class="btn btn-primary btn-block">สมัครสมาชิก</button>' +
        '</form>';

    container.innerHTML =
      '<section class="card auth-card page-enter">' +
      '<div style="text-align:center; margin-bottom:1.25rem;">' +
      '<div class="brand-mark" style="margin:0 auto 0.75rem; width:48px; height:48px;">' + UI.ICONS.utensils + '</div>' +
      '<h1 style="font-size:1.35rem; margin-bottom:0.25rem;">ระบบสั่งอาหารล่วงหน้า</h1>' +
      '<p class="text-muted" style="font-size:0.875rem; margin-bottom:0;">เลือกเมนู กำหนดเวลารับ ลดเวลารอคิวช่วงพัก</p>' +
      '</div>' +
      '<div class="auth-tabs" role="tablist">' +
      '<button type="button" class="auth-tab ' + (isLogin ? 'active' : '') + '" data-action="auth-mode" data-mode="login">เข้าสู่ระบบ</button>' +
      '<button type="button" class="auth-tab ' + (!isLogin ? 'active' : '') + '" data-action="auth-mode" data-mode="register">สมัครสมาชิก</button>' +
      '</div>' +
      formHtml +
      '<div class="demo-box">' +
      '<div class="font-semibold">บัญชีจำลองสำหรับทดสอบระบบ (รหัสผ่าน: <code>password123</code>)</div>' +
      '<div class="demo-quick-grid">' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="demo-login" data-email="student@school.ac.th">ลูกค้า</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="demo-login" data-email="shop@school.ac.th">ร้านค้า</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="demo-login" data-email="admin@school.ac.th">ผู้ดูแล</button>' +
      '</div>' +
      '</div>' +
      '</section>';
  }

  function setMode(mode) {
    authState.mode = mode === 'register' ? 'register' : 'login';
    authState.errors = {};
    authState.formError = '';
  }

  function handleLoginSubmit(form) {
    var identity = form.identity.value;
    var password = form.password.value;
    authState.draft.identity = identity;

    var validation = window.App.Validators.validateLogin({ identity: identity, password: password });
    if (!validation.isValid) {
      authState.errors = validation.errors;
      authState.formError = '';
      return { ok: false };
    }

    var result = window.App.Store.login(identity, password);
    if (!result.ok) {
      authState.errors = {};
      authState.formError = result.message;
      return { ok: false };
    }

    authState.errors = {};
    authState.formError = '';
    return { ok: true, user: result.user };
  }

  function handleRegisterSubmit(form) {
    var fields = {
      name: form.name.value,
      email: form.email.value,
      role: form.role.value,
      password: form.password.value,
      confirmPassword: form.confirmPassword.value
    };
    authState.draft = {
      identity: authState.draft.identity,
      name: fields.name,
      email: fields.email,
      role: fields.role
    };

    var db = window.App.Store.getDb();
    var validation = window.App.Validators.validateRegister(fields, db.users);
    if (!validation.isValid) {
      authState.errors = validation.errors;
      return { ok: false };
    }

    var result = window.App.Store.register(fields);
    authState.errors = {};
    return { ok: true, user: result.user };
  }

  window.App.Pages.Auth = {
    render: renderAuthPage,
    setMode: setMode,
    handleLoginSubmit: handleLoginSubmit,
    handleRegisterSubmit: handleRegisterSubmit
  };
})();
