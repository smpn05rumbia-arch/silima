/* =====================================================================
   SILIMA - KALENDER AKADEMIK
   Tabel: silima_kalender, silima_kalender_dokumen (lihat kalender_akademik.sql)
   Kategori "libur" otomatis ikut ke Presensi Bulanan dan Beranda.
   ===================================================================== */

const KAL_KATEGORI = {
  libur:    { n: "Libur sekolah",      cls: "k-libur" },
  ujian:    { n: "Ujian dan asesmen",  cls: "k-ujian" },
  rapor:    { n: "Pembagian rapor",    cls: "k-rapor" },
  kegiatan: { n: "Kegiatan sekolah",   cls: "k-kegiatan" }
};
const KAL_HARI = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
// Tanggal yang biasanya ada di kalender pendidikan dinas: [semester, nama, jenis].
const KAL_DINAS = [
  [1, "Hari pertama masuk sekolah", "kegiatan"],
  [1, "Masa Pengenalan Lingkungan Sekolah (MPLS)", "kegiatan"],
  [1, "Sumatif Tengah Semester (STS) Ganjil", "ujian"],
  [1, "Sumatif Akhir Semester (SAS) Ganjil", "ujian"],
  [1, "Penerimaan rapor semester ganjil", "rapor"],
  [1, "Libur semester ganjil", "libur"],
  [2, "Hari pertama masuk semester genap", "kegiatan"],
  [2, "Libur awal Ramadan", "libur"],
  [2, "Libur sekitar Idul Fitri", "libur"],
  [2, "Sumatif Tengah Semester (STS) Genap", "ujian"],
  [2, "Ujian sekolah kelas IX", "ujian"],
  [2, "Sumatif Akhir Tahun (SAT)", "ujian"],
  [2, "Pengumuman kelulusan kelas IX", "kegiatan"],
  [2, "Penerimaan rapor kenaikan kelas", "rapor"],
  [2, "Libur akhir tahun pelajaran", "libur"]
];
let kalTahun = null, kalSmt = null, kalDinas = false;
let KAL_DOK = {}, kalDraf = null, kalDrafHapus = [], kalDrafUbah = false;

const kalIso = (t, b, d) => `${t}-${pad2(b)}-${pad2(d)}`;
const kalTahunAktif = () => {
  const m = String(SC.academicYear || "").match(/(\d{4})\s*\/\s*\d{4}/), k = new Date();
  return m ? Number(m[1]) : k.getFullYear() - (k.getMonth() < 6 ? 1 : 0);
};
// Enam bulan dalam satu semester: ganjil Juli-Desember, genap Januari-Juni.
const kalBulan = (th, smt) => Array.from({ length: 6 }, (_, i) => smt === 1 ? { t: th, b: 7 + i } : { t: th + 1, b: 1 + i });

function kalRentang(mulai, selesai) {
  if (mulai === selesai) return tglIndo(mulai);
  const [a, b] = [mulai, selesai].map(x => x.split("-").map(Number));
  if (a[0] === b[0] && a[1] === b[1]) return `${a[2]} sampai ${b[2]} ${BLN[a[1] - 1]} ${a[0]}`;
  if (a[0] === b[0]) return `${a[2]} ${BLN[a[1] - 1]} sampai ${b[2]} ${BLN[b[1] - 1]} ${a[0]}`;
  return `${tglIndo(mulai)} sampai ${tglIndo(selesai)}`;
}

// Semua yang jatuh pada satu tanggal, yang paling penting lebih dulu.
function kalPada(iso) {
  const nas = LIBUR_DB[iso] || LIBUR_NASIONAL[iso], urut = ["libur", "ujian", "rapor", "kegiatan"];
  const isi = KALENDER.filter(k => k.mulai <= iso && k.selesai >= iso).sort((a, b) => urut.indexOf(a.kategori) - urut.indexOf(b.kategori));
  return { nas, isi, cls: nas ? "k-nasional" : isi.length ? KAL_KATEGORI[isi[0].kategori]?.cls || "" : "" };
}
const kalHariKerja = () => window.ROSTER?.activeDays?.length ? window.ROSTER.activeDays : HARI_PENUH.slice(1);

function kalHitung({ t, b }) {
  const kerja = kalHariKerja(), h = { sekolah: 0, ujian: 0, belajar: 0 };
  for (let d = 1; d <= new Date(t, b, 0).getDate(); d++) {
    if (!kerja.includes(HARI_PENUH[new Date(t, b - 1, d).getDay()])) continue;
    const { nas, isi } = kalPada(kalIso(t, b, d));
    if (nas || isi.some(x => x.kategori === "libur")) continue;
    h.sekolah++;
    if (isi.some(x => x.kategori === "ujian" || x.kategori === "rapor")) h.ujian++; else h.belajar++;
  }
  return h;
}

function kalTabelBulan({ t, b }, klik) {
  const n = new Date(t, b, 0).getDate(), awal = (new Date(t, b - 1, 1).getDay() + 6) % 7, kini = hariIni();
  let sel = Array(awal).fill("<td></td>");
  for (let d = 1; d <= n; d++) {
    const iso = kalIso(t, b, d), k = kalPada(iso), minggu = new Date(t, b - 1, d).getDay() === 0;
    const nama = [k.nas, ...k.isi.map(x => x.judul)].filter(Boolean).join(", ");
    const cls = [k.cls, minggu ? "k-minggu" : "", klik && iso === kini ? "k-kini" : "", (k.nas ? 1 : 0) + k.isi.length > 1 ? "k-ganda" : ""].filter(Boolean).join(" ");
    sel.push(`<td class="${cls}">${klik && (nama || canEdit())
      ? `<button type="button" data-tgl="${iso}" title="${esc(nama)}" aria-label="${d} ${BLN[b - 1]}${nama ? ": " + esc(nama) : ""}"${iso === kini ? ' aria-current="date"' : ""}>${d}</button>` : `<span>${d}</span>`}</td>`);
  }
  while (sel.length % 7) sel.push("<td></td>");
  while (!klik && sel.length < 42) sel.push("<td>&nbsp;</td>");   // cetakan: semua bulan sama tinggi
  const baris = []; for (let i = 0; i < sel.length; i += 7) baris.push(`<tr>${sel.slice(i, i + 7).join("")}</tr>`);
  return `<table class="kal"><caption>${BLN[b - 1]} ${t}</caption><thead><tr>${KAL_HARI.map((h, i) => `<th${i === 6 ? ' class="k-minggu"' : ""}>${klik ? h : h[0]}</th>`).join("")}</tr></thead><tbody>${baris.join("")}</tbody></table>`;
}

// Daftar kegiatan dan libur nasional dalam rentang bulan, berurutan tanggal.
function kalDaftar(bulan) {
  const a = kalIso(bulan[0].t, bulan[0].b, 1), z = akhirBulan(bulan.at(-1).t, bulan.at(-1).b);
  const nas = Object.entries({ ...LIBUR_NASIONAL, ...LIBUR_DB }).filter(([k]) => k >= a && k <= z)
    .map(([k, v]) => ({ judul: v, mulai: k, selesai: k, nasional: true, cls: "k-nasional", kat: "Hari libur" }));
  const keg = KALENDER.filter(k => k.mulai <= z && k.selesai >= a).map(k => ({ ...k, cls: KAL_KATEGORI[k.kategori]?.cls, kat: KAL_KATEGORI[k.kategori]?.n }));
  return [...nas, ...keg].sort((x, y) => x.mulai.localeCompare(y.mulai) || x.selesai.localeCompare(y.selesai));
}
const kalLegenda = () => `<ul class="kal-leg"><li><i class="k-nasional"></i>Libur nasional</li>${Object.values(KAL_KATEGORI).map(k => `<li><i class="${k.cls}"></i>${k.n}</li>`).join("")}</ul>`;

async function kalenderPage() {
  const m = $("#main");
  m.innerHTML = `<div class="head"><h2>Kalender Akademik</h2></div><div class="empty">Memuat kalender...</div>`;
  let [err, dok] = await Promise.all([muatKalender(), sb.from("silima_kalender_dokumen").select("*")]);
  if (!err) err = dok.error;
  if (!dok.error) KAL_DOK = Object.fromEntries((dok.data || []).map(x => [x.tahun, x]));
  if (activePage !== "kalender") return;
  if (kalTahun == null) kalTahun = kalTahunAktif();
  if (kalSmt == null) kalSmt = new Date().getMonth() >= 6 ? 1 : 2;
  gambarKalender(err);
}

function gambarKalender(err) {
  if (kalDinas && (err || !canEdit())) kalDinas = false;
  const m = $("#main"), aktif = kalTahunAktif(), bulan = kalBulan(kalTahun, kalSmt), daftar = kalDaftar(bulan);
  const tahun = [...new Set([aktif - 1, aktif, aktif + 1, kalTahun])].sort(), ubah = canEdit() && !err;
  const hit = bulan.map(x => ({ ...x, ...kalHitung(x) })), jml = k => hit.reduce((a, x) => a + x[k], 0);
  const adaKegiatan = daftar.some(x => !x.nasional), adaLibur = daftar.some(x => x.kategori === "libur");

  m.innerHTML = `
  <div class="head"><h2>Kalender Akademik</h2>
    <select id="kl_th" aria-label="Tahun pelajaran" style="width:auto">${tahun.map(t => `<option value="${t}" ${t === kalTahun ? "selected" : ""}>${t}/${t + 1}</option>`).join("")}</select>
    <button class="btn sec" id="kl_dok">Dokumen resmi</button>
    ${ubah ? `<button class="btn" id="kl_add">+ Tambah kegiatan</button>` : ""}</div>
  ${err ? `<div class="note bad" style="margin-bottom:16px">${/does not exist|could not find|schema cache/i.test(err.message) ? "Tabel kalender belum lengkap. Jalankan <b>kalender_akademik.sql</b> di Supabase SQL Editor, lalu muat ulang halaman. File ini aman dijalankan ulang." : "Kegiatan sekolah tidak dapat dimuat: " + esc(err.message)}</div>` : ""}
  <div class="tabs">
    <button class="tab ${!kalDinas && kalSmt === 1 ? "on" : ""}" data-smt="1">Semester Ganjil</button>
    <button class="tab ${!kalDinas && kalSmt === 2 ? "on" : ""}" data-smt="2">Semester Genap</button>
    ${ubah ? `<button class="tab ${kalDinas ? "on" : ""}" id="kl_dinas">Isi dari Dinas Pendidikan</button>` : ""}
  </div>
  ${kalDinas ? `<section class="panel pad" id="kd"></section>` : `${kalLegenda()}
  <div class="kal-kisi">${bulan.map(x => `<div class="panel">${kalTabelBulan(x, true)}</div>`).join("")}</div>
  <div class="bd-bawah">
    <section class="panel">
      <div class="bd-judul"><h3>Kegiatan dan hari libur</h3></div>
      ${!err && !adaKegiatan ? `<div class="empty" style="padding:4px 18px 18px;text-align:left">Belum ada kegiatan sekolah pada semester ini.${ubah ? " Klik tanggal di kalender atau tombol Tambah kegiatan untuk mengisi." : ""}</div>` : ""}
      <div class="tw"><table class="kal-dft"><thead><tr><th>Tanggal</th><th>Kegiatan</th>${ubah ? "<th></th>" : ""}</tr></thead><tbody>${daftar.map(x => `
        <tr><td>${kalRentang(x.mulai, x.selesai)}</td>
          <td><i class="${x.cls}"></i><span><b>${esc(x.judul)}</b><small>${esc([x.kat, x.dinas ? "Ketetapan Dinas Pendidikan" : "", x.keterangan].filter(Boolean).join(". "))}</small></span></td>
          ${ubah ? `<td class="act">${x.nasional ? "" : `<button class="btn sec sm" data-ubah="${esc(x.id)}">Ubah</button> <button class="btn danger sm" data-hapus="${esc(x.id)}">Hapus</button>`}</td>` : ""}</tr>`).join("")}</tbody></table></div>
    </section>
    <section class="panel">
      <div class="bd-judul"><h3>Hari belajar efektif</h3></div>
      <div class="tw"><table class="kal-hit"><thead><tr><th>Bulan</th><th>Masuk</th><th>Ujian, rapor</th><th>Belajar</th></tr></thead>
        <tbody>${hit.map(x => `<tr><td>${BLN[x.b - 1]}</td><td>${x.sekolah}</td><td>${x.ujian}</td><td><b>${x.belajar}</b></td></tr>`).join("")}</tbody>
        <tfoot><tr><td>Jumlah</td><td>${jml("sekolah")}</td><td>${jml("ujian")}</td><td>${jml("belajar")}</td></tr></tfoot></table></div>
      <p class="pm" style="padding:0 18px 16px">Dihitung ${kalHariKerja().length} hari sekolah per minggu sesuai roster, dikurangi hari libur.${adaLibur ? "" : " Libur semester belum diisi, jadi angkanya masih terlalu besar."}</p>
    </section>
  </div>`}`;

  $("#kl_th").onchange = e => {
    if (!kalBuangDraf()) { e.target.value = kalTahun; return; }
    kalTahun = Number(e.target.value); gambarKalender(err);
  };
  $("#kl_dok").onclick = () => formDokumen(ubah);
  if (ubah) $("#kl_dinas").onclick = () => { kalDinas = true; gambarKalender(err); };
  if (kalDinas) gambarDinas();
  if (ubah) $("#kl_add").onclick = () => formKalender();
  m.querySelectorAll("[data-smt]").forEach(b => b.onclick = () => { if (!kalBuangDraf()) return; kalDinas = false; kalSmt = Number(b.dataset.smt); gambarKalender(err); });
  m.querySelectorAll("[data-tgl]").forEach(b => b.onclick = () => bukaTanggal(b.dataset.tgl, ubah));
  m.querySelectorAll("[data-ubah]").forEach(b => b.onclick = () => formKalender(KALENDER.find(k => k.id === b.dataset.ubah)));
  m.querySelectorAll("[data-hapus]").forEach(b => b.onclick = () => hapusKalender(b.dataset.hapus));
}

function bukaTanggal(iso, ubah) {
  const { nas, isi } = kalPada(iso), d = $("#dlg");
  if (!nas && !isi.length) { if (ubah) formKalender({ mulai: iso, selesai: iso }); return; }
  d.innerHTML = `<h2 style="margin:0 0 10px;font-size:18px;font-weight:800">${HARI_PENUH[new Date(iso + "T00:00:00").getDay()]}, ${tglIndo(iso)}</h2>
    <ul class="kal-hari">${nas ? `<li><i class="k-nasional"></i><span><b>${esc(nas)}</b><small>Hari libur</small></span></li>` : ""}${isi.map(x => `
      <li><i class="${KAL_KATEGORI[x.kategori]?.cls}"></i><span><b>${esc(x.judul)}</b><small>${esc([KAL_KATEGORI[x.kategori]?.n, kalRentang(x.mulai, x.selesai), x.dinas ? "Ketetapan Dinas Pendidikan" : "", x.keterangan].filter(Boolean).join(". "))}</small></span>${ubah ? `<button class="btn sec sm" data-ubah="${esc(x.id)}">Ubah</button>` : ""}</li>`).join("")}</ul>
    <div class="row"><button class="btn sec" id="kt_tutup">Tutup</button>${ubah ? `<button class="btn" id="kt_add">+ Tambah kegiatan</button>` : ""}</div>`;
  d.showModal();
  $("#kt_tutup").onclick = () => d.close();
  if (ubah) $("#kt_add").onclick = () => { d.close(); formKalender({ mulai: iso, selesai: iso }); };
  d.querySelectorAll("[data-ubah]").forEach(b => b.onclick = () => { d.close(); formKalender(KALENDER.find(k => k.id === b.dataset.ubah)); });
}

function formKalender(r = {}) {
  const d = $("#dlg");
  d.innerHTML = `<h2 style="margin:0 0 4px;font-size:18px;font-weight:800">${r.id ? "Ubah" : "Tambah"} kegiatan</h2>
    <div class="grid">
      <div class="full"><label for="kf_judul">Nama kegiatan *</label><input id="kf_judul" maxlength="120" value="${esc(r.judul)}" placeholder="mis. Asesmen Sumatif Akhir Semester"></div>
      <div><label for="kf_kat">Jenis *</label><select id="kf_kat">${Object.entries(KAL_KATEGORI).map(([k, v]) => `<option value="${k}" ${(r.kategori || "kegiatan") === k ? "selected" : ""}>${v.n}</option>`).join("")}</select></div>
      <div><label for="kf_dinas">Ditetapkan oleh *</label><select id="kf_dinas"><option value="0">Sekolah</option><option value="1" ${r.dinas ? "selected" : ""}>Dinas Pendidikan</option></select></div>
      <div><label for="kf_mulai">Tanggal mulai *</label><input id="kf_mulai" type="date" value="${esc(r.mulai)}"></div>
      <div><label for="kf_selesai">Tanggal selesai *</label><input id="kf_selesai" type="date" value="${esc(r.selesai)}"></div>
      <div class="full"><label for="kf_ket">Keterangan</label><input id="kf_ket" maxlength="200" value="${esc(r.keterangan)}"></div>
    </div>
    <p class="pm" id="kf_info" style="margin-top:10px"></p>
    <div class="err" id="kf_err"></div>
    <div class="row"><button class="btn sec" id="kf_batal">Batal</button><button class="btn" id="kf_simpan">Simpan kegiatan</button></div>`;
  const info = () => { $("#kf_info").textContent = $("#kf_kat").value === "libur" ? "Libur ini otomatis ditandai merah pada Presensi Bulanan." : ""; };
  $("#kf_kat").onchange = info; info();
  // Tanggal selesai mengikuti tanggal mulai selama belum diisi atau lebih awal.
  $("#kf_mulai").onchange = () => { const a = $("#kf_mulai").value, z = $("#kf_selesai"); if (a && (!z.value || z.value < a)) z.value = a; };
  d.showModal();
  $("#kf_judul").focus();
  $("#kf_batal").onclick = () => d.close();
  $("#kf_simpan").onclick = async () => {
    const p = { judul: $("#kf_judul").value.trim(), kategori: $("#kf_kat").value, dinas: $("#kf_dinas").value === "1", mulai: $("#kf_mulai").value, selesai: $("#kf_selesai").value, keterangan: $("#kf_ket").value.trim() };
    const E = $("#kf_err"); E.textContent = "";
    if (!p.judul || !p.mulai || !p.selesai) { E.textContent = "Isi nama kegiatan, tanggal mulai, dan tanggal selesai."; return; }
    if (p.selesai < p.mulai) { E.textContent = "Tanggal selesai lebih awal dari tanggal mulai."; return; }
    if ((new Date(p.selesai) - new Date(p.mulai)) / 864e5 > 366) { E.textContent = "Rentangnya lebih dari satu tahun. Periksa tahun pada tanggal selesai."; return; }
    const b = $("#kf_simpan"); b.disabled = true;
    let { data, error } = await (r.id ? sb.from("silima_kalender").update(p).eq("id", r.id).select() : sb.from("silima_kalender").insert(p).select());
    b.disabled = false;
    if (!error && !data?.length) error = { message: "akun ini belum punya izin mengubah kalender." };
    if (error) { E.textContent = "Belum tersimpan: " + error.message; return; }
    d.close(); toast("Kegiatan tersimpan");
    // Buka semester tempat kegiatan itu berada.
    const [t, bl] = p.mulai.split("-").map(Number); kalSmt = bl >= 7 ? 1 : 2; kalTahun = bl >= 7 ? t : t - 1; kalDinas = false; kalDraf = null; kalDrafUbah = false;
    kalenderPage();
  };
}

/* ---------- Isi tanggal dari kalender pendidikan dinas sekaligus ---------- */
function kalBuangDraf() {
  if (kalDrafUbah && !confirm("Tanggal dari dinas yang baru diisi belum disimpan. Tinggalkan tanpa menyimpan?")) return false;
  kalDraf = null; kalDrafHapus = []; kalDrafUbah = false;
  return true;
}
function kalBuatDraf() {
  const a = `${kalTahun}-07-01`, z = `${kalTahun + 1}-06-30`, tengah = `${kalTahun + 1}-01-01`;
  const ada = KALENDER.filter(k => k.dinas && k.mulai >= a && k.mulai <= z).map(k => ({ ...k, smt: k.mulai < tengah ? 1 : 2 }));
  const nama = new Set(ada.map(k => k.judul.trim().toLowerCase()));
  const kosong = KAL_DINAS.filter(x => !nama.has(x[1].toLowerCase())).map(([smt, judul, kategori]) => ({ smt, judul, kategori, mulai: "", selesai: "" }));
  kalDraf = [...ada, ...kosong]; kalDrafHapus = []; kalDrafUbah = false;
}
function gambarDinas() {
  if (!kalDraf) kalBuatDraf();
  const box = $("#kd"), a = `${kalTahun}-07-01`, z = `${kalTahun + 1}-06-30`;
  const baris = (r, i) => r.smt !== baris.smt ? "" : `<div class="kd-r" data-i="${i}">
    <input data-f="judul" maxlength="120" value="${esc(r.judul)}" aria-label="Nama kegiatan" placeholder="Nama kegiatan">
    <select data-f="kategori" aria-label="Jenis">${Object.entries(KAL_KATEGORI).map(([k, v]) => `<option value="${k}" ${k === r.kategori ? "selected" : ""}>${v.n}</option>`).join("")}</select>
    <label>Mulai<input data-f="mulai" type="date" min="${a}" max="${z}" value="${esc(r.mulai)}"></label>
    <label>Selesai<input data-f="selesai" type="date" min="${a}" value="${esc(r.selesai)}"></label>
    <button type="button" class="btn sec sm" data-buang="${i}" aria-label="Hapus baris ${esc(r.judul)}">Hapus</button></div>`;
  const bagian = smt => { baris.smt = smt; return `<h3>${smt === 1 ? "Semester Ganjil" : "Semester Genap"}</h3>${kalDraf.map(baris).join("")}<button type="button" class="btn sec sm" data-baris="${smt}">+ Tambah baris</button>`; };
  box.innerHTML = `<p style="margin:0">Salin tanggal dari kalender pendidikan dinas untuk tahun pelajaran ${kalTahun}/${kalTahun + 1}. Nama kegiatan boleh diganti. Baris yang tanggalnya kosong tidak disimpan.</p>
    ${bagian(1)}${bagian(2)}
    <div class="err" id="kd_err"></div>
    <div class="row"><button class="btn" id="kd_simpan">Simpan tanggal dinas</button></div>`;
  box.querySelectorAll("[data-i]").forEach(el => el.querySelectorAll("[data-f]").forEach(f => f.onchange = f.oninput = () => {
    const r = kalDraf[Number(el.dataset.i)]; r[f.dataset.f] = f.value; kalDrafUbah = true; el.classList.remove("salah");
  }));
  // Tanggal selesai ikut terisi begitu tanggal mulai selesai dipilih.
  box.querySelectorAll('[data-f="mulai"]').forEach(f => f.onblur = () => {
    const el = f.closest("[data-i]"), r = kalDraf[Number(el.dataset.i)];
    if (r.mulai && !r.selesai) { r.selesai = r.mulai; el.querySelector('[data-f="selesai"]').value = r.mulai; }
  });
  box.querySelectorAll("[data-buang]").forEach(b => b.onclick = () => {
    const [r] = kalDraf.splice(Number(b.dataset.buang), 1);
    if (r.id) { kalDrafHapus.push(r); kalDrafUbah = true; }
    gambarDinas();
  });
  box.querySelectorAll("[data-baris]").forEach(b => b.onclick = () => {
    kalDraf.push({ smt: Number(b.dataset.baris), judul: "", kategori: "kegiatan", mulai: "", selesai: "" }); gambarDinas();
    [...$("#kd").querySelectorAll(`[data-i="${kalDraf.length - 1}"] input`)][0].focus();
  });
  $("#kd_simpan").onclick = simpanDinas;
}
async function simpanDinas() {
  const E = $("#kd_err"), a = `${kalTahun}-07-01`, z = `${kalTahun + 1}-06-30`; E.textContent = "";
  const salah = (i, t) => { const el = $(`#kd [data-i="${i}"]`); el.classList.add("salah"); el.scrollIntoView({ block: "center" }); E.textContent = t; };
  const isi = [];
  for (const [i, r] of kalDraf.entries()) {
    const judul = r.judul.trim(), selesai = r.selesai || r.mulai;
    if (!r.mulai && !r.selesai) { if (r.id) return salah(i, `Tanggal "${judul}" kosong. Isi lagi, atau tekan Hapus pada barisnya.`); continue; }
    if (!judul) return salah(i, "Ada baris yang tanggalnya terisi tetapi nama kegiatannya kosong.");
    if (!r.mulai) return salah(i, `Isi tanggal mulai "${judul}".`);
    if (selesai < r.mulai) return salah(i, `Tanggal selesai "${judul}" lebih awal dari tanggal mulai.`);
    if (r.mulai < a || r.mulai > z) return salah(i, `Tanggal mulai "${judul}" di luar tahun pelajaran ${kalTahun}/${kalTahun + 1}.`);
    if ((new Date(selesai) - new Date(r.mulai)) / 864e5 > 366) return salah(i, `Rentang "${judul}" lebih dari satu tahun. Periksa tahunnya.`);
    isi.push({ r, p: { id: r.id || r.baru || (r.baru = crypto.randomUUID()), judul, kategori: r.kategori, mulai: r.mulai, selesai, keterangan: r.keterangan || "", dinas: true } });
  }
  if (!isi.length && !kalDrafHapus.length) { E.textContent = "Belum ada tanggal yang diisi."; return; }
  if (kalDrafHapus.length && !confirm(`${kalDrafHapus.length} kegiatan akan dihapus dari kalender: ${kalDrafHapus.map(x => x.judul).join(", ")}. Lanjutkan?`)) return;
  const b = $("#kd_simpan"); b.disabled = true;
  let gagal = null;
  if (isi.length) {
    const { data, error } = await sb.from("silima_kalender").upsert(isi.map(x => x.p)).select();
    gagal = error || (data?.length ? null : { message: "akun ini belum punya izin mengubah kalender." });
  }
  if (!gagal && kalDrafHapus.length) {
    const { error } = await sb.from("silima_kalender").delete().in("id", kalDrafHapus.map(x => x.id)).select();
    gagal = error;
  }
  b.disabled = false;
  if (gagal) { E.textContent = "Belum tersimpan: " + gagal.message; return; }
  toast(`${isi.length} tanggal dari dinas tersimpan`);
  kalDraf = null; kalDrafHapus = []; kalDrafUbah = false; kalDinas = false;
  kalenderPage();
}

async function hapusKalender(id) {
  const r = KALENDER.find(k => k.id === id);
  if (!r || !confirm(`Hapus "${r.judul}" (${kalRentang(r.mulai, r.selesai)}) dari kalender?`)) return;
  const { data, error } = await sb.from("silima_kalender").delete().eq("id", id).select();
  if (error || !data?.length) { toast("Belum terhapus: " + (error?.message || "akun ini belum punya izin."), true); return; }
  toast("Kegiatan dihapus"); kalenderPage();
}

/* ---------- Dokumen resmi ---------- */
function formDokumen(ubah) {
  const d = $("#dlg"), r = KAL_DOK[kalTahun] || {}, adaTtd = canEdit() && !!(ASET.ttd_kepsek || ASET.stempel);
  const isi = { nomor: r.nomor || "", dasar: r.dasar || "", tempat: r.tempat || lsGet("silima_last_tempat") || "", tanggal: r.tanggal || hariIni() };
  const mati = ubah ? "" : "disabled";
  d.innerHTML = `<h2 style="margin:0 0 4px;font-size:18px;font-weight:800">Dokumen Kalender Akademik ${kalTahun}/${kalTahun + 1}</h2>
    <div class="grid">
      <div class="full"><label for="kc_dasar">Dasar penetapan</label><textarea id="kc_dasar" rows="3" ${mati} placeholder="mis. nomor, tanggal, dan judul keputusan Kepala Dinas Pendidikan">${esc(isi.dasar)}</textarea>
        <p class="pm">Satu dasar per baris. Boleh dikosongkan.</p></div>
      <div class="full"><label for="kc_nomor">Nomor dokumen</label><input id="kc_nomor" maxlength="80" ${mati} value="${esc(isi.nomor)}" placeholder="Boleh dikosongkan"></div>
      <div><label for="kc_tempat">Ditetapkan di *</label><input id="kc_tempat" maxlength="60" ${mati} value="${esc(isi.tempat)}"></div>
      <div><label for="kc_tgl">Tanggal *</label><input id="kc_tgl" type="date" ${mati} value="${esc(isi.tanggal)}"></div>
      ${adaTtd ? `<div class="full"><label style="display:flex;gap:8px;align-items:center;font-weight:500;color:var(--tx);cursor:pointer;margin-top:6px"><input type="checkbox" id="kc_dig">Sertakan tanda tangan dan stempel digital</label></div>` : ""}
    </div>
    <div class="kc-lamp"><label><input type="checkbox" id="kc_lamp">Sertakan lampiran jadwal kegiatan</label>
      <label><input type="checkbox" id="kc_lampttd" disabled>Lampiran juga ditandatangani</label></div>
    <p class="pm" style="margin-top:10px">Penandatangan: Kepala Sekolah, ${esc(SC.principalName || "(belum diatur di Pengaturan Sekolah)")}</p>
    <div class="err" id="kc_err"></div>
    <div class="row"><button class="btn sec" id="kc_batal">Batal</button><button class="btn sec" id="kc_dinding">Cetak 1 halaman untuk dinding</button><button class="btn" id="kc_resmi">Cetak dokumen resmi</button></div>`;
  d.showModal();
  $("#kc_lamp").onchange = e => { const c = $("#kc_lampttd"); c.disabled = !e.target.checked; if (c.disabled) c.checked = false; };
  $("#kc_batal").onclick = () => d.close();
  const lanjut = async (buat, opsi) => {
    const E = $("#kc_err"), p = { tahun: kalTahun, nomor: $("#kc_nomor").value.trim(), dasar: $("#kc_dasar").value.trim(), tempat: $("#kc_tempat").value.trim(), tanggal: $("#kc_tgl").value || null };
    const digital = !!$("#kc_dig")?.checked, lampiran = $("#kc_lamp").checked, ttdLampiran = $("#kc_lampttd").checked; E.textContent = "";
    if (ubah) {
      if (!p.tempat || !p.tanggal) { E.textContent = "Isi tempat dan tanggal penetapan."; return; }
      const { data, error } = await sb.from("silima_kalender_dokumen").upsert(p).select();
      if (error || !data?.length) { E.textContent = "Keterangan dokumen belum tersimpan: " + (error?.message || "akun ini belum punya izin."); return; }
      KAL_DOK[kalTahun] = p;
    }
    d.close(); showDoc(buat(kalTahun, { ...p, digital, lampiran, ttdLampiran }), opsi);
  };
  $("#kc_resmi").onclick = () => lanjut(kalenderResmi, { size: "215mm 330mm", margin: "13mm 18mm", hint: "Saat mencetak: Tata letak = Potret, Ukuran kertas = F4/Folio, Skala = Default." });
  $("#kc_dinding").onclick = () => lanjut(kalenderDoc, { size: LANDSCAPE, margin: "8mm 10mm", hint: HINT_LANDSCAPE });
}

// Dokumen wajib satu halaman: kalender dan tanda tangan. Jadwal kegiatan menjadi lampiran bila dipilih.
function kalenderResmi(th, dok) {
  const h = sekolah(), semua = [...kalBulan(th, 1), ...kalBulan(th, 2)], ta = `${th}/${th + 1}`;
  const dasar = (dok.dasar || "").split(/\n+/).map(x => x.trim()).filter(Boolean);
  return `<div class="kal-resmi">${kopHtml()}
    <div class="jd">KALENDER AKADEMIK</div>
    <div style="text-align:center;font-weight:bold">TAHUN PELAJARAN ${ta}</div>
    ${dok.nomor ? `<div style="text-align:center">Nomor: ${esc(dok.nomor)}</div>` : ""}
    <p>Kalender akademik ini menjadi pedoman pelaksanaan kegiatan pembelajaran di ${esc(h.nama)} pada Tahun Pelajaran ${ta}${dasar.length ? ", dengan dasar:" : "."}</p>
    ${dasar.length ? `<ol>${dasar.map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
    <div class="kal-cetak">${semua.map(x => kalTabelBulan(x, false)).join("")}</div>
    ${kalLegenda()}
    <div class="ttd">${kalTtd(dok, h)}</div>
    ${dok.lampiran ? kalLampiran(th, dok, h) : ""}
  </div>`;
}
function kalLampiran(th, dok, h) {
  // Kegiatan yang melewati pergantian semester ditulis di semester mulainya.
  const keg = kalDaftar([...kalBulan(th, 1), ...kalBulan(th, 2)]).filter(x => !x.nasional), batas = `${th + 1}-01-01`;
  const bagian = (judul, isi) => `<tr><th colspan="5" class="l">${judul}</th></tr>${isi.length ? isi.map((x, i) => `<tr><td>${i + 1}</td><td class="l">${kalRentang(x.mulai, x.selesai)}</td><td class="l">${esc(x.judul)}${x.keterangan ? `<br><i>${esc(x.keterangan)}</i>` : ""}</td><td class="l">${esc(x.kat)}</td><td class="l">${x.dinas ? "Dinas Pendidikan" : "Sekolah"}</td></tr>`).join("") : `<tr><td colspan="5">Belum ada kegiatan</td></tr>`}`;
  return `<div class="kal-lamp">
    <table class="lamp-id"><tr><td>Lampiran</td><td>:</td><td>Kalender Akademik ${esc(h.nama)}</td></tr>
      ${dok.nomor ? `<tr><td>Nomor</td><td>:</td><td>${esc(dok.nomor)}</td></tr>` : ""}
      ${dok.tanggal ? `<tr><td>Tanggal</td><td>:</td><td>${tglIndo(dok.tanggal)}</td></tr>` : ""}</table>
    <div class="jd">JADWAL KEGIATAN</div>
    <div style="text-align:center;font-weight:bold;margin-bottom:10px">TAHUN PELAJARAN ${th}/${th + 1}</div>
    <table class="pr"><thead><tr><th style="width:6%">No.</th><th style="width:27%">Tanggal</th><th>Kegiatan</th><th style="width:16%">Jenis</th><th style="width:16%">Ditetapkan oleh</th></tr></thead><tbody>
      ${bagian("Semester Ganjil", keg.filter(x => x.mulai < batas))}${bagian("Semester Genap", keg.filter(x => x.mulai >= batas))}</tbody></table>
    ${dok.ttdLampiran ? `<div class="ttd">${kalTtd(dok, h)}</div>` : ""}
  </div>`;
}
const kalTtd = (dok, h) => `${ttdMetaHtml(dok.tempat || "", dok.tanggal ? tglIndo(dok.tanggal) : "")}<div>Kepala Sekolah,</div>${ttdBox(dok.digital)}<b><u>${esc(h.kep)}</u></b><br>NIP. ${esc(h.nip || "-")}`;

function kalenderDoc(th, dok = {}) {
  const semua = [...kalBulan(th, 1), ...kalBulan(th, 2)], h = sekolah();
  const hit = [1, 2].map(s => kalBulan(th, s).reduce((a, x) => a + kalHitung(x).belajar, 0));
  return `<div class="kal-dinding">${kopHtml()}
    <div class="pr-judul"><b style="font-size:12pt">KALENDER AKADEMIK</b><br><b style="font-size:10pt">TAHUN PELAJARAN ${th}/${th + 1}</b></div>
    <div class="kal-cetak">${semua.map(x => kalTabelBulan(x, false)).join("")}</div>
    ${kalLegenda()}
    <div class="kal-ket">${kalDaftar(semua).map(x => `<div><i class="${x.cls}"></i>${kalRentang(x.mulai, x.selesai)}: ${esc(x.judul)}</div>`).join("")}</div>
    <div class="pr-foot">
      <div class="pr-cat" style="font-style:normal">Hari belajar efektif: semester ganjil ${hit[0]} hari, semester genap ${hit[1]} hari.</div>
      <div class="pr-ttd">${dok.tempat && dok.tanggal ? `${esc(dok.tempat)}, ${tglIndo(dok.tanggal)}<br>` : ""}Kepala Sekolah${ttdBox(dok.digital)}<b><u>${esc(h.kep)}</u></b><br>NIP. ${esc(h.nip || "-")}</div>
    </div></div>`;
}
