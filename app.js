/* =====================================================================
   SILIMA & ROSTER TERPADU - UPT SMP Negeri Satap 5 Rumbia
   Modul Utama: Auth SSO, Shell & Navigasi, Beranda, Data Siswa/Guru,
   Dokumen Cetak (#sp), Transkrip, Persuratan, Presensi, Pengaturan Terpadu
   ===================================================================== */

/* ---------- 1. Konfigurasi ---------- */
const SB_URL = "https://nzxjrvtmfulpafuabwgm.supabase.co";
const SB_KEY = "sb_publishable_PeKzehl-gecaXoyoCG_g5w_q9t0gimc";
const XLSX_SRC = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
const ADMIN_EMAIL = "smpn.05.rumbia@gmail.com";

const sb = (window.supabase && SB_URL) ? window.supabase.createClient(SB_URL, SB_KEY) : null;
window.sb = sb;

const USERNAME_EMAIL_MAP = {
  "guru": "guru@5rumbia.jpt.id",
  "admin": "smpn.05.rumbia@gmail.com",
  "smpn.05.rumbia": "smpn.05.rumbia@gmail.com"
};

const KODE_DEFAULT = {
  surat_tugas: "400.3.5.8",
  aktif_mengajar: "400.3.5.8",
  aktif_belajar: "400.3.5.6",
  rekomendasi: "400.3.5.9",
  keterangan_lulus: "400.3.11.1"
};

const MAPEL = [
  { k: "pai",   n: "Pendidikan Agama Islam dan Budi Pekerti",  s: "PAI",          x: 5 },
  { k: "pkn",   n: "Pendidikan Pancasila",                      s: "PPKn",         x: 6 },
  { k: "indo",  n: "Bahasa Indonesia",                          s: "B. Indonesia", x: 7 },
  { k: "mtk",   n: "Matematika",                                s: "Matematika",   x: 8 },
  { k: "ipa",   n: "Ilmu Pengetahuan Alam",                     s: "IPA",          x: 9 },
  { k: "ips",   n: "Ilmu Pengetahuan Sosial",                   s: "IPS",          x: 10 },
  { k: "bing",  n: "Bahasa Inggris",                            s: "B. Inggris",   x: 11 },
  { k: "pjok",  n: "Pendidikan Jasmani Olahraga dan Kesehatan", s: "PJOK",         x: 13 },
  { k: "inf",   n: "Informatika",                               s: "Informatika",  x: 14 },
  { k: "sbk",   n: "Seni Budaya",                               s: "Seni Budaya",  x: 12 },
  { k: "mulok", n: "Mulok (Bhs. Makassar)",                     s: "Mulok",        x: 15 }
];

const CFG = {
  siswa: {
    table: "silima_siswa", title: "Data Siswa", conflict: "nisn", filter: "kelas", req: ["nama", "kelas"],
    f: [["nama","Nama"],["nisn","NISN"],["nipd","NIPD"],["jk","JK","sel",["L","P"]],["kelas","Kelas"],
        ["tempat_lahir","Tempat Lahir"],["tanggal_lahir","Tanggal Lahir","date"],["nama_ibu","Nama Ibu"],["sekolah_asal","Sekolah Asal"]],
    show: ["nama", "nisn", "jk", "kelas", "tanggal_lahir", "nama_ibu"]
  },
  guru: {
    table: "silima_guru", title: "Data Guru", conflict: "nip", req: ["nama"],
    f: [["nama","Nama"],["nip","NIP"],["nuptk","NUPTK"],["jk","JK","sel",["L","P"]],["status_kepegawaian","Status Kepegawaian"],
        ["pangkat_golongan","Pangkat/Golongan"],["jabatan","Jabatan"],["tugas_tambahan","Tugas Tambahan"],
        ["tempat_lahir","Tempat Lahir"],["tanggal_lahir","Tanggal Lahir","date"]],
    show: ["nama", "nip", "jk", "status_kepegawaian", "pangkat_golongan", "tugas_tambahan"]
  }
};

const JENIS = {
  surat_tugas: { n: "Surat Tugas", who: "guru*",
    f: [["kegiatan","Nama Kegiatan"],["penyelenggara","Penyelenggara"],["mulai","Tanggal Mulai","date"],["selesai","Tanggal Selesai","date"],["tempat","Tempat Kegiatan"]] },
  aktif_mengajar: { n: "Keterangan Aktif Mengajar", who: "guru",
    f: [["mapel","Mata Pelajaran"]] },
  aktif_belajar: { n: "Keterangan Aktif Belajar", who: "siswa",
    f: [["keperluan","Keperluan Surat (opsional, mis. Pengurusan PIP / Beasiswa)","opt"]] },
  rekomendasi: { n: "Rekomendasi Pindah Masuk Siswa", who: "siswa_masuk", f: [] },
  keterangan_lulus: { n: "Keterangan Lulus (SKL)", who: "siswa_lulus",
    f: [["no_peserta","No. Peserta Ujian (opsional)","opt"],["tgl_lulus","Tanggal Kelulusan","date"]] }
};

const BLN = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const ROM = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];

const LIBUR_NASIONAL = {
  "2026-01-01":"Tahun Baru 2026 Masehi","2026-01-16":"Isra Mikraj Nabi Muhammad S.A.W.",
  "2026-02-16":"Cuti Bersama Tahun Baru Imlek","2026-02-17":"Tahun Baru Imlek 2577 Kongzili",
  "2026-03-18":"Cuti Bersama Hari Suci Nyepi","2026-03-19":"Hari Suci Nyepi (Tahun Baru Saka 1948)",
  "2026-03-20":"Cuti Bersama Idul Fitri","2026-03-21":"Idul Fitri 1447 Hijriah",
  "2026-03-22":"Idul Fitri 1447 Hijriah","2026-03-23":"Cuti Bersama Idul Fitri",
  "2026-03-24":"Cuti Bersama Idul Fitri","2026-04-03":"Wafat Yesus Kristus",
  "2026-04-05":"Kebangkitan Yesus Kristus (Paskah)","2026-05-01":"Hari Buruh Internasional",
  "2026-05-14":"Kenaikan Yesus Kristus","2026-05-15":"Cuti Bersama Kenaikan Yesus Kristus",
  "2026-05-27":"Idul Adha 1447 Hijriah","2026-05-28":"Cuti Bersama Idul Adha",
  "2026-05-31":"Hari Raya Waisak 2570 BE","2026-06-01":"Hari Lahir Pancasila",
  "2026-06-16":"1 Muharam Tahun Baru Islam 1448 Hijriah","2026-08-17":"Proklamasi Kemerdekaan RI",
  "2026-08-25":"Maulid Nabi Muhammad S.A.W.","2026-12-24":"Cuti Bersama Kelahiran Yesus Kristus",
  "2026-12-25":"Kelahiran Yesus Kristus",
  "2027-01-01":"Tahun Baru 2027 Masehi","2027-01-05":"Isra Mikraj Nabi Muhammad S.A.W.",
  "2027-02-05":"Cuti Bersama Tahun Baru Imlek","2027-02-06":"Tahun Baru Imlek 2578 Kongzili",
  "2027-03-08":"Hari Suci Nyepi (Tahun Baru Saka 1949)","2027-03-09":"Cuti Bersama Idul Fitri",
  "2027-03-10":"Idul Fitri 1448 Hijriah","2027-03-11":"Idul Fitri 1448 Hijriah",
  "2027-03-12":"Cuti Bersama Idul Fitri","2027-03-15":"Cuti Bersama Idul Fitri",
  "2027-03-25":"Cuti Bersama Wafat Yesus Kristus","2027-03-26":"Wafat Yesus Kristus",
  "2027-03-28":"Kebangkitan Yesus Kristus (Paskah)","2027-05-01":"Hari Buruh Internasional",
  "2027-05-06":"Kenaikan Yesus Kristus","2027-05-17":"Idul Adha 1448 Hijriah",
  "2027-05-18":"Cuti Bersama Idul Adha","2027-05-19":"Cuti Bersama Waisak",
  "2027-05-20":"Hari Raya Waisak 2571 BE","2027-06-01":"Hari Lahir Pancasila",
  "2027-06-06":"1 Muharam Tahun Baru Islam 1449 Hijriah","2027-08-15":"Maulid Nabi Muhammad S.A.W.",
  "2027-08-17":"Proklamasi Kemerdekaan RI","2027-12-24":"Cuti Bersama Kelahiran Yesus Kristus",
  "2027-12-25":"Kelahiran Yesus Kristus","2027-12-26":"Isra Mikraj Nabi Muhammad S.A.W."
};

const LANDSCAPE = "landscape";
const HINT_LANDSCAPE = "Saat mencetak: Tata letak = Lanskap, Ukuran kertas = F4/Folio (atau A4), Skala = Default.";

/* ---------- 2. Utilitas & State ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const tglIndo = d => { if (!d) return "-"; const x = new Date(d + "T00:00:00"); return isNaN(x) ? d : `${x.getDate()} ${BLN[x.getMonth()]} ${x.getFullYear()}`; };
const hariIni = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const toNum = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return isNaN(n) ? null : n; };
const fmtN = n => n == null ? "" : n.toFixed(2);
const rataRata = obj => { const v = MAPEL.map(m => obj[m.k]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
const lsGet = (k, def = "") => { try { return localStorage.getItem(k) ?? def; } catch (e) { return def; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

let me = { nama: "", role: "guru", email: "" };
let activePage = "beranda";
let cur = null;
let SC = {};
let S = { ok: 0, siswa: [], guru: [], set: { kode_surat: "UPT/SMPN.STP-5/RB" }, arsip: {} };
let riwayat = [], suratTab = "buat", editingSurat = null;
let NOMOR = {}, LIBUR_DB = {}, ASET = {}, riwayatTr = [];
let KALENDER = [], KAL_LIBUR = {};
let ROSTER_PRESENSI_ORDER = null;
let REKAP = [];
let setTab = "sekolah";

window.S = S;
window.ASET = ASET;

const canEdit = () => ["admin", "tu"].includes(me.role);
const isAdmin = () => me.role === "admin" || (me.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase();
window.isAdmin = isAdmin;

// Unified Toast
let toastTimer = null;
function notifyToast(type, title, message) {
  const wrap = $("#global-toast");
  const box = $("#global-toast-box");
  const icon = $("#global-toast-icon");
  $("#global-toast-title").textContent = title || "";
  $("#global-toast-msg").textContent = message || "";
  const styles = {
    success: "bg-brand-900 text-white border-brand-800",
    warning: "bg-amber-900 text-amber-50 border-amber-700",
    error:   "bg-rose-900 text-rose-50 border-rose-700"
  };
  const icons = { success: "check-circle-2", warning: "alert-triangle", error: "x-circle" };
  box.className = "rounded-xl shadow-xl border px-4 py-3 flex items-start gap-3 text-xs sm:text-sm " + (styles[type] || styles.success);
  icon.setAttribute("data-lucide", icons[type] || "check-circle-2");
  wrap.classList.remove("hidden");
  window.lucide?.createIcons();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 4000);
}
function hideToast() { $("#global-toast")?.classList.add("hidden"); }
function toast(m, bad) { notifyToast(bad ? "error" : "success", bad ? "Perhatian" : "Berhasil", m); }
window.notifyToast = notifyToast;
window.toast = toast;
window.hideToast = hideToast;

function setSyncBadge(status) {
  const el = $("#top-sync-badge");
  if (!el) return;
  const map = {
    synced:     { txt: "Server: Tersinkron",  cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    saving:     { txt: "Menyimpan...",        cls: "bg-amber-50 text-amber-700 border-amber-200" },
    connecting: { txt: "Menghubungkan...",    cls: "bg-amber-50 text-amber-700 border-amber-200" },
    empty:      { txt: "Server: Data Baru",   cls: "bg-sky-50 text-sky-700 border-sky-200" },
    offline:    { txt: "Offline (Lokal)",     cls: "bg-rose-50 text-rose-700 border-rose-200" },
    error:      { txt: "Gagal Simpan",        cls: "bg-rose-50 text-rose-700 border-rose-200" }
  };
  const info = map[status] || map.connecting;
  el.textContent = info.txt;
  el.className = "hidden md:inline-flex items-center px-2.5 py-1 rounded-md text-[13px] font-medium border " + info.cls;
}
window.setSyncBadge = setSyncBadge;

// Logo dari file di repo (nama yang dicari sama dengan LONTARA), agar tampil sebelum login.
const LOGO_REPO = ["logo.png", "logo.jpg", "logo.jpeg", "logo.webp", "logo.svg", "logo-sekolah.png", "logo_sekolah.png", "img/logo.png", "assets/logo.png"];
let logoRepo = "";
function cariLogoRepo(i = 0) {
  if (i >= LOGO_REPO.length) return;
  const g = new Image();
  g.onload = () => {
    logoRepo = LOGO_REPO[i];
    const ikon = document.querySelector('link[rel="icon"]') || document.head.appendChild(Object.assign(document.createElement("link"), { rel: "icon" }));
    ikon.href = logoRepo;
    applySchoolBrandingUI();
  };
  g.onerror = () => cariLogoRepo(i + 1);
  g.src = LOGO_REPO[i];
}

function applySchoolBrandingUI() {
  const nama = SC.schoolName || "UPT SMP Negeri Satap 5 Rumbia";
  const ta = SC.academicYear || "2026/2027";
  $("#login-school-name").textContent = nama;
  $("#login-year").textContent = new Date().getFullYear();
  $("#top-sub").textContent = `${nama}, ${ta}`;
  const logo = SC.schoolLogo || logoRepo;
  if (logo) {
    $("#sb-logo-img").src = logo; $("#sb-logo-img").classList.remove("hidden");
    $("#sb-logo-fallback").classList.add("hidden");
    $("#login-logo-img").src = logo; $("#login-logo-img").classList.remove("hidden");
    $("#login-logo-fallback").classList.add("hidden");
  } else {
    $("#sb-logo-img").classList.add("hidden"); $("#sb-logo-fallback").classList.remove("hidden");
    $("#login-logo-img").classList.add("hidden"); $("#login-logo-fallback").classList.remove("hidden");
  }
}

window.onSchoolConfigChanged = function(newSC) {
  SC = Object.assign({}, newSC || {});
  applySchoolBrandingUI();
};

/* ---------- 3. Login & Session ---------- */
async function boot() {
  if (!sb) {
    $("#auth-checking").innerHTML = `<div class="note bad">Konfigurasi Supabase belum diisi.</div>`;
    return;
  }

  // Toggle password visibility
  $("#toggle-pw").onclick = () => {
    const pw = $("#pw");
    const show = pw.type === "password";
    pw.type = show ? "text" : "password";
    $("#toggle-pw").textContent = show ? "Sembunyi" : "Lihat";
  };

  // Login submit handler
  $("#login-form").onsubmit = async (e) => {
    e.preventDefault();
    const b = $("#lb"), errEl = $("#le");
    b.disabled = true; errEl.classList.add("hidden"); errEl.textContent = "";
    const raw = $("#em").value.trim();
    const email = USERNAME_EMAIL_MAP[raw.toLowerCase()] || raw;
    const { data, error } = await sb.auth.signInWithPassword({ email, password: $("#pw").value });
    b.disabled = false;
    if (error) {
      errEl.textContent = "Username atau password salah.";
      errEl.classList.remove("hidden");
      $("#pw").value = "";
      return;
    }
    $("#pw").value = "";
    await enter(data.user);
  };

  // Logout handler
  $("#lo").onclick = async () => {
    await sb.auth.signOut({ scope: "local" });
    handleSignedOut();
  };

  // Menu map
  document.querySelectorAll(".nav-item[data-p]").forEach(b => {
    b.onclick = () => {
      nav(b.dataset.p);
    };
  });

  sb.auth.onAuthStateChange(ev => {
    if (ev === "SIGNED_OUT") handleSignedOut();
  });

  let session = null;
  try {
    const res = await Promise.race([
      sb.auth.getSession(),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 8000))
    ]);
    session = res?.data?.session || null;
  } catch (_) {
    try { Object.keys(localStorage).filter(k => k.startsWith("sb-")).forEach(k => localStorage.removeItem(k)); } catch (__) {}
    session = null;
  }

  $("#auth-checking").classList.add("hidden");
  if (session?.user) {
    await enter(session.user);
  } else {
    $("#login-form").classList.remove("hidden");
    window.lucide?.createIcons();
  }
}
cariLogoRepo();

function handleSignedOut() {
  S.ok = 0;
  S.siswa = [];
  S.guru = [];
  SC = {};
  ASET = {};
  window.ASET = ASET;
  ROSTER_PRESENSI_ORDER = null;
  presTab = "guru";
  window.ROSTER?.clearLocalData();
  $("#app-shell").classList.add("hidden");
  $("#auth-screen").classList.remove("hidden");
  $("#auth-checking").classList.add("hidden");
  $("#login-form").classList.remove("hidden");
  window.lucide?.createIcons();
}

async function enter(user) {
  const { data } = await sb.from("silima_profiles").select("nama,role").eq("id", user.id).maybeSingle();
  const isAdmEmail = (user.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase();
  const role = data?.role || (isAdmEmail ? "admin" : "guru");
  me = { nama: data?.nama || user.email, role, email: user.email };

  // Update UI shell
  $("#me-name").textContent = me.nama;
  $("#me-role").textContent = { admin: "Admin", tu: "Tata usaha", guru: "Guru" }[me.role] || me.role;

  document.querySelectorAll(".admin-only").forEach(el => {
    el.classList.toggle("hidden", !isAdmin());
  });

  $("#auth-screen").classList.add("hidden");
  $("#app-shell").classList.remove("hidden");

  window._pendingAdminState = isAdmin();
  window.ROSTER?.setAdminState(isAdmin());

  await Promise.all([
    suratCtx(true),
    window.ROSTER?.pullRemote()
  ]);
  applySchoolBrandingUI();

  nav("beranda");
}

async function refreshAllData() {
  const icon = $("#top-refresh-icon");
  icon?.classList.add("spin360");
  try {
    await Promise.all([
      suratCtx(true),
      window.ROSTER?.refreshData()
    ]);
    applySchoolBrandingUI();
    nav(activePage);
    notifyToast("success", "Data Tersinkron", "Seluruh data SILIMA dan Roster terbaru berhasil dimuat.");
  } finally {
    icon?.classList.remove("spin360");
  }
}
window.refreshAllData = refreshAllData;

/* ---------- 4. Navigasi Terpadu ---------- */
const PAGE_TITLES = {
  beranda:    "Beranda & Ringkasan",
  roster:     "Roster & Jadwal Pelajaran",
  kalender:   "Kalender Akademik",
  presensi:   "Presensi Bulanan",
  siswa:      "Data Siswa",
  guru:       "Data Guru & Pegawai",
  surat:      "Persuratan Sekolah",
  sk:         "Pembuatan SK Sekolah",
  transkrip:  "Transkrip Nilai",
  pengaturan: "Pengaturan Sekolah & Sistem"
};

// Map kerja di Beranda. Warnanya diatur di style.css menurut data-map.
const MAP = {
  surat:      { n: "Surat",      i: "mail",            k: "Buat surat baru" },
  sk:         { n: "SK",         i: "file-signature",  k: "Buat SK baru", admin: true },
  presensi:   { n: "Presensi",   i: "clipboard-check", k: () => `${BLN[new Date().getMonth()]} ${new Date().getFullYear()}` },
  kalender:   { n: "Kalender",   i: "calendar-days",   k: "Lihat dan cetak" },
  siswa:      { n: "Siswa",      i: "graduation-cap",  k: () => `${S.siswa.length} siswa` },
  guru:       { n: "Guru",       i: "users",           k: () => `${S.guru.length} orang` },
  roster:     { n: "Roster",     i: "calendar-range",  k: "Jadwal pelajaran" },
  transkrip:  { n: "Transkrip",  i: "award",           k: "Nilai lulusan", admin: true },
  pengaturan: { n: "Pengaturan", i: "settings",        k: "Identitas sekolah", admin: true }
};
const isiMap = k => typeof MAP[k].k === "function" ? MAP[k].k() : MAP[k].k;

function nav(p) {
  activePage = p;
  document.body.dataset.map = p;
  $("#top-title").textContent = MAP[p]?.n || PAGE_TITLES[p] || "SILIMA";
  document.title = `${PAGE_TITLES[p] || "Beranda"} - SILIMA`;
  $("#akun").open = false;
  window.scrollTo(0, 0);
  document.querySelectorAll(".nav-item[data-p]").forEach(b => {
    const on = b.dataset.p === p;
    b.classList.toggle("aktif", on);
    if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });

  const mainEl = $("#main");
  const rosterEl = $("#roster-page");

  if (p === "roster") {
    mainEl.classList.add("hidden");
    rosterEl.classList.remove("hidden");
    window.lucide?.createIcons();
    return;
  }

  rosterEl.classList.add("hidden");
  mainEl.classList.remove("hidden");

  if (p === "beranda") beranda();
  else if (p === "surat") suratPage();
  else if (p === "sk" && typeof skPage === "function") skPage();
  else if (p === "transkrip") transkripPage();
  else if (p === "kalender" && typeof kalenderPage === "function") kalenderPage();
  else if (p === "presensi") presensiPage();
  else if (p === "pengaturan") pengaturanPage();
  else dataPage(p);
}
window.nav = nav;

/* ---------- 5. Beranda (Command Center) ---------- */
const HARI_PENUH = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
const keMenit = t => { const [j, m] = String(t || "").split(/[.:]/).map(Number); return j * 60 + (m || 0); };

// Hari sekolah yang ditampilkan di Beranda: hari ini, atau hari sekolah berikutnya bila libur.
function jadwalBeranda(R, kini = new Date()) {
  const iso = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const libur = d => liburBulan(d.getFullYear(), d.getMonth() + 1)[iso(d)];
  const sekolahkah = d => R.activeDays.includes(HARI_PENUH[d.getDay()]) && !libur(d);
  const d = new Date(kini.getFullYear(), kini.getMonth(), kini.getDate());
  const hariIniSekolah = sekolahkah(d), sebab = libur(d);
  for (let i = 0; i < 60 && !sekolahkah(d); i++) d.setDate(d.getDate() + 1);
  const hari = HARI_PENUH[d.getDay()], garis = R.getDayTimeline(hari), menit = kini.getHours() * 60 + kini.getMinutes();
  const idxKini = hariIniSekolah ? garis.findIndex(x => menit >= keMenit(x.startTimeStr) && menit < keMenit(x.endTimeStr)) : -1;
  let status;
  if (!hariIniSekolah) status = `${sebab ? "Libur: " + esc(sebab) : "Tidak ada jam pelajaran hari ini"}. Berikutnya <b>${hari}, ${tglIndo(iso(d))}</b>.`;
  else if (idxKini >= 0) {
    const x = garis[idxKini];
    status = `<b>${x.type === "PERIOD" ? "Jam ke-" + x.period : esc(kapital(x.name || x.title))}</b> sedang berlangsung, sampai ${x.endTimeStr}.`;
  } else status = garis.length && menit < keMenit(garis[0].startTimeStr) ? `Pelajaran dimulai pukul ${garis[0].startTimeStr}.` : garis.length && menit >= keMenit(garis[garis.length - 1].endTimeStr) ? "Pelajaran hari ini sudah selesai." : "Jeda antarjam pelajaran.";
  return { hari, garis, idxKini, status, judul: hariIniSekolah ? "Jadwal hari ini" : `Jadwal ${hari}, ${tglIndo(iso(d))}` };
}
const kapital = t => String(t || "").toLowerCase().replace(/^./, c => c.toUpperCase());

function tabelTenun(R, J) {
  const kelas = R.classes, sela = x => x.type !== "PERIOD";
  const kepala = J.garis.map((x, i) => `<th class="${i === J.idxKini ? "kini" : ""}" ${i === J.idxKini ? 'aria-current="time"' : ""}>${sela(x) ? "" : `<b>${x.period}</b>${x.startTimeStr}`}</th>`).join("");
  const baris = kelas.map((c, ci) => {
    let sel = "";
    for (let i = 0; i < J.garis.length;) {
      const x = J.garis[i];
      if (sela(x)) {
        if (!ci) sel += `<td class="sela${i === J.idxKini ? " kini" : ""}" rowspan="${kelas.length}" title="${esc(x.timeLabel)}"><span>${esc(kapital(x.name || x.title))}</span></td>`;
        i++; continue;
      }
      const s = R.getSlotData(J.hari, x.period, c);
      let n = 1;
      while (i + n < J.garis.length && !sela(J.garis[i + n])) {
        const b = R.getSlotData(J.hari, J.garis[i + n].period, c);
        if (b.teacherCode !== s.teacherCode || b.subjectCode !== s.subjectCode) break;
        n++;
      }
      const mapel = R.getSubjectName(s.subjectCode), guru = R.getTeacherName(s.teacherCode);
      sel += s.teacherCode || s.subjectCode
        ? `<td class="sel${n === 1 ? " satu" : ""}" colspan="${n}" style="--w:${esc(R.getTeacherColor(s.teacherCode))}26" title="${esc(mapel)}, ${esc(guru)}"><b>${esc(mapel || "Tanpa mapel")}</b><span>${esc(guru || "Tanpa guru")}</span></td>`
        : `<td class="sel kosong" colspan="${n}">Belum diisi</td>`;
      i += n;
    }
    return `<tr><th scope="row">${esc(c)}</th>${sel}</tr>`;
  }).join("");
  return `<table class="tenun"><colgroup><col style="width:58px">${J.garis.map(x => sela(x) ? '<col style="width:34px">' : "<col>").join("")}</colgroup>
    <thead><tr><th><span class="sr-only">Kelas</span></th>${kepala}</tr></thead><tbody>${baris}</tbody></table>`;
}

async function beranda() {
  const m = $("#main");
  m.innerHTML = `<div class="empty">Memuat ringkasan sistem...</div>`;
  await suratCtx();
  const { data: logs } = await sb.from("silima_surat_log").select("*").order("created_at", { ascending: false }).limit(6);

  if (activePage !== "beranda") return;
  const siswaTotal = S.siswa.length;
  const siswaL = S.siswa.filter(s => s.jk === "L").length;
  const siswaP = S.siswa.filter(s => s.jk === "P").length;
  const guruTotal = S.guru.length;
  const rSum = window.ROSTER ? window.ROSTER.getSummary() : { rombelCount: 0, fillPct: 0, conflictsCount: 0, incompleteSubj: 0, workDays: 5 };
  const { count: totalSurat } = await sb.from("silima_surat_log").select("*", { count: "exact", head: true });

  const recentRows = (logs || []).map(r => `
    <tr>
      <td><b class="font-semibold">${esc(r.nama_utama)}</b><span class="kecil">${esc(r.nomor_lengkap)}</span></td>
      <td>${esc(JENIS[r.jenis]?.n || (typeof SK_JENIS !== "undefined" && SK_JENIS[r.jenis]?.n) || r.jenis)}<span class="kecil">${tglIndo(r.tanggal_surat)}</span></td>
      <td class="act"><button class="btn sec sm" data-reprint="${esc(r.id)}">Cetak ulang</button></td>
    </tr>`).join("");

  const R = window.ROSTER, J = R ? jadwalBeranda(R) : null, kini = new Date();
  const angka = (hal, nama, nilai, ket) => `<li><button type="button" onclick="nav('${hal}')"><span class="a-nama">${nama}</span><span class="a-nilai">${nilai}</span><span class="a-ket">${ket}</span></button></li>`;

  // Enam map di rak laptop; semua map ada di tumpukan HP dan di label atas.
  const boleh = Object.keys(MAP).filter(k => !MAP[k].admin || isAdmin());
  const rak = (isAdmin() ? ["surat", "sk", "presensi", "kalender", "siswa", "transkrip"] : ["surat", "presensi", "kalender", "siswa", "guru", "roster"]);
  const akhir = sk => { const r = (logs || []).find(x => String(x.jenis || "").startsWith("sk_") === sk); return r ? `${JENIS[r.jenis]?.n || (typeof SK_JENIS !== "undefined" && SK_JENIS[r.jenis]?.n) || ""}, ${r.nama_utama}` : ""; };
  const kertas = {
    surat: akhir(false) || "Belum ada surat", sk: akhir(true) || "Belum ada SK", presensi: "Daftar hadir guru dan siswa",
    kalender: "Kalender akademik " + (typeof kalTahunAktif === "function" ? `${kalTahunAktif()}/${kalTahunAktif() + 1}` : ""), siswa: `${siswaL} laki-laki, ${siswaP} perempuan`, guru: "Guru dan pegawai",
    roster: `Terisi ${rSum.fillPct}%`, transkrip: "Transkrip nilai ijazah"
  };
  const jamKini = J && J.idxKini >= 0 && J.garis[J.idxKini].type === "PERIOD" ? J.garis[J.idxKini] : null;
  const diKelas = jamKini ? R.classes.map(c => { const s = R.getSlotData(J.hari, jamKini.period, c); return `<li><b>${esc(c)}</b><span>${esc(R.getSubjectName(s.subjectCode) || "Belum diisi")}${s.teacherCode ? `<small>${esc(R.getTeacherName(s.teacherCode))}</small>` : ""}</span></li>`; }).join("") : "";

  m.innerHTML = `
    <div class="bd-atas">
      <h2>Mau mengurus apa?</h2>
      <p>${HARI_PENUH[kini.getDay()]}, ${kini.getDate()} ${BLN[kini.getMonth()]} ${kini.getFullYear()}. ${J ? J.status : ""}</p>
    </div>

    <div class="rak pc">${rak.map(k => `
      <button type="button" class="map" data-map="${k}" onclick="nav('${k}')">
        <span class="map-kertas">${esc(kertas[k] || "")}</span>
        <span class="map-muka"><b>${MAP[k].n}</b><span>${esc(isiMap(k))}<i data-lucide="${MAP[k].i}"></i></span></span>
      </button>`).join("")}
    </div>
    <div class="tumpuk hp">${boleh.map(k => `
      <button type="button" data-map="${k}" onclick="nav('${k}')"><span><i data-lucide="${MAP[k].i}"></i><b>${MAP[k].n}</b><small>${esc(isiMap(k))}</small></span></button>`).join("")}
    </div>

    ${rSum.conflictsCount > 0 ? `
    <div class="bd-bentrok">
      <span><b>${rSum.conflictsCount} jadwal guru bentrok</b> pada roster yang aktif.</span>
      <button class="btn danger sm" onclick="nav('roster'); setTimeout(() => { if(window.ROSTER) window.ROSTER.activeTab='master-data'; }, 50)">Periksa bentrok</button>
    </div>` : ""}

    ${diKelas ? `<section class="di-kelas hp"><h3>Di kelas sekarang</h3><ul>${diKelas}</ul><button class="btn sec" onclick="nav('roster')">Buka roster</button></section>` : ""}
    <section class="panel${diKelas ? " pc" : ""}">
      <div class="bd-judul"><h3>${J ? J.judul : "Jadwal hari ini"}</h3><button class="btn sec sm" onclick="nav('roster')">Buka roster</button></div>
      <div class="tw">${J && rSum.filledSlots ? tabelTenun(R, J) : `<div class="empty">Jadwal belum diisi. Buka roster untuk menyusunnya.</div>`}</div>
    </section>

    <div class="bd-bawah">
      <section class="panel">
        <div class="bd-judul"><h3>Surat dan SK terakhir</h3><button class="btn sec sm" onclick="nav('surat')">Lihat semua surat</button></div>
        <div class="tw">${recentRows
          ? `<table><thead><tr><th>Nama dan nomor</th><th>Jenis dan tanggal</th><th></th></tr></thead><tbody>${recentRows}</tbody></table>`
          : `<div class="empty">Belum ada surat atau SK. Surat yang Anda buat akan muncul di sini.</div>`}
        </div>
      </section>
      <section class="panel">
        <div class="bd-judul"><h3>Data sekolah</h3></div>
        <ul class="angka">
          ${angka("siswa", "Siswa", siswaTotal, `${siswaL} laki-laki, ${siswaP} perempuan`)}
          ${angka("guru", "Guru dan pegawai", guruTotal, `${rSum.teacherCount ?? 0} ada di roster`)}
          ${angka("roster", "Roster terisi", rSum.fillPct + "%", `${rSum.rombelCount} rombel, ${rSum.workDays} hari kerja`)}
          ${angka("surat", "Surat dan SK", totalSurat ?? 0, "tercatat di arsip")}
        </ul>
      </section>
    </div>`;

  m.querySelectorAll("[data-reprint]").forEach(b => {
    b.onclick = () => {
      const r = (logs || []).find(x => String(x.id) === String(b.dataset.reprint));
      if (!r) return;
      if (String(r.jenis || "").startsWith("sk_") && typeof buildSkDoc === "function") {
        showDoc(buildSkDoc(r), { size: "215mm 330mm", margin: "12mm 18mm" });
      } else {
        preview(r);
      }
    };
  });
  window.lucide?.createIcons();
}

/* ---------- 6. Data Siswa & Data Guru ---------- */
async function dataPage(key, keep) {
  const c = CFG[key], m = $("#main");
  m.innerHTML = `<div class="head"><h2>${c.title}</h2></div><div class="empty">Memuat data...</div>`;
  const { data, error } = await sb.from(c.table).select("*").order("nama").limit(2000);
  if (error) {
    m.innerHTML = `<div class="note bad">Gagal memuat: ${esc(error.message)}<br>Pastikan skema database sudah dijalankan.</div>`;
    return;
  }
  cur = { key, rows: data || [] };
  if (key === "guru") S.guru = cur.rows;
  if (key === "siswa") S.siswa = cur.rows;

  const urutKelas = k => ["VII", "VIII", "IX"].findIndex(x => kunciKelas(k).match(/^(VIII|VII|IX)/)?.[0] === x);
  const kelas = c.filter ? [...new Set(cur.rows.map(r => r[c.filter]).filter(Boolean))].sort((a, b) => urutKelas(a) - urutKelas(b) || a.localeCompare(b, "id", { numeric: true })) : [];
  const totalL = cur.rows.filter(r => r.jk === "L").length;
  const totalP = cur.rows.filter(r => r.jk === "P").length;

  m.innerHTML = `
  <div class="head">
    <h2>${c.title}</h2>
    <span class="badge brand">Total: ${cur.rows.length}</span>
    <span class="badge">L: ${totalL} · P: ${totalP}</span>
    <button class="btn sec" id="exp">Ekspor CSV</button>
    ${canEdit() ? `<button class="btn sec" id="lontara">Ambil dari LONTARA</button><label class="btn sec" style="margin:0;cursor:pointer">Impor CSV<input type="file" id="imp" accept=".csv" hidden></label><button class="btn" id="add">+ Tambah ${key === "siswa" ? "Siswa" : "Guru"}</button>` : ""}
  </div>
  <div class="panel">
    <div class="tools">
      <input id="q" type="search" aria-label="Cari" placeholder="Cari nama atau nomor">
      ${kelas.length ? `<select id="kf" aria-label="Kelas" ${kelas.length <= 6 ? "hidden" : ""}><option value="">Semua ${c.filter}</option>${kelas.map(k => `<option>${esc(k)}</option>`).join("")}</select>
        ${kelas.length <= 6 ? `<div class="kls" role="group" aria-label="Kelas">${["", ...kelas].map(k => `<button type="button" data-kls="${esc(k)}">${k ? esc(k.replace(/^kelas\s+/i, "")) : "Semua"}</button>`).join("")}</div>` : ""}` : ""}
      ${key === "guru" && isAdmin() ? `<button class="btn sec sm" id="sync-to-roster" style="margin-left:auto">Sinkronkan ke Roster</button>` : ""}
    </div>
    <div class="tw v" id="tb"></div>
    <div class="foot" id="ft"></div>
  </div>`;

  $("#q").oninput = drawData;
  if ($("#kf")) $("#kf").onchange = drawData;
  m.querySelectorAll("[data-kls]").forEach(b => b.onclick = () => { $("#kf").value = b.dataset.kls; drawData(); });
  $("#exp").onclick = () => exportCsv();
  if ($("#sync-to-roster")) $("#sync-to-roster").onclick = () => window.ROSTER?.syncTeachersFromSilima();
  if (canEdit()) {
    $("#add").onclick = () => bukaForm();
    $("#lontara").onclick = () => ambilLontara(key);
    $("#imp").onchange = e => importCsv(e.target.files[0]);
  }
  $("#tb").onclick = e => {
    const b = e.target.closest("button[data-aksi]");
    if (!b) return;
    if (b.dataset.aksi === "rinci") { b.setAttribute("aria-expanded", b.closest("tr").classList.toggle("buka")); return; }
    b.dataset.aksi === "ubah" ? bukaForm(b.dataset.id) : hapus(b.dataset.id);
  };
  if (keep) { $("#q").value = keep.q || ""; if ($("#kf")) $("#kf").value = keep.kf || ""; }
  drawData();
  if (keep) $("#tb").scrollTop = keep.st || 0;
}

const keepState = () => ({ q: $("#q")?.value || "", kf: $("#kf")?.value || "", st: $("#tb")?.scrollTop || 0 });

function drawData() {
  const c = CFG[cur.key], q = ($("#q").value || "").toLowerCase(), kf = $("#kf")?.value || "";
  document.querySelectorAll("[data-kls]").forEach(b => b.setAttribute("aria-pressed", b.dataset.kls === kf));
  const rows = cur.rows.filter(r => (!kf || r[c.filter] === kf) && (!q || Object.values(r).some(v => String(v ?? "").toLowerCase().includes(q))));
  const lab = Object.fromEntries(c.f.map(x => [x[0], x[1]]));

  const extraCol = cur.key === "guru" ? `<th>Roster</th>` : "";
  $("#tb").innerHTML = rows.length
    ? `<table class="frz"><thead><tr>${c.show.map(k => `<th>${lab[k]}</th>`).join("")}${extraCol}${canEdit() ? `<th class="actth">Aksi</th>` : ""}</tr></thead><tbody>${
        rows.map(r => {
          let rCell = "";
          if (cur.key === "guru") {
            const sum = window.ROSTER?.getTeacherScheduleSummary(r);
            rCell = sum
              ? `<td><span class="badge brand" style="border-color:${esc(sum.color)}44"><span style="width:7px;height:7px;border-radius:99px;background:${esc(sum.color)}"></span>Terjadwal · ${sum.totalJp} JP</span></td>`
              : `<td><span class="badge">Belum ditautkan</span></td>`;
          }
          return `<tr>${c.show.map((k, i) => `<td title="${esc(r[k])}" data-l="${esc(lab[k])}">${esc(r[k] || "-")}${i ? "" : `<button type="button" class="hp rinci" data-aksi="rinci" aria-expanded="false">Rincian</button>`}</td>`).join("")}${rCell}${canEdit() ? `<td class="act"><button class="btn sec sm" data-aksi="ubah" data-id="${esc(r.id)}">Ubah</button><button class="btn danger sm" data-aksi="hapus" data-id="${esc(r.id)}">Hapus</button></td>` : ""}</tr>`;
        }).join("")
      }</tbody></table>`
    : `<div class="empty">Tidak ada data yang cocok.</div>`;
  $("#ft").textContent = `Menampilkan ${rows.length} dari ${cur.rows.length} data`;
}

function bukaForm(id) {
  const c = CFG[cur.key], r = id != null ? (cur.rows.find(x => String(x.id) === String(id)) || {}) : {}, d = $("#dlg");
  d.innerHTML = `<h2 style="margin:0 0 4px;font-size:18px;font-weight:800">${id ? "Ubah" : "Tambah"} ${c.title.replace("Data ", "")}</h2>
   <div class="grid">${
    c.f.map(([k, l, t, o]) => `<div class="${k === "nama" ? "full" : ""}"><label>${l}${c.req.includes(k) ? " *" : ""}</label>${
      t === "sel" ? `<select data-k="${k}"><option value=""></option>${o.map(v => `<option ${r[k] === v ? "selected" : ""}>${v}</option>`).join("")}</select>`
                  : `<input data-k="${k}" type="${t || "text"}" value="${esc(r[k])}">`}</div>`).join("")}</div>
   <div class="err" id="fe"></div>
   <div class="row"><button class="btn sec" id="bc">Batal</button><button class="btn" id="bs">Simpan</button></div>`;
  d.showModal();
  $("#bc").onclick = () => d.close();
  $("#bs").onclick = async () => {
    const p = {}; d.querySelectorAll("[data-k]").forEach(i => p[i.dataset.k] = i.value.trim() || null);
    if (c.req.some(k => !p[k])) { $("#fe").textContent = "Kolom bertanda * wajib diisi."; return; }
    $("#bs").disabled = true;
    let { data, error } = await (id != null ? sb.from(c.table).update(p).eq("id", r.id ?? id).select() : sb.from(c.table).insert(p).select());
    $("#bs").disabled = false;
    if (!error && !data?.length) error = { message: "Perubahan tidak tersimpan: akun ini belum punya izin mengubah data." };
    if (error) { $("#fe").textContent = error.message.includes("duplicate") ? "Data dengan " + c.conflict.toUpperCase() + " tersebut sudah ada." : error.message; return; }
    const keep = keepState();
    d.close(); toast("Data tersimpan"); S.ok = 0; dataPage(cur.key, keep);
  };
}

async function hapus(id) {
  const r = cur.rows.find(x => String(x.id) === String(id));
  if (!r || !confirm(`Hapus "${r.nama}"? Tindakan ini tidak dapat dibatalkan.`)) return;
  const { error } = await sb.from(CFG[cur.key].table).delete().eq("id", r.id ?? id);
  if (error) toast(error.message, true);
  else { const keep = keepState(); toast("Data dihapus"); S.ok = 0; dataPage(cur.key, keep); }
}

function exportCsv() {
  if (!cur?.rows?.length) { toast("Tidak ada data untuk diekspor", true); return; }
  const c = CFG[cur.key], keys = c.f.map(x => x[0]);
  const escCsv = v => {
    const s = String(v ?? "");
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [keys.join(","), ...cur.rows.map(r => keys.map(k => escCsv(r[k])).join(","))];
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${cur.key}_${hariIni()}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
  toast(`Data ${cur.key} diekspor ke CSV`);
}

function parseCsv(t) {
  const rows = []; let row = [], f = "", q = false;
  t = t.replace(/^\uFEFF/, "");
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
    else if (ch === '"') q = true;
    else if (ch === ",") { row.push(f); f = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && t[i + 1] === "\n") i++; row.push(f); f = ""; if (row.some(x => x !== "")) rows.push(row); row = []; }
    else f += ch;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  return rows;
}

async function importCsv(file) {
  if (!file) return;
  const c = CFG[cur.key];
  const t = parseCsv(await file.text());
  if (t.length < 2) { toast("File kosong", true); return; }
  const head = t[0].map(h => h.trim().toLowerCase()), keys = c.f.map(x => x[0]);
  const data = t.slice(1).map(r => { const o = {}; head.forEach((h, i) => { if (keys.includes(h)) o[h] = (r[i] || "").trim() || null; }); return o; }).filter(o => o.nama);
  if (!data.length) { toast("Tidak ada kolom yang cocok.", true); return; }
  if (!confirm(`Impor ${data.length} data ke ${c.title}? Data dengan ${c.conflict.toUpperCase()} yang sama akan diperbarui.`)) return;
  for (let i = 0; i < data.length; i += 100) {
    const { error } = await sb.from(c.table).upsert(data.slice(i, i + 100), { onConflict: c.conflict });
    if (error) { toast("Gagal impor: " + error.message, true); return; }
  }
  toast(`${data.length} data berhasil diimpor`); S.ok = 0; dataPage(cur.key);
}

/* ---------- 6b. Ambil Data dari LONTARA (Dapodik) ---------- */
// Kolom guru yang hanya diisi bila masih kosong: nama di SILIMA bisa memuat gelar,
// dan pangkat/jabatan bisa sudah dirapikan untuk SK.
const LONTARA_ISI_KOSONG = { siswa: [], guru: ["nama", "status_kepegawaian", "pangkat_golongan", "jabatan"] };

const kunciNama = t => String(t || "").split(",")[0].toLowerCase()
  .replace(/^(\s*(prof|drs|dra|dr|ir|hj|h)\.?\s+)+/, "").replace(/[^a-z0-9]+/g, " ").trim();
const kunciKelas = t => String(t || "").toUpperCase().replace(/KELAS/g, "").replace(/[^A-Z0-9]/g, "")
  .replace(/^7/, "VII").replace(/^8/, "VIII").replace(/^9/, "IX");
const angka = t => String(t || "").replace(/\D/g, "");

// Membandingkan data LONTARA dengan SILIMA tanpa mengubah apa pun.
function rencanaLontara(key, sumber, rows) {
  const c = CFG[key], kolom = c.f.map(x => x[0]), jenis = Object.fromEntries(c.f.map(x => [x[0], x[2]]));
  const R = { baru: [], berubah: [], sama: 0, hilang: [], ragu: [], beda: [] };
  const labelKelas = new Map(rows.filter(r => r.kelas).map(r => [kunciKelas(r.kelas), r.kelas]));
  const pakaiKataKelas = rows.some(r => /^kelas\s/i.test(r.kelas || ""));
  const idKolom = key === "siswa" ? ["nisn"] : ["nip", "nuptk"];
  const terpakai = new Set(), sudah = new Set();

  const bersih = s => {
    const o = {};
    kolom.forEach(k => {
      let v = String(s[k] ?? "").trim();
      if (v === "-") v = "";
      if (idKolom.includes(k)) v = angka(v);
      if (jenis[k] === "date" && !/^\d{4}-\d\d-\d\d$/.test(v)) v = "";
      if (k === "jk" && !["L", "P"].includes(v)) v = "";
      if (k === "kelas" && v) v = labelKelas.get(kunciKelas(v)) || (pakaiKataKelas ? v : v.replace(/^kelas\s+/i, ""));
      o[k] = v;
    });
    return o;
  };
  const cari = o => {
    for (const k of idKolom) {
      const hit = o[k] ? rows.filter(r => angka(r[k]) === o[k]) : [];
      if (hit.length) return hit;
    }
    const nm = rows.filter(r => kunciNama(r.nama) === kunciNama(o.nama));
    if (key === "guru") return nm;
    const tgl = nm.filter(r => o.tanggal_lahir && r.tanggal_lahir === o.tanggal_lahir);
    return tgl.length ? tgl : nm.filter(r => !angka(r.nisn) && !r.tanggal_lahir);
  };

  const urut = [...sumber.filter(s => s.status === "aktif"), ...sumber.filter(s => s.status !== "aktif")];
  for (const s of urut) {
    const o = bersih(s);
    if (!o.nama) continue;
    const idk = idKolom.map(k => o[k] && k + o[k]).filter(Boolean);
    const hit = cari(o);
    if (s.status !== "aktif") {
      if (hit.length === 1 && !terpakai.has(hit[0].id)) { terpakai.add(hit[0].id); R.hilang.push({ r: hit[0], ket: String(s.status).replace(/_/g, " ") }); }
      continue;
    }
    if (hit.length > 1 || (hit[0] && terpakai.has(hit[0].id)) || idk.some(k => sudah.has(k))) {
      hit.forEach(r => terpakai.add(r.id));
      R.ragu.push(o.nama); continue;
    }
    idk.forEach(k => sudah.add(k));
    if (!hit.length) {
      if (c.req.some(k => !o[k])) { R.ragu.push(o.nama + " (kelas belum ada)"); continue; }
      R.baru.push({ data: Object.fromEntries(kolom.map(k => [k, o[k] || null])) });
      continue;
    }
    const r = hit[0], data = {}, ubah = [];
    terpakai.add(r.id);
    kolom.forEach(k => {
      const lama = String(r[k] ?? "").trim(), baru = o[k];
      if (!baru || (idKolom.includes(k) ? angka(lama) : lama) === baru) return;
      if (lama && LONTARA_ISI_KOSONG[key].includes(k)) {
        if (k === "pangkat_golongan" || k === "status_kepegawaian") R.beda.push({ nama: r.nama, k, lama, baru });
        return;
      }
      data[k] = baru; ubah.push({ k, lama, baru });
    });
    if (ubah.length) R.berubah.push({ r, data, ubah }); else R.sama++;
  }
  rows.filter(r => !terpakai.has(r.id)).forEach(r => R.hilang.push({ r, ket: "tidak ada di LONTARA" }));
  return R;
}

async function ambilLontara(key) {
  const c = CFG[key], btn = $("#lontara"), apa = key === "siswa" ? "siswa" : "guru";
  btn.disabled = true;
  const [src, kini] = await Promise.all([
    sb.rpc(`silima_lontara_${key}`),
    sb.from(c.table).select("*").order("nama").limit(2000)
  ]);
  btn.disabled = false;
  if (src.error || kini.error) {
    const e = src.error || kini.error;
    toast(/could not find|does not exist|schema cache/i.test(e.message) ? "Jalankan dulu sinkron_lontara_silima.sql di Supabase SQL Editor." : "Gagal mengambil data LONTARA: " + e.message, true);
    return;
  }
  if (!(src.data || []).some(s => s.status === "aktif")) {
    toast(key === "siswa" ? "Buku Induk LONTARA masih kosong. Tarik data Dapodik di menu Buku Induk LONTARA dulu."
                          : "Data guru LONTARA masih kosong. Tarik data dari Dapodik di LONTARA dulu.", true);
    return;
  }

  const R = rencanaLontara(key, src.data, kini.data || []);
  const lab = Object.fromEntries(c.f.map(x => [x[0], x[1]])), d = $("#dlg");
  const waktu = src.data.map(s => s.sinkron_pada).filter(Boolean).sort().pop();
  const nilai = (k, v) => esc(v ? (/^tanggal_/.test(k) ? tglIndo(v) : v) : "(kosong)");
  const bagian = (judul, isi, buka) => isi.length
    ? `<details ${buka ? "open" : ""} style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">${judul} (${isi.length})</summary><div style="margin-top:6px;font-size:13px">${isi.join("")}</div></details>` : "";
  const baris = (jenis, i, nama, ket) => `<label style="display:flex;gap:8px;align-items:flex-start;font-weight:400;color:var(--tx);margin:0;padding:6px 0;border-bottom:1px solid #e2e8f0;cursor:pointer">
      <input type="checkbox" class="lt-pilih" data-j="${jenis}" data-i="${i}" checked style="margin-top:3px"><span><b>${esc(nama)}</b><br>${ket}</span></label>`;
  const polos = t => `<div style="padding:5px 0;border-bottom:1px solid #e2e8f0">${t}</div>`;

  d.innerHTML = `<h2 style="margin:0 0 4px;font-size:18px;font-weight:800">Ambil Data ${key === "siswa" ? "Siswa" : "Guru"} dari LONTARA</h2>
    <p style="margin:0 0 10px;font-size:13px;color:var(--mut)">${waktu ? `Terakhir ditarik dari Dapodik: ${esc(new Date(waktu).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" }))}. ` : ""}Belum ada yang disimpan. Hapus centang pada data yang tidak ingin diambil.</p>
    <div style="display:flex;gap:6px;flex-wrap:wrap"><span class="badge ok">Baru: ${R.baru.length}</span><span class="badge brand">Berubah: ${R.berubah.length}</span><span class="badge">Sama: ${R.sama}</span>${R.hilang.length ? `<span class="badge warn">Perlu dicek: ${R.hilang.length}</span>` : ""}</div>
    <div style="max-height:52vh;overflow:auto">
    ${bagian("Berubah", R.berubah.map((x, i) => baris("berubah", i, x.r.nama, x.ubah.map(u => `${esc(lab[u.k])}: <span style="color:var(--mut)">${nilai(u.k, u.lama)}</span> → ${nilai(u.k, u.baru)}`).join("<br>"))), true)}
    ${bagian("Baru", R.baru.map((x, i) => baris("baru", i, x.data.nama, esc(key === "siswa" ? `Kelas ${x.data.kelas} · NISN ${x.data.nisn || "-"}` : `NIP ${x.data.nip || "-"} · ${x.data.status_kepegawaian || "-"}`))), true)}
    ${bagian(`Tidak aktif atau tidak ada di LONTARA, tidak dihapus`, R.hilang.map(x => polos(`<b>${esc(x.r.nama)}</b>${x.r.kelas ? " · " + esc(x.r.kelas) : ""} · ${esc(x.ket)}`)))}
    ${bagian("Dilewati, perlu diperiksa manual (data ganda atau belum lengkap)", R.ragu.map(n => polos(esc(n))), true)}
    ${bagian("Berbeda dari Dapodik, isian SILIMA dipertahankan", R.beda.map(x => polos(`<b>${esc(x.nama)}</b> · ${esc(lab[x.k])}: ${esc(x.lama)} (Dapodik: ${esc(x.baru)})`)))}
    </div>
    <div class="err" id="lt_err"></div>
    <div class="row"><button class="btn sec" id="lt_batal">${R.baru.length + R.berubah.length ? "Batal" : "Tutup"}</button>${R.baru.length + R.berubah.length ? `<button class="btn" id="lt_simpan">Simpan ke SILIMA</button>` : ""}</div>`;
  d.showModal();
  $("#lt_batal").onclick = () => d.close();
  if (!$("#lt_simpan")) return;

  $("#lt_simpan").onclick = async () => {
    const pilih = j => [...d.querySelectorAll(`.lt-pilih[data-j="${j}"]:checked`)].map(i => R[j][Number(i.dataset.i)]);
    const ubah = pilih("berubah"), baru = pilih("baru"), gagal = [];
    if (!ubah.length && !baru.length) { $("#lt_err").textContent = `Belum ada ${apa} yang dicentang.`; return; }
    $("#lt_simpan").disabled = $("#lt_batal").disabled = true;
    const kirim = async (nama, q) => {
      const { data, error } = await q;
      if (error || !data?.length) gagal.push(`${nama}: ${error ? error.message : "akun ini belum punya izin mengubah data"}`);
    };
    for (let i = 0; i < ubah.length; i += 10)
      await Promise.all(ubah.slice(i, i + 10).map(x => kirim(x.r.nama, sb.from(c.table).update(x.data).eq("id", x.r.id).select("id"))));
    for (let i = 0; i < baru.length; i += 10)
      await Promise.all(baru.slice(i, i + 10).map(x => kirim(x.data.nama, sb.from(c.table).insert(x.data).select("id"))));
    S.ok = 0;
    const berhasil = ubah.length + baru.length - gagal.length;
    if (gagal.length) {
      $("#lt_err").innerHTML = `${berhasil} tersimpan, ${gagal.length} gagal:<br>${gagal.slice(0, 8).map(esc).join("<br>")}`;
      $("#lt_batal").disabled = false; $("#lt_batal").textContent = "Tutup";
      $("#lt_simpan").hidden = true;
      $("#lt_batal").onclick = () => { d.close(); dataPage(key); };
      return;
    }
    d.close();
    toast(`${berhasil} data ${apa} disimpan dari LONTARA` + (key === "guru" && baru.length ? ". Klik Sinkronkan ke Roster untuk guru baru." : ""));
    dataPage(key);
  };
}

/* ---------- 7. Dokumen Cetak Terpadu (#sp) ---------- */
function showDoc(html, { size = "215mm 330mm", margin = "15mm 20mm", cls = "", hint = "", rosterControls = null } = {}) {
  $("#pgstyle").textContent = `@page{size:${size};margin:${margin}}`;
  const el = $("#sp");
  const rcHtml = rosterControls ? `
    <select id="sp-paper" title="Ukuran kertas">
      <option value="f4" ${rosterControls.paper === 'f4' ? 'selected' : ''}>F4 / Folio (215×330)</option>
      <option value="legal" ${rosterControls.paper === 'legal' ? 'selected' : ''}>Legal (216×356)</option>
      <option value="a4" ${rosterControls.paper === 'a4' ? 'selected' : ''}>A4 (210×297)</option>
    </select>
    <select id="sp-orient" title="Orientasi kertas">
      <option value="landscape" ${rosterControls.orient === 'landscape' ? 'selected' : ''}>Lanskap</option>
      <option value="portrait" ${rosterControls.orient === 'portrait' ? 'selected' : ''}>Potret</option>
    </select>` : "";

  el.innerHTML = `<div class="bar">
      <button class="btn" onclick="window.print()">Cetak / Simpan PDF</button>
      ${rcHtml}
      <button class="btn sec" onclick="closeDoc()">Tutup (Esc)</button>
      ${hint ? `<span style="color:#cbd5e1;font-size:12px;margin-left:auto">${hint}</span>` : ""}
    </div>
    <div class="sp-sheet ${cls}">${html}</div>`;

  if (rosterControls && typeof rosterControls.onChange === "function") {
    const upd = () => rosterControls.onChange($("#sp-paper").value, $("#sp-orient").value);
    $("#sp-paper").onchange = upd;
    $("#sp-orient").onchange = upd;
  }
  el.classList.add("on");
  el.scrollTop = 0;
}
window.showDoc = showDoc;

const closeDoc = () => $("#sp").classList.remove("on");
window.closeDoc = closeDoc;
document.addEventListener("keydown", e => { if (e.key === "Escape") closeDoc(); });

const row = (a, b, w = 155) => `<tr><td style="width:${w}px">${a}</td><td style="width:10px">:</td><td>${esc(b || "-")}</td></tr>`;
const tb = x => `<table>${x}</table>`;
const lahir = x => [x.tempat_lahir, x.tanggal_lahir ? tglIndo(x.tanggal_lahir) : ""].filter(Boolean).join(", ");

function sekolah() {
  const nama = SC.schoolName || "UPT SMP Negeri Satap 5 Rumbia";
  return {
    nama, sk: esc(SC.schoolName || "UPT SMP NEGERI SATAP 5 RUMBIA"),
    kep: SC.principalName || "", nip: SC.principalNip || "",
    ta: (SC.academicYear || "").split(" - ")[0]
  };
}

function kopHtml() {
  const h = sekolah();
  const img = s => s ? `<img src="${esc(s)}" style="height:72px" alt="">` : `<span style="width:72px"></span>`;
  return `<div class="kop">${img(SC.govLogo)}<div style="font-size:14pt;font-weight:bold;line-height:1.25">${esc(SC.govHeader || "")}<br>${esc(SC.deptHeader || "")}<br>${h.sk}<div style="font-size:9pt;font-weight:normal;font-style:italic;margin-top:2px">${esc(SC.schoolAddress || "")}</div></div>${img(SC.schoolLogo)}</div>`;
}

function tabelNilai(nilai) {
  const r = rataRata(nilai);
  return `<table class="nl"><thead><tr><th style="width:44px">No.</th><th>Mata Pelajaran</th><th style="width:90px">Nilai</th></tr></thead><tbody>${
    MAPEL.map((m, i) => `<tr><td style="text-align:center">${i + 1}</td><td>${esc(m.n)}</td><td style="text-align:center">${fmtN(nilai[m.k])}</td></tr>`).join("")
  }<tr><td colspan="2" style="text-align:center"><b>Rata - Rata</b></td><td style="text-align:center"><b>${fmtN(r)}</b></td></tr></tbody></table>`;
}

/* ---------- 8. Nilai Mapel & Impor Excel ---------- */
const nilaiGrid = (p, v = {}) => `<div class="grid3">${MAPEL.map(m => `<div><label>${m.s}</label><input id="${p}_${m.k}" type="number" step="any" min="0" max="100" value="${v[m.k] ?? ""}"></div>`).join("")}</div>`;
const bacaNilai = p => Object.fromEntries(MAPEL.map(m => [m.k, toNum($(`#${p}_${m.k}`).value)]));
const isiNilai = (p, v) => MAPEL.forEach(m => { $(`#${p}_${m.k}`).value = v?.[m.k] ?? ""; });

function loadXlsx() {
  if (window.XLSX) return Promise.resolve();
  return new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = XLSX_SRC; s.onload = ok;
    s.onerror = () => no(new Error("Pustaka Excel gagal dimuat. Periksa koneksi internet."));
    document.head.appendChild(s);
  });
}

async function bacaRekapExcel(file) {
  await loadXlsx();
  const wb = XLSX.read(new Uint8Array(await file.arrayBuffer()), { type: "array" });
  const ws = wb.Sheets[wb.SheetNames.includes("REKAP NILAI AKHIR") ? "REKAP NILAI AKHIR" : wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });
  const out = [];
  for (let i = 3; i < rows.length; i++) {
    const r = rows[i];
    if (!r || !r[4]) continue;
    const nilai = {}; MAPEL.forEach(m => nilai[m.k] = toNum(r[m.x]));
    out.push({ nomor: String(r[0] ?? ""), ttl: String(r[1] ?? ""), nisn: String(r[2] ?? ""), no_ijazah: String(r[3] ?? ""), nama: String(r[4]).trim(), nilai });
  }
  return out;
}

const rekapBox = p => `<div class="note"><b>Impor nilai dari Excel</b> <span style="color:var(--mut)">(sheet REKAP NILAI AKHIR)</span>
  <div class="grid"><div><label>File Excel</label><input type="file" id="${p}_file" accept=".xlsx,.xls,.csv"></div>
  <div><label>Pilih siswa dari Excel</label><select id="${p}_pick"></select></div></div></div>`;

function wireRekap(p, onPick) {
  const sel = $(`#${p}_pick`);
  const fill = () => { sel.innerHTML = REKAP.length ? REKAP.map((r, i) => `<option value="${i}">${esc(r.nama)}</option>`).join("") : `<option value="">(belum ada file)</option>`; };
  fill();
  $(`#${p}_file`).onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      REKAP = await bacaRekapExcel(f); fill();
      if (REKAP.length) { toast(`${REKAP.length} siswa dimuat dari Excel`); onPick(REKAP[0]); }
      else toast("Data siswa tidak ditemukan pada sheet tersebut", true);
    } catch (err) { toast(err.message, true); }
  };
  sel.onchange = () => { const r = REKAP[sel.value]; if (r) onPick(r); };
}

/* ---------- 9. Persuratan ---------- */
async function suratCtx(force) {
  await muatPengaturan();
  if (S.ok && !force) return;
  const [a, b, c, d, e] = await Promise.all([
    sb.from("silima_siswa").select("*").order("nama").limit(2000),
    sb.from("silima_guru").select("*").order("nama"),
    sb.from("roster_data").select("payload").eq("id", 1).maybeSingle(),
    sb.from("silima_pengaturan_sekolah").select("*").maybeSingle(),
    sb.from("silima_jenis_surat").select("*")
  ]);
  S.siswa = a.data || []; S.guru = b.data || [];
  const rosterPayload = c.data?.payload || {};
  SC = rosterPayload.schoolConfig || SC || {};
  ROSTER_PRESENSI_ORDER = Array.isArray(rosterPayload.presensiGuruOrder) ? rosterPayload.presensiGuruOrder.map(String) : null;
  if (isAdmin() && ASET.urutan_presensi_guru) {
    try {
      const asetIds = JSON.parse(ASET.urutan_presensi_guru);
      if (Array.isArray(asetIds) && asetIds.length) {
        const norm = asetIds.map(String);
        if (JSON.stringify(norm) !== JSON.stringify(ROSTER_PRESENSI_ORDER)) {
          ROSTER_PRESENSI_ORDER = norm;
          window.ROSTER?.setPresensiGuruOrder(norm);
        }
      }
    } catch (_) {}
  }
  if (d.data) S.set = d.data;
  if (ASET.kode_surat) S.set.kode_surat = ASET.kode_surat;
  S.arsip = Object.fromEntries((e.data || []).map(x => [x.kode, x.kode_arsip]));
  S.ok = 1;
  applySchoolBrandingUI();
}
window.suratCtx = suratCtx;

function nomorOtomatis(jk, yr, list = riwayat) {
  return list.filter(r => r.jenis === jk && new Date(r.tanggal_surat + "T00:00:00").getFullYear() === yr)
             .reduce((m, r) => Math.max(m, Number(r.nomor_urut) || 0), 0) + 1;
}
function getNextNomorUrut(jk, tglStr, list = riwayat) {
  const yr = new Date((tglStr || hariIni()) + "T00:00:00").getFullYear();
  const v = NOMOR[`${jk}_${yr}`];
  return v ? Number(v) : nomorOtomatis(jk, yr, list);
}
function formatNomorLengkap(noUrut, jk, tglStr, extraKode = null) {
  const d = new Date((tglStr || hariIni()) + "T00:00:00");
  const pad = String(Math.max(1, Number(noUrut) || 1)).padStart(3, "0");
  const arsip = S.arsip[jk] || KODE_DEFAULT[jk] || extraKode?.[jk] || "400.3.5.8";
  return `${pad}/${arsip}/${S.set.kode_surat}/${ROM[d.getMonth()]}/${d.getFullYear()}`;
}

function extractNomorUrutSort(r) {
  const n = Number(r?.nomor_urut);
  if (!isNaN(n) && n > 0) return n;
  const m = String(r?.nomor_lengkap || "").match(/\d+/);
  return m ? Number(m[0]) : Number.MAX_SAFE_INTEGER;
}
function sortByNomorSurat(a, b) {
  const na = extractNomorUrutSort(a);
  const nb = extractNomorUrutSort(b);
  if (na !== nb) return na - nb;
  return String(a?.nomor_lengkap || "").localeCompare(String(b?.nomor_lengkap || ""), "id", { numeric: true });
}
window.sortByNomorSurat = sortByNomorSurat;

async function suratPage(activeTab) {
  if (activeTab) suratTab = activeTab;
  const m = $("#main");
  m.innerHTML = `<div class="head"><h2>Persuratan</h2></div><div class="empty">Memuat...</div>`;
  await suratCtx();
  const { data } = await sb.from("silima_surat_log").select("*").order("created_at", { ascending: false }).limit(300);
  riwayat = (data || []).filter(r => !String(r.jenis || "").startsWith("sk_")).sort(sortByNomorSurat);
  m.innerHTML = `<div class="head"><h2>Persuratan</h2></div>
  <div class="tabs">
    <button class="tab ${suratTab === "buat" ? "on" : ""}" data-st="buat">Buat Surat</button>
    <button class="tab ${suratTab === "nomor" ? "on" : ""}" data-st="nomor">Atur Nomor Urut</button>
    <button class="tab ${suratTab === "riwayat" ? "on" : ""}" data-st="riwayat">Riwayat Surat (${riwayat.length})</button>
  </div><div id="surat-body"></div>`;
  document.querySelectorAll(".tab[data-st]").forEach(b => b.onclick = () => { editingSurat = null; suratPage(b.dataset.st); });
  if (suratTab === "buat") renderTabBuat();
  else if (suratTab === "nomor") renderTabNomor();
  else renderTabRiwayat();
}

function renderTabBuat() {
  const ed = editingSurat, edDet = ed?.detail || {};
  $("#surat-body").innerHTML = `
  <div class="panel pad">
    ${ed ? `<div class="note" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <span><b>Mode Edit Surat:</b> Mengubah surat nomor <b>${esc(ed.nomor_lengkap)}</b></span>
      <button type="button" class="btn sec sm" id="scancel_edit">Batal Edit</button>
    </div>` : ""}
    <div class="surat-dua">
    <aside class="jenis pc"><h3>Jenis surat</h3>${Object.entries(JENIS).map(([k, v]) => `<button type="button" data-jenis="${k}" ${ed ? "disabled" : ""}>${v.n}</button>`).join("")}</aside>
    <div id="sisian">
    <h3 class="surat-nama pc" id="snama"></h3>
    <div class="grid" data-langkah="3">
      <div><label>Tanggal Surat *</label><input id="st" type="date" value="${ed ? esc(ed.tanggal_surat) : hariIni()}"></div>
      <div><label>Nomor Urut *</label><input id="sno" type="number" min="1"></div>
      <div><label>Nomor Lengkap</label><div class="preview-no" id="sprev">-</div></div>
      <div><label>Tempat Ditandatangani *</label><input id="stmpt" type="text" placeholder="Contoh: Sarroanging / Rumbia" value="${esc(ed ? (edDet.tmpt || "") : lsGet("silima_last_tempat"))}"></div>
      <div><label>Status Penandatangan</label><select id="sttd_role"><option value="definitif">Kepala Sekolah</option><option value="plt">Plt. Kepala Sekolah</option><option value="plh">Plh. Kepala Sekolah</option></select></div>
      ${(ASET.ttd_kepsek || ASET.stempel) ? `<div class="full"><label style="display:flex;gap:8px;align-items:center;font-weight:500;color:var(--tx);cursor:pointer;margin-top:14px"><input type="checkbox" id="sdig">Sertakan tanda tangan digital &amp; stempel Kepala Sekolah pada surat ini</label></div>` : ""}
    </div>
    <div data-langkah="1">
      <div class="hp"><label>Jenis Surat *</label><select id="sj" ${ed ? "disabled" : ""}>${Object.entries(JENIS).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join("")}</select></div>
      <div class="grid" id="sx"></div>
    </div>
    <div data-langkah="2" id="sw"></div>
    <div data-langkah="4" class="hp periksa" id="speriksa"></div>
    <div class="err" id="se" role="alert"></div>
    <div class="row pc">
      ${ed ? `<button type="button" class="btn sec" id="scancel_btn">Batal</button>` : ""}
      <button class="btn" id="sbtn">${ed ? "Simpan perubahan" : "Simpan dan cetak"}</button>
    </div>
    </div></div>
  </div>`;
  const updatePreviewNo = () => { $("#sprev").textContent = formatNomorLengkap($("#sno").value, $("#sj").value, $("#st").value); };
  const syncNomor = () => { $("#sno").value = getNextNomorUrut($("#sj").value, $("#st").value); updatePreviewNo(); };
  $("#sj").onchange = () => { syncNomor(); suratForm(); };
  document.querySelectorAll("[data-jenis]").forEach(b => b.onclick = () => { $("#sj").value = b.dataset.jenis; $("#se").textContent = ""; $("#sj").onchange(); });
  $("#st").onchange = () => { if (!editingSurat) syncNomor(); else updatePreviewNo(); };
  $("#sno").oninput = updatePreviewNo;
  $("#sbtn").onclick = buatSurat;
  if (ed) {
    const cancelEdit = () => { editingSurat = null; suratPage("riwayat"); };
    $("#scancel_edit").onclick = cancelEdit;
    $("#scancel_btn").onclick = cancelEdit;
    $("#sj").value = ed.jenis;
    $("#sno").value = ed.nomor_urut;
    $("#sttd_role").value = edDet.ttd_role || "definitif";
    if ($("#sdig")) $("#sdig").checked = !!edDet.ttd_digital;
    updatePreviewNo();
    suratForm();
    isiFormEditSurat(ed);
  } else {
    syncNomor(); suratForm();
  }
  bertahap($("#sisian"), {
    judul: ["Surat apa yang mau dibuat?", () => JENIS[$("#sj").value].who === "guru*" ? "Siapa yang ditugaskan?" : "Surat ini untuk siapa?", "Nomor dan tanggalnya sudah benar?", "Periksa suratnya"],
    galat: $("#se"),
    periksa: () => {
      const s = kumpulSurat(); if (!s) return false;
      lembar($("#speriksa"), htmlSurat({ jenis: s.jk, nomor_lengkap: s.nomor, detail: s.d }));
      return true;
    },
    simpan: ed ? "Simpan perubahan" : "Simpan dan cetak", tombol: () => $("#sbtn").click()
  });
}

/* ---------- Isian bertahap untuk layar HP ----------
   Di laptop semua bagian [data-langkah] terlihat sekaligus. Di HP hanya satu
   langkah yang tampil; isiannya sama, jadi tidak hilang bila layar diputar. */
function bertahap(root, { judul, galat, periksa, simpan, tombol, mulai = 1, pindah }) {
  const n = judul.length, atas = document.createElement("div"), bawah = document.createElement("div");
  atas.className = "hp tahap-atas"; bawah.className = "hp tahap-bawah";
  root.prepend(atas); root.append(bawah);
  root.addEventListener("input", () => { galat.textContent = ""; });
  let k = mulai;
  const cek = () => {
    for (const bag of root.querySelectorAll(`[data-langkah="${k}"]`)) for (const l of bag.querySelectorAll("label")) {
      if (!l.offsetParent || !/\*\s*$/.test(l.textContent)) continue;
      const nama = l.textContent.replace(/\(.*?\)|\*|^\s*\d+\.\s*/g, "").trim(), pilih = l.parentElement.querySelector(":scope > .chk");
      if (pilih) { if (!pilih.querySelector("input:checked")) return `Pilih paling sedikit satu nama.`; continue; }
      const f = l.parentElement.querySelector("input:not([type=checkbox]),select,textarea");
      if (f && f.offsetParent && !f.value.trim()) { f.focus(); return `Isi dulu: ${nama}.`; }
    }
    return "";
  };
  const gambar = () => {
    root.querySelectorAll("[data-langkah]").forEach(b => b.classList.toggle("lewat", Number(b.dataset.langkah) !== k));
    const j = judul[k - 1];
    atas.innerHTML = `<p>Langkah ${k} dari ${n}</p><div aria-hidden="true">${judul.map((_, i) => `<i class="${i < k ? "sudah" : ""}"></i>`).join("")}</div><h3 tabindex="-1">${typeof j === "function" ? j() : j}</h3>`;
    bawah.innerHTML = `${k > 1 ? `<button type="button" class="btn sec">Kembali</button>` : ""}<button type="button" class="btn">${k < n ? "Lanjut" : simpan}</button>`;
    const [a, b] = k > 1 ? bawah.children : [null, bawah.children[0]];
    if (a) a.onclick = () => ke(k - 1);
    b.onclick = () => {
      if (k === n) return tombol();
      galat.textContent = cek(); if (galat.textContent) return;
      if (k === n - 1 && !periksa()) return;
      ke(k + 1);
    };
    pindah?.(k);
  };
  const ke = x => { k = x; galat.textContent = ""; gambar(); atas.querySelector("h3").focus({ preventScroll: true }); atas.scrollIntoView({ block: "start" }); };
  gambar();
}
// Lembar periksa memakai gaya cetakan yang sama dengan #sp.
function lembar(el, html) {
  if (!$("#gaya-lembar")) {
    const css = [];
    for (const s of document.styleSheets) try { for (const r of s.cssRules) if (r.selectorText?.startsWith("#sp ") && !/\.bar|\.sp-sheet/.test(r.selectorText)) css.push(r.cssText.replaceAll("#sp ", ".lembar ")); } catch (_) { /* berkas gaya dari situs lain */ }
    document.head.appendChild(Object.assign(document.createElement("style"), { id: "gaya-lembar", textContent: css.join("\n") }));
  }
  el.innerHTML = `<div class="lembar">${html}</div>`;
}

function isiFormEditSurat(ed) {
  const j = JENIS[ed.jenis], d = ed.detail || {};
  if (!j) return;
  if (j.who === "guru*") {
    const ids = new Set((d.orang || []).map(o => String(o.id)));
    const names = new Set((d.orang || []).map(o => (o.nama || "").toLowerCase()));
    document.querySelectorAll("#sw input[type='checkbox']").forEach(cb => {
      const g = S.guru.find(x => String(x.id) === String(cb.value));
      cb.checked = ids.has(String(cb.value)) || (g && names.has((g.nama || "").toLowerCase()));
    });
  } else if (j.who === "siswa_masuk") {
    const o = d.orang || {};
    $("#sm_nama").value = o.nama || "";
    $("#sm_nisn").value = o.nisn || "";
    $("#sm_tmplahir").value = o.tempat_lahir || "";
    $("#sm_tgllahir").value = o.tanggal_lahir || "";
    if (o.jk) $("#sm_jk").value = o.jk;
    if (o.kelas) $("#sm_kelas").value = o.kelas;
    $("#sm_asal").value = o.sekolah_asal || "";
    $("#sm_ortu").value = o.nama_ortu || "";
    $("#sm_alasan").value = o.alasan || "";
  } else {
    const o = d.orang || {};
    if (j.who === "siswa" || j.who === "siswa_lulus") {
      if ($("#skelas")) {
        $("#skelas").value = o.kelas && [...$("#skelas").options].some(opt => opt.value === o.kelas) ? o.kelas : "";
        $("#skelas").onchange();
      }
    }
    if ($("#sp1") && o.id) {
      if ($("#skelas") && ![...$("#sp1").options].some(opt => opt.value === String(o.id))) {
        $("#skelas").value = "";
        $("#skelas").onchange();
      }
      $("#sp1").value = o.id;
    }
    if (j.who === "siswa_lulus" && d.nilai) {
      $("#skl_mode").value = "nilai";
      $("#skl_nilai").hidden = false;
      isiNilai("sn", d.nilai);
    }
  }
  document.querySelectorAll("[data-s]").forEach(inp => {
    if (d[inp.dataset.s] !== undefined) inp.value = d[inp.dataset.s];
  });
}

function siswaPickerHtml() {
  const kls = [...new Set(S.siswa.map(x => x.kelas).filter(Boolean))].sort();
  return `<div class="grid softbox">
    <div><label style="margin-top:0">1. Pilih Kelas Siswa</label><select id="skelas"><option value="">-- Semua Kelas (${S.siswa.length} siswa) --</option>${kls.map(k => `<option value="${esc(k)}">Kelas ${esc(k)}</option>`).join("")}</select></div>
    <div><label style="margin-top:0">2. Pilih Nama Siswa *</label><select id="sp1"></select></div></div>`;
}
function wireSiswaPicker(preferIX) {
  const fill = () => {
    const k = $("#skelas").value, list = k ? S.siswa.filter(s => s.kelas === k) : S.siswa;
    $("#sp1").innerHTML = list.length
      ? list.map(x => `<option value="${x.id}">${esc(x.nama)}${x.nisn ? " (NISN: " + esc(x.nisn) + ")" : ""}${!k && x.kelas ? " - " + esc(x.kelas) : ""}</option>`).join("")
      : `<option value="">Tidak ada siswa di kelas ini</option>`;
  };
  $("#skelas").onchange = fill;
  if (preferIX) { const k9 = [...$("#skelas").options].find(o => /^(kelas )?(ix|9)/i.test(o.text.trim()) && o.value); if (k9) $("#skelas").value = k9.value; }
  fill();
}

function suratForm() {
  const jk = $("#sj").value, j = JENIS[jk];
  $("#snama").textContent = j.n;
  document.querySelectorAll("[data-jenis]").forEach(b => b.setAttribute("aria-pressed", b.dataset.jenis === jk));
  if (j.who === "guru*") {
    $("#sw").innerHTML = `<label>Guru yang Ditugaskan *</label>
      <div class="chk pilih">${S.guru.length ? S.guru.map(g => `<label><input type="checkbox" value="${g.id}"><span>${esc(g.nama)}</span></label>`).join("") : "<span style='color:var(--mut)'>Belum ada data guru.</span>"}</div>`;
  } else if (j.who === "guru") {
    $("#sw").innerHTML = `<label>Pilih Guru *</label><select id="sp1">${S.guru.map(x => `<option value="${x.id}">${esc(x.nama)}${x.nip ? " - NIP. " + esc(x.nip) : ""}</option>`).join("")}</select>`;
  } else if (j.who === "siswa") {
    $("#sw").innerHTML = siswaPickerHtml();
    wireSiswaPicker();
  } else if (j.who === "siswa_lulus") {
    $("#sw").innerHTML = siswaPickerHtml() + `
      <div class="softbox"><label style="margin-top:0">3. Nilai Mata Pelajaran pada Surat</label>
        <select id="skl_mode"><option value="tanpa">Tanpa nilai (hanya keterangan lulus)</option><option value="nilai">Dengan nilai mata pelajaran</option></select>
        <div id="skl_nilai" hidden style="margin-top:10px">${rekapBox("sk")}<div style="margin-top:6px">${nilaiGrid("sn")}</div></div></div>`;
    wireSiswaPicker(true);
    $("#skl_mode").onchange = () => { $("#skl_nilai").hidden = $("#skl_mode").value !== "nilai"; };
    wireRekap("sk", r => {
      isiNilai("sn", r.nilai);
      const n = String(r.nisn || "").trim(), nm = r.nama.toLowerCase();
      const s = S.siswa.find(x => n && String(x.nisn || "").trim() === n) || S.siswa.find(x => (x.nama || "").trim().toLowerCase() === nm);
      if (s) { $("#skelas").value = ""; $("#skelas").onchange(); $("#sp1").value = s.id; }
      else toast("Siswa tidak ditemukan di Data Siswa. Pilih nama secara manual.", true);
    });
  } else if (j.who === "siswa_masuk") {
    const kls = [...new Set(S.siswa.map(x => x.kelas).filter(Boolean))].sort();
    $("#sw").innerHTML = `
      <div class="softbox">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px">
          <b style="font-size:13.5px">Data Calon Siswa Pindah Masuk</b>
          ${S.siswa.length ? `<div style="display:flex;gap:6px;align-items:center">
            <select id="sp_ambil_kelas" style="padding:4px 8px;font-size:12px;width:auto"><option value="">Semua Kelas</option>${kls.map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join("")}</select>
            <select id="sp_ambil" style="padding:4px 8px;font-size:12px;max-width:210px"><option value="">-- Isi otomatis dari Data Siswa --</option></select></div>` : ""}
        </div>
        <div class="grid">
          <div><label>Nama Lengkap Siswa *</label><input id="sm_nama"></div>
          <div><label>NISN</label><input id="sm_nisn"></div>
          <div><label>Tempat Lahir *</label><input id="sm_tmplahir"></div>
          <div><label>Tanggal Lahir *</label><input id="sm_tgllahir" type="date"></div>
          <div><label>Jenis Kelamin *</label><select id="sm_jk"><option value="Laki-laki">Laki-laki</option><option value="Perempuan">Perempuan</option></select></div>
          <div><label>Diterima di Kelas *</label><select id="sm_kelas"><option value="VII">Kelas VII</option><option value="VIII">Kelas VIII</option><option value="IX">Kelas IX</option>${kls.filter(k => !["VII","VIII","IX"].includes(k)).map(k => `<option value="${esc(k)}">Kelas ${esc(k)}</option>`).join("")}</select></div>
          <div><label>Sekolah Asal *</label><input id="sm_asal"></div>
          <div><label>Nama Orang Tua / Wali *</label><input id="sm_ortu"></div>
          <div class="full"><label>Alasan Pindah *</label><input id="sm_alasan" placeholder="Mengikuti kepindahan tugas orang tua / domisili"></div>
        </div></div>`;
    if (S.siswa.length) {
      const fillDropdown = () => {
        const kf = $("#sp_ambil_kelas").value, list = kf ? S.siswa.filter(s => s.kelas === kf) : S.siswa;
        $("#sp_ambil").innerHTML = `<option value="">-- Isi otomatis dari Data Siswa --</option>` + list.map(s => `<option value="${s.id}">${esc(s.nama)} (${esc(s.kelas || "-")})</option>`).join("");
      };
      $("#sp_ambil_kelas").onchange = fillDropdown;
      $("#sp_ambil").onchange = () => {
        const s = S.siswa.find(x => x.id === $("#sp_ambil").value); if (!s) return;
        $("#sm_nama").value = s.nama || ""; $("#sm_nisn").value = s.nisn || "";
        $("#sm_tmplahir").value = s.tempat_lahir || ""; $("#sm_tgllahir").value = s.tanggal_lahir || "";
        $("#sm_jk").value = s.jk === "P" ? "Perempuan" : "Laki-laki";
        if (s.kelas) $("#sm_kelas").value = s.kelas;
        $("#sm_asal").value = s.sekolah_asal || ""; $("#sm_ortu").value = s.nama_ibu || "";
      };
      fillDropdown();
    }
  }

  $("#sx").innerHTML = j.f.map(([k, l, t]) => `<div class="${t === "date" ? "" : "full"}"><label>${l}${t === "opt" ? "" : " *"}</label><input data-s="${k}" type="${t === "date" ? "date" : "text"}"></div>`).join("");
  if (jk === "keterangan_lulus") { const el = document.querySelector('[data-s="tgl_lulus"]'); if (el) el.value = lsGet("silima_tgl_lulus"); }

  // Auto-fill Mata Pelajaran from Roster for Aktif Mengajar
  if (jk === "aktif_mengajar" && $("#sp1")) {
    const autofillMapel = () => {
      const g = S.guru.find(x => x.id === $("#sp1").value);
      const sum = g && window.ROSTER ? window.ROSTER.getTeacherScheduleSummary(g) : null;
      const inp = document.querySelector('[data-s="mapel"]');
      if (inp && sum?.subjects?.length) inp.value = sum.subjects.map(s => s.mapel).join(", ");
    };
    $("#sp1").onchange = autofillMapel;
    autofillMapel();
  }
}

// Mengumpulkan dan memeriksa isian surat tanpa menyimpan.
function kumpulSurat() {
  const jk = $("#sj").value, j = JENIS[jk], tgl = $("#st").value, noUrut = Number($("#sno").value), tmpt = $("#stmpt").value.trim(), E = $("#se");
  E.textContent = "";
  if (!tgl) { E.textContent = "Isi tanggal surat."; return null; }
  if (!noUrut || noUrut < 1) { E.textContent = "Nomor urut surat minimal 1."; return null; }
  if (!tmpt) { E.textContent = "Isi tempat ditandatangani."; return null; }

  const d = { tgl, tmpt, ttd_role: $("#sttd_role").value };
  document.querySelectorAll("[data-s]").forEach(i => d[i.dataset.s] = i.value.trim());
  if (j.f.some(([k, , t]) => t !== "opt" && !d[k])) { E.textContent = "Lengkapi semua isian wajib."; return null; }

  let nama;
  if (j.who === "guru*") {
    d.orang = [...document.querySelectorAll("#sw input:checked")].map(c => S.guru.find(g => g.id === c.value));
    if (!d.orang.length) { E.textContent = "Pilih minimal satu guru."; return null; }
    nama = d.orang.map(o => o.nama).join(", ");
  } else if (j.who === "siswa_masuk") {
    const o = { nama: $("#sm_nama").value.trim(), nisn: $("#sm_nisn").value.trim(), tempat_lahir: $("#sm_tmplahir").value.trim(),
      tanggal_lahir: $("#sm_tgllahir").value, jk: $("#sm_jk").value, kelas: $("#sm_kelas").value,
      sekolah_asal: $("#sm_asal").value.trim(), nama_ortu: $("#sm_ortu").value.trim(), alasan: $("#sm_alasan").value.trim() };
    if (!o.nama || !o.tempat_lahir || !o.tanggal_lahir || !o.sekolah_asal || !o.nama_ortu || !o.alasan) { E.textContent = "Lengkapi semua data wajib calon siswa."; return null; }
    d.orang = o; nama = o.nama;
  } else {
    const src = j.who === "guru" ? S.guru : S.siswa;
    d.orang = src.find(x => x.id === $("#sp1")?.value);
    if (!d.orang) { E.textContent = "Pilih nama terlebih dahulu."; return null; }
    nama = d.orang.nama;
    if (j.who === "siswa_lulus" && $("#skl_mode").value === "nilai") {
      const nl = bacaNilai("sn");
      if (Object.values(nl).some(v => v == null || v < 0 || v > 100)) { E.textContent = "Isi semua nilai (0–100)."; return null; }
      d.nilai = nl;
    }
  }

  const yr = new Date(tgl + "T00:00:00").getFullYear(), key = `${jk}_${yr}`;
  const nomor = formatNomorLengkap(noUrut, jk, tgl);
  const jab = d.ttd_role === "plt" ? "Plt. Kepala Sekolah" : d.ttd_role === "plh" ? "Plh. Kepala Sekolah" : "Kepala Sekolah";
  d.penandatangan = `${sekolah().kep} (${jab})`;
  d.ttd_digital = !!$("#sdig")?.checked;
  return { jk, tgl, noUrut, tmpt, d, nama, yr, key, nomor };
}

async function buatSurat() {
  const s = kumpulSurat(), E = $("#se");
  if (!s) return;
  const { jk, tgl, noUrut, tmpt, d, nama, yr, key, nomor } = s;
  lsSet("silima_last_tempat", tmpt);
  if (jk === "keterangan_lulus") lsSet("silima_tgl_lulus", d.tgl_lulus);

  $("#sbtn").disabled = true;
  let dupQ = sb.from("silima_surat_log").select("nomor_lengkap").eq("jenis", jk).eq("nomor_urut", noUrut)
    .gte("tanggal_surat", `${yr}-01-01`).lte("tanggal_surat", `${yr}-12-31`);
  if (editingSurat) dupQ = dupQ.neq("id", editingSurat.id);
  const dup = await dupQ.limit(1);
  if (dup.data?.length) { $("#sbtn").disabled = false; E.textContent = `Nomor urut ${noUrut} sudah dipakai (${dup.data[0].nomor_lengkap}).`; return; }

  const payload = { jenis: jk, nomor_urut: noUrut, nomor_lengkap: nomor, tanggal_surat: tgl, nama_utama: nama, detail: d };
  if (editingSurat) {
    const res = await sb.from("silima_surat_log").update(payload).eq("id", editingSurat.id).select();
    $("#sbtn").disabled = false;
    if (res.error) { E.textContent = res.error.message; return; }
    if (!res.data?.length) { E.textContent = "Perubahan tidak tersimpan: periksa izin edit di database."; return; }
    const editedId = editingSurat.id;
    editingSurat = null;
    toast("Perubahan surat disimpan: " + nomor);
    preview({ id: editedId, jenis: jk, nomor_lengkap: nomor, detail: d });
    suratPage("riwayat");
    return;
  }

  const res = await sb.from("silima_surat_log").insert(payload);
  $("#sbtn").disabled = false;
  if (res.error) { E.textContent = res.error.message; return; }

  if (NOMOR[key] !== undefined) { NOMOR[key] = noUrut + 1; await sb.from("silima_nomor_urut").upsert({ jenis: jk, tahun: yr, berikutnya: noUrut + 1 }); }

  toast("Surat tersimpan: " + nomor);
  preview({ jenis: jk, nomor_lengkap: nomor, detail: d });
  suratPage("buat");
}

function renderTabNomor() {
  const yrNow = new Date().getFullYear();
  $("#surat-body").innerHTML = `
  <div class="panel pad">
    <div class="note" style="margin-bottom:16px"><b>Pengaturan Nomor Urut Surat (${yrNow})</b><br>
      Sesuaikan angka urut berikutnya agar selaras dengan buku agenda manual sekolah.</div>
    <div class="tw"><table>
      <thead><tr><th>Jenis Surat</th><th>Kode Arsip</th><th>Nomor Terakhir</th><th style="width:180px">Nomor Berikutnya</th><th>Contoh Format Lengkap</th></tr></thead>
      <tbody>${Object.entries(JENIS).map(([jk, v]) => {
        const maxDb = riwayat.filter(r => r.jenis === jk && new Date(r.tanggal_surat + "T00:00:00").getFullYear() === yrNow).reduce((m, r) => Math.max(m, Number(r.nomor_urut) || 0), 0);
        const nextVal = getNextNomorUrut(jk, hariIni());
        return `<tr><td><b>${esc(v.n)}</b></td><td><span class="badge">${esc(S.arsip[jk] || KODE_DEFAULT[jk] || "400.3.5.8")}</span></td>
          <td>${maxDb ? String(maxDb).padStart(3, "0") : "<span style='color:var(--mut)'>Belum ada</span>"}</td>
          <td><input type="number" min="1" class="no-cfg" data-jk="${jk}" value="${nextVal}"></td>
          <td><code id="ex_${jk}" style="color:var(--pri);font-weight:600">${formatNomorLengkap(nextVal, jk, hariIni())}</code></td></tr>`;
      }).join("")}</tbody></table></div>
    <div class="row"><button class="btn sec" id="btnResetNo">Reset Ikuti Riwayat</button><button class="btn" id="btnSaveNo">Simpan Pengaturan Nomor</button></div>
  </div>`;
  document.querySelectorAll(".no-cfg").forEach(inp => {
    inp.oninput = () => { $("#ex_" + inp.dataset.jk).textContent = formatNomorLengkap(inp.value, inp.dataset.jk, hariIni()); };
  });
  $("#btnSaveNo").onclick = async () => {
    const rows = [...document.querySelectorAll(".no-cfg")]
      .map(inp => ({ jenis: inp.dataset.jk, tahun: yrNow, berikutnya: Number(inp.value) }))
      .filter(r => r.berikutnya >= 1 && (NOMOR[`${r.jenis}_${r.tahun}`] !== undefined || r.berikutnya !== nomorOtomatis(r.jenis, r.tahun)));
    if (!rows.length) { toast("Tidak ada perubahan dari nomor otomatis"); return; }
    const { error } = await sb.from("silima_nomor_urut").upsert(rows);
    if (error) { toast("Gagal menyimpan: " + error.message, true); return; }
    rows.forEach(r => NOMOR[`${r.jenis}_${r.tahun}`] = r.berikutnya);
    toast("Nomor urut disimpan untuk semua pengguna");
  };
  $("#btnResetNo").onclick = async () => {
    const { error } = await sb.from("silima_nomor_urut").delete().eq("tahun", yrNow).in("jenis", Object.keys(JENIS));
    if (error) { toast("Gagal mereset: " + error.message, true); return; }
    Object.keys(NOMOR).forEach(k => { if (k.endsWith("_" + yrNow) && !k.startsWith("sk_")) delete NOMOR[k]; });
    toast("Nomor urut kembali mengikuti riwayat"); renderTabNomor();
  };
}

function renderTabRiwayat() {
  $("#surat-body").innerHTML = `
  <div class="panel">
    <div class="tools"><select id="rf_jenis"><option value="">Semua Jenis Surat</option>${Object.entries(JENIS).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join("")}</select>
      <input id="rf_q" placeholder="Cari nama atau nomor surat..."></div>
    <div class="tw" id="rw"></div><div class="foot" id="rw_ft"></div></div>`;
  const drawRw = () => {
    const fj = $("#rf_jenis").value, fq = ($("#rf_q").value || "").toLowerCase();
    const list = riwayat
      .filter(r => (!fj || r.jenis === fj) && (!fq || (r.nama_utama || "").toLowerCase().includes(fq) || (r.nomor_lengkap || "").toLowerCase().includes(fq)))
      .sort(sortByNomorSurat);
    $("#rw").innerHTML = list.length
      ? `<table><thead><tr><th>Tanggal</th><th>Nomor Surat</th><th>Jenis Surat</th><th>Nama / Tujuan</th><th>Tempat TTD</th><th></th></tr></thead><tbody>${
          list.map(r => `<tr><td>${tglIndo(r.tanggal_surat)}</td><td><b>${esc(r.nomor_lengkap)}</b></td>
            <td><span class="badge brand">${esc(JENIS[r.jenis]?.n || r.jenis)}</span>${r.detail?.nilai ? ' <span class="badge ok">+ nilai</span>' : ""}</td>
            <td>${esc(r.nama_utama)}</td><td>${esc(r.detail?.tmpt || "-")}</td>
            <td class="act"><button class="btn sec sm" onclick="preview(riwayat.find(x=>x.id==='${r.id}'))">Cetak Ulang</button>
              ${canEdit() ? `<button class="btn sec sm" onclick="editSurat('${r.id}')">Edit</button><button class="btn danger sm" onclick="hapusSurat('${r.id}')">Hapus</button>` : ""}</td></tr>`).join("")
        }</tbody></table>`
      : `<div class="empty">Tidak ada riwayat surat yang cocok.</div>`;
    $("#rw_ft").textContent = `Menampilkan ${list.length} dari ${riwayat.length} surat`;
  };
  $("#rf_jenis").onchange = drawRw; $("#rf_q").oninput = drawRw; drawRw();
}

function editSurat(id) {
  const r = riwayat.find(x => x.id === id);
  if (!r) return;
  editingSurat = r;
  suratPage("buat");
}

async function hapusSurat(id) {
  const r = riwayat.find(x => x.id === id);
  if (!r || !confirm(`Hapus riwayat surat nomor "${r.nomor_lengkap}"?`)) return;
  const { data, error } = await sb.from("silima_surat_log").delete().eq("id", id).select();
  if (error) { toast(error.message, true); return; }
  if (!data?.length) { toast("Riwayat tidak terhapus: periksa izin hapus di database.", true); return; }
  toast("Riwayat surat dihapus"); suratPage("riwayat");
}

const DOK = {
  surat_tugas: (d, o, h) => ({
    judul: "SURAT TUGAS",
    isi: `<p>${h.pre}${h.sk} menugaskan kepada:</p>` +
         o.map(g => tb(row("Nama", g.nama) + row("NIP", g.nip) + row("Pangkat/Gol.", g.pangkat_golongan) + row("Jabatan", g.tugas_tambahan || g.jabatan))).join("<br>") +
         `<p>Untuk mengikuti kegiatan <b>${esc(d.kegiatan)}</b> yang diselenggarakan oleh ${esc(d.penyelenggara)}, yang dilaksanakan pada:</p>` +
         tb(row("Hari/Tanggal", d.mulai === d.selesai ? tglIndo(d.mulai) : tglIndo(d.mulai) + " s.d. " + tglIndo(d.selesai)) + row("Tempat", d.tempat)) +
         `<p>Demikian surat tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab.</p>`
  }),
  aktif_mengajar: (d, o, h) => ({
    judul: "SURAT KETERANGAN AKTIF MENGAJAR",
    isi: h.kepala + tb(row("Nama", o.nama) + row("NIP", o.nip) + row("Pangkat/Gol.", o.pangkat_golongan) + row("Jabatan", "Guru " + d.mapel)) +
         `<p>adalah benar guru yang aktif melaksanakan tugas mengajar mata pelajaran <b>${esc(d.mapel)}</b> di ${h.sk} pada Tahun Pelajaran ${esc(h.ta)}.</p>` + h.tutup
  }),
  aktif_belajar: (d, o, h) => ({
    judul: "SURAT KETERANGAN AKTIF BELAJAR",
    isi: h.kepala + tb(row("Nama", o.nama) + row("NISN", o.nisn) + row("NIPD", o.nipd) + row("Tempat/Tgl. Lahir", lahir(o)) + row("Kelas", o.kelas)) +
         `<p>adalah benar peserta didik yang terdaftar dan masih aktif mengikuti proses pembelajaran di ${h.sk} pada Tahun Pelajaran ${esc(h.ta)}${d.keperluan ? ` untuk keperluan <b>${esc(d.keperluan)}</b>` : ""}.</p>` + h.tutup
  }),
  rekomendasi: (d, o, h) => ({
    judul: "SURAT REKOMENDASI PINDAH MASUK",
    isi: h.kepala + tb(row("Nama Siswa", o.nama) + row("NISN", o.nisn) + row("Tempat/Tgl. Lahir", lahir(o)) + row("Jenis Kelamin", o.jk) +
                       row("Sekolah Asal", o.sekolah_asal) + row("Diterima di Kelas", o.kelas) + row("Nama Orang Tua/Wali", o.nama_ortu)) +
         `<p>pada prinsipnya <b>dapat diterima / direkomendasikan pindah masuk</b> sebagai peserta didik pada ${h.sk} Tahun Pelajaran ${esc(h.ta)} di Kelas ${esc(o.kelas)} dengan alasan ${esc(d.alasan)}, sepanjang memenuhi ketentuan administrasi perpindahan peserta didik yang berlaku.</p>` +
         `<p>Demikian surat rekomendasi ini diberikan untuk dipergunakan sebagai kelengkapan administrasi pindah sekolah.</p>`
  }),
  keterangan_lulus: (d, o, h) => ({
    judul: "SURAT KETERANGAN LULUS",
    ringkas: !!d.nilai,
    isi: h.kepala + tb(row("Nama", o.nama) + row("Tempat/Tgl. Lahir", lahir(o)) + row("NISN", o.nisn) + row("NIPD", o.nipd) +
                       (d.no_peserta ? row("No. Peserta Ujian", d.no_peserta) : "") + row("Kelas", o.kelas)) +
         `<p>telah dinyatakan <b>LULUS</b> dari ${h.sk} pada Tahun Pelajaran ${esc(h.ta)}, terhitung sejak tanggal ${tglIndo(d.tgl_lulus)}.</p>` +
         (d.nilai ? `<p>Dengan nilai mata pelajaran sebagai berikut:</p>${tabelNilai(d.nilai)}` : "") +
         `<p>Surat keterangan ini berlaku sementara sampai dengan diterbitkannya ijazah.</p>` + h.tutup
  })
};

function htmlSurat(r) {
  const d = r.detail, jk = r.jenis, s = sekolah();
  const pre = d.ttd_role === "plt" ? "Plt. Kepala " : d.ttd_role === "plh" ? "Plh. Kepala " : "Kepala ";
  const h = {
    sk: s.sk, ta: s.ta, pre,
    kepala: `<p>Yang bertanda tangan di bawah ini:</p>` + tb(row("Nama", s.kep) + row("NIP", s.nip) + row("Jabatan", pre + s.nama)) + `<p>dengan ini menerangkan bahwa:</p>`,
    tutup: `<p>Demikian surat keterangan ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.</p>`
  };
  const dok = DOK[jk](d, d.orang, h);
  const jabTtd = d.ttd_role === "plt" ? "Plt. Kepala Sekolah" : d.ttd_role === "plh" ? "Plh. Kepala Sekolah" : "Kepala Sekolah";
  return `${kopHtml()}<div class="${dok.ringkas ? "ringkas" : ""}"><h3 class="jd">${dok.judul}</h3><div class="no">Nomor: ${esc(r.nomor_lengkap)}</div>${dok.isi}
    <div class="ttdrow"><div class="ttd">${ttdMetaHtml(d.tmpt || "Sarroanging", tglIndo(d.tgl))}Mengetahui,<br>${jabTtd}${ttdBox(d.ttd_digital)}<b><u>${esc(s.kep)}</u></b>${s.nip ? `<br>NIP. ${esc(s.nip)}` : ""}</div></div></div>`;
}
async function preview(r) { showDoc(htmlSurat(r)); }

/* ---------- 10. Transkrip Nilai ---------- */
async function transkripPage() {
  if (!isAdmin()) { nav("beranda"); return; }
  const m = $("#main");
  m.innerHTML = `<div class="head"><h2>Transkrip Nilai</h2></div><div class="empty">Memuat...</div>`;
  await suratCtx();
  const s = sekolah(), v = x => esc(x ?? "");
  m.innerHTML = `<div class="head"><h2>Transkrip Nilai</h2><span class="badge brand">Admin</span></div>
  <div class="panel pad">
    ${rekapBox("tr")}
    <div class="grid">
      <div><label>Nomor Transkrip</label><input id="tr_nomor"></div>
      <div><label>Satuan Pendidikan</label><input id="tr_satuan" value="${v(s.nama)}"></div>
      <div><label>NPSN</label><input id="tr_npsn" value="${v(SC.npsn || lsGet("silima_tr_npsn", "40314628"))}"></div>
      <div><label>Nama Lengkap *</label><input id="tr_nama"></div>
      <div><label>Tempat, Tanggal Lahir</label><input id="tr_ttl"></div>
      <div><label>NISN</label><input id="tr_nisn"></div>
      <div><label>Nomor Ijazah</label><input id="tr_noijazah"></div>
      <div><label>Tanggal Kelulusan *</label><input id="tr_tgllulus" type="date" value="${v(lsGet("silima_tgl_lulus"))}"></div>
      <div><label>Tempat Penetapan</label><input id="tr_tempat" value="${v(lsGet("silima_tr_tempat", "Jeneponto"))}"></div>
      <div><label>Tanggal Penetapan *</label><input id="tr_tgltetap" type="date" value="${hariIni()}"></div>
      <div><label>Nama Kepala Sekolah</label><input id="tr_kepala" value="${v(s.kep)}"></div>
      <div><label>NIP Kepala Sekolah</label><input id="tr_nip" value="${v(s.nip)}"></div>
    </div>
    <label style="margin-top:18px">Nilai Mata Pelajaran</label>${nilaiGrid("tn")}
    ${(ASET.ttd_kepsek || ASET.stempel) ? `<label style="display:flex;gap:8px;align-items:center;font-weight:500;color:var(--tx);cursor:pointer;margin-top:14px"><input type="checkbox" id="tr_dig">Sertakan tanda tangan digital &amp; stempel Kepala Sekolah</label>` : ""}
    <div class="err" id="tr_err"></div>
    <div class="row"><button class="btn sec" id="tr_clear">Bersihkan</button><button class="btn" id="tr_go">Pratinjau &amp; Cetak</button></div>
  </div>
  <div class="panel" style="margin-top:16px">
    <div class="tools"><b style="margin-right:auto">Riwayat Transkrip</b><input id="rt_q" placeholder="Cari nama / nomor / NISN..."></div>
    <div class="tw" id="rt"><div class="empty">Memuat...</div></div><div class="foot" id="rt_ft"></div>
  </div>`;

  wireRekap("tr", r => {
    $("#tr_nomor").value = r.nomor; $("#tr_nama").value = r.nama; $("#tr_ttl").value = r.ttl;
    $("#tr_nisn").value = r.nisn; $("#tr_noijazah").value = r.no_ijazah; isiNilai("tn", r.nilai);
  });
  $("#tr_clear").onclick = () => {
    ["nomor","nama","ttl","nisn","noijazah"].forEach(k => $("#tr_" + k).value = "");
    isiNilai("tn", null); $("#tr_err").textContent = ""; $("#tr_nama").focus();
  };
  $("#tr_go").onclick = async () => {
    const d = {
      nomor: $("#tr_nomor").value.trim(), satuan: $("#tr_satuan").value.trim(), npsn: $("#tr_npsn").value.trim(), nama: $("#tr_nama").value.trim(),
      ttl: $("#tr_ttl").value.trim(), nisn: $("#tr_nisn").value.trim(), no_ijazah: $("#tr_noijazah").value.trim(), tgl_lulus: $("#tr_tgllulus").value,
      tempat: $("#tr_tempat").value.trim(), tgl_tetap: $("#tr_tgltetap").value, kepala: $("#tr_kepala").value.trim(), nip: $("#tr_nip").value.trim(), nilai: bacaNilai("tn")
    };
    const E = $("#tr_err"); E.textContent = "";
    if (!d.nama) { E.textContent = "Nama lengkap wajib diisi."; return; }
    if (!d.tgl_lulus || !d.tgl_tetap) { E.textContent = "Tanggal kelulusan dan penetapan wajib diisi."; return; }
    if (Object.values(d.nilai).some(x => x != null && (x < 0 || x > 100))) { E.textContent = "Nilai harus 0 sampai 100."; return; }
    lsSet("silima_tgl_lulus", d.tgl_lulus); lsSet("silima_tr_tempat", d.tempat); lsSet("silima_tr_npsn", d.npsn);
    d.ttd_digital = !!$("#tr_dig")?.checked;
    d.penandatangan = `${d.kepala} (Kepala Sekolah)`;

    $("#tr_go").disabled = true;
    const ada = d.nomor ? riwayatTr.find(r => r.nomor === d.nomor && (r.nama || "").toLowerCase() === d.nama.toLowerCase()) : null;
    const rowData = { nomor: d.nomor || null, nama: d.nama, nisn: d.nisn || null, tgl_lulus: d.tgl_lulus, tgl_tetap: d.tgl_tetap, detail: d };
    const { error } = ada ? await sb.from("silima_transkrip_log").update(rowData).eq("id", ada.id) : await sb.from("silima_transkrip_log").insert(rowData);
    $("#tr_go").disabled = false;
    if (error) { E.textContent = "Gagal mencatat transkrip: " + error.message; return; }
    await muatRiwayatTr();
    cetakTranskrip(rowData);
  };
  $("#rt_q").oninput = () => drawRiwayatTr();
  muatRiwayatTr();
}

function transkripDoc(d) {
  const w = 230;
  return `${kopHtml()}<h3 class="jd">TRANSKRIP NILAI</h3><div class="no">Nomor : ${esc(d.nomor || "-")}</div>` +
    tb(row("Satuan Pendidikan", d.satuan, w) + row("Nomor Pokok Sekolah Nasional", d.npsn, w) + row("Nama Lengkap", d.nama, w) +
       row("Tempat, Tanggal Lahir", d.ttl, w) + row("Nomor Induk Siswa Nasional", d.nisn, w) + row("Nomor Ijazah", d.no_ijazah, w) +
       row("Tanggal Kelulusan", tglIndo(d.tgl_lulus), w)) +
    tabelNilai(d.nilai) +
    `<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:14px;page-break-inside:avoid">
       <div style="display:flex;align-items:flex-start;gap:28px;margin-left:auto">
         <div class="foto">Pas Foto<br>3 x 4</div>
         <div style="width:270px;text-align:left">${ttdMetaHtml(d.tempat || "Sarroanging", tglIndo(d.tgl_tetap))}Mengetahui,<br>Kepala Sekolah${ttdBox(d.ttd_digital)}<b><u>${esc(d.kepala)}</u></b>${d.nip ? `<br>NIP. ${esc(d.nip)}` : ""}</div>
       </div>
     </div>`;
}

/* ---------- 11. Presensi Bulanan ---------- */
const HARI = ["Min","Sen","Sel","Rab","Kam","Jum","Sab"];
const pad2 = n => String(n).padStart(2, "0");
const labelKelas = k => /^kelas\b/i.test(k) ? k : "Kelas " + k;
const akhirBulan = (th, bl) => `${th}-${pad2(bl)}-${pad2(new Date(th, bl, 0).getDate())}`;
let presTab = "guru";
let urutanDraft = [];

const getLiburExtra = () => LIBUR_DB;
function liburBulan(tahun, bulan) {
  const pfx = `${tahun}-${pad2(bulan)}-`, out = {};
  Object.entries({ ...KAL_LIBUR, ...LIBUR_NASIONAL, ...getLiburExtra() }).forEach(([k, v]) => { if (k.startsWith(pfx)) out[k] = v; });
  return out;
}
// Libur dari Kalender Akademik yang berhari-hari ditulis sebagai satu baris: "21 sampai 31".
function ringkasLibur(items) {
  const out = [], awal = new Map();
  items.forEach(([k, v]) => {
    const kal = !LIBUR_DB[k] && !LIBUR_NASIONAL[k] && KAL_LIBUR[k] === v, d = Number(k.slice(8));
    if (kal && awal.has(v)) { awal.get(v).z = d; return; }
    const r = { k, a: d, z: d, v, kal };
    if (kal) awal.set(v, r);
    out.push(r);
  });
  return out;
}

async function muatKalender() {
  const { data, error } = await sb.from("silima_kalender").select("*").order("mulai").limit(2000);
  if (error) return error;
  KALENDER = data || []; KAL_LIBUR = {};
  KALENDER.filter(x => x.kategori === "libur").forEach(x => {
    const d = new Date(x.mulai + "T00:00:00"), z = new Date(x.selesai + "T00:00:00");
    for (let i = 0; d <= z && i < 370; i++, d.setDate(d.getDate() + 1)) KAL_LIBUR[`${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`] = x.judul;
  });
}
const periode = () => ({ bulan: Number($("#pr_bulan").value), tahun: Number($("#pr_tahun").value) });
const periodeValid = p => p.bulan >= 1 && p.bulan <= 12 && p.tahun >= 2000 && p.tahun <= 2100;

function periodeHtml() {
  const now = new Date();
  return `<div class="grid"><div><label>Bulan *</label><select id="pr_bulan">${BLN.map((b, i) => `<option value="${i + 1}" ${i === now.getMonth() ? "selected" : ""}>${b}</option>`).join("")}</select></div>
  <div><label>Tahun *</label><input id="pr_tahun" type="number" min="2000" max="2100" value="${now.getFullYear()}"></div></div>`;
}
function pengesahanHtml() {
  const now = new Date(), defTgl = akhirBulan(now.getFullYear(), now.getMonth() + 1);
  return `<div class="grid">
    <div><label>Tempat Pengesahan *</label><input id="pr_tmpt" type="text" placeholder="Contoh: Sarroanging" value="${esc(lsGet("silima_last_tempat"))}"></div>
    <div><label>Tanggal Pengesahan *</label><input id="pr_tgl_ttd" type="date" value="${defTgl}"></div></div>`;
}
function sinkronTanggalPengesahan() {
  const p = periode(), el = $("#pr_tgl_ttd");
  if (el && periodeValid(p)) el.value = akhirBulan(p.tahun, p.bulan);
}

function urutGuruDefault() {
  const kn = (SC.principalName || "").trim().toLowerCase(), kp = String(SC.principalNip || "").trim();
  const isK = g => (kp && String(g.nip || "").trim() === kp) || (kn && (g.nama || "").trim().toLowerCase() === kn);
  return [...S.guru.filter(isK), ...S.guru.filter(g => !isK(g))];
}
function getUrutanGuruIds() {
  if (ASET.urutan_presensi_guru) {
    try {
      const ids = JSON.parse(ASET.urutan_presensi_guru);
      if (Array.isArray(ids) && ids.length) return ids.map(String);
    } catch (_) {}
  }
  if (Array.isArray(ROSTER_PRESENSI_ORDER) && ROSTER_PRESENSI_ORDER.length) return ROSTER_PRESENSI_ORDER;
  if (Array.isArray(window.ROSTER?.presensiGuruOrder) && window.ROSTER.presensiGuruOrder.length) {
    return window.ROSTER.presensiGuruOrder.map(String);
  }
  return null;
}
function urutGuru() {
  const def = urutGuruDefault();
  const ids = getUrutanGuruIds();
  if (!ids || !ids.length) return def;
  const map = new Map(def.map(g => [String(g.id), g]));
  const hasil = [];
  ids.forEach(sid => { if (map.has(sid)) { hasil.push(map.get(sid)); map.delete(sid); } });
  map.forEach(g => hasil.push(g));
  return hasil;
}

async function presensiPage(tab) {
  if (tab) presTab = tab;
  if (presTab === "urutan" && !canEdit()) presTab = "guru";
  const m = $("#main");
  m.innerHTML = `<div class="head"><h2>Presensi Bulanan</h2></div><div class="empty">Memuat...</div>`;
  await suratCtx(true);
  m.innerHTML = `<div class="head"><h2>Presensi Bulanan</h2></div>
  <div class="tabs">
    <button class="tab ${presTab === "guru" ? "on" : ""}" data-pt="guru">Presensi Guru</button>
    <button class="tab ${presTab === "siswa" ? "on" : ""}" data-pt="siswa">Presensi Siswa</button>
    ${canEdit() ? `<button class="tab ${presTab === "urutan" ? "on" : ""}" data-pt="urutan">Urutan Guru</button>` : ""}
  </div><div id="pr_wrap"></div>`;
  document.querySelectorAll(".tab[data-pt]").forEach(b => b.onclick = () => presensiPage(b.dataset.pt));

  if (presTab === "urutan") { urutanDraft = urutGuru().map(g => g.id); renderUrutanGuru(); return; }
  $("#pr_wrap").innerHTML = `<div class="split"><div class="panel pad" id="pr_form"></div><div class="panel pad" id="pr_libur"></div></div>`;
  presTab === "guru" ? formPresGuru() : formPresSiswa();
  const onPeriodeChange = () => { sinkronTanggalPengesahan(); drawLibur(); };
  $("#pr_bulan").onchange = onPeriodeChange;
  $("#pr_tahun").oninput = onPeriodeChange;
  drawLibur();
}

function formPresGuru() {
  const adaTtd = !!(ASET.ttd_kepsek || ASET.stempel);
  const defDays = window.ROSTER ? window.ROSTER.workDays : 6;
  $("#pr_form").innerHTML = `<h3 class="ph">Presensi Guru</h3>
    <p class="pm">Daftar hadir bulanan guru (F4 Lanskap). Tersinkron dengan mode hari kerja Roster (${defDays} hari).</p>
    ${periodeHtml()}
    <div><label>Hari Kerja</label><select id="pr_days"><option value="5" ${defDays === 5 ? "selected" : ""}>5 Hari Kerja (Sabtu &amp; Minggu merah)</option><option value="6" ${defDays === 6 ? "selected" : ""}>6 Hari Kerja (Minggu merah)</option></select></div>
    ${pengesahanHtml()}
    <label>Guru yang Dicantumkan (${S.guru.length})</label>
    <div class="chk">${S.guru.length ? urutGuru().map(g => `<label><input type="checkbox" class="pr_g" value="${g.id}" checked>${esc(g.nama)}${g.nip ? ` <span style="color:var(--mut)">· ${esc(g.nip)}</span>` : ""}</label>`).join("") : `<span style="color:var(--mut)">Belum ada data guru.</span>`}</div>
    <div class="note" style="margin-top:12px">Penandatangan: <b>Kepala Sekolah</b> ${SC.principalName ? "– " + esc(SC.principalName) : "(belum diatur)"}</div>
    ${adaTtd ? `<label style="display:flex;gap:8px;align-items:center;font-weight:500;color:var(--tx);cursor:pointer;margin-top:12px"><input type="checkbox" id="pr_dig">Sertakan tanda tangan digital &amp; stempel Kepala Sekolah</label>` : ""}
    <div class="err" id="pr_err"></div>
    <div class="row"><button class="btn sec" id="pr_all">Pilih / kosongkan semua</button><button class="btn" id="pr_go">Pratinjau &amp; Cetak</button></div>`;
  $("#pr_all").onclick = () => { const c = [...document.querySelectorAll(".pr_g")], on = c.some(x => !x.checked); c.forEach(x => x.checked = on); };
  $("#pr_go").onclick = () => {
    const p = periode(), E = $("#pr_err"); E.textContent = "";
    const tmpt = $("#pr_tmpt").value.trim(), tglTtd = $("#pr_tgl_ttd").value;
    if (!periodeValid(p)) { E.textContent = "Bulan atau tahun tidak valid."; return; }
    if (!tmpt || !tglTtd) { E.textContent = "Tempat dan tanggal pengesahan wajib diisi."; return; }
    const ids = [...document.querySelectorAll(".pr_g:checked")].map(c => String(c.value));
    const rows = urutGuru().filter(g => ids.includes(String(g.id)));
    if (!rows.length) { E.textContent = "Pilih minimal satu guru."; return; }
    lsSet("silima_last_tempat", tmpt);
    showDoc(presensiDoc({
      judul: "PRESENSI GURU", ...p, workDays: Number($("#pr_days").value),
      kolom: [{ h: "No", w: 8 }, { h: "Nama Guru / NIP", w: 64, c: "l" }],
      baris: rows.map((g, i) => [i + 1, `<b>${esc(g.nama)}</b><br><span style="font-size:8pt">NIP. ${esc(g.nip || "-")}</span>`]),
      rowH: 8,
      ttd: { jabatan: "Kepala Sekolah", nama: SC.principalName || "", nip: SC.principalNip || "", tempat: tmpt, tanggal: tglTtd, digital: !!$("#pr_dig")?.checked }
    }), { size: LANDSCAPE, margin: "10mm 12mm", hint: HINT_LANDSCAPE });
  };
}

function formPresSiswa() {
  const kls = [...new Set(S.siswa.map(x => x.kelas).filter(Boolean))].sort();
  const peran = ["Wali Kelas", "Guru Mata Pelajaran", "Guru Piket", "Pembina Ekstrakurikuler"];
  const defDays = window.ROSTER ? window.ROSTER.workDays : 6;
  $("#pr_form").innerHTML = `<h3 class="ph">Presensi Siswa</h3>
    <p class="pm">Daftar hadir bulanan siswa per kelas (F4 Lanskap).</p>
    <label>Kelas *</label>
    <select id="pr_kelas">${kls.length ? kls.map(k => `<option value="${esc(k)}">${esc(labelKelas(k))}</option>`).join("") : `<option value="">(Data Siswa masih kosong)</option>`}</select>
    <div class="pm" id="pr_cnt" style="margin-top:4px"></div>
    ${periodeHtml()}
    <div><label>Hari Kerja</label><select id="pr_days"><option value="5" ${defDays === 5 ? "selected" : ""}>5 Hari Kerja (Sabtu &amp; Minggu merah)</option><option value="6" ${defDays === 6 ? "selected" : ""}>6 Hari Kerja (Minggu merah)</option></select></div>
    ${pengesahanHtml()}
    <div class="grid">
      <div><label>Jenis Penandatangan</label><select id="pr_peran">${peran.map(p => `<option>${p}</option>`).join("")}</select></div>
      <div><label>Pilih dari Data Guru</label><select id="pr_pilih"><option value="">-- isi otomatis --</option>${S.guru.map(g => `<option value="${g.id}">${esc(g.nama)}</option>`).join("")}</select></div>
      <div><label>Nama Penandatangan *</label><input id="pr_nama" placeholder="Contoh: Riska, S.Pd"></div>
      <div><label>NIP (opsional)</label><input id="pr_nip"></div>
    </div>
    <div class="err" id="pr_err"></div>
    <div class="row"><button class="btn" id="pr_go">Pratinjau &amp; Cetak</button></div>`;
  const hit = () => { const k = $("#pr_kelas").value; $("#pr_cnt").textContent = k ? `${S.siswa.filter(s => s.kelas === k).length} siswa pada kelas ini` : ""; };
  $("#pr_kelas").onchange = hit; hit();
  $("#pr_pilih").onchange = () => { const g = S.guru.find(x => x.id === $("#pr_pilih").value); if (g) { $("#pr_nama").value = g.nama || ""; $("#pr_nip").value = g.nip || ""; } };
  $("#pr_go").onclick = () => {
    const p = periode(), E = $("#pr_err"); E.textContent = "";
    const tmpt = $("#pr_tmpt").value.trim(), tglTtd = $("#pr_tgl_ttd").value;
    if (!periodeValid(p)) { E.textContent = "Bulan atau tahun tidak valid."; return; }
    if (!tmpt || !tglTtd) { E.textContent = "Tempat dan tanggal pengesahan wajib diisi."; return; }
    const kelas = $("#pr_kelas").value, nama = $("#pr_nama").value.trim();
    const sis = S.siswa.filter(s => s.kelas === kelas);
    if (!kelas || !sis.length) { E.textContent = "Tidak ada siswa pada kelas terpilih."; return; }
    if (!nama) { E.textContent = "Nama penandatangan wajib diisi."; return; }
    lsSet("silima_last_tempat", tmpt);
    showDoc(presensiDoc({
      judul: "PRESENSI SISWA - " + labelKelas(kelas).toUpperCase(), ...p, workDays: Number($("#pr_days").value),
      kolom: [{ h: "No", w: 8 }, { h: "NISN / NIS", w: 30 }, { h: "Nama Siswa", w: 64, c: "l" }, { h: "L/P", w: 11 }],
      baris: sis.map((s, i) => [i + 1, esc(s.nisn || s.nipd || "-"), esc(s.nama), esc(s.jk || "-")]),
      rowH: sis.length > 30 ? 6 : 7,
      ttd: { jabatan: $("#pr_peran").value, nama, nip: $("#pr_nip").value.trim(), tempat: tmpt, tanggal: tglTtd, digital: false }
    }), { size: LANDSCAPE, margin: "10mm 12mm", hint: HINT_LANDSCAPE });
  };
}

function renderUrutanGuru() {
  const map = new Map(S.guru.map(g => [String(g.id), g]));
  const list = urutanDraft.map(id => map.get(String(id))).filter(Boolean);
  $("#pr_wrap").innerHTML = `<div class="panel pad">
    <h3 class="ph">Pengaturan Urutan Nama Presensi Guru</h3>
    <p class="pm">Atur urutan tampil nama guru pada lembar presensi menggunakan tombol panah.</p>
    ${list.length ? `<div class="tw" style="margin-top:12px;border:1px solid var(--bd);border-radius:10px"><table>
      <thead><tr><th style="width:54px">No</th><th>Nama Guru</th><th>NIP</th><th>Jabatan / Tugas</th><th style="width:110px;text-align:right">Geser</th></tr></thead>
      <tbody>${list.map((g, i) => `<tr>
        <td><b>${i + 1}</b></td><td><b>${esc(g.nama)}</b></td><td>${esc(g.nip || "-")}</td><td>${esc(g.tugas_tambahan || g.jabatan || "-")}</td>
        <td class="act"><button class="btn sec sm" data-mv="-1" data-idx="${i}" ${i === 0 ? "disabled" : ""}>▲</button>
          <button class="btn sec sm" data-mv="1" data-idx="${i}" ${i === list.length - 1 ? "disabled" : ""}>▼</button></td>
      </tr>`).join("")}</tbody></table></div>
    <div class="row"><button class="btn sec" id="ur_reset">Reset Default</button><button class="btn" id="ur_save">Simpan Urutan</button></div>`
    : `<div class="empty">Belum ada data guru.</div>`}</div>`;

  document.querySelectorAll("[data-mv]").forEach(btn => btn.onclick = () => {
    const idx = Number(btn.dataset.idx), target = idx + Number(btn.dataset.mv);
    if (target < 0 || target >= urutanDraft.length) return;
    [urutanDraft[idx], urutanDraft[target]] = [urutanDraft[target], urutanDraft[idx]];
    renderUrutanGuru();
  });
  if ($("#ur_reset")) $("#ur_reset").onclick = async () => {
    if (!confirm("Kembalikan urutan ke pengaturan awal?")) return;
    try {
      await hapusAset("urutan_presensi_guru");
      ROSTER_PRESENSI_ORDER = null;
      await window.ROSTER?.setPresensiGuruOrder(null);
      urutanDraft = urutGuruDefault().map(g => g.id);
      toast("Urutan direset");
      renderUrutanGuru();
    } catch (err) { toast("Gagal mereset: " + err.message, true); }
  };
  if ($("#ur_save")) $("#ur_save").onclick = async () => {
    const b = $("#ur_save"); b.disabled = true;
    try {
      const norm = urutanDraft.map(String);
      await simpanAset("urutan_presensi_guru", JSON.stringify(norm));
      ROSTER_PRESENSI_ORDER = norm;
      await window.ROSTER?.setPresensiGuruOrder(norm);
      toast("Urutan presensi guru disimpan");
    } catch (err) { toast("Gagal menyimpan: " + err.message, true); }
    b.disabled = false;
  };
}

function drawLibur() {
  const { bulan: b, tahun: t } = periode(), box = $("#pr_libur");
  if (!periodeValid({ bulan: b, tahun: t })) { box.innerHTML = `<h3 class="ph">Hari Libur</h3><p class="pm">Isi bulan dan tahun.</p>`; return; }
  const extra = getLiburExtra(), items = Object.entries(liburBulan(t, b)).sort();
  box.innerHTML = `<h3 class="ph">Hari Libur · ${BLN[b - 1]} ${t}</h3>
    <p class="pm">Hari libur ditandai merah dan dicatat di bawah tabel.</p>
    ${items.length
      ? `<ul class="lib">${ringkasLibur(items).map(({ k, a, z, v, kal }) => `<li><b>${a === z ? a : `${a}–${z}`}</b><span>${esc(v)}${kal ? " (Kalender Akademik)" : ""}</span>${extra[k] && canEdit() ? `<button class="btn danger sm" data-del="${k}" style="margin-left:auto">Hapus</button>` : ""}</li>`).join("")}</ul>`
      : `<div class="empty" style="padding:18px">Tidak ada libur tercatat pada bulan ini.</div>`}
    ${canEdit() ? `<label>Tambah libur</label>
    <div class="grid"><div><input id="lb_tgl" type="date" value="${t}-${pad2(b)}-01"></div><div><input id="lb_ket" placeholder="Keterangan libur"></div></div>
    <div class="err" id="lb_err" style="margin-top:6px;min-height:0"></div>
    <div class="row" style="margin-top:8px"><button class="btn sec sm" id="lb_add">+ Tambah Libur</button></div>` : `<p class="pm">Hanya admin dan TU yang dapat menambah libur.</p>`}`;
  if (canEdit()) $("#lb_add").onclick = async () => {
    const tgl = $("#lb_tgl").value, ket = $("#lb_ket").value.trim();
    if (!tgl || !ket) { $("#lb_err").textContent = "Isi tanggal dan keterangan libur."; return; }
    const { error } = await sb.from("silima_hari_libur").upsert({ tanggal: tgl, keterangan: ket });
    if (error) { $("#lb_err").textContent = "Gagal menyimpan: " + error.message; return; }
    LIBUR_DB[tgl] = ket; toast("Libur ditambahkan"); drawLibur();
  };
  box.querySelectorAll("[data-del]").forEach(btn => btn.onclick = async () => {
    const { error } = await sb.from("silima_hari_libur").delete().eq("tanggal", btn.dataset.del);
    if (error) { toast("Gagal menghapus: " + error.message, true); return; }
    delete LIBUR_DB[btn.dataset.del]; drawLibur();
  });
}

function presensiDoc({ judul, bulan, tahun, workDays = 6, kolom, baris, rowH, ttd }) {
  const n = new Date(tahun, bulan, 0).getDate(), libur = liburBulan(tahun, bulan);
  const hari = []; let catatan = [];
  for (let d = 1; d <= n; d++) {
    const w = new Date(tahun, bulan - 1, d).getDay(), l = libur[`${tahun}-${pad2(bulan)}-${pad2(d)}`];
    const liburAkhirPekan = w === 0 || (workDays === 5 && w === 6);
    hari.push({ d, w, merah: liburAkhirPekan || !!l });
    if (l && !liburAkhirPekan) catatan.push([`${tahun}-${pad2(bulan)}-${pad2(d)}`, l]);
  }
  catatan = ringkasLibur(catatan).map(x => `• Tgl ${x.a === x.z ? x.a : `${x.a}-${x.z}`} ${BLN[bulan - 1]}: ${x.v}`);
  const cols = kolom.map(k => `<col style="width:${k.w}mm">`).join("") + hari.map(() => "<col>").join("");
  const thead = `<thead><tr>${kolom.map(k => `<th rowspan="2">${k.h}</th>`).join("")}${hari.map(x => `<th class="${x.merah ? "mr" : ""}">${x.d}</th>`).join("")}</tr>
    <tr>${hari.map(x => `<th class="hr ${x.merah ? "mr" : ""}">${HARI[x.w]}</th>`).join("")}</tr></thead>`;
  const tbody = baris.map(r => `<tr style="height:${rowH}mm">${r.map((c, i) => `<td class="${kolom[i].c || ""}">${c}</td>`).join("")}${hari.map(x => `<td class="${x.merah ? "mr" : ""}"></td>`).join("")}</tr>`).join("");
  const ruangTtd = ttd.digital ? ttdBox(true) : `<br><br><br><br>`;
  const barisTgl = ttd.tempat ? `${esc(ttd.tempat)}, ${tglIndo(ttd.tanggal)}<br>` : "";
  return `${kopHtml()}
    <div class="pr-judul"><b style="font-size:12pt">${esc(judul)}</b><br><b style="font-size:10pt">BULAN: ${BLN[bulan - 1].toUpperCase()} ${tahun}</b></div>
    <table class="pr"><colgroup>${cols}</colgroup>${thead}<tbody>${tbody}</tbody></table>
    <div class="pr-foot">
      <div class="pr-cat">${catatan.length ? `<b>Catatan Libur Nasional / Cuti Bersama:</b><br>${catatan.map(esc).join("<br>")}` : "Catatan: Tidak ada libur nasional di luar hari libur mingguan pada bulan ini."}</div>
      <div class="pr-ttd">${barisTgl}Mengetahui,<br>${esc(ttd.jabatan)}${ruangTtd}<b><u>${esc(ttd.nama)}</u></b><br>NIP. ${esc(ttd.nip || "-")}</div>
    </div>`;
}

/* ---------- 12. Pengaturan Bersama & TTD Digital ---------- */
async function muatPengaturan() {
  const [f, g, h] = await Promise.all([
    sb.from("silima_nomor_urut").select("*"),
    sb.from("silima_hari_libur").select("*"),
    sb.from("silima_aset").select("*"),
    muatKalender()
  ]);
  NOMOR = Object.fromEntries((f.data || []).map(x => [`${x.jenis}_${x.tahun}`, x.berikutnya]));
  LIBUR_DB = Object.fromEntries((g.data || []).map(x => [x.tanggal, x.keterangan]));
  ASET = Object.fromEntries((h.data || []).map(x => [x.kode, x.nilai]));
  window.ASET = ASET;
}

function ttdMetaHtml(tempat, tanggal) {
  return `<table class="ttd-meta"><tr><td>Ditetapkan di</td><td>:</td><td>${esc(tempat)}</td></tr><tr class="ttd-meta-line"><td>Pada Tanggal</td><td>:</td><td>${esc(tanggal)}</td></tr></table>`;
}
window.ttdMetaHtml = ttdMetaHtml;

function ttdBox(pakai) {
  const ttd = pakai && ASET.ttd_kepsek, st = pakai && ASET.stempel;
  if (!ttd && !st) return `<div style="height:78px"></div>`;
  const ttdStyle = "position:absolute;height:145px;width:auto;max-width:none;object-fit:contain;mix-blend-mode:multiply;filter:contrast(2.2) brightness(.78);pointer-events:none;z-index:1";
  return `<div style="position:relative;height:82px;margin:4px 0;overflow:visible">${
    ttd ? `<img src="${esc(ttd)}" style="${ttdStyle};left:14px;top:-34px" alt=""><img src="${esc(ttd)}" style="${ttdStyle};left:14.8px;top:-33.4px;opacity:.85" alt="">` : ""}${
    st ? `<img src="${esc(st)}" style="position:absolute;left:-42px;top:-38px;height:4.2cm;width:auto;object-fit:contain;opacity:.88;mix-blend-mode:multiply;transform:rotate(-5deg);pointer-events:none;z-index:2" alt="">` : ""}</div>`;
}
window.ttdBox = ttdBox;

async function muatRiwayatTr() {
  const { data, error } = await sb.from("silima_transkrip_log").select("*").order("created_at", { ascending: false }).limit(200);
  riwayatTr = (data || []).sort((a, b) => String(a?.nomor || "").localeCompare(String(b?.nomor || ""), "id", { numeric: true }));
  drawRiwayatTr(error);
}
function drawRiwayatTr(err) {
  const box = $("#rt"); if (!box) return;
  if (err) { box.innerHTML = `<div class="note bad" style="margin:12px">Riwayat tidak dapat dimuat: ${esc(err.message)}</div>`; return; }
  const q = ($("#rt_q")?.value || "").toLowerCase();
  const list = riwayatTr.filter(r => !q || [r.nama, r.nomor, r.nisn].some(v => (v || "").toLowerCase().includes(q)));
  box.innerHTML = list.length
    ? `<table><thead><tr><th>Dicetak</th><th>Nomor</th><th>Nama</th><th>NISN</th><th>Tgl. Penetapan</th><th></th></tr></thead><tbody>${
        list.map(r => `<tr><td>${tglIndo((r.created_at || "").slice(0, 10))}</td><td><b>${esc(r.nomor || "-")}</b></td><td>${esc(r.nama)}</td><td>${esc(r.nisn || "-")}</td><td>${tglIndo(r.tgl_tetap)}</td>
          <td class="act"><button class="btn sec sm" onclick="cetakTranskrip(riwayatTr.find(x=>x.id==='${r.id}'))">Cetak Ulang</button>
          <button class="btn danger sm" onclick="hapusTranskrip('${r.id}')">Hapus</button></td></tr>`).join("")
      }</tbody></table>`
    : `<div class="empty">Belum ada transkrip yang dicetak.</div>`;
  $("#rt_ft").textContent = `Menampilkan ${list.length} dari ${riwayatTr.length} transkrip`;
}
function cetakTranskrip(r) {
  if (!r) return;
  showDoc(transkripDoc(r.detail), { size: "A4 portrait", cls: "ringkas" });
}
async function hapusTranskrip(id) {
  const r = riwayatTr.find(x => x.id === id);
  if (!r || !confirm(`Hapus catatan transkrip "${r.nama}"?`)) return;
  const { data, error } = await sb.from("silima_transkrip_log").delete().eq("id", id).select();
  if (error) { toast(error.message, true); return; }
  if (!data?.length) { toast("Catatan tidak terhapus.", true); return; }
  toast("Catatan transkrip dihapus"); muatRiwayatTr();
}

function kecilkanGambar(file, maxW) {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, maxW / img.width), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      const out = c.toDataURL("image/png");
      out.length > 600000 ? no(new Error("Gambar terlalu besar.")) : ok(out);
    };
    img.onerror = () => no(new Error("File gambar tidak dapat dibaca."));
    img.src = url;
  });
}
async function simpanAset(kode, nilai) {
  const { error } = await sb.from("silima_aset").upsert({ kode, nilai, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  ASET[kode] = nilai; window.ASET = ASET;
}
async function hapusAset(kode) {
  const { error } = await sb.from("silima_aset").delete().eq("kode", kode);
  if (error) throw new Error(error.message);
  delete ASET[kode]; window.ASET = ASET;
}

/* ---------- Pengaturan Terpadu (Identitas Sekolah, TTD, Arsip Roster, Akun) ---------- */
async function pengaturanPage(tab) {
  if (!isAdmin()) { nav("beranda"); return; }
  if (tab) setTab = tab;
  const m = $("#main");
  m.innerHTML = `<div class="head"><h2>Pengaturan Sekolah &amp; Sistem</h2></div><div class="empty">Memuat...</div>`;
  await suratCtx(true);

  m.innerHTML = `
  <div class="head"><h2>Pengaturan Sekolah &amp; Sistem</h2><span class="badge brand">Admin</span></div>
  <div class="tabs">
    <button class="tab ${setTab === "sekolah" ? "on" : ""}" data-st="sekolah">Identitas Sekolah &amp; Kop</button>
    <button class="tab ${setTab === "ttd" ? "on" : ""}" data-st="ttd">Kode Surat, TTD &amp; Stempel</button>
    <button class="tab ${setTab === "arsip" ? "on" : ""}" data-st="arsip">Arsip &amp; Cadangan Roster</button>
    <button class="tab ${setTab === "akun" ? "on" : ""}" data-st="akun">Akun &amp; Password</button>
  </div>
  <div id="set-body"></div>`;

  document.querySelectorAll(".tab[data-st]").forEach(b => b.onclick = () => pengaturanPage(b.dataset.st));
  if (setTab === "sekolah") renderSetSekolah();
  else if (setTab === "ttd") renderSetTtd();
  else if (setTab === "arsip") renderSetArsip();
  else renderSetAkun();
}

function renderSetSekolah() {
  const sc = Object.assign({}, DEFAULT_SCHOOL_CONFIG, window.ROSTER?.schoolConfig || SC || {});
  $("#set-body").innerHTML = `
  <div class="panel pad">
    <div class="note" style="margin-bottom:14px"><b>Identitas Satuan Pendidikan &amp; Kop Surat Resmi</b><br>
      Perubahan di sini otomatis berlaku di seluruh aplikasi (Kop Roster, Surat, SK, Transkrip Nilai, dan Presensi Bulanan).</div>
    <div class="grid">
      <div><label>Nama Satuan Pendidikan (SMP) *</label><input id="sc_nama" value="${esc(sc.schoolName)}"></div>
      <div><label>NPSN</label><input id="sc_npsn" value="${esc(sc.npsn || "40314628")}"></div>
      <div><label>Kop Baris 1 (Pemerintah Daerah)</label><input id="sc_gov" value="${esc(sc.govHeader)}"></div>
      <div><label>Kop Baris 2 (Dinas Pendidikan)</label><input id="sc_dept" value="${esc(sc.deptHeader)}"></div>
      <div class="full"><label>Alamat Sekolah</label><input id="sc_addr" value="${esc(sc.schoolAddress)}"></div>
      <div><label>Tahun Pelajaran &amp; Semester *</label><input id="sc_ta" value="${esc(sc.academicYear)}" placeholder="2026/2027 - Semester Ganjil"></div>
      <div><label>Nama Kepala Sekolah *</label><input id="sc_kep" value="${esc(sc.principalName)}"></div>
      <div><label>NIP Kepala Sekolah</label><input id="sc_nip" value="${esc(sc.principalNip)}"></div>
    </div>
    <div class="grid" style="margin-top:16px">
      <div class="softbox" style="text-align:center">
        <b style="font-size:12.5px">Logo Pemkab (Kiri Kop)</b>
        <div style="min-height:90px;display:grid;place-items:center;margin:10px 0;background:#fff;border-radius:8px;border:1px dashed #cbd5e1">
          ${sc.govLogo ? `<img src="${esc(sc.govLogo)}" style="max-height:76px">` : `<span style="color:#94a3b8;font-size:12px">Belum ada</span>`}
        </div>
        <div class="row" style="justify-content:center;margin-top:0">
          <label class="btn sec sm" style="margin:0;cursor:pointer">Unggah Logo<input type="file" accept="image/*" id="up_govLogo" hidden></label>
          ${sc.govLogo ? `<button class="btn danger sm" id="rm_govLogo">Hapus</button>` : ""}
        </div>
      </div>
      <div class="softbox" style="text-align:center">
        <b style="font-size:12.5px">Logo Sekolah (Kanan Kop &amp; Portal)</b>
        <div style="min-height:90px;display:grid;place-items:center;margin:10px 0;background:#fff;border-radius:8px;border:1px dashed #cbd5e1">
          ${sc.schoolLogo ? `<img src="${esc(sc.schoolLogo)}" style="max-height:76px">` : `<span style="color:#94a3b8;font-size:12px">Belum ada</span>`}
        </div>
        <div class="row" style="justify-content:center;margin-top:0">
          <label class="btn sec sm" style="margin:0;cursor:pointer">Unggah Logo<input type="file" accept="image/*" id="up_schoolLogo" hidden></label>
          ${sc.schoolLogo ? `<button class="btn danger sm" id="rm_schoolLogo">Hapus</button>` : ""}
        </div>
      </div>
    </div>
    <div class="err" id="sc_err"></div>
    <div class="row"><button class="btn" id="sc_save">Simpan Identitas Sekolah</button></div>
  </div>`;

  const bindLogo = (key) => {
    $(`#up_${key}`).onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      compressLogoFile(f, 320, dataUrl => {
        sc[key] = dataUrl;
        window.ROSTER?.updateSchoolConfig(sc);
        toast("Logo diperbarui"); renderSetSekolah();
      });
    };
    if ($(`#rm_${key}`)) $(`#rm_${key}`).onclick = () => {
      sc[key] = "";
      window.ROSTER?.updateSchoolConfig(sc);
      toast("Logo dihapus"); renderSetSekolah();
    };
  };
  bindLogo("govLogo"); bindLogo("schoolLogo");

  $("#sc_save").onclick = () => {
    const nama = $("#sc_nama").value.trim();
    if (!nama || !isValidSmpName(nama)) { $("#sc_err").textContent = "Nama satuan pendidikan jenjang SMP wajib diisi (memuat unsur SMP/SMPN)."; return; }
    const next = {
      ...sc,
      schoolName: nama,
      npsn: $("#sc_npsn").value.trim(),
      govHeader: $("#sc_gov").value.trim() || DEFAULT_SCHOOL_CONFIG.govHeader,
      deptHeader: $("#sc_dept").value.trim() || DEFAULT_SCHOOL_CONFIG.deptHeader,
      schoolAddress: $("#sc_addr").value.trim() || DEFAULT_SCHOOL_CONFIG.schoolAddress,
      academicYear: $("#sc_ta").value.trim() || DEFAULT_SCHOOL_CONFIG.academicYear,
      principalName: $("#sc_kep").value.trim() || DEFAULT_SCHOOL_CONFIG.principalName,
      principalNip: $("#sc_nip").value.trim()
    };
    window.ROSTER?.updateSchoolConfig(next);
    SC = next;
    applySchoolBrandingUI();
    toast("Identitas sekolah & kop surat tersimpan ke server");
  };
}

function renderSetTtd() {
  const kartu = (kode, judul, ket) => `<div class="panel pad"><h3 class="ph">${judul}</h3><p class="pm">${ket}</p>
    <div class="softbox" style="text-align:center;min-height:110px;display:grid;place-items:center;background:#fff">${ASET[kode] ? `<img src="${esc(ASET[kode])}" style="max-height:100px;max-width:100%" alt="">` : `<span style="color:#888">Belum ada gambar</span>`}</div>
    <div class="row" style="justify-content:space-between;align-items:center"><label class="btn sec sm" style="margin:0;cursor:pointer">Unggah gambar<input type="file" accept="image/png,image/jpeg" data-up="${kode}" hidden></label>${ASET[kode] ? `<button class="btn danger sm" data-rm="${kode}">Hapus</button>` : ""}</div></div>`;

  $("#set-body").innerHTML = `
  <div class="space-y-4">
    <div class="panel pad">
      <h3 class="ph">Kode Surat Sekolah</h3>
      <p class="pm">Digunakan di tengah nomor surat resmi (contoh: <code>001/400.3.5.8/<b>UPT/SMPN.STP-5/RB</b>/XII/2026</code>).</p>
      <div class="grid" style="align-items:end">
        <div><label>Kode Identitas Sekolah pada Nomor Surat *</label><input id="set_kode_surat" value="${esc(S.set.kode_surat || "UPT/SMPN.STP-5/RB")}"></div>
        <div><button class="btn" id="btn_save_kode">Simpan Kode Surat</button></div>
      </div>
    </div>
    <div class="grid">
      ${kartu("ttd_kepsek", "Tanda Tangan Kepala Sekolah", "Gunakan PNG latar transparan agar menyatu dengan dokumen.")}
      ${kartu("stempel", "Stempel Sekolah", "PNG latar transparan. Stempel ditempatkan di samping tanda tangan.")}
    </div>
  </div>`;

  $("#btn_save_kode").onclick = async () => {
    const val = $("#set_kode_surat").value.trim();
    if (!val) { toast("Kode surat tidak boleh kosong", true); return; }
    try {
      await simpanAset("kode_surat", val);
      const { data: ex } = await sb.from("silima_pengaturan_sekolah").select("id").limit(1).maybeSingle();
      if (ex?.id) await sb.from("silima_pengaturan_sekolah").update({ kode_surat: val }).eq("id", ex.id);
      else await sb.from("silima_pengaturan_sekolah").insert({ kode_surat: val });
      S.set.kode_surat = val;
      toast("Kode surat tersimpan");
    } catch (e) { toast("Gagal menyimpan kode surat: " + e.message, true); }
  };

  document.querySelectorAll("[data-up]").forEach(inp => inp.onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { await simpanAset(inp.dataset.up, await kecilkanGambar(f, 500)); toast("Gambar tersimpan"); renderSetTtd(); }
    catch (err) { toast(err.message, true); }
  });
  document.querySelectorAll("[data-rm]").forEach(b => b.onclick = async () => {
    if (!confirm("Hapus gambar ini?")) return;
    try { await hapusAset(b.dataset.rm); toast("Gambar dihapus"); renderSetTtd(); }
    catch (err) { toast(err.message, true); }
  });
}

function renderSetArsip() {
  let list = [];
  try { list = ASET.roster_arsip_index ? JSON.parse(ASET.roster_arsip_index) : []; } catch (_) { list = []; }

  $("#set-body").innerHTML = `
  <div class="space-y-4">
    <div class="panel pad">
      <h3 class="ph">Simpan Snapshot Arsip Roster (Multi-Semester)</h3>
      <p class="pm">Simpan kondisi roster saat ini (jadwal, mapel, guru, rombel, jam) ke database sebelum mengganti semester atau merombak jadwal.</p>
      <div class="grid" style="align-items:end">
        <div><label>Nama Arsip / Semester *</label><input id="ar_label" value="${esc(SC.academicYear || "2026/2027 - Semester Ganjil")}"></div>
        <div><button class="btn" id="ar_save">Simpan Snapshot ke Server</button></div>
      </div>
    </div>

    <div class="panel">
      <div class="tools"><b style="margin-right:auto">Daftar Arsip Roster Tersimpan (${list.length})</b>
        <button class="btn sec sm" id="ar_exp">Ekspor JSON</button>
        <label class="btn sec sm" style="margin:0;cursor:pointer">Impor JSON<input type="file" accept=".json" id="ar_imp" hidden></label>
      </div>
      <div class="tw">${list.length ? `<table><thead><tr><th>Tanggal Simpan</th><th>Nama Arsip</th><th>Rombel</th><th></th></tr></thead><tbody>
        ${list.map(it => `<tr>
          <td>${tglIndo((it.createdAt || "").slice(0, 10))}</td>
          <td><b>${esc(it.label)}</b></td>
          <td><span class="badge brand">${esc(it.rombelCount || "-")} Rombel</span></td>
          <td class="act">
            <button class="btn sec sm" data-ar-load="${esc(it.key)}">Muat ke Roster Aktif</button>
            <button class="btn danger sm" data-ar-del="${esc(it.key)}">Hapus</button>
          </td>
        </tr>`).join("")}</tbody></table>` : `<div class="empty">Belum ada arsip roster yang disimpan.</div>`}
      </div>
    </div>
  </div>`;

  $("#ar_exp").onclick = () => window.ROSTER?.exportData();
  $("#ar_imp").onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = ev => {
      try { window.ROSTER?.importPayload(JSON.parse(ev.target.result)); }
      catch (_) { toast("File JSON rusak atau tidak valid", true); }
    };
    rd.readAsText(f);
  };

  $("#ar_save").onclick = async () => {
    const label = $("#ar_label").value.trim();
    if (!label) { toast("Isi nama arsip terlebih dahulu", true); return; }
    const key = "roster_arsip_" + Date.now();
    const payload = window.ROSTER?.buildPayload();
    if (!payload) return;
    try {
      await simpanAset(key, JSON.stringify(payload));
      list.unshift({ key, label, createdAt: new Date().toISOString(), rombelCount: window.ROSTER.classes.length });
      await simpanAset("roster_arsip_index", JSON.stringify(list));
      toast("Snapshot roster berhasil diarsipkan");
      renderSetArsip();
    } catch (e) { toast("Gagal menyimpan arsip: " + e.message, true); }
  };

  document.querySelectorAll("[data-ar-load]").forEach(b => b.onclick = async () => {
    const key = b.dataset.arLoad;
    if (!confirm("Muat arsip ini ke Roster aktif? Roster aktif saat ini akan diganti.")) return;
    const raw = ASET[key];
    if (!raw) { toast("Data arsip tidak ditemukan", true); return; }
    try { window.ROSTER?.importPayload(JSON.parse(raw)); }
    catch (e) { toast("Gagal memuat arsip: " + e.message, true); }
  });

  document.querySelectorAll("[data-ar-del]").forEach(b => b.onclick = async () => {
    const key = b.dataset.arDel;
    if (!confirm("Hapus arsip roster ini?")) return;
    try {
      await hapusAset(key);
      const nextList = list.filter(x => x.key !== key);
      await simpanAset("roster_arsip_index", JSON.stringify(nextList));
      toast("Arsip dihapus"); renderSetArsip();
    } catch (e) { toast("Gagal menghapus: " + e.message, true); }
  });
}

function renderSetAkun() {
  $("#set-body").innerHTML = `
  <div class="panel pad" style="max-width:520px">
    <h3 class="ph">Ganti Password Akun (${esc(me.email)})</h3>
    <p class="pm">Password baru minimal 8 karakter.</p>
    <label>Password Baru *</label><input id="pw1" type="password" placeholder="Min. 8 karakter">
    <label>Ulangi Password Baru *</label><input id="pw2" type="password" placeholder="Ketik ulang password">
    <div class="err" id="pw_err"></div>
    <div class="row"><button class="btn" id="pw_save">Simpan Password Baru</button></div>
  </div>`;
  $("#pw_save").onclick = async () => {
    const a = $("#pw1").value.trim(), b = $("#pw2").value.trim(), E = $("#pw_err");
    E.textContent = "";
    if (a.length < 8) { E.textContent = "Password minimal 8 karakter."; return; }
    if (a !== b) { E.textContent = "Konfirmasi password tidak cocok."; return; }
    const { error } = await sb.auth.updateUser({ password: a });
    if (error) { E.textContent = error.message; return; }
    $("#pw1").value = ""; $("#pw2").value = "";
    toast("Password berhasil diperbarui");
  };
}

document.addEventListener("DOMContentLoaded", boot);
