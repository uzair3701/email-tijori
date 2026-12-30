(function () {
  'use strict';

  const STORAGE_KEY = 'tijori_encrypted_vault_v1';
  const BIO_KEY = 'tijori_biometric_v2';
  const THEME_KEY = 'tijori_theme';
  const ACCENT_KEY = 'tijori_accent';
  const LANG_KEY = 'tijori_lang';
  const NAME_KEY = 'tijori_custom_name';
  const IOS_HINT_KEY = 'tijori_ios_hint_dismissed';
  const PBKDF2_ITERATIONS = 200000;
  const AUTO_LOCK_MS = 5 * 60 * 1000;
  const TRASH_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
  const DEFAULT_APP_NAME_ROMAN = 'Email & Password Tijori';
  const DEFAULT_APP_NAME_URDU = 'ای میل اور پاسورڈ تجوری';

  const CATEGORIES = ['All', 'Favorites', '2FA', 'Email', 'Social', 'Work', 'Shopping', 'Finance', 'Other', 'Trash'];

  const ACCENT_META_LIGHT = {
    teal: '#0f766e',
    emerald: '#047857',
    blue: '#1d4ed8',
    amber: '#b45309',
    slate: '#334155'
  };

  const I18N = {
    roman: {
      subtitle: 'AES-256 Encrypted • Offline Vault',
      cryptoWarning: 'Is browser mein encryption (crypto.subtle) available nahi hai. Kripya HTTPS link ya Chrome/Safari mein kholein.',
      firstTimeTitle: 'Pehli dafa use kar rahe hain?',
      firstTimeDesc: 'Ek mazboot Master Password banayein. Saare emails, passwords aur 2FA codes isi se encrypt ho kar phone mein mehfooz rahenge.',
      newMasterLabel: 'Naya Master Password',
      newMasterPh: 'Kam az kam 6 characters...',
      confirmMasterLabel: 'Master Password dobara likhein',
      confirmMasterPh: 'Wohi password dobara likhein',
      createVaultBtn: 'Tijori Banayein aur Kholein',
      haveBackup: 'Pehle se backup file hai?',
      restoreBackup: 'Backup Restore Karein',
      restoreShort: 'Restore',
      masterReminder: 'Yaad rakhein: Master Password bhool gaye to saved data wapas nahi mil sakega.',
      bioUnlockBtn: 'Fingerprint / Face Se Kholein',
      enterMasterLabel: 'Master Password likhein',
      enterMasterPh: 'Apna Master Password darj karein',
      unlockBtn: 'Tijori Kholein',
      resetVault: 'Vault Reset Karein',
      installTitle: 'Phone mein App install karein',
      installDesc: 'Home screen par icon banega aur offline chalega.',
      installBtn: 'Install',
      iosHint: 'iPhone par install: Safari mein Share dabayein phir "Add to Home Screen" chunein.',
      statTotal: 'Kul Accounts',
      statWeak: 'Kamzor',
      statReused: 'Reused',
      searchPh: 'Gmail, Facebook, email ya note search karein...',
      sortFavNewest: 'Favorites + Naya',
      sortNewest: 'Naya Pehle',
      sortOldest: 'Purana Pehle',
      sortAZ: 'Naam A–Z',
      sortZA: 'Naam Z–A',
      generatorBtn: 'Generator',
      showAll: 'Sab Dikhayein',
      trashNotice: 'Trash mein accounts 30 din baad khud delete ho jate hain.',
      emptyTrash: 'Trash Khali Karein',
      addFirstBtn: '+ Pehla Email Add Karein',
      footerNote: 'Privacy Note: Aapka data sirf is phone/browser mein AES-256 se encrypted save hota hai. Koi server upload nahi hota — bakhaida backup download karke mehfooz rakhein.',
      fabAdd: 'Naya Add',
      smartPaste: '✨ Smart Paste',
      entryTitleLabel: 'Account / App ka Naam *',
      categoryLabel: 'Category',
      emailLabel: 'Email / Username *',
      passwordLabel: 'Password *',
      genStrongLink: 'Strong Password Banayein',
      twoFaSectionTitle: '🔐 2FA / OTP Code & Recovery Codes (Optional)',
      totpLabel: '2FA Secret Key (Base32 ya otpauth://)',
      totpHint: 'Google Authenticator secret paste karein — Tijori khud live 6-digit OTP banayegi!',
      recoveryLabel: 'Recovery / Backup Codes',
      urlLabel: 'Website Link (Optional)',
      notesLabel: 'Notes / Recovery Phone (Optional)',
      favLabel: 'Favorite (Upar pin karein)',
      cancel: 'Cancel',
      saveBtn: 'Save Karein',
      saveShort: 'Save',
      genTitle: 'Strong Password Generator',
      copy: 'Copy',
      genLength: 'Lambai (Length)',
      genNew: 'Naya Generate Karein',
      settingsTitle: 'Settings & Backup',
      customTitle: 'App Name, Rang & Zuban',
      customNameLabel: 'App ka apna naam',
      accentLabel: 'Color Theme',
      bioTitle: 'Fingerprint / Face Lock',
      bioEnable: 'Enable Karein',
      bioDisable: 'Band Karein',
      bioActiveMsg: 'Fingerprint / Face Lock ACTIVE hai. Agli dafa unlock par biometric use kar sakte hain.',
      bioReadyMsg: 'Apne phone ke fingerprint/face se jaldi tijori kholne ke liye Enable karein (WebAuthn PRF support zaroori hai).',
      bioUnsupportedMsg: 'Is browser/device mein biometric lock (WebAuthn) available nahi hai. Master Password se unlock karein.',
      bioNoPrfMsg: 'Is device ka browser biometric key-wrapping (PRF) support nahi karta. Security ke liye Master Password zaroori rahega.',
      backupTitle: 'Backup & Chrome CSV Import',
      backupDesc: 'Encrypted backup mehfooz rakhein. Chrome/Google Password Manager se exported .csv file import karke saare passwords ek saath save kar sakte hain.',
      downloadBackup: 'Backup Download',
      importCsvBtn: '📥 Chrome / Google CSV Import Karein',
      csvWarn: 'Import ke baad Downloads se purani .csv file zaroor delete kar dein (kyunke woh unencrypted hoti hai).',
      changePwTitle: 'Master Password Badlein',
      currMasterPh: 'Maujooda Master Password',
      newMasterPh2: 'Naya Master Password (6+ chars)',
      updatePwBtn: 'Password Update Karein',
      autoLockLabel: 'Auto-lock timer',
      autoLockVal: '5 minute inactivity',
      versionLabel: 'App Version',
      restoreDesc: 'is backup ka Master Password likhein. Maujooda data replace ho jayega.',
      backupPwPh: 'Backup ka Master Password',
      addModalTitle: 'Naya Email Add Karein',
      editModalTitle: 'Account Edit Karein',
      emptyVaultTitle: 'Abhi koi email save nahi hai',
      emptyVaultDesc: 'Apna pehla Gmail, Facebook, Office ya koi bhi email, password aur 2FA code mehfooz tarike se add karein.',
      emptyFilterTitle: 'Koi result nahi mila',
      emptyFilterDesc: 'Search ya category filter change karke dobara dekhein.',
      emptyTrashTitle: 'Trash khali hai',
      emptyTrashDesc: 'Delete kiye gaye accounts yahan 30 din tak mehfooz rehte hain.',
      cats: { All: 'Sab', Favorites: '★ Favorites', '2FA': '🔐 2FA', Email: 'Email', Social: 'Social', Work: 'Work', Shopping: 'Shopping', Finance: 'Finance', Other: 'Other', Trash: '🗑 Trash' },
      strength: ['—', 'Kamzor', 'Theek', 'Achha', 'Mazboot'],
      weakBadge: 'Kamzor',
      reusedBadge: 'Reused',
      emailRowLabel: 'Email / Username',
      pwRowLabel: 'Password',
      otpRowLabel: 'Live 2FA OTP Code',
      recoveryRowLabel: 'Recovery Codes',
      restoreBtn: 'Restore',
      deleteForeverBtn: 'Hamesha Delete',
      trashConfirmTitle: 'Trash mein bhejein?',
      trashConfirmBtn: 'Trash mein Bhejein',
      permConfirmTitle: 'Hamesha ke liye Delete karein?',
      permConfirmBtn: 'Haan, Delete'
    },
    ur: {
      subtitle: 'AES-256 محفوظ • آف لائن والٹ',
      cryptoWarning: 'اس براؤزر میں انکرپشن دستیاب نہیں ہے۔ براہ کرم HTTPS لنک یا Chrome/Safari میں کھولیں۔',
      firstTimeTitle: 'پہلی بار استعمال کر رہے ہیں؟',
      firstTimeDesc: 'ایک مضبوط ماسٹر پاسورڈ بنائیں۔ آپ کے تمام ای میلز، پاسورڈز اور 2FA کوڈز اسی سے انکرپٹ ہو کر فون میں محفوظ رہیں گے۔',
      newMasterLabel: 'نیا ماسٹر پاسورڈ',
      newMasterPh: 'کم از کم 6 حروف...',
      confirmMasterLabel: 'ماسٹر پاسورڈ دوبارہ لکھیں',
      confirmMasterPh: 'وہی پاسورڈ دوبارہ لکھیں',
      createVaultBtn: 'تجوری بنائیں اور کھولیں',
      haveBackup: 'پہلے سے بیک اپ فائل ہے؟',
      restoreBackup: 'بیک اپ بحال کریں',
      restoreShort: 'بحال کریں',
      masterReminder: 'یاد رکھیں: ماسٹر پاسورڈ بھول گئے تو ڈیٹا واپس نہیں مل سکے گا۔',
      bioUnlockBtn: 'فنگر پرنٹ / چہرے سے کھولیں',
      enterMasterLabel: 'ماسٹر پاسورڈ لکھیں',
      enterMasterPh: 'اپنا ماسٹر پاسورڈ درج کریں',
      unlockBtn: 'تجوری کھولیں',
      resetVault: 'والٹ ری سیٹ کریں',
      installTitle: 'فون میں ایپ انسٹال کریں',
      installDesc: 'ہوم اسکرین پر آئیکن بنے گا اور آف لائن چلے گا۔',
      installBtn: 'انسٹال',
      iosHint: 'آئی فون پر انسٹال: Safari میں Share دبائیں پھر "Add to Home Screen" منتخب کریں۔',
      statTotal: 'کل اکاؤنٹس',
      statWeak: 'کمزور',
      statReused: 'دوبارہ استعمال',
      searchPh: 'Gmail، Facebook، ای میل یا نوٹ تلاش کریں...',
      sortFavNewest: 'پسندیدہ + نیا',
      sortNewest: 'نیا پہلے',
      sortOldest: 'پرانا پہلے',
      sortAZ: 'نام A–Z',
      sortZA: 'نام Z–A',
      generatorBtn: 'جنریٹر',
      showAll: 'سب دکھائیں',
      trashNotice: 'ٹریش میں اکاؤنٹس 30 دن بعد خود ڈیلیٹ ہو جاتے ہیں۔',
      emptyTrash: 'ٹریش خالی کریں',
      addFirstBtn: '+ پہلا ای میل شامل کریں',
      footerNote: 'رازداری نوٹ: آپ کا ڈیٹا صرف اس فون میں AES-256 سے انکرپٹ ہو کر محفوظ ہوتا ہے۔ باقاعدہ بیک اپ ضرور محفوظ رکھیں۔',
      fabAdd: 'نیا شامل کریں',
      smartPaste: '✨ سمارٹ پیسٹ',
      entryTitleLabel: 'اکاؤنٹ / ایپ کا نام *',
      categoryLabel: 'قسم',
      emailLabel: 'ای میل / یوزر نیم *',
      passwordLabel: 'پاسورڈ *',
      genStrongLink: 'مضبوط پاسورڈ بنائیں',
      twoFaSectionTitle: '🔐 2FA / OTP کوڈ اور ریکوری کوڈز (اختیاری)',
      totpLabel: '2FA سیکرٹ کی (Base32 یا otpauth://)',
      totpHint: 'Google Authenticator کی سیکرٹ پیسٹ کریں — تجوری خود لائیو 6 ہندسوں کا OTP بنائے گی!',
      recoveryLabel: 'ریکوری / بیک اپ کوڈز',
      urlLabel: 'ویب سائٹ لنک (اختیاری)',
      notesLabel: 'نوٹس / ریکوری فون (اختیاری)',
      favLabel: 'پسندیدہ (اوپر پن کریں)',
      cancel: 'منسوخ',
      saveBtn: 'محفوظ کریں',
      saveShort: 'محفوظ',
      genTitle: 'مضبوط پاسورڈ جنریٹر',
      copy: 'کاپی',
      genLength: 'لمبائی',
      genNew: 'نیا بنائیں',
      settingsTitle: 'سیٹنگز اور بیک اپ',
      customTitle: 'ایپ کا نام، رنگ اور زبان',
      customNameLabel: 'ایپ کا اپنا نام',
      accentLabel: 'رنگ تھیم',
      bioTitle: 'فنگر پرنٹ / فیس لاک',
      bioEnable: 'فعال کریں',
      bioDisable: 'بند کریں',
      bioActiveMsg: 'فنگر پرنٹ لاک فعال ہے۔ اگلی بار بایومیٹرک سے کھول سکتے ہیں۔',
      bioReadyMsg: 'فون کے فنگر پرنٹ یا چہرے سے جلدی کھولنے کے لیے فعال کریں۔',
      bioUnsupportedMsg: 'اس ڈیوائس یا براؤزر میں فنگر پرنٹ لاک دستیاب نہیں ہے۔',
      bioNoPrfMsg: 'یہ براؤزر بایومیٹرک کی ریپنگ (PRF) سپورٹ نہیں کرتا۔ حفاظت کے لیے ماسٹر پاسورڈ ضروری رہے گا۔',
      backupTitle: 'بیک اپ اور Chrome CSV امپورٹ',
      backupDesc: 'انکرپٹڈ بیک اپ محفوظ رکھیں۔ Chrome یا Google سے برآمد شدہ CSV فائل امپورٹ کریں۔',
      downloadBackup: 'بیک اپ ڈاؤن لوڈ',
      importCsvBtn: '📥 Chrome / Google CSV امپورٹ کریں',
      csvWarn: 'امپورٹ کے بعد Downloads سے پرانی CSV فائل فوراً ڈیلیٹ کر دیں۔',
      changePwTitle: 'ماسٹر پاسورڈ تبدیل کریں',
      currMasterPh: 'موجودہ ماسٹر پاسورڈ',
      newMasterPh2: 'نیا ماسٹر پاسورڈ (6+ حروف)',
      updatePwBtn: 'پاسورڈ اپ ڈیٹ کریں',
      autoLockLabel: 'آٹو لاک ٹائمر',
      autoLockVal: '5 منٹ غیر فعال',
      versionLabel: 'ورژن',
      restoreDesc: 'اس بیک اپ کا ماسٹر پاسورڈ لکھیں۔ موجودہ ڈیٹا تبدیل ہو جائے گا۔',
      backupPwPh: 'بیک اپ کا ماسٹر پاسورڈ',
      addModalTitle: 'نیا ای میل شامل کریں',
      editModalTitle: 'اکاؤنٹ تبدیل کریں',
      emptyVaultTitle: 'ابھی کوئی ای میل محفوظ نہیں ہے',
      emptyVaultDesc: 'اپنا پہلا Gmail، Facebook، دفتر یا کوئی بھی ای میل، پاسورڈ اور 2FA کوڈ محفوظ کریں۔',
      emptyFilterTitle: 'کوئی نتیجہ نہیں ملا',
      emptyFilterDesc: 'تلاش یا فلٹر تبدیل کر کے دوبارہ دیکھیں۔',
      emptyTrashTitle: 'ٹریش خالی ہے',
      emptyTrashDesc: 'ڈیلیٹ کیے گئے اکاؤنٹس یہاں 30 دن تک محفوظ رہتے ہیں۔',
      cats: { All: 'سب', Favorites: '★ پسندیدہ', '2FA': '🔐 2FA', Email: 'ای میل', Social: 'سوشل', Work: 'دفتر', Shopping: 'شاپنگ', Finance: 'بینک', Other: 'دیگر', Trash: '🗑 ٹریش' },
      strength: ['—', 'کمزور', 'ٹھیک', 'اچھا', 'مضبوط'],
      weakBadge: 'کمزور',
      reusedBadge: 'دوبارہ',
      emailRowLabel: 'ای میل / یوزر نیم',
      pwRowLabel: 'پاسورڈ',
      otpRowLabel: 'لائیو 2FA OTP کوڈ',
      recoveryRowLabel: 'ریکوری کوڈز',
      restoreBtn: 'بحال کریں',
      deleteForeverBtn: 'ہمیشہ ڈیلیٹ',
      trashConfirmTitle: 'ٹریش میں بھیجیں؟',
      trashConfirmBtn: 'ٹریش میں بھیجیں',
      permConfirmTitle: 'ہمیشہ کے لیے ڈیلیٹ کریں؟',
      permConfirmBtn: 'ہاں، ڈیلیٹ'
    }
  };

  const SUN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  const MOON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  const state = {
    key: null,
    saltB64: null,
    entries: [],
    activeCategory: 'All',
    issueFilter: null,
    search: '',
    sort: 'fav_newest',
    revealedIds: new Set(),
    revealedRecoveryIds: new Set(),
    pendingDelete: null, // { id, permanent }
    pendingRestoreBundle: null,
    pendingShare: null,
    lastActivity: Date.now(),
    autoLockTimer: null,
    totpTimer: null,
    deferredInstallPrompt: null,
    lang: localStorage.getItem(LANG_KEY) === 'ur' ? 'ur' : 'roman'
  };

  const el = (id) => document.getElementById(id);
  const t = (k) => (I18N[state.lang] && I18N[state.lang][k]) || I18N.roman[k] || k;

  // --- Utilities ---
  function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function bufToB64(buf) {
    const bytes = new Uint8Array(buf);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }

  function b64ToBuf(b64) {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function showToast(msg, type = 'success') {
    const wrap = el('toastContainer');
    const div = document.createElement('div');
    div.className = 'toast' + (type === 'error' ? ' toast-error' : '');
    div.textContent = msg;
    wrap.appendChild(div);
    setTimeout(() => {
      div.style.opacity = '0';
      div.style.transition = 'opacity 0.2s';
      setTimeout(() => div.remove(), 220);
    }, 2400);
  }

  async function copyText(text, label) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(`${label} copy ho gaya!`);
        return;
      }
      throw new Error('fallback');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(`${label} copy ho gaya!`);
      } catch {
        showToast('Copy nahi ho saka.', 'error');
      }
      ta.remove();
    }
  }

  function hasWebCrypto() {
    return !!(window.crypto && window.crypto.subtle && window.crypto.getRandomValues);
  }

  // --- Customization: Language, App Name, Theme, Accent ---
  function applyAppName() {
    const custom = (localStorage.getItem(NAME_KEY) || '').trim();
    const fallback = state.lang === 'ur' ? DEFAULT_APP_NAME_URDU : DEFAULT_APP_NAME_ROMAN;
    const full = custom || fallback;
    el('authAppTitle').textContent = full;
    el('headerAppTitle').textContent = custom || (state.lang === 'ur' ? 'تجوری' : 'Tijori');
    document.title = full;
    if (el('customNameInput')) el('customNameInput').value = custom;
  }

  function applyLanguage() {
    document.documentElement.setAttribute('dir', state.lang === 'ur' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', 'ur');
    const toggleLabel = state.lang === 'ur' ? 'Roman' : 'اردو';
    el('authLangBtn').textContent = toggleLabel;
    el('headerLangBtn').textContent = toggleLabel;

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.dataset.i18n;
      const val = t(key);
      if (val) node.textContent = val;
    });
    document.querySelectorAll('[data-i18n-ph]').forEach((node) => {
      const val = t(node.dataset.i18nPh);
      if (val) node.setAttribute('placeholder', val);
    });
    applyAppName();
    updateStrengthUI('setupPassword', 'setupStrengthBar', 'setupStrengthLabel');
    updateStrengthUI('entryPassword', 'entryStrengthBar', 'entryStrengthLabel');
    if (state.key) renderVault();
    refreshBioUI();
  }

  function toggleLanguage() {
    state.lang = state.lang === 'ur' ? 'roman' : 'ur';
    localStorage.setItem(LANG_KEY, state.lang);
    applyLanguage();
  }

  function getEffectiveTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function getAccent() {
    const a = localStorage.getItem(ACCENT_KEY) || 'teal';
    return ACCENT_META_LIGHT[a] ? a : 'teal';
  }

  function applyThemeAndAccent() {
    const theme = getEffectiveTheme();
    const accent = getAccent();
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-accent', accent);
    const meta = el('themeColorMeta');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0c1413' : ACCENT_META_LIGHT[accent]);
    const icon = theme === 'dark' ? SUN_SVG : MOON_SVG;
    if (el('authThemeBtn')) el('authThemeBtn').innerHTML = icon;
    if (el('themeToggleBtn')) el('themeToggleBtn').innerHTML = icon;
    document.querySelectorAll('#accentSwatches .swatch').forEach((b) => {
      b.classList.toggle('active', b.dataset.accentChoice === accent);
    });
  }

  function toggleTheme() {
    localStorage.setItem(THEME_KEY, getEffectiveTheme() === 'dark' ? 'light' : 'dark');
    applyThemeAndAccent();
  }

  // --- PWA Install & Share Target ---
  function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  function isIos() {
    return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    if (!isStandalone()) {
      el('authInstallBox').classList.remove('hidden');
      el('headerInstallBtn').classList.remove('hidden');
    }
  });

  window.addEventListener('appinstalled', () => {
    state.deferredInstallPrompt = null;
    el('authInstallBox').classList.add('hidden');
    el('headerInstallBtn').classList.add('hidden');
    el('iosInstallHint').classList.add('hidden');
    showToast('App phone mein install ho gaya!');
  });

  async function triggerInstall() {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    const choice = await state.deferredInstallPrompt.userChoice;
    if (choice && choice.outcome === 'accepted') {
      el('authInstallBox').classList.add('hidden');
      el('headerInstallBtn').classList.add('hidden');
    }
    state.deferredInstallPrompt = null;
  }

  function captureShareTarget() {
    try {
      const p = new URLSearchParams(window.location.search);
      const sTitle = p.get('share_title') || '';
      const sText = p.get('share_text') || '';
      const sUrl = p.get('share_url') || '';
      if (sTitle || sText || sUrl) {
        state.pendingShare = { title: sTitle, text: sText, url: sUrl };
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch {}
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // --- Crypto (PBKDF2-SHA256 + AES-GCM-256) ---
  async function deriveKey(password, saltBytes, extractable = true) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: saltBytes, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      extractable,
      ['encrypt', 'decrypt']
    );
  }

  async function encryptVault(entries, key, saltB64) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const enc = new TextEncoder();
    const payload = JSON.stringify({ v: 2, entries });
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(payload));
    return {
      v: 2,
      alg: 'AES-GCM-256',
      kdf: 'PBKDF2-SHA256',
      iter: PBKDF2_ITERATIONS,
      salt: saltB64,
      iv: bufToB64(iv),
      data: bufToB64(ct),
      updatedAt: new Date().toISOString()
    };
  }

  async function decryptVaultWithKey(bundle, key) {
    const ivBytes = b64ToBuf(bundle.iv);
    const ctBytes = b64ToBuf(bundle.data);
    const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ivBytes }, key, ctBytes);
    const parsed = JSON.parse(new TextDecoder().decode(plainBuf));
    return Array.isArray(parsed.entries) ? parsed.entries : [];
  }

  async function decryptVault(bundle, password) {
    const saltBytes = b64ToBuf(bundle.salt);
    const key = await deriveKey(password, saltBytes, true);
    const entries = await decryptVaultWithKey(bundle, key);
    return { key, saltB64: bundle.salt, entries };
  }

  function loadBundle() {
    try {
      const b = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return (b && b.salt && b.iv && b.data) ? b : null;
    } catch { return null; }
  }

  async function persistVault() {
    if (!state.key || !state.saltB64) return;
    const bundle = await encryptVault(state.entries, state.key, state.saltB64);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bundle));
  }

  function purgeExpiredTrash() {
    const now = Date.now();
    const before = state.entries.length;
    state.entries = state.entries.filter((e) => !e.deletedAt || (now - e.deletedAt) < TRASH_MAX_AGE_MS);
    return state.entries.length !== before;
  }

  // --- Biometric Unlock (WebAuthn PRF Key Wrapping) ---
  function loadBioData() {
    try {
      const d = JSON.parse(localStorage.getItem(BIO_KEY) || 'null');
      return (d && d.credId && d.wrappedKey && d.iv && d.prfSalt) ? d : null;
    } catch { return null; }
  }

  async function isPlatformBioAvailable() {
    try {
      if (!window.PublicKeyCredential || !PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) return false;
      return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    } catch { return false; }
  }

  async function deriveWrapKeyFromPrf(prfResultBytes) {
    const hash = await crypto.subtle.digest('SHA-256', prfResultBytes);
    return crypto.subtle.importKey('raw', hash, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }

  async function refreshBioUI() {
    const bio = loadBioData();
    const avail = await isPlatformBioAvailable();
    el('bioUnlockBtn').classList.toggle('hidden', !bio || !avail);
    if (!el('bioStatusText')) return;
    if (!avail) {
      el('bioStatusText').textContent = t('bioUnsupportedMsg');
      el('enableBioBtn').disabled = true;
      el('disableBioBtn').classList.add('hidden');
    } else if (bio) {
      el('bioStatusText').textContent = t('bioActiveMsg');
      el('enableBioBtn').disabled = false;
      el('enableBioBtn').classList.add('hidden');
      el('disableBioBtn').classList.remove('hidden');
    } else {
      el('bioStatusText').textContent = t('bioReadyMsg');
      el('enableBioBtn').disabled = false;
      el('enableBioBtn').classList.remove('hidden');
      el('disableBioBtn').classList.add('hidden');
    }
  }

  async function enableBiometric() {
    if (!state.key) return;
    try {
      const prfSalt = crypto.getRandomValues(new Uint8Array(32));
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const userId = crypto.getRandomValues(new Uint8Array(16));
      const cred = await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: localStorage.getItem(NAME_KEY) || 'Email Tijori' },
          user: { id: userId, name: 'tijori-owner', displayName: 'Tijori Owner' },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
          timeout: 60000,
          extensions: { prf: { eval: { first: prfSalt } } }
        }
      });
      const ext = cred.getClientExtensionResults ? cred.getClientExtensionResults() : {};
      let prfFirst = ext && ext.prf && ext.prf.results && ext.prf.results.first;
      if (!prfFirst) {
        // Some authenticators only emit PRF output on get(), try one assertion
        const assertCred = await navigator.credentials.get({
          publicKey: {
            challenge: crypto.getRandomValues(new Uint8Array(32)),
            allowCredentials: [{ id: cred.rawId, type: 'public-key' }],
            userVerification: 'required',
            timeout: 60000,
            extensions: { prf: { eval: { first: prfSalt } } }
          }
        });
        const aExt = assertCred.getClientExtensionResults ? assertCred.getClientExtensionResults() : {};
        prfFirst = aExt && aExt.prf && aExt.prf.results && aExt.prf.results.first;
      }
      if (!prfFirst) {
        showToast(t('bioNoPrfMsg'), 'error');
        return;
      }
      const wrapKey = await deriveWrapKeyFromPrf(prfFirst);
      const rawVaultKey = await crypto.subtle.exportKey('raw', state.key);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const wrapped = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, wrapKey, rawVaultKey);
      localStorage.setItem(BIO_KEY, JSON.stringify({
        credId: bufToB64(cred.rawId),
        prfSalt: bufToB64(prfSalt),
        iv: bufToB64(iv),
        wrappedKey: bufToB64(wrapped)
      }));
      refreshBioUI();
      showToast('Fingerprint / Face Lock enable ho gaya!');
    } catch (ex) {
      if (ex && ex.name !== 'NotAllowedError') {
        showToast(t('bioNoPrfMsg'), 'error');
      }
    }
  }

  async function unlockWithBiometric() {
    const bio = loadBioData();
    const bundle = loadBundle();
    if (!bio || !bundle) return;
    const err = el('unlockError');
    err.classList.add('hidden');
    try {
      const cred = await navigator.credentials.get({
        publicKey: {
          challenge: crypto.getRandomValues(new Uint8Array(32)),
          allowCredentials: [{ id: b64ToBuf(bio.credId), type: 'public-key' }],
          userVerification: 'required',
          timeout: 60000,
          extensions: { prf: { eval: { first: b64ToBuf(bio.prfSalt) } } }
        }
      });
      const ext = cred.getClientExtensionResults ? cred.getClientExtensionResults() : {};
      const prfFirst = ext && ext.prf && ext.prf.results && ext.prf.results.first;
      if (!prfFirst) throw new Error('PRF missing');
      const wrapKey = await deriveWrapKeyFromPrf(prfFirst);
      const rawVaultKey = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBuf(bio.iv) }, wrapKey, b64ToBuf(bio.wrappedKey));
      const key = await crypto.subtle.importKey('raw', rawVaultKey, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
      const entries = await decryptVaultWithKey(bundle, key);
      state.key = key;
      state.saltB64 = bundle.salt;
      state.entries = entries;
      if (purgeExpiredTrash()) await persistVault();
      showVaultScreen();
    } catch {
      err.textContent = 'Biometric unlock nahi ho saka. Master Password se kholein.';
      err.classList.remove('hidden');
    }
  }

  // --- Pure Offline TOTP (RFC 6238 HMAC-SHA1) ---
  function extractTotpSecret(input) {
    const raw = String(input || '').trim();
    if (!raw) return '';
    if (/^otpauth:\/\//i.test(raw)) {
      try {
        const u = new URL(raw);
        return (u.searchParams.get('secret') || '').replace(/[\s-]/g, '').toUpperCase();
      } catch { return ''; }
    }
    return raw.replace(/[\s-]/g, '').toUpperCase();
  }

  function base32ToBytes(b32) {
    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    const clean = b32.replace(/=+$/, '');
    let bits = '';
    for (let i = 0; i < clean.length; i++) {
      const idx = alpha.indexOf(clean[i]);
      if (idx === -1) return null;
      bits += idx.toString(2).padStart(5, '0');
    }
    const bytes = new Uint8Array(Math.floor(bits.length / 8));
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
    }
    return bytes.length ? bytes : null;
  }

  async function generateTotp(secretInput) {
    const sec = extractTotpSecret(secretInput);
    const keyBytes = base32ToBytes(sec);
    if (!keyBytes) return null;
    try {
      const epoch = Math.floor(Date.now() / 1000);
      const counter = Math.floor(epoch / 30);
      const counterBuf = new Uint8Array(8);
      let c = counter;
      for (let i = 7; i >= 0; i--) { counterBuf[i] = c & 0xff; c = Math.floor(c / 256); }
      const cryptoKey = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
      const hmac = new Uint8Array(await crypto.subtle.sign('HMAC', cryptoKey, counterBuf));
      const offset = hmac[hmac.length - 1] & 0x0f;
      const bin = ((hmac[offset] & 0x7f) << 24) |
                  ((hmac[offset + 1] & 0xff) << 16) |
                  ((hmac[offset + 2] & 0xff) << 8) |
                  (hmac[offset + 3] & 0xff);
      const code = String(bin % 1000000).padStart(6, '0');
      const remaining = 30 - (epoch % 30);
      return { code, remaining, formatted: code.slice(0, 3) + ' ' + code.slice(3) };
    } catch { return null; }
  }

  async function tickTotpCodes() {
    const nodes = document.querySelectorAll('[data-totp-id]');
    if (!nodes.length) return;
    for (const node of nodes) {
      const id = node.dataset.totpId;
      const entry = state.entries.find((x) => x.id === id);
      if (!entry || !entry.totp) continue;
      const res = await generateTotp(entry.totp);
      const codeEl = node.querySelector('.totp-code');
      const fillEl = node.querySelector('.totp-bar-fill');
      const secsEl = node.querySelector('.totp-secs');
      if (res) {
        if (codeEl) { codeEl.textContent = res.formatted; codeEl.dataset.raw = res.code; }
        if (fillEl) fillEl.style.width = `${(res.remaining / 30) * 100}%`;
        if (secsEl) secsEl.textContent = `${res.remaining}s`;
      } else if (codeEl) {
        codeEl.textContent = 'Invalid';
        codeEl.dataset.raw = '';
      }
    }
  }

  // --- Password Strength & Generator ---
  function evaluateStrength(pw) {
    const labels = t('strength');
    if (!pw) return { score: 0, label: labels[0], color: 'var(--border)' };
    let pts = 0;
    if (pw.length >= 6) pts += 1;
    if (pw.length >= 10) pts += 1;
    if (pw.length >= 14) pts += 1;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) pts += 1;
    if (/\d/.test(pw)) pts += 1;
    if (/[^A-Za-z0-9]/.test(pw)) pts += 1;
    if (pts <= 2) return { score: 1, label: labels[1], color: 'var(--error)' };
    if (pts <= 3) return { score: 2, label: labels[2], color: 'var(--warning)' };
    if (pts <= 4) return { score: 3, label: labels[3], color: 'var(--primary)' };
    return { score: 4, label: labels[4], color: 'var(--success)' };
  }

  function updateStrengthUI(inputId, barId, labelId) {
    const inp = el(inputId);
    if (!inp) return;
    const res = evaluateStrength(inp.value);
    el(barId).style.width = `${(res.score / 4) * 100}%`;
    el(barId).style.backgroundColor = res.color;
    el(labelId).textContent = res.label;
    el(labelId).style.color = inp.value ? res.color : 'var(--text-muted)';
  }

  function generatePassword(len = 16, opts = { upper: true, lower: true, numbers: true, symbols: true }) {
    let pool = '';
    const sets = [];
    if (opts.upper) { const s = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; pool += s; sets.push(s); }
    if (opts.lower) { const s = 'abcdefghijkmnopqrstuvwxyz'; pool += s; sets.push(s); }
    if (opts.numbers) { const s = '23456789'; pool += s; sets.push(s); }
    if (opts.symbols) { const s = '!@#$%^&*-_=+?'; pool += s; sets.push(s); }
    if (!pool) { pool = 'abcdefghijklmnopqrstuvwxyz23456789'; sets.push(pool); }
    const arr = new Uint32Array(len);
    crypto.getRandomValues(arr);
    const chars = [];
    for (let i = 0; i < sets.length && i < len; i++) chars.push(sets[i][arr[i] % sets[i].length]);
    for (let i = chars.length; i < len; i++) chars.push(pool[arr[i] % pool.length]);
    const shuf = new Uint32Array(chars.length);
    crypto.getRandomValues(shuf);
    for (let i = chars.length - 1; i > 0; i--) {
      const j = shuf[i] % (i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
  }

  // --- Smart Paste Parser ---
  function parseSnippet(text) {
    const out = {};
    const urlMatch = text.match(/https?:\/\/[^\s]+/i);
    if (urlMatch) {
      out.url = urlMatch[0];
      try {
        const host = new URL(out.url).hostname.replace(/^www\./i, '').split('.')[0];
        if (host) out.title = host.charAt(0).toUpperCase() + host.slice(1);
      } catch {}
    }
    const emailMatch = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
    if (emailMatch) out.email = emailMatch[0];
    const pwMatch = text.match(/(?:pass(?:word)?|pwd|پاسورڈ)\s*[:=]\s*([^\s]+)/i);
    if (pwMatch) out.password = pwMatch[1];
    const otpMatch = text.match(/otpauth:\/\/[^\s]+/i);
    if (otpMatch) out.totp = otpMatch[0];
    return out;
  }

  function applyParsedToForm(parsed) {
    if (parsed.title && !el('entryTitle').value) el('entryTitle').value = parsed.title;
    if (parsed.url && !el('entryUrl').value) el('entryUrl').value = parsed.url;
    if (parsed.email && !el('entryEmail').value) el('entryEmail').value = parsed.email;
    if (parsed.password && !el('entryPassword').value) {
      el('entryPassword').value = parsed.password;
      updateStrengthUI('entryPassword', 'entryStrengthBar', 'entryStrengthLabel');
    }
    if (parsed.totp) {
      el('entryTotp').value = parsed.totp;
      el('securityDetails').open = true;
    }
  }

  // --- RFC 4180 CSV Parser (Chrome / Google / Bitwarden export) ---
  function parseCsv(text) {
    const rows = [];
    let row = [], cur = '', inQ = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQ) {
        if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') inQ = false;
        else cur += ch;
      } else {
        if (ch === '"') inQ = true;
        else if (ch === ',') { row.push(cur); cur = ''; }
        else if (ch === '\n' || ch === '\r') {
          if (ch === '\r' && text[i + 1] === '\n') i++;
          row.push(cur);
          if (row.some((cell) => cell.length > 0)) rows.push(row);
          row = []; cur = '';
        } else cur += ch;
      }
    }
    row.push(cur);
    if (row.some((cell) => cell.length > 0)) rows.push(row);
    return rows;
  }

  async function importCsvText(csvText) {
    const rows = parseCsv(csvText);
    if (rows.length < 2) { showToast('CSV file khali ya invalid hai.', 'error'); return; }
    const header = rows[0].map((h) => h.trim().toLowerCase());
    const idx = (names) => header.findIndex((h) => names.includes(h));
    const iName = idx(['name', 'title', 'app']);
    const iUrl = idx(['url', 'login_uri', 'website']);
    const iUser = idx(['username', 'email', 'login_username']);
    const iPass = idx(['password', 'login_password']);
    const iNote = idx(['note', 'notes']);
    const iTotp = idx(['totp', 'login_totp']);
    if (iUser === -1 && iPass === -1) {
      showToast('Ye Chrome/Google Password CSV format nahi lagta.', 'error');
      return;
    }

    const existingSigs = new Set(state.entries.filter((e) => !e.deletedAt).map((e) => `${(e.email || '').toLowerCase()}|${e.password}|${(e.title || '').toLowerCase()}`));
    let added = 0;
    for (let r = 1; r < rows.length; r++) {
      const c = rows[r];
      const url = (iUrl >= 0 ? c[iUrl] : '') || '';
      const email = (iUser >= 0 ? c[iUser] : '') || '';
      const password = (iPass >= 0 ? c[iPass] : '') || '';
      if (!email && !password) continue;
      let title = (iName >= 0 ? c[iName] : '') || '';
      if (!title && url) {
        try { title = new URL(url).hostname.replace(/^www\./i, ''); } catch { title = url; }
      }
      if (!title) title = email || 'Imported';
      const sig = `${email.toLowerCase()}|${password}|${title.toLowerCase()}`;
      if (existingSigs.has(sig)) continue;
      existingSigs.add(sig);

      const lower = (title + ' ' + url).toLowerCase();
      let category = 'Other';
      if (/gmail|outlook|yahoo|mail|proton/.test(lower)) category = 'Email';
      else if (/facebook|instagram|twitter|x\.com|tiktok|youtube|snapchat|whatsapp/.test(lower)) category = 'Social';
      else if (/bank|paypal|easypaisa|jazzcash|sadapay|nayapay/.test(lower)) category = 'Finance';
      else if (/daraz|amazon|aliexpress|olx|shop/.test(lower)) category = 'Shopping';
      else if (/github|slack|office|zoom|linkedin/.test(lower)) category = 'Work';

      state.entries.unshift({
        id: crypto.randomUUID ? crypto.randomUUID() : 'csv_' + Date.now() + '_' + r,
        title: title.trim(),
        category,
        email: email.trim(),
        password,
        url: /^https?:\/\//i.test(url) ? url.trim() : '',
        notes: (iNote >= 0 ? (c[iNote] || '').trim() : ''),
        totp: (iTotp >= 0 ? (c[iTotp] || '').trim() : ''),
        recovery: '',
        favorite: false,
        updatedAt: Date.now()
      });
      added++;
    }
    if (added > 0) await persistVault();
    renderVault();
    closeModal('settingsModal');
    showToast(`${added} accounts import ho gaye! Ab .csv file delete kar dein.`);
  }

  // --- Screens & Modals ---
  function openModal(id) { el(id).classList.remove('hidden'); }
  function closeModal(id) { el(id).classList.add('hidden'); }
  function closeAllModals() {
    ['entryModal', 'generatorModal', 'settingsModal', 'restoreModal', 'deleteModal'].forEach(closeModal);
  }

  function showAuthScreen() {
    el('vaultScreen').classList.add('hidden');
    el('authScreen').classList.remove('hidden');
    closeAllModals();
    const hasExisting = !!loadBundle();
    el('setupForm').classList.toggle('hidden', hasExisting);
    el('unlockForm').classList.toggle('hidden', !hasExisting);
    el('setupError').classList.add('hidden');
    el('unlockError').classList.add('hidden');
    if (state.totpTimer) clearInterval(state.totpTimer);
    if (!hasWebCrypto()) {
      el('cryptoWarning').classList.remove('hidden');
      el('setupBtn').disabled = true;
      el('unlockBtn').disabled = true;
    }
    refreshBioUI();
  }

  function showVaultScreen() {
    el('authScreen').classList.add('hidden');
    el('vaultScreen').classList.remove('hidden');
    if (isIos() && !isStandalone() && !localStorage.getItem(IOS_HINT_KEY)) {
      el('iosInstallHint').classList.remove('hidden');
    }
    state.lastActivity = Date.now();
    startAutoLock();
    if (state.totpTimer) clearInterval(state.totpTimer);
    state.totpTimer = setInterval(tickTotpCodes, 1000);
    renderVault();
    if (state.pendingShare) {
      const sh = state.pendingShare;
      state.pendingShare = null;
      openAddModal();
      applyParsedToForm(parseSnippet(`${sh.title} ${sh.text} ${sh.url}`));
      if (sh.title && !el('entryTitle').value) el('entryTitle').value = sh.title.slice(0, 40);
      showToast('Share se data form mein bhar diya!');
    }
  }

  function lockVault(reason) {
    state.key = null;
    state.saltB64 = null;
    state.entries = [];
    state.revealedIds.clear();
    state.revealedRecoveryIds.clear();
    state.issueFilter = null;
    state.search = '';
    el('searchInput').value = '';
    el('unlockPassword').value = '';
    if (state.autoLockTimer) clearInterval(state.autoLockTimer);
    if (state.totpTimer) clearInterval(state.totpTimer);
    showAuthScreen();
    if (reason) showToast(reason);
  }

  function startAutoLock() {
    if (state.autoLockTimer) clearInterval(state.autoLockTimer);
    state.autoLockTimer = setInterval(() => {
      if (state.key && Date.now() - state.lastActivity > AUTO_LOCK_MS) {
        lockVault('Inactivity ki wajah se tijori lock ho gayi.');
      }
    }, 15000);
  }

  ['click', 'keydown', 'touchstart', 'mousemove'].forEach((evt) => {
    document.addEventListener(evt, () => { state.lastActivity = Date.now(); }, { passive: true });
  });

  // --- Rendering ---
  function renderVault() {
    const activeEntries = state.entries.filter((e) => !e.deletedAt);
    const trashedEntries = state.entries.filter((e) => !!e.deletedAt);

    const pwCounts = new Map();
    for (const e of activeEntries) pwCounts.set(e.password, (pwCounts.get(e.password) || 0) + 1);

    const weakSet = new Set();
    const reusedSet = new Set();
    for (const e of activeEntries) {
      if (evaluateStrength(e.password).score <= 1) weakSet.add(e.id);
      if ((pwCounts.get(e.password) || 0) > 1) reusedSet.add(e.id);
    }

    el('statTotal').textContent = activeEntries.length;
    el('statWeak').textContent = weakSet.size;
    el('statReused').textContent = reusedSet.size;

    const catLabels = t('cats');
    el('categoryTabs').innerHTML = CATEGORIES.map((cat) => {
      let count = 0;
      if (cat === 'All') count = activeEntries.length;
      else if (cat === 'Favorites') count = activeEntries.filter((e) => e.favorite).length;
      else if (cat === '2FA') count = activeEntries.filter((e) => !!e.totp).length;
      else if (cat === 'Trash') count = trashedEntries.length;
      else count = activeEntries.filter((e) => e.category === cat).length;
      const active = state.activeCategory === cat && !state.issueFilter;
      return `<button type="button" class="tab-pill${cat === 'Trash' ? ' trash-pill' : ''}${active ? ' active' : ''}" data-cat="${cat}">${catLabels[cat]}<span>${count}</span></button>`;
    }).join('');

    const isTrashView = state.activeCategory === 'Trash' && !state.issueFilter;
    el('trashBanner').classList.toggle('hidden', !isTrashView || trashedEntries.length === 0);

    const issueBanner = el('issueFilterBanner');
    if (state.issueFilter) {
      issueBanner.classList.remove('hidden');
      el('issueFilterText').textContent = state.issueFilter === 'weak'
        ? `${t('statWeak')} (${weakSet.size})`
        : `${t('statReused')} (${reusedSet.size})`;
    } else {
      issueBanner.classList.add('hidden');
    }

    const q = state.search.trim().toLowerCase();
    const source = isTrashView ? trashedEntries : activeEntries;
    const filtered = source.filter((e) => {
      if (!isTrashView && state.issueFilter === 'weak' && !weakSet.has(e.id)) return false;
      if (!isTrashView && state.issueFilter === 'reused' && !reusedSet.has(e.id)) return false;
      if (!isTrashView && !state.issueFilter) {
        if (state.activeCategory === 'Favorites' && !e.favorite) return false;
        else if (state.activeCategory === '2FA' && !e.totp) return false;
        else if (!['All', 'Favorites', '2FA'].includes(state.activeCategory) && e.category !== state.activeCategory) return false;
      }
      if (!q) return true;
      return (
        (e.title || '').toLowerCase().includes(q) ||
        (e.email || '').toLowerCase().includes(q) ||
        (e.category || '').toLowerCase().includes(q) ||
        (e.notes || '').toLowerCase().includes(q) ||
        (e.url || '').toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      if (state.sort === 'az') return (a.title || '').localeCompare(b.title || '');
      if (state.sort === 'za') return (b.title || '').localeCompare(a.title || '');
      if (state.sort === 'oldest') return (a.updatedAt || 0) - (b.updatedAt || 0);
      if (state.sort === 'newest') return (b.updatedAt || 0) - (a.updatedAt || 0);
      if (!!b.favorite !== !!a.favorite) return b.favorite ? 1 : -1;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });

    const grid = el('entriesGrid');
    const empty = el('emptyState');

    if (filtered.length === 0) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      if (isTrashView) {
        el('emptyTitle').textContent = t('emptyTrashTitle');
        el('emptyDesc').textContent = t('emptyTrashDesc');
        el('emptyAddBtn').classList.add('hidden');
      } else if (activeEntries.length === 0) {
        el('emptyTitle').textContent = t('emptyVaultTitle');
        el('emptyDesc').textContent = t('emptyVaultDesc');
        el('emptyAddBtn').classList.remove('hidden');
      } else {
        el('emptyTitle').textContent = t('emptyFilterTitle');
        el('emptyDesc').textContent = t('emptyFilterDesc');
        el('emptyAddBtn').classList.add('hidden');
      }
      return;
    }

    empty.classList.add('hidden');

    grid.innerHTML = filtered.map((e) => {
      const isRevealed = state.revealedIds.has(e.id);
      const isRecRevealed = state.revealedRecoveryIds.has(e.id);
      const initial = (e.title || e.email || '?').trim().charAt(0).toUpperCase();
      const isWeak = !isTrashView && weakSet.has(e.id);
      const isReused = !isTrashView && reusedSet.has(e.id);
      const safeUrl = e.url && /^https?:\/\//i.test(e.url) ? e.url : '';
      const masked = '•'.repeat(Math.min(Math.max((e.password || '').length, 8), 16));
      const daysLeft = isTrashView ? Math.max(1, Math.ceil((TRASH_MAX_AGE_MS - (Date.now() - e.deletedAt)) / 86400000)) : 0;

      return `
        <article class="entry-card animate-in${isTrashView ? ' trashed' : ''}">
          <div class="card-head">
            <div class="card-title-group">
              <div class="avatar">${escapeHtml(initial)}</div>
              <div class="card-meta">
                <div class="card-title-row">
                  <h3 class="card-title">${escapeHtml(e.title)}</h3>
                  <span class="badge">${escapeHtml(catLabels[e.category] || e.category)}</span>
                  ${isWeak ? `<span class="badge badge-warn">${t('weakBadge')}</span>` : ''}
                  ${isReused ? `<span class="badge badge-err">${t('reusedBadge')}</span>` : ''}
                  ${isTrashView ? `<span class="badge badge-err">${daysLeft}d</span>` : ''}
                </div>
                ${safeUrl ? `<a class="card-url" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(safeUrl.replace(/^https?:\/\//i, ''))}</a>` : ''}
              </div>
            </div>
            ${isTrashView ? '' : `
            <div class="card-actions">
              <button type="button" class="icon-btn${e.favorite ? ' fav-active' : ''}" data-action="fav" data-id="${escapeHtml(e.id)}" aria-label="Favorite">
                <svg viewBox="0 0 24 24" fill="${e.favorite ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              </button>
              <button type="button" class="icon-btn" data-action="edit" data-id="${escapeHtml(e.id)}" aria-label="Edit">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button type="button" class="icon-btn delete-btn" data-action="delete" data-id="${escapeHtml(e.id)}" aria-label="Delete">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
              </button>
            </div>`}
          </div>

          <div class="cred-row">
            <div class="cred-info">
              <div class="cred-label">${t('emailRowLabel')}</div>
              <div class="cred-value plain-email">${escapeHtml(e.email)}</div>
            </div>
            <div class="cred-btns">
              <button type="button" class="btn btn-secondary btn-sm" data-action="copy-email" data-id="${escapeHtml(e.id)}">${t('copy')}</button>
            </div>
          </div>

          <div class="cred-row">
            <div class="cred-info">
              <div class="cred-label">${t('pwRowLabel')}</div>
              <div class="cred-value mono">${isRevealed ? escapeHtml(e.password) : masked}</div>
            </div>
            <div class="cred-btns">
              <button type="button" class="mini-icon-btn" data-action="toggle-pw" data-id="${escapeHtml(e.id)}" aria-label="Toggle password">
                ${isRevealed
                  ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
                  : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'}
              </button>
              <button type="button" class="btn btn-primary btn-sm" data-action="copy-pw" data-id="${escapeHtml(e.id)}">${t('copy')}</button>
            </div>
          </div>

          ${e.totp && !isTrashView ? `
            <div class="totp-row" data-totp-id="${escapeHtml(e.id)}">
              <div>
                <div class="cred-label">${t('otpRowLabel')}</div>
                <div class="totp-code" data-raw="">••• •••</div>
                <div class="totp-timer-wrap">
                  <div class="totp-bar-track"><div class="totp-bar-fill" style="width:100%"></div></div>
                  <span class="totp-secs">30s</span>
                </div>
              </div>
              <button type="button" class="btn btn-primary btn-sm" data-action="copy-totp" data-id="${escapeHtml(e.id)}">${t('copy')}</button>
            </div>` : ''}

          ${e.recovery ? `
            <div class="cred-row">
              <div class="cred-info">
                <div class="cred-label">${t('recoveryRowLabel')}</div>
                <div class="cred-value mono" style="white-space:pre-wrap;font-size:12px;">${isRecRevealed ? escapeHtml(e.recovery) : '•••• ••••  •••• ••••'}</div>
              </div>
              <div class="cred-btns">
                <button type="button" class="mini-icon-btn" data-action="toggle-rec" data-id="${escapeHtml(e.id)}" aria-label="Toggle recovery">
                  ${isRecRevealed
                    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
                    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'}
                </button>
                <button type="button" class="btn btn-secondary btn-sm" data-action="copy-rec" data-id="${escapeHtml(e.id)}">${t('copy')}</button>
              </div>
            </div>` : ''}

          ${e.notes ? `<p class="card-notes">${escapeHtml(e.notes)}</p>` : ''}

          ${isTrashView ? `
            <div class="trash-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-action="restore" data-id="${escapeHtml(e.id)}">↩ ${t('restoreBtn')}</button>
              <button type="button" class="btn btn-danger btn-sm" data-action="perm-delete" data-id="${escapeHtml(e.id)}">${t('deleteForeverBtn')}</button>
            </div>` : ''}
        </article>
      `;
    }).join('');

    tickTotpCodes();
  }

  // --- Events ---
  el('authThemeBtn').addEventListener('click', toggleTheme);
  el('themeToggleBtn').addEventListener('click', toggleTheme);
  el('authLangBtn').addEventListener('click', toggleLanguage);
  el('headerLangBtn').addEventListener('click', toggleLanguage);
  el('authInstallBtn').addEventListener('click', triggerInstall);
  el('headerInstallBtn').addEventListener('click', triggerInstall);
  el('bioUnlockBtn').addEventListener('click', unlockWithBiometric);
  el('enableBioBtn').addEventListener('click', enableBiometric);
  el('disableBioBtn').addEventListener('click', () => {
    localStorage.removeItem(BIO_KEY);
    refreshBioUI();
    showToast('Fingerprint lock band ho gaya.');
  });

  el('saveCustomNameBtn').addEventListener('click', () => {
    const val = el('customNameInput').value.trim();
    if (val) localStorage.setItem(NAME_KEY, val);
    else localStorage.removeItem(NAME_KEY);
    applyAppName();
    showToast('App ka naam save ho gaya!');
  });

  el('accentSwatches').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-accent-choice]');
    if (!btn) return;
    localStorage.setItem(ACCENT_KEY, btn.dataset.accentChoice);
    applyThemeAndAccent();
  });

  el('dismissIosHint').addEventListener('click', () => {
    localStorage.setItem(IOS_HINT_KEY, '1');
    el('iosInstallHint').classList.add('hidden');
  });

  document.querySelectorAll('[data-toggle-input]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const inp = el(btn.dataset.toggleInput);
      inp.type = inp.type === 'password' ? 'text' : 'password';
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  ['entryModal', 'generatorModal', 'settingsModal', 'restoreModal', 'deleteModal'].forEach((id) => {
    el(id).addEventListener('click', (ev) => { if (ev.target === el(id)) closeModal(id); });
  });

  el('setupPassword').addEventListener('input', () => updateStrengthUI('setupPassword', 'setupStrengthBar', 'setupStrengthLabel'));
  el('entryPassword').addEventListener('input', () => updateStrengthUI('entryPassword', 'entryStrengthBar', 'entryStrengthLabel'));

  el('setupForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const pw = el('setupPassword').value;
    const confirmPw = el('setupConfirm').value;
    const err = el('setupError');
    err.classList.add('hidden');
    if (pw.length < 6) { err.textContent = 'Master Password kam az kam 6 characters ka ho.'; err.classList.remove('hidden'); return; }
    if (pw !== confirmPw) { err.textContent = 'Dono passwords ek jaise nahi hain.'; err.classList.remove('hidden'); return; }
    const btn = el('setupBtn');
    btn.disabled = true;
    try {
      const saltBytes = crypto.getRandomValues(new Uint8Array(16));
      state.saltB64 = bufToB64(saltBytes);
      state.key = await deriveKey(pw, saltBytes, true);
      state.entries = [];
      await persistVault();
      el('setupPassword').value = '';
      el('setupConfirm').value = '';
      showVaultScreen();
      showToast('Tijori tayyar hai!');
    } catch (ex) {
      err.textContent = 'Error: ' + (ex.message || 'Setup nahi ho saka.');
      err.classList.remove('hidden');
    } finally { btn.disabled = false; }
  });

  el('unlockForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const pw = el('unlockPassword').value;
    const err = el('unlockError');
    err.classList.add('hidden');
    const bundle = loadBundle();
    if (!bundle) { showAuthScreen(); return; }
    const btn = el('unlockBtn');
    btn.disabled = true;
    try {
      const res = await decryptVault(bundle, pw);
      state.key = res.key;
      state.saltB64 = res.saltB64;
      state.entries = res.entries;
      if (purgeExpiredTrash()) await persistVault();
      el('unlockPassword').value = '';
      showVaultScreen();
    } catch {
      err.textContent = 'Master Password ghalat hai. Dobara koshish karein.';
      err.classList.remove('hidden');
    } finally { btn.disabled = false; }
  });

  el('resetVaultBtn').addEventListener('click', () => {
    if (confirm('Kya aap poora vault reset karna chahte hain? Saare saved emails delete ho jayenge!')) {
      if (confirm('Aakhri tasdeeq: Purana data wapas nahi milega. Jari rakhein?')) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(BIO_KEY);
        showAuthScreen();
        showToast('Vault reset ho gaya.');
      }
    }
  });

  el('lockBtn').addEventListener('click', () => lockVault('Tijori lock ho gayi.'));

  function openAddModal() {
    el('entryModalTitle').textContent = t('addModalTitle');
    el('entryId').value = '';
    el('entryForm').reset();
    el('entryPassword').type = 'password';
    el('securityDetails').open = false;
    el('presetChips').classList.remove('hidden');
    updateStrengthUI('entryPassword', 'entryStrengthBar', 'entryStrengthLabel');
    openModal('entryModal');
    setTimeout(() => el('entryTitle').focus(), 60);
  }

  function openEditModal(id) {
    const entry = state.entries.find((x) => x.id === id);
    if (!entry) return;
    el('entryModalTitle').textContent = t('editModalTitle');
    el('entryId').value = entry.id;
    el('entryTitle').value = entry.title || '';
    el('entryCategory').value = entry.category || 'Email';
    el('entryEmail').value = entry.email || '';
    el('entryPassword').value = entry.password || '';
    el('entryPassword').type = 'password';
    el('entryTotp').value = entry.totp || '';
    el('entryRecovery').value = entry.recovery || '';
    el('entryUrl').value = entry.url || '';
    el('entryNotes').value = entry.notes || '';
    el('entryFavorite').checked = !!entry.favorite;
    el('securityDetails').open = !!(entry.totp || entry.recovery);
    el('presetChips').classList.add('hidden');
    updateStrengthUI('entryPassword', 'entryStrengthBar', 'entryStrengthLabel');
    openModal('entryModal');
  }

  el('fabAddBtn').addEventListener('click', openAddModal);
  el('emptyAddBtn').addEventListener('click', openAddModal);

  el('smartPasteBtn').addEventListener('click', async () => {
    let text = '';
    try {
      if (navigator.clipboard && navigator.clipboard.readText) text = await navigator.clipboard.readText();
    } catch {}
    if (!text) text = window.prompt('Email, password ya website link yahan paste karein:') || '';
    if (!text.trim()) return;
    applyParsedToForm(parseSnippet(text));
    showToast('Smart Paste complete!');
  });

  el('presetChips').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-preset]');
    if (!btn) return;
    const [title, cat, url] = btn.dataset.preset.split('|');
    el('entryTitle').value = title;
    el('entryCategory').value = cat;
    el('entryUrl').value = url;
    el('entryEmail').focus();
  });

  el('inlineGenerateBtn').addEventListener('click', () => {
    el('entryPassword').value = generatePassword(16);
    el('entryPassword').type = 'text';
    updateStrengthUI('entryPassword', 'entryStrengthBar', 'entryStrengthLabel');
    showToast('Mazboot password ban gaya!');
  });

  el('entryForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const id = el('entryId').value;
    const existing = id ? state.entries.find((x) => x.id === id) : null;
    const entryData = {
      id: id || (crypto.randomUUID ? crypto.randomUUID() : 'id_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8)),
      title: el('entryTitle').value.trim(),
      category: el('entryCategory').value,
      email: el('entryEmail').value.trim(),
      password: el('entryPassword').value,
      totp: el('entryTotp').value.trim(),
      recovery: el('entryRecovery').value.trim(),
      url: el('entryUrl').value.trim(),
      notes: el('entryNotes').value.trim(),
      favorite: el('entryFavorite').checked,
      deletedAt: existing ? existing.deletedAt || null : null,
      updatedAt: Date.now()
    };
    if (id) {
      const idx = state.entries.findIndex((x) => x.id === id);
      if (idx >= 0) state.entries[idx] = entryData;
    } else {
      state.entries.unshift(entryData);
    }
    await persistVault();
    closeModal('entryModal');
    renderVault();
    showToast(id ? 'Account update ho gaya!' : 'Email & password save ho gaya!');
  });

  el('entriesGrid').addEventListener('click', async (ev) => {
    const btn = ev.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    const entry = state.entries.find((x) => x.id === id);
    if (!entry) return;

    if (action === 'copy-email') copyText(entry.email, 'Email');
    else if (action === 'copy-pw') copyText(entry.password, 'Password');
    else if (action === 'copy-rec') copyText(entry.recovery, 'Recovery codes');
    else if (action === 'copy-totp') {
      const res = await generateTotp(entry.totp);
      if (res) copyText(res.code, '2FA OTP');
      else showToast('2FA secret invalid hai.', 'error');
    } else if (action === 'toggle-pw') {
      state.revealedIds.has(id) ? state.revealedIds.delete(id) : state.revealedIds.add(id);
      renderVault();
    } else if (action === 'toggle-rec') {
      state.revealedRecoveryIds.has(id) ? state.revealedRecoveryIds.delete(id) : state.revealedRecoveryIds.add(id);
      renderVault();
    } else if (action === 'fav') {
      entry.favorite = !entry.favorite;
      await persistVault();
      renderVault();
    } else if (action === 'edit') {
      openEditModal(id);
    } else if (action === 'delete') {
      state.pendingDelete = { id, permanent: false };
      el('deleteModalTitle').textContent = t('trashConfirmTitle');
      el('deleteModalDesc').textContent = `${entry.title} (${entry.email}) — 30 din Trash mein rahega.`;
      el('confirmDeleteBtn').textContent = t('trashConfirmBtn');
      openModal('deleteModal');
    } else if (action === 'restore') {
      entry.deletedAt = null;
      await persistVault();
      renderVault();
      showToast('Account restore ho gaya!');
    } else if (action === 'perm-delete') {
      state.pendingDelete = { id, permanent: true };
      el('deleteModalTitle').textContent = t('permConfirmTitle');
      el('deleteModalDesc').textContent = `${entry.title} (${entry.email})`;
      el('confirmDeleteBtn').textContent = t('permConfirmBtn');
      openModal('deleteModal');
    }
  });

  el('confirmDeleteBtn').addEventListener('click', async () => {
    if (!state.pendingDelete) return;
    const { id, permanent } = state.pendingDelete;
    if (permanent) {
      state.entries = state.entries.filter((x) => x.id !== id);
      state.revealedIds.delete(id);
      state.revealedRecoveryIds.delete(id);
      showToast('Hamesha ke liye delete ho gaya.');
    } else {
      const target = state.entries.find((x) => x.id === id);
      if (target) target.deletedAt = Date.now();
      showToast('Trash mein bhej diya gaya.');
    }
    state.pendingDelete = null;
    await persistVault();
    closeModal('deleteModal');
    renderVault();
  });

  el('emptyTrashBtn').addEventListener('click', async () => {
    if (confirm('Trash ke saare accounts hamesha ke liye delete kar dein?')) {
      state.entries = state.entries.filter((x) => !x.deletedAt);
      await persistVault();
      renderVault();
      showToast('Trash khali ho gaya.');
    }
  });

  el('searchInput').addEventListener('input', (ev) => { state.search = ev.target.value; renderVault(); });
  el('sortSelect').addEventListener('change', (ev) => { state.sort = ev.target.value; renderVault(); });

  el('categoryTabs').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-cat]');
    if (!btn) return;
    state.activeCategory = btn.dataset.cat;
    state.issueFilter = null;
    renderVault();
  });

  document.querySelectorAll('[data-quick-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.quickFilter;
      if (f === 'all') { state.issueFilter = null; state.activeCategory = 'All'; }
      else {
        state.issueFilter = state.issueFilter === f ? null : f;
        if (state.activeCategory === 'Trash') state.activeCategory = 'All';
      }
      renderVault();
    });
  });

  el('clearIssueFilter').addEventListener('click', () => { state.issueFilter = null; renderVault(); });

  function refreshGen() {
    const len = parseInt(el('genLength').value, 10);
    el('genLengthLabel').textContent = len;
    el('genOutput').textContent = generatePassword(len, {
      upper: el('genUpper').checked, lower: el('genLower').checked,
      numbers: el('genNumbers').checked, symbols: el('genSymbols').checked
    });
  }
  el('openGeneratorBtn').addEventListener('click', () => { refreshGen(); openModal('generatorModal'); });
  ['genLength', 'genUpper', 'genLower', 'genNumbers', 'genSymbols'].forEach((id) => el(id).addEventListener('input', refreshGen));
  el('genRefreshBtn').addEventListener('click', refreshGen);
  el('genCopyBtn').addEventListener('click', () => copyText(el('genOutput').textContent, 'Generated password'));

  el('openSettingsBtn').addEventListener('click', () => {
    el('changePwError').classList.add('hidden');
    el('changePwForm').reset();
    el('customNameInput').value = localStorage.getItem(NAME_KEY) || '';
    refreshBioUI();
    openModal('settingsModal');
  });

  el('exportBackupBtn').addEventListener('click', () => {
    const bundle = loadBundle();
    if (!bundle) return;
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `email-password-tijori-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
    showToast('Encrypted backup download ho gaya!');
  });

  ['setupRestoreTrigger', 'unlockRestoreTrigger', 'settingsRestoreTrigger'].forEach((id) => {
    el(id).addEventListener('click', () => { el('backupFileInput').value = ''; el('backupFileInput').click(); });
  });

  el('backupFileInput').addEventListener('change', async (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    try {
      const bundle = JSON.parse(await file.text());
      if (!bundle || !bundle.salt || !bundle.iv || !bundle.data) throw new Error('Invalid');
      state.pendingRestoreBundle = bundle;
      el('restoreFileName').textContent = file.name;
      el('restorePassword').value = '';
      el('restoreError').classList.add('hidden');
      closeModal('settingsModal');
      openModal('restoreModal');
    } catch { showToast('Ye valid Tijori backup file nahi hai.', 'error'); }
  });

  el('restoreForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const bundle = state.pendingRestoreBundle;
    const pw = el('restorePassword').value;
    const err = el('restoreError');
    err.classList.add('hidden');
    if (!bundle) return;
    try {
      const res = await decryptVault(bundle, pw);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bundle));
      localStorage.removeItem(BIO_KEY); // force re-enroll after restore
      state.key = res.key;
      state.saltB64 = res.saltB64;
      state.entries = res.entries;
      state.pendingRestoreBundle = null;
      closeModal('restoreModal');
      showVaultScreen();
      showToast(`${res.entries.filter((x) => !x.deletedAt).length} accounts restore ho gaye!`);
    } catch { err.textContent = 'Backup password ghalat hai.'; err.classList.remove('hidden'); }
  });

  el('importCsvTrigger').addEventListener('click', () => { el('csvFileInput').value = ''; el('csvFileInput').click(); });
  el('csvFileInput').addEventListener('change', async (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    await importCsvText(await file.text());
  });

  el('changePwForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const curr = el('currentMasterPw').value;
    const next = el('newMasterPw').value;
    const confirmPw = el('confirmNewMasterPw').value;
    const err = el('changePwError');
    err.classList.add('hidden');
    if (next.length < 6) { err.textContent = 'Naya password kam az kam 6 characters ka ho.'; err.classList.remove('hidden'); return; }
    if (next !== confirmPw) { err.textContent = 'Naye passwords match nahi kar rahe.'; err.classList.remove('hidden'); return; }
    try {
      const bundle = loadBundle();
      await decryptVault(bundle, curr);
      const newSaltBytes = crypto.getRandomValues(new Uint8Array(16));
      state.saltB64 = bufToB64(newSaltBytes);
      state.key = await deriveKey(next, newSaltBytes, true);
      await persistVault();
      localStorage.removeItem(BIO_KEY);
      el('changePwForm').reset();
      closeModal('settingsModal');
      showToast('Master Password update ho gaya! Fingerprint dobara enable karein.');
    } catch { err.textContent = 'Maujooda Master Password ghalat hai.'; err.classList.remove('hidden'); }
  });

  // Init
  captureShareTarget();
  applyThemeAndAccent();
  applyLanguage();
  showAuthScreen();
})();
