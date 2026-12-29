/* =====================================================================
   SILIMA - BUKU INDUK SISWA (dipindahkan dari LONTARA)
   Tabelnya tetap erapor_bi_* yang lama, jadi tidak ada data yang dipindahkan.
   Yang boleh membuka hanya akun operator; aturannya dijaga di database.
   Menu, warna, dan gayanya dipasang oleh berkas ini. Di index.html cukup satu
   baris pemanggil sesudah app.js. Fungsi SQL untuk Arsipkan Nilai: nilai_rapor_v2.sql
   ===================================================================== */
(function () {
"use strict";
const HAL = 'bukuinduk';
const BI = {
  dimuat: false, memuat: false, galat: null, izin: null, uid: null, mapel: [],
  siswa: [], semester: [], pengaturan: {},
  cari: '', status: 'aktif', rinci: 'ALL', akhir: 'ALL', kelas: 'ALL', tahun: 'ALL',
  buka: null, bagian: 'biodata', detail: null, draf: {},
  hal: '', np: { teks: '', th: null, mulai: '', abjad: true, cek: '' },
  lk: { hal: 'isi', kelas: '', set: 'periodik', kurang: false, draf: {} }
};
const BI_AWAL = JSON.stringify(BI);

/* ---------------- alat bersama ---------------- */
/* Tombol memakai gaya tombol SILIMA: utama = btn, biasa = btn sec. */
function h(tag, props, ...kids){
  const el = document.createElement(tag);
  if (tag === 'button' && !/\b(tab|polos)\b/.test((props && props.class) || '')){
    const k = ' ' + ((props && props.class) || '') + ' ';
    props = { ...props, class: 'btn' + (/ primary /.test(k) ? '' : ' sec') + k.replace(' primary ', ' ').trimEnd() };
  }
  for (const [k,v] of Object.entries(props || {})){
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k.startsWith('aria-') && typeof v === 'boolean') el.setAttribute(k, String(v));
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const kid of kids.flat()){
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
const diHalaman = () => activePage === HAL;
function toast(teks, salah, tahan){
  notifyToast(salah ? 'error' : (tahan ? 'warning' : 'success'), salah ? 'Perhatian' : (tahan ? 'Tunggu sebentar' : 'Buku induk'), teks);
  if (tahan) clearTimeout(toastTimer);
}
const tutupToast = () => hideToast();
const LS = {
  get(k, d){ try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e){ return false; } }
};
const bersihkan = (t) => String(t || '').replace(/\s+/g, ' ').trim();
const normNama = (t) => bersihkan(t).toLowerCase().replace(/[.,]/g, '');
const normKelas = (t) => bersihkan(t).toUpperCase().replace(/\s+/g, ' ');
function deteksiTingkat(namaKelas){
  const s = normKelas(namaKelas);
  if (/\b(IX|9)\b/.test(s) || /KELAS\s*9/.test(s)) return 9;
  if (/\b(VIII|8)\b/.test(s) || /KELAS\s*8/.test(s)) return 8;
  return 7;
}
async function aman(fn, pesan){
  try { return await fn(); }
  catch (e){ console.error(e); toast((pesan ? pesan + ' ' : '') + (e.message || e), true); }
}
function bukaFilePicker({ accept, multiple, onSelect }){
  const inp = h('input', { type: 'file', accept: accept || '*/*', multiple: !!multiple, style: 'display:none' });
  inp.onchange = () => { const files = inp.files ? [...inp.files] : []; inp.remove(); if (files.length) onSelect(files); };
  document.body.append(inp); inp.click(); setTimeout(() => { if (inp.isConnected && !inp.files.length) inp.remove(); }, 6e5);
}
const pilihFileTunggal = (onFile) => bukaFilePicker({ accept: '.xlsx,.xls', onSelect: (files) => onFile(files[0]) });
function muatZip(){
  if (window.JSZip) return Promise.resolve();
  return new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    s.onload = ok; s.onerror = () => { s.remove(); no(new Error('Pustaka ZIP gagal dimuat. Periksa koneksi internet.')); };
    document.head.append(s);
  });
}
const ikon = (nama) => h('i', { 'data-lucide': nama });
const refreshIcons = () => { if (window.lucide) window.lucide.createIcons(); };
const tabelSederhana = (kepala, baris) => h('div', { class: 'tw' }, h('table', {},
  h('thead', {}, h('tr', {}, ...kepala.map(k => h('th', {}, k)))),
  h('tbody', {}, ...baris.map(b => h('tr', {}, ...b.map(c => h('td', {}, c)))))));
/* Jendela isian. Hanya tertutup lewat tombol atau Esc, supaya isian tidak hilang karena salah klik di luarnya. */
function bukaModal(judul, bodyNodes, footNodes, wide){
  const asal = document.activeElement, overlay = h('div', { class: 'bi bi-lapis silima-wrap', role: 'dialog', 'aria-modal': 'true', 'aria-label': judul });
  const close = () => { document.removeEventListener('keydown', onKey); overlay.remove(); if (!document.querySelector('.bi-lapis')) document.body.style.overflow = ''; if (asal && asal.isConnected) asal.focus(); };
  const onKey = (e) => { if (e.key === 'Escape' && [...document.querySelectorAll('.bi-lapis')].pop() === overlay) close(); };
  document.addEventListener('keydown', onKey);
  const x = h('button', { type: 'button', class: 'sm ghost', 'aria-label': 'Tutup', onclick: close }, ikon('x'));
  overlay.append(h('div', { class: 'bi-kotak' + (wide ? ' lebar' : '') },
    h('div', { class: 'bi-kepala' }, h('h2', {}, judul), x),
    h('div', { class: 'bi-badan' }, ...(Array.isArray(bodyNodes) ? bodyNodes : [bodyNodes])),
    footNodes ? h('div', { class: 'bi-kaki' }, ...footNodes) : null));
  tutupToast(); document.body.append(overlay); document.body.style.overflow = 'hidden';
  refreshIcons(); x.focus();
  return { overlay, close };
}
function render(){
  if (!diHalaman()) return;
  const app = h('div', { class: 'bi' }); document.querySelector('#main').replaceChildren(app);
  renderBukuInduk(app); refreshIcons();
}
function renderKeepFocus(id){
  const el = document.getElementById(id), pos = el ? el.selectionStart : null;
  render();
  const next = document.getElementById(id);
  if (next){ next.focus(); if (pos != null) next.setSelectionRange(pos, pos); }
}

const BI_STATUS = {
  aktif: ['Aktif', 'ok'], perlu_konfirmasi: ['Perlu dikonfirmasi', 'warn'], lulus: ['Lulus', 'tag'],
  pindah: ['Pindah', 'wait'], keluar: ['Keluar', 'wait'], dibatalkan: ['Dibatalkan', 'err']
};
const biOrtu = (x, nm) => [
  ['nama_' + x, 'Nama ' + nm], ['nik_' + x, 'NIK ' + nm], ['tahun_lahir_' + x, 'Tahun lahir ' + nm],
  ['pendidikan_' + x, 'Pendidikan ' + nm], ['pekerjaan_' + x + '_id_str', 'Pekerjaan ' + nm], ['penghasilan_' + x, 'Penghasilan ' + nm]
];
/* Nilai dari Dapodik dipakai lebih dulu dan terkunci. Yang kosong menjadi isian sekolah. */
const BI_BAGIAN = [
  ['A. Keterangan Diri Siswa', [
    ['nama', 'Nama lengkap'], ['nama_panggilan', 'Nama panggilan'], ['nipd', 'NIS'], ['nisn', 'NISN'], ['nik', 'NIK'], ['no_kk', 'Nomor KK'],
    ['no_akta', 'Nomor akta lahir'], ['jenis_kelamin', 'Jenis kelamin', ['L', 'P']], ['tempat_lahir', 'Tempat lahir'], ['tanggal_lahir', 'Tanggal lahir', 'date'],
    ['agama_id_str', 'Agama'], ['kewarganegaraan', 'Kewarganegaraan'], ['anak_keberapa', 'Anak ke-'], ['jumlah_saudara', 'Jumlah saudara'], ['bahasa_rumah', 'Bahasa sehari-hari di rumah']]],
  ['B. Tempat Tinggal', [
    ['alamat_jalan', 'Alamat'], ['rt', 'RT'], ['rw', 'RW'], ['dusun', 'Dusun'], ['desa_kelurahan', 'Desa/Kelurahan'], ['kecamatan', 'Kecamatan'],
    ['kabupaten_kota', 'Kabupaten/Kota'], ['kode_pos', 'Kode pos'], ['nomor_telepon_seluler', 'Nomor HP'], ['nomor_telepon_rumah', 'Telepon rumah'], ['email', 'Email'],
    ['tinggal_dengan', 'Tinggal dengan'], ['jarak_sekolah', 'Jarak rumah ke sekolah'], ['waktu_tempuh', 'Waktu tempuh (menit)']]],
  ['C. Kesehatan', [
    ['golongan_darah', 'Golongan darah'], ['tinggi_badan', 'Tinggi badan (cm)'], ['berat_badan', 'Berat badan (kg)'], ['lingkar_kepala', 'Lingkar kepala (cm)'],
    ['kebutuhan_khusus', 'Kebutuhan khusus'], ['riwayat_penyakit', 'Penyakit yang pernah diderita']]],
  ['D. Ayah Kandung', biOrtu('ayah', 'ayah')],
  ['E. Ibu Kandung', biOrtu('ibu', 'ibu')],
  ['F. Wali', biOrtu('wali', 'wali')],
  ['G. Penerimaan di Sekolah Ini', [
    ['sekolah_asal', 'Sekolah asal'], ['jenis_pendaftaran_id_str', 'Jenis pendaftaran'], ['tanggal_masuk_sekolah', 'Tanggal diterima', 'date'],
    ['diterima_kelas', 'Diterima di kelas'], ['no_ijazah_sd', 'Nomor ijazah SD/MI'], ['tanggal_ijazah_sd', 'Tanggal ijazah SD/MI', 'date'], ['alasan_pindah_masuk', 'Alasan pindah (jika pindahan)']]],
  ['H. Beasiswa dan Prestasi', [['beasiswa', 'Beasiswa', 'area'], ['prestasi', 'Prestasi', 'area'], ['catatan', 'Catatan', 'area']]]
];
const BI_AKHIR = [
  ['tanggal_akhir', 'Tanggal lulus/keluar', 'date'], ['alasan_akhir', 'Alasan'], ['no_ijazah', 'Nomor ijazah'], ['sekolah_tujuan', 'Melanjutkan/pindah ke']
];
const BI_FIELD = [...BI_BAGIAN.flatMap(b => b[1]), ...BI_AKHIR];
const BI_LABEL = Object.fromEntries(BI_FIELD.map(([k, l]) => [k, l]));
const BI_WAJIB = ['nama', 'nipd', 'nisn', 'nik', 'jenis_kelamin', 'tempat_lahir', 'tanggal_lahir', 'agama_id_str', 'alamat_jalan', 'desa_kelurahan', 'kecamatan',
  'nama_ayah', 'pekerjaan_ayah_id_str', 'nama_ibu', 'pekerjaan_ibu_id_str', 'sekolah_asal', 'tanggal_masuk_sekolah'];

/* ---------------- util ---------------- */
const biTeks = (v) => v == null ? '' : (typeof v === 'object' ? JSON.stringify(v) : bersihkan(String(v)));
function biIsi(k, v){
  let t = biTeks(v);
  if (/^(null|-|\[\]|\{\})$/i.test(t)) return '';
  if (t === '0' && ['tinggi_badan', 'berat_badan', 'anak_keberapa', 'rt', 'rw'].includes(k)) return '';
  if (/^tanggal_/.test(k)) t = biTanggal(t);
  if (k === 'jenis_kelamin') t = /^l/i.test(t) ? 'L' : (/^p/i.test(t) ? 'P' : '');
  return t;
}
/* Mengembalikan yyyy-mm-dd; teks yang tidak dikenali dibiarkan apa adanya. */
function biTanggal(t){
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0');
  m = t.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/);
  if (m && +m[2] <= 12) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  const bln = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'];
  m = t.match(/^(\d{1,2})\s+([a-z]+)\s+(\d{4})$/i);
  const i = m ? bln.indexOf(m[2].slice(0, 3).toLowerCase()) : -1;
  return i >= 0 ? m[3] + '-' + String(i + 1).padStart(2, '0') + '-' + m[1].padStart(2, '0') : t;
}
function biTglIndo(t){
  const m = String(t || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? (+m[3]) + ' ' + ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][+m[2] - 1] + ' ' + m[1] : (t || '');
}
const biHariIni = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const biEsc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const biNilai = (s, k) => biIsi(k, s.data_pokok && s.data_pokok[k]) || biIsi(k, s.pelengkap && s.pelengkap[k]);
const biTerkunci = (s, k) => !!biIsi(k, s.data_pokok && s.data_pokok[k]);
function biKelengkapan(s){
  const kosong = BI_WAJIB.filter(k => !biNilai(s, k)).map(k => BI_LABEL[k]);
  if (!s.ada_foto) kosong.push('Foto');
  return { kosong, persen: Math.round(100 * (1 - kosong.length / (BI_WAJIB.length + 1))) };
}
function biPeriode(){
  const d = new Date(), th = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1;
  return { ta: th + '/' + (th + 1), smt: d.getMonth() >= 6 ? 1 : 2 };
}
const biTaValid = (t) => { const m = String(t).match(/^(\d{4})\/(\d{4})$/); return !!m && +m[2] === +m[1] + 1; };
const biKunci = (x) => x.siswa_id + '|' + x.tahun_ajaran + '|' + x.semester;
const biUrutSmt = (a, b) => a.tahun_ajaran.localeCompare(b.tahun_ajaran) || a.semester - b.semester;
const biBadge = (st) => h('span', { class: 'badge ' + BI_STATUS[st][1] }, BI_STATUS[st][0]);
function biInputPeriode(p){
  const ta = h('input', { type: 'text', value: p.ta, placeholder: '2026/2027' });
  const smt = h('select', {}, h('option', { value: '1', selected: +p.smt === 1 }, '1 (Ganjil)'), h('option', { value: '2', selected: +p.smt === 2 }, '2 (Genap)'));
  return { ta, smt, el: [h('div', {}, h('label', { class: 'f' }, 'Tahun ajaran'), ta), h('div', {}, h('label', { class: 'f' }, 'Semester'), smt)],
    baca(){ const t = ta.value.trim(); if (!biTaValid(t)) throw new Error('Tahun ajaran harus berformat 2026/2027.'); return { ta: t, smt: +smt.value }; } };
}
/* Kolom ringkas (untuk daftar & pencarian) selalu diturunkan dari data lengkap. */
function biTurunan(s){
  s.nama = biNilai(s, 'nama'); s.nis = biNilai(s, 'nipd'); s.nisn = biNilai(s, 'nisn'); s.jk = biNilai(s, 'jenis_kelamin');
  const th = +biNilai(s, 'tanggal_masuk_sekolah').slice(0, 4); s.tahun_masuk = th > 1900 ? th : null;
  return s;
}
function biSiswaBaru(isi){
  return Object.assign({ id: crypto.randomUUID(), peserta_didik_id: null, kelas: '', tingkat: null, status: 'aktif', data_pokok: {}, pelengkap: {}, sinkron_pada: null }, isi);
}
function biBeda(lama, baru){
  const out = [];
  for (const [k, label] of BI_FIELD){
    const a = lama ? biNilai(lama, k) : '', b = biNilai(baru, k);
    if (a !== b) out.push({ f: label, l: a, b });
  }
  if (lama && lama.kelas !== baru.kelas) out.push({ f: 'Kelas', l: lama.kelas, b: baru.kelas });
  if (lama && lama.status !== baru.status) out.push({ f: 'Status', l: BI_STATUS[lama.status][0], b: BI_STATUS[baru.status][0] });
  return out;
}
/* Baris siap kirim; `dasar` mencegah perubahan perangkat lain tertimpa. */
function biKirim(s){
  const o = {};
  ['id', 'peserta_didik_id', 'nama', 'nis', 'nisn', 'jk', 'kelas', 'tingkat', 'tahun_masuk', 'status', 'data_pokok', 'pelengkap', 'sinkron_pada'].forEach(k => { o[k] = s[k] == null ? null : s[k]; });
  if ('foto' in s) o.foto = s.foto;
  if (s.diubah_pada) o.dasar = s.diubah_pada;
  return o;
}

/* ---------------- penyimpanan ---------------- */
const BI_KOLOM = 'id,peserta_didik_id,nama,nis,nisn,jk,kelas,tingkat,tahun_masuk,status,data_pokok,pelengkap,ada_foto,sinkron_pada,dibuat_pada,diubah_pada';
async function biSemua(buat){
  const out = [];
  for (let i = 0; ; i += 500){
    const { data, error } = await buat().range(i, i + 499);
    if (error) throw error;
    out.push(...data);
    if (data.length < 500) return out;
  }
}
const biSupa = {
  async muat(){
    const [siswa, semester, set] = await Promise.all([
      biSemua(() => sb.from('erapor_bi_siswa').select(BI_KOLOM).order('id')),
      biSemua(() => sb.from('erapor_bi_semester').select('siswa_id,tahun_ajaran,semester,tingkat,kelas,diubah_pada').order('siswa_id').order('tahun_ajaran').order('semester')),
      sb.from('erapor_bi_pengaturan').select('isi').eq('id', 1).maybeSingle()
    ]);
    if (set.error) throw set.error;
    return { siswa, semester, pengaturan: (set.data && set.data.isi) || {} };
  },
  async foto(ids){
    const out = {};
    for (let i = 0; i < ids.length; i += 40){
      const { data, error } = await sb.from('erapor_bi_siswa').select('id,foto').in('id', ids.slice(i, i + 40));
      if (error) throw error;
      data.forEach(x => { out[x.id] = x.foto; });
    }
    return out;
  },
  async semester(ids){
    const out = [];
    for (let i = 0; i < ids.length; i += 40)
      out.push(...await biSemua(() => sb.from('erapor_bi_semester').select('*').in('siswa_id', ids.slice(i, i + 40)).order('siswa_id').order('tahun_ajaran').order('semester')));
    return out;
  },
  async riwayat(id){
    const { data, error } = await sb.from('erapor_bi_riwayat').select('*').eq('siswa_id', id).order('id', { ascending: false }).limit(200);
    if (error) throw error;
    return data;
  },
  async semuaRiwayat(){ return biSemua(() => sb.from('erapor_bi_riwayat').select('*').order('id')); },
  async simpan(p){ const { error } = await sb.rpc('erapor_bi_simpan', { p }); if (error) throw error; }
};
/* Bila sesi login berakhir, Supabase menjawab "permission denied". Terjemahkan dan tawarkan login ulang di tempat. */
for (const [k, f] of Object.entries(biSupa)) biSupa[k] = async (...a) => {
  try { return await f(...a); }
  catch (e){
    if (!/^(42501|PGRST301|PGRST302|PGRST303)$/.test(e.code || '') && !/permission denied|jwt/i.test(e.message || '')) throw e;
    const { data } = await sb.auth.getSession().catch(() => ({ data: {} }));
    if (data && data.session && !/^PGRST30/.test(e.code || '')) throw new Error('Akun ini tidak mendapat izin dari Supabase (' + e.message + '). Buku induk hanya untuk akun operator.');
    biLoginUlang();
    throw new Error('Sesi login sudah berakhir. Login kembali, lalu ulangi langkah tadi.');
  }
};
function biLoginUlang(){
  if (document.getElementById('bi-login-ulang')) return;
  const u = h('input', { type: 'text', autocomplete: 'username', 'aria-label': 'Nama pengguna' }), p = h('input', { type: 'password', autocomplete: 'current-password', 'aria-label': 'Kata sandi' }), err = h('p', { class: 'msg err', hidden: true });
  const masuk = h('button', { type: 'submit', class: 'primary' }, 'Login');
  const f = h('form', { id: 'bi-login-ulang', onsubmit: async (e) => {
    e.preventDefault(); masuk.disabled = true; err.hidden = true;
    try {
      const nama = u.value.trim();
      const { data, error } = await sb.auth.signInWithPassword({ email: USERNAME_EMAIL_MAP[nama.toLowerCase()] || nama, password: p.value });
      if (error) throw new Error('Nama pengguna atau kata sandi salah.');
      if (!data.user || data.user.id !== BI.uid){ location.reload(); return; }
      m.close();
      if (!BI.dimuat || BI.galat){ BI.galat = null; BI.dimuat = false; render(); }
      toast('Login berhasil. Ulangi langkah terakhir Anda.');
    } catch (x){ err.textContent = x.message || x; err.hidden = false; masuk.disabled = false; }
  } }, h('p', { class: 'msg info' }, 'Sesi login sudah berakhir. Login dengan akun yang sama; isian yang belum disimpan tetap ada.'), h('label', { class: 'f' }, 'Nama pengguna'), u, h('label', { class: 'f', style: 'margin-top:10px' }, 'Kata sandi'), p, err, h('div', { style: 'margin-top:14px;text-align:right' }, masuk));
  const m = bukaModal('Login Kembali', [f]);
  u.focus();
}
const biStore = () => biSupa;

async function biMuat(){
  BI.memuat = true; BI.galat = null;
  try {
    const data = await biStore().muat();
    if (!BI.mapel.length){ const { data: mp } = await sb.from('erapor_mapel').select('nama,singkat').order('nama'); BI.mapel = mp || []; }
    Object.assign(BI, data);
    BI.siswa.forEach(s => { s.nis = biNilai(s, 'nipd') || s.nis; });
    BI.siswa.sort((a, b) => a.nama.localeCompare(b.nama));
    BI.dimuat = true;
    if (BI.buka) await biMuatDetail(BI.buka);
  } catch (e){ console.error(e); BI.galat = e; }
  BI.memuat = false;
}
async function biMuatDetail(id){
  const [foto, semester, riwayat] = await Promise.all([biStore().foto([id]), biStore().semester([id]), biStore().riwayat(id)]);
  BI.detail = { id, foto: foto[id], semester: semester.sort(biUrutSmt), riwayat };
}
async function biSimpan(p, pesan){
  await biStore().simpan(p);
  await biMuat();
  if (BI.galat) throw BI.galat;
  render();
  toast(pesan);
}
/* Bungkus tombol: cegah klik ganda dan tampilkan kesalahan. */
function biTombol(kelas, ic, teks, fn){
  const b = h('button', { type: 'button', class: kelas }, ic ? ikon(ic) : null, teks);
  b.onclick = async () => { if (b.disabled) return; b.disabled = true; try { await aman(fn); } finally { b.disabled = false; } };
  return b;
}

/* ---------------- halaman ---------------- */
async function biCekIzin(){
  const { data, error } = await sb.rpc('erapor_bi_operator');
  if (error) throw error;
  const { data: s } = await sb.auth.getSession();
  BI.uid = s && s.session ? s.session.user.id : null; BI.izin = data === true;
}
const biKartu = (judul, ...isi) => h('div', { class: 'panel pad' }, h('h3', {}, judul), ...isi);
function renderBukuInduk(app){
  const kepala = () => h('div', { class: 'head' }, h('h2', {}, 'Buku Induk Siswa'));
  if (BI.galat){
    const m = String(BI.galat.message || BI.galat), belum = /PGRST205|PGRST202|42P01/.test(BI.galat.code || '') || /schema cache|does not exist/i.test(m);
    app.append(kepala(), biKartu(belum ? 'Tabel buku induk belum ada' : 'Buku induk gagal dimuat',
      belum ? h('p', {}, 'Jalankan buku_induk_supabase.sql dari folder LONTARA di Supabase, menu SQL Editor. Cukup sekali.') : h('p', { class: 'msg err' }, m),
      h('button', { class: 'primary', onclick: () => { BI.galat = null; BI.dimuat = false; render(); } }, ikon('refresh-cw'), 'Coba lagi')));
    return;
  }
  if (BI.izin === false){
    app.append(kepala(), biKartu('Akun ini belum bisa membuka buku induk',
      h('p', {}, 'Buku induk berisi NIK dan data keluarga siswa, jadi hanya bisa dibuka akun operator. Keluar dulu, lalu masuk dengan akun yang biasa Anda pakai untuk membuka Buku Induk di LONTARA.')));
    return;
  }
  if (!BI.dimuat){
    app.append(kepala(), h('div', { class: 'empty' }, 'Memuat buku induk…'));
    if (!BI.memuat){
      BI.memuat = true;
      (BI.izin ? Promise.resolve() : biCekIzin()).then(() => BI.izin ? biMuat() : null).catch(e => { BI.galat = e; }).then(() => { BI.memuat = false; render(); });
    }
    return;
  }
  const s = BI.buka && BI.siswa.find(x => x.id === BI.buka);
  if (s && BI.detail && BI.detail.id === s.id) return biHalamanDetail(app, s);
  if (BI.hal === 'nipd') return biHalamanNipd(app);
  if (BI.hal === 'lengkapi') return biHalamanLengkapi(app);
  biHalamanDaftar(app);
}

/* Kelompok daftar. BI.status menyimpan kelompok yang dibuka, BI.rinci saringan status di dalamnya. */
const BI_KELOMPOK = {
  aktif: ['Aktif', ['aktif']], lulus: ['Alumni', ['lulus']], berhenti: ['Pindah / Keluar', ['pindah', 'keluar']],
  perlu_konfirmasi: ['Perlu dikonfirmasi', ['perlu_konfirmasi']], ALL: ['Semua', ['aktif', 'perlu_konfirmasi', 'lulus', 'pindah', 'keluar']]
};
const biTahunAkhir = (s) => (/(?:19|20)\d\d/.exec(biNilai(s, 'tanggal_akhir')) || [''])[0];
function biBukaKelompok(k){ BI.status = k; BI.rinci = BI.akhir = BI.kelas = BI.tahun = 'ALL'; render(); }
const biBatang = (p) => h('span', { class: 'batang ' + (p >= 90 ? 'penuh' : (p >= 60 ? 'cukup' : 'kurang')) }, h('i', { style: 'width:' + p + '%' }));

function biHalamanDaftar(app){
  const jml = (st) => BI.siswa.filter(s => s.status === st).length;
  if (BI.status === 'perlu_konfirmasi' && !jml('perlu_konfirmasi')){ BI.status = 'aktif'; BI.kelas = BI.tahun = 'ALL'; }
  const grup = BI_KELOMPOK[BI.status], isiGrup = BI.siswa.filter(s => grup[1].includes(s.status));
  const adaAkhir = BI.status === 'lulus' || BI.status === 'berhenti', lblAkhir = BI.status === 'lulus' ? 'Lulus' : 'Keluar';
  const kelas = [...new Set(isiGrup.map(s => s.kelas).filter(Boolean))].sort();
  const tahun = [...new Set(isiGrup.map(s => s.tahun_masuk).filter(Boolean))].sort((a, b) => b - a);
  const akhir = new Map(); if (adaAkhir) isiGrup.forEach(s => { const t = biTahunAkhir(s); akhir.set(t, (akhir.get(t) || 0) + 1); });
  /* Pilihan yang sudah tidak ada lagi (misalnya setelah status diubah) dikembalikan ke semua. */
  if (BI.kelas !== 'ALL' && !kelas.includes(BI.kelas)) BI.kelas = 'ALL';
  if (BI.tahun !== 'ALL' && !tahun.some(t => String(t) === BI.tahun)) BI.tahun = 'ALL';
  if (!adaAkhir || (BI.akhir !== 'ALL' && !akhir.has(BI.akhir === '-' ? '' : BI.akhir))) BI.akhir = 'ALL';
  const q = bersihkan(BI.cari).toLowerCase(), cocok = (s) => !q || (s.nama + ' ' + s.nis + ' ' + s.nisn).toLowerCase().includes(q);
  const dasar = BI.rinci === 'ALL' ? isiGrup : BI.siswa.filter(s => s.status === BI.rinci);
  const tampil = dasar.filter(s => (BI.kelas === 'ALL' || s.kelas === BI.kelas) && (BI.tahun === 'ALL' || String(s.tahun_masuk) === BI.tahun) &&
    (BI.akhir === 'ALL' || biTahunAkhir(s) === (BI.akhir === '-' ? '' : BI.akhir)) && cocok(s));
  const diLuar = q && !tampil.length && BI.status !== 'ALL' ? BI.siswa.filter(s => s.status !== 'dibatalkan' && cocok(s)).length : 0;
  const aktif = BI.siswa.filter(s => s.status === 'aktif');
  const rata = aktif.length ? Math.round(aktif.reduce((t, s) => t + biKelengkapan(s).persen, 0) / aktif.length) : 0;
  const pilih = (kunci, label, opsi) => h('select', { 'aria-label': label, onchange: (e) => { BI[kunci] = e.target.value; render(); } },
    opsi.map(([v, l]) => h('option', { value: v, selected: BI[kunci] === String(v) }, l)));
  const tarik = BI.siswa.reduce((t, s) => (s.sinkron_pada && s.sinkron_pada > t ? s.sinkron_pada : t), '');
  const kop = biKopKurang(BI.pengaturan);

  app.append(...[
    h('div', { class: 'head' }, h('h2', {}, 'Buku Induk Siswa'),
      biTombol('', 'table-properties', 'Lengkapi Data', () => { BI.hal = 'lengkapi'; BI.lk.hal = 'isi'; render(); window.scrollTo(0, 0); }),
      biTombol('', 'hash', 'NIPD', () => { BI.hal = 'nipd'; render(); window.scrollTo(0, 0); }),
      biTombol('', 'award', 'Luluskan Kelas 9', biModalLulus),
      biTombol('primary', 'archive', 'Arsipkan Nilai', biModalArsip)),
    h('p', { class: 'hint atas' }, 'Data siswa ditarik dari Dapodik lewat LONTARA di komputer sekolah.' + (tarik ? ' Perubahan terakhir dari Dapodik: ' + biTglIndo(biTglLokal(tarik)) + '.' : '')),
    h('dl', { class: 'panel angka-bi' }, [['Tercatat', BI.siswa.length - jml('dibatalkan')], ['Aktif', jml('aktif')], ['Lulus', jml('lulus')], ['Pindah atau keluar', jml('pindah') + jml('keluar')], ['Kelengkapan', rata + '%']]
      .map(([l, n]) => h('div', {}, h('dt', {}, l), h('dd', {}, String(n))))),
    jml('perlu_konfirmasi') ? h('p', { class: 'msg info' }, jml('perlu_konfirmasi') + ' siswa tidak lagi ditemukan di Dapodik. Buka datanya, lalu tentukan: lulus, pindah, keluar, atau tetap aktif. ',
      h('button', { class: 'sm', onclick: () => biBukaKelompok('perlu_konfirmasi') }, 'Tampilkan')) : null,
    BI.siswa.length && kop.length ? h('p', { class: 'msg info' }, 'Kop lembar cetak belum lengkap: ' + kop.join(', ') + '. ', biTombol('sm', null, 'Lengkapi', biModalPengaturan)) : null,
    h('div', { class: 'tabs', role: 'group', 'aria-label': 'Kelompok siswa' },
      Object.entries(BI_KELOMPOK).map(([k, [l, st]]) => { const n = BI.siswa.filter(s => st.includes(s.status)).length, on = BI.status === k;
        return k === 'perlu_konfirmasi' && !n ? null : h('button', { type: 'button', class: 'tab' + (on ? ' on' : ''), 'aria-pressed': on, 'data-kelompok': k, onclick: () => biBukaKelompok(k) }, l + ' (' + n + ')'); })),
    h('div', { class: 'panel' },
      h('div', { class: 'tools' },
        h('input', { id: 'cari-bi', type: 'search', 'aria-label': 'Cari siswa', placeholder: 'Cari nama, NIS, atau NISN', value: BI.cari, oninput: (e) => { BI.cari = e.target.value; renderKeepFocus('cari-bi'); } }),
        BI.status === 'berhenti' ? pilih('rinci', 'Status', [['ALL', 'Pindah dan keluar'], ['pindah', 'Pindah'], ['keluar', 'Keluar']]) : null,
        BI.status === 'ALL' ? pilih('rinci', 'Status', [['ALL', 'Semua status'], ...Object.entries(BI_STATUS).map(([k, v]) => [k, v[0]])]) : null,
        adaAkhir ? pilih('akhir', 'Tahun ' + lblAkhir.toLowerCase(), [['ALL', 'Semua tahun ' + lblAkhir.toLowerCase()], ...[...akhir].filter(([t]) => t).sort((a, b) => b[0] - a[0]).map(([t, n]) => [t, lblAkhir + ' ' + t + ' (' + n + ')']),
          ...(akhir.has('') ? [['-', 'Tahun belum diisi (' + akhir.get('') + ')']] : [])]) : null,
        pilih('kelas', 'Kelas', [['ALL', 'Semua kelas'], ...kelas.map(k => [k, k])]),
        pilih('tahun', 'Tahun masuk', [['ALL', 'Semua tahun masuk'], ...tahun.map(t => [t, 'Masuk ' + t])]),
        h('span', { class: 'kanan' }, biTombol('sm', 'printer', 'Cetak yang tampil', () => biCetak(tampil)), biTombol('sm', 'file-spreadsheet', 'Ekspor Excel', () => biEkspor(tampil)))),
      tampil.length ? h('div', { class: 'tw' }, h('table', { class: 'daftar-bi' },
        h('thead', {}, h('tr', {}, ['Nama siswa', 'NIS', 'NISN', 'L/P', adaAkhir ? 'Kelas terakhir' : 'Kelas', 'Masuk', ...(adaAkhir ? ['Tanggal ' + lblAkhir.toLowerCase()] : []), ...(BI.status === 'aktif' ? [] : ['Status']), 'Kelengkapan'].map(t => h('th', {}, t)))),
        h('tbody', {}, tampil.map(s => { const l = biKelengkapan(s); return h('tr', {},
          h('td', { class: 'nm' }, h('button', { class: 'polos', onclick: () => biBuka(s.id) }, s.nama)),
          h('td', { 'data-l': 'NIS' }, s.nis || '-'), h('td', { 'data-l': 'NISN' }, s.nisn || '-'), h('td', { class: 'pc-saja' }, s.jk || '-'), h('td', { 'data-l': 'Kelas' }, s.kelas || '-'), h('td', { class: 'pc-saja' }, s.tahun_masuk || '-'),
          adaAkhir ? h('td', { 'data-l': lblAkhir }, biNilai(s, 'tanggal_akhir') ? biTglIndo(biNilai(s, 'tanggal_akhir')) : '-') : null,
          BI.status === 'aktif' ? null : h('td', {}, biBadge(s.status)),
          h('td', { class: 'lkp', title: l.kosong.length ? 'Belum terisi: ' + l.kosong.join(', ') : 'Lengkap' }, biBatang(l.persen), h('span', {}, l.persen + '%'))); }))))
        : h('div', { class: 'empty' }, diLuar ? ['Tidak ada di ' + grup[0] + ' dengan saringan ini, tetapi ada ' + diLuar + ' siswa yang cocok di Semua. ', h('button', { class: 'sm', onclick: () => biBukaKelompok('ALL') }, 'Lihat di Semua')] :
          BI.siswa.length ? (isiGrup.length ? 'Tidak ada siswa yang cocok dengan saringan ini.' : 'Belum ada siswa di kelompok ' + grup[0] + '.') : 'Buku induk masih kosong. Tarik data dari Dapodik lewat LONTARA di komputer sekolah.'),
      h('div', { class: 'foot' }, 'Menampilkan ' + tampil.length + ' dari ' + isiGrup.length + ' siswa. Klik nama untuk melengkapi data dan mencetak lembarnya.')),
    h('div', { class: 'panel pad' },
      h('h3', {}, 'Impor, cadangan, dan kop'),
      h('p', { class: 'hint' }, 'Susunan kolom Excel boleh apa saja; arti tiap kolom dipilih saat impor.'),
      h('div', { class: 'baris' },
        biTombol('sm', 'user-plus', 'Tambah Siswa', biModalTambah),
        biTombol('sm', 'upload', 'Impor Biodata (Excel)', () => pilihFileTunggal(f => aman(() => biImporSiswa(f), 'Impor gagal:'))),
        biTombol('sm', 'upload', 'Impor Nilai atau Leger (Excel)', () => pilihFileTunggal(f => aman(() => biImporNilai(f), 'Impor gagal:'))),
        biTombol('sm', 'images', 'Unggah Foto Massal', biFotoMassal),
        biTombol('sm', 'spell-check', 'Rapikan Nama Mapel', biModalMapel),
        biTombol('sm', 'settings', 'Kop dan Kepala Sekolah', biModalPengaturan),
        biTombol('sm', 'save', 'Cadangkan', biCadangkan),
        biTombol('sm', 'rotate-ccw', 'Pulihkan Cadangan', biPulihkan)))
  ].filter(Boolean));
}
const biTglLokal = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
async function biBuka(id){
  await aman(async () => { await biMuatDetail(id); BI.buka = id; BI.bagian = 'biodata'; render(); window.scrollTo(0, 0); });
}

function biInput(k, tipe, val, ubah){
  if (k === 'jarak_sekolah') return jrIsian(val, (v) => ubah(jrRapi(biIsi(k, v))), '').el;
  const o = { oninput: (e) => ubah(e.target.value) };
  if (Array.isArray(tipe)) return h('select', { onchange: (e) => ubah(e.target.value) }, h('option', { value: '' }, '(kosong)'), tipe.map(t => h('option', { value: t, selected: t === val }, t)));
  if (tipe === 'area') return h('textarea', { ...o, style: 'min-height:70px' }, val);
  const dateOk = tipe === 'date' && (!val || /^\d{4}-\d\d-\d\d$/.test(val));
  return h('input', { ...o, type: dateOk ? 'date' : 'text', value: val, style: 'width:100%;padding:9px 12px;border:1px solid var(--line-strong);border-radius:var(--radius-md);background:var(--field);color:var(--ink);font:inherit' });
}

function biHalamanDetail(app, s){
  const D = BI.detail, l = biKelengkapan(s), draf = BI.draf[s.id] || (BI.draf[s.id] = {});
  const simpanBiodata = async () => {
    if (!Object.keys(draf).length){ toast('Tidak ada perubahan.'); return; }
    const baru = { ...s, pelengkap: { ...s.pelengkap } };
    for (const [k, v] of Object.entries(draf)){ const t = biIsi(k, v); if (t) baru.pelengkap[k] = t; else delete baru.pelengkap[k]; }
    biTurunan(baru);
    if (!baru.nama) throw new Error('Nama siswa wajib diisi.');
    const kembar = baru.nisn && BI.siswa.find(x => x.id !== s.id && x.nisn === baru.nisn && x.status !== 'dibatalkan');
    if (kembar) throw new Error('NISN ' + baru.nisn + ' sudah dipakai ' + kembar.nama + '.');
    npTolakKembar(baru, s);
    const beda = biBeda(s, baru);
    if (beda.length) await biStoreSiswa(baru, 'Biodata diubah', beda, 'Biodata ' + baru.nama + ' disimpan.', () => { delete BI.draf[s.id]; });
    else { delete BI.draf[s.id]; render(); toast('Tidak ada perubahan.'); }
  };
  const info = h('span', {}), bilah = h('div', { class: 'bilah' }, info, biTombol('primary', 'check', 'Simpan Biodata', simpanBiodata));
  const segarInfo = () => { const n = Object.keys(draf).length; info.textContent = n ? n + ' isian belum disimpan' : 'Belum ada yang diubah'; bilah.classList.toggle('ada', n > 0); };
  segarInfo();
  const data = (l2, v) => h('span', {}, l2 + ' ', h('b', {}, v || '-'));

  app.append(h('div', { class: 'head' }, h('button', { class: 'sm', onclick: () => { BI.buka = null; render(); } }, ikon('arrow-left'), 'Kembali'), h('span', { class: 'isi' }),
      biTombol('', 'user-cog', 'Ubah Status', () => biModalStatus(s)), biTombol('primary', 'printer', 'Cetak Lembar', () => biCetak([s]))),
    h('div', { class: 'panel pad siapa' },
      h('div', { class: 'pasfoto' }, D.foto && /^data:image\//.test(D.foto) ? h('img', { src: D.foto, alt: 'Foto ' + s.nama }) : h('div', {}, 'Foto 3 x 4'),
        biTombol('sm', null, D.foto ? 'Ganti foto' : 'Unggah', () => biUnggahFoto(s))),
      h('div', {}, h('h2', {}, s.nama), h('p', { class: 'data' }, biBadge(s.status), data('Kelas', s.kelas.replace(/^KELAS\s+/, '')), data('NIS', s.nis), data('NISN', s.nisn)),
        h('p', { class: 'lkp' }, biBatang(l.persen), h('span', {}, 'Lengkap ' + l.persen + '%')),
        l.kosong.length ? h('p', { class: 'hint' }, 'Belum terisi: ' + l.kosong.join(', ') + '.') : null)),
    h('div', { class: 'tabs', role: 'group', 'aria-label': 'Bagian buku induk' }, [['biodata', 'Biodata'], ['nilai', 'Kelas dan nilai (' + D.semester.length + ')'], ['riwayat', 'Riwayat perubahan']].map(([k, t]) =>
      h('button', { type: 'button', class: 'tab' + (BI.bagian === k ? ' on' : ''), 'aria-pressed': BI.bagian === k, onclick: () => { BI.bagian = k; render(); } }, t))));

  if (BI.bagian === 'biodata'){
    app.append(h('div', { class: 'panel pad' }, h('p', { class: 'hint' }, 'Isian bertanda Dapodik tidak bisa diubah di sini. Betulkan di Dapodik, lalu tarik ulang.'),
      [...BI_BAGIAN, ...(['lulus', 'pindah', 'keluar'].includes(s.status) ? [['I. Akhir Pendidikan di Sekolah Ini', BI_AKHIR]] : [])].map(([judul, f]) => h('section', {}, h('h3', {}, judul),
        h('div', { class: 'isian' }, f.map(([k, label, tipe]) => {
          const kunci = biTerkunci(s, k), val = k in draf ? draf[k] : biNilai(s, k);
          const inp = kunci ? h('input', { type: 'text', class: 'kunci', value: /^tanggal_/.test(k) ? biTglIndo(val) : val, readonly: true })
            : biInput(k, tipe, val, (v) => { if (biIsi(k, v) === biNilai(s, k)) delete draf[k]; else draf[k] = v; segarInfo(); });
          inp.id = 'bi-' + k;
          return h('div', { class: tipe === 'area' ? 'penuh' : '' }, h('label', { for: 'bi-' + k }, label, kunci ? h('small', {}, 'Dapodik') : null), inp);
        }))))), bilah);
  } else if (BI.bagian === 'nilai'){
    app.append(h('div', { class: 'panel pad' },
      h('div', { class: 'baris antara' }, h('h3', {}, 'Riwayat kelas dan nilai'), biTombol('sm', 'plus', 'Tambah Semester', () => biModalSemester(s, null))),
      D.semester.length ? null : h('p', { class: 'empty' }, 'Belum ada riwayat kelas.'),
      D.semester.map(x => h('section', {},
        h('div', { class: 'baris antara' },
          h('div', {}, h('b', {}, x.tahun_ajaran + ', semester ' + x.semester + ', ' + (x.kelas || 'kelas belum diisi')),
            h('span', { class: 'kecil' }, ['Wali kelas: ' + (x.wali || '-'), Object.keys(x.kehadiran).length ? 'Sakit ' + (x.kehadiran.sakit || 0) + ', izin ' + (x.kehadiran.izin || 0) + ', alpa ' + (x.kehadiran.alpa || 0) : 'Kehadiran belum diisi', x.keputusan].filter(Boolean).join('. ') + '.')),
          biTombol('sm', 'pencil', 'Ubah', () => biModalSemester(s, x))),
        x.nilai.length ? tabelSederhana(['Mata pelajaran', 'Nilai', 'Capaian'], x.nilai.map(n => [n.mapel, n.nilai, h('span', { class: 'panjang' }, n.deskripsi || '-')])) : h('p', { class: 'hint' }, 'Nilai belum diarsipkan.')))));
  } else {
    app.append(h('div', { class: 'panel pad' }, h('h3', {}, 'Riwayat perubahan'),
      D.riwayat.length ? h('ul', { class: 'jejak' }, D.riwayat.map(r => h('li', {}, h('span', { class: 'kecil' }, new Date(r.waktu).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) + (r.oleh_nama ? ', ' + r.oleh_nama : '')), h('b', {}, r.aksi),
        (r.perubahan || []).map(p => h('div', {}, p.f + ': ', h('span', { class: 'lama' }, p.l || '(kosong)'), ' menjadi ', p.b || '(kosong)'))))) : h('p', { class: 'empty' }, 'Belum ada perubahan.')));
  }
}
async function biStoreSiswa(baru, aksi, beda, pesan, sesudah){
  await biStore().simpan({ siswa: [biKirim(baru)], riwayat: [{ siswa_id: baru.id, aksi, perubahan: beda }] });
  if (sesudah) sesudah();
  await biMuat();
  render();
  toast(pesan);
}

/* ---------------- NIPD: cek nomor dan buat nomor baru ----------------
   Susunan NIPD: 2 angka tahun masuk + nomor urut yang terus berlanjut antar angkatan (contoh 26823).
   Nomor yang sudah dibagikan tetapi belum masuk lewat Dapodik dicatat di pengaturan.nipd_pesan supaya tidak terbagi dua kali. */
const npPecah = (t) => { const m = /^(\d\d)(\d{3,4})$/.exec(t || ''); return m ? { th: +m[1], urut: +m[2] } : null; };
const npPesan = () => Array.isArray(BI.pengaturan.nipd_pesan) ? BI.pengaturan.nipd_pesan : [];
const npOrangSama = (s, p) => (s.nisn && p.nisn) ? s.nisn === p.nisn : normNama(s.nama) === normNama(p.nama);
const npKet = (s) => s.nama + ' (' + (s.status === 'aktif' ? s.kelas || 'aktif' : BI_STATUS[s.status][0].toLowerCase()) + ')';
/* Pemilik sebuah nomor: siswa di buku induk (termasuk alumni dan yang pindah) serta nomor pesanan. */
function npPemilik(no, kecuali){
  return [...BI.siswa.filter(s => s.nis === no && s.id !== kecuali && s.status !== 'dibatalkan').map(npKet),
    ...npPesan().filter(p => p.nipd === no && !BI.siswa.some(s => s.nis === no && npOrangSama(s, p))).map(p => p.nama + ' (nomor pesanan)')];
}
function npTolakKembar(baru, lama){
  if (!baru.nis || (lama && lama.nis === baru.nis)) return;
  const p = [...BI.siswa.filter(s => s.nis === baru.nis && s.id !== baru.id && s.status !== 'dibatalkan').map(npKet),
    ...npPesan().filter(x => x.nipd === baru.nis && !npOrangSama(baru, x)).map(x => x.nama + ' (nomor pesanan)')];
  if (p.length) throw new Error('NIS/NIPD ' + baru.nis + ' sudah dipakai ' + p.join(', ') + '.');
}
function npRingkas(){
  const yy = new Date().getFullYear() % 100, semua = [...BI.siswa.map(s => ({ no: s.nis, nama: s.nama })), ...npPesan().map(p => ({ no: p.nipd, nama: p.nama }))];
  /* Hanya awalan beberapa tahun terakhir yang dihitung, supaya nomor alumni dengan susunan lama tidak mengacaukan urutan. */
  const baru = semua.map(x => ({ ...x, ...npPecah(x.no) })).filter(x => x.urut != null && x.th >= yy - 5 && x.th <= yy + 1).sort((a, b) => b.urut - a.urut);
  const beda = [...new Set(baru.map(x => x.urut))];
  return { puncak: baru[0] || null, loncat: beda.length > 1 && beda[0] - beda[1] > 100 ? beda[1] : null, nomor: new Set(semua.map(x => x.no).filter(Boolean)), urut: new Set(beda) };
}
/* Satu baris satu siswa. Boleh ditempel dari Excel: kolom NISN, nomor, dan L/P dikenali sendiri. */
function npBacaNama(teks){
  const judul = (b) => b.split(/\t|;/).some(c => /^nama(\s+(siswa|lengkap|peserta didik))?$/i.test(bersihkan(c)));
  return String(teks || '').split(/\r?\n/).filter(b => !judul(b)).map(b => {
    let nisn = '', nama = '';
    for (let sel of b.split(/\t|;/)){
      sel = bersihkan(sel);
      const m = /(?:^|\s)(\d{10})(?=\s|$)/.exec(sel); if (m && !nisn){ nisn = m[1]; sel = bersihkan(sel.replace(m[1], '')); }
      if (/^\d{8,9}$/.test(sel) && !nisn){ nisn = sel.padStart(10, '0'); continue; }
      sel = sel.replace(/^\d{1,3}\s*[.)]\s*/, '').replace(/^\d{1,3}\s+(?=\D)/, '');
      if (!nama && /[a-z]{2}/i.test(sel) && !/^(laki|perempuan)/i.test(sel)) nama = sel;
    }
    return { nama, nisn };
  }).filter(x => x.nama);
}
function npSusun(){
  const N = BI.np, R = npRingkas(), daftar = npBacaNama(N.teks), kini = String(new Date().getFullYear() % 100);
  /* Awalan: yang diketik operator, lalu tanggal masuk siswa dari Dapodik, lalu tahun ini. */
  const awalan = (x) => { const s = npTujuan(x); return N.th ? String(N.th).padStart(2, '0') : s && s.tahun_masuk ? String(s.tahun_masuk).slice(-2) : kini; };
  if (N.abjad) daftar.sort((a, b) => a.nama.localeCompare(b.nama, 'id', { sensitivity: 'base' }));
  let no = +N.mulai || (R.puncak ? R.puncak.urut + 1 : 1);
  const lihat = new Map();
  return daftar.map(x => {
    const o = { ...x, nipd: '', lewat: false, catatan: '' }, kunci = normNama(x.nama);
    const punya = BI.siswa.filter(s => s.nis && s.status !== 'dibatalkan').map(s => ({ nama: s.nama, nisn: s.nisn, no: s.nis, ket: npKet(s) })).concat(npPesan().map(p => ({ nama: p.nama, nisn: p.nisn, no: p.nipd, ket: p.nama + ' (nomor pesanan)' })));
    const pasti = x.nisn && punya.find(p => p.nisn === x.nisn), mirip = punya.find(p => normNama(p.nama) === kunci && !(p.nisn && x.nisn && p.nisn !== x.nisn));
    if (pasti){ o.lewat = true; o.catatan = 'Dilewati. Sudah punya NIPD ' + pasti.no; }
    else if (x.nisn && lihat.has(x.nisn)){ o.lewat = true; o.catatan = 'Dilewati. NISN sama dengan ' + lihat.get(x.nisn); }
    else if (mirip) o.catatan = 'Nama sama dengan ' + mirip.ket + ', NIPD ' + mirip.no + '. Pastikan bukan siswa yang sama.';
    else if (lihat.has(kunci)) o.catatan = 'Nama ini ada dua kali di daftar.';
    if (!o.catatan) o.catatan = npTujuan(x) ? 'Langsung masuk ke buku induk' : 'Belum ada di buku induk, nomornya dipesan';
    if (x.nisn) lihat.set(x.nisn, x.nama); lihat.set(kunci, x.nama);
    if (!o.lewat){
      const th = awalan(x);
      while (R.nomor.has(th + String(no).padStart(3, '0')) || R.urut.has(no)) no++;
      o.nipd = th + String(no++).padStart(3, '0');
    }
    return o;
  });
}
/* Siswa buku induk yang NIPD-nya kosong: dicocokkan lewat NISN, atau nama yang hanya ada satu. */
function npTujuan(x){
  const c = BI.siswa.filter(s => s.status === 'aktif' && !s.nis), n = x.nisn && c.find(s => s.nisn === x.nisn);
  if (n) return n;
  const m = c.filter(s => normNama(s.nama) === normNama(x.nama) && !(s.nisn && x.nisn));
  return m.length === 1 ? m[0] : null;
}
/* Nomor untuk siswa yang sudah ada langsung ditulis ke datanya; sisanya dicatat sebagai pesanan. */
function npBagi(daftar){
  const siswa = [], riwayat = [], sisa = [], ada = new Set();
  for (const x of daftar){
    const s = npTujuan(x); if (!s || ada.has(s.id)){ sisa.push(x); continue; }
    ada.add(s.id); const n = biTurunan({ ...s, pelengkap: { ...s.pelengkap, nipd: x.nipd } });
    siswa.push(biKirim(n)); riwayat.push({ siswa_id: s.id, aksi: 'NIPD diberikan', perubahan: biBeda(s, n) });
  }
  return { siswa, riwayat, sisa };
}
async function npSalin(baris){
  const teks = baris.map(b => [b.nama, b.nisn || '', b.nipd].join('\t')).join('\n');
  try { await navigator.clipboard.writeText(teks); }
  catch (e){ const t = h('textarea', { style: 'position:fixed;opacity:0' }); t.value = teks; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); if (!ok) throw new Error('Browser tidak mengizinkan menyalin.'); }
  toast(baris.length + ' baris disalin: nama, NISN, NIPD. Bisa ditempel di Excel.');
}
/* Data dimuat ulang tepat sebelum menyimpan, supaya nomor yang baru dipakai di perangkat lain ikut terhitung. */
async function npSimpanPesan(ubah, pesan){
  await biMuat(); if (BI.galat){ render(); throw BI.galat; }
  await biSimpan({ pengaturan: { ...BI.pengaturan, nipd_pesan: ubah(npPesan()) } }, pesan);
}
function biHalamanNipd(app){
  const N = BI.np, R = npRingkas();
  const aktif = BI.siswa.filter(s => s.status === 'aktif'), tanpa = aktif.filter(s => !s.nis && !npPesan().some(p => npOrangSama(s, p)));
  const per = new Map(); BI.siswa.forEach(s => { if (s.nis && s.status !== 'dibatalkan') per.set(s.nis, [...(per.get(s.nis) || []), s]); });
  const kembar = [...per].filter(([, v]) => v.length > 1), aneh = aktif.filter(s => s.nis && !npPecah(s.nis));

  const hasil = h('p', { class: 'np-hasil', 'aria-live': 'polite' });
  const cek = () => { const t = N.cek.replace(/\s/g, ''); hasil.className = 'np-hasil';
    if (!t){ hasil.textContent = 'Ketik nomornya untuk melihat siapa yang memakai.'; return; }
    if (!/^\d{5,}$/.test(t)){ hasil.textContent = 'Ketik lengkap, paling sedikit 5 angka.'; return; }
    const p = npPemilik(t); hasil.classList.add(p.length ? 'pakai' : 'bebas');
    hasil.textContent = p.length ? t + ' sudah dipakai ' + p.join(', ') + '.' : t + ' belum dipakai siapa pun di buku induk.'; };

  const pratinjau = h('div', {}), segar = () => {
    const b = npSusun(), jadi = b.filter(x => !x.lewat);
    pratinjau.replaceChildren(...(b.length ? [
      h('div', { class: 'tw' }, h('table', { class: 'np-tabel' }, h('thead', {}, h('tr', {}, ['NIPD', 'Nama siswa', 'NISN', 'Catatan'].map(t => h('th', {}, t)))),
        h('tbody', {}, b.map(x => h('tr', { class: x.lewat ? 'lewat' : '' }, h('td', { class: 'no' }, x.nipd || '-'), h('td', { class: 'nm' }, x.nama), h('td', {}, x.nisn || '-'), h('td', { class: 'cat' }, x.catatan)))))),
      h('div', { class: 'baris np-aksi' }, jadi.length ? biTombol('primary', 'check', 'Simpan ' + jadi.length + ' nomor', async () => {
        const lama = jadi.map(x => x.nipd).join();
        await biMuat(); if (BI.galat){ render(); throw BI.galat; }
        const kini = npSusun().filter(x => !x.lewat);
        if (kini.map(x => x.nipd).join() !== lama){ render(); throw new Error('Ada nomor yang baru saja dipakai. Daftarnya sudah dihitung ulang, periksa lalu simpan lagi.'); }
        const tgl = biHariIni(), g = npBagi(kini);
        await biStore().simpan({ siswa: g.siswa, riwayat: g.riwayat, pengaturan: { ...BI.pengaturan, nipd_pesan: [...npPesan(), ...g.sisa.map(x => ({ nipd: x.nipd, nama: x.nama, nisn: x.nisn, tgl }))] } });
        N.teks = ''; N.mulai = ''; await biMuat(); render(); toast([g.siswa.length ? g.siswa.length + ' NIPD masuk ke buku induk.' : '', g.sisa.length ? g.sisa.length + ' nomor dipesan untuk siswa yang belum ada di buku induk.' : ''].filter(Boolean).join(' '));
      }) : null, h('span', { class: 'status' }, 'Setelah disimpan, nomor ini tidak akan diberikan ke siswa lain.'))].filter(Boolean)
      : [h('p', { class: 'empty' }, 'Nomor muncul di sini setelah nama diisi.')]));
    refreshIcons();
  };
  const teks = h('textarea', { id: 'np-teks', rows: '7', placeholder: 'Satu baris satu siswa.\nBoleh ditempel dari Excel, dengan atau tanpa NISN.', oninput: (e) => { N.teks = e.target.value; segar(); } }, N.teks);
  const isiKecil = (id, label, nilai, ph, ubah) => h('div', {}, h('label', { class: 'f', for: id }, label), h('input', { id, type: 'text', inputmode: 'numeric', value: nilai, placeholder: ph, oninput: (e) => { ubah(e.target.value.replace(/\D/g, '')); segar(); } }));
  const pesan = npPesan().map(p => { const s = BI.siswa.filter(x => x.nis === p.nipd && x.status !== 'dibatalkan'); return { ...p, masuk: s.some(x => npOrangSama(x, p)), lain: s.find(x => !npOrangSama(x, p)) }; }).sort((a, b) => a.nipd.localeCompare(b.nipd));
  const siap = npBagi(pesan.filter(p => !p.masuk && !p.lain)), sembilan = aktif.filter(s => !s.nis && (s.tingkat === 9 || deteksiTingkat(s.kelas) === 9));
  const tunggu = pesan.filter(p => !p.masuk), masuk = pesan.filter(p => p.masuk);

  app.append(...[
    h('div', { class: 'head' }, h('button', { class: 'sm', onclick: () => { BI.hal = ''; render(); } }, ikon('arrow-left'), 'Kembali'), h('h2', {}, 'NIPD Siswa')),
    h('div', { class: 'panel pad np-atas' },
      h('div', {}, h('span', { class: 'status' }, 'Nomor berikutnya'), h('b', { class: 'np-besar' }, String(N.th || new Date().getFullYear() % 100).padStart(2, '0') + String(R.puncak ? R.puncak.urut + 1 : 1).padStart(3, '0')),
        h('span', { class: 'status' }, R.puncak ? 'Terakhir dipakai: ' + R.puncak.no + ', ' + R.puncak.nama : 'Belum ada NIPD di buku induk')),
      h('div', { class: 'np-cek' }, h('label', { class: 'f', for: 'np-cek' }, 'Cek satu nomor'), h('input', { id: 'np-cek', type: 'text', inputmode: 'numeric', placeholder: 'Contoh: 26824', value: N.cek, oninput: (e) => { N.cek = e.target.value; cek(); } }), hasil)),
    R.loncat ? h('p', { class: 'msg err' }, 'Nomor ' + R.puncak.no + ' (' + R.puncak.nama + ') jauh di atas nomor sebelumnya, urut ' + R.loncat + '. Kalau itu salah ketik, betulkan di Dapodik, atau isi sendiri kolom Mulai dari urut.') : null,
    sembilan.length ? h('p', { class: 'msg err' }, sembilan.length + ' siswa kelas 9 belum punya NIPD dan akan invalid di Dapodik: ' + sembilan.map(s => s.nama).join(', ') + '.') : null,
    kembar.length ? h('div', { class: 'msg err' }, h('b', {}, kembar.length + ' NIPD dipakai lebih dari satu siswa'), kembar.map(([no, v]) => h('div', {}, no + ': ' + v.map(npKet).join(', ')))) : null,
    aneh.length ? h('div', { class: 'msg info' }, h('b', {}, 'Susunan NIPD tidak biasa'), aneh.map(s => h('div', {}, s.nis + ': ' + npKet(s)))) : null,
    h('div', { class: 'panel pad' }, h('h3', {}, 'Buat NIPD baru'),
      h('div', { class: 'np-buat' },
        h('div', {}, h('label', { class: 'f', for: 'np-teks' }, 'Nama siswa baru atau pindahan'), teks,
          tanpa.length ? h('div', { style: 'margin-top:8px' }, h('button', { type: 'button', class: 'sm', onclick: () => { N.teks = [N.teks.trim(), ...tanpa.map(s => s.nama + '\t' + s.nisn)].filter(Boolean).join('\n'); render(); } }, ikon('user-plus'), 'Ambil ' + tanpa.length + ' siswa aktif tanpa NIPD')) : null),
        h('div', { class: 'np-atur' }, isiKecil('np-th', 'Tahun masuk (2 angka)', N.th || '', 'Otomatis', v => { N.th = v.slice(-2); }), h('p', { class: 'hint', style: 'margin:0' }, 'Otomatis: dari tanggal masuk di Dapodik, atau tahun ini kalau belum ada.'),
          isiKecil('np-mulai', 'Mulai dari urut', N.mulai, R.puncak ? String(R.puncak.urut + 1) : '001', v => { N.mulai = v; }),
          h('label', { class: 'np-cek2' }, h('input', { type: 'checkbox', checked: N.abjad, onchange: (e) => { N.abjad = e.target.checked; segar(); } }), 'Urutkan menurut abjad'))),
      pratinjau),
    pesan.length ? h('div', { class: 'panel pad' }, h('div', { class: 'baris antara' }, h('h3', { style: 'margin:0' }, 'Nomor yang sudah dibagikan'), tunggu.length ? biTombol('sm', 'copy', 'Salin yang belum masuk', () => npSalin(tunggu)) : null),
      h('p', { class: 'hint' }, tunggu.length + ' belum terlihat di buku induk. Nomor ini menunggu siswanya ditarik dari Dapodik.'),
      siap.siswa.length ? h('p', { class: 'msg info' }, siap.siswa.length + ' siswanya sudah ada di buku induk tanpa NIPD. ', biTombol('sm', 'check', 'Pasang nomornya', async () => {
        await biMuat(); if (BI.galat){ render(); throw BI.galat; }
        const g = npBagi(npPesan().filter(p => !BI.siswa.some(s => s.nis === p.nipd)));
        await biSimpan({ siswa: g.siswa, riwayat: g.riwayat }, g.siswa.length + ' NIPD masuk ke buku induk.'); })) : null,
      tunggu.length ? h('div', { class: 'tw' }, h('table', { class: 'np-tabel' }, h('thead', {}, h('tr', {}, ['NIPD', 'Nama siswa', 'Keterangan', ''].map(t => h('th', {}, t)))),
        h('tbody', {}, tunggu.map(p => h('tr', {}, h('td', { class: 'no' }, p.nipd), h('td', { class: 'nm' }, p.nama), h('td', { class: 'cat' + (p.lain ? ' bentrok' : '') }, p.lain ? 'Bentrok dengan ' + npKet(p.lain) : 'Dibagikan ' + biTglIndo(p.tgl)),
          h('td', {}, biTombol('sm ghost danger', null, 'Batalkan', async () => { if (confirm('Batalkan NIPD ' + p.nipd + ' untuk ' + p.nama + '? Nomor ini bisa diberikan lagi ke siswa lain.')) await npSimpanPesan(d => d.filter(x => !(x.nipd === p.nipd && x.nama === p.nama)), 'Nomor ' + p.nipd + ' dibatalkan.'); }))))))) : null,
      masuk.length ? h('div', { class: 'baris', style: 'margin-top:12px' }, h('span', { class: 'status' }, masuk.length + ' nomor sudah masuk ke buku induk.'), biTombol('sm', null, 'Hapus dari catatan ini', () => { const h2 = new Set(masuk.map(p => p.nipd + p.nama)); return npSimpanPesan(d => d.filter(x => !h2.has(x.nipd + x.nama)), 'Catatan dirapikan.'); })) : null) : null
  ].filter(Boolean));
  cek(); segar();
}

/* ---------------- lengkapi data per kelas, lalu daftar untuk diketik di Dapodik ----------------
   Isian disimpan di pelengkap, sama dengan halaman biodata. Yang sudah diketik di Dapodik dicatat di pelengkap.dapodik_diketik
   beserta nilainya, jadi isian yang diubah lagi akan muncul kembali di daftar. */
const LK_SET = {
  periodik: ['Badan dan jarak', ['tinggi_badan', 'berat_badan', 'lingkar_kepala', 'jumlah_saudara', 'jarak_sekolah', 'waktu_tempuh']],
  diri: ['Diri dan alamat', ['nik', 'no_kk', 'no_akta', 'agama_id_str', 'anak_keberapa', 'alamat_jalan', 'dusun', 'desa_kelurahan', 'nomor_telepon_seluler', 'sekolah_asal']],
  ortu: ['Ayah dan ibu', ['nama_ayah', 'nik_ayah', 'tahun_lahir_ayah', 'pendidikan_ayah', 'pekerjaan_ayah_id_str', 'nama_ibu', 'nik_ibu', 'tahun_lahir_ibu', 'pendidikan_ibu', 'pekerjaan_ibu_id_str']]
};
const LK_SEMUA = ['nipd', ...Object.values(LK_SET).flatMap(x => x[1])];
const LK_BATAS = { tinggi_badan: [90, 210], berat_badan: [15, 150], lingkar_kepala: [40, 70], jumlah_saudara: [0, 20], anak_keberapa: [1, 20], waktu_tempuh: [1, 300], tahun_lahir_ayah: [1930, 2010], tahun_lahir_ibu: [1930, 2010] };
const LK_LEBAR = { jarak_sekolah: 250, alamat_jalan: 200, nama_ayah: 180, nama_ibu: 180, sekolah_asal: 180, nik: 165, no_kk: 165, nik_ayah: 165, nik_ibu: 165 };
/* Jarak mengikuti pilihan Dapodik: 'Kurang dari 1 km', 'Lebih dari 1 km', atau '1.5 km' bila kilometernya diketahui. */
const JR_KURANG = 'Kurang dari 1 km', JR_LEBIH = 'Lebih dari 1 km';
function jrRapi(t){
  if (!t || /^kurang/i.test(t) || /^<\s*1/.test(t)) return t ? JR_KURANG : '';
  if (/^lebih/i.test(t) || /^>\s*1(\s*km)?$/.test(t)) return JR_LEBIH;
  const m = /^(\d+(?:[.,]\d+)?)\s*(km|m|meter)?\.?$/i.exec(t); if (!m) return t;
  const n = +m[1].replace(',', '.') / (/^m/i.test(m[2] || '') ? 1000 : 1);
  return n < 1 ? JR_KURANG : n + ' km';
}
const jrKm = (t) => { const m = /^(\d+(?:\.\d+)?) km$/.exec(t); return m ? m[1] : ''; };
/* Dua isian yang bertindak sebagai satu: pilihan, lalu kilometer. */
function jrIsian(nilai, ubah, ket, turun){
  const p = h('select', { 'aria-label': 'Jarak rumah ke sekolah' + ket }, h('option', { value: '' }, ''), h('option', { value: JR_KURANG }, JR_KURANG), h('option', { value: JR_LEBIH }, JR_LEBIH));
  const km = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'km', 'aria-label': 'Jarak dalam kilometer' + ket, autocomplete: 'off' }), w = h('div', { class: 'jr' }, p, km);
  const pasang = (v) => { const t = jrRapi(biIsi('jarak_sekolah', v)); p.value = t === JR_KURANG ? JR_KURANG : t ? JR_LEBIH : ''; km.value = p.value === JR_LEBIH && t !== JR_LEBIH ? jrKm(t) || t : ''; km.disabled = p.value !== JR_LEBIH; };
  const kirim = () => ubah(p.value === JR_LEBIH && km.value.trim() ? km.value.trim() : p.value);
  p.onchange = () => { km.disabled = p.value !== JR_LEBIH; if (km.disabled) km.value = ''; kirim(); if (!km.disabled) km.focus(); };
  km.oninput = kirim; km.onchange = () => pasang(km.value.trim() || p.value);
  if (turun) km.onkeydown = turun;
  pasang(nilai);
  return { el: w, pasang(v){ pasang(v); kirim(); }, focus(){ (km.disabled ? p : km).focus(); }, tandai(e){ km.classList.toggle('salah', !!e); km.title = e; } };
}
const lkRapi = (k, v) => { const t = biIsi(k, v); if (k === 'jarak_sekolah') return jrRapi(t); return LK_BATAS[k] ? t.replace(/\s*(cm|kg|km|menit|orang)\.?$/i, '').replace(',', '.') : t; };
function lkSalah(k, t){
  if (!t) return '';
  if (LK_BATAS[k]){ const [a, b] = LK_BATAS[k]; if (!/^\d+(\.\d+)?$/.test(t)) return 'harus angka'; if (+t < a || +t > b) return 'biasanya ' + a + ' sampai ' + b; if (!['tinggi_badan', 'berat_badan', 'lingkar_kepala'].includes(k) && t.includes('.')) return 'harus angka bulat'; }
  if (k === 'jarak_sekolah' && t !== JR_KURANG && t !== JR_LEBIH && !(+jrKm(t) <= 100 && jrKm(t))) return 'harus angka, paling jauh 100 km';
  if (['nik', 'no_kk', 'nik_ayah', 'nik_ibu'].includes(k) && !/^\d{16}$/.test(t)) return 'harus 16 angka, sekarang ' + t.length;
  return '';
}
const lkBelumDiketik = (s) => { const d = (s.pelengkap && s.pelengkap.dapodik_diketik) || {}; return LK_SEMUA.filter(k => !biTerkunci(s, k) && biNilai(s, k) && d[k] !== biNilai(s, k)); };
async function lkSalinTeks(t){
  try { await navigator.clipboard.writeText(t); }
  catch (e){ const x = h('textarea', { style: 'position:fixed;opacity:0' }); x.value = t; document.body.append(x); x.select(); const ok = document.execCommand('copy'); x.remove(); if (!ok) throw new Error('Browser tidak mengizinkan menyalin.'); }
}
/* Tombol "Isi ke Dapodik": fungsi ini dijadikan bookmark dan berjalan di halaman Dapodik, jadi tidak boleh memakai apa pun dari luar dirinya.
   Hanya mengisi kotak yang masih kosong atau nol, hanya bila ID siswanya cocok, dan tidak pernah menekan Simpan. */
async function dapodikIsi(){
  const kabar = (judul, baris, baik) => {
    let d = document.getElementById('silima-kabar'); if (d) d.remove();
    d = document.createElement('div'); d.id = 'silima-kabar';
    d.style.cssText = 'position:fixed;right:18px;top:18px;z-index:2147483647;max-width:360px;padding:14px 18px;border-radius:10px;border:2px solid ' + (baik ? '#1f7a4d' : '#b3261e') + ';background:#fff;color:#16243f;font:15px/1.5 Arial,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3);cursor:pointer';
    const b = document.createElement('b'); b.textContent = judul; d.append(b);
    baris.forEach(t => { const p = document.createElement('div'); p.textContent = t; d.append(p); });
    d.title = 'Klik untuk menutup'; d.onclick = () => d.remove(); document.body.append(d);
  };
  const E = window.Ext;
  if (!E || !E.ComponentQuery) return kabar('Ini bukan halaman Dapodik', ['Klik bookmark ini saat Dapodik terbuka di menu Peserta Didik.']);
  const baca = t => { try { const j = JSON.parse(t); return j && j.silima_dapodik === 1 && Array.isArray(j.siswa) ? j : null; } catch (e){ return null; } };
  let baru = null;
  try { baru = baca(await navigator.clipboard.readText()); } catch (e){}
  if (baru) window.__silimaDapodik = baru;
  if (!window.__silimaDapodik){ baru = baca(window.prompt('Tempel data dari SILIMA di sini (Ctrl + V), lalu OK:') || ''); if (baru) window.__silimaDapodik = baru; }
  const D = window.__silimaDapodik;
  if (!D) return kabar('Data SILIMA belum disalin', ['Di SILIMA, buka Lengkapi Data, tab Ketik ke Dapodik, lalu tekan Salin data kelas.']);
  const tampak = x => E.ComponentQuery.query(x).filter(f => f.isVisible(true))[0];
  const reg = tampak('registrasipesertadidikform'), per = tampak('pesertadidiklongitudinalform'), f = reg || per;
  if (!f) return kabar('Formulirnya belum terbuka', ['Buka menu Peserta Didik di Dapodik.']);
  if (!reg && f.isDisabled()) return kabar('Pilih siswanya dulu', ['Klik nama siswa di daftar, tunggu datanya muncul, lalu klik bookmark ini lagi.']);
  const k = n => f.getForm().findField(n), kc = t => String(t == null ? '' : t).trim().toLowerCase();
  const id = kc((k('peserta_didik_id') && k('peserta_didik_id').getValue()) || (f.getRecord() && f.getRecord().get('peserta_didik_id')));
  const s = id && D.siswa.find(x => kc(x.id) === id);
  let nama = ''; const g = tampak('pesertadidikgrid') || E.ComponentQuery.query('pesertadidikgrid')[0];
  if (g){ const r = g.getStore().getRange().find(x => kc(x.get('peserta_didik_id')) === id); if (r) nama = r.get('nama'); }
  if (!s) return kabar('Tidak ada data untuk ' + (nama || 'siswa ini'), ['Siswa ini tidak ada di data ' + (D.kelas || 'SILIMA') + ' yang disalin. Tidak ada yang diisi.']);
  const isi = [], tetap = [], kosong = v => v == null || String(v).trim() === '' || Number(v) === 0;
  if (reg){
    const n = k('nipd');
    if (!s.nipd) return kabar(s.nama, ['NIPD-nya belum dibuat di SILIMA. Tidak ada yang diisi.']);
    if (String(n.getValue() || '').trim()) return kabar(s.nama, ['NIPD sudah ada: ' + n.getValue() + '. Tidak diubah.'], String(n.getValue()).trim() === s.nipd);
    n.setValue(s.nipd); return kabar(s.nama, ['NIPD diisi ' + s.nipd + '.', 'Periksa, lalu tekan Simpan.'], true);
  }
  /* Dapodik membatasi beberapa kotak hanya 3 huruf, jadi 41.5 dibulatkan. */
  const pas = v => String(v).length > 3 ? String(Math.round(Number(v))) : String(v);
  const taruh = (kolom, nilai, label, satuan) => { const x = k(kolom); if (!x || nilai == null || nilai === '') return;
    if (!kosong(x.getValue())){ if (Number(x.getValue()) !== Number(pas(nilai))) tetap.push(label + ' ' + x.getValue() + ' (SILIMA ' + nilai + ')'); return; }
    if (Number(nilai) === 0) return; x.setValue(Number(pas(nilai))); isi.push(label + ' ' + pas(nilai) + satuan); };
  taruh('tinggi_badan', s.tinggi, 'Tinggi', ' cm'); taruh('berat_badan', s.berat, 'Berat', ' kg'); taruh('lingkar_kepala', s.kepala, 'Lingkar kepala', ' cm'); taruh('jumlah_saudara_kandung', s.saudara, 'Saudara kandung', '');
  if (s.lebih || (s.jarak != null && s.jarak !== '')){
    const rg = k('jarak_rumah_ke_sekolah_radiogroup'), lama = Number(Object.values(rg.getValue() || {})[0] || 0), km = k('jarak_rumah_ke_sekolah_km');
    const mau = s.lebih || Number(s.jarak) >= 1 ? 2 : 1, ket = mau === 1 ? 'kurang dari 1 km' : s.jarak ? pas(s.jarak) + ' km' : 'lebih dari 1 km';
    if (lama && lama !== mau) tetap.push('Jarak (SILIMA ' + ket + ')');
    else {
      if (!lama){ rg.setValue({ jarak_rumah_ke_sekolah: mau }); isi.push('Jarak ' + ket); }
      if (mau === 2 && s.jarak){ if (kosong(km.getValue())){ km.setDisabled(false); km.setValue(Number(pas(s.jarak))); if (lama) isi.push('Jarak ' + ket); } else if (Number(km.getValue()) !== Number(pas(s.jarak))) tetap.push('Jarak ' + km.getValue() + ' km (SILIMA ' + ket + ')'); }
    }
  }
  if (s.waktu){ const j = k('waktu_tempuh_ke_sekolah'), m = k('menit_tempuh_ke_sekolah'), w = Math.round(Number(s.waktu));
    if (kosong(j.getValue()) && kosong(m.getValue())){ j.setValue(Math.floor(w / 60)); m.setValue(w % 60); isi.push('Waktu tempuh ' + w + ' menit'); }
    else if (Number(j.getValue() || 0) * 60 + Number(m.getValue() || 0) !== w) tetap.push('Waktu tempuh (SILIMA ' + w + ' menit)'); }
  kabar(s.nama, [isi.length ? 'Diisi: ' + isi.join(', ') + '.' : 'Tidak ada kotak kosong yang perlu diisi.'].concat(tetap.length ? ['Sudah ada isinya, tidak diubah: ' + tetap.join(', ') + '.'] : []).concat(isi.length ? ['Periksa, lalu tekan Simpan.'] : []), true);
}
function lkBahanDapodik(daftar, kelas){
  return JSON.stringify({ silima_dapodik: 1, kelas, siswa: daftar.filter(s => s.peserta_didik_id).map(s => { const v = k => lkRapi(k, biNilai(s, k)); const a = k => /^\d+(\.\d+)?$/.test(v(k)) ? v(k) : '';
    return { id: s.peserta_didik_id, nama: s.nama, nipd: s.nis || '', tinggi: a('tinggi_badan'), berat: a('berat_badan'), kepala: a('lingkar_kepala'), saudara: a('jumlah_saudara'), jarak: v('jarak_sekolah') === JR_KURANG ? '0.5' : jrKm(v('jarak_sekolah')), lebih: v('jarak_sekolah') === JR_LEBIH ? 1 : 0, waktu: a('waktu_tempuh') }; }) });
}
function biHalamanLengkapi(app){
  const L = BI.lk, aktif = BI.siswa.filter(s => s.status === 'aktif'), kelas = [...new Set(aktif.map(s => s.kelas))].sort();
  if (!kelas.includes(L.kelas)) L.kelas = kelas[0] || '';
  const isiKelas = aktif.filter(s => s.kelas === L.kelas), jmlDraf = () => Object.values(L.draf).reduce((t, d) => t + Object.keys(d).length, 0);
  const antre = isiKelas.filter(s => lkBelumDiketik(s).length);
  const tab = (k, t) => h('button', { type: 'button', class: 'tab' + (L.hal === k ? ' on' : ''), 'aria-pressed': L.hal === k, onclick: () => { L.hal = k; render(); } }, t);
  app.append(h('div', { class: 'head' }, h('button', { class: 'sm', onclick: () => { if (jmlDraf() && !confirm(jmlDraf() + ' isian belum disimpan. Tinggalkan halaman ini?')) return; L.draf = {}; BI.hal = ''; render(); } }, ikon('arrow-left'), 'Kembali'), h('h2', {}, 'Lengkapi Data Siswa')),
    h('div', { class: 'tabs', role: 'group', 'aria-label': 'Langkah' }, tab('isi', 'Isi data'), tab('ketik', 'Ketik ke Dapodik (' + antre.length + ')')));
  const pilKelas = h('select', { 'aria-label': 'Kelas', onchange: (e) => { L.kelas = e.target.value; render(); } }, kelas.map(k => h('option', { value: k, selected: k === L.kelas }, k || 'Belum masuk kelas')));

  if (L.hal === 'ketik'){
    app.append(h('div', { class: 'panel pad' }, h('div', { class: 'baris' }, pilKelas), isiKelas.length ? h('div', { class: 'lk-dapo' }, h('h3', {}, 'Isi otomatis'),
        h('p', {}, 'Sekali saja: tampilkan bilah bookmark Chrome dengan Ctrl + Shift + B, lalu seret tombol ini ke sana. ', h('a', { class: 'lk-bm', href: 'javascript:(' + encodeURIComponent(String(dapodikIsi)) + ')()', draggable: 'true', onclick: (e) => { e.preventDefault(); toast('Jangan diklik di sini. Seret ke bilah bookmark, lalu klik saat Dapodik terbuka.', true); } }, 'Isi ke Dapodik')),
        h('ol', {}, h('li', {}, 'Tekan ', biTombol('sm', 'copy', 'Salin data kelas', async () => { await lkSalinTeks(lkBahanDapodik(isiKelas, L.kelas)); toast('Data ' + isiKelas.length + ' siswa disalin. Buka Dapodik, menu Peserta Didik.'); }), ' untuk seluruh kelas.'),
          h('li', {}, 'Di Dapodik, klik nama siswa, lalu klik bookmark. Tinggi, berat, saudara, jarak, dan waktu tempuh terisi. Periksa, lalu tekan Simpan.'),
          h('li', {}, 'Untuk NIPD, tekan Registrasi di Dapodik, klik bookmark lagi, lalu Simpan.')),
        h('p', { class: 'hint' }, 'Kotak yang sudah ada isinya tidak diubah.')) : null,
      h('h3', {}, 'Belum diketik di Dapodik'), h('p', { class: 'hint' }, 'Isian lain bisa disalin satu per satu dari sini. Setelah disimpan di Dapodik, tekan Sudah diketik.'),
      antre.length ? antre.map(s => { const k = lkBelumDiketik(s); return h('div', { class: 'lk-siswa' }, h('div', { class: 'baris antara' }, h('div', {}, h('b', {}, s.nama), h('span', { class: 'kecil' }, 'NISN ' + (s.nisn || '-'))),
        biTombol('sm', 'check', 'Sudah diketik', async () => { const baru = { ...s, pelengkap: { ...s.pelengkap, dapodik_diketik: { ...(s.pelengkap.dapodik_diketik || {}), ...Object.fromEntries(k.map(x => [x, biNilai(s, x)])) } } };
          await biStoreSiswa(baru, 'Diketik ke Dapodik', k.map(x => ({ f: x === 'nipd' ? 'NIPD' : BI_LABEL[x], l: '', b: biNilai(s, x) })), s.nama + ' ditandai sudah diketik.'); })),
        h('div', { class: 'baris' }, k.map(x => { const v = /^tanggal_/.test(x) ? biTglIndo(biNilai(s, x)) : biNilai(s, x), b = h('button', { type: 'button', class: 'sm lk-salin', title: 'Salin' }, h('span', {}, x === 'nipd' ? 'NIPD' : BI_LABEL[x]), v);
          b.onclick = () => aman(async () => { await lkSalinTeks(v); b.classList.add('sudah'); }); return b; }))); })
        : h('p', { class: 'empty' }, 'Tidak ada yang perlu diketik untuk kelas ini.')));
    return;
  }

  const kolom = LK_SET[L.set][1], kosong = (s) => kolom.filter(k => !biNilai(s, k)).length, baris = isiKelas.filter(s => !L.kurang || kosong(s) || L.draf[s.id]);
  const info = h('span', {}), bilah = h('div', { class: 'bilah' }, info, biTombol('primary', 'check', 'Simpan', simpan));
  const segar = () => { const n = jmlDraf(); info.textContent = n ? n + ' isian belum disimpan' : 'Belum ada yang diubah'; bilah.classList.toggle('ada', n > 0); };
  const sel = [];
  const catat = (s, k, inp) => { const v = lkRapi(k, inp.value), d = L.draf[s.id] || (L.draf[s.id] = {});
    if (v === biNilai(s, k)) delete d[k]; else d[k] = v;
    if (!Object.keys(d).length) delete L.draf[s.id];
    const e = k in d ? lkSalah(k, v) : ''; inp.classList.toggle('salah', !!e); inp.title = e ? BI_LABEL[k] + ' ' + e : ''; segar(); };
  async function simpan(){
    const siswa = [], riwayat = [], salah = [];
    for (const [id, d] of Object.entries(L.draf)){
      const s = BI.siswa.find(x => x.id === id); if (!s) continue;
      const n = { ...s, pelengkap: { ...s.pelengkap } };
      for (const [k, v] of Object.entries(d)){ const e = lkSalah(k, v); if (e) salah.push(s.nama + ': ' + BI_LABEL[k] + ' ' + e); if (v) n.pelengkap[k] = v; else delete n.pelengkap[k]; }
      biTurunan(n); const beda = biBeda(s, n); if (beda.length){ siswa.push(biKirim(n)); riwayat.push({ siswa_id: id, aksi: 'Dilengkapi per kelas', perubahan: beda }); }
    }
    if (salah.length) throw new Error('Periksa dulu. ' + salah.slice(0, 3).join('. ') + (salah.length > 3 ? '. Dan ' + (salah.length - 3) + ' lainnya' : '') + '.');
    if (!siswa.length){ toast('Tidak ada perubahan.'); return; }
    await biStore().simpan({ siswa, riwayat }); L.draf = {}; await biMuat(); render(); toast('Data ' + siswa.length + ' siswa disimpan.');
  }
  const pindah = (r, c) => { const x = sel[r] && sel[r][c]; if (x){ x.focus(); x.select(); return true; } };
  const turun = (e, r, c) => { const arah = e.key === 'Enter' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!arah) return; e.preventDefault(); for (let i = r + arah; i >= 0 && i < baris.length; i += arah) if (pindah(i, c)) return; };
  const tubuh = baris.map((s, r) => { sel[r] = []; return h('tr', {}, h('th', { scope: 'row' }, s.nama), kolom.map((k, c) => {
    if (biTerkunci(s, k)) return h('td', { class: 'dapo', 'data-l': BI_LABEL[k], title: 'Dari Dapodik' }, biNilai(s, k));
    if (k === 'jarak_sekolah'){
      const d0 = L.draf[s.id], x = jrIsian(d0 && k in d0 ? d0[k] : biNilai(s, k), (v) => catat(s, k, { value: v, classList: { toggle(){} }, set title(t){ x && x.tandai(t); } }), ', ' + s.nama, (e) => turun(e, r, c));
      sel[r][c] = { focus: x.focus, select(){}, set value(v){ x.pasang(v); }, oninput(){} };
      return h('td', { 'data-l': BI_LABEL[k], class: 'jr-sel' }, x.el);
    }
    const d = L.draf[s.id], inp = h('input', { type: 'text', value: d && k in d ? d[k] : biNilai(s, k), 'aria-label': BI_LABEL[k] + ', ' + s.nama, autocomplete: 'off', inputmode: LK_BATAS[k] || /^(nik|no_kk|nomor_tel)/.test(k) ? 'decimal' : 'text' });
    inp.oninput = () => catat(s, k, inp);
    inp.onkeydown = (e) => turun(e, r, c);
    /* Beberapa sel dari Excel: diisi ke bawah dan ke kanan mulai dari sel ini; sel yang dari Dapodik dilewati. */
    inp.onpaste = (e) => { const t = e.clipboardData.getData('text').replace(/\r/g, '').replace(/\n+$/, ''); if (!/[\t\n]/.test(t)) return; e.preventDefault();
      t.split('\n').forEach((b, i) => b.split('\t').forEach((v, j) => { const x = sel[r + i] && sel[r + i][c + j]; if (x){ x.value = bersihkan(v); x.oninput(); } })); };
    sel[r][c] = inp; if (d && k in d) catat(s, k, inp);
    return h('td', { 'data-l': BI_LABEL[k] }, inp); })); });
  app.append(h('div', { class: 'panel' },
    h('div', { class: 'tools' }, pilKelas, h('select', { 'aria-label': 'Kelompok isian', onchange: (e) => { L.set = e.target.value; render(); } }, Object.entries(LK_SET).map(([k, v]) => h('option', { value: k, selected: k === L.set }, v[0]))),
      h('label', { class: 'np-cek2' }, h('input', { type: 'checkbox', checked: L.kurang, onchange: (e) => { L.kurang = e.target.checked; render(); } }), 'Hanya yang belum lengkap')),
    baris.length ? h('div', { class: 'tw' }, h('table', { class: 'lk-tabel' }, h('thead', {}, h('tr', {}, h('th', {}, 'Nama siswa'), kolom.map(k => h('th', { style: 'min-width:' + (LK_LEBAR[k] || 112) + 'px' }, BI_LABEL[k])))), h('tbody', {}, tubuh))) : h('div', { class: 'empty' }, isiKelas.length ? 'Semua siswa di kelas ini sudah lengkap.' : 'Belum ada siswa aktif.'),
    h('div', { class: 'foot' }, 'Tekan Enter untuk turun ke siswa berikutnya. Satu kolom dari Excel bisa ditempel sekaligus. Tulisan abu-abu berasal dari Dapodik.')), bilah);
  segar();
}

/* ---------------- foto, status, tambah, semester ---------------- */
/* Memotong ke 3x4 dan mengecilkan (300x400 JPG) agar hemat penyimpanan. */
async function biFoto34(blob){
  const url = URL.createObjectURL(blob), img = new Image();
  try {
    img.src = url;
    try { await img.decode(); } catch (e){ throw new Error('bukan foto yang dapat dibaca (gunakan JPG atau PNG)'); }
    const c = document.createElement('canvas'); c.width = 300; c.height = 400;
    const g = c.getContext('2d'), k = Math.max(300 / img.width, 400 / img.height);
    g.fillStyle = '#fff'; g.fillRect(0, 0, 300, 400);
    /* Foto yang terlalu tinggi dipotong lebih banyak dari bawah supaya kepala tidak terpotong. */
    g.drawImage(img, (300 - img.width * k) / 2, (400 - img.height * k) * 0.25, img.width * k, img.height * k);
    return c.toDataURL('image/jpeg', 0.82);
  } finally { URL.revokeObjectURL(url); }
}
function biUnggahFoto(s){
  bukaFilePicker({ accept: 'image/jpeg,image/png,image/webp', onSelect: ([f]) => aman(async () => {
    const foto = await biFoto34(f).catch(e => { throw new Error('File ' + e.message + '.'); });
    await biStoreSiswa({ ...s, foto }, 'Foto diperbarui', [], 'Foto disimpan.');
  }, 'Foto gagal disimpan:') });
}
/* Nama file -> siswa: NISN 10 digit di mana pun dalam nama, NISN tanpa nol depan, atau NIS persis. */
function biSiswaDariNama(nama){
  const L = BI.siswa.filter(s => s.status !== 'dibatalkan'), dasar = nama.replace(/\.[^.]+$/, '').trim(), angka = dasar.match(/\d+/g) || [];
  const satu = (f) => { const x = L.filter(f); return x.length === 1 ? x[0] : null; };
  for (const a of angka) if (a.length === 10){ const s = satu(x => x.nisn === a); if (s) return s; }
  for (const a of angka) if (a.length >= 7 && a.length < 10){ const s = satu(x => x.nisn === a.padStart(10, '0')); if (s) return s; }
  return satu(x => x.nis && x.nis === dasar);
}
function biFotoMassal(){
  if (!BI.siswa.length) throw new Error('Buku induk masih kosong. Tarik data dari Dapodik lewat LONTARA dulu.');
  bukaFilePicker({ accept: '.zip,application/zip,image/jpeg,image/png,image/webp', multiple: true, onSelect: (files) => aman(() => biProsesFoto(files), 'Unggah foto gagal:') });
}
async function biProsesFoto(files){
  const daftar = [], catatan = [], gambar = /\.(jpe?g|png|webp)$/i, MAKS = 20 * 1024 * 1024;
  toast('Membaca foto…', false, true);
  for (const f of files){
    if (!/\.zip$/i.test(f.name)){
      if (!gambar.test(f.name)) catatan.push(f.name + ': bukan JPG, PNG, atau WEBP.');
      else if (f.size > MAKS) catatan.push(f.name + ': lebih dari 20 MB.');
      else daftar.push({ nama: f.name, baca: async () => f });
      continue;
    }
    await muatZip();
    let zip; try { zip = await JSZip.loadAsync(f); } catch (e){ throw new Error(/encrypt/i.test(e.message || '') ? f.name + ' memakai kata sandi. Buat ZIP tanpa kata sandi.' : f.name + ' bukan ZIP yang valid.'); }
    for (const z of Object.values(zip.files)){
      const nama = z.name.split(/[\\/]/).pop();
      if (z.dir || !nama || nama.startsWith('.') || /^__MACOSX/.test(z.name) || /^(thumbs\.db|desktop\.ini)$/i.test(nama)) continue;
      if (!gambar.test(nama)) catatan.push(nama + ': bukan JPG, PNG, atau WEBP.');
      else if (z._data && z._data.uncompressedSize > MAKS) catatan.push(nama + ': lebih dari 20 MB.');
      else daftar.push({ nama, baca: () => z.async('blob') });
    }
  }
  if (daftar.length > 2000) throw new Error('Terlalu banyak foto (' + daftar.length + '). Bagi menjadi maksimal 2.000 foto per unggahan.');
  const hasil = [], pakai = new Map();
  for (const [i, d] of daftar.entries()){
    if (i % 10 === 0) toast('Menyiapkan foto ' + (i + 1) + ' dari ' + daftar.length + '…', false, true);
    const s = biSiswaDariNama(d.nama);
    if (!s){ catatan.push(d.nama + ': NISN tidak ditemukan di buku induk.'); continue; }
    if (pakai.has(s.id)){ catatan.push(d.nama + ': ' + s.nama + ' sudah memakai ' + pakai.get(s.id) + '.'); continue; }
    try { hasil.push({ s, nama: d.nama, foto: await biFoto34(await d.baca()) }); pakai.set(s.id, d.nama); }
    catch (e){ catatan.push(d.nama + ': ' + (e.message || 'tidak dapat dibaca') + '.'); }
  }
  tutupToast();
  if (!hasil.length) throw new Error('Tidak ada foto yang cocok. ' + (catatan[0] || '') + ' Beri nama file dengan NISN, misalnya 0123456789.jpg.');
  hasil.sort((a, b) => a.s.kelas.localeCompare(b.s.kelas) || a.s.nama.localeCompare(b.s.nama));
  const lama = hasil.filter(x => x.s.ada_foto).length, ganti = h('input', { type: 'checkbox' }), grid = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:12px' });
  const dipakai = () => hasil.filter(x => ganti.checked || !x.s.ada_foto);
  const sisa = BI.siswa.filter(s => s.status === 'aktif' && !s.ada_foto && !pakai.has(s.id)), jumlah = h('b', {});
  const gambarGrid = () => { jumlah.textContent = String(dipakai().length); grid.replaceChildren(...hasil.map(x => { const lewat = x.s.ada_foto && !ganti.checked; return h('div', { style: 'text-align:center;font-size:12px;line-height:1.35' + (lewat ? ';opacity:.45' : '') },
    h('img', { src: x.foto, alt: 'Foto ' + x.s.nama, loading: 'lazy', style: 'width:90px;height:120px;object-fit:cover;border-radius:8px;border:1px solid var(--line)' }),
    h('div', { style: 'font-weight:600' }, x.s.nama), h('div', { style: 'color:var(--muted)' }, x.s.kelas || '-'), h('div', { style: 'color:var(--muted);overflow-wrap:anywhere' }, x.nama), x.s.ada_foto ? h('div', {}, lewat ? 'Dilewati' : 'Mengganti') : null); })); };
  ganti.onchange = gambarGrid; gambarGrid();
  const m = bukaModal('Periksa Foto Siswa', [
    h('div', { class: 'stats-strip' }, h('span', { class: 'stat-pill' }, 'Akan disimpan ', jumlah), h('span', { class: 'stat-pill' }, 'Sudah punya foto ', h('b', {}, String(lama))), h('span', { class: 'stat-pill' }, 'Tidak dipakai ', h('b', {}, String(catatan.length))), h('span', { class: 'stat-pill' }, 'Siswa aktif tanpa foto setelah ini ', h('b', {}, String(sisa.length)))),
    lama ? h('label', { class: 'msg info', style: 'display:flex;gap:8px;cursor:pointer' }, ganti, h('span', {}, 'Ganti juga foto ' + lama + ' siswa yang sudah punya foto')) : null,
    catatan.length ? h('details', { class: 'msg err', open: catatan.length <= 8 }, h('summary', {}, catatan.length + ' file tidak dipakai'), catatan.map(t => h('div', { style: 'overflow-wrap:anywhere' }, t))) : null,
    sisa.length ? h('details', { style: 'margin-bottom:12px' }, h('summary', { style: 'cursor:pointer' }, 'Lihat siswa aktif yang belum punya foto'), sisa.map(s => h('div', { style: 'font-size:12.5px' }, s.nama + ' — ' + (s.kelas || '-') + ' — ' + (s.nisn || 'tanpa NISN')))) : null, grid],
  [h('button', { type: 'button', onclick: () => m.close() }, 'Batal'), biTombol('primary', 'check', 'Simpan Foto', async () => {
    const kirim = dipakai(); let n = 0;
    if (!kirim.length) throw new Error('Tidak ada foto yang akan disimpan. Centang pilihan ganti bila ingin mengganti foto lama.');
    try {
      for (let i = 0; i < kirim.length; i += 20){
        const b = kirim.slice(i, i + 20);
        toast('Menyimpan foto ' + (i + b.length) + ' dari ' + kirim.length + '…', false, true);
        await biStore().simpan({ siswa: b.map(x => biKirim({ ...x.s, foto: x.foto })), riwayat: b.map(x => ({ siswa_id: x.s.id, aksi: x.s.ada_foto ? 'Foto diganti (massal)' : 'Foto ditambahkan (massal)', perubahan: [] })) });
        n += b.length;
      }
    } catch (e){
      m.close(); await biMuat(); render();
      throw new Error(n + ' dari ' + kirim.length + ' foto tersimpan, lalu terhenti: ' + (e.message || e) + ' Unggah ulang file yang sama; yang sudah tersimpan akan dilewati.');
    }
    await biMuat(); m.close(); render(); toast(n + ' foto siswa disimpan.');
  })], true);
}
function biModalStatus(s){
  const sel = h('select', {}, Object.entries(BI_STATUS).filter(([k]) => k !== 'perlu_konfirmasi' || s.status === k).map(([k, v]) => h('option', { value: k, selected: k === s.status }, v[0])));
  const isi = {}, inp = BI_AKHIR.map(([k, lbl, t]) => { isi[k] = biNilai(s, k); return h('div', {}, h('label', { class: 'f' }, lbl), biInput(k, t, isi[k], v => { isi[k] = v; })); });
  const m = bukaModal('Ubah Status: ' + s.nama, [h('div', { style: 'margin-bottom:12px' }, h('label', { class: 'f' }, 'Status'), sel), h('div', { class: 'grid2' }, inp),
    h('p', { class: 'hint' }, 'Tanggal wajib untuk lulus, pindah, dan keluar. Alasan wajib untuk pindah dan keluar. Pakai Dibatalkan hanya untuk data yang salah input.')],
  [h('button', { type: 'button', onclick: () => m.close() }, 'Batal'), biTombol('primary', 'check', 'Simpan Status', async () => {
    const st = sel.value, akhir = ['lulus', 'pindah', 'keluar'].includes(st);
    if (akhir && !/^\d{4}-\d\d-\d\d$/.test(biIsi('tanggal_akhir', isi.tanggal_akhir))) throw new Error('Tanggal wajib diisi.');
    if (['pindah', 'keluar'].includes(st) && !bersihkan(isi.alasan_akhir)) throw new Error('Alasan wajib diisi.');
    const baru = { ...s, status: st, pelengkap: { ...s.pelengkap } };
    BI_AKHIR.forEach(([k]) => { const t = biIsi(k, isi[k]); if (t && akhir) baru.pelengkap[k] = t; else delete baru.pelengkap[k]; });
    await biStoreSiswa(baru, 'Status diubah', biBeda(s, baru), 'Status ' + s.nama + ' disimpan.', () => m.close());
  })]);
}
function biModalTambah(){
  const isi = {}, f = ['nama', 'nipd', 'nisn', 'jenis_kelamin', 'tempat_lahir', 'tanggal_lahir', 'tanggal_masuk_sekolah'];
  const kelas = h('input', { type: 'text', placeholder: 'KELAS 7' });
  const m = bukaModal('Tambah Siswa Manual', [h('p', { class: 'msg info' }, 'Untuk siswa yang tidak ada di Dapodik. Siswa aktif sebaiknya ditarik dari Dapodik.'),
    h('div', { class: 'grid2' }, f.map(k => { const d = BI_FIELD.find(x => x[0] === k); return h('div', {}, h('label', { class: 'f' }, d[1]), biInput(k, d[2], '', v => { isi[k] = v; })); }), h('div', {}, h('label', { class: 'f' }, 'Kelas'), kelas))],
  [h('button', { type: 'button', onclick: () => m.close() }, 'Batal'), biTombol('primary', 'check', 'Tambah', async () => {
    const s = biSiswaBaru({ kelas: normKelas(kelas.value) });
    if (s.kelas) s.tingkat = deteksiTingkat(s.kelas);
    for (const [k, v] of Object.entries(isi)){ const t = biIsi(k, v); if (t) s.pelengkap[k] = t; }
    biTurunan(s);
    if (!s.nama) throw new Error('Nama siswa wajib diisi.');
    const kembar = BI.siswa.find(x => x.status !== 'dibatalkan' && ((s.nisn && x.nisn === s.nisn) || (normNama(x.nama) === normNama(s.nama) && biNilai(x, 'tanggal_lahir') === biNilai(s, 'tanggal_lahir'))));
    if (kembar) throw new Error('Siswa ini tampaknya sudah ada: ' + kembar.nama + ' (NISN ' + (kembar.nisn || '-') + ').');
    npTolakKembar(s);
    await biStoreSiswa(s, 'Ditambahkan manual', biBeda(null, s), s.nama + ' ditambahkan.', () => m.close());
  })]);
}
function biModalSemester(s, x){
  const p = biInputPeriode(x ? { ta: x.tahun_ajaran, smt: x.semester } : biPeriode());
  if (x){ p.ta.readOnly = true; p.smt.disabled = true; }
  const teks = (v, ph) => h('input', { type: 'text', value: v || '', placeholder: ph || '' }), had = (x && x.kehadiran) || {};
  const kelas = teks(x ? x.kelas : s.kelas), wali = teks(x && x.wali), kep = teks(x && x.keputusan, 'Naik ke kelas 8');
  const [sk, iz, al] = ['sakit', 'izin', 'alpa'].map(k => h('input', { type: 'number', min: 0, value: had[k] || 0 }));
  const tb = h('tbody', {});
  const baris = (n) => { const tr = h('tr', {}); tr.biAsal = n; tr.append(h('td', {}, teks(n.mapel)), h('td', { style: 'width:90px' }, h('input', { type: 'number', min: 0, max: 100, value: n.nilai })), h('td', {}, teks(n.deskripsi)),
    h('td', {}, h('button', { type: 'button', class: 'sm ghost danger', title: 'Hapus baris', onclick: () => tr.remove() }, '×'))); tb.append(tr); };
  (x && x.nilai.length ? x.nilai : BI.mapel.map(m => ({ mapel: m.nama, nilai: '', deskripsi: '' }))).forEach(baris);
  const kotak = (l, el) => h('div', {}, h('label', { class: 'f' }, l), el);
  const m = bukaModal((x ? 'Ubah' : 'Tambah') + ' Semester: ' + s.nama, [
    h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px' }, p.el, kotak('Kelas', kelas), kotak('Wali kelas', wali), kotak('Sakit (hari)', sk), kotak('Izin (hari)', iz), kotak('Alpa (hari)', al), kotak('Keputusan', kep)),
    h('div', { class: 'tpwrap', style: 'max-height:44vh' }, h('table', { class: 'tbl-compact' }, h('thead', {}, h('tr', {}, ['Mata Pelajaran', 'Nilai', 'Capaian', ''].map(t => h('th', {}, t)))), tb)),
    h('button', { type: 'button', class: 'sm', style: 'margin-top:8px', onclick: () => baris({ mapel: '', nilai: '', deskripsi: '' }) }, '+ Mata pelajaran')
  ], [h('button', { type: 'button', onclick: () => m.close() }, 'Batal'), biTombol('primary', 'check', 'Simpan', async () => {
    const { ta, smt } = p.baca();
    if (!x && BI.detail.semester.some(z => z.tahun_ajaran === ta && z.semester === smt)) throw new Error('Semester itu sudah ada. Gunakan tombol Ubah.');
    const nilai = [];
    for (const tr of tb.children){
      const [a, b, c] = [...tr.querySelectorAll('input')].map(i => i.value.trim());
      if (b === '') continue;
      if (!a) throw new Error('Ada nilai tanpa nama mata pelajaran.');
      if (isNaN(+b) || +b < 0 || +b > 100) throw new Error('Nilai ' + a + ' harus 0–100.');
      if (nilai.some(n => normNama(n.mapel) === normNama(a))) throw new Error('Mata pelajaran ' + a + ' tercatat dua kali.');
      nilai.push({ mapel: a, nilai: +b, deskripsi: c });
    }
    const kh = { sakit: Math.max(0, +sk.value || 0), izin: Math.max(0, +iz.value || 0), alpa: Math.max(0, +al.value || 0) };
    const kls = normKelas(kelas.value);
    const baru = { siswa_id: s.id, tahun_ajaran: ta, semester: smt, tingkat: kls ? deteksiTingkat(kls) : null, kelas: kls, wali: bersihkan(wali.value), keputusan: bersihkan(kep.value), nilai, kehadiran: kh, dasar: x ? x.diubah_pada : null };
    const beda = biBedaNilai(x ? x.nilai : [], nilai);
    [['Kelas', 'kelas'], ['Wali kelas', 'wali'], ['Keputusan', 'keputusan']].forEach(([f, k]) => { const l = (x && x[k]) || ''; if (l !== baru[k]) beda.push({ f, l, b: baru[k] }); });
    ['sakit', 'izin', 'alpa'].forEach(k => { if ((+had[k] || 0) !== kh[k]) beda.push({ f: 'Kehadiran ' + k, l: String(had[k] || 0), b: String(kh[k]) }); });
    await biStore().simpan({ semester: [baru], riwayat: [{ siswa_id: s.id, aksi: 'Semester ' + ta + ' / ' + smt + ' diubah', perubahan: beda }] });
    await biMuat(); m.close(); render(); toast('Semester disimpan.');
  })], true);
}
function biBedaNilai(lama, baru){
  const L = new Map(lama.map(n => [normNama(n.mapel), n])), out = [];
  baru.forEach(n => { const a = L.get(normNama(n.mapel)); if (!a || +a.nilai !== +n.nilai) out.push({ f: 'Nilai ' + n.mapel, l: a ? String(a.nilai) : '', b: String(n.nilai) }); L.delete(normNama(n.mapel)); });
  L.forEach(a => out.push({ f: 'Nilai ' + a.mapel, l: String(a.nilai), b: '' }));
  return out;
}
function biGabungNilai(lama, baru){
  const M = new Map(lama.map(n => [normNama(n.mapel), n]));
  baru.forEach(n => { const a = M.get(normNama(n.mapel)); M.set(normNama(n.mapel), { ...n, deskripsi: n.deskripsi || (a && a.deskripsi) || '' }); });
  return [...M.values()];
}

/* ---------------- arsip nilai dari LONTARA V2 ---------------- */
function biCari(nisn, nis, nama, kelas){
  const L = BI.siswa.filter(s => s.status !== 'dibatalkan');
  const satu = (f) => { const x = L.filter(f); return x.length === 1 ? x[0] : null; };
  if (nisn){ const s = satu(s => s.nisn === nisn); if (s) return { s, lewat: 'NISN' }; }
  if (nis){ const s = satu(s => s.nis === nis && (!nama || normNama(s.nama) === normNama(nama))); if (s) return { s, lewat: 'NIS' }; }
  if (nama){
    const cocok = (s) => normNama(s.nama) === normNama(nama) && !(nisn && s.nisn && nisn !== s.nisn);
    const s = (kelas && satu(s => cocok(s) && s.kelas === kelas)) || satu(cocok);
    if (s) return { s, lewat: 'nama' };
  }
  return null;
}
/* Susunan kalimat capaian sama dengan rapor cetak LONTARA V2. */
function biCapaianV2(n){
  const BATAS = 600;
  if (n.teks) return bersihkan(n.teks);
  const potong = (t) => { t = bersihkan(t).replace(/[.;,\s]+$/, '').replace(/^(peserta didik|siswa|murid)\s+(mampu|dapat|bisa)\s+/i, ''); return /^[A-Z][^A-Z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; };
  const gabung = (a) => a.length < 2 ? a.join('') : a.length === 2 ? a.join(' dan ') : a.slice(0, -1).join(', ') + ', dan ' + a[a.length - 1];
  const kalimat = (t, r) => [t.length ? 'Mencapai kompetensi dengan sangat baik dalam hal ' + gabung(t) + '.' : '', r.length ? 'Perlu peningkatan dalam hal ' + gabung(r) + '.' : ''].filter(Boolean).join(' ');
  const t = n.t.map(potong), r = n.r.map(potong), pt = t.slice(0, 1), pr = r.slice(0, 1);
  t.slice(1).forEach(x => { if (kalimat(pt.concat(x), pr).length <= BATAS) pt.push(x); });
  r.slice(1).forEach(x => { if (kalimat(pt, pr.concat(x)).length <= BATAS) pr.push(x); });
  return kalimat(pt, pr);
}
async function biAmbilV2(semester){
  const { data, error } = await sb.rpc('silima_rapor_v2', { p_semester: semester || null });
  if (!error) return data;
  if (/PGRST202|42P01/.test(error.code || '') || /schema cache|does not exist/i.test(error.message || '')) throw new Error('Pengambil nilai belum dipasang. Jalankan nilai_rapor_v2.sql di Supabase, menu SQL Editor.');
  throw error;
}
async function biModalArsip(){
  if (!BI.siswa.length) throw new Error('Buku induk masih kosong. Tarik data dari Dapodik lewat LONTARA dulu.');
  toast('Mengambil nilai dari LONTARA V2…', false, true);
  let D = await biAmbilV2();
  if (!D.semester) throw new Error('LONTARA V2 belum punya data semester. Tarik data di sana dulu.');
  tutupToast();
  const selS = h('select', { id: 'ar-smt' }, D.daftar.map(x => h('option', { value: x, selected: x === D.semester }, x.slice(0, 4) + '/' + (+x.slice(0, 4) + 1) + ', semester ' + x[4])));
  const selK = h('select', { id: 'ar-kls' }), hasil = h('div', { style: 'margin-top:14px' });
  let siap = [];
  const isiKelas = () => selK.replaceChildren(h('option', { value: '' }, 'Semua kelas'), ...D.rombel.map(r => h('option', { value: r.id }, r.nama)));
  const tinjau = () => {
    const ta = D.semester.slice(0, 4) + '/' + (+D.semester.slice(0, 4) + 1), smt = +D.semester[4], baris = [], gagal = [], beda = [], pakai = new Set();
    D.rombel.filter(r => !selK.value || r.id === selK.value).forEach(r => {
      const kelas = normKelas(r.nama);
      r.siswa.forEach(a => {
        const id = BI.siswa.find(s => s.peserta_didik_id === a.pd_id && s.status !== 'dibatalkan'), c = id ? { s: id, lewat: 'Dapodik' } : biCari(bersihkan(a.nisn), '', a.nama, kelas);
        if (!c || pakai.has(c.s.id)){ gagal.push(a.nama); return; }
        pakai.add(c.s.id);
        const isi = a.nilai.filter(n => n.nilai != null), lama = BI.semester.find(x => x.siswa_id === c.s.id && x.tahun_ajaran === ta && x.semester === smt);
        if (lama && lama.kelas && lama.kelas !== kelas) beda.push(a.nama + ' (' + lama.kelas + ')');
        const nilai = isi.map(n => ({ mapel: n.mapel, nilai: n.nilai, deskripsi: biCapaianV2(n) }));
        baris.push({ s: c.s, lewat: c.lewat, kelas, tingkat: r.tingkat, wali: r.wali, nilai, kurang: a.nilai.filter(n => n.nilai == null).map(n => n.mapel), total: a.nilai.length, kehadiran: a.hadir || undefined,
          keputusan: smt === 2 ? { naik: 'Naik ke kelas ' + (r.tingkat + 1), tinggal: 'Tinggal di kelas ' + r.tingkat, lulus: 'Lulus', tidak_lulus: 'Tidak lulus' }[a.keputusan] : '' });
      });
    });
    siap = baris.filter(b => b.nilai.length); const kurang = baris.filter(b => b.kurang.length), nama = baris.filter(b => b.lewat === 'nama');
    hasil.replaceChildren(...[
      h('p', {}, h('b', {}, siap.length + ' siswa siap diarsipkan'), kurang.length ? ', ' + kurang.length + ' di antaranya nilainya belum lengkap.' : '. Semua nilainya lengkap.'),
      kurang.length ? h('p', { class: 'msg info' }, 'Sebaiknya lengkapi dulu di LONTARA V2. Kalau tetap diarsipkan sekarang, tekan Arsipkan Nilai sekali lagi setelah lengkap; nilai yang baru akan ditambahkan.') : null,
      D.terkunci ? null : h('p', { class: 'hint' }, 'Nilai semester ini belum dikunci di LONTARA V2, jadi masih bisa berubah.'),
      gagal.length ? h('p', { class: 'msg err' }, 'Dilewati karena tidak ada di buku induk: ' + gagal.join(', ') + '.') : null,
      nama.length ? h('p', { class: 'msg info' }, 'Dicocokkan lewat nama. Periksa: ' + nama.map(b => b.s.nama).join(', ') + '.') : null,
      beda.length ? h('p', { class: 'msg err' }, 'Kelasnya berbeda dengan riwayat di buku induk: ' + beda.join(', ') + '.') : null,
      baris.length ? tabelSederhana(['Siswa', 'Kelas', 'Nilai terisi', 'Yang belum ada'], baris.map(b => [b.s.nama, b.kelas, b.nilai.length + ' dari ' + b.total, h('span', { class: 'panjang' }, b.kurang.join(', ') || '-')])) : h('p', { class: 'empty' }, 'Tidak ada siswa di kelas ini.')].filter(Boolean));
  };
  selS.onchange = () => aman(async () => { siap = []; hasil.replaceChildren(h('p', { class: 'empty' }, 'Mengambil nilai…')); D = await biAmbilV2(selS.value); isiKelas(); tinjau(); });
  selK.onchange = tinjau; isiKelas();
  const m = bukaModal('Arsipkan Nilai ke Buku Induk', [
    h('p', { class: 'hint', style: 'margin-top:0' }, 'Menyalin nilai, capaian, wali kelas, dan ketidakhadiran dari LONTARA V2. Nilai di LONTARA V2 tidak berubah.'),
    h('div', { class: 'grid2' }, h('div', {}, h('label', { for: 'ar-smt' }, 'Semester'), selS), h('div', {}, h('label', { for: 'ar-kls' }, 'Kelas'), selK)), hasil],
  [h('button', { type: 'button', onclick: () => m.close() }, 'Batal'), biTombol('primary', 'archive', 'Arsipkan Nilai', async () => {
    if (!siap.length) throw new Error('Belum ada nilai yang bisa diarsipkan.');
    const n = await biSimpanNilai(siap, D.semester.slice(0, 4) + '/' + (+D.semester.slice(0, 4) + 1), +D.semester[4], '', 'Nilai diarsipkan dari LONTARA V2');
    m.close(); render(); toast(n ? 'Nilai ' + n + ' siswa sudah masuk buku induk.' : 'Tidak ada perubahan. Nilai di buku induk sudah sama.');
  })], true);
  tinjau();
}
/* daftar: [{ s, nilai:[], kehadiran?, wali?, kelas?, ta?, smt?, tingkat?, ganti? }]. Mapel yang tidak ada di daftar baru
   dipertahankan, kecuali ganti = true. Semua periode disimpan dalam satu transaksi. */
async function biSimpanNilai(daftar, ta, smt, kelas, aksi){
  const lama = new Map((await biStore().semester([...new Set(daftar.map(d => d.s.id))])).map(x => [biKunci(x), x]));
  const semester = [], riwayat = [];
  for (const d0 of daftar){
    const d = { ...d0, nilai: [] };
    d0.nilai.forEach(n => { const mapel = biAlias(n.mapel); if (!d.nilai.some(z => normNama(z.mapel) === normNama(mapel))) d.nilai.push({ ...n, mapel }); });
    const x = { siswa_id: d.s.id, tahun_ajaran: d.ta || ta, semester: d.smt || smt }, l = lama.get(biKunci(x));
    const nilai = biGabungNilai(l && !d.ganti ? l.nilai : [], d.nilai), beda = biBedaNilai(l ? l.nilai : [], nilai);
    const hadir = d.kehadiran && { ...(l ? l.kehadiran : {}), ...d.kehadiran };
    if (hadir) Object.keys(d.kehadiran).forEach(k => { const a = l && l.kehadiran[k]; if (String(a == null ? '' : a) !== String(hadir[k])) beda.push({ f: 'Kehadiran ' + k, l: a == null ? '' : String(a), b: String(hadir[k]) }); });
    if (d.wali && d.wali !== (l && l.wali)) beda.push({ f: 'Wali kelas', l: (l && l.wali) || '', b: d.wali });
    if (d.keputusan && d.keputusan !== (l && l.keputusan)) beda.push({ f: 'Keputusan', l: (l && l.keputusan) || '', b: d.keputusan });
    if (l && !beda.length && JSON.stringify(nilai) === JSON.stringify(l.nilai)) continue;
    const kls = d.kelas || (l && l.kelas) || kelas;
    Object.assign(x, { nilai, kelas: kls, tingkat: d.tingkat || (kls ? deteksiTingkat(kls) : null), dasar: l ? l.diubah_pada : null });
    if (hadir) x.kehadiran = hadir;
    if (d.wali) x.wali = d.wali;
    if (d.keputusan) x.keputusan = d.keputusan;
    semester.push(x); riwayat.push({ siswa_id: d.s.id, aksi: aksi + ' (' + x.tahun_ajaran + ' semester ' + x.semester + ')', perubahan: beda });
  }
  if (semester.length){ await biStore().simpan({ semester, riwayat }); await biMuat(); }
  return new Set(semester.map(x => x.siswa_id)).size;
}

/* ---------------- rapikan nama mapel ---------------- */
const biAlias = (nama) => (BI.pengaturan.mapel_alias || {})[biNorm(nama)] || nama;
const BI_SINGKATAN = {
  pai: 'pendidikan agama islam', 'pai bp': 'pendidikan agama islam', pp: 'pendidikan pancasila', 'p pancasila': 'pendidikan pancasila', 'b indo': 'bahasa indonesia', 'b indonesia': 'bahasa indonesia', bindo: 'bahasa indonesia', bin: 'bahasa indonesia',
  mtk: 'matematika', mat: 'matematika', ipa: 'ilmu pengetahuan alam', ips: 'ilmu pengetahuan sosial', 'b ing': 'bahasa inggris', 'b inggris': 'bahasa inggris', bing: 'bahasa inggris',
  pjok: 'pendidikan jasmani', itk: 'informatika', inf: 'informatika', tik: 'informatika', kka: 'koding dan kecerdasan artifisial', sbdp: 'seni budaya dan prakarya', sbk: 'seni budaya', sr: 'seni rupa', 'b mks': 'muatan lokal bahasa', 'b daerah': 'muatan lokal bahasa'
};
async function biModalMapel(){
  if (!BI.semester.length) throw new Error('Belum ada nilai di buku induk.');
  toast('Membaca nama mapel…', false, true);
  await biMuat(); if (BI.galat) throw BI.galat;
  const data = await biStore().semester(BI.siswa.map(s => s.id)), M = new Map();
  tutupToast();
  data.forEach(x => x.nilai.forEach(n => { let m = M.get(n.mapel); if (!m) M.set(n.mapel, m = { nama: n.mapel, n: 0, per: new Set() }); m.n++; m.per.add(x.tahun_ajaran + ' smt ' + x.semester); }));
  if (!M.size) throw new Error('Belum ada nilai di buku induk.');
  const daftar = [...M.values()].sort((a, b) => a.nama.localeCompare(b.nama)), resmi = new Set(BI.mapel.map(m => biNorm(m.nama)));
  const inti = (t) => biNorm(t.replace(/\([^)]*\)/g, ' ')), bobot = (m) => (resmi.has(biNorm(m.nama)) ? 1e6 : 0) + m.n;
  /* Saran hanya untuk singkatan yang dikenal dan nama yang sama di luar tanda kurung. */
  const saran = (m) => {
    const k = biNorm(m.nama), pj = BI_SINGKATAN[k], sg = BI.mapel.find(x => x.singkat && biNorm(x.singkat) === k);
    const c = daftar.filter(x => x !== m && ((sg && biNorm(x.nama) === biNorm(sg.nama)) || (pj && biNorm(x.nama).startsWith(pj)) || (inti(x.nama) === inti(m.nama) && bobot(x) > bobot(m))));
    return c.length === 1 ? c[0].nama : (c.length ? c.sort((a, b) => bobot(b) - bobot(a))[0].nama : '');
  };
  const pilih = {}, keputusan = {}, disarankan = new Set();
  daftar.forEach(m => { const t = saran(m); if (t){ pilih[m.nama] = t; disarankan.add(m.nama); } });
  const tujuan = (nama) => { const lewat = new Set(); while (pilih[nama]){ if (lewat.has(nama)) throw new Error('Pilihan berputar: ' + [...lewat].join(' → ') + '. Tentukan satu nama tujuan.'); lewat.add(nama); nama = pilih[nama]; } return nama; };
  const siswa = new Map(BI.siswa.map(s => [s.id, s]));
  const hitung = () => {
    const ubah = [], bentrok = []; let pindah = 0;
    for (const x of data){
      const hasil = [], catat = []; let kena = false;
      for (const n of x.nilai){
        const t = tujuan(n.mapel), i = hasil.findIndex(z => normNama(z.mapel) === normNama(t));
        if (t !== n.mapel){ kena = true; pindah++; catat.push({ f: 'Nama mapel', l: n.mapel + ' (' + n.nilai + ')', b: t }); }
        if (i < 0){ hasil.push({ ...n, mapel: t, asal: n.mapel }); continue; }
        kena = true;
        const a = hasil[i];
        if (+a.nilai === +n.nilai){ a.deskripsi = a.deskripsi || n.deskripsi; continue; }
        const id = biKunci(x) + '|' + normNama(t), utama = n.mapel === t ? n : a, lain = utama === n ? a : n;
        const pakai = keputusan[id] === 'lain' ? lain : utama;
        bentrok.push({ id, x, t, utama, lain }); catat.push({ f: 'Nilai ' + t, l: a.asal + ' ' + a.nilai + ' / ' + n.mapel + ' ' + n.nilai, b: String(pakai.nilai) });
        hasil[i] = { ...pakai, mapel: t, asal: pakai.asal || pakai.mapel, deskripsi: pakai.deskripsi || '' };
      }
      if (kena) ubah.push({ x, nilai: hasil.map(({ asal, ...z }) => z), catat });
    }
    return { ubah, bentrok, pindah };
  };
  const tabel = h('div', {}), ring = h('div', { style: 'margin-top:12px' });
  const opsiNama = () => [...new Set([...daftar.map(m => m.nama), ...Object.values(pilih)])].sort((a, b) => a.localeCompare(b));
  const ringkas = () => {
    let H; try { H = hitung(); } catch (e){ ring.replaceChildren(h('p', { class: 'msg err' }, e.message)); return; }
    const unik = [...new Map(H.bentrok.map(b => [b.id, b])).values()];
    ring.replaceChildren(h('div', { class: 'stats-strip' }, h('span', { class: 'stat-pill' }, 'Nama digabung ', h('b', {}, String(Object.keys(pilih).length))), h('span', { class: 'stat-pill' }, 'Nilai dipindahkan ', h('b', {}, String(H.pindah))), h('span', { class: 'stat-pill' }, 'Nilai bentrok ', h('b', {}, String(unik.length)))),
      unik.length ? h('div', {}, h('p', { class: 'msg err' }, 'Siswa berikut punya dua nilai berbeda untuk mapel yang sama di semester yang sama. Pilih nilai yang benar.'),
        tabelSederhana(['Siswa', 'Semester', 'Mapel', 'Nilai yang dipakai'], unik.map(b => [siswa.get(b.x.siswa_id).nama, b.x.tahun_ajaran + ' / ' + b.x.semester, b.t,
          h('select', { 'aria-label': 'Nilai ' + siswa.get(b.x.siswa_id).nama + ' ' + b.t, onchange: (e) => { keputusan[b.id] = e.target.value; ringkas(); } }, h('option', { value: 'utama', selected: keputusan[b.id] !== 'lain' }, b.utama.nilai + ' (dari ' + (b.utama.asal || b.utama.mapel) + ')'), h('option', { value: 'lain', selected: keputusan[b.id] === 'lain' }, b.lain.nilai + ' (dari ' + (b.lain.asal || b.lain.mapel) + ')'))]))) : '');
  };
  const gambar = () => {
    tabel.replaceChildren(tabelSederhana(['Nama mapel tersimpan', 'Dipakai di', 'Gabungkan ke'], daftar.map(m => [h('div', {}, h('b', {}, m.nama), pilih[m.nama] && disarankan.has(m.nama) ? h('span', { class: 'badge tag', style: 'margin-left:6px' }, 'Saran') : null),
      h('span', { class: 'status' }, m.n + ' nilai • ' + [...m.per].sort().join(', ')),
      h('select', { 'aria-label': 'Gabungkan ' + m.nama + ' ke', style: 'min-width:230px', onchange: (e) => {
        let v = e.target.value;
        if (v === '*'){ v = bersihkan(prompt('Nama baru untuk "' + m.nama + '":', m.nama) || ''); if (v === m.nama) v = ''; }
        if (v) pilih[m.nama] = v; else delete pilih[m.nama];
        disarankan.delete(m.nama); gambar();
      } }, h('option', { value: '' }, 'Biarkan'), opsiNama().filter(n => n !== m.nama).map(n => h('option', { value: n, selected: pilih[m.nama] === n }, n)), h('option', { value: '*' }, 'Ketik nama lain…'))])));
    ringkas();
  };
  gambar();
  const m = bukaModal('Rapikan Nama Mapel', [h('p', { class: 'hint', style: 'margin-top:0' }, 'Pilih nama tujuan untuk mapel yang sebenarnya sama. Berlaku untuk semua siswa dan semester, dan diingat untuk impor serta arsip nilai berikutnya. Periksa yang bertanda Saran.'), tabel, ring],
    [h('button', { type: 'button', onclick: () => m.close() }, 'Batal'), biTombol('primary', 'check', 'Gabungkan', async () => {
      const kunci = Object.keys(pilih);
      if (!kunci.length) throw new Error('Belum ada nama yang digabungkan.');
      const H = hitung(), alias = { ...(BI.pengaturan.mapel_alias || {}) };
      kunci.forEach(k => { alias[biNorm(k)] = tujuan(k); });
      Object.keys(alias).forEach(k => { const t = daftar.find(x => x.nama === alias[k] && pilih[x.nama]); if (t) alias[k] = tujuan(t.nama); });
      kunci.forEach(k => { delete alias[biNorm(tujuan(k))]; });
      for (let i = 0; i < H.ubah.length || i === 0; i += 300){
        const b = H.ubah.slice(i, i + 300);
        await biStore().simpan({ semester: b.map(u => ({ siswa_id: u.x.siswa_id, tahun_ajaran: u.x.tahun_ajaran, semester: u.x.semester, tingkat: u.x.tingkat, nilai: u.nilai, dasar: u.x.diubah_pada })),
          riwayat: b.map(u => ({ siswa_id: u.x.siswa_id, aksi: 'Nama mapel dirapikan (' + u.x.tahun_ajaran + ' semester ' + u.x.semester + ')', perubahan: u.catat })), ...(i === 0 ? { pengaturan: { ...BI.pengaturan, mapel_alias: alias } } : {}) });
      }
      await biMuat(); m.close(); render(); toast(H.pindah + ' nilai dirapikan ke ' + new Set(kunci.map(tujuan)).size + ' mapel.');
    })], true);
}

/* ---------------- kelulusan kelas 9 ---------------- */
async function biModalLulus(){
  await biMuat(); if (BI.galat) throw BI.galat;
  const semua = BI.siswa.filter(s => ['aktif', 'perlu_konfirmasi'].includes(s.status) && (s.tingkat || (s.kelas ? deteksiTingkat(s.kelas) : 0)) === 9)
    .sort((a, b) => a.kelas.localeCompare(b.kelas) || a.nama.localeCompare(b.nama));
  if (!semua.length) throw new Error('Tidak ada siswa kelas 9 yang aktif. Tarik data dari Dapodik lewat LONTARA dulu bila kelasnya belum diperbarui.');
  const isiSmt = new Map();
  (await biStore().semester(semua.map(s => s.id))).forEach(x => { if (x.nilai.length) isiSmt.set(x.siswa_id, (isiSmt.get(x.siswa_id) || 0) + 1); });
  const rombel = [...new Set(semua.map(s => s.kelas))], sel = h('select', { 'aria-label': 'Rombel' }, h('option', { value: '' }, 'Semua kelas 9 (' + semua.length + ' siswa)'), rombel.map(k => h('option', { value: k }, k + ' (' + semua.filter(s => s.kelas === k).length + ' siswa)')));
  const tgl = h('input', { type: 'date', 'aria-label': 'Tanggal lulus', style: 'width:100%;padding:9px 12px;border:1px solid var(--line-strong);border-radius:var(--radius-md);background:var(--field);color:var(--ink);font:inherit' });
  const jumlah = h('b', {}), cekSemua = h('input', { type: 'checkbox', 'aria-label': 'Centang semua' }), badan = h('tbody', {});
  const baris = semua.map((s, i) => {
    const b = { s, cek: h('input', { type: 'checkbox', checked: true, 'aria-label': 'Luluskan ' + s.nama }), no: h('input', { type: 'text', value: biNilai(s, 'no_ijazah'), placeholder: 'Boleh menyusul', 'aria-label': 'Nomor ijazah ' + s.nama }) }, n = isiSmt.get(s.id) || 0;
    b.cek.onchange = () => hitung();
    b.tr = h('tr', {}, h('td', { style: 'text-align:center' }, b.cek), h('td', { style: 'font-weight:600' }, s.nama, s.status === 'perlu_konfirmasi' ? h('span', { class: 'sub-muted' }, 'Perlu dikonfirmasi: pastikan bukan pindah') : null), h('td', {}, s.kelas), h('td', {}, s.nisn || '-'), h('td', {}, h('span', { class: 'badge ' + (n >= 6 ? 'ok' : 'warn') }, n + ' dari 6')), h('td', {}, b.no));
    badan.append(b.tr); return b;
  });
  const tampak = () => baris.filter(b => !sel.value || b.s.kelas === sel.value), dipilih = () => tampak().filter(b => b.cek.checked);
  const hitung = () => { const t = tampak(), n = dipilih().length; jumlah.textContent = n + ' dari ' + t.length; cekSemua.checked = n === t.length; cekSemua.indeterminate = n > 0 && n < t.length; };
  sel.onchange = () => { baris.forEach(b => { b.tr.hidden = !!sel.value && b.s.kelas !== sel.value; }); hitung(); };
  cekSemua.onchange = () => { tampak().forEach(b => { b.cek.checked = cekSemua.checked; }); hitung(); };
  hitung();
  const kurang = baris.filter(b => (isiSmt.get(b.s.id) || 0) < 6).length;
  const m = bukaModal('Luluskan Siswa Kelas 9', [h('p', { class: 'hint', style: 'margin-top:0' }, 'Hapus centang siswa yang tidak lulus; statusnya tetap Aktif.'),
    h('div', { class: 'grid2', style: 'margin-bottom:10px' }, h('div', {}, h('label', { class: 'f' }, 'Rombel'), sel), h('div', {}, h('label', { class: 'f' }, 'Tanggal lulus'), tgl)),
    kurang ? h('p', { class: 'msg info' }, kurang + ' siswa belum memiliki nilai 6 semester di buku induk. Tetap bisa diluluskan; nilainya dapat dilengkapi kemudian lewat arsip atau impor leger.') : null,
    h('p', { style: 'margin:0 0 8px' }, 'Akan diluluskan: ', jumlah, ' siswa'),
    h('div', { class: 'tpwrap', style: 'max-height:46vh' }, h('table', { class: 'tbl-compact' }, h('thead', {}, h('tr', {}, h('th', { style: 'text-align:center' }, cekSemua), ['Nama', 'Rombel', 'NISN', 'Semester bernilai', 'Nomor ijazah'].map(t => h('th', {}, t)))), badan))],
    [h('button', { type: 'button', onclick: () => m.close() }, 'Batal'), biTombol('primary', 'award', 'Luluskan yang Dicentang', async () => {
      const pilih = dipilih();
      if (!tgl.value) throw new Error('Tanggal lulus wajib diisi.');
      if (!pilih.length) throw new Error('Belum ada siswa yang dicentang.');
      if (!confirm('Tandai ' + pilih.length + ' siswa ' + (sel.value || 'kelas 9') + ' lulus pada ' + biTglIndo(tgl.value) + '?')) return;
      const siswa = [], riwayat = [];
      pilih.forEach(({ s, no }) => { const n = { ...s, status: 'lulus', pelengkap: { ...s.pelengkap, tanggal_akhir: tgl.value } }; if (bersihkan(no.value)) n.pelengkap.no_ijazah = bersihkan(no.value);
        siswa.push(biKirim(n)); riwayat.push({ siswa_id: s.id, aksi: 'Diluluskan', perubahan: biBeda(s, n) }); });
      await biStore().simpan({ siswa, riwayat });
      await biMuat(); m.close(); render(); toast(pilih.length + ' siswa kelas 9 ditandai lulus.');
    })], true);
}

/* ---------------- impor Excel dengan pemetaan kolom ---------------- */
function biBacaExcel(buf){
  const wb = XLSX.read(buf, { type: 'array', cellDates: false });
  return wb.SheetNames.map(nama => {
    const ws = wb.Sheets[nama], rng = ws['!ref'] ? XLSX.utils.decode_range(ws['!ref']) : null, rows = [];
    if (rng) for (let r = rng.s.r; r <= Math.min(rng.e.r, rng.s.r + 5000); r++){
      const b = [];
      for (let c = rng.s.c; c <= Math.min(rng.e.c, rng.s.c + 120); c++){
        const x = ws[XLSX.utils.encode_cell({ r, c })];
        let v = '';
        if (x && x.v != null && x.t !== 'e'){
          if (x.t === 'n' && x.w && /[\/\-]|[a-z]{3}/i.test(x.w) && !/^-?[\d.,]+(e[+-]?\d+)?%?$/i.test(x.w)){ const d = XLSX.SSF.parse_date_code(x.v); v = d ? d.y + '-' + String(d.m).padStart(2, '0') + '-' + String(d.d).padStart(2, '0') : x.w; }
          else if (x.t === 'n') v = Number.isInteger(x.v) ? (/^0\d+$/.test(x.w || '') ? x.w : x.v.toFixed(0)) : String(x.v);
          else v = bersihkan(String(x.v));
        }
        b.push({ v, angka: !!x && x.t === 'n' });
      }
      rows.push({ no: r + 1, sel: b });
    }
    /* Sel gabungan: isi sel pertamanya dicatat di seluruh kotak (g) agar judul bertingkat terbaca. */
    (rng && ws['!merges'] || []).forEach(m => {
      const asal = rows[m.s.r - rng.s.r] && rows[m.s.r - rng.s.r].sel[m.s.c - rng.s.c];
      if (!asal || !asal.v) return;
      for (let r = m.s.r; r <= m.e.r; r++) for (let c = m.s.c; c <= m.e.c; c++){ const x = rows[r - rng.s.r] && rows[r - rng.s.r].sel[c - rng.s.c]; if (x) x.g = asal.v; }
    });
    return { nama, rows };
  }).filter(s => s.rows.some(r => r.sel.some(c => c.v)));
}
const biNorm = (t) => bersihkan(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const BI_TEBAK = {
  nama: ['nama', 'nama siswa', 'nama lengkap', 'nama peserta didik', 'peserta didik'], nipd: ['nis', 'nipd', 'no induk', 'nomor induk', 'nis lokal'], nisn: ['nisn'], nik: ['nik', 'nik siswa'], no_kk: ['no kk', 'nomor kk', 'no kartu keluarga'],
  jenis_kelamin: ['jk', 'l p', 'lp', 'jenis kelamin', 'kelamin'], agama_id_str: ['agama'], tanggal_lahir: ['tanggal lahir', 'tgl lahir'], alamat_jalan: ['alamat', 'jalan'], desa_kelurahan: ['desa', 'kelurahan', 'desa kelurahan'],
  nama_ayah: ['ayah', 'nama ayah'], nama_ibu: ['ibu', 'nama ibu', 'nama ibu kandung'], nama_wali: ['wali', 'nama wali'], pekerjaan_ayah_id_str: ['pekerjaan ayah'], pekerjaan_ibu_id_str: ['pekerjaan ibu'],
  nomor_telepon_seluler: ['hp', 'no hp', 'nomor hp', 'telepon'], sekolah_asal: ['sekolah asal', 'asal sekolah', 'asal sd'], tanggal_masuk_sekolah: ['tanggal masuk', 'tgl masuk', 'tanggal diterima', 'diterima tanggal'],
  no_ijazah: ['no ijazah', 'nomor ijazah', 'no seri ijazah'], tanggal_akhir: ['tanggal lulus', 'tgl lulus', 'tanggal keluar'], _kelas: ['kelas', 'rombel', 'rombel saat ini', 'nama rombel', 'kelas terakhir'],
  _wali: ['wali kelas'], sakit: ['sakit', 's'], izin: ['izin', 'ijin', 'i'], alpa: ['alpa', 'alpha', 'tanpa keterangan', 'a'], _mapel: ['mapel', 'mata pelajaran', 'nama mapel'], _nilai: ['nilai', 'nilai akhir', 'nilai rapor'], _desk: ['deskripsi', 'capaian', 'capaian kompetensi']
};
/* Menampilkan isi file, meminta arti tiap kolom, lalu memanggil lanjut(baris, peta). */
function biPetakan(judul, buf, sasaran, profilKey, tebakLain, atas, lanjut){
  const lembar = biBacaExcel(buf);
  if (!lembar.length) throw new Error('File Excel kosong.');
  const selL = h('select', {}, lembar.map((l, i) => h('option', { value: i }, l.nama))), inpH = h('input', { type: 'number', min: 1 }), wadah = h('div', { style: 'margin-top:12px' });
  let peta = [], rows = [], hIdx = 0;
  const profil = () => LS.get(profilKey, {});
  const sidik = (hd) => hd.map(biNorm).join('|');
  const gambar = () => {
    const hd = rows[hIdx] ? rows[hIdx].sel.map(c => c.v || c.g || '') : [], simpanan = profil()[sidik(hd)];
    const dipakai = new Set();
    peta = hd.map((t, i) => {
      const n = biNorm(t);
      let k = simpanan ? simpanan[i] : '';
      if (!simpanan && n){
        k = (sasaran.find(([kk, l]) => (BI_TEBAK[kk] || []).includes(n) || biNorm(l) === n) || [''])[0];
        if (!k && tebakLain) k = tebakLain(t, n);
      }
      if (k && !k.startsWith('mapel:') && dipakai.has(k)) k = '';
      if (k && !sasaran.some(x => x[0] === k) && !k.startsWith('mapel:')) k = '';
      dipakai.add(k); return k || '';
    });
    const contoh = rows.slice(hIdx + 1).filter(r => r.sel.some(c => c.v)).slice(0, 3);
    wadah.replaceChildren(simpanan ? h('p', { class: 'msg ok' }, 'Susunan kolom ini pernah dipakai; pilihan sebelumnya diterapkan.') : null || '',
      h('div', { class: 'tpwrap', style: 'max-height:42vh' }, h('table', { class: 'tbl-compact' }, h('thead', {}, h('tr', {}, ['Judul kolom di file', 'Contoh isi', 'Artinya'].map(t => h('th', {}, t)))),
        h('tbody', {}, hd.map((t, i) => (!t && !contoh.some(r => r.sel[i].v)) ? null : h('tr', {}, h('td', {}, t || '(tanpa judul)'), h('td', { class: 'status' }, contoh.map(r => r.sel[i].v).filter(Boolean).join(' | ').slice(0, 70) || '-'),
          h('td', {}, h('select', { 'aria-label': 'Arti kolom ' + (t || i + 1), style: 'min-width:220px', onchange: (e) => { peta[i] = e.target.value; } }, h('option', { value: '' }, '(abaikan)'),
            sasaran.map(([k, l]) => h('option', { value: k, selected: peta[i] === k }, l)), tebakLain && t ? h('option', { value: 'mapel:' + (peta[i].startsWith('mapel:') ? peta[i].slice(6) : t), selected: peta[i].startsWith('mapel:') }, 'Nilai mapel: ' + (peta[i].startsWith('mapel:') ? peta[i].slice(6) : t)) : null))))))));
  };
  const gantiLembar = () => {
    rows = lembar[+selL.value].rows;
    const skor = rows.slice(0, 25).map(r => r.sel.filter(c => c.v && Object.values(BI_TEBAK).some(l => l.includes(biNorm(c.v)))).length);
    hIdx = Math.max(0, skor.indexOf(Math.max(...skor)));
    inpH.value = rows[hIdx].no; gambar();
  };
  selL.onchange = gantiLembar;
  inpH.onchange = () => { const i = rows.findIndex(r => r.no === +inpH.value); if (i >= 0){ hIdx = i; gambar(); } };
  gantiLembar();
  const m = bukaModal(judul, [h('div', { class: 'grid2', style: 'margin-bottom:10px' }, atas || [], h('div', {}, h('label', { class: 'f' }, 'Lembar Excel'), selL), h('div', {}, h('label', { class: 'f' }, 'Judul kolom ada di baris'), inpH)), wadah],
    [h('button', { type: 'button', onclick: () => m.close() }, 'Batal'), biTombol('primary', 'arrow-right', 'Periksa Data', async () => {
      const pakai = peta.filter(k => k), ganda = pakai.find((k, i) => pakai.indexOf(k) !== i);
      if (ganda) throw new Error('Dua kolom memiliki arti yang sama: ' + ((sasaran.find(x => x[0] === ganda) || [0, ganda])[1]) + '.');
      if (!pakai.some(k => ['nama', 'nisn', 'nipd'].includes(k))) throw new Error('Pilih minimal satu kolom Nama, NIS, atau NISN.');
      const data = rows.slice(hIdx + 1).filter(r => r.sel.some(c => c.v)).map(r => { const o = { _no: r.no, _angka: {} }; peta.forEach((k, i) => { if (k && r.sel[i]){ o[k] = r.sel[i].v; o._angka[k] = r.sel[i].angka; } }); return o; })
        .filter(o => o.nama || o.nisn || o.nipd);
      if (!data.length) throw new Error('Tidak ada baris data di bawah judul kolom.');
      data.forEach(o => { if (o.nisn && o._angka.nisn && /^\d{7,9}$/.test(o.nisn)) o.nisn = o.nisn.padStart(10, '0'); });
      if (await lanjut(data, peta) !== false){ const P = profil(); P[sidik(rows[hIdx].sel.map(c => c.v || c.g || ''))] = peta.slice(); LS.set(profilKey, P); m.close(); }
    })], true);
}
async function biImporSiswa(file){
  await loadXlsx();
  const isiFile = biBacaExcel(await file.arrayBuffer());
  if (biBacaLeger(isiFile) || biBacaLegerSemester(isiFile)) throw new Error('Ini file leger nilai. Gunakan tombol Impor Nilai / Leger (Excel).');
  const sas = [...BI_FIELD.map(([k, l]) => [k, l]), ['_kelas', 'Kelas terakhir']];
  biPetakan('Impor Biodata', await file.arrayBuffer(), sas, 'bi_profil_siswa', null, null, (data) => {
    const stAwal = h('select', {}, ['lulus', 'pindah', 'keluar', 'aktif'].map(k => h('option', { value: k }, BI_STATUS[k][0])));
    const masalah = [], terlihat = new Map();
    const baris = data.map(o => {
      const isi = {};
      BI_FIELD.forEach(([k]) => { const t = biIsi(k, o[k]); if (t) isi[k] = t; });
      ['nik', 'no_kk', 'nik_ayah', 'nik_ibu', 'nik_wali'].forEach(k => { if (isi[k] && o._angka[k] && isi[k].length >= 16){ delete isi[k]; masalah.push('Baris ' + o._no + ': ' + BI_LABEL[k] + ' tersimpan sebagai angka di Excel sehingga digit akhirnya tidak dapat dipercaya; dikosongkan.'); } });
      ['tanggal_lahir', 'tanggal_akhir', 'tanggal_masuk_sekolah'].forEach(k => { if (isi[k] && !/^\d{4}-\d\d-\d\d$/.test(isi[k])) masalah.push('Baris ' + o._no + ': ' + BI_LABEL[k] + ' "' + isi[k] + '" tidak dikenali; disimpan sebagai teks.'); });
      if (!isi.nama){ masalah.push('Baris ' + o._no + ': nama kosong, dilewati.'); return null; }
      if (isi.nipd){ const p = BI.siswa.filter(s => s.nis === isi.nipd && s.status !== 'dibatalkan' && !npOrangSama(s, { nama: isi.nama, nisn: isi.nisn })); if (p.length) masalah.push('Baris ' + o._no + ': NIPD ' + isi.nipd + ' sudah dipakai ' + p.map(npKet).join(', ') + '.'); }
      const id = isi.nisn || normNama(isi.nama) + '|' + (isi.tanggal_lahir || '');
      if (terlihat.has(id)){ masalah.push('Baris ' + o._no + ': sama dengan baris ' + terlihat.get(id) + ', dilewati.'); return null; }
      terlihat.set(id, o._no);
      const L = BI.siswa.filter(s => s.status !== 'dibatalkan');
      const pasti = (isi.nisn && L.find(s => s.nisn === isi.nisn)) || null, duga = pasti || L.find(s => normNama(s.nama) === normNama(isi.nama) && !(s.nisn && isi.nisn)) || null;
      const sel = h('select', { 'aria-label': 'Tindakan untuk ' + isi.nama }, duga ? h('option', { value: 'isi', selected: !!pasti }, 'Lengkapi yang kosong') : null, pasti ? null : h('option', { value: 'baru', selected: !duga }, 'Tambah sebagai siswa baru'), h('option', { value: 'lewat', selected: !!duga && !pasti }, 'Lewati'));
      return { o, isi, duga, pasti, sel };
    }).filter(Boolean);
    if (!baris.length) throw new Error('Tidak ada baris yang dapat diimpor. ' + (masalah[0] || ''));
    const ragu = baris.filter(b => b.duga && !b.pasti).length;
    const m = bukaModal('Periksa Sebelum Impor', [
      h('div', { class: 'stats-strip' }, h('span', { class: 'stat-pill' }, 'Baru ', h('b', {}, String(baris.filter(b => !b.duga).length))), h('span', { class: 'stat-pill' }, 'Sudah ada (NISN sama) ', h('b', {}, String(baris.filter(b => b.pasti).length))), h('span', { class: 'stat-pill' }, 'Nama sama, perlu diputuskan ', h('b', {}, String(ragu)))),
      h('div', { style: 'max-width:300px;margin-bottom:10px' }, h('label', { class: 'f' }, 'Status untuk siswa baru'), stAwal),
      masalah.length ? h('details', { class: 'msg err' }, h('summary', {}, masalah.length + ' catatan pada file'), masalah.map(t => h('div', {}, t))) : null,
      tabelSederhana(['Baris', 'Nama di file', 'NISN', 'Sudah ada di buku induk', 'Tindakan'], baris.map(b => [b.o._no, b.isi.nama, b.isi.nisn || '-', b.duga ? b.duga.nama + ' (' + (b.duga.nisn || 'tanpa NISN') + ', ' + BI_STATUS[b.duga.status][0] + ')' : '-', b.sel]))],
    [h('button', { type: 'button', onclick: () => m.close() }, 'Batal'), biTombol('primary', 'check', 'Simpan Impor', async () => {
      const siswa = [], riwayat = [], dipakai = new Set();
      for (const b of baris){
        if (b.sel.value === 'lewat') continue;
        const kls = normKelas(b.o._kelas || '');
        if (b.sel.value === 'isi'){
          if (dipakai.has(b.duga.id)) throw new Error('Dua baris melengkapi siswa yang sama: ' + b.duga.nama + '. Lewati salah satunya.');
          dipakai.add(b.duga.id);
          const n = { ...b.duga, pelengkap: { ...b.duga.pelengkap } };
          for (const [k, v] of Object.entries(b.isi)) if (!biNilai(n, k)) n.pelengkap[k] = v;
          if (!n.kelas && kls){ n.kelas = kls; n.tingkat = deteksiTingkat(kls); }
          biTurunan(n); const beda = biBeda(b.duga, n);
          if (beda.length){ siswa.push(biKirim(n)); riwayat.push({ siswa_id: n.id, aksi: 'Dilengkapi dari Excel', perubahan: beda }); }
        } else {
          const n = biTurunan(biSiswaBaru({ status: stAwal.value, pelengkap: b.isi, kelas: kls, tingkat: kls ? deteksiTingkat(kls) : null }));
          siswa.push(biKirim(n)); riwayat.push({ siswa_id: n.id, aksi: 'Diimpor dari Excel', perubahan: biBeda(null, n) });
        }
      }
      if (!siswa.length) throw new Error('Tidak ada data yang perlu disimpan.');
      await biStore().simpan({ siswa, riwayat });
      m.close(); BI.status = 'ALL'; BI.rinci = BI.akhir = 'ALL'; await biMuat(); render(); toast(siswa.length + ' data siswa disimpan dari Excel.');
    })], true);
  });
}
function biMapel(n){
  const tetap = (BI.pengaturan.mapel_alias || {})[n]; if (tetap) return tetap;
  const alias = { mtk: 'matematika', mat: 'matematika', bindo: 'bahasa indonesia', 'b indonesia': 'bahasa indonesia', 'b indo': 'bahasa indonesia', 'b inggris': 'bahasa inggris', 'b ing': 'bahasa inggris', ipa: 'ilmu pengetahuan alam', ips: 'ilmu pengetahuan sosial' };
  const cari = (x) => { const m = BI.mapel.find(m => biNorm(m.nama) === x || (m.singkat && biNorm(m.singkat) === x)); return m ? m.nama : ''; };
  return cari(n) || cari(alias[n] || n) || (BI.mapel.find(m => alias[n] && biNorm(m.nama).startsWith(alias[n])) || {}).nama || '';
}

/* Periode, kelas, dan daftar singkatan mapel dari kepala/kaki file e-Rapor. */
function biInfoFile(rows){
  let ta = '', smt = 0, kelas = '';
  rows.slice(0, 12).forEach(r => {
    const t = r.sel.map(c => c.v).join(' '), y = t.match(/(20\d{2})\s*\/\s*(20\d{2})/), g = t.match(/\b(GANJIL|GENAP)\b/i);
    if (y && !ta && +y[2] === +y[1] + 1) ta = y[1] + '/' + y[2];
    if (g && !smt) smt = /ganjil/i.test(g[1]) ? 1 : 2;
    const j = r.sel.findIndex(c => /^kelas\s*:?$/i.test(c.v));
    if (j >= 0 && !kelas) kelas = normKelas((r.sel.slice(j + 1).find(c => c.v) || { v: '' }).v.replace(/^\s*:\s*/, ''));
  });
  return { ta, smt, kelas };
}
/* ---------- Leger e-Rapor per semester: singkatan mapel di bawah "MATA PELAJARAN", kepanjangannya di bawah tabel ---------- */
function biBacaLegerSemester(lembar){
  for (const { rows } of lembar){
    const a = rows.slice(0, 30).findIndex(r => r.sel.some(c => /^mata pelajaran$/i.test(c.v)) && r.sel.some(c => BI_TEBAK.nama.includes(biNorm(c.v))));
    if (a < 0) continue;
    const mulai = rows.findIndex((r, i) => i > a && r.sel.some((c, j) => /^\d+$/.test(c.v) && biNorm(rows[a].sel[j].v) === 'no'));
    if (mulai < 0) continue;
    const singkat = {};
    rows.slice(mulai).forEach(r => { const isi = r.sel.filter(c => c.v); const m = isi.length === 1 && isi[0].v.match(/^([^:]{1,15}?)\s*:\s*(.+)$/); if (m) singkat[biNorm(m[1])] = bersihkan(m[2]); });
    const id = {}, kolom = [], hadir = {};
    rows[a].sel.forEach((c, i) => {
      const n = biNorm(c.v || c.g || '');
      if (n === 'no') id.no = i;
      ['nama', 'nisn', 'nipd'].forEach(k => { if (id[k] == null && BI_TEBAK[k].includes(n)) id[k] = i; });
      const bawah = rows.slice(a + 1, mulai).map(r => r.sel[i].v).filter(Boolean);
      if (n === 'mata pelajaran' && bawah.length){ const t = bawah[0], k = biNorm(t); if (/^(rata|rerata|jumlah|jml|total|peringkat|rank)/.test(k)) return; kolom.push({ i, smt: 1, mapel: singkat[k] ? (biMapel(biNorm(singkat[k])) || singkat[k]) : (biMapel(k) || t) }); }
      else bawah.forEach(t => ['sakit', 'izin', 'alpa'].forEach(k => { if (BI_TEBAK[k].includes(biNorm(t))) hadir[k] = i; }));
    });
    if (!kolom.length || id.no == null) continue;
    const siswa = [];
    for (const r of rows.slice(mulai)){
      if (!/^\d+$/.test(r.sel[id.no].v)) break;
      const v = (k) => id[k] == null ? '' : r.sel[id[k]].v;
      let nisn = biIsi('nisn', v('nisn')); if (/^\d{7,9}$/.test(nisn)) nisn = nisn.padStart(10, '0');
      if (v('nama')) siswa.push({ no: r.no, nama: biTeks(v('nama')), nisn, nis: biIsi('nipd', v('nipd')), sel: r.sel });
    }
    if (siswa.length) return { ...biInfoFile(rows), satu: true, kolom, hadir, siswa };
  }
  return null;
}

/* ---------- Leger e-Rapor "SEMESTER 1 S.D 6": baris mapel (sel gabungan), di bawahnya Smt1..Smt6 + rerata ---------- */
function biBacaLeger(lembar){
  const smtDari = (c) => { const m = biNorm(c.v).match(/^(?:smt|sem|smstr|semester) ?([1-6])$/); return m ? +m[1] : 0; };
  for (const { rows } of lembar){
    const h = rows.slice(0, 30).findIndex(r => r.sel.filter(smtDari).length >= 2);
    if (h < 1) continue;
    const kolom = [], id = {};
    rows[h].sel.forEach((c, i) => {
      const atas = rows.slice(Math.max(0, h - 4), h).map(r => r.sel[i].v || r.sel[i].g || '').reverse();
      const smt = smtDari(c);
      if (smt){ const m = atas.find(t => t && !/^mata pelajaran$/i.test(t)); if (m) kolom.push({ i, smt, mapel: biMapel(biNorm(m)) || m }); return; }
      const n = biNorm(c.v || c.g || atas.find(Boolean) || '');
      ['nama', 'nisn', 'nipd'].forEach(k => { if (id[k] == null && BI_TEBAK[k].includes(n)) id[k] = i; });
    });
    if (!kolom.length || (id.nama == null && id.nisn == null)) continue;
    const { kelas } = biInfoFile(rows);
    const ambil = (r, k) => id[k] == null ? '' : r.sel[id[k]].v;
    const siswa = rows.slice(h + 1).map(r => {
      let nisn = biIsi('nisn', ambil(r, 'nisn')); if (/^\d{7,9}$/.test(nisn)) nisn = nisn.padStart(10, '0');
      return { no: r.no, nama: biTeks(ambil(r, 'nama')), nisn, nis: biIsi('nipd', ambil(r, 'nipd')), sel: r.sel };
    }).filter(x => x.nama && (x.nisn || x.nis || kolom.some(k => x.sel[k.i].v !== '')));
    if (siswa.length) return { kelas, kolom, siswa };
  }
  return null;
}
/* Untuk alumni: tahun masuk kelas 7 = tahun lulus dikurangi 3. Dipakai bila lebih dari separuh siswa di file sepakat. */
function biTahunKelas7(list){
  const suara = new Map();
  list.forEach(s => { const t = s.status === 'lulus' && biTahunAkhir(s) ? +biTahunAkhir(s) - 3 : 0; if (t) suara.set(t, (suara.get(t) || 0) + 1); });
  const [t, n] = [...suara].sort((a, b) => b[1] - a[1])[0] || [0, 0];
  return n > list.length / 2 ? t : 0;
}
function biImporLeger(L){
  const masalah = [], lewatNama = [], cocok = [], terpakai = new Set();
  for (const x of L.siswa){
    const c = biCari(x.nisn, x.nis, x.nama, L.kelas);
    if (!c){ masalah.push('Baris ' + x.no + ': ' + x.nama + ' tidak ditemukan di buku induk, dilewati.'); continue; }
    if (terpakai.has(c.s.id)){ masalah.push('Baris ' + x.no + ': ' + c.s.nama + ' muncul dua kali, baris ini dilewati.'); continue; }
    terpakai.add(c.s.id); if (c.lewat === 'nama') lewatNama.push(c.s.nama);
    const smt = {};
    L.kolom.forEach(k => {
      const t = String(x.sel[k.i].v).replace(',', '.').trim(); if (t === '' || t === '-') return;
      if (isNaN(+t) || +t < 0 || +t > 100){ masalah.push('Baris ' + x.no + ': nilai ' + k.mapel + ' Smt ' + k.smt + ' "' + t + '" tidak valid, dilewati.'); return; }
      (smt[k.smt] = smt[k.smt] || []).push({ mapel: k.mapel, nilai: +t, deskripsi: '' });
    });
    let hadir = null;
    Object.entries(L.hadir || {}).forEach(([k, i]) => { const t = x.sel[i].v; if (t === '' || t === '-') return; if (/^\d+$/.test(t)) (hadir = hadir || {})[k] = +t; else masalah.push('Baris ' + x.no + ': ' + k + ' "' + t + '" tidak valid, dilewati.'); });
    cocok.push({ s: c.s, smt, hadir });
  }
  const isi = [1, 2, 3, 4, 5, 6].filter(n => cocok.some(c => c.smt[n] || (L.satu && n === 1 && c.hadir)));
  if (L.satu) cocok.forEach(c => { if (c.hadir && !c.smt[1]) c.smt[1] = []; });
  if (!isi.length) throw new Error('Tidak ada nilai yang dapat diimpor. ' + (masalah[0] || ''));
  const tk = L.kelas ? deteksiTingkat(L.kelas) : 7, thKini = +biPeriode().ta.slice(0, 4), awal = biTahunKelas7(cocok.map(c => c.s)) || thKini - (tk - 7);
  const inp = h('input', { type: 'text', value: L.satu ? L.ta : awal + '/' + (awal + 1), placeholder: '2025/2026', 'aria-label': L.satu ? 'Tahun ajaran nilai' : 'Tahun ajaran saat kelas 7' }), info = h('div', {}), wadah = h('div', { style: 'margin-top:14px' });
  const cek = h('input', { type: 'checkbox' }), cekTeks = h('span', {}), cekBox = h('label', { class: 'msg info', style: 'display:flex;gap:8px;align-items:flex-start;cursor:pointer' }, cek, cekTeks);
  const selS = h('select', { 'aria-label': 'Semester nilai' }, L.smt ? null : h('option', { value: '' }, 'Pilih semester'), [1, 2].map(n => h('option', { value: n, selected: L.smt === n }, n === 1 ? '1 (Ganjil)' : '2 (Genap)')));
  const periode = (n) => { if (L.satu) return { ta: inp.value.trim(), smt: +selS.value, tingkat: tk }; const t = +inp.value.trim().slice(0, 4) + Math.floor((n - 1) / 2); return { ta: t + '/' + (t + 1), smt: n % 2 ? 1 : 2, tingkat: 7 + Math.floor((n - 1) / 2) }; };
  const masuk = cocok.map(c => c.s.tahun_masuk).filter(Boolean);
  let lamaRinci = null;
  const gambar = () => {
    info.replaceChildren(); wadah.replaceChildren(); cekBox.style.display = 'none'; cek.checked = false;
    if (!biTaValid(inp.value.trim())){ info.append(h('p', { class: 'msg err' }, 'Tahun ajaran harus berformat 2026/2027.')); return; }
    if (L.satu && !selS.value){ info.append(h('p', { class: 'msg err' }, 'Semester tidak tertulis di file. Pilih semester nilai ini.')); return; }
    if (L.satu && L.ta && (L.ta !== inp.value.trim() || L.smt && L.smt !== +selS.value)) info.append(h('p', { class: 'msg err' }, 'Berbeda dengan judul file: ' + L.ta + (L.smt ? ' semester ' + L.smt : '') + '.'));
    const beda = masuk.filter(t => t !== +inp.value.trim().slice(0, 4) - (L.satu ? tk - 7 : 0)).length;
    if (masuk.length && beda > masuk.length / 2) info.append(h('p', { class: 'msg err' }, beda + ' dari ' + masuk.length + ' siswa tercatat masuk pada tahun yang tidak sesuai. Periksa tahun ajarannya.'));
    const mapelFile = new Set(L.kolom.map(k => normNama(k.mapel))), sisa = new Set();
    isi.forEach(n => { const p = periode(n); cocok.filter(c => c.smt[n]).forEach(c => ((lamaRinci.get(biKunci({ siswa_id: c.s.id, tahun_ajaran: p.ta, semester: p.smt })) || {}).nilai || []).forEach(x => { if (!mapelFile.has(normNama(x.mapel))) sisa.add(x.mapel); })); });
    if (sisa.size){
      cekBox.style.display = 'flex'; cek.checked = [...sisa].every(m => /^(smt|sem|semester|rerata|rata|mata pelajaran|nama|nisn?|no)\b|^smt\d|^\d+$/i.test(m));
      cekTeks.textContent = 'Hapus mapel yang tersimpan sebelumnya tetapi tidak ada di file ini: ' + [...sisa].join(', ') + '. Centang bila itu sisa impor yang salah.';
    }
    isi.forEach(n => {
      const p = periode(n), ada = cocok.filter(c => c.smt[n]), mapel = [...new Set(L.kolom.filter(k => k.smt === n).map(k => k.mapel))].filter(m => ada.some(c => c.smt[n].some(x => x.mapel === m)));
      wadah.append(h('details', { open: n === isi[isi.length - 1], style: 'margin-bottom:12px' }, h('summary', { style: 'cursor:pointer;font-weight:600' }, (L.satu ? (L.kelas || 'Nilai') : 'Smt' + n) + ' → ' + p.ta + ' semester ' + p.smt + ' (' + ada.length + ' siswa, ' + mapel.length + ' mapel)'),
        h('div', { style: 'margin-top:8px' }, tabelSederhana(['Siswa', ...mapel, ...(L.satu ? Object.keys(L.hadir) : [])], ada.map(c => [c.s.nama, ...mapel.map(m => { const x = c.smt[n].find(z => z.mapel === m); return x ? x.nilai : '-'; }), ...(L.satu ? Object.keys(L.hadir).map(k => c.hadir && c.hadir[k] != null ? c.hadir[k] : '-') : [])])))));
    });
  };
  inp.oninput = gambar; selS.onchange = gambar;
  const m = bukaModal('Impor Leger e-Rapor' + (L.kelas ? ': ' + L.kelas : ''), [
    h('div', { class: 'stats-strip' }, h('span', { class: 'stat-pill' }, 'Siswa cocok ', h('b', {}, cocok.length + ' dari ' + L.siswa.length)), h('span', { class: 'stat-pill' }, 'Mapel ', h('b', {}, String(new Set(L.kolom.map(k => k.mapel)).size))), L.satu ? null : h('span', { class: 'stat-pill' }, 'Semester terisi ', h('b', {}, isi.map(n => 'Smt' + n).join(', ')))),
    L.satu ? h('div', { class: 'grid2' }, h('div', {}, h('label', { class: 'f' }, 'Tahun ajaran nilai'), inp), h('div', {}, h('label', { class: 'f' }, 'Semester nilai'), selS))
      : h('div', { style: 'max-width:320px' }, h('label', { class: 'f' }, 'Tahun ajaran saat kelas 7 (Smt1)'), inp),
    h('p', { class: 'hint', style: 'margin-bottom:10px' }, (L.satu ? (L.ta && L.smt ? 'Tahun ajaran dan semester dibaca dari judul file. ' : '') + 'Kelas adalah kelas siswa pada semester itu, bukan kelas sekarang. Cocokkan' : 'Smt1–2 = kelas 7, Smt3–4 = kelas 8, Smt5–6 = kelas 9. Kolom rerata tidak diimpor. Cocokkan') + ' tabel di bawah dengan file Anda sebelum menyimpan.'),
    info, cekBox,
    masalah.length ? h('details', { class: 'msg err', open: true }, h('summary', {}, masalah.length + ' catatan pada file'), masalah.map(t => h('div', {}, t))) : null,
    lewatNama.length ? h('p', { class: 'msg info' }, 'Dicocokkan lewat nama saja. Periksa: ' + lewatNama.join(', ')) : null, wadah],
  [h('button', { type: 'button', onclick: () => m.close() }, 'Batal'), biTombol('primary', 'check', 'Simpan Nilai', async () => {
    if (!lamaRinci) throw new Error('Data lama masih dimuat. Coba lagi sebentar.');
    if (!biTaValid(inp.value.trim())) throw new Error('Tahun ajaran harus berformat 2026/2027.');
    if (L.satu && !selS.value) throw new Error('Pilih semester nilai ini.');
    const mapelFile = new Set(L.kolom.map(k => normNama(k.mapel))), daftar = [];
    cocok.forEach(c => isi.forEach(n => {
      if (!c.smt[n]) return;
      const p = periode(n), l = lamaRinci.get(biKunci({ siswa_id: c.s.id, tahun_ajaran: p.ta, semester: p.smt })), nilai = c.smt[n].slice();
      /* Saat membersihkan, mapel sah yang kebetulan kosong di file dan capaian lama tetap dipertahankan. */
      if (cek.checked && l) l.nilai.forEach(x => { const i = nilai.findIndex(z => normNama(z.mapel) === normNama(x.mapel)); if (i >= 0) nilai[i] = { ...nilai[i], deskripsi: x.deskripsi || '' }; else if (mapelFile.has(normNama(x.mapel))) nilai.push(x); });
      daftar.push({ s: c.s, nilai, ...(c.hadir ? { kehadiran: c.hadir } : {}), ...p, kelas: p.tingkat === tk ? L.kelas : '', ganti: cek.checked });
    }));
    const n = await biSimpanNilai(daftar, '', 0, '', 'Nilai diimpor dari leger e-Rapor');
    m.close(); render(); toast(n ? 'Nilai ' + n + ' siswa disimpan dari leger.' : 'Tidak ada perubahan nilai.');
  })], true);
  info.append(h('p', { class: 'hint' }, 'Memuat nilai yang sudah tersimpan…'));
  biStore().semester(cocok.map(c => c.s.id)).then(d => { lamaRinci = new Map(d.map(x => [biKunci(x), x])); gambar(); }).catch(e => { m.close(); toast('Impor gagal: ' + (e.message || e), true); });
}
async function biImporNilai(file){
  await loadXlsx();
  if (!BI.siswa.length) throw new Error('Buku induk masih kosong. Tambahkan siswanya dulu.');
  const buf = await file.arrayBuffer(), isi = biBacaExcel(buf), leger = biBacaLeger(isi) || biBacaLegerSemester(isi);
  if (leger) return biImporLeger(leger);
  const f = isi.length ? biInfoFile(isi[0].rows) : {}, kini = biPeriode();
  const p = biInputPeriode({ ta: f.ta || kini.ta, smt: f.smt || kini.smt }), kelas = h('input', { type: 'text', value: f.kelas || '', placeholder: 'KELAS 7 (jika tidak ada di file)' });
  const sas = [['nama', 'Nama siswa'], ['nisn', 'NISN'], ['nipd', 'NIS'], ['_kelas', 'Kelas'], ['_wali', 'Wali kelas'], ['sakit', 'Sakit (hari)'], ['izin', 'Izin (hari)'], ['alpa', 'Alpa (hari)'],
    ['_mapel', 'Nama mapel (satu baris per mapel)'], ['_nilai', 'Nilai (satu baris per mapel)'], ['_desk', 'Deskripsi (satu baris per mapel)']];
  biPetakan('Impor Nilai Lama', buf, sas, 'bi_profil_nilai', (t, n) => { const m = biMapel(n); return m ? 'mapel:' + m : ''; }, [...p.el, h('div', {}, h('label', { class: 'f' }, 'Kelas'), kelas)], (data, peta) => {
    const { ta, smt } = p.baca(), panjang = peta.includes('_mapel') && peta.includes('_nilai'), kolom = peta.filter(k => k.startsWith('mapel:'));
    if (!panjang && !kolom.length && !peta.some(k => ['sakit', 'izin', 'alpa'].includes(k))) throw new Error('Belum ada kolom yang diartikan sebagai nilai mapel.');
    if (panjang && kolom.length) throw new Error('Pilih salah satu: satu kolom per mapel, atau satu baris per mapel.');
    const M = new Map(), masalah = [], nama = [];
    for (const o of data){
      const c = biCari(biIsi('nisn', o.nisn), biIsi('nipd', o.nipd), biTeks(o.nama), normKelas(o._kelas || kelas.value));
      if (!c){ masalah.push('Baris ' + o._no + ': ' + (o.nama || o.nisn || o.nipd) + ' tidak ditemukan di buku induk, dilewati.'); continue; }
      let d = M.get(c.s.id);
      if (d && !panjang){ masalah.push('Baris ' + o._no + ': ' + c.s.nama + ' muncul dua kali, baris ini dilewati.'); continue; }
      if (!d){ d = { s: c.s, nilai: [], kelas: normKelas(o._kelas || kelas.value) }; M.set(c.s.id, d); if (c.lewat === 'nama') nama.push(c.s.nama); }
      const tambah = (mapel, v, desk) => {
        const t = String(v == null ? '' : v).replace(',', '.').trim(); if (t === '' || t === '-') return;
        if (isNaN(+t) || +t < 0 || +t > 100){ masalah.push('Baris ' + o._no + ': nilai ' + mapel + ' "' + v + '" tidak valid, dilewati.'); return; }
        if (d.nilai.some(n => normNama(n.mapel) === normNama(mapel))){ masalah.push('Baris ' + o._no + ': ' + mapel + ' untuk ' + c.s.nama + ' tercatat dua kali, dilewati.'); return; }
        d.nilai.push({ mapel, nilai: +t, deskripsi: biTeks(desk) });
      };
      if (panjang){ if (biTeks(o._mapel)) tambah(biMapel(biNorm(o._mapel)) || biTeks(o._mapel), o._nilai, o._desk); }
      else kolom.forEach(k => tambah(k.slice(6), o[k]));
      ['sakit', 'izin', 'alpa'].forEach(k => { if (/^\d+$/.test(o[k] || '')){ d.kehadiran = d.kehadiran || {}; d.kehadiran[k] = +o[k]; } });
      if (biTeks(o._wali)) d.wali = biTeks(o._wali);
    }
    const daftar = [...M.values()].filter(d => d.nilai.length || d.kehadiran);
    if (!daftar.length) throw new Error('Tidak ada nilai yang dapat diimpor. ' + (masalah[0] || ''));
    const m = bukaModal('Periksa Nilai: ' + ta + ' Semester ' + smt, [
      masalah.length ? h('details', { class: 'msg err', open: true }, h('summary', {}, masalah.length + ' catatan pada file'), masalah.map(t => h('div', {}, t))) : null,
      nama.length ? h('p', { class: 'msg info' }, 'Dicocokkan lewat nama saja. Periksa: ' + nama.join(', ')) : null,
      tabelSederhana(['Siswa', 'Kelas', 'Nilai'], daftar.map(d => [d.s.nama, d.kelas || '-', d.nilai.map(n => n.mapel + ' ' + n.nilai).join(', ') || 'Kehadiran saja']))],
    [h('button', { type: 'button', onclick: () => m.close() }, 'Batal'), biTombol('primary', 'check', 'Simpan Nilai', async () => {
      const n = await biSimpanNilai(daftar, ta, smt, '', 'Nilai diimpor dari Excel');
      m.close(); render(); toast(n ? 'Nilai ' + n + ' siswa disimpan.' : 'Tidak ada perubahan nilai.');
    })], true);
  });
}

/* ---------------- pengaturan, ekspor, cadangan ---------------- */
const BI_KOP = [
  ['baris1', 'Baris 1 (pemerintah daerah)', 'PEMERINTAH KABUPATEN …'], ['baris2', 'Baris 2 (dinas)', 'DINAS PENDIDIKAN …'], ['nama_sekolah', 'Nama sekolah'], ['npsn', 'NPSN'], ['nss', 'NSS'],
  ['alamat', 'Alamat', 'Jalan, desa, kecamatan'], ['kabupaten', 'Kabupaten/Kota'], ['provinsi', 'Provinsi'], ['kode_pos', 'Kode pos'], ['telepon', 'Telepon'], ['email', 'Email'], ['website', 'Website']
];
const BI_TTD = [['jabatan', 'Jabatan penanda tangan', 'Kepala Sekolah'], ['kepala', 'Nama kepala sekolah beserta gelar'], ['nip', 'NIP kepala sekolah'], ['tempat_ttd', 'Tempat tanda tangan', 'Rumbia']];
/* Dipakai selama barisnya belum pernah diisi; bila sengaja dikosongkan, baris tidak dicetak. */
const BI_KOP_AWAL = { baris1: 'PEMERINTAH KABUPATEN JENEPONTO', baris2: 'DINAS PENDIDIKAN DAN KEBUDAYAAN' };
const biKopKurang = (P) => [['nama_sekolah', 'nama sekolah'], ['alamat', 'alamat'], ['kepala', 'nama kepala sekolah'], ['nip', 'NIP kepala sekolah']].filter(([k]) => !P[k]).map(x => x[1]);
const biLogoSah = (t) => /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(t || '');
/* Urutan: pemerintah daerah, dinas, nama sekolah (ketiganya 14pt tebal), alamat, lalu satu baris kecil NPSN & kontak. */
function biKopHtml(asal){
  const P = { ...BI_KOP_AWAL, ...asal }, e = (k) => biEsc(P[k]);
  const logo = (k) => '<span class="lg">' + (biLogoSah(P[k]) ? '<img src="' + P[k] + '" alt="">' : '') + '</span>', ada = biLogoSah(P.logo_kiri) || biLogoSah(P.logo_kanan);
  const alamat = [e('alamat'), e('kabupaten') || (P.alamat ? '' : 'Kabupaten Jeneponto'), e('provinsi'), P.kode_pos && 'Kode Pos ' + e('kode_pos')].filter(Boolean).join(', ');
  const kontak = [P.npsn && 'NPSN ' + e('npsn'), P.nss && 'NSS ' + e('nss'), P.telepon && 'Telp. ' + e('telepon'), e('email'), e('website')].filter(Boolean).join(' • ');
  return '<div class="kop' + (ada ? ' kl' : '') + '">' + (ada ? logo('logo_kiri') : '') + '<div class="kt">' + (P.baris1 ? '<div class="k1">' + e('baris1') + '</div>' : '') + (P.baris2 ? '<div class="k1">' + e('baris2') + '</div>' : '') +
    '<b>' + (e('nama_sekolah') || 'UPT SMP Negeri Satap 5 Rumbia') + '</b>' + (alamat ? '<div>' + alamat + '</div>' : '') + (kontak ? '<div class="k3">' + kontak + '</div>' : '') + '</div>' + (ada ? logo('logo_kanan') : '') + '</div>';
}
async function biBacaLogo(f){
  const url = URL.createObjectURL(f), img = new Image();
  try {
    img.src = url; try { await img.decode(); } catch (e){ throw new Error('Logo tidak dapat dibaca. Gunakan PNG atau JPG.'); }
    const k = Math.min(1, 260 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  } finally { URL.revokeObjectURL(url); }
}
function biModalPengaturan(){
  const P = { ...BI_KOP_AWAL, ...BI.pengaturan }, masukan = {};
  const fr = h('iframe', { title: 'Pratinjau kop', style: 'width:100%;height:178px;border:1px solid var(--line);border-radius:8px;background:#fff' });
  const lihat = () => { fr.srcdoc = '<!doctype html><meta charset="utf-8"><style>' + BI_CSS + 'body{background:#fff!important;padding:12px 18px!important}.t{text-align:right;font-size:9.5pt}</style>' + biKopHtml(P) +
    '<div class="t">' + (biEsc(P.jabatan) || 'Kepala Sekolah') + ': <b>' + (biEsc(P.kepala) || '(belum diisi)') + '</b> — NIP ' + (biEsc(P.nip) || '(belum diisi)') + '</div>'; };
  const kotak = ([k, l, ph]) => { const i = masukan[k] = h('input', { type: 'text', 'aria-label': l, value: P[k] || '', placeholder: ph || '', oninput: (e) => { P[k] = bersihkan(e.target.value); lihat(); } });
    return h('div', {}, h('label', { class: 'f' }, l), i); };
  const logo = (k, l) => { const w = h('div', {}), isi = () => { w.replaceChildren(h('label', { class: 'f' }, l), h('div', { class: 'row' }, biLogoSah(P[k]) ? h('img', { src: P[k], alt: l, style: 'height:48px;max-width:70px;object-fit:contain' }) : h('span', { class: 'status' }, 'Belum ada'),
      h('button', { type: 'button', class: 'sm', 'aria-label': 'Unggah ' + l, onclick: () => bukaFilePicker({ accept: 'image/png,image/jpeg,image/webp', onSelect: ([f]) => aman(async () => { P[k] = await biBacaLogo(f); isi(); lihat(); }) }) }, P[k] ? 'Ganti' : 'Unggah'),
      P[k] ? h('button', { type: 'button', class: 'sm ghost danger', onclick: () => { delete P[k]; isi(); lihat(); } }, 'Hapus') : null)); }; isi(); return w; };
  const judul = (t) => h('h2', { style: 'font-size:14px;margin:16px 0 8px' }, t);
  const m = bukaModal('Kop dan Kepala Sekolah', [
    h('p', { class: 'hint', style: 'margin:0 0 10px' }, 'Dipakai di lembar cetak buku induk.'),
    fr, judul('Kepala sekolah'), h('div', { class: 'grid2' }, BI_TTD.map(kotak)), judul('Kop sekolah'), h('div', { class: 'grid2' }, BI_KOP.map(kotak)), judul('Logo'), h('div', { class: 'grid2' }, logo('logo_kiri', 'Logo kiri (kabupaten)'), logo('logo_kanan', 'Logo kanan (sekolah)'))],
    [h('button', { type: 'button', onclick: () => m.close() }, 'Batal'), biTombol('primary', 'check', 'Simpan', async () => {
      const nip = (P.nip || '').replace(/\s/g, '');
      if (/^\d+$/.test(nip) && nip.length !== 18 && !confirm('NIP biasanya 18 digit, yang diisi ' + nip.length + ' digit. Tetap simpan?')) return;
      await biSimpan({ pengaturan: P }, 'Kop dan kepala sekolah disimpan.'); m.close();
    })], true);
  lihat();
}
async function biEkspor(list){
  await loadXlsx();
  if (!list.length) throw new Error('Tidak ada siswa untuk diekspor.');
  const rows = list.map((s, i) => { const o = { No: i + 1, Status: BI_STATUS[s.status][0], Kelas: s.kelas }; BI_FIELD.forEach(([k, l]) => { o[l] = biNilai(s, k); }); return o; });
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Buku Induk');
  XLSX.writeFile(wb, 'buku_induk_' + biHariIni() + '.xlsx');
  toast(rows.length + ' siswa diekspor. File memuat NIK; simpan dengan aman.');
}
async function biCadangkan(){
  await biMuat(); if (BI.galat) throw BI.galat;
  const ids = BI.siswa.map(s => s.id), [foto, semester, riwayat] = [await biStore().foto(ids), await biStore().semester(ids), await biStore().semuaRiwayat()];
  const data = { jenis: 'buku_induk', versi: 1, waktu: new Date().toISOString(), siswa: BI.siswa.map(s => ({ ...s, foto: foto[s.id] || null })), semester, riwayat, pengaturan: BI.pengaturan };
  const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })), download: 'cadangan_buku_induk_' + biHariIni() + '.json' });
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  toast('Cadangan ' + data.siswa.length + ' siswa diunduh. Simpan di perangkat lain dengan aman.');
}
function biPulihkan(){
  bukaFilePicker({ accept: '.json,application/json', onSelect: ([f]) => aman(async () => {
    let d; try { d = JSON.parse(await f.text()); } catch (e){ throw new Error('File bukan cadangan yang valid.'); }
    if (!d || d.jenis !== 'buku_induk' || !Array.isArray(d.siswa) || !Array.isArray(d.semester)) throw new Error('File ini bukan cadangan buku induk.');
    if (!confirm('Pulihkan ' + d.siswa.length + ' siswa dari cadangan ' + new Date(d.waktu).toLocaleString('id-ID') + '? Data siswa yang sama akan diganti dengan isi cadangan. Siswa yang tidak ada di cadangan tidak berubah.')) return;
    const smt = new Map(); d.semester.forEach(x => { const { diubah_pada, ...y } = x; smt.set(x.siswa_id, [...(smt.get(x.siswa_id) || []), y]); });
    for (let i = 0; i < d.siswa.length; i += 50){
      const b = d.siswa.slice(i, i + 50);
      toast('Memulihkan ' + (i + b.length) + ' dari ' + d.siswa.length + '…', false, true);
      await biStore().simpan({ siswa: b.map(s => { const o = biKirim({ foto: null, ...s }); delete o.dasar; return o; }), semester: b.flatMap(s => smt.get(s.id) || []), riwayat: b.map(s => ({ siswa_id: s.id, aksi: 'Dipulihkan dari cadangan', perubahan: [] })) });
    }
    await biSimpan(d.pengaturan ? { pengaturan: { ...d.pengaturan, nipd_pesan: npPesan().length ? npPesan() : (d.pengaturan.nipd_pesan || []) } } : {}, 'Buku induk dipulihkan.');
  }, 'Pemulihan gagal:') });
}

/* ---------------- lembar cetak A4 ---------------- */
const BI_CSS = `@page{size:A4;margin:10mm 14mm}*{box-sizing:border-box}body{margin:0;font:10.5pt/1.24 Arial,Helvetica,sans-serif;color:#000;background:#fff}
.lembar{page-break-after:always;break-after:page}.lembar:last-child{page-break-after:auto;break-after:auto}
.kop{text-align:center;border-bottom:3px double #000;padding-bottom:4px;margin-bottom:5px}.kop b{font-size:14pt;text-transform:uppercase}.kop div{font-size:9.5pt}.kop .k1{font-size:14pt;font-weight:700;line-height:1.2;text-transform:uppercase}.kop .k3{font-size:8.5pt}.kop b{display:block;line-height:1.2}.kop.kl{display:grid;grid-template-columns:22mm 1fr 22mm;align-items:center}.lg img{max-width:20mm;max-height:22mm}
h1{font-size:12.5pt;text-align:center;margin:4px 0 1px}.no{text-align:center;margin-bottom:4px}h2{font-size:10.5pt;margin:6px 0 2px;background:#eee;padding:2px 6px;-webkit-print-color-adjust:exact;print-color-adjust:exact;break-after:avoid}
.dua{display:grid;grid-template-columns:1fr 1fr;column-gap:18px}.dua div{display:grid;grid-template-columns:42% 58%;break-inside:avoid;padding:.6px 0}.dua .p{grid-column:1/-1;grid-template-columns:21% 79%}
.dua span:last-child{overflow-wrap:anywhere}.dua span:last-child:before{content:": "}
.atas{display:grid;grid-template-columns:1fr 30mm;gap:10px}.atas .dua{grid-template-columns:1fr}.foto{width:30mm;height:40mm;border:1px solid #000;display:grid;place-items:center;font-size:9pt;margin-top:9px}.foto img{width:100%;height:100%;object-fit:cover}
table{width:100%;border-collapse:collapse;font-size:9.5pt}th,td{border:1px solid #000;padding:2.5px 4px}th{background:#eee;-webkit-print-color-adjust:exact;print-color-adjust:exact}td.a{text-align:center}tr{break-inside:avoid}
.ttd{width:72mm;margin:18px 0 0 auto;break-inside:avoid}.ttd p{margin:0}.ttd .j{height:20mm}
@media screen{body{background:#dde3ea;padding:14px}.lembar{background:#fff;max-width:210mm;margin:0 auto 14px;padding:12mm 14mm;box-shadow:0 2px 10px #0003}}`;
function biLembar(s, smt, foto, P){
  const v = (k) => { const t = biNilai(s, k); if (k === 'jenis_kelamin') return t === 'L' ? 'Laki-laki' : (t === 'P' ? 'Perempuan' : ''); return /^tanggal_/.test(k) ? biTglIndo(t) : t; };
  const grup = (f, p) => '<div class="dua">' + f.filter(x => x[0] !== 'waktu_tempuh').map(([k, l, t]) => '<div' + (t === 'area' || k === 'alamat_jalan' ? ' class="p"' : '') + '><span>' + biEsc(l) + '</span><span>' + (biEsc(v(k)) || '-') + '</span></div>').join('') + '</div>';
  const kop = biKopHtml(P);
  const mapel = new Map(); smt.forEach((x, i) => x.nilai.forEach(n => { const k = normNama(n.mapel); if (!mapel.has(k)) mapel.set(k, { nama: n.mapel, v: {} }); mapel.get(k).v[i] = n.nilai; }));
  const rata = smt.map(x => x.nilai.length ? (x.nilai.reduce((t, n) => t + +n.nilai, 0) / x.nilai.length).toFixed(1).replace('.', ',') : '-');
  const br = (l, f) => '<tr><td></td><td>' + l + '</td>' + smt.map((x, i) => '<td class="a">' + biEsc(f(x, i)) + '</td>').join('') + '</tr>';
  const nilai = smt.length ? '<table><thead><tr><th style="width:8mm">No</th><th>Mata Pelajaran</th>' + smt.map(x => '<th>' + biEsc(x.kelas || '-') + '<br>Smt ' + x.semester + '<br>' + biEsc(x.tahun_ajaran) + '</th>').join('') + '</tr></thead><tbody>' +
    [...mapel.values()].map((m, i) => '<tr><td class="a">' + (i + 1) + '</td><td>' + biEsc(m.nama) + '</td>' + smt.map((x, j) => '<td class="a">' + (m.v[j] == null ? '-' : biEsc(String(m.v[j]).replace('.', ','))) + '</td>').join('') + '</tr>').join('') +
    br('<b>Rata-rata</b>', (x, i) => rata[i]) + ['sakit', 'izin', 'alpa'].map(k => br(k[0].toUpperCase() + k.slice(1) + ' (hari)', x => x.kehadiran[k] == null ? '-' : x.kehadiran[k])).join('') + br('Wali kelas', x => x.wali || '-') + br('Keputusan', x => x.keputusan || '-') + '</tbody></table>' : '<p>Belum ada riwayat kelas.</p>';
  const akhir = ['lulus', 'pindah', 'keluar'].includes(s.status);
  const [A, ...lain] = BI_BAGIAN.slice(0, 6), foto2 = foto && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(foto) ? '<img src="' + foto + '" alt="">' : 'Foto 3×4';
  return '<section class="lembar">' + kop + '<h1>LEMBAR BUKU INDUK SISWA</h1><div class="no">NIS: <b>' + (biEsc(s.nis) || '-') + '</b> &nbsp; NISN: <b>' + (biEsc(s.nisn) || '-') + '</b></div>' +
    '<div class="atas"><div><h2>' + A[0] + '</h2>' + grup(A[1].filter(f => !['nipd', 'nisn'].includes(f[0]))) + '</div><div class="foto">' + foto2 + '</div></div>' + lain.map(([j, f]) => '<h2>' + j + '</h2>' + grup(f)).join('') + '</section>' +
    '<section class="lembar"><div class="no" style="text-align:left"><b>' + biEsc(s.nama) + '</b> &nbsp;•&nbsp; NIS ' + (biEsc(s.nis) || '-') + ' &nbsp;•&nbsp; NISN ' + (biEsc(s.nisn) || '-') + '</div>' + BI_BAGIAN.slice(6).map(([j, f]) => '<h2>' + j + '</h2>' + grup(f)).join('') +
    '<h2>I. Riwayat Kelas, Nilai, dan Kehadiran</h2>' + nilai + '<h2>J. Akhir Pendidikan di Sekolah Ini</h2><div class="dua"><div><span>Status</span><span>' + BI_STATUS[s.status][0] + '</span></div></div>' + (akhir ? grup(BI_AKHIR) : '') +
    '<div class="ttd"><p>' + biEsc(P.tempat_ttd || 'Rumbia') + ', ' + biTglIndo(biHariIni()) + '</p><p>' + (biEsc(P.jabatan) || 'Kepala Sekolah') + ',</p><div class="j"></div><p><b><u>' + (biEsc(P.kepala) || '..............................................') + '</u></b></p><p>NIP ' + (biEsc(P.nip) || '........................................') + '</p></div></section>';
}
async function biCetak(list){
  if (!list.length) throw new Error('Tidak ada siswa untuk dicetak.');
  if (list.length > 60 && !confirm('Menyiapkan ' + list.length + ' siswa (sekitar ' + list.length * 2 + ' halaman). Lanjutkan?')) return;
  const ids = list.map(s => s.id), [foto, smt] = await Promise.all([biStore().foto(ids), biStore().semester(ids)]);
  const html = '<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Buku Induk' + (list.length === 1 ? ' - ' + biEsc(list[0].nama) : '') + '</title><style>' + BI_CSS + '</style></head><body>' +
    list.map(s => biLembar(s, smt.filter(x => x.siswa_id === s.id).sort(biUrutSmt), foto[s.id], BI.pengaturan)).join('') + '</body></html>';
  const fr = h('iframe', { title: 'Pratinjau lembar buku induk', style: 'width:100%;height:66vh;border:1px solid var(--line);border-radius:8px;background:#fff' });
  fr.srcdoc = html;
  const m = bukaModal('Pratinjau Cetak (' + list.length + ' siswa)', [fr], [h('span', { class: 'status', style: 'margin-right:auto;align-self:center' }, 'Untuk PDF, pilih "Simpan sebagai PDF" pada jendela cetak.'),
    h('button', { type: 'button', onclick: () => m.close() }, 'Tutup'), h('button', { type: 'button', class: 'primary', onclick: () => { fr.contentWindow.focus(); fr.contentWindow.print(); } }, ikon('printer'), 'Cetak / Simpan PDF')], true);
}

/* ---------------- gaya: mengikuti warna dan tombol SILIMA ---------------- */
document.head.append(h('style', { id: 'gaya-bi' }, `
[data-map="bukuinduk"],[data-p="bukuinduk"]{--m:#8a5a33;--mg:#6b4425;--mt:#fff}
.bi{--line:var(--bd);--line-strong:var(--bd2);--muted:var(--mut);--brand:var(--pri);--teal:var(--ok);--field:#fff;--ink:var(--tx);--bg-subtle:var(--soft);--radius-md:8px}
.bi h2{font-weight:750}.bi h3{margin:0 0 10px;font-size:17px;font-weight:700}
.bi>.panel{margin-bottom:20px}.bi .hint{margin:0 0 12px;color:var(--mut);font-size:14px;line-height:1.5}.bi .hint.atas{margin-top:-10px}
.bi .kecil,.bi .sub-muted{display:block;margin-top:2px;font-size:13.5px;font-weight:400;color:var(--mut)}
.bi .status{font-size:14px;color:var(--mut)}
.bi .btn svg{width:17px;height:17px;flex:none}.bi .btn.ghost{border-color:transparent;background:none}.bi .btn.ghost.danger{color:var(--bad)}
.bi .polos{background:none;border:0;padding:4px 0;font:inherit;font-weight:600;color:var(--pri);text-align:left;cursor:pointer}.bi .polos:hover{text-decoration:underline}
.bi .baris,.bi .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:flex-start;margin:0}.bi .antara{justify-content:space-between;margin-bottom:10px}
.bi .grow,.bi .head .isi{flex:1 1 auto}
.bi .msg{margin:0 0 14px;padding:12px 14px;border-radius:8px;border:1px solid #cfdeed;background:#eff4fa;font-size:14px;line-height:1.5}.bi .msg .btn{margin-left:4px}
.bi .msg.err{border-color:#ecc9c9;background:#fdf1f1;color:#8c1f1f}
.bi .badge.wait{background:#e9eef4;color:#33455c}.bi .badge.tag{background:#e6eef7;color:var(--pri2)}.bi .badge.err{background:#fdf1f1;color:#8c1f1f}
.bi .angka-bi{display:grid;grid-template-columns:repeat(5,minmax(0,auto));margin:0 0 20px;padding:14px 4px}
.angka-bi div{padding:0 18px;border-left:1px solid var(--bd)}.angka-bi div:first-child{border:0}.angka-bi dt{font-size:13.5px;color:var(--mut)}.angka-bi dd{margin:2px 0 0;font-size:25px;font-weight:700;line-height:1.15;color:var(--pri2);font-variant-numeric:tabular-nums}
.silima-wrap .bi .tools input{max-width:290px;flex:1 1 220px}.silima-wrap .bi .tools select{width:auto;max-width:210px}.bi .tools .kanan{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto}
.bi .lkp{white-space:nowrap}.bi p.lkp{margin:0 0 8px}.bi .lkp span:last-child{font-variant-numeric:tabular-nums}
.bi .batang{display:inline-block;width:84px;height:8px;margin-right:10px;border-radius:4px;background:#e3eaf1;overflow:hidden;vertical-align:1px}.batang i{display:block;height:100%;background:#c8553d}.batang.cukup i{background:var(--kunyit)}.batang.penuh i{background:var(--ok)}
.bi .siapa{display:flex;gap:22px;align-items:flex-start}.siapa h2{margin:0 0 8px;font-size:24px;line-height:1.2}.siapa .data{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;margin:0 0 12px}
.pasfoto{width:96px;flex:none;display:grid;gap:8px}.pasfoto img,.pasfoto div{width:96px;height:128px;object-fit:cover;border-radius:6px;border:1px solid var(--bd2)}.pasfoto div{display:grid;place-items:center;border-style:dashed;font-size:13px;color:var(--mut)}.bi .pasfoto .btn{padding:0 4px;font-size:12.5px}
.bi section{margin-top:26px}.bi section>h3{padding-bottom:8px;border-bottom:1px solid var(--bd)}
.bi .isian{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:4px 16px}.bi .isian .penuh{grid-column:1/-1}
.bi label small{margin-left:8px;font-size:12px;font-weight:500;color:var(--ok)}.bi input.kunci{background:var(--soft)!important;border-color:var(--bd)!important}
.bi .grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:4px 16px}
.bi .bilah{position:sticky;bottom:0;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:12px;margin:-8px 0 0;padding:12px 16px;background:#fff;border:1px solid var(--bd2);border-radius:10px;color:var(--mut);font-size:14px}.bilah.ada span{color:var(--tx);font-weight:650}
.bi .panjang{display:block;min-width:220px;white-space:normal;line-height:1.45}.bi td .btn.sm{min-height:32px}
.bi .jejak{list-style:none;margin:0;padding:0}.jejak li{padding:12px 0;border-top:1px solid var(--bd);font-size:14px;line-height:1.5}.jejak li b{display:block}.jejak .lama{color:var(--mut)}
.bi .stats-strip{display:flex;flex-wrap:wrap;gap:6px 20px;margin-bottom:12px;font-size:14px;color:var(--mut)}.bi .stat-pill b{color:var(--tx);font-size:15.5px}
.bi details{line-height:1.5}.bi .tpwrap{overflow:auto;border:1px solid var(--bd);border-radius:8px}
.bi input[type=checkbox]{width:18px;height:18px;flex:none}
.bi-lapis{position:fixed;inset:0;z-index:85;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(15,23,42,.55)}
.bi-kotak{display:flex;flex-direction:column;width:100%;max-width:680px;max-height:92vh;background:#fff;border-radius:12px;color:var(--tx)}.bi-kotak.lebar{max-width:980px}
.bi-kepala{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 20px;border-bottom:1px solid var(--bd)}.bi-kepala h2{margin:0;font-size:19px;line-height:1.25}
.bi-badan{flex:1;min-height:0;overflow-y:auto;padding:18px 20px}.bi-kaki{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px;padding:13px 20px;border-top:1px solid var(--bd)}
.bi-badan p{margin-bottom:10px}body:has(.bi-lapis) #global-toast{top:14px;bottom:auto}
.bi .siapa>div:last-child{min-width:0}.bi .tpwrap td:nth-child(1) input[type=text]{min-width:170px}.bi .tpwrap td:nth-child(3) input[type=text]{min-width:190px}.bi .tpwrap td input[type=number]{min-width:66px}
.np-atas{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px 32px}.np-atas>div:first-child{display:flex;flex-direction:column}
.np-besar{font-size:40px;line-height:1.2;font-weight:750;color:var(--pri2);font-variant-numeric:tabular-nums}
.bi .np-hasil{margin:8px 0 0;font-size:14.5px;line-height:1.5;color:var(--mut)}.bi .np-hasil.pakai{color:#8c1f1f;font-weight:600}.bi .np-hasil.bebas{color:var(--ok);font-weight:600}
.np-buat{display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:16px 24px;margin-bottom:18px}.np-buat textarea{width:100%;font-family:inherit;font-size:15px;min-height:170px;line-height:1.6}.np-atur{display:grid;gap:12px;align-content:start}
.np-cek2{display:flex;align-items:center;gap:8px;font-size:14px;line-height:1.4}
.lk-tabel th[scope=row]{position:sticky;left:0;z-index:1;background:#fff;font-size:14.5px;font-weight:600;color:var(--tx);white-space:normal;min-width:170px}.silima-wrap .lk-tabel td{padding:5px 6px}.silima-wrap .lk-tabel thead th{padding:9px 8px;white-space:normal;vertical-align:bottom}
.silima-wrap .bi .lk-tabel input{width:100%;min-height:38px;padding:6px 9px}.silima-wrap .bi .lk-tabel input.salah{border-color:#b3261e;background:#fdf1f1}.silima-wrap .lk-tabel td.dapo{padding-left:16px;color:var(--mut)}
.bi .lk-dapo{margin:16px 0 22px;padding:16px 18px;border-radius:8px;background:var(--soft)}.lk-dapo ol{margin:0 0 10px;padding-left:22px;line-height:1.5}.lk-dapo li{margin:8px 0}.bi .lk-bm{display:inline-block;padding:6px 14px;border-radius:7px;background:var(--pri);color:#fff;font-weight:650;text-decoration:none;cursor:grab}
.bi .jr{display:flex;gap:6px}.silima-wrap .bi .jr select{flex:1 1 150px;min-width:0;width:auto}.silima-wrap .bi .jr input{flex:0 0 66px;width:66px}.silima-wrap .bi .lk-tabel .jr select{min-height:38px;padding:6px 8px}.bi .jr input:disabled{background:var(--soft)!important;border-color:var(--bd)!important}
.lk-siswa{padding:16px 0;border-top:1px solid var(--bd)}.bi .lk-salin{font-weight:650}.bi .lk-salin span{margin-right:6px;font-weight:400;color:var(--mut)}.bi .lk-salin.sudah{border-color:var(--ok);background:#eef7f1}
.np-tabel td.no{font-weight:700;font-variant-numeric:tabular-nums}.np-tabel td.nm{white-space:normal}.np-tabel td.cat{white-space:normal;color:var(--mut);font-size:14px}.bi .np-tabel td.bentrok{color:#8c1f1f;font-weight:600}.np-tabel tr.lewat td{color:var(--mut);background:var(--soft)}.bi .np-aksi{margin-top:14px}
@media (max-width:760px){
.silima-wrap .bi .tools .np-cek2 input{width:18px;flex:none}.silima-wrap .lk-tabel,.silima-wrap .lk-tabel tbody{display:block}.lk-tabel thead{display:none}.silima-wrap .lk-tabel tr{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;padding:14px;border-bottom:1px solid var(--bd)}.silima-wrap .lk-tabel th[scope=row]{grid-column:1/-1;position:static;padding:0;border:0;font-size:16px}
.silima-wrap .lk-tabel td{display:flex;flex-direction:column;justify-content:flex-end;padding:0;border:0;white-space:normal;min-width:0}.silima-wrap .lk-tabel td.jr-sel{grid-column:1/-1}.silima-wrap .lk-tabel td.dapo{justify-content:flex-start;padding:0;color:var(--tx)}.lk-tabel td::before{content:attr(data-l);margin-bottom:3px;font-size:13px;color:var(--mut)}
.np-atas,.np-buat{grid-template-columns:minmax(0,1fr)}.np-besar{font-size:34px}
.silima-wrap .np-tabel,.silima-wrap .np-tabel tbody{display:block}.np-tabel thead{display:none}.silima-wrap .np-tabel tr{display:flex;flex-wrap:wrap;align-items:center;gap:2px 12px;padding:10px 2px;border-bottom:1px solid var(--bd)}.silima-wrap .np-tabel td{padding:0;border:0}.silima-wrap .np-tabel td.nm{flex:1 1 60%}.silima-wrap .np-tabel td.cat{flex:1 1 60%}.silima-wrap .np-tabel td:empty{display:none}
.bi .siapa .lkp{font-size:14.5px}.bi .siapa .batang{width:70px;margin-right:8px}.bi .bilah .btn{white-space:nowrap}
.bi .head .btn{flex:1 1 auto}.bi .head .isi{display:none}.bi .angka-bi{grid-template-columns:repeat(3,1fr);padding:12px 0}.angka-bi div{padding:0 14px}.angka-bi div:nth-child(3),.angka-bi div:nth-child(4){display:none}.bi>.tabs{gap:0 18px}.bi>.tabs .tab{padding:6px 0 8px}
.silima-wrap .bi .tools input,.silima-wrap .bi .tools select{flex:1 1 100%;max-width:none;width:100%}.bi .tools .kanan{margin:0;width:100%}.bi .tools .kanan .btn{flex:1}
.silima-wrap .daftar-bi,.silima-wrap .daftar-bi tbody{display:block;white-space:normal}.daftar-bi thead,.silima-wrap .daftar-bi td.pc-saja{display:none}
.silima-wrap .daftar-bi tr{display:flex;flex-wrap:wrap;gap:2px 14px;padding:12px 14px;border-bottom:1px solid var(--bd)}.silima-wrap .daftar-bi td{padding:0;border:0;font-size:14px;color:var(--mut)}
.silima-wrap .daftar-bi td.nm{flex:1 1 100%;font-size:16px}.silima-wrap .daftar-bi td.lkp{flex:1 1 100%;margin-top:4px}.daftar-bi td[data-l]::before{content:attr(data-l) " "}
.bi .siapa{gap:14px}.siapa h2{font-size:20px}.bi .panel.pad{padding:16px}
.bi-lapis{padding:0;align-items:flex-end}.bi-kotak{max-height:96vh;border-radius:12px 12px 0 0}.bi-kepala,.bi-badan,.bi-kaki{padding-left:16px;padding-right:16px}.bi-kaki .btn{flex:1}
}`));

/* ---------------- pemasangan menu ----------------
   Tombolnya disalin dari menu Data Siswa, jadi bentuknya ikut tampilan SILIMA yang lama maupun yang baru. */
PAGE_TITLES[HAL] = 'Buku Induk Siswa';
if (typeof MAP !== 'undefined') MAP[HAL] = { n: 'Buku Induk', i: 'book-user', k: 'Data permanen siswa', admin: true };
document.querySelectorAll('.nav-item[data-p="siswa"]').forEach(asal => {
  const b = asal.cloneNode(true), teks = b.querySelector('span') || b, gambar = b.querySelector('i,svg');
  b.dataset.p = HAL; b.classList.remove('aktif'); b.classList.add('admin-only', 'hidden'); b.removeAttribute('aria-current');
  teks.textContent = 'Buku Induk';
  if (gambar){ const i = ikon('book-user'); i.className = gambar.getAttribute('class') || ''; gambar.replaceWith(i); }
  asal.after(b);
});
/* nav() memanggil dataPage() untuk menu yang tidak dikenalnya; di situ halaman ini disambungkan. */
const dataPageLama = window.dataPage;
window.dataPage = function (key, ...lain){
  if (key !== HAL) return dataPageLama(key, ...lain);
  BI.buka = null; BI.hal = ''; BI.galat = null; if (!BI.memuat) BI.dimuat = false;
  render();
};
/* Data pribadi tidak boleh tertinggal di layar atau memori setelah keluar. */
if (sb) sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT'){ Object.assign(BI, JSON.parse(BI_AWAL)); document.querySelectorAll('.bi-lapis').forEach(x => x.remove()); document.body.style.overflow = ''; if (diHalaman()) document.querySelector('#main').replaceChildren(); } });
})();
