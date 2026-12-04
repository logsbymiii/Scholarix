// Auth di sini DISIMULASIKAN di sisi client (localStorage) hanya untuk keperluan
// demo alur Mahasiswa vs Admin sesuai aktor di UCD. BUKAN mekanisme keamanan
// sungguhan (tidak ada hashing/token/server-side session) - cukup buat demo tugas.

const AUTH_KEY = "pb_demo_session";

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY));
  } catch (e) {
    return null;
  }
}

function setSession(session) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(session));
}

function clearSession() {
  localStorage.removeItem(AUTH_KEY);
}

function logout() {
  clearSession();
  window.location.href = resolvePath("login.html");
}

// Resolve path relatif terhadap root (karena ada halaman di subfolder mahasiswa/ & admin/)
function resolvePath(target) {
  const depth = window.location.pathname.split("/").filter(Boolean).length;
  const isSubfolder = window.location.pathname.includes("/mahasiswa/") || window.location.pathname.includes("/admin/");
  return isSubfolder ? `../${target}` : target;
}

// Panggil di awal tiap halaman terproteksi: requireRole("mahasiswa") atau requireRole("admin")
function requireRole(role) {
  const session = getSession();
  if (!session || session.role !== role) {
    window.location.href = resolvePath("login.html");
    return null;
  }
  return session;
}

const ICONS = {
  logo:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3L2 8l10 5 8-4.09V17h2V8L12 3z" fill="#ffffff"/><path d="M6 11.5V16c0 1.657 2.686 3 6 3s6-1.343 6-3v-4.5l-6 3-6-3z" fill="#ffffff" opacity="0.85"/><circle cx="19" cy="6" r="1.4" fill="var(--yellow)"/></svg>',
  dashboard:
    '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
  ajukan:
    '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6"/></svg>',
  riwayat:
    '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>',
  verifikasi:
    '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg>',
  logout:
    '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>',
};

const MENU = {
  mahasiswa: [
    { href: "dashboard.html", label: "Dashboard", key: "dashboard", icon: "dashboard" },
    { href: "ajukan.html", label: "Ajukan Beasiswa", key: "ajukan", icon: "ajukan" },
    { href: "riwayat.html", label: "Riwayat Pengajuan", key: "riwayat", icon: "riwayat" },
  ],
  admin: [{ href: "dashboard.html", label: "Verifikasi & Seleksi", key: "dashboard", icon: "verifikasi" }],
};

function initialsOf(text) {
  return (text || "?").toString().trim().slice(0, 2).toUpperCase();
}

// Render sidebar + topbar ke dalam elemen #appShell. Dipanggil di tiap halaman.
function renderShell({ role, activeKey, title, userName, userRoleLabel }) {
  const menu = MENU[role] || [];
  const menuHtml = menu
    .map(
      (m) => `
        <a href="${m.href}" class="${m.key === activeKey ? "active" : ""}">
          <span class="icn">${ICONS[m.icon] || ""}</span>
          <span>${m.label}</span>
        </a>`
    )
    .join("");

  const roleLabel = userRoleLabel || (role === "admin" ? "Admin Beasiswa" : "Mahasiswa");
  const initials = initialsOf(userName);

  const shell = document.getElementById("appShell");
  shell.innerHTML = `
    <aside class="sidebar">
      <div class="brand">
        <div class="logo-dot">${ICONS.logo}</div>
        <div>
          <strong>Scholarix</strong>
          <small>${role === "admin" ? "Panel Admin" : "Panel Mahasiswa"}</small>
        </div>
      </div>
      <nav>${menuHtml}</nav>
      <div class="bottom-block">
        <div class="user-mini">
          <div class="avatar">${initials}</div>
          <div>
            <div class="uname">${userName}</div>
            <div class="urole">${roleLabel}</div>
          </div>
        </div>
        <button class="logout" id="logoutBtn" type="button">
          <span class="icn" style="background:transparent;width:18px;height:18px;">${ICONS.logout}</span>
          Keluar
        </button>
      </div>
    </aside>
    <div class="main">
      <div class="topbar">
        <h1>${title}</h1>
        <div class="user">
          <div class="avatar">${initials}</div>
          <div>
            <div class="uname">${userName}</div>
            <div class="urole">${roleLabel}</div>
          </div>
        </div>
      </div>
      <div class="content" id="pageContent"></div>
    </div>
  `;
  document.getElementById("logoutBtn").addEventListener("click", logout);
}

function badgeClass(status) {
  if (status === "Menunggu Verifikasi") return "menunggu";
  if (status === "Terverifikasi") return "terverifikasi";
  if (status === "Lulus Seleksi") return "lulus";
  if (status === "Ditolak") return "ditolak";
  return "";
}

// Pop-up (modal) untuk pesan error/sukses. Pakai textContent supaya aman dari injeksi HTML.
function showPopup({ type = "error", title, message }) {
  const lama = document.getElementById("popupOverlay");
  if (lama) lama.remove();

  const isError = type === "error";
  const overlay = document.createElement("div");
  overlay.className = "popup-overlay";
  overlay.id = "popupOverlay";
  overlay.innerHTML = `
    <div class="popup ${isError ? "popup-error" : "popup-success"}" role="alertdialog" aria-modal="true">
      <div class="popup-icon">${isError ? "!" : "&#10003;"}</div>
      <h3 class="popup-title"></h3>
      <p class="popup-message"></p>
      <button type="button" class="primary popup-close">${isError ? "Mengerti" : "OK"}</button>
    </div>
  `;
  overlay.querySelector(".popup-title").textContent = title || (isError ? "Terjadi Kesalahan" : "Berhasil");
  overlay.querySelector(".popup-message").textContent = message || "";

  const tutup = () => overlay.remove();
  overlay.querySelector(".popup-close").addEventListener("click", tutup);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) tutup();
  });
  document.addEventListener(
    "keydown",
    function esc(e) {
      if (e.key === "Escape") {
        tutup();
        document.removeEventListener("keydown", esc);
      }
    }
  );

  document.body.appendChild(overlay);
  overlay.querySelector(".popup-close").focus();
}
