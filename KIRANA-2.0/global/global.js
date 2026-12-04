/* ============================================================
   KIRANA 2.0 - GLOBAL HELPERS
   Load this AFTER global.css in <head>, or at end of <body>.
   ============================================================ */
(function (window, document) {
  "use strict";

  // ---------- STORAGE KEYS (single source of truth) ----------
  var KEYS = {
    SESSION: "kc_session",
    USERS: "kc_users",
    SHOPS: "kc_shops",
    ORDERS: "kc_orders",
    CART: "kc_cart",
    KHATA: "kc_khata",
    TICKETS: "kc_tickets",
    ADDRESSES: function (uid) { return "kc_addresses_" + uid; },
    SETTINGS: function (uid) { return "kc_settings_" + uid; }
  };

  // ---------- SAFE STORAGE ----------
  function safeGet(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }
  function safeSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error("[KC] Storage write failed:", e);
      return false;
    }
  }
  function safeRemove(key) {
    try { localStorage.removeItem(key); } catch (e) {}
  }

  // ---------- FORMATTERS ----------
  function formatINR(n) {
    var num = Number(n);
    if (isNaN(num)) return "₹0";
    return "₹" + num.toLocaleString("en-IN");
  }

  function formatDate(iso, opts) {
    if (!iso) return "-";
    try {
      return new Date(iso).toLocaleDateString("en-IN",
        opts || { day: "numeric", month: "short", year: "numeric" });
    } catch (e) { return "-"; }
  }

  function formatTime(iso) {
    if (!iso) return "-";
    try {
      return new Date(iso).toLocaleString("en-IN",
        { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
    } catch (e) { return "-"; }
  }

  function timeAgo(iso) {
    if (!iso) return "-";
    var diff = (Date.now() - new Date(iso).getTime()) / 1000;
    if (diff < 60) return "just now";
    if (diff < 3600) return Math.floor(diff / 60) + "m ago";
    if (diff < 86400) return Math.floor(diff / 3600) + "h ago";
    if (diff < 604800) return Math.floor(diff / 86400) + "d ago";
    return formatDate(iso);
  }

  function initials(name) {
    if (!name) return "??";
    var parts = String(name).trim().split(/\s+/);
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function escapeHTML(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function daysAgoISO(days) {
    var dt = new Date();
    dt.setDate(dt.getDate() - days);
    return dt.toISOString();
  }

  function uid(prefix) {
    return (prefix || "id") + "_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
  }

  // ---------- SESSION ----------
  function getSession() {
    return safeGet(KEYS.SESSION, null);
  }

  function getCurrentUser() {
    var s = getSession();
    if (!s || !s.userId) return null;
    var users = safeGet(KEYS.USERS, []);
    return users.find(function (u) { return u.id === s.userId; }) || null;
  }

  function setSession(session) {
    if (!session) { safeRemove(KEYS.SESSION); return; }
    safeSet(KEYS.SESSION, session);
  }

  function logout(redirectPath) {
    safeRemove(KEYS.SESSION);
    window.location.href = redirectPath || "../auth/login.html";
  }

  /**
   * Guard a page by role.
   * @param {string|string[]} allowedRoles - e.g. "admin" or ["customer","admin"]
   * @param {string} loginPath - where to redirect if not allowed
   * @returns {boolean} true if allowed, false if redirected
   */
  function requireRole(allowedRoles, loginPath) {
    var session = getSession();
    if (!session || !session.role) {
      window.location.href = loginPath || "../auth/login.html";
      return false;
    }
    var roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    if (roles.indexOf(session.role) === -1) {
      window.location.href = loginPath || "../auth/login.html";
      return false;
    }
    return true;
  }

  // ---------- TOAST ----------
  var toastTimer = null;
  function toast(message, type, duration) {
    var el = document.getElementById("kcToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "kcToast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.className = "toast show" + (type ? " " + type : "");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.className = "toast" + (type ? " " + type : "");
    }, duration || 2800);
  }

  // ---------- MOBILE SIDEBAR ----------
  function setupMobileSidebar(opts) {
    opts = opts || {};
    var menuBtn = document.getElementById(opts.menuBtnId || "menuBtn");
    var sidebar = document.getElementById(opts.sidebarId || "sidebar");
    var backdrop = document.getElementById(opts.backdropId || "backdrop");
    if (!menuBtn || !sidebar || !backdrop) return;

    function open() {
      sidebar.classList.add("open");
      backdrop.classList.add("show");
    }
    function close() {
      sidebar.classList.remove("open");
      backdrop.classList.remove("show");
    }
    menuBtn.addEventListener("click", function () {
      if (sidebar.classList.contains("open")) close(); else open();
    });
    backdrop.addEventListener("click", close);
    return { open: open, close: close };
  }

  // ---------- CART ----------
  function getCart() {
    return safeGet(KEYS.CART, []);
  }
  function saveCart(cart) {
    return safeSet(KEYS.CART, cart || []);
  }
  function cartCount() {
    return getCart().reduce(function (sum, item) {
      return sum + Number(item.quantity || 0);
    }, 0);
  }
  function updateCartBadge(elId) {
    var el = document.getElementById(elId || "cartCount");
    if (el) el.textContent = cartCount();
  }
  function addToCart(product) {
    // product: { productId, name, price, shopId, quantity? }
    if (!product || !product.productId) return false;
    var cart = getCart();
    var existing = cart.find(function (x) { return x.productId === product.productId; });
    if (existing) {
      existing.quantity = Number(existing.quantity || 1) + Number(product.quantity || 1);
    } else {
      cart.push({
        productId: product.productId,
        name: product.name || "",
        price: Number(product.price || 0),
        shopId: product.shopId || "",
        quantity: Number(product.quantity || 1)
      });
    }
    saveCart(cart);
    return true;
  }

  // ---------- MISC ----------
  /**
   * Format names for avatar e.g. "Ankit Pal" -> "AP"
   * (kept here so it's discoverable)
   */
  function avatarHTML(name, extraClass) {
    return '<div class="avatar-circle ' + (extraClass || "") + '">' + initials(name) + '</div>';
  }

  /**
   * Debounce helper (search inputs, resize, etc.)
   */
  function debounce(fn, wait) {
    var t;
    return function () {
      var ctx = this, args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, wait || 250);
    };
  }

  // ---------- EXPORT ----------
  window.KC = {
    // Storage keys
    KEYS: KEYS,
    // Storage helpers
    get: safeGet,
    set: safeSet,
    remove: safeRemove,
    // Formatters
    formatINR: formatINR,
    formatDate: formatDate,
    formatTime: formatTime,
    timeAgo: timeAgo,
    initials: initials,
    escapeHTML: escapeHTML,
    daysAgoISO: daysAgoISO,
    uid: uid,
    debounce: debounce,
    // Session
    getSession: getSession,
    getCurrentUser: getCurrentUser,
    setSession: setSession,
    logout: logout,
    requireRole: requireRole,
    // UI
    toast: toast,
    setupMobileSidebar: setupMobileSidebar,
    avatarHTML: avatarHTML,
    // Cart
    getCart: getCart,
    saveCart: saveCart,
    cartCount: cartCount,
    updateCartBadge: updateCartBadge,
    addToCart: addToCart
  };

})(window, document);