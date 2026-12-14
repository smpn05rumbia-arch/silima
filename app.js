/* =====================================================================
   SILIMA - Sistem Informasi Sekolah
   UPT SMP Negeri Satap 5 Rumbia
   Bagian: 1 Konfigurasi | 2 Utilitas | 3 Login | 4 Kerangka | 5 Beranda
           6 Data Siswa/Guru | 7 Dokumen cetak | 8 Nilai & Excel
           9 Persuratan | 10 Transkrip Nilai | 11 Presensi Bulanan
           12 Pengaturan bersama & TTD digital
   (Modul Pembuatan SK khusus Admin berada di sk.js)
   ===================================================================== */

/* ---------- 1. Konfigurasi ---------- */
const SB_URL = "https://nzxjrvtmfulpafuabwgm.supabase.co";
const SB_KEY = "sb_publishable_PeKzehl-gecaXoyoCG_g5w_q9t0gimc";
const XLSX_SRC = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";

const sb = SB_URL ? supabase.createClient(SB_URL, SB_KEY) : null;

// Login tunggal (SSO) dengan Roster & Modul Ajar: username singkat dipetakan ke akun yang sama.
// Sesi disimpan supabase-js di localStorage, jadi login di satu aplikasi berlaku di semua.
const USERNAME_EMAIL_MAP = {
  "guru": "guru@5rumbia.jpt.id",
  "admin": "smpn.05.rumbia@gmail.com",
  "smpn.05.rumbia": "smpn.05.rumbia@gmail.com"
};

// Kode klasifikasi arsip cadangan (dipakai jika belum ada di tabel silima_jenis_surat)
const KODE_DEFAULT = {
  surat_tugas: "400.3.5.8",
  aktif_mengajar: "400.3.5.8",
  aktif_belajar: "400.3.5.6",
  rekomendasi: "400.3.5.9",
  keterangan_lulus: "400.3.11.1"
};

// 11 mata pelajaran. x = nomor kolom pada Excel "REKAP NILAI AKHIR" (mulai 0)
const MAPEL = [
  {k:"pai",   n:"Pendidikan Agama Islam dan Budi Pekerti",     s:"PAI",         x:5},
  {k:"pkn",   n:"Pendidikan Pancasila",                         s:"PPKn",        x:6},
  {k:"indo",  n:"Bahasa Indonesia",                             s:"B. Indonesia",x:7},
  {k:"mtk",   n:"Matematika",                                   s:"Matematika",  x:8},
  {k:"ipa",   n:"Ilmu Pengetahuan Alam",                        s:"IPA",         x:9},
  {k:"ips",   n:"Ilmu Pengetahuan Sosial",                      s:"IPS",         x:10},
  {k:"bing",  n:"Bahasa Inggris",                               s:"B. Inggris",  x:11},
  {k:"pjok",  n:"Pendidikan Jasmani Olahraga dan Kesehatan",    s:"PJOK",        x:13},
  {k:"inf",   n:"Informatika",                                  s:"Informatika", x:14},
  {k:"sbk",   n:"Seni Budaya",                                  s:"Seni Budaya", x:12},
  {k:"mulok", n:"Mulok (Bhs. Makassar)",                        s:"Mulok",       x:15}
];

// Konfigurasi halaman Data Siswa & Data Guru
const CFG = {
  siswa: { table:"silima_siswa", title:"Data Siswa", conflict:"nisn", filter:"kelas", req:["nama","kelas"],
    f:[["nama","Nama"],["nisn","NISN"],["nipd","NIPD"],["jk","JK","sel",["L","P"]],["kelas","Kelas"],
       ["tempat_lahir","Tempat Lahir"],["tanggal_lahir","Tanggal Lahir","date"],["nama_ibu","Nama Ibu"],["sekolah_asal","Sekolah Asal"]],
    show:["nama","nisn","jk","kelas","tanggal_lahir","nama_ibu"] },
  guru: { table:"silima_guru", title:"Data Guru", conflict:"nip", req:["nama"],
    f:[["nama","Nama"],["nip","NIP"],["nuptk","NUPTK"],["jk","JK","sel",["L","P"]],["status_kepegawaian","Status Kepegawaian"],
       ["pangkat_golongan","Pangkat/Golongan"],["jabatan","Jabatan"],["tugas_tambahan","Tugas Tambahan"],
       ["tempat_lahir","Tempat Lahir"],["tanggal_lahir","Tanggal Lahir","date"]],
    show:["nama","nip","jk","status_kepegawaian","pangkat_golongan","tugas_tambahan"] }
};

// Jenis surat. who = sumber nama pada surat; f = isian tambahan (opt = opsional, date = tanggal)
const JENIS = {
  surat_tugas:    { n:"Surat Tugas", who:"guru*",
    f:[["kegiatan","Nama Kegiatan"],["penyelenggara","Penyelenggara"],["mulai","Tanggal Mulai","date"],["selesai","Tanggal Selesai","date"],["tempat","Tempat Kegiatan"]] },
  aktif_mengajar: { n:"Keterangan Aktif Mengajar", who:"guru",
    f:[["mapel","Mata Pelajaran"]] },
  aktif_belajar:  { n:"Keterangan Aktif Belajar", who:"siswa",
    f:[["keperluan","Keperluan Surat (opsional, mis. Pengurusan PIP / Beasiswa)","opt"]] },
  rekomendasi:    { n:"Rekomendasi Pindah Masuk Siswa", who:"siswa_masuk", f:[] },
  keterangan_lulus:{ n:"Keterangan Lulus (SKL)", who:"siswa_lulus",
    f:[["no_peserta","No. Peserta Ujian (opsional)","opt"],["tgl_lulus","Tanggal Kelulusan","date"]] }
};

const BLN = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const ROM = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];

// Libur nasional & cuti bersama (SKB 3 Menteri). Kunci = tanggal ISO, bisa ditambah untuk tahun lain.
const LIBUR_NASIONAL = {
  "2026-01-01":"Tahun Baru 2026 Masehi",
  "2026-01-16":"Isra Mikraj Nabi Muhammad S.A.W.",
  "2026-02-16":"Cuti Bersama Tahun Baru Imlek",
  "2026-02-17":"Tahun Baru Imlek 2577 Kongzili",
  "2026-03-18":"Cuti Bersama Hari Suci Nyepi",
  "2026-03-19":"Hari Suci Nyepi (Tahun Baru Saka 1948)",
  "2026-03-20":"Cuti Bersama Idul Fitri",
  "2026-03-21":"Idul Fitri 1447 Hijriah",
  "2026-03-22":"Idul Fitri 1447 Hijriah",
  "2026-03-23":"Cuti Bersama Idul Fitri",
  "2026-03-24":"Cuti Bersama Idul Fitri",
  "2026-04-03":"Wafat Yesus Kristus",
  "2026-04-05":"Kebangkitan Yesus Kristus (Paskah)",
  "2026-05-01":"Hari Buruh Internasional",
  "2026-05-14":"Kenaikan Yesus Kristus",
  "2026-05-15":"Cuti Bersama Kenaikan Yesus Kristus",
  "2026-05-27":"Idul Adha 1447 Hijriah",
  "2026-05-28":"Cuti Bersama Idul Adha",
  "2026-05-31":"Hari Raya Waisak 2570 BE",
  "2026-06-01":"Hari Lahir Pancasila",
  "2026-06-16":"1 Muharam Tahun Baru Islam 1448 Hijriah",
  "2026-08-17":"Proklamasi Kemerdekaan RI",
  "2026-08-25":"Maulid Nabi Muhammad S.A.W.",
  "2026-12-24":"Cuti Bersama Kelahiran Yesus Kristus",
  "2026-12-25":"Kelahiran Yesus Kristus",
  // 2027
  "2027-01-01":"Tahun Baru 2027 Masehi",
  "2027-01-05":"Isra Mikraj Nabi Muhammad S.A.W.",
  "2027-02-05":"Cuti Bersama Tahun Baru Imlek",
  "2027-02-06":"Tahun Baru Imlek 2578 Kongzili",
  "2027-03-08":"Hari Suci Nyepi (Tahun Baru Saka 1949)",
  "2027-03-09":"Cuti Bersama Idul Fitri",
  "2027-03-10":"Idul Fitri 1448 Hijriah",
  "2027-03-11":"Idul Fitri 1448 Hijriah",
  "2027-03-12":"Cuti Bersama Idul Fitri",
  "2027-03-15":"Cuti Bersama Idul Fitri",
  "2027-03-25":"Cuti Bersama Wafat Yesus Kristus",
  "2027-03-26":"Wafat Yesus Kristus",
  "2027-03-28":"Kebangkitan Yesus Kristus (Paskah)",
  "2027-05-01":"Hari Buruh Internasional",
  "2027-05-06":"Kenaikan Yesus Kristus",
  "2027-05-17":"Idul Adha 1448 Hijriah",
  "2027-05-18":"Cuti Bersama Idul Adha",
  "2027-05-19":"Cuti Bersama Waisak",
  "2027-05-20":"Hari Raya Waisak 2571 BE",
  "2027-06-01":"Hari Lahir Pancasila",
  "2027-06-06":"1 Muharam Tahun Baru Islam 1449 Hijriah",
  "2027-08-15":"Maulid Nabi Muhammad S.A.W.",
  "2027-08-17":"Proklamasi Kemerdekaan RI",
  "2027-12-24":"Cuti Bersama Kelahiran Yesus Kristus",
  "2027-12-25":"Kelahiran Yesus Kristus",
  "2027-12-26":"Isra Mikraj Nabi Muhammad S.A.W."
};
// Lanskap tanpa ukuran kertas khusus: browser memakai kertas yang dipilih di dialog cetak (F4/Folio atau A4)
const LANDSCAPE = "landscape";
const HINT_LANDSCAPE = "Saat mencetak: Tata letak = Lanskap, Ukuran kertas = F4/Folio (atau A4), Skala = Default.";

/* ---------- 2. Utilitas & state ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const tglIndo = d => { if(!d) return "-"; const x = new Date(d+"T00:00:00"); return `${x.getDate()} ${BLN[x.getMonth()]} ${x.getFullYear()}`; };
const hariIni = () => new Date(Date.now() - new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const toNum = v => { const n = parseFloat(String(v ?? "").replace(",",".")); return isNaN(n) ? null : n; };
const fmtN = n => n == null ? "" : n.toFixed(2);
const rataRata = obj => { const v = MAPEL.map(m => obj[m.k]).filter(x => x != null); return v.length ? v.reduce((a,b)=>a+b,0)/v.length : null; };
const lsGet = (k, def="") => { try { return localStorage.getItem(k) ?? def; } catch(e){ return def; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch(e){} };

let me = {nama:"", role:"guru", email:""};
let cur = null;                       // halaman data yang sedang dibuka
let SC = {};                          // konfigurasi sekolah (kop, kepala sekolah, dll.)
let S = {ok:0, siswa:[], guru:[], set:{kode_surat:"UPT/SMPN.STP-5/RB"}, arsip:{}};
let riwayat = [], suratTab = "buat";
let NOMOR = {}, LIBUR_DB = {}, ASET = {}, riwayatTr = [];  // pengaturan bersama (Supabase)
let REKAP = [];                       // hasil impor Excel rekap nilai

const canEdit = () => ["admin","tu"].includes(me.role);
const isAdmin = () => me.role === "admin";

function toast(m, bad){
  const t = $("#toast"); t.textContent = m; t.className = "show" + (bad ? " bad" : "");
  clearTimeout(t._t); t._t = setTimeout(() => t.className = "", 3200);
}

/* ---------- 3. Login ---------- */
async function boot(){
  if(!sb){ $("#root").innerHTML = `<div class="center"><div class="note bad"><b>Konfigurasi belum diisi.</b><br>Isi <code>SB_URL</code> dan <code>SB_KEY</code> di bagian atas script.</div></div>`; return; }
  const {data} = await sb.auth.getSession();
  data.session ? enter(data.session.user) : loginView();
  sb.auth.onAuthStateChange(ev => { if(ev === "SIGNED_OUT"){ S.ok = 0; loginView(); } });
}

function loginView(){
  $("#root").innerHTML = `<div class="land">
   <section class="hero">
    <div class="hb"><div class="logo"><img src="logo.png" alt="" onerror="this.replaceWith('S')"></div><div>SILIMA<small>UPT SMP Negeri Satap 5 Rumbia</small></div></div>
    <h2>SILIMA<br><em>Sistem Informasi dan Administrasi</em> 5 Rumbia</h2>
    <p>Portal layanan administrasi UPT SMP Negeri Satap 5 Rumbia untuk mendukung pengelolaan data, persuratan, dan presensi sekolah.</p>
    <div class="hf">© ${new Date().getFullYear()} UPT SMP Negeri Satap 5 Rumbia, Kabupaten Jeneponto</div>
   </section>
   <section class="lg"><div class="box">
    <h3>Selamat datang 👋</h3><p class="sub">Masuk dengan akun yang diberikan sekolah.</p>
    <label>Username</label><input id="em" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="guru atau admin">
    <label>Password</label><input id="pw" type="password" autocomplete="current-password" placeholder="••••••••">
    <div class="err" id="le"></div><button class="btn" style="width:100%;margin-top:6px;padding:11px" id="lb">Masuk</button>
    <p style="text-align:center;margin:16px 0 0;font-size:12.5px;color:var(--mut)">Lupa password? Hubungi admin sekolah.</p>
   </div></section></div>`;
  const go = async () => {
    const b = $("#lb"); b.disabled = true; $("#le").textContent = "";
    const nama = $("#em").value.trim();
    const email = USERNAME_EMAIL_MAP[nama.toLowerCase()] || nama;
    const {data, error} = await sb.auth.signInWithPassword({email, password:$("#pw").value});
    b.disabled = false;
    if(error){ $("#le").textContent = "Username atau password salah."; return; }
    enter(data.user);
  };
  $("#lb").onclick = go;
  $("#pw").onkeydown = e => { if(e.key === "Enter") go(); };
}

async function enter(user){
  const {data} = await sb.from("silima_profiles").select("nama,role").eq("id", user.id).maybeSingle();
  me = {nama:data?.nama || user.email, role:data?.role || "guru", email:user.email};
  shell(); nav("beranda");
}

/* ---------- 4. Kerangka & navigasi ---------- */
function shell(){
  $("#root").innerHTML = `<div id="app"><aside>
   <div class="brand"><div class="logo">S</div><div>SILIMA<small>SMPN Satap 5 Rumbia</small></div></div>
   <button class="nav" data-p="beranda">🏠 Beranda</button>
   <button class="nav" data-p="siswa">🎓 Data Siswa</button>
   <button class="nav" data-p="guru">👤 Data Guru</button>
   <button class="nav" data-p="surat">✉️ Persuratan</button>
   ${isAdmin() ? `<button class="nav" data-p="sk">📑 Pembuatan SK <i>admin</i></button>` : ""}
   ${isAdmin() ? `<button class="nav" data-p="transkrip">📜 Transkrip Nilai <i>admin</i></button>` : ""}
   ${isAdmin() ? `<button class="nav" data-p="pengaturan">⚙️ Pengaturan <i>admin</i></button>` : ""}
   <button class="nav" data-p="presensi">📋 Presensi Bulanan</button>
   <div class="me"><div><b>${esc(me.nama)}</b>${esc(me.role.toUpperCase())}</div>
     <button class="btn sec sm" id="lo" style="margin-top:8px;color:#fff;border-color:rgba(255,255,255,.3)">Keluar</button></div>
  </aside><main id="main"></main></div>`;
  document.querySelectorAll(".nav[data-p]").forEach(b => b.onclick = () => nav(b.dataset.p));
  $("#lo").onclick = () => sb.auth.signOut({ scope: "local" });
}

function nav(p){
  document.querySelectorAll(".nav[data-p]").forEach(b => b.classList.toggle("on", b.dataset.p === p));
  if(p === "beranda") beranda();
  else if(p === "surat") suratPage();
  else if(p === "sk" && typeof skPage === "function") skPage();
  else if(p === "transkrip") transkripPage();
  else if(p === "presensi") presensiPage();
  else if(p === "pengaturan") pengaturanPage();
  else dataPage(p);
}

/* ---------- 5. Beranda ---------- */
async function beranda(){
  const m = $("#main");
  m.innerHTML = `<div class="head"><h2>Beranda</h2></div><div class="cards" id="st"></div>`;
  const cnt = async t => (await sb.from(t).select("*", {count:"exact", head:true})).count ?? 0;
  const [s, g, sr] = await Promise.all([cnt("silima_siswa"), cnt("silima_guru"), cnt("silima_surat_log")]);
  $("#st").innerHTML = `<div class="stat"><span>Total Siswa</span><b>${s}</b></div><div class="stat"><span>Total Guru</span><b>${g}</b></div><div class="stat"><span>Total Surat Terbit</span><b>${sr}</b></div>`
    + (s + g === 0 && canEdit() ? `<div class="note" style="grid-column:1/-1">Data masih kosong. Buka <b>Data Siswa</b> atau <b>Data Guru</b>, lalu klik <b>Impor CSV</b> atau <b>Tambah</b>.</div>` : "");
}

/* ---------- 6. Data Siswa & Data Guru ---------- */
async function dataPage(key, keep){
  const c = CFG[key], m = $("#main");
  m.innerHTML = `<div class="head"><h2>${c.title}</h2></div><div class="empty">Memuat…</div>`;
  const {data, error} = await sb.from(c.table).select("*").order("nama").limit(2000);
  if(error){ m.innerHTML = `<div class="note bad">Gagal memuat: ${esc(error.message)}<br>Pastikan skema database sudah dijalankan.</div>`; return; }
  cur = {key, rows:data};
  const kelas = c.filter ? [...new Set(data.map(r => r[c.filter]).filter(Boolean))].sort() : [];
  m.innerHTML = `<div class="head"><h2>${c.title}</h2>
    ${canEdit() ? `<label class="btn sec" style="margin:0;color:var(--tx);font-size:14px">⬆ Impor CSV<input type="file" id="imp" accept=".csv" hidden></label><button class="btn" id="add">+ Tambah</button>` : ""}</div>
   <div class="panel"><div class="tools"><input id="q" placeholder="Cari nama / nomor…">
    ${kelas.length ? `<select id="kf"><option value="">Semua ${c.filter}</option>${kelas.map(k => `<option>${esc(k)}</option>`).join("")}</select>` : ""}</div>
    <div class="tw v" id="tb"></div><div class="foot" id="ft"></div></div>`;
  $("#q").oninput = drawData;
  if($("#kf")) $("#kf").onchange = drawData;
  if(canEdit()){ $("#add").onclick = () => bukaForm(); $("#imp").onchange = e => importCsv(e.target.files[0]); }
  // Klik Ubah/Hapus lewat event delegation (menghindari bentrok nama fungsi dengan properti tombol)
  $("#tb").onclick = e => {
    const b = e.target.closest("button[data-aksi]"); if(!b) return;
    b.dataset.aksi === "ubah" ? bukaForm(b.dataset.id) : hapus(b.dataset.id);
  };
  // Pulihkan pencarian, filter, dan posisi gulir setelah simpan
  if(keep){ $("#q").value = keep.q || ""; if($("#kf")) $("#kf").value = keep.kf || ""; }
  drawData();
  if(keep) $("#tb").scrollTop = keep.st || 0;
}
const keepState = () => ({q:$("#q")?.value || "", kf:$("#kf")?.value || "", st:$("#tb")?.scrollTop || 0});

function drawData(){
  const c = CFG[cur.key], q = ($("#q").value || "").toLowerCase(), kf = $("#kf")?.value || "";
  const rows = cur.rows.filter(r => (!kf || r[c.filter] === kf) && (!q || Object.values(r).some(v => String(v ?? "").toLowerCase().includes(q))));
  const lab = Object.fromEntries(c.f.map(x => [x[0], x[1]]));
  $("#tb").innerHTML = rows.length
    ? `<table class="frz"><thead><tr>${c.show.map(k => `<th>${lab[k]}</th>`).join("")}${canEdit() ? `<th class="actth"></th>` : ""}</tr></thead><tbody>${
        rows.map(r => `<tr>${c.show.map(k => `<td title="${esc(r[k])}">${esc(r[k])}</td>`).join("")}${canEdit() ? `<td class="act"><button class="btn sec sm" data-aksi="ubah" data-id="${esc(r.id)}">Ubah</button><button class="btn sec sm" style="color:var(--bad)" data-aksi="hapus" data-id="${esc(r.id)}">Hapus</button></td>` : ""}</tr>`).join("")
      }</tbody></table>`
    : `<div class="empty">Tidak ada data.</div>`;
  $("#ft").textContent = `${rows.length} dari ${cur.rows.length} data`;
}

function bukaForm(id){
  const c = CFG[cur.key], r = id != null ? (cur.rows.find(x => String(x.id) === String(id)) || {}) : {}, d = $("#dlg");
  d.innerHTML = `<h2 style="margin:0 0 4px">${id ? "Ubah" : "Tambah"} ${c.title.replace("Data ", "")}</h2><div class="grid">${
    c.f.map(([k, l, t, o]) => `<div class="${k === "nama" ? "full" : ""}"><label>${l}${c.req.includes(k) ? " *" : ""}</label>${
      t === "sel" ? `<select data-k="${k}"><option value=""></option>${o.map(v => `<option ${r[k] === v ? "selected" : ""}>${v}</option>`).join("")}</select>`
                  : `<input data-k="${k}" type="${t || "text"}" value="${esc(r[k])}">`}</div>`).join("")}</div>
   <div class="err" id="fe"></div><div class="row"><button class="btn sec" id="bc">Batal</button><button class="btn" id="bs">Simpan</button></div>`;
  d.showModal();
  $("#bc").onclick = () => d.close();
  $("#bs").onclick = async () => {
    const p = {}; d.querySelectorAll("[data-k]").forEach(i => p[i.dataset.k] = i.value.trim() || null);
    if(c.req.some(k => !p[k])){ $("#fe").textContent = "Kolom bertanda * wajib diisi."; return; }
    $("#bs").disabled = true;
    let {data, error} = await (id != null ? sb.from(c.table).update(p).eq("id", r.id ?? id).select() : sb.from(c.table).insert(p).select());
    $("#bs").disabled = false;
    if(!error && !data?.length) error = {message:"Perubahan tidak tersimpan: akun ini belum punya izin mengubah data di database. Jalankan SQL perbaikan izin ubah."};
    if(error){ $("#fe").textContent = error.message.includes("duplicate") ? "Data dengan " + c.conflict.toUpperCase() + " tersebut sudah ada." : error.message; return; }
    const keep = keepState();
    d.close(); toast("Data tersimpan"); S.ok = 0; dataPage(cur.key, keep);
  };
}

async function hapus(id){
  const r = cur.rows.find(x => String(x.id) === String(id));
  if(!confirm(`Hapus "${r.nama}"? Tindakan ini tidak dapat dibatalkan.`)) return;
  const {error} = await sb.from(CFG[cur.key].table).delete().eq("id", r.id ?? id);
  if(error) toast(error.message, true); else { const keep = keepState(); toast("Data dihapus"); S.ok = 0; dataPage(cur.key, keep); }
}

function parseCsv(t){
  const rows = []; let row = [], f = "", q = false;
  t = t.replace(/^\uFEFF/, "");
  for(let i = 0; i < t.length; i++){
    const ch = t[i];
    if(q){ if(ch === '"'){ if(t[i+1] === '"'){ f += '"'; i++; } else q = false; } else f += ch; }
    else if(ch === '"') q = true;
    else if(ch === ","){ row.push(f); f = ""; }
    else if(ch === "\n" || ch === "\r"){ if(ch === "\r" && t[i+1] === "\n") i++; row.push(f); f = ""; if(row.some(x => x !== "")) rows.push(row); row = []; }
    else f += ch;
  }
  if(f !== "" || row.length){ row.push(f); rows.push(row); }
  return rows;
}

async function importCsv(file){
  if(!file) return;
  const c = CFG[cur.key];
  const t = parseCsv(await file.text());
  if(t.length < 2){ toast("File kosong", true); return; }
  const head = t[0].map(h => h.trim().toLowerCase()), keys = c.f.map(x => x[0]);
  const data = t.slice(1).map(r => { const o = {}; head.forEach((h, i) => { if(keys.includes(h)) o[h] = (r[i] || "").trim() || null; }); return o; }).filter(o => o.nama);
  if(!data.length){ toast("Tidak ada kolom yang cocok. Pastikan baris pertama berisi nama kolom (nama, nisn, …).", true); return; }
  if(!confirm(`Impor ${data.length} data ke ${c.title}? Data dengan ${c.conflict.toUpperCase()} yang sama akan diperbarui.`)) return;
  for(let i = 0; i < data.length; i += 100){
    const {error} = await sb.from(c.table).upsert(data.slice(i, i + 100), {onConflict:c.conflict});
    if(error){ toast("Gagal impor: " + error.message, true); return; }
  }
  toast(`${data.length} data berhasil diimpor`); S.ok = 0; dataPage(cur.key);
}

/* ---------- 7. Dokumen cetak ---------- */
function showDoc(html, {size = "215mm 330mm", margin = "15mm 20mm", cls = "", hint = ""} = {}){
  $("#pgstyle").textContent = `@page{size:${size};margin:${margin}}`;
  const el = $("#sp");
  el.innerHTML = `<div class="bar"><button class="btn" onclick="window.print()">🖨 Cetak / Simpan PDF</button><button class="btn sec" onclick="closeDoc()">Tutup</button>${hint ? `<span style="align-self:center;color:#555;font-size:12.5px">${hint}</span>` : ""}</div><div class="${cls}">${html}</div>`;
  el.classList.add("on"); el.scrollTop = 0;
}
const closeDoc = () => $("#sp").classList.remove("on");
document.addEventListener("keydown", e => { if(e.key === "Escape") closeDoc(); });

const row = (a, b, w = 155) => `<tr><td style="width:${w}px">${a}</td><td style="width:10px">:</td><td>${esc(b || "-")}</td></tr>`;
const tb = x => `<table>${x}</table>`;
const lahir = x => [x.tempat_lahir, x.tanggal_lahir ? tglIndo(x.tanggal_lahir) : ""].filter(Boolean).join(", ");

// Data sekolah untuk dokumen
function sekolah(){
  const nama = SC.schoolName || "UPT SMP Negeri Satap 5 Rumbia";
  return {nama, sk:esc(SC.schoolName || "UPT SMP NEGERI SATAP 5 RUMBIA"), kep:SC.principalName || "", nip:SC.principalNip || "",
          ta:(SC.academicYear || "").split(" - ")[0]};
}

// Kop surat (logo pemda & logo sekolah dari pengaturan)
function kopHtml(){
  const h = sekolah();
  const img = s => s ? `<img src="${esc(s)}" style="height:72px" alt="">` : `<span style="width:72px"></span>`;
  // Tiga baris judul memakai satu ukuran & ketebalan yang sama; hanya alamat yang kecil
  return `<div class="kop">${img(SC.govLogo)}<div style="font-size:14pt;font-weight:bold;line-height:1.25">${esc(SC.govHeader || "")}<br>${esc(SC.deptHeader || "")}<br>${h.sk}<div style="font-size:9pt;font-weight:normal;font-style:italic;margin-top:2px">${esc(SC.schoolAddress || "")}</div></div>${img(SC.schoolLogo)}</div>`;
}

// Tabel nilai (dipakai transkrip & SKL). withHead = baris judul kolom
function tabelNilai(nilai){
  const r = rataRata(nilai);
  return `<table class="nl"><thead><tr><th style="width:44px">No.</th><th>Mata Pelajaran</th><th style="width:90px">Nilai</th></tr></thead><tbody>${
    MAPEL.map((m, i) => `<tr><td style="text-align:center">${i+1}</td><td>${esc(m.n)}</td><td style="text-align:center">${fmtN(nilai[m.k])}</td></tr>`).join("")
  }<tr><td colspan="2" style="text-align:center"><b>Rata - Rata</b></td><td style="text-align:center"><b>${fmtN(r)}</b></td></tr></tbody></table>`;
}

/* ---------- 8. Nilai mapel & impor Excel ---------- */
const nilaiGrid = (p, v = {}) => `<div class="grid3">${MAPEL.map(m => `<div><label>${m.s}</label><input id="${p}_${m.k}" type="number" step="any" min="0" max="100" value="${v[m.k] ?? ""}"></div>`).join("")}</div>`;
const bacaNilai = p => Object.fromEntries(MAPEL.map(m => [m.k, toNum($(`#${p}_${m.k}`).value)]));
const isiNilai = (p, v) => MAPEL.forEach(m => { $(`#${p}_${m.k}`).value = v?.[m.k] ?? ""; });

function loadXlsx(){
  if(window.XLSX) return Promise.resolve();
  return new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = XLSX_SRC; s.onload = ok;
    s.onerror = () => no(new Error("Pustaka Excel gagal dimuat. Periksa koneksi internet."));
    document.head.appendChild(s);
  });
}

async function bacaRekapExcel(file){
  await loadXlsx();
  const wb = XLSX.read(new Uint8Array(await file.arrayBuffer()), {type:"array"});
  const ws = wb.Sheets[wb.SheetNames.includes("REKAP NILAI AKHIR") ? "REKAP NILAI AKHIR" : wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(ws, {header:1});
  const out = [];
  for(let i = 3; i < rows.length; i++){
    const r = rows[i];
    if(!r || !r[4]) continue;
    const nilai = {}; MAPEL.forEach(m => nilai[m.k] = toNum(r[m.x]));
    out.push({nomor:String(r[0] ?? ""), ttl:String(r[1] ?? ""), nisn:String(r[2] ?? ""), no_ijazah:String(r[3] ?? ""), nama:String(r[4]).trim(), nilai});
  }
  return out;
}

const rekapBox = p => `<div class="note"><b>Impor nilai dari Excel</b> <span style="color:var(--mut)">(sheet REKAP NILAI AKHIR)</span>
  <div class="grid"><div><label>File Excel</label><input type="file" id="${p}_file" accept=".xlsx,.xls,.csv"></div>
  <div><label>Pilih siswa dari Excel</label><select id="${p}_pick"></select></div></div></div>`;

function wireRekap(p, onPick){
  const sel = $(`#${p}_pick`);
  const fill = () => { sel.innerHTML = REKAP.length ? REKAP.map((r, i) => `<option value="${i}">${esc(r.nama)}</option>`).join("") : `<option value="">(belum ada file)</option>`; };
  fill();
  $(`#${p}_file`).onchange = async e => {
    const f = e.target.files[0]; if(!f) return;
    try{
      REKAP = await bacaRekapExcel(f); fill();
      if(REKAP.length){ toast(`${REKAP.length} siswa dimuat dari Excel`); onPick(REKAP[0]); }
      else toast("Data siswa tidak ditemukan pada sheet tersebut", true);
    }catch(err){ toast(err.message, true); }
  };
  sel.onchange = () => { const r = REKAP[sel.value]; if(r) onPick(r); };
}

/* ---------- 9. Persuratan ---------- */
async function suratCtx(force){
  await muatPengaturan();   // selalu segar: nomor urut, libur, tanda tangan/stempel
  if(S.ok && !force) return;
  const [a, b, c, d, e] = await Promise.all([
    sb.from("silima_siswa").select("*").order("nama").limit(2000),
    sb.from("silima_guru").select("*").order("nama"),
    sb.from("roster_data").select("payload").eq("id", 1).maybeSingle(),
    sb.from("silima_pengaturan_sekolah").select("*").maybeSingle(),
    sb.from("silima_jenis_surat").select("*")]);
  S.siswa = a.data || []; S.guru = b.data || []; SC = c.data?.payload?.schoolConfig || {};
  if(d.data) S.set = d.data;
  S.arsip = Object.fromEntries((e.data || []).map(x => [x.kode, x.kode_arsip]));
  S.ok = 1;
}

// Nomor urut otomatis = nomor terbesar pada riwayat tahun itu + 1
function nomorOtomatis(jk, yr, list = riwayat){
  return list.filter(r => r.jenis === jk && new Date(r.tanggal_surat + "T00:00:00").getFullYear() === yr)
             .reduce((m, r) => Math.max(m, Number(r.nomor_urut) || 0), 0) + 1;
}
// Jika admin/TU mengatur nomor manual (tersimpan di database, berlaku untuk semua pengguna), itu yang dipakai
function getNextNomorUrut(jk, tglStr, list = riwayat){
  const yr = new Date((tglStr || hariIni()) + "T00:00:00").getFullYear();
  const v = NOMOR[`${jk}_${yr}`];
  return v ? Number(v) : nomorOtomatis(jk, yr, list);
}

function formatNomorLengkap(noUrut, jk, tglStr, extraKode = null){
  const d = new Date((tglStr || hariIni()) + "T00:00:00");
  const pad = String(Math.max(1, Number(noUrut) || 1)).padStart(3, "0");
  const arsip = S.arsip[jk] || KODE_DEFAULT[jk] || extraKode?.[jk] || "400.3.5.8";
  return `${pad}/${arsip}/${S.set.kode_surat}/${ROM[d.getMonth()]}/${d.getFullYear()}`;
}

async function suratPage(activeTab){
  if(activeTab) suratTab = activeTab;
  const m = $("#main");
  m.innerHTML = `<div class="head"><h2>Persuratan</h2></div><div class="empty">Memuat…</div>`;
  await suratCtx();
  const {data} = await sb.from("silima_surat_log").select("*").order("created_at", {ascending:false}).limit(300);
  riwayat = (data || []).filter(r => !String(r.jenis || "").startsWith("sk_"));
  m.innerHTML = `<div class="head"><h2>Persuratan</h2></div>
  <div class="tabs">
    <button class="tab ${suratTab === "buat" ? "on" : ""}" data-st="buat">✍️ Buat Surat</button>
    <button class="tab ${suratTab === "nomor" ? "on" : ""}" data-st="nomor">🔢 Atur Nomor Urut</button>
    <button class="tab ${suratTab === "riwayat" ? "on" : ""}" data-st="riwayat">🗂️ Riwayat Surat (${riwayat.length})</button>
  </div><div id="surat-body"></div>`;
  document.querySelectorAll(".tab[data-st]").forEach(b => b.onclick = () => suratPage(b.dataset.st));
  if(suratTab === "buat") renderTabBuat();
  else if(suratTab === "nomor") renderTabNomor();
  else renderTabRiwayat();
}

/* --- Tab: Buat Surat --- */
function renderTabBuat(){
  $("#surat-body").innerHTML = `
  <div class="panel pad">
    <div class="grid">
      <div><label>Jenis Surat *</label><select id="sj">${Object.entries(JENIS).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join("")}</select></div>
      <div><label>Tanggal Surat *</label><input id="st" type="date" value="${hariIni()}"></div>
      <div><label>Nomor Urut Surat (otomatis, dapat diubah) *</label><input id="sno" type="number" min="1"></div>
      <div><label>Pratinjau Nomor Lengkap</label><div class="preview-no" id="sprev">-</div></div>
      <div><label>Tempat Ditandatangani *</label><input id="stmpt" type="text" placeholder="Contoh: Sarroanging / Rumbia" value="${esc(lsGet("silima_last_tempat"))}"></div>
      <div><label>Status Penandatangan</label><select id="sttd_role"><option value="definitif">Kepala Sekolah</option><option value="plt">Plt. Kepala Sekolah</option><option value="plh">Plh. Kepala Sekolah</option></select></div>
      ${(ASET.ttd_kepsek || ASET.stempel) ? `<div class="full"><label style="display:flex;gap:8px;align-items:center;font-weight:400;color:var(--tx);cursor:pointer;margin-top:14px"><input type="checkbox" id="sdig">Sertakan tanda tangan digital &amp; stempel Kepala Sekolah pada surat ini</label></div>` : ""}
      <div class="full" id="sw"></div>
    </div>
    <div class="grid" id="sx"></div>
    <div class="err" id="se"></div>
    <div class="row"><button class="btn" id="sbtn">🖨️ Buat &amp; Pratinjau Surat</button></div>
  </div>`;
  const updatePreviewNo = () => { $("#sprev").textContent = formatNomorLengkap($("#sno").value, $("#sj").value, $("#st").value); };
  const syncNomor = () => { $("#sno").value = getNextNomorUrut($("#sj").value, $("#st").value); updatePreviewNo(); };
  $("#sj").onchange = () => { syncNomor(); suratForm(); };
  $("#st").onchange = syncNomor;
  $("#sno").oninput = updatePreviewNo;
  $("#sbtn").onclick = buatSurat;
  syncNomor(); suratForm();
}

// Pemilih siswa (kelas lalu nama)
function siswaPickerHtml(){
  const kls = [...new Set(S.siswa.map(x => x.kelas).filter(Boolean))].sort();
  return `<div class="grid softbox">
    <div><label style="margin-top:0">1. Pilih Kelas Siswa</label><select id="skelas"><option value="">-- Semua Kelas (${S.siswa.length} siswa) --</option>${kls.map(k => `<option value="${esc(k)}">Kelas ${esc(k)}</option>`).join("")}</select></div>
    <div><label style="margin-top:0">2. Pilih Nama Siswa *</label><select id="sp1"></select></div></div>`;
}
function wireSiswaPicker(preferIX){
  const fill = () => {
    const k = $("#skelas").value, list = k ? S.siswa.filter(s => s.kelas === k) : S.siswa;
    $("#sp1").innerHTML = list.length
      ? list.map(x => `<option value="${x.id}">${esc(x.nama)}${x.nisn ? " (NISN: " + esc(x.nisn) + ")" : ""}${!k && x.kelas ? " - " + esc(x.kelas) : ""}</option>`).join("")
      : `<option value="">Tidak ada siswa di kelas ini</option>`;
  };
  $("#skelas").onchange = fill;
  if(preferIX){ const k9 = [...$("#skelas").options].find(o => /^(kelas )?(ix|9)/i.test(o.text.trim()) && o.value); if(k9) $("#skelas").value = k9.value; }
  fill();
}

function suratForm(){
  const jk = $("#sj").value, j = JENIS[jk];

  if(j.who === "guru*"){
    $("#sw").innerHTML = `<label>Guru yang Ditugaskan (pilih satu atau lebih) *</label>
      <div style="max-height:170px;overflow:auto;border:1px solid var(--bd);border-radius:8px;padding:8px">${
        S.guru.length ? S.guru.map(g => `<label style="display:flex;gap:8px;margin:3px 0;font-weight:400;color:var(--tx);cursor:pointer"><input type="checkbox" value="${g.id}">${esc(g.nama)}${g.nip ? " (" + esc(g.nip) + ")" : ""}</label>`).join("") : "<span style='color:var(--mut)'>Belum ada data guru.</span>"}</div>`;

  } else if(j.who === "guru"){
    $("#sw").innerHTML = `<label>Pilih Guru *</label><select id="sp1">${S.guru.map(x => `<option value="${x.id}">${esc(x.nama)}${x.nip ? " - NIP. " + esc(x.nip) : ""}</option>`).join("")}</select>`;

  } else if(j.who === "siswa"){
    $("#sw").innerHTML = siswaPickerHtml();
    wireSiswaPicker();

  } else if(j.who === "siswa_lulus"){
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
      if(s){ $("#skelas").value = ""; $("#skelas").onchange(); $("#sp1").value = s.id; }
      else toast("Siswa tidak ditemukan di Data Siswa. Pilih nama secara manual.", true);
    });

  } else if(j.who === "siswa_masuk"){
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
          <div><label>Nama Lengkap Siswa *</label><input id="sm_nama" placeholder="Nama lengkap calon siswa"></div>
          <div><label>NISN</label><input id="sm_nisn" placeholder="10 digit NISN"></div>
          <div><label>Tempat Lahir *</label><input id="sm_tmplahir" placeholder="Kabupaten / Kota lahir"></div>
          <div><label>Tanggal Lahir *</label><input id="sm_tgllahir" type="date"></div>
          <div><label>Jenis Kelamin *</label><select id="sm_jk"><option value="Laki-laki">Laki-laki</option><option value="Perempuan">Perempuan</option></select></div>
          <div><label>Diterima di Kelas *</label><select id="sm_kelas"><option value="VII">Kelas VII</option><option value="VIII">Kelas VIII</option><option value="IX">Kelas IX</option>${kls.filter(k => !["VII","VIII","IX"].includes(k)).map(k => `<option value="${esc(k)}">Kelas ${esc(k)}</option>`).join("")}</select></div>
          <div><label>Sekolah Asal *</label><input id="sm_asal" placeholder="Nama SMP/MTs asal"></div>
          <div><label>Nama Orang Tua / Wali *</label><input id="sm_ortu" placeholder="Nama Ayah / Ibu / Wali"></div>
          <div class="full"><label>Alasan Pindah *</label><input id="sm_alasan" placeholder="Contoh: Mengikuti kepindahan tugas orang tua / domisili"></div>
        </div></div>`;
    if(S.siswa.length){
      const fillDropdown = () => {
        const kf = $("#sp_ambil_kelas").value, list = kf ? S.siswa.filter(s => s.kelas === kf) : S.siswa;
        $("#sp_ambil").innerHTML = `<option value="">-- Isi otomatis dari Data Siswa --</option>` + list.map(s => `<option value="${s.id}">${esc(s.nama)} (${esc(s.kelas || "-")})</option>`).join("");
      };
      $("#sp_ambil_kelas").onchange = fillDropdown;
      $("#sp_ambil").onchange = () => {
        const s = S.siswa.find(x => x.id === $("#sp_ambil").value); if(!s) return;
        $("#sm_nama").value = s.nama || ""; $("#sm_nisn").value = s.nisn || "";
        $("#sm_tmplahir").value = s.tempat_lahir || ""; $("#sm_tgllahir").value = s.tanggal_lahir || "";
        $("#sm_jk").value = s.jk === "P" ? "Perempuan" : "Laki-laki";
        if(s.kelas) $("#sm_kelas").value = s.kelas;
        $("#sm_asal").value = s.sekolah_asal || ""; $("#sm_ortu").value = s.nama_ibu || "";
      };
      fillDropdown();
    }
  }

  $("#sx").innerHTML = j.f.map(([k, l, t]) => `<div class="${t === "date" ? "" : "full"}"><label>${l}${t === "opt" ? "" : " *"}</label><input data-s="${k}" type="${t === "date" ? "date" : "text"}"></div>`).join("");
  if(jk === "keterangan_lulus"){ const el = document.querySelector('[data-s="tgl_lulus"]'); if(el) el.value = lsGet("silima_tgl_lulus"); }
}

async function buatSurat(){
  const jk = $("#sj").value, j = JENIS[jk], tgl = $("#st").value, noUrut = Number($("#sno").value), tmpt = $("#stmpt").value.trim(), E = $("#se");
  E.textContent = "";
  if(!tgl){ E.textContent = "Isi tanggal surat."; return; }
  if(!noUrut || noUrut < 1){ E.textContent = "Nomor urut surat harus minimal 1."; return; }
  if(!tmpt){ E.textContent = "Isi tempat ditandatangani (mis. Sarroanging / Rumbia)."; return; }

  const d = {tgl, tmpt, ttd_role:$("#sttd_role").value};
  document.querySelectorAll("[data-s]").forEach(i => d[i.dataset.s] = i.value.trim());
  if(j.f.some(([k, , t]) => t !== "opt" && !d[k])){ E.textContent = "Lengkapi semua isian wajib."; return; }

  let nama;
  if(j.who === "guru*"){
    d.orang = [...document.querySelectorAll("#sw input:checked")].map(c => S.guru.find(g => g.id === c.value));
    if(!d.orang.length){ E.textContent = "Pilih minimal satu guru."; return; }
    nama = d.orang.map(o => o.nama).join(", ");

  } else if(j.who === "siswa_masuk"){
    const o = {nama:$("#sm_nama").value.trim(), nisn:$("#sm_nisn").value.trim(), tempat_lahir:$("#sm_tmplahir").value.trim(),
      tanggal_lahir:$("#sm_tgllahir").value, jk:$("#sm_jk").value, kelas:$("#sm_kelas").value,
      sekolah_asal:$("#sm_asal").value.trim(), nama_ortu:$("#sm_ortu").value.trim(), alasan:$("#sm_alasan").value.trim()};
    if(!o.nama || !o.tempat_lahir || !o.tanggal_lahir || !o.sekolah_asal || !o.nama_ortu || !o.alasan){ E.textContent = "Lengkapi semua data wajib calon siswa pindah masuk."; return; }
    d.orang = o; nama = o.nama;

  } else {
    const src = j.who === "guru" ? S.guru : S.siswa;
    d.orang = src.find(x => x.id === $("#sp1")?.value);
    if(!d.orang){ E.textContent = "Pilih nama terlebih dahulu."; return; }
    nama = d.orang.nama;
    if(j.who === "siswa_lulus" && $("#skl_mode").value === "nilai"){
      const nl = bacaNilai("sn");
      if(Object.values(nl).some(v => v == null || v < 0 || v > 100)){ E.textContent = "Isi semua nilai mata pelajaran dengan angka 0 sampai 100."; return; }
      d.nilai = nl;
    }
  }

  lsSet("silima_last_tempat", tmpt);
  if(jk === "keterangan_lulus") lsSet("silima_tgl_lulus", d.tgl_lulus);
  const yr = new Date(tgl + "T00:00:00").getFullYear(), key = `${jk}_${yr}`;
  const nomor = formatNomorLengkap(noUrut, jk, tgl);
  const jab = d.ttd_role === "plt" ? "Plt. Kepala Sekolah" : d.ttd_role === "plh" ? "Plh. Kepala Sekolah" : "Kepala Sekolah";
  d.penandatangan = `${sekolah().kep} (${jab})`;
  d.ttd_digital = !!$("#sdig")?.checked;

  $("#sbtn").disabled = true;
  // Cegah nomor ganda (mis. dua operator membuat surat bersamaan)
  const dup = await sb.from("silima_surat_log").select("nomor_lengkap").eq("jenis", jk).eq("nomor_urut", noUrut)
    .gte("tanggal_surat", `${yr}-01-01`).lte("tanggal_surat", `${yr}-12-31`).limit(1);
  if(dup.data?.length){ $("#sbtn").disabled = false; E.textContent = `Nomor urut ${noUrut} sudah dipakai surat lain (${dup.data[0].nomor_lengkap}). Gunakan nomor berikutnya.`; return; }

  const res = await sb.from("silima_surat_log").insert({jenis:jk, nomor_urut:noUrut, nomor_lengkap:nomor, tanggal_surat:tgl, nama_utama:nama, detail:d});
  $("#sbtn").disabled = false;
  if(res.error){ E.textContent = res.error.message; return; }

  // Jika nomor diatur manual (tersimpan di database), majukan ke nomor berikutnya
  if(NOMOR[key] !== undefined){ NOMOR[key] = noUrut + 1; await sb.from("silima_nomor_urut").upsert({jenis:jk, tahun:yr, berikutnya:noUrut + 1}); }

  toast("Surat tersimpan: " + nomor);
  preview({jenis:jk, nomor_lengkap:nomor, detail:d});
  suratPage("buat");
}

/* --- Tab: Atur Nomor Urut --- */
function renderTabNomor(){
  const yrNow = new Date().getFullYear();
  $("#surat-body").innerHTML = `
  <div class="panel pad">
    <div class="note" style="margin-bottom:16px"><b>Pengaturan Nomor Urut Surat (${yrNow})</b><br>
      Gunakan menu ini jika nomor surat perlu menyesuaikan dengan buku agenda manual. Isi <b>angka urut berikutnya</b>; kode arsip, kode sekolah, bulan Romawi, dan tahun disusun otomatis. Pengaturan ini tersimpan di database dan berlaku untuk semua pengguna (hanya admin dan TU yang dapat mengubah).</div>
    <div class="tw"><table>
      <thead><tr><th>Jenis Surat</th><th>Kode Arsip</th><th>Nomor Terakhir</th><th style="width:180px">Nomor Berikutnya</th><th>Contoh Format Lengkap</th></tr></thead>
      <tbody>${Object.entries(JENIS).map(([jk, v]) => {
        const maxDb = riwayat.filter(r => r.jenis === jk && new Date(r.tanggal_surat + "T00:00:00").getFullYear() === yrNow).reduce((m, r) => Math.max(m, Number(r.nomor_urut) || 0), 0);
        const nextVal = getNextNomorUrut(jk, hariIni());
        return `<tr><td><b>${esc(v.n)}</b></td><td><span class="badge">${esc(S.arsip[jk] || KODE_DEFAULT[jk] || "421.3")}</span></td>
          <td>${maxDb ? String(maxDb).padStart(3, "0") : "<span style='color:var(--mut)'>Belum ada</span>"}</td>
          <td><input type="number" min="1" class="no-cfg" data-jk="${jk}" value="${nextVal}"></td>
          <td><code id="ex_${jk}" style="color:var(--pri);font-weight:600">${formatNomorLengkap(nextVal, jk, hariIni())}</code></td></tr>`;
      }).join("")}</tbody></table></div>
    <div class="row"><button class="btn sec" id="btnResetNo">Reset Ikuti Riwayat</button><button class="btn" id="btnSaveNo">💾 Simpan Pengaturan Nomor</button></div>
  </div>`;
  document.querySelectorAll(".no-cfg").forEach(inp => {
    inp.oninput = () => { $("#ex_" + inp.dataset.jk).textContent = formatNomorLengkap(inp.value, inp.dataset.jk, hariIni()); };
  });
  $("#btnSaveNo").onclick = async () => {
    // Simpan hanya yang berbeda dari nomor otomatis (atau yang sudah pernah diatur manual)
    const rows = [...document.querySelectorAll(".no-cfg")]
      .map(inp => ({jenis:inp.dataset.jk, tahun:yrNow, berikutnya:Number(inp.value)}))
      .filter(r => r.berikutnya >= 1 && (NOMOR[`${r.jenis}_${r.tahun}`] !== undefined || r.berikutnya !== nomorOtomatis(r.jenis, r.tahun)));
    if(!rows.length){ toast("Tidak ada perubahan dari nomor otomatis"); return; }
    const {error} = await sb.from("silima_nomor_urut").upsert(rows);
    if(error){ toast("Gagal menyimpan: " + error.message, true); return; }
    rows.forEach(r => NOMOR[`${r.jenis}_${r.tahun}`] = r.berikutnya);
    toast("Nomor urut disimpan untuk semua pengguna");
  };
  $("#btnResetNo").onclick = async () => {
    const {error} = await sb.from("silima_nomor_urut").delete().eq("tahun", yrNow).in("jenis", Object.keys(JENIS));
    if(error){ toast("Gagal mereset: " + error.message, true); return; }
    Object.keys(NOMOR).forEach(k => { if(k.endsWith("_" + yrNow) && !k.startsWith("sk_")) delete NOMOR[k]; });
    toast("Nomor urut kembali mengikuti riwayat"); renderTabNomor();
  };
}

/* --- Tab: Riwayat --- */
function renderTabRiwayat(){
  $("#surat-body").innerHTML = `
  <div class="panel">
    <div class="tools"><select id="rf_jenis"><option value="">Semua Jenis Surat</option>${Object.entries(JENIS).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join("")}</select>
      <input id="rf_q" placeholder="Cari nama atau nomor surat…"></div>
    <div class="tw" id="rw"></div><div class="foot" id="rw_ft"></div></div>`;
  const drawRw = () => {
    const fj = $("#rf_jenis").value, fq = ($("#rf_q").value || "").toLowerCase();
    const list = riwayat.filter(r => (!fj || r.jenis === fj) && (!fq || (r.nama_utama || "").toLowerCase().includes(fq) || (r.nomor_lengkap || "").toLowerCase().includes(fq)));
    $("#rw").innerHTML = list.length
      ? `<table><thead><tr><th>Tanggal</th><th>Nomor Surat</th><th>Jenis Surat</th><th>Nama / Tujuan</th><th>Tempat TTD</th><th></th></tr></thead><tbody>${
          list.map(r => `<tr><td>${tglIndo(r.tanggal_surat)}</td><td><b>${esc(r.nomor_lengkap)}</b></td>
            <td><span class="badge">${esc(JENIS[r.jenis]?.n || r.jenis)}</span>${r.detail?.nilai ? ' <span class="badge">+ nilai</span>' : ""}</td>
            <td>${esc(r.nama_utama)}</td><td>${esc(r.detail?.tmpt || "-")}</td>
            <td class="act"><button class="btn sec sm" onclick="preview(riwayat.find(x=>x.id==='${r.id}'))">🖨️ Cetak Ulang</button>
              ${canEdit() ? `<button class="btn sec sm" style="color:var(--bad)" onclick="hapusSurat('${r.id}')">Hapus</button>` : ""}</td></tr>`).join("")
        }</tbody></table>`
      : `<div class="empty">Tidak ada riwayat surat yang cocok.</div>`;
    $("#rw_ft").textContent = `Menampilkan ${list.length} dari ${riwayat.length} surat`;
  };
  $("#rf_jenis").onchange = drawRw; $("#rf_q").oninput = drawRw; drawRw();
}

async function hapusSurat(id){
  const r = riwayat.find(x => x.id === id);
  if(!r || !confirm(`Hapus riwayat surat nomor "${r.nomor_lengkap}"?`)) return;
  const {data, error} = await sb.from("silima_surat_log").delete().eq("id", id).select();
  if(error){ toast(error.message, true); return; }
  if(!data?.length){ toast("Riwayat tidak terhapus: tidak ada izin hapus di database. Jalankan SQL perbaikan izin hapus.", true); return; }
  toast("Riwayat surat dihapus"); suratPage("riwayat");
}

/* --- Isi surat per jenis. h = data sekolah & potongan kalimat umum --- */
const DOK = {
  surat_tugas: (d, o, h) => ({
    judul:"SURAT TUGAS",
    isi:`<p>${h.pre}${h.sk} menugaskan kepada:</p>` +
        o.map(g => tb(row("Nama", g.nama) + row("NIP", g.nip) + row("Pangkat/Gol.", g.pangkat_golongan) + row("Jabatan", g.tugas_tambahan || g.jabatan))).join("<br>") +
        `<p>Untuk mengikuti kegiatan <b>${esc(d.kegiatan)}</b> yang diselenggarakan oleh ${esc(d.penyelenggara)}, yang dilaksanakan pada:</p>` +
        tb(row("Hari/Tanggal", d.mulai === d.selesai ? tglIndo(d.mulai) : tglIndo(d.mulai) + " s.d. " + tglIndo(d.selesai)) + row("Tempat", d.tempat)) +
        `<p>Demikian surat tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab.</p>`
  }),
  aktif_mengajar: (d, o, h) => ({
    judul:"SURAT KETERANGAN AKTIF MENGAJAR",
    isi:h.kepala + tb(row("Nama", o.nama) + row("NIP", o.nip) + row("Pangkat/Gol.", o.pangkat_golongan) + row("Jabatan", "Guru " + d.mapel)) +
        `<p>adalah benar guru yang aktif melaksanakan tugas mengajar mata pelajaran <b>${esc(d.mapel)}</b> di ${h.sk} pada Tahun Pelajaran ${esc(h.ta)}.</p>` + h.tutup
  }),
  aktif_belajar: (d, o, h) => ({
    judul:"SURAT KETERANGAN AKTIF BELAJAR",
    isi:h.kepala + tb(row("Nama", o.nama) + row("NISN", o.nisn) + row("NIPD", o.nipd) + row("Tempat/Tgl. Lahir", lahir(o)) + row("Kelas", o.kelas)) +
        `<p>adalah benar peserta didik yang terdaftar dan masih aktif mengikuti proses pembelajaran di ${h.sk} pada Tahun Pelajaran ${esc(h.ta)}${d.keperluan ? ` untuk keperluan <b>${esc(d.keperluan)}</b>` : ""}.</p>` + h.tutup
  }),
  rekomendasi: (d, o, h) => ({
    judul:"SURAT REKOMENDASI PINDAH MASUK",
    isi:h.kepala + tb(row("Nama Siswa", o.nama) + row("NISN", o.nisn) + row("Tempat/Tgl. Lahir", lahir(o)) + row("Jenis Kelamin", o.jk) +
                      row("Sekolah Asal", o.sekolah_asal) + row("Diterima di Kelas", o.kelas) + row("Nama Orang Tua/Wali", o.nama_ortu)) +
        `<p>pada prinsipnya <b>dapat diterima / direkomendasikan pindah masuk</b> sebagai peserta didik pada ${h.sk} Tahun Pelajaran ${esc(h.ta)} di Kelas ${esc(o.kelas)} dengan alasan ${esc(d.alasan)}, sepanjang memenuhi ketentuan administrasi perpindahan peserta didik yang berlaku.</p>` +
        `<p>Demikian surat rekomendasi ini diberikan untuk dipergunakan sebagai kelengkapan administrasi pindah sekolah.</p>`
  }),
  keterangan_lulus: (d, o, h) => ({
    judul:"SURAT KETERANGAN LULUS",
    ringkas:!!d.nilai,
    isi:h.kepala + tb(row("Nama", o.nama) + row("Tempat/Tgl. Lahir", lahir(o)) + row("NISN", o.nisn) + row("NIPD", o.nipd) +
                      (d.no_peserta ? row("No. Peserta Ujian", d.no_peserta) : "") + row("Kelas", o.kelas)) +
        `<p>telah dinyatakan <b>LULUS</b> dari ${h.sk} pada Tahun Pelajaran ${esc(h.ta)}, terhitung sejak tanggal ${tglIndo(d.tgl_lulus)}.</p>` +
        (d.nilai ? `<p>Dengan nilai mata pelajaran sebagai berikut:</p>${tabelNilai(d.nilai)}` : "") +
        `<p>Surat keterangan ini berlaku sementara sampai dengan diterbitkannya ijazah.</p>` + h.tutup
  })
};

async function preview(r){
  const d = r.detail, jk = r.jenis, s = sekolah();
  const pre = d.ttd_role === "plt" ? "Plt. Kepala " : d.ttd_role === "plh" ? "Plh. Kepala " : "Kepala ";
  const h = {sk:s.sk, ta:s.ta, pre,
    kepala:`<p>Yang bertanda tangan di bawah ini:</p>` + tb(row("Nama", s.kep) + row("NIP", s.nip) + row("Jabatan", pre + s.nama)) + `<p>dengan ini menerangkan bahwa:</p>`,
    tutup:`<p>Demikian surat keterangan ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.</p>`};
  const dok = DOK[jk](d, d.orang, h);
  showDoc(`${kopHtml()}<div class="${dok.ringkas ? "ringkas" : ""}"><h3 class="jd">${dok.judul}</h3><div class="no">Nomor: ${esc(r.nomor_lengkap)}</div>${dok.isi}
    <div class="ttdrow"><div class="ttd">${esc(d.tmpt || "Sarroanging")}, ${tglIndo(d.tgl)}<br>${pre}${s.sk}${ttdBox(d.ttd_digital)}<b><u>${esc(s.kep)}</u></b>${s.nip ? `<br>NIP. ${esc(s.nip)}` : ""}</div></div></div>`);
}

/* ---------- 10. Transkrip Nilai (khusus admin) ---------- */
async function transkripPage(){
  if(!isAdmin()){ nav("beranda"); return; }
  const m = $("#main");
  m.innerHTML = `<div class="head"><h2>Transkrip Nilai</h2></div><div class="empty">Memuat…</div>`;
  await suratCtx();
  const s = sekolah(), v = x => esc(x ?? "");
  m.innerHTML = `<div class="head"><h2>Transkrip Nilai</h2></div>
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
    ${(ASET.ttd_kepsek || ASET.stempel) ? `<label style="display:flex;gap:8px;align-items:center;font-weight:400;color:var(--tx);cursor:pointer;margin-top:14px"><input type="checkbox" id="tr_dig">Sertakan tanda tangan digital &amp; stempel Kepala Sekolah</label>` : ""}
    <div class="err" id="tr_err"></div>
    <div class="row"><button class="btn sec" id="tr_clear">Bersihkan</button><button class="btn" id="tr_go">🖨 Pratinjau &amp; Cetak</button></div>
  </div>
  <div class="panel" style="margin-top:16px">
    <div class="tools"><b style="margin-right:auto">Riwayat Transkrip</b><input id="rt_q" placeholder="Cari nama / nomor / NISN…"></div>
    <div class="tw" id="rt"><div class="empty">Memuat…</div></div><div class="foot" id="rt_ft"></div>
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
    const d = {nomor:$("#tr_nomor").value.trim(), satuan:$("#tr_satuan").value.trim(), npsn:$("#tr_npsn").value.trim(), nama:$("#tr_nama").value.trim(),
      ttl:$("#tr_ttl").value.trim(), nisn:$("#tr_nisn").value.trim(), no_ijazah:$("#tr_noijazah").value.trim(), tgl_lulus:$("#tr_tgllulus").value,
      tempat:$("#tr_tempat").value.trim(), tgl_tetap:$("#tr_tgltetap").value, kepala:$("#tr_kepala").value.trim(), nip:$("#tr_nip").value.trim(), nilai:bacaNilai("tn")};
    const E = $("#tr_err"); E.textContent = "";
    if(!d.nama){ E.textContent = "Nama lengkap wajib diisi."; return; }
    if(!d.tgl_lulus || !d.tgl_tetap){ E.textContent = "Tanggal kelulusan dan tanggal penetapan wajib diisi."; return; }
    if(Object.values(d.nilai).some(x => x != null && (x < 0 || x > 100))){ E.textContent = "Nilai harus berada di antara 0 dan 100."; return; }
    lsSet("silima_tgl_lulus", d.tgl_lulus); lsSet("silima_tr_tempat", d.tempat); lsSet("silima_tr_npsn", d.npsn);
    d.ttd_digital = !!$("#tr_dig")?.checked;
    d.penandatangan = `${d.kepala} (Kepala Sekolah)`;

    // Catat ke riwayat. Transkrip dengan nomor & nama yang sama diperbarui.
    $("#tr_go").disabled = true;
    const ada = d.nomor ? riwayatTr.find(r => r.nomor === d.nomor && (r.nama || "").toLowerCase() === d.nama.toLowerCase()) : null;
    const row = {nomor:d.nomor || null, nama:d.nama, nisn:d.nisn || null, tgl_lulus:d.tgl_lulus, tgl_tetap:d.tgl_tetap,
                 detail:d};
    const {error} = ada ? await sb.from("silima_transkrip_log").update(row).eq("id", ada.id) : await sb.from("silima_transkrip_log").insert(row);
    $("#tr_go").disabled = false;
    if(error){ E.textContent = "Gagal mencatat transkrip: " + error.message; return; }
    await muatRiwayatTr();
    cetakTranskrip(row);
  };
  $("#rt_q").oninput = () => drawRiwayatTr();
  muatRiwayatTr();
}

function transkripDoc(d){
  const w = 230;
  return `${kopHtml()}<h3 class="jd">TRANSKRIP NILAI</h3><div class="no">Nomor : ${esc(d.nomor || "-")}</div>` +
    tb(row("Satuan Pendidikan", d.satuan, w) + row("Nomor Pokok Sekolah Nasional", d.npsn, w) + row("Nama Lengkap", d.nama, w) +
       row("Tempat, Tanggal Lahir", d.ttl, w) + row("Nomor Induk Siswa Nasional", d.nisn, w) + row("Nomor Ijazah", d.no_ijazah, w) +
       row("Tanggal Kelulusan", tglIndo(d.tgl_lulus), w)) +
    tabelNilai(d.nilai) +
    `<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:14px;page-break-inside:avoid">
       <div style="display:flex;align-items:flex-start;gap:28px;margin-left:auto">
         <div class="foto">Pas Foto<br>3 x 4</div>
         <div style="width:290px;text-align:center">${esc(d.tempat)}, ${tglIndo(d.tgl_tetap)}<br>Kepala Sekolah,${ttdBox(d.ttd_digital)}<b><u>${esc(d.kepala)}</u></b>${d.nip ? `<br>NIP. ${esc(d.nip)}` : ""}</div>
       </div>
     </div>`;
}

/* ---------- 11. Presensi bulanan (guru & siswa) ---------- */
const HARI = ["Min","Sen","Sel","Rab","Kam","Jum","Sab"];
const pad2 = n => String(n).padStart(2, "0");
const labelKelas = k => /^kelas\b/i.test(k) ? k : "Kelas " + k;
const akhirBulan = (th, bl) => `${th}-${pad2(bl)}-${pad2(new Date(th, bl, 0).getDate())}`;
let presTab = "guru";
let urutanDraft = [];

// Libur tambahan disimpan di database (tabel silima_hari_libur), sama untuk semua pengguna
const getLiburExtra = () => LIBUR_DB;
function liburBulan(tahun, bulan){
  const pfx = `${tahun}-${pad2(bulan)}-`, out = {};
  Object.entries({...LIBUR_NASIONAL, ...getLiburExtra()}).forEach(([k, v]) => { if(k.startsWith(pfx)) out[k] = v; });
  return out;
}
const periode = () => ({bulan:Number($("#pr_bulan").value), tahun:Number($("#pr_tahun").value)});
const periodeValid = p => p.bulan >= 1 && p.bulan <= 12 && p.tahun >= 2000 && p.tahun <= 2100;

function periodeHtml(){
  const now = new Date();
  return `<div class="grid"><div><label>Bulan *</label><select id="pr_bulan">${BLN.map((b, i) => `<option value="${i+1}" ${i === now.getMonth() ? "selected" : ""}>${b}</option>`).join("")}</select></div>
  <div><label>Tahun *</label><input id="pr_tahun" type="number" min="2000" max="2100" value="${now.getFullYear()}"></div></div>`;
}

// Input tempat & tanggal pengesahan (otomatis menyesuaikan hari terakhir bulan terpilih)
function pengesahanHtml(){
  const now = new Date();
  const defTgl = akhirBulan(now.getFullYear(), now.getMonth() + 1);
  return `<div class="grid">
    <div><label>Tempat Pengesahan *</label><input id="pr_tmpt" type="text" placeholder="Contoh: Sarroanging" value="${esc(lsGet("silima_last_tempat"))}"></div>
    <div><label>Tanggal Pengesahan *</label><input id="pr_tgl_ttd" type="date" value="${defTgl}"></div>
  </div>`;
}

function sinkronTanggalPengesahan(){
  const p = periode(), el = $("#pr_tgl_ttd");
  if(el && periodeValid(p)) el.value = akhirBulan(p.tahun, p.bulan);
}

// Urutan bawaan: Kepala Sekolah paling atas, sisanya urut abjad
function urutGuruDefault(){
  const kn = (SC.principalName || "").trim().toLowerCase(), kp = String(SC.principalNip || "").trim();
  const isK = g => (kp && String(g.nip || "").trim() === kp) || (kn && (g.nama || "").trim().toLowerCase() === kn);
  return [...S.guru.filter(isK), ...S.guru.filter(g => !isK(g))];
}

// Urutan kustom dari database (silima_aset kode: urutan_presensi_guru), fallback ke bawaan
function urutGuru(){
  const def = urutGuruDefault();
  if(!ASET.urutan_presensi_guru) return def;
  try{
    const ids = JSON.parse(ASET.urutan_presensi_guru);
    if(!Array.isArray(ids) || !ids.length) return def;
    const map = new Map(def.map(g => [String(g.id), g]));
    const hasil = [];
    ids.forEach(id => { const sid = String(id); if(map.has(sid)){ hasil.push(map.get(sid)); map.delete(sid); } });
    map.forEach(g => hasil.push(g)); // Guru baru ditaruh di bawah
    return hasil;
  }catch(e){ return def; }
}

async function presensiPage(tab){
  if(tab) presTab = tab;
  const m = $("#main");
  m.innerHTML = `<div class="head"><h2>Presensi Bulanan</h2></div><div class="empty">Memuat…</div>`;
  await suratCtx();
  m.innerHTML = `<div class="head"><h2>Presensi Bulanan</h2></div>
  <div class="tabs">
    <button class="tab ${presTab === "guru" ? "on" : ""}" data-pt="guru">👨‍🏫 Presensi Guru</button>
    <button class="tab ${presTab === "siswa" ? "on" : ""}" data-pt="siswa">🎓 Presensi Siswa</button>
    ${canEdit() ? `<button class="tab ${presTab === "urutan" ? "on" : ""}" data-pt="urutan">🔢 Urutan Guru</button>` : ""}
  </div>
  <div id="pr_wrap"></div>`;
  document.querySelectorAll(".tab[data-pt]").forEach(b => b.onclick = () => presensiPage(b.dataset.pt));

  if(presTab === "urutan"){
    urutanDraft = urutGuru().map(g => g.id);
    renderUrutanGuru();
    return;
  }

  $("#pr_wrap").innerHTML = `<div class="split"><div class="panel pad" id="pr_form"></div><div class="panel pad" id="pr_libur"></div></div>`;
  presTab === "guru" ? formPresGuru() : formPresSiswa();
  const onPeriodeChange = () => { sinkronTanggalPengesahan(); drawLibur(); };
  $("#pr_bulan").onchange = onPeriodeChange;
  $("#pr_tahun").oninput = onPeriodeChange;
  drawLibur();
}

function formPresGuru(){
  const adaTtd = !!(ASET.ttd_kepsek || ASET.stempel);
  $("#pr_form").innerHTML = `<h3 class="ph">Presensi Guru</h3>
    <p class="pm">Daftar hadir bulanan guru, 6 hari kerja. Hari Minggu dan hari libur ditandai merah. Dicetak pada kertas F4 landscape.</p>
    ${periodeHtml()}
    ${pengesahanHtml()}
    <label>Guru yang Dicantumkan (${S.guru.length})</label>
    <div class="chk">${S.guru.length ? urutGuru().map(g => `<label><input type="checkbox" class="pr_g" value="${g.id}" checked>${esc(g.nama)}${g.nip ? ` <span style="color:var(--mut)">· ${esc(g.nip)}</span>` : ""}</label>`).join("") : `<span style="color:var(--mut)">Belum ada data guru. Tambahkan di menu Data Guru.</span>`}</div>
    <div class="note" style="margin-top:12px">Penandatangan: <b>Kepala Sekolah</b> ${SC.principalName ? "– " + esc(SC.principalName) : "(nama belum diatur di pengaturan sekolah)"}</div>
    ${adaTtd ? `<label style="display:flex;gap:8px;align-items:center;font-weight:400;color:var(--tx);cursor:pointer;margin-top:12px"><input type="checkbox" id="pr_dig">Sertakan tanda tangan digital &amp; stempel Kepala Sekolah</label>` : ""}
    <div class="err" id="pr_err"></div>
    <div class="row"><button class="btn sec" id="pr_all">Pilih / kosongkan semua</button><button class="btn" id="pr_go">🖨 Pratinjau &amp; Cetak</button></div>`;
  $("#pr_all").onclick = () => { const c = [...document.querySelectorAll(".pr_g")], on = c.some(x => !x.checked); c.forEach(x => x.checked = on); };
  $("#pr_go").onclick = () => {
    const p = periode(), E = $("#pr_err"); E.textContent = "";
    const tmpt = $("#pr_tmpt").value.trim(), tglTtd = $("#pr_tgl_ttd").value;
    if(!periodeValid(p)){ E.textContent = "Bulan atau tahun tidak valid."; return; }
    if(!tmpt || !tglTtd){ E.textContent = "Tempat dan tanggal pengesahan wajib diisi."; return; }
    const ids = [...document.querySelectorAll(".pr_g:checked")].map(c => String(c.value));
    const rows = urutGuru().filter(g => ids.includes(String(g.id)));
    if(!rows.length){ E.textContent = "Pilih minimal satu guru."; return; }
    lsSet("silima_last_tempat", tmpt);
    showDoc(presensiDoc({
      judul:"PRESENSI GURU", ...p,
      kolom:[{h:"No", w:8}, {h:"Nama Guru / NIP", w:64, c:"l"}],
      baris:rows.map((g, i) => [i + 1, `<b>${esc(g.nama)}</b><br><span style="font-size:8pt">NIP. ${esc(g.nip || "-")}</span>`]),
      rowH:8,
      ttd:{jabatan:"Kepala Sekolah", nama:SC.principalName || "", nip:SC.principalNip || "", tempat:tmpt, tanggal:tglTtd, digital:!!$("#pr_dig")?.checked}
    }), {size:LANDSCAPE, margin:"10mm 12mm", hint:HINT_LANDSCAPE});
  };
}

function formPresSiswa(){
  const kls = [...new Set(S.siswa.map(x => x.kelas).filter(Boolean))].sort();
  const peran = ["Wali Kelas","Guru Mata Pelajaran","Guru Piket","Pembina Ekstrakurikuler"];
  $("#pr_form").innerHTML = `<h3 class="ph">Presensi Siswa</h3>
    <p class="pm">Daftar hadir bulanan siswa per kelas, diambil dari Data Siswa. Dicetak pada kertas F4 landscape.</p>
    <label>Kelas *</label>
    <select id="pr_kelas">${kls.length ? kls.map(k => `<option value="${esc(k)}">${esc(labelKelas(k))}</option>`).join("") : `<option value="">(Data Siswa masih kosong)</option>`}</select>
    <div class="pm" id="pr_cnt" style="margin-top:4px"></div>
    ${periodeHtml()}
    ${pengesahanHtml()}
    <div class="grid">
      <div><label>Jenis Penandatangan</label><select id="pr_peran">${peran.map(p => `<option>${p}</option>`).join("")}</select></div>
      <div><label>Pilih dari Data Guru</label><select id="pr_pilih"><option value="">-- isi otomatis --</option>${S.guru.map(g => `<option value="${g.id}">${esc(g.nama)}</option>`).join("")}</select></div>
      <div><label>Nama Penandatangan *</label><input id="pr_nama" placeholder="Contoh: Riska, S.Pd"></div>
      <div><label>NIP (opsional)</label><input id="pr_nip" placeholder="Kosongkan jika tidak ada"></div>
    </div>
    <div class="err" id="pr_err"></div>
    <div class="row"><button class="btn" id="pr_go">🖨 Pratinjau &amp; Cetak</button></div>`;
  const hit = () => { const k = $("#pr_kelas").value; $("#pr_cnt").textContent = k ? `${S.siswa.filter(s => s.kelas === k).length} siswa pada kelas ini` : ""; };
  $("#pr_kelas").onchange = hit; hit();
  $("#pr_pilih").onchange = () => { const g = S.guru.find(x => x.id === $("#pr_pilih").value); if(g){ $("#pr_nama").value = g.nama || ""; $("#pr_nip").value = g.nip || ""; } };
  $("#pr_go").onclick = () => {
    const p = periode(), E = $("#pr_err"); E.textContent = "";
    const tmpt = $("#pr_tmpt").value.trim(), tglTtd = $("#pr_tgl_ttd").value;
    if(!periodeValid(p)){ E.textContent = "Bulan atau tahun tidak valid."; return; }
    if(!tmpt || !tglTtd){ E.textContent = "Tempat dan tanggal pengesahan wajib diisi."; return; }
    const kelas = $("#pr_kelas").value, nama = $("#pr_nama").value.trim();
    const sis = S.siswa.filter(s => s.kelas === kelas);
    if(!kelas || !sis.length){ E.textContent = "Tidak ada siswa pada kelas yang dipilih."; return; }
    if(!nama){ E.textContent = "Nama penandatangan wajib diisi."; $("#pr_nama").focus(); return; }
    lsSet("silima_last_tempat", tmpt);
    showDoc(presensiDoc({
      judul:"PRESENSI SISWA - " + labelKelas(kelas).toUpperCase(), ...p,
      kolom:[{h:"No", w:8}, {h:"NISN / NIS", w:30}, {h:"Nama Siswa", w:64, c:"l"}, {h:"L/P", w:11}],
      baris:sis.map((s, i) => [i + 1, esc(s.nisn || s.nipd || "-"), esc(s.nama), esc(s.jk || "-")]),
      rowH:sis.length > 30 ? 6 : 7,
      ttd:{jabatan:$("#pr_peran").value, nama, nip:$("#pr_nip").value.trim(), tempat:tmpt, tanggal:tglTtd, digital:false}
    }), {size:LANDSCAPE, margin:"10mm 12mm", hint:HINT_LANDSCAPE});
  };
}

// Tab Pengaturan Urutan Guru (Opsi A)
function renderUrutanGuru(){
  const map = new Map(S.guru.map(g => [String(g.id), g]));
  const list = urutanDraft.map(id => map.get(String(id))).filter(Boolean);
  $("#pr_wrap").innerHTML = `<div class="panel pad">
    <h3 class="ph">Pengaturan Urutan Nama Presensi Guru</h3>
    <p class="pm">Atur urutan tampil nama guru pada lembar presensi menggunakan tombol panah. Pengaturan ini tersimpan di database dan berlaku untuk semua pengguna.</p>
    ${list.length ? `<div class="tw" style="margin-top:12px;border:1px solid var(--bd);border-radius:10px"><table>
      <thead><tr><th style="width:54px">No</th><th>Nama Guru</th><th>NIP</th><th>Jabatan / Tugas</th><th style="width:110px;text-align:right">Geser</th></tr></thead>
      <tbody>${list.map((g, i) => `<tr>
        <td><b>${i + 1}</b></td>
        <td><b>${esc(g.nama)}</b></td>
        <td>${esc(g.nip || "-")}</td>
        <td>${esc(g.tugas_tambahan || g.jabatan || "-")}</td>
        <td class="act">
          <button class="btn sec sm" data-mv="-1" data-idx="${i}" ${i === 0 ? "disabled" : ""} title="Naik">▲</button>
          <button class="btn sec sm" data-mv="1" data-idx="${i}" ${i === list.length - 1 ? "disabled" : ""} title="Turun">▼</button>
        </td>
      </tr>`).join("")}</tbody>
    </table></div>
    <div class="row">
      <button class="btn sec" id="ur_reset">Reset Default (Kepsek &amp; Abjad)</button>
      <button class="btn" id="ur_save">💾 Simpan Urutan</button>
    </div>` : `<div class="empty">Belum ada data guru.</div>`}
  </div>`;

  document.querySelectorAll("[data-mv]").forEach(btn => btn.onclick = () => {
    const idx = Number(btn.dataset.idx), dir = Number(btn.dataset.mv);
    const target = idx + dir;
    if(target < 0 || target >= urutanDraft.length) return;
    [urutanDraft[idx], urutanDraft[target]] = [urutanDraft[target], urutanDraft[idx]];
    renderUrutanGuru();
  });

  if($("#ur_reset")) $("#ur_reset").onclick = async () => {
    if(!confirm("Kembalikan urutan nama guru ke pengaturan awal (Kepala Sekolah paling atas, sisanya urut abjad)?")) return;
    try{
      await hapusAset("urutan_presensi_guru");
      urutanDraft = urutGuruDefault().map(g => g.id);
      toast("Urutan dikembalikan ke pengaturan awal");
      renderUrutanGuru();
    }catch(err){ toast("Gagal mereset: " + err.message, true); }
  };

  if($("#ur_save")) $("#ur_save").onclick = async () => {
    const b = $("#ur_save"); b.disabled = true;
    try{
      await simpanAset("urutan_presensi_guru", JSON.stringify(urutanDraft));
      toast("Urutan presensi guru berhasil disimpan");
    }catch(err){ toast("Gagal menyimpan: " + err.message, true); }
    b.disabled = false;
  };
}

// Panel kanan: libur pada bulan terpilih + tambah libur sendiri
function drawLibur(){
  const {bulan:b, tahun:t} = periode(), box = $("#pr_libur");
  if(!periodeValid({bulan:b, tahun:t})){ box.innerHTML = `<h3 class="ph">Hari Libur</h3><p class="pm">Isi bulan dan tahun dengan benar.</p>`; return; }
  const extra = getLiburExtra(), items = Object.entries(liburBulan(t, b)).sort();
  const adaBawaan = Object.keys(LIBUR_NASIONAL).some(k => k.startsWith(t + "-"));
  box.innerHTML = `<h3 class="ph">Hari Libur · ${BLN[b-1]} ${t}</h3>
    <p class="pm">Hari Minggu otomatis ditandai merah. Libur di bawah ini ikut ditandai dan dicatat di bawah tabel.</p>
    ${adaBawaan ? "" : `<div class="note" style="margin-bottom:8px">Daftar libur nasional bawaan tersedia untuk tahun 2026 dan 2027. Untuk ${t}, tambahkan hari libur secara manual di bawah.</div>`}
    ${items.length
      ? `<ul class="lib">${items.map(([k, v]) => `<li><b>${Number(k.slice(8))}</b><span>${esc(v)}</span>${extra[k] && canEdit() ? `<button class="btn sec sm" data-del="${k}" style="margin-left:auto">Hapus</button>` : ""}</li>`).join("")}</ul>`
      : `<div class="empty" style="padding:18px">Tidak ada libur tercatat pada bulan ini.</div>`}
    ${canEdit() ? `<label>Tambah libur</label>
    <div class="grid"><div><input id="lb_tgl" type="date" value="${t}-${pad2(b)}-01"></div><div><input id="lb_ket" placeholder="Keterangan libur"></div></div>
    <div class="err" id="lb_err" style="margin-top:6px;min-height:0"></div>
    <div class="row" style="margin-top:8px"><button class="btn sec sm" id="lb_add">+ Tambah</button></div>` : `<p class="pm">Hanya admin dan TU yang dapat menambah atau menghapus libur.</p>`}`;
  if(canEdit()) $("#lb_add").onclick = async () => {
    const tgl = $("#lb_tgl").value, ket = $("#lb_ket").value.trim();
    if(!tgl || !ket){ $("#lb_err").textContent = "Isi tanggal dan keterangan libur."; return; }
    const {error} = await sb.from("silima_hari_libur").upsert({tanggal:tgl, keterangan:ket});
    if(error){ $("#lb_err").textContent = "Gagal menyimpan: " + error.message; return; }
    LIBUR_DB[tgl] = ket; toast("Libur ditambahkan untuk semua pengguna"); drawLibur();
  };
  box.querySelectorAll("[data-del]").forEach(btn => btn.onclick = async () => {
    const {error} = await sb.from("silima_hari_libur").delete().eq("tanggal", btn.dataset.del);
    if(error){ toast("Gagal menghapus: " + error.message, true); return; }
    delete LIBUR_DB[btn.dataset.del]; drawLibur();
  });
}

// Dokumen presensi: kop + judul + tabel + catatan libur + tempat/tanggal & tanda tangan
function presensiDoc({judul, bulan, tahun, kolom, baris, rowH, ttd}){
  const n = new Date(tahun, bulan, 0).getDate(), libur = liburBulan(tahun, bulan);
  const hari = [], catatan = [];
  for(let d = 1; d <= n; d++){
    const w = new Date(tahun, bulan - 1, d).getDay(), l = libur[`${tahun}-${pad2(bulan)}-${pad2(d)}`];
    hari.push({d, w, merah:w === 0 || !!l});
    if(l && w !== 0) catatan.push(`• Tgl ${d} ${BLN[bulan-1]}: ${l}`);
  }
  const cols = kolom.map(k => `<col style="width:${k.w}mm">`).join("") + hari.map(() => "<col>").join("");
  const thead = `<thead><tr>${kolom.map(k => `<th rowspan="2">${k.h}</th>`).join("")}${hari.map(x => `<th class="${x.merah ? "mr" : ""}">${x.d}</th>`).join("")}</tr>
    <tr>${hari.map(x => `<th class="hr ${x.merah ? "mr" : ""}">${HARI[x.w]}</th>`).join("")}</tr></thead>`;
  const tbody = baris.map(r => `<tr style="height:${rowH}mm">${r.map((c, i) => `<td class="${kolom[i].c || ""}">${c}</td>`).join("")}${hari.map(x => `<td class="${x.merah ? "mr" : ""}"></td>`).join("")}</tr>`).join("");
  const ruangTtd = ttd.digital ? ttdBox(true) : `<br><br><br><br>`;
  const barisTgl = ttd.tempat ? `${esc(ttd.tempat)}, ${tglIndo(ttd.tanggal)}<br>` : "";
  return `${kopHtml()}
    <div class="pr-judul"><b style="font-size:12pt">${esc(judul)}</b><br><b style="font-size:10pt">BULAN: ${BLN[bulan-1].toUpperCase()} ${tahun}</b></div>
    <table class="pr"><colgroup>${cols}</colgroup>${thead}<tbody>${tbody}</tbody></table>
    <div class="pr-foot">
      <div class="pr-cat">${catatan.length ? `<b>Catatan Libur Nasional / Cuti Bersama:</b><br>${catatan.map(esc).join("<br>")}` : "Catatan: Tidak ada libur nasional / cuti bersama di luar hari Minggu pada bulan ini."}</div>
      <div class="pr-ttd">${barisTgl}Mengetahui,<br>${esc(ttd.jabatan)}${ruangTtd}<b><u>${esc(ttd.nama)}</u></b><br>NIP. ${esc(ttd.nip || "-")}</div>
    </div>`;
}

/* ---------- 12. Pengaturan bersama & tanda tangan digital ---------- */
// Nomor urut manual, libur tambahan, gambar TTD/stempel: semua dibaca dari Supabase
async function muatPengaturan(){
  const [f, g, h] = await Promise.all([
    sb.from("silima_nomor_urut").select("*"),
    sb.from("silima_hari_libur").select("*"),
    sb.from("silima_aset").select("*")]);
  NOMOR = Object.fromEntries((f.data || []).map(x => [`${x.jenis}_${x.tahun}`, x.berikutnya]));
  LIBUR_DB = Object.fromEntries((g.data || []).map(x => [x.tanggal, x.keterangan]));
  ASET = Object.fromEntries((h.data || []).map(x => [x.kode, x.nilai]));
}

// Ruang tanda tangan: kosong (untuk tanda tangan basah) atau berisi gambar TTD + stempel
function ttdBox(pakai){
  const ttd = pakai && ASET.ttd_kepsek, st = pakai && ASET.stempel;
  return `<div style="position:relative;height:92px">${
    st ? `<img src="${esc(st)}" style="position:absolute;left:8px;top:2px;height:84px;opacity:.88;mix-blend-mode:multiply" alt="">` : ""}${
    ttd ? `<img src="${esc(ttd)}" style="position:absolute;left:105px;top:6px;height:78px;mix-blend-mode:multiply" alt="">` : ""}</div>`;
}

/* --- Riwayat transkrip --- */
async function muatRiwayatTr(){
  const {data, error} = await sb.from("silima_transkrip_log").select("*").order("created_at", {ascending:false}).limit(200);
  riwayatTr = data || []; drawRiwayatTr(error);
}
function drawRiwayatTr(err){
  const box = $("#rt"); if(!box) return;
  if(err){ box.innerHTML = `<div class="note bad" style="margin:12px">Riwayat tidak dapat dimuat: ${esc(err.message)}<br>Pastikan file SQL migrasi tahap 2 sudah dijalankan di Supabase.</div>`; return; }
  const q = ($("#rt_q")?.value || "").toLowerCase();
  const list = riwayatTr.filter(r => !q || [r.nama, r.nomor, r.nisn].some(v => (v || "").toLowerCase().includes(q)));
  box.innerHTML = list.length
    ? `<table><thead><tr><th>Dicetak</th><th>Nomor</th><th>Nama</th><th>NISN</th><th>Tgl. Penetapan</th><th></th></tr></thead><tbody>${
        list.map(r => `<tr><td>${tglIndo((r.created_at || "").slice(0, 10))}</td><td><b>${esc(r.nomor || "-")}</b></td><td>${esc(r.nama)}</td><td>${esc(r.nisn || "-")}</td><td>${tglIndo(r.tgl_tetap)}</td>
          <td class="act"><button class="btn sec sm" onclick="cetakTranskrip(riwayatTr.find(x=>x.id==='${r.id}'))">🖨️ Cetak Ulang</button>
          <button class="btn sec sm" style="color:var(--bad)" onclick="hapusTranskrip('${r.id}')">Hapus</button></td></tr>`).join("")
      }</tbody></table>`
    : `<div class="empty">Belum ada transkrip yang dicetak.</div>`;
  $("#rt_ft").textContent = `Menampilkan ${list.length} dari ${riwayatTr.length} transkrip`;
}
function cetakTranskrip(r){
  if(!r) return;
  showDoc(transkripDoc(r.detail), {size:"A4 portrait", cls:"ringkas"});
}
async function hapusTranskrip(id){
  const r = riwayatTr.find(x => x.id === id);
  if(!r || !confirm(`Hapus catatan transkrip "${r.nama}"?`)) return;
  const {data, error} = await sb.from("silima_transkrip_log").delete().eq("id", id).select();
  if(error){ toast(error.message, true); return; }
  if(!data?.length){ toast("Catatan tidak terhapus: tidak ada izin hapus di database.", true); return; }
  toast("Catatan transkrip dihapus"); muatRiwayatTr();
}

/* --- Halaman Pengaturan (admin) --- */
function kecilkanGambar(file, maxW){
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, maxW / img.width), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      const out = c.toDataURL("image/png");
      out.length > 600000 ? no(new Error("Gambar terlalu besar. Gunakan gambar yang lebih sederhana.")) : ok(out);
    };
    img.onerror = () => no(new Error("File gambar tidak dapat dibaca."));
    img.src = url;
  });
}
async function simpanAset(kode, nilai){
  const {error} = await sb.from("silima_aset").upsert({kode, nilai, updated_at:new Date().toISOString()});
  if(error) throw new Error(error.message);
  ASET[kode] = nilai;
}
async function hapusAset(kode){
  const {error} = await sb.from("silima_aset").delete().eq("kode", kode);
  if(error) throw new Error(error.message);
  delete ASET[kode];
}

async function pengaturanPage(){
  if(!isAdmin()){ nav("beranda"); return; }
  const m = $("#main");
  m.innerHTML = `<div class="head"><h2>Pengaturan</h2></div><div class="empty">Memuat…</div>`;
  await suratCtx(true);
  const kartu = (kode, judul, ket) => `<div class="panel pad"><h3 class="ph">${judul}</h3><p class="pm">${ket}</p>
    <div class="softbox" style="text-align:center;min-height:110px;display:grid;place-items:center;background:#fff">${ASET[kode] ? `<img src="${esc(ASET[kode])}" style="max-height:100px;max-width:100%" alt="">` : `<span style="color:#888">Belum ada gambar</span>`}</div>
    <div class="row" style="justify-content:space-between;align-items:center"><label class="btn sec sm" style="margin:0;color:var(--tx)">⬆ Unggah gambar<input type="file" accept="image/png,image/jpeg" data-up="${kode}" hidden></label>${ASET[kode] ? `<button class="btn sec sm" style="color:var(--bad)" data-rm="${kode}">Hapus</button>` : ""}</div></div>`;
  m.innerHTML = `<div class="head"><h2>Pengaturan</h2></div>
    <div class="cards" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">
      ${kartu("ttd_kepsek", "Tanda Tangan Kepala Sekolah", "Gunakan PNG dengan latar transparan agar menyatu dengan surat.")}
      ${kartu("stempel", "Stempel Sekolah", "PNG latar transparan. Stempel ditempatkan di samping tanda tangan.")}
    </div>
    <div class="note" style="margin-top:16px"><b>Keamanan:</b> gambar tanda tangan hanya bisa dilihat admin dan TU. Surat hanya memakainya jika opsi <i>Sertakan tanda tangan digital &amp; stempel</i> dicentang saat membuat surat.</div>`;
  document.querySelectorAll("[data-up]").forEach(inp => inp.onchange = async e => {
    const f = e.target.files[0]; if(!f) return;
    try{ await simpanAset(inp.dataset.up, await kecilkanGambar(f, 500)); toast("Gambar tersimpan"); pengaturanPage(); }
    catch(err){ toast(err.message, true); }
  });
  document.querySelectorAll("[data-rm]").forEach(b => b.onclick = async () => {
    if(!confirm("Hapus gambar ini?")) return;
    try{ await hapusAset(b.dataset.rm); toast("Gambar dihapus"); pengaturanPage(); }catch(err){ toast(err.message, true); }
  });
}

document.addEventListener("DOMContentLoaded", boot);
