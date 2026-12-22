(function () {
  'use strict';

  const STORAGE_KEY = 'tijori_encrypted_vault_v1';
  const THEME_KEY = 'tijori_theme';
  const IOS_HINT_KEY = 'tijori_ios_hint_dismissed';
  const PBKDF2_ITERATIONS = 200000;
  const AUTO_LOCK_MS = 5 * 60 * 1000;
  const CATEGORIES = ['All', 'Favorites', 'Email', 'Social', 'Work', 'Shopping', 'Finance', 'Other'];
  const CATEGORY_LABELS = {
    All: 'Sab',
    Favorites: '★ Favorites',
    Email: 'Email',
    Social: 'Social',
    Work: 'Work',
    Shopping: 'Shopping',
    Finance: 'Finance',
    Other: 'Other'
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
    revealedIds: new Set(),
    pendingDeleteId: null,
    pendingRestoreBundle: null,
    lastActivity: Date.now(),
    autoLockTimer: null,
    deferredInstallPrompt: null
  };

  const el = (id) => document.getElementById(id);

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
    }, 2300);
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

  // --- Theme ---
  function getEffectiveTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = el('themeColorMeta');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0c1413' : '#0f766e');
    const icon = theme === 'dark' ? SUN_SVG : MOON_SVG;
    if (el('authThemeBtn')) el('authThemeBtn').innerHTML = icon;
    if (el('themeToggleBtn')) el('themeToggleBtn').innerHTML = icon;
  }

  function toggleTheme() {
    const next = getEffectiveTheme() === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  }

  // --- PWA Install & Service Worker ---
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
    showToast('Tijori app phone mein install ho gaya!');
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

  function checkIosHint() {
    if (isIos() && !isStandalone() && !localStorage.getItem(IOS_HINT_KEY)) {
      el('iosInstallHint').classList.remove('hidden');
    }
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // --- Crypto (PBKDF2-SHA256 + AES-GCM-256) ---
  async function deriveKey(password, saltBytes) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );
    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: saltBytes,
        iterations: PBKDF2_ITERATIONS,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function encryptVault(entries, key, saltB64) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const enc = new TextEncoder();
    const payload = JSON.stringify({ v: 1, entries });
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(payload));
    return {
      v: 1,
      alg: 'AES-GCM-256',
      kdf: 'PBKDF2-SHA256',
      iter: PBKDF2_ITERATIONS,
      salt: saltB64,
      iv: bufToB64(iv),
      data: bufToB64(ct),
      updatedAt: new Date().toISOString()
    };
  }

  async function decryptVault(bundle, password) {
    const saltBytes = b64ToBuf(bundle.salt);
    const ivBytes = b64ToBuf(bundle.iv);
    const ctBytes = b64ToBuf(bundle.data);
    const key = await deriveKey(password, saltBytes);
    const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ivBytes }, key, ctBytes);
    const dec = new TextDecoder();
    const parsed = JSON.parse(dec.decode(plainBuf));
    return { key, saltB64: bundle.salt, entries: Array.isArray(parsed.entries) ? parsed.entries : [] };
  }

  function loadBundle() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const b = JSON.parse(raw);
      if (!b || !b.salt || !b.iv || !b.data) return null;
      return b;
    } catch {
      return null;
    }
  }

  async function persistVault() {
    if (!state.key || !state.saltB64) return;
    const bundle = await encryptVault(state.entries, state.key, state.saltB64);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bundle));
  }

  // --- Password Strength & Generator ---
  function evaluateStrength(pw) {
    if (!pw) return { score: 0, label: '—', color: 'var(--border)' };
    let pts = 0;
    if (pw.length >= 6) pts += 1;
    if (pw.length >= 10) pts += 1;
    if (pw.length >= 14) pts += 1;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) pts += 1;
    if (/\d/.test(pw)) pts += 1;
    if (/[^A-Za-z0-9]/.test(pw)) pts += 1;

    if (pts <= 2) return { score: 1, label: 'Kamzor', color: 'var(--error)' };
    if (pts <= 3) return { score: 2, label: 'Theek', color: 'var(--warning)' };
    if (pts <= 4) return { score: 3, label: 'Achha', color: 'var(--primary)' };
    return { score: 4, label: 'Mazboot', color: 'var(--success)' };
  }

  function updateStrengthUI(inputId, barId, labelId) {
    const pw = el(inputId).value;
    const res = evaluateStrength(pw);
    el(barId).style.width = `${(res.score / 4) * 100}%`;
    el(barId).style.backgroundColor = res.color;
    el(labelId).textContent = res.label;
    el(labelId).style.color = pw ? res.color : 'var(--text-muted)';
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
    for (let i = 0; i < sets.length && i < len; i++) {
      chars.push(sets[i][arr[i] % sets[i].length]);
    }
    for (let i = chars.length; i < len; i++) {
      chars.push(pool[arr[i] % pool.length]);
    }
    const shuf = new Uint32Array(chars.length);
    crypto.getRandomValues(shuf);
    for (let i = chars.length - 1; i > 0; i--) {
      const j = shuf[i] % (i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
  }

  function getPasswordCounts() {
    const map = new Map();
    for (const e of state.entries) {
      map.set(e.password, (map.get(e.password) || 0) + 1);
    }
    return map;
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
    if (!hasWebCrypto()) {
      el('cryptoWarning').classList.remove('hidden');
      el('setupBtn').disabled = true;
      el('unlockBtn').disabled = true;
    }
  }

  function showVaultScreen() {
    el('authScreen').classList.add('hidden');
    el('vaultScreen').classList.remove('hidden');
    checkIosHint();
    state.lastActivity = Date.now();
    startAutoLock();
    renderVault();
  }

  function lockVault(reason) {
    state.key = null;
    state.saltB64 = null;
    state.entries = [];
    state.revealedIds.clear();
    state.issueFilter = null;
    state.search = '';
    el('searchInput').value = '';
    el('unlockPassword').value = '';
    if (state.autoLockTimer) clearInterval(state.autoLockTimer);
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
    const pwCounts = getPasswordCounts();
    const weakSet = new Set();
    const reusedSet = new Set();

    for (const e of state.entries) {
      if (evaluateStrength(e.password).score <= 1) weakSet.add(e.id);
      if ((pwCounts.get(e.password) || 0) > 1) reusedSet.add(e.id);
    }

    el('statTotal').textContent = state.entries.length;
    el('statWeak').textContent = weakSet.size;
    el('statReused').textContent = reusedSet.size;

    el('categoryTabs').innerHTML = CATEGORIES.map((cat) => {
      let count = 0;
      if (cat === 'All') count = state.entries.length;
      else if (cat === 'Favorites') count = state.entries.filter((e) => e.favorite).length;
      else count = state.entries.filter((e) => e.category === cat).length;
      const active = state.activeCategory === cat && !state.issueFilter;
      return `<button type="button" class="tab-pill${active ? ' active' : ''}" data-cat="${cat}">${CATEGORY_LABELS[cat]}<span>${count}</span></button>`;
    }).join('');

    const issueBanner = el('issueFilterBanner');
    if (state.issueFilter) {
      issueBanner.classList.remove('hidden');
      el('issueFilterText').textContent = state.issueFilter === 'weak'
        ? `Kamzor passwords (${weakSet.size})`
        : `Same / reused passwords (${reusedSet.size})`;
    } else {
      issueBanner.classList.add('hidden');
    }

    const q = state.search.trim().toLowerCase();
    const filtered = state.entries
      .filter((e) => {
        if (state.issueFilter === 'weak' && !weakSet.has(e.id)) return false;
        if (state.issueFilter === 'reused' && !reusedSet.has(e.id)) return false;
        if (!state.issueFilter) {
          if (state.activeCategory === 'Favorites' && !e.favorite) return false;
          else if (state.activeCategory !== 'All' && state.activeCategory !== 'Favorites' && e.category !== state.activeCategory) return false;
        }
        if (!q) return true;
        return (
          (e.title || '').toLowerCase().includes(q) ||
          (e.email || '').toLowerCase().includes(q) ||
          (e.category || '').toLowerCase().includes(q) ||
          (e.notes || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (!!b.favorite !== !!a.favorite) return b.favorite ? 1 : -1;
        return (b.updatedAt || 0) - (a.updatedAt || 0);
      });

    const grid = el('entriesGrid');
    const empty = el('emptyState');

    if (filtered.length === 0) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      if (state.entries.length === 0) {
        el('emptyTitle').textContent = 'Abhi koi email save nahi hai';
        el('emptyDesc').textContent = 'Apna pehla Gmail, Facebook, Office ya koi bhi email aur password mehfooz tarike se add karein.';
        el('emptyAddBtn').classList.remove('hidden');
      } else {
        el('emptyTitle').textContent = 'Koi result nahi mila';
        el('emptyDesc').textContent = 'Search ya category filter change karke dobara dekhein.';
        el('emptyAddBtn').classList.add('hidden');
      }
      return;
    }

    empty.classList.add('hidden');

    grid.innerHTML = filtered.map((e) => {
      const isRevealed = state.revealedIds.has(e.id);
      const initial = (e.title || e.email || '?').trim().charAt(0).toUpperCase();
      const isWeak = weakSet.has(e.id);
      const isReused = reusedSet.has(e.id);
      const safeUrl = e.url && /^https?:\/\//i.test(e.url) ? e.url : '';
      const masked = '•'.repeat(Math.min(Math.max(e.password.length, 8), 16));

      return `
        <article class="entry-card animate-in">
          <div class="card-head">
            <div class="card-title-group">
              <div class="avatar">${escapeHtml(initial)}</div>
              <div class="card-meta">
                <div class="card-title-row">
                  <h3 class="card-title">${escapeHtml(e.title)}</h3>
                  <span class="badge">${escapeHtml(e.category)}</span>
                  ${isWeak ? '<span class="badge badge-warn">Kamzor</span>' : ''}
                  ${isReused ? '<span class="badge badge-err">Reused</span>' : ''}
                </div>
                ${safeUrl ? `<a class="card-url" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(safeUrl.replace(/^https?:\/\//i, ''))}</a>` : ''}
              </div>
            </div>
            <div class="card-actions">
              <button type="button" class="icon-btn${e.favorite ? ' fav-active' : ''}" data-action="fav" data-id="${escapeHtml(e.id)}" title="Favorite" aria-label="Favorite">
                <svg viewBox="0 0 24 24" fill="${e.favorite ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              </button>
              <button type="button" class="icon-btn" data-action="edit" data-id="${escapeHtml(e.id)}" title="Edit" aria-label="Edit">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button type="button" class="icon-btn delete-btn" data-action="delete" data-id="${escapeHtml(e.id)}" title="Delete" aria-label="Delete">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
              </button>
            </div>
          </div>

          <div class="cred-row">
            <div class="cred-info">
              <div class="cred-label">Email / Username</div>
              <div class="cred-value">${escapeHtml(e.email)}</div>
            </div>
            <div class="cred-btns">
              <button type="button" class="btn btn-secondary btn-sm" data-action="copy-email" data-id="${escapeHtml(e.id)}">Copy</button>
            </div>
          </div>

          <div class="cred-row">
            <div class="cred-info">
              <div class="cred-label">Password</div>
              <div class="cred-value mono">${isRevealed ? escapeHtml(e.password) : masked}</div>
            </div>
            <div class="cred-btns">
              <button type="button" class="mini-icon-btn" data-action="toggle-pw" data-id="${escapeHtml(e.id)}" aria-label="${isRevealed ? 'Password chhupayein' : 'Password dikhayein'}">
                ${isRevealed
                  ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
                  : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'}
              </button>
              <button type="button" class="btn btn-primary btn-sm" data-action="copy-pw" data-id="${escapeHtml(e.id)}">Copy</button>
            </div>
          </div>

          ${e.notes ? `<p class="card-notes">${escapeHtml(e.notes)}</p>` : ''}
        </article>
      `;
    }).join('');
  }

  // --- Events ---
  el('authThemeBtn').addEventListener('click', toggleTheme);
  el('themeToggleBtn').addEventListener('click', toggleTheme);
  el('authInstallBtn').addEventListener('click', triggerInstall);
  el('headerInstallBtn').addEventListener('click', triggerInstall);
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

    if (pw.length < 6) {
      err.textContent = 'Master Password kam az kam 6 characters ka hona chahiye.';
      err.classList.remove('hidden');
      return;
    }
    if (pw !== confirmPw) {
      err.textContent = 'Dono passwords ek jaise nahi hain.';
      err.classList.remove('hidden');
      return;
    }

    const btn = el('setupBtn');
    btn.disabled = true;
    btn.textContent = 'Encrypt ho raha hai...';
    try {
      const saltBytes = crypto.getRandomValues(new Uint8Array(16));
      const saltB64 = bufToB64(saltBytes);
      state.key = await deriveKey(pw, saltBytes);
      state.saltB64 = saltB64;
      state.entries = [];
      await persistVault();
      el('setupPassword').value = '';
      el('setupConfirm').value = '';
      showVaultScreen();
      showToast('Tijori tayyar hai!');
    } catch (ex) {
      err.textContent = 'Error: ' + (ex.message || 'Setup nahi ho saka.');
      err.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Tijori Banayein aur Kholein';
    }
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
    btn.textContent = 'Khol rahe hain...';
    try {
      const res = await decryptVault(bundle, pw);
      state.key = res.key;
      state.saltB64 = res.saltB64;
      state.entries = res.entries;
      el('unlockPassword').value = '';
      showVaultScreen();
    } catch {
      err.textContent = 'Master Password ghalat hai. Dobara koshish karein.';
      err.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Tijori Kholein';
    }
  });

  el('resetVaultBtn').addEventListener('click', () => {
    if (confirm('Kya aap waqai poora vault reset karna chahte hain? Saare saved emails aur passwords delete ho jayenge!')) {
      if (confirm('Aakhri tasdeeq: Reset karne ke baad purana data wapas nahi milega. Jari rakhein?')) {
        localStorage.removeItem(STORAGE_KEY);
        showAuthScreen();
        showToast('Vault reset ho gaya.');
      }
    }
  });

  el('lockBtn').addEventListener('click', () => lockVault('Tijori lock ho gayi.'));

  function openAddModal() {
    el('entryModalTitle').textContent = 'Naya Email Add Karein';
    el('entryId').value = '';
    el('entryForm').reset();
    el('entryPassword').type = 'password';
    el('presetChips').classList.remove('hidden');
    updateStrengthUI('entryPassword', 'entryStrengthBar', 'entryStrengthLabel');
    openModal('entryModal');
    setTimeout(() => el('entryTitle').focus(), 60);
  }

  function openEditModal(id) {
    const entry = state.entries.find((x) => x.id === id);
    if (!entry) return;
    el('entryModalTitle').textContent = 'Account Edit Karein';
    el('entryId').value = entry.id;
    el('entryTitle').value = entry.title || '';
    el('entryCategory').value = entry.category || 'Email';
    el('entryEmail').value = entry.email || '';
    el('entryPassword').value = entry.password || '';
    el('entryPassword').type = 'password';
    el('entryUrl').value = entry.url || '';
    el('entryNotes').value = entry.notes || '';
    el('entryFavorite').checked = !!entry.favorite;
    el('presetChips').classList.add('hidden');
    updateStrengthUI('entryPassword', 'entryStrengthBar', 'entryStrengthLabel');
    openModal('entryModal');
  }

  el('fabAddBtn').addEventListener('click', openAddModal);
  el('emptyAddBtn').addEventListener('click', openAddModal);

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
    const entryData = {
      id: id || (crypto.randomUUID ? crypto.randomUUID() : 'id_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8)),
      title: el('entryTitle').value.trim(),
      category: el('entryCategory').value,
      email: el('entryEmail').value.trim(),
      password: el('entryPassword').value,
      url: el('entryUrl').value.trim(),
      notes: el('entryNotes').value.trim(),
      favorite: el('entryFavorite').checked,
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
    else if (action === 'toggle-pw') {
      if (state.revealedIds.has(id)) state.revealedIds.delete(id);
      else state.revealedIds.add(id);
      renderVault();
    } else if (action === 'fav') {
      entry.favorite = !entry.favorite;
      await persistVault();
      renderVault();
    } else if (action === 'edit') {
      openEditModal(id);
    } else if (action === 'delete') {
      state.pendingDeleteId = id;
      el('deleteTargetName').textContent = `${entry.title} (${entry.email})`;
      openModal('deleteModal');
    }
  });

  el('confirmDeleteBtn').addEventListener('click', async () => {
    if (!state.pendingDeleteId) return;
    state.entries = state.entries.filter((x) => x.id !== state.pendingDeleteId);
    state.revealedIds.delete(state.pendingDeleteId);
    state.pendingDeleteId = null;
    await persistVault();
    closeModal('deleteModal');
    renderVault();
    showToast('Account delete ho gaya.');
  });

  el('searchInput').addEventListener('input', (ev) => {
    state.search = ev.target.value;
    renderVault();
  });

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
      else state.issueFilter = state.issueFilter === f ? null : f;
      renderVault();
    });
  });

  el('clearIssueFilter').addEventListener('click', () => {
    state.issueFilter = null;
    renderVault();
  });

  function refreshGen() {
    const len = parseInt(el('genLength').value, 10);
    el('genLengthLabel').textContent = len;
    el('genOutput').textContent = generatePassword(len, {
      upper: el('genUpper').checked,
      lower: el('genLower').checked,
      numbers: el('genNumbers').checked,
      symbols: el('genSymbols').checked
    });
  }
  el('openGeneratorBtn').addEventListener('click', () => { refreshGen(); openModal('generatorModal'); });
  ['genLength', 'genUpper', 'genLower', 'genNumbers', 'genSymbols'].forEach((id) => el(id).addEventListener('input', refreshGen));
  el('genRefreshBtn').addEventListener('click', refreshGen);
  el('genCopyBtn').addEventListener('click', () => copyText(el('genOutput').textContent, 'Generated password'));

  el('openSettingsBtn').addEventListener('click', () => {
    el('changePwError').classList.add('hidden');
    el('changePwForm').reset();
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
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Encrypted backup download ho gaya!');
  });

  ['setupRestoreTrigger', 'unlockRestoreTrigger', 'settingsRestoreTrigger'].forEach((id) => {
    el(id).addEventListener('click', () => {
      el('backupFileInput').value = '';
      el('backupFileInput').click();
    });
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
    } catch {
      showToast('Ye valid Tijori backup file nahi hai.', 'error');
    }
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
      state.key = res.key;
      state.saltB64 = res.saltB64;
      state.entries = res.entries;
      state.pendingRestoreBundle = null;
      closeModal('restoreModal');
      showVaultScreen();
      showToast(`${res.entries.length} accounts restore ho gaye!`);
    } catch {
      err.textContent = 'Backup password ghalat hai.';
      err.classList.remove('hidden');
    }
  });

  el('changePwForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const curr = el('currentMasterPw').value;
    const next = el('newMasterPw').value;
    const confirmPw = el('confirmNewMasterPw').value;
    const err = el('changePwError');
    err.classList.add('hidden');

    if (next.length < 6) {
      err.textContent = 'Naya password kam az kam 6 characters ka ho.';
      err.classList.remove('hidden');
      return;
    }
    if (next !== confirmPw) {
      err.textContent = 'Naye passwords aapas mein match nahi kar rahe.';
      err.classList.remove('hidden');
      return;
    }
    try {
      const bundle = loadBundle();
      await decryptVault(bundle, curr);
      const newSaltBytes = crypto.getRandomValues(new Uint8Array(16));
      state.saltB64 = bufToB64(newSaltBytes);
      state.key = await deriveKey(next, newSaltBytes);
      await persistVault();
      el('changePwForm').reset();
      closeModal('settingsModal');
      showToast('Master Password update ho gaya!');
    } catch {
      err.textContent = 'Maujooda Master Password ghalat hai.';
      err.classList.remove('hidden');
    }
  });

  // Init
  applyTheme(getEffectiveTheme());
  showAuthScreen();
})();
