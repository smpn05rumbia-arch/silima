/* =====================================================================
   SILIMA - Modul Pembuatan Surat Keputusan (SK) Sekolah (Khusus Admin)
   Terhubung ke Supabase: silima_surat_log, silima_nomor_urut, silima_guru,
   silima_jenis_surat, silima_aset, roster_data, silima_pengaturan_sekolah
   ===================================================================== */

const KODE_SK_DEFAULT = {
  sk_pembagian_tugas: "400.3.5.8",
  sk_non_asn:         "800.1.2.5",
  sk_kalab_ipa:       "400.3.5.8",
  sk_kalab_pai:       "400.3.5.8",
  sk_perpus:          "400.3.5.8",
  sk_waka_kur:        "400.3.5.8",
  sk_waka_sarpras:    "400.3.5.8",
  sk_waka_kesiswaan:  "400.3.5.8",
  sk_pembina_ekskul:  "400.3.5.6",
  sk_tata_usaha:      "800.1.11.1",
  sk_bujang:          "800.1.11.1",
  sk_bendahara:       "400.3.5.8",
  sk_operator:        "800.1.11.1"
};

const MENGINGAT_UMUM = [
  "Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;",
  "Undang-Undang Nomor 14 Tahun 2005 tentang Guru dan Dosen;",
  "Peraturan Pemerintah Nomor 57 Tahun 2021 tentang Standar Nasional Pendidikan sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 4 Tahun 2022;",
  "Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 11 Tahun 2025 tentang Pemenuhan Beban Kerja Guru;",
  "Kalender Pendidikan Tahun Pelajaran berjalan dan Program Kerja Sekolah."
];

const TEMBUSAN_DEFAULT = [
  "Kepala Dinas Pendidikan dan Kebudayaan Kabupaten Jeneponto",
  "Pengawas Pembina Sekolah",
  "Yang bersangkutan untuk dilaksanakan sebagaimana mestinya",
  "Arsip"
];

const SK_JENIS = {
  sk_pembagian_tugas: {
    n: "SK Pembagian Tugas Guru",
    mode: "pembagian",
    tentang: "PEMBAGIAN TUGAS GURU DALAM KEGIATAN PROSES BELAJAR MENGAJAR, BIMBINGAN DAN TUGAS TAMBAHAN SEMESTER {SEM} TAHUN PELAJARAN {TA}",
    menimbang: [
      "bahwa dalam rangka memperlancar pelaksanaan proses belajar mengajar dan pelaksanaan tugas-tugas tambahan di sekolah pada Semester {SEM} Tahun Pelajaran {TA}, dipandang perlu menetapkan Pembagian Tugas Guru;",
      "bahwa guru-guru yang namanya tercantum dalam lampiran keputusan ini dipandang cakap dan memenuhi syarat untuk melaksanakan tugas sesuai bidangnya."
    ],
    mengingat: MENGINGAT_UMUM,
    memperhatikan: "Hasil Rapat Dewan Guru dan Tenaga Kependidikan tentang Pembagian Tugas Mengajar dan Tugas Tambahan.",
    diktum_kesatu: "Membagi tugas guru dalam kegiatan proses belajar mengajar dan tugas tambahan pada Semester {SEM} Tahun Pelajaran {TA} sebagaimana tercantum dalam Lampiran I dan Lampiran II keputusan ini.",
    diktum_kedua: "Masing-masing guru melaksanakan tugasnya dengan penuh rasa tanggung jawab dan melaporkan pelaksanaannya secara tertulis dan berkala kepada Kepala Sekolah.",
    diktum_ketiga: "Segala biaya yang timbul akibat pelaksanaan keputusan ini dibebankan pada anggaran sekolah yang sesuai (Dana BOS/APBS)."
  },
  sk_non_asn: {
    n: "SK Pengangkatan Non ASN",
    mode: "personil",
    jabatanDefault: "Guru Tidak Tetap (GTT) / Tenaga Non ASN",
    tentang: "PENGANGKATAN TENAGA NON ASN (GURU / PEGAWAI TIDAK TETAP) TAHUN PELAJARAN {TA}",
    menimbang: [
      "bahwa untuk kelancaran proses pembelajaran dan pelayanan administrasi sekolah pada Tahun Pelajaran {TA}, sekolah masih membutuhkan tenaga pendidik dan/atau tenaga kependidikan Non ASN;",
      "bahwa nama yang tercantum dalam keputusan ini dipandang memenuhi syarat, cakap, dan bersedia mengabdikan diri sebagai tenaga Non ASN di sekolah."
    ],
    mengingat: [
      "Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;",
      "Peraturan Pemerintah Nomor 57 Tahun 2021 tentang Standar Nasional Pendidikan sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 4 Tahun 2022;",
      "Peraturan Menteri Pendidikan, Kebudayaan, Riset, dan Teknologi tentang Petunjuk Teknis Pengelolaan Dana Bantuan Operasional Satuan Pendidikan;",
      "Program Kerja dan Rencana Kegiatan dan Anggaran Sekolah (RKAS) Tahun Pelajaran {TA}."
    ],
    memperhatikan: "Kebutuhan riil guru/pegawai serta hasil rapat pimpinan dan dewan guru sekolah.",
    diktum_kesatu: "Mengangkat dan menugaskan yang namanya tercantum di bawah ini sebagai Tenaga Non ASN:",
    diktum_kedua: "Yang bersangkutan bertugas melaksanakan kegiatan pembelajaran/administrasi sesuai jadwal dan uraian tugas yang ditetapkan Kepala Sekolah, serta mematuhi tata tertib sekolah.",
    diktum_ketiga: "Honorarium dan biaya yang timbul akibat diterbitkannya keputusan ini dibebankan pada anggaran sekolah sesuai ketentuan peraturan perundang-undangan yang berlaku."
  },
  sk_kalab_ipa: {
    n: "SK Kepala Laboratorium IPA",
    mode: "personil",
    jabatanDefault: "Kepala Laboratorium IPA",
    tentang: "PENGANGKATAN KEPALA LABORATORIUM IPA TAHUN PELAJARAN {TA}",
    menimbang: [
      "bahwa untuk kelancaran pengelolaan, pemeliharaan alat/bahan praktikum, serta optimalisasi pemanfaatan Laboratorium IPA pada Tahun Pelajaran {TA}, perlu mengangkat Kepala Laboratorium IPA;",
      "bahwa guru yang namanya tercantum dalam keputusan ini dipandang cakap dan memenuhi syarat untuk melaksanakan tugas sebagai Kepala Laboratorium IPA."
    ],
    mengingat: MENGINGAT_UMUM,
    memperhatikan: "Hasil Rapat Dewan Guru tentang Pembagian Tugas Tambahan Tahun Pelajaran {TA}.",
    diktum_kesatu: "Mengangkat dan menugaskan guru yang namanya tercantum di bawah ini sebagai Kepala Laboratorium IPA Tahun Pelajaran {TA}:",
    diktum_kedua: "Kepala Laboratorium IPA bertugas merencanakan program kerja laboratorium, menginventarisasi dan merawat alat/bahan praktikum, menyusun jadwal penggunaan laboratorium, menjaga K3 laboratorium, serta melaporkan pelaksanaannya kepada Kepala Sekolah.",
    diktum_ketiga: "Segala biaya yang timbul akibat pelaksanaan keputusan ini dibebankan pada anggaran sekolah yang sesuai."
  },
  sk_kalab_pai: {
    n: "SK Kepala Laboratorium PAI",
    mode: "personil",
    jabatanDefault: "Kepala Laboratorium PAI",
    tentang: "PENGANGKATAN KEPALA LABORATORIUM PENDIDIKAN AGAMA ISLAM (PAI) TAHUN PELAJARAN {TA}",
    menimbang: [
      "bahwa untuk menunjang kegiatan praktik keagamaan, pembinaan ibadah, dan optimalisasi pengelolaan Laboratorium Pendidikan Agama Islam (PAI) pada Tahun Pelajaran {TA}, perlu mengangkat Kepala Laboratorium PAI;",
      "bahwa guru yang namanya tercantum dalam keputusan ini dipandang cakap dan memenuhi syarat untuk melaksanakan tugas sebagai Kepala Laboratorium PAI."
    ],
    mengingat: MENGINGAT_UMUM,
    memperhatikan: "Hasil Rapat Dewan Guru tentang Pembagian Tugas Tambahan Tahun Pelajaran {TA}.",
    diktum_kesatu: "Mengangkat dan menugaskan guru yang namanya tercantum di bawah ini sebagai Kepala Laboratorium PAI Tahun Pelajaran {TA}:",
    diktum_kedua: "Kepala Laboratorium PAI bertugas menyusun program kerja Laboratorium PAI, mengelola sarana dan perlengkapan praktik ibadah/keagamaan, membina kegiatan keagamaan peserta didik, dan melaporkan pelaksanaannya kepada Kepala Sekolah.",
    diktum_ketiga: "Segala biaya yang timbul akibat pelaksanaan keputusan ini dibebankan pada anggaran sekolah yang sesuai."
  },
  sk_perpus: {
    n: "SK Kepala Perpustakaan",
    mode: "personil",
    jabatanDefault: "Kepala Perpustakaan Sekolah",
    tentang: "PENGANGKATAN KEPALA PERPUSTAKAAN SEKOLAH TAHUN PELAJARAN {TA}",
    menimbang: [
      "bahwa perpustakaan sekolah merupakan salah satu sarana penunjang utama proses pembelajaran dan pengembangan budaya literasi peserta didik;",
      "bahwa untuk tertib administrasi, pengelolaan koleksi buku, dan pelayanan perpustakaan pada Tahun Pelajaran {TA}, perlu mengangkat Kepala Perpustakaan Sekolah."
    ],
    mengingat: [
      "Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;",
      "Undang-Undang Nomor 43 Tahun 2007 tentang Perpustakaan;",
      "Peraturan Pemerintah Nomor 57 Tahun 2021 tentang Standar Nasional Pendidikan sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 4 Tahun 2022;",
      "Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 11 Tahun 2025 tentang Pemenuhan Beban Kerja Guru."
    ],
    memperhatikan: "Hasil Rapat Dewan Guru tentang Pembagian Tugas Tambahan Tahun Pelajaran {TA}.",
    diktum_kesatu: "Mengangkat dan menugaskan yang namanya tercantum di bawah ini sebagai Kepala Perpustakaan Sekolah Tahun Pelajaran {TA}:",
    diktum_kedua: "Kepala Perpustakaan bertugas menyusun program kerja perpustakaan, menginventarisasi dan merawat koleksi bahan pustaka, mengatur layanan peminjaman/pengembalian, mengembangkan program literasi sekolah, serta melaporkan pelaksanaannya kepada Kepala Sekolah.",
    diktum_ketiga: "Segala biaya yang timbul akibat pelaksanaan keputusan ini dibebankan pada anggaran sekolah yang sesuai."
  },
  sk_waka_kur: {
    n: "SK Waka Kurikulum",
    mode: "personil",
    jabatanDefault: "Wakil Kepala Sekolah Bidang Kurikulum",
    tentang: "PENGANGKATAN WAKIL KEPALA SEKOLAH BIDANG KURIKULUM TAHUN PELAJARAN {TA}",
    menimbang: [
      "bahwa untuk kelancaran pengelolaan kurikulum, penyusunan jadwal pembelajaran, asesmen, dan peningkatan mutu akademik pada Tahun Pelajaran {TA}, perlu mengangkat Wakil Kepala Sekolah Bidang Kurikulum;",
      "bahwa guru yang namanya tercantum dalam keputusan ini dipandang cakap, memiliki kompetensi, dan memenuhi syarat untuk melaksanakan tugas tersebut."
    ],
    mengingat: MENGINGAT_UMUM,
    memperhatikan: "Hasil Rapat Dewan Guru tentang Pembagian Tugas Tambahan Tahun Pelajaran {TA}.",
    diktum_kesatu: "Mengangkat dan menugaskan guru yang namanya tercantum di bawah ini sebagai Wakil Kepala Sekolah Bidang Kurikulum Tahun Pelajaran {TA}:",
    diktum_kedua: "Wakil Kepala Sekolah Bidang Kurikulum bertugas membantu Kepala Sekolah dalam penyusunan KOSP/kurikulum satuan pendidikan, pembagian tugas mengajar dan jadwal pelajaran, pelaksanaan asesmen/evaluasi hasil belajar, supervisi akademik, dan pelaporan bidang kurikulum.",
    diktum_ketiga: "Segala biaya yang timbul akibat pelaksanaan keputusan ini dibebankan pada anggaran sekolah yang sesuai."
  },
  sk_waka_sarpras: {
    n: "SK Waka Sarpras",
    mode: "personil",
    jabatanDefault: "Wakil Kepala Sekolah Bidang Sarana dan Prasarana",
    tentang: "PENGANGKATAN WAKIL KEPALA SEKOLAH BIDANG SARANA DAN PRASARANA TAHUN PELAJARAN {TA}",
    menimbang: [
      "bahwa untuk tertib pengelolaan, pemeliharaan, dan pendayagunaan sarana dan prasarana pendidikan pada Tahun Pelajaran {TA}, perlu mengangkat Wakil Kepala Sekolah Bidang Sarana dan Prasarana;",
      "bahwa guru yang namanya tercantum dalam keputusan ini dipandang cakap dan memenuhi syarat untuk melaksanakan tugas tersebut."
    ],
    mengingat: MENGINGAT_UMUM,
    memperhatikan: "Hasil Rapat Dewan Guru tentang Pembagian Tugas Tambahan Tahun Pelajaran {TA}.",
    diktum_kesatu: "Mengangkat dan menugaskan guru yang namanya tercantum di bawah ini sebagai Wakil Kepala Sekolah Bidang Sarana dan Prasarana Tahun Pelajaran {TA}:",
    diktum_kedua: "Wakil Kepala Sekolah Bidang Sarana dan Prasarana bertugas membantu Kepala Sekolah dalam perencanaan kebutuhan sarpras, inventarisasi aset/barang milik daerah sekolah, pemeliharaan ruang belajar dan fasilitas sekolah, serta pelaporan kondisi sarpras.",
    diktum_ketiga: "Segala biaya yang timbul akibat pelaksanaan keputusan ini dibebankan pada anggaran sekolah yang sesuai."
  },
  sk_waka_kesiswaan: {
    n: "SK Waka Kesiswaan",
    mode: "personil",
    jabatanDefault: "Wakil Kepala Sekolah Bidang Kesiswaan",
    tentang: "PENGANGKATAN WAKIL KEPALA SEKOLAH BIDANG KESISWAAN TAHUN PELAJARAN {TA}",
    menimbang: [
      "bahwa untuk kelancaran pembinaan peserta didik, kegiatan OSIS, ekstrakurikuler, tata tertib, dan layanan kesiswaan pada Tahun Pelajaran {TA}, perlu mengangkat Wakil Kepala Sekolah Bidang Kesiswaan;",
      "bahwa guru yang namanya tercantum dalam keputusan ini dipandang cakap dan memenuhi syarat untuk melaksanakan tugas tersebut."
    ],
    mengingat: MENGINGAT_UMUM,
    memperhatikan: "Hasil Rapat Dewan Guru tentang Pembagian Tugas Tambahan Tahun Pelajaran {TA}.",
    diktum_kesatu: "Mengangkat dan menugaskan guru yang namanya tercantum di bawah ini sebagai Wakil Kepala Sekolah Bidang Kesiswaan Tahun Pelajaran {TA}:",
    diktum_kedua: "Wakil Kepala Sekolah Bidang Kesiswaan bertugas membantu Kepala Sekolah dalam perencanaan SPMB/PPDB, pembinaan OSIS dan kegiatan ekstrakurikuler, penegakan tata tertib dan disiplin peserta didik, serta pengelolaan layanan beasiswa/PIP.",
    diktum_ketiga: "Segala biaya yang timbul akibat pelaksanaan keputusan ini dibebankan pada anggaran sekolah yang sesuai."
  },
  sk_pembina_ekskul: {
    n: "SK Pembina Ekstrakurikuler",
    mode: "personil",
    jabatanDefault: "Pembina Ekstrakurikuler (Pramuka / OSIS / Olahraga / Seni)",
    tentang: "PENETAPAN PEMBINA KEGIATAN EKSTRAKURIKULER TAHUN PELAJARAN {TA}",
    menimbang: [
      "bahwa dalam rangka mengembangkan bakat, minat, karakter, dan prestasi peserta didik melalui kegiatan ekstrakurikuler pada Tahun Pelajaran {TA}, perlu menetapkan Pembina Ekstrakurikuler;",
      "bahwa nama-nama yang tercantum dalam keputusan ini dipandang mampu dan cakap membina kegiatan ekstrakurikuler sesuai bidangnya."
    ],
    mengingat: [
      "Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;",
      "Peraturan Pemerintah Nomor 57 Tahun 2021 tentang Standar Nasional Pendidikan;",
      "Peraturan Menteri Pendidikan dan Kebudayaan Nomor 62 Tahun 2014 tentang Kegiatan Ekstrakurikuler pada Pendidikan Dasar dan Menengah;",
      "Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 11 Tahun 2025 tentang Pemenuhan Beban Kerja Guru."
    ],
    memperhatikan: "Program Kerja Kesiswaan dan Hasil Rapat Dewan Guru Tahun Pelajaran {TA}.",
    diktum_kesatu: "Menetapkan Pembina Kegiatan Ekstrakurikuler di lingkungan sekolah pada Tahun Pelajaran {TA} sebagaimana tersebut di bawah ini:",
    diktum_kedua: "Pembina Ekstrakurikuler bertugas menyusun program latihan/kegiatan, melaksanakan pembinaan secara terjadwal, memantau kehadiran dan prestasi peserta didik, serta melaporkan hasil kegiatan kepada Kepala Sekolah.",
    diktum_ketiga: "Segala biaya yang timbul akibat pelaksanaan keputusan ini dibebankan pada anggaran sekolah yang sesuai."
  },
  sk_tata_usaha: {
    n: "SK Tata Usaha (TAS)",
    mode: "personil",
    jabatanDefault: "Staf Tata Usaha / Tenaga Administrasi Sekolah",
    tentang: "PENETAPAN TENAGA ADMINISTRASI SEKOLAH / TATA USAHA TAHUN PELAJARAN {TA}",
    menimbang: [
      "bahwa untuk kelancaran pelayanan administrasi ketatausahaan, persuratan, kepegawaian, kesiswaan, keuangan, dan pendataan sekolah (Dapodik) pada Tahun Pelajaran {TA}, perlu menetapkan Tenaga Administrasi Sekolah / Tata Usaha;",
      "bahwa nama-nama yang tercantum dalam keputusan ini dipandang cakap dan memenuhi syarat untuk melaksanakan tugas ketatausahaan sekolah."
    ],
    mengingat: [
      "Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;",
      "Peraturan Menteri Pendidikan Nasional Nomor 24 Tahun 2008 tentang Standar Tenaga Administrasi Sekolah/Madrasah;",
      "Peraturan Pemerintah Nomor 57 Tahun 2021 tentang Standar Nasional Pendidikan;",
      "Program Kerja Sekolah Tahun Pelajaran {TA}."
    ],
    memperhatikan: "Kebutuhan layanan administrasi sekolah dan evaluasi kinerja tenaga kependidikan.",
    diktum_kesatu: "Menetapkan dan menugaskan nama-nama di bawah ini sebagai Tenaga Administrasi Sekolah / Tata Usaha pada Tahun Pelajaran {TA}:",
    diktum_kedua: "Tenaga Administrasi Sekolah / Tata Usaha bertugas melaksanakan pelayanan administrasi persuratan, kearsipan, kepegawaian, kesiswaan, sarana prasarana, keuangan, serta pelaporan data sekolah dan bertanggung jawab kepada Kepala Sekolah.",
    diktum_ketiga: "Segala biaya yang timbul akibat pelaksanaan keputusan ini dibebankan pada anggaran sekolah yang sesuai."
  },
  sk_bujang: {
    n: "SK Bujang / Penjaga Sekolah",
    mode: "personil",
    jabatanDefault: "Bujang Sekolah / Penjaga Sekolah & Kebersihan",
    tentang: "PENGANGKATAN / PENUGASAN BUJANG SEKOLAH (PENJAGA & KEBERSIHAN SEKOLAH) TAHUN PELAJARAN {TA}",
    menimbang: [
      "bahwa untuk menjaga keamanan, ketertiban, kebersihan, dan kelancaran pelayanan operasional lingkungan sekolah pada Tahun Pelajaran {TA}, perlu mengangkat/menugaskan Bujang Sekolah (Penjaga dan Kebersihan Sekolah);",
      "bahwa yang bersangkutan dipandang cakap, jujur, dan bertanggung jawab untuk melaksanakan tugas tersebut."
    ],
    mengingat: [
      "Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;",
      "Peraturan Pemerintah Nomor 57 Tahun 2021 tentang Standar Nasional Pendidikan;",
      "Rencana Kegiatan dan Anggaran Sekolah (RKAS) Tahun Pelajaran {TA}."
    ],
    memperhatikan: "Kebutuhan tenaga penjaga/kebersihan lingkungan sekolah.",
    diktum_kesatu: "Mengangkat dan menugaskan yang namanya tercantum di bawah ini sebagai Bujang Sekolah (Penjaga dan Kebersihan Sekolah) Tahun Pelajaran {TA}:",
    diktum_kedua: "Yang bersangkutan bertugas membuka dan menutup ruang kelas/kantor, menjaga kebersihan halaman dan seluruh fasilitas sekolah, menjaga keamanan lingkungan sekolah, serta membantu kebutuhan operasional sekolah sesuai arahan Kepala Sekolah.",
    diktum_ketiga: "Honorarium/upah dan biaya yang timbul akibat diterbitkannya keputusan ini dibebankan pada anggaran sekolah sesuai ketentuan yang berlaku."
  },
  sk_bendahara: {
    n: "SK Bendahara Sekolah",
    mode: "personil",
    jabatanDefault: "Bendahara Sekolah",
    // Permendagri 3/2023 Pasal 9: Bendahara Dana BOSP sekolah negeri ditetapkan Kepala Daerah.
    // SK ini adalah penugasan internal sekolah, bukan pengganti penetapan tersebut.
    tentang: "PENUGASAN BENDAHARA SEKOLAH TAHUN PELAJARAN {TA}",
    menimbang: [
      "bahwa untuk tertib administrasi, transparansi, dan akuntabilitas pengelolaan keuangan sekolah pada Tahun Pelajaran {TA}, perlu menugaskan Bendahara Sekolah;",
      "bahwa yang namanya tercantum dalam keputusan ini dipandang cakap, jujur, dan memenuhi syarat untuk melaksanakan tugas sebagai Bendahara Sekolah."
    ],
    mengingat: [
      "Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;",
      "Peraturan Pemerintah Nomor 57 Tahun 2021 tentang Standar Nasional Pendidikan sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 4 Tahun 2022;",
      "Peraturan Menteri Dalam Negeri Nomor 3 Tahun 2023 tentang Pengelolaan Dana Bantuan Operasional Satuan Pendidikan pada Pemerintah Daerah;",
      "Peraturan Menteri yang mengatur Petunjuk Teknis Pengelolaan Dana Bantuan Operasional Satuan Pendidikan yang berlaku;",
      "Rencana Kegiatan dan Anggaran Sekolah (RKAS) tahun berjalan."
    ],
    memperhatikan: "Hasil Rapat Dewan Guru dan Tenaga Kependidikan tentang Pembagian Tugas Tahun Pelajaran {TA}.",
    diktum_kesatu: "Menugaskan yang namanya tercantum di bawah ini sebagai Bendahara Sekolah Tahun Pelajaran {TA}:",
    diktum_kedua: "Bendahara Sekolah bertugas menerima, menyimpan, dan membayarkan uang sekolah atas persetujuan Kepala Sekolah, mencatat transaksi pada buku kas umum dan buku pembantu, meneliti kelengkapan bukti pembayaran, memungut dan menyetorkan pajak, serta menyusun laporan keuangan secara berkala kepada Kepala Sekolah. Khusus Dana BOSP, kewenangan bendahara mengikuti penetapan Kepala Daerah sesuai ketentuan peraturan perundang-undangan.",
    diktum_ketiga: "Segala biaya yang timbul akibat pelaksanaan keputusan ini dibebankan pada anggaran sekolah yang sesuai."
  },
  sk_operator: {
    n: "SK Operator Sekolah",
    mode: "personil",
    jabatanDefault: "Operator Sekolah (Dapodik)",
    tentang: "PENUGASAN OPERATOR SEKOLAH TAHUN PELAJARAN {TA}",
    menimbang: [
      "bahwa untuk kelancaran pengelolaan data pokok pendidikan (Dapodik) dan aplikasi pendataan sekolah lainnya secara akurat, mutakhir, dan tepat waktu pada Tahun Pelajaran {TA}, perlu menugaskan Operator Sekolah;",
      "bahwa yang namanya tercantum dalam keputusan ini dipandang cakap dan memiliki kemampuan di bidang teknologi informasi untuk melaksanakan tugas sebagai Operator Sekolah."
    ],
    mengingat: [
      "Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;",
      "Peraturan Pemerintah Nomor 57 Tahun 2021 tentang Standar Nasional Pendidikan sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 4 Tahun 2022;",
      "Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 27 Tahun 2026 tentang Satu Data Kementerian Pendidikan Dasar dan Menengah;",
      "Program Kerja Sekolah Tahun Pelajaran {TA}."
    ],
    memperhatikan: "Hasil Rapat Dewan Guru dan Tenaga Kependidikan tentang Pembagian Tugas Tahun Pelajaran {TA}.",
    diktum_kesatu: "Menugaskan yang namanya tercantum di bawah ini sebagai Operator Sekolah Tahun Pelajaran {TA}:",
    diktum_kedua: "Operator Sekolah bertugas menginput, memutakhirkan, memverifikasi, dan menyinkronkan data satuan pendidikan, peserta didik, serta pendidik dan tenaga kependidikan pada Dapodik dan aplikasi pendataan lainnya, menjaga kerahasiaan akun dan data pribadi, membuat cadangan data, serta melaporkan pelaksanaannya kepada Kepala Sekolah.",
    diktum_ketiga: "Segala biaya yang timbul akibat pelaksanaan keputusan ini dibebankan pada anggaran sekolah yang sesuai."
  }
};

let skTab = "buat";
let riwayatSk = [];
let skDraft = null; // state form SK aktif
let editingSk = null;

const emptyMengajarRow = () => ({ nama:"", nip:"", gol:"", status:"", mapel:"", kelas:"VII, VIII, IX", jam:"24", ket:"" });
const emptyTambahanRow = () => ({ nama:"", nip:"", tugas:"", ekuiv:"", ket:"" });
const emptyPersonRow = (jab = "") => ({ nama:"", nip:"", ttl:"", pendidikan:"", gol:"", jabatan:jab, ket:"" });

function defaultTa(){
  if(SC.academicYear){
    const m = SC.academicYear.match(/\d{4}\s*[\/-]\s*\d{4}/);
    if(m) return m[0].replace(/\s*-\s*/, "/");
  }
  const now = new Date(), y = now.getFullYear();
  return now.getMonth() >= 6 ? `${y}/${y + 1}` : `${y - 1}/${y}`;
}

function defaultSemester(){
  return new Date().getMonth() >= 6 ? "Ganjil" : "Genap";
}

function applyToken(str, sem, ta){
  return String(str || "")
    .replace(/\{SEM\}/g, (sem || "Ganjil").toUpperCase())
    .replace(/\{TA\}/g, ta || defaultTa());
}

function buildInitialSkDraft(jk = "sk_pembagian_tugas"){
  const cfg = SK_JENIS[jk];
  const sem = defaultSemester(), ta = defaultTa();
  const base = {
    jenis: jk,
    tgl: hariIni(),
    tmpt: lsGet("silima_last_tempat", "Sarroanging"),
    ttd_role: "definitif",
    ttd_digital: false,
    semester: sem,
    ta,
    tmt: hariIni(),
    use_custom_no: false,
    custom_no: "",
    tentang: applyToken(cfg.tentang, sem, ta),
    menimbang: cfg.menimbang.map(x => applyToken(x, sem, ta)).join("\n"),
    mengingat: cfg.mengingat.map(x => applyToken(x, sem, ta)).join("\n"),
    memperhatikan: applyToken(cfg.memperhatikan, sem, ta),
    diktum_kesatu: applyToken(cfg.diktum_kesatu, sem, ta),
    diktum_kedua: applyToken(cfg.diktum_kedua, sem, ta),
    diktum_ketiga: applyToken(cfg.diktum_ketiga, sem, ta),
    diktum_keempat: "Keputusan ini berlaku sejak tanggal ditetapkan, dan apabila di kemudian hari terdapat kekeliruan dalam keputusan ini akan diadakan perbaikan sebagaimana mestinya.",
    tembusan: TEMBUSAN_DEFAULT.join("\n"),
    personil: cfg.mode === "personil" ? [emptyPersonRow(cfg.jabatanDefault || "")] : [],
    mengajar: cfg.mode === "pembagian" ? [emptyMengajarRow()] : [],
    tambahan: cfg.mode === "pembagian" ? [emptyTambahanRow()] : []
  };
  return base;
}

/* ---------- Halaman Utama SK (Admin Only) ---------- */
async function skPage(activeTab){
  if(!isAdmin()){ nav("beranda"); return; }
  if(activeTab) skTab = activeTab;
  const m = $("#main");
  skLangkah = 1;
  m.innerHTML = `<div class="head"><h2>Pembuatan Surat Keputusan (SK)</h2></div><div class="empty">Memuat…</div>`;
  await suratCtx();
  const {data, error} = await sb.from("silima_surat_log").select("*").in("jenis", Object.keys(SK_JENIS)).order("created_at", {ascending:false}).limit(300);
  if(error){
    m.innerHTML = `<div class="head"><h2>Pembuatan Surat Keputusan (SK)</h2></div><div class="note bad">Gagal memuat riwayat SK: ${esc(error.message)}</div>`;
    return;
  }
  riwayatSk = (data || []).sort(window.sortByNomorSurat || ((a, b) => (Number(a.nomor_urut) || 0) - (Number(b.nomor_urut) || 0)));
  if(!skDraft) skDraft = buildInitialSkDraft("sk_pembagian_tugas");

  m.innerHTML = `<div class="head"><h2>Pembuatan Surat Keputusan (SK)</h2><span class="badge">Khusus Admin</span></div>
  <div class="tabs">
    <button class="tab ${skTab === "buat" ? "on" : ""}" data-skt="buat">Buat SK Baru</button>
    <button class="tab ${skTab === "nomor" ? "on" : ""}" data-skt="nomor">Atur Nomor SK</button>
    <button class="tab ${skTab === "riwayat" ? "on" : ""}" data-skt="riwayat">Riwayat SK (${riwayatSk.length})</button>
  </div>
  <div id="sk-body"></div>`;

  document.querySelectorAll(".tab[data-skt]").forEach(b => b.onclick = () => { editingSk = null; skPage(b.dataset.skt); });
  if(skTab === "buat") renderSkTabBuat();
  else if(skTab === "nomor") renderSkTabNomor();
  else renderSkTabRiwayat();
}

/* ---------- Tab: Buat SK ---------- */
let skLangkah = 1;   // langkah isian SK di HP
function renderSkTabBuat(){
  const d = skDraft, cfg = SK_JENIS[d.jenis];
  const nextNo = editingSk ? editingSk.nomor_urut : getNextNomorUrut(d.jenis, d.tgl, riwayatSk);
  const guruOpts = `<option value="">-- Pilih dari Data Guru --</option>` + S.guru.map(g => `<option value="${g.id}">${esc(g.nama)}${g.nip ? " · " + esc(g.nip) : ""}</option>`).join("");

  $("#sk-body").innerHTML = `
  <div class="panel pad">
    ${editingSk ? `<div class="note" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <span><b>Mode Edit SK:</b> Mengubah SK nomor <b>${esc(editingSk.nomor_lengkap)}</b></span>
      <button type="button" class="btn sec sm" id="sk_cancel_edit">Batal Edit</button>
    </div>` : ""}
    <div id="sk_isian">
    <div class="grid" data-langkah="1">
      <div><label>Jenis SK Sekolah *</label>
        <select id="sk_jenis" ${editingSk ? "disabled" : ""}>${Object.entries(SK_JENIS).map(([k, v]) => `<option value="${k}" ${d.jenis === k ? "selected" : ""}>${esc(v.n)}</option>`).join("")}</select>
      </div>
      <div><label>Tanggal Penetapan *</label><input id="sk_tgl" type="date" value="${esc(d.tgl)}"></div>
      <div><label>Nomor Urut SK (otomatis, dapat diubah) *</label><input id="sk_no" type="number" min="1" value="${nextNo}"></div>
      <div><label>Pratinjau Nomor SK</label><div class="preview-no" id="sk_prev">-</div></div>
      <div><label>Tempat Ditetapkan *</label><input id="sk_tmpt" type="text" placeholder="Contoh: Sarroanging" value="${esc(d.tmpt)}"></div>
      <div><label>Status Penandatangan</label>
        <select id="sk_role">
          <option value="definitif" ${d.ttd_role === "definitif" ? "selected" : ""}>Kepala Sekolah</option>
          <option value="plt" ${d.ttd_role === "plt" ? "selected" : ""}>Plt. Kepala Sekolah</option>
          <option value="plh" ${d.ttd_role === "plh" ? "selected" : ""}>Plh. Kepala Sekolah</option>
        </select>
      </div>
      <div><label>Semester</label>
        <select id="sk_sem">
          <option value="Ganjil" ${d.semester === "Ganjil" ? "selected" : ""}>Ganjil</option>
          <option value="Genap" ${d.semester === "Genap" ? "selected" : ""}>Genap</option>
        </select>
      </div>
      <div><label>Tahun Pelajaran *</label><input id="sk_ta" type="text" placeholder="Contoh: 2026/2027" value="${esc(d.ta)}"></div>
      <div class="full" style="margin-top:10px">
        <label style="display:flex;gap:8px;align-items:center;font-weight:400;color:var(--tx);cursor:pointer;margin:0">
          <input type="checkbox" id="sk_use_custom" ${d.use_custom_no ? "checked" : ""}>Gunakan nomor SK kustom (isi manual penuh, tidak mengikuti format otomatis)
        </label>
        <div id="sk_custom_wrap" ${d.use_custom_no ? "" : "hidden"} style="margin-top:6px">
          <input id="sk_custom_no" type="text" placeholder="Contoh: 800/012/UPT-SMPN.STP-5/XII/2026" value="${esc(d.custom_no)}">
        </div>
      </div>
      ${(ASET.ttd_kepsek || ASET.stempel) ? `<div class="full"><label style="display:flex;gap:8px;align-items:center;font-weight:400;color:var(--tx);cursor:pointer;margin-top:10px"><input type="checkbox" id="sk_dig" ${d.ttd_digital ? "checked" : ""}>Sertakan tanda tangan digital &amp; stempel Kepala Sekolah pada SK ini</label></div>` : ""}
    </div>

    <div class="sk-sec" data-langkah="3">
      <div class="sk-sec-head">
        <b>Judul &amp; Konsiderans SK (dapat disesuaikan)</b>
        <button type="button" class="btn sec sm" id="sk_reset_tpl">Muat Ulang Template</button>
      </div>
      <label style="margin-top:4px">Tentang (Judul SK) *</label>
      <input id="sk_tentang" type="text" value="${esc(d.tentang)}">
      <div class="grid">
        <div>
          <label>Menimbang (1 baris = 1 poin a, b, c…)</label>
          <textarea id="sk_menimbang" rows="4">${esc(d.menimbang)}</textarea>
        </div>
        <div>
          <label>Mengingat (1 baris = 1 poin 1, 2, 3…)</label>
          <textarea id="sk_mengingat" rows="4">${esc(d.mengingat)}</textarea>
        </div>
      </div>
      <label>Memperhatikan (opsional — kosongkan jika tidak dipakai)</label>
      <input id="sk_memperhatikan" type="text" value="${esc(d.memperhatikan)}">
    </div>

    <div id="sk_body_spec" data-langkah="2"></div>

    <div class="sk-sec" data-langkah="4">
      <div class="sk-sec-head"><b>Diktum Keputusan &amp; Tembusan</b></div>
      <label style="margin-top:4px">KESATU</label>
      <textarea id="sk_d1" rows="2">${esc(d.diktum_kesatu)}</textarea>
      <label>KEDUA</label>
      <textarea id="sk_d2" rows="2">${esc(d.diktum_kedua)}</textarea>
      <label>KETIGA (opsional — kosongkan jika tidak perlu)</label>
      <textarea id="sk_d3" rows="2">${esc(d.diktum_ketiga)}</textarea>
      <label>KEEMPAT (penutup)</label>
      <textarea id="sk_d4" rows="2">${esc(d.diktum_keempat)}</textarea>
      <label>Tembusan (1 baris = 1 poin; kosongkan jika tanpa tembusan)</label>
      <textarea id="sk_tembusan" rows="3">${esc(d.tembusan)}</textarea>
    </div>

    <div data-langkah="5" class="hp periksa" id="sk_periksa"></div>
    <div class="err" id="sk_err" role="alert"></div>
    <div class="row pc">
      ${editingSk ? `<button type="button" class="btn sec" id="sk_cancel_btn">Batal</button>` : ""}
      <button type="button" class="btn sec" id="sk_preview_only">Pratinjau Tanpa Simpan</button>
      <button type="button" class="btn" id="sk_save">${editingSk ? "Simpan perubahan" : "Simpan dan cetak"}</button>
    </div>
    </div>
  </div>`;

  // Render bagian khusus sesuai jenis SK
  if(cfg.mode === "pembagian") renderBuilderPembagian(guruOpts);
  else renderBuilderPersonil(guruOpts);

  bertahap($("#sk_isian"), {
    judul: ["SK apa yang mau dibuat?", "Siapa yang ditetapkan?", "Judul dan dasar SK", "Isi keputusan", "Periksa SK-nya"],
    galat: $("#sk_err"), mulai: skLangkah, pindah: k => { skLangkah = k; },
    periksa: () => { const b = collectSkData(true); if(!b) return false; lembar($("#sk_periksa"), buildSkDoc(b)); return true; },
    simpan: editingSk ? "Simpan perubahan" : "Simpan dan cetak", tombol: () => $("#sk_save").click()
  });

  const updatePrev = () => {
    const custom = $("#sk_use_custom").checked, cVal = $("#sk_custom_no").value.trim();
    const autoNo = formatNomorLengkap($("#sk_no").value, d.jenis, $("#sk_tgl").value, KODE_SK_DEFAULT);
    $("#sk_prev").textContent = (custom && cVal) ? cVal : autoNo;
  };
  const syncNo = () => { $("#sk_no").value = getNextNomorUrut(d.jenis, $("#sk_tgl").value, riwayatSk); updatePrev(); };

  $("#sk_jenis").onchange = () => {
    skDraft = buildInitialSkDraft($("#sk_jenis").value);
    renderSkTabBuat();
  };
  $("#sk_tgl").onchange = () => { d.tgl = $("#sk_tgl").value; if(!editingSk) syncNo(); else updatePrev(); };
  $("#sk_no").oninput = updatePrev;
  if(editingSk){
    const cancelSkEdit = () => { editingSk = null; skDraft = buildInitialSkDraft("sk_pembagian_tugas"); skPage("riwayat"); };
    $("#sk_cancel_edit").onclick = cancelSkEdit;
    $("#sk_cancel_btn").onclick = cancelSkEdit;
  }
  $("#sk_use_custom").onchange = () => {
    d.use_custom_no = $("#sk_use_custom").checked;
    $("#sk_custom_wrap").hidden = !d.use_custom_no;
    updatePrev();
  };
  $("#sk_custom_no").oninput = () => { d.custom_no = $("#sk_custom_no").value; updatePrev(); };
  $("#sk_reset_tpl").onclick = () => {
    const sem = $("#sk_sem").value, ta = $("#sk_ta").value.trim() || defaultTa();
    const fresh = buildInitialSkDraft(d.jenis);
    fresh.tgl = $("#sk_tgl").value;
    fresh.tmpt = $("#sk_tmpt").value;
    fresh.semester = sem;
    fresh.ta = ta;
    fresh.tentang = applyToken(cfg.tentang, sem, ta);
    fresh.menimbang = cfg.menimbang.map(x => applyToken(x, sem, ta)).join("\n");
    fresh.mengingat = cfg.mengingat.map(x => applyToken(x, sem, ta)).join("\n");
    fresh.memperhatikan = applyToken(cfg.memperhatikan, sem, ta);
    fresh.diktum_kesatu = applyToken(cfg.diktum_kesatu, sem, ta);
    fresh.diktum_kedua = applyToken(cfg.diktum_kedua, sem, ta);
    fresh.diktum_ketiga = applyToken(cfg.diktum_ketiga, sem, ta);
    fresh.personil = d.personil;
    fresh.mengajar = d.mengajar;
    fresh.tambahan = d.tambahan;
    skDraft = fresh;
    renderSkTabBuat();
    toast("Template SK diperbarui sesuai semester & tahun pelajaran");
  };
  $("#sk_preview_only").onclick = () => {
    const built = collectSkData(false);
    if(!built) return;
    showDoc(buildSkDoc(built), {size:"215mm 330mm", margin:"12mm 18mm"});
  };
  $("#sk_save").onclick = () => simpanDanCetakSk();
  updatePrev();
}

/* ---------- Builder: Personil (Non-ASN, Kalab, Perpus, Waka, Ekskul, TU, Bujang, Bendahara, Operator) ---------- */
function renderBuilderPersonil(guruOpts){
  const cfg = SK_JENIS[skDraft.jenis];
  $("#sk_body_spec").innerHTML = `
  <div class="sk-sec">
    <div class="sk-sec-head">
      <b>Data Penerima SK (${skDraft.personil.length} orang)</b>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        ${S.guru.length ? `<select id="sk_pick_guru" style="width:auto;max-width:240px;padding:5px 8px;font-size:12.5px">${guruOpts}</select>` : ""}
        <button type="button" class="btn sec sm" id="sk_add_person">+ Tambah Orang (Manual)</button>
      </div>
    </div>
    <p class="pm">Pilih dari Data Guru untuk isi otomatis, atau ketik langsung jika belum ada di Data Guru (mis. Non ASN, Staf TU, atau Bujang). Jika lebih dari 1 orang, otomatis dicetak dalam format tabel.</p>
    <div id="sk_person_list"></div>
  </div>`;

  const drawList = () => {
    $("#sk_person_list").innerHTML = skDraft.personil.map((p, idx) => `
      <div class="sk-item" data-pidx="${idx}">
        <div class="sk-item-head">
          <b>Penerima #${idx + 1}</b>
          <div style="display:flex;gap:6px;align-items:center">
            ${S.guru.length ? `<select class="sk-p-fill" data-idx="${idx}" style="width:auto;max-width:210px;padding:4px 8px;font-size:12px">${guruOpts}</select>` : ""}
            ${skDraft.personil.length > 1 ? `<button type="button" class="btn sec sm sk-p-del" data-idx="${idx}" style="color:var(--bad)">Hapus</button>` : ""}
          </div>
        </div>
        <div class="grid3">
          <div><label style="margin-top:4px">Nama Lengkap *</label><input data-pf="nama" data-idx="${idx}" value="${esc(p.nama)}" placeholder="Nama lengkap & gelar"></div>
          <div><label style="margin-top:4px">NIP / NUPTK / NIK</label><input data-pf="nip" data-idx="${idx}" value="${esc(p.nip)}" placeholder="Kosongkan jika belum ada"></div>
          <div><label style="margin-top:4px">Tempat, Tanggal Lahir</label><input data-pf="ttl" data-idx="${idx}" value="${esc(p.ttl)}" placeholder="Contoh: Jeneponto, 12 Mei 1990"></div>
          <div><label>Pendidikan / Pangkat-Gol</label><input data-pf="gol" data-idx="${idx}" value="${esc(p.gol)}" placeholder="Contoh: S1 / Penata Muda, III/a"></div>
          <div><label>Jabatan / Tugas Ditetapkan *</label><input data-pf="jabatan" data-idx="${idx}" value="${esc(p.jabatan)}" placeholder="${esc(cfg.jabatanDefault || "")}"></div>
          <div><label>TMT / Keterangan</label><input data-pf="ket" data-idx="${idx}" value="${esc(p.ket)}" placeholder="Contoh: TMT 1 Juli 2026 / Pramuka"></div>
        </div>
      </div>`).join("");

    document.querySelectorAll("[data-pf]").forEach(inp => inp.oninput = () => {
      skDraft.personil[Number(inp.dataset.idx)][inp.dataset.pf] = inp.value;
    });
    document.querySelectorAll(".sk-p-fill").forEach(sel => sel.onchange = () => {
      const g = S.guru.find(x => String(x.id) === String(sel.value));
      if(!g) return;
      const idx = Number(sel.dataset.idx);
      const curJab = skDraft.personil[idx].jabatan || cfg.jabatanDefault || "";
      skDraft.personil[idx] = {
        nama: g.nama || "",
        nip: g.nip || g.nuptk || "",
        ttl: lahir(g),
        gol: g.pangkat_golongan || g.status_kepegawaian || "",
        jabatan: curJab,
        ket: skDraft.personil[idx].ket || ""
      };
      drawList();
    });
    document.querySelectorAll(".sk-p-del").forEach(btn => btn.onclick = () => {
      skDraft.personil.splice(Number(btn.dataset.idx), 1);
      drawList();
    });
  };

  if($("#sk_pick_guru")) $("#sk_pick_guru").onchange = () => {
    const g = S.guru.find(x => String(x.id) === String($("#sk_pick_guru").value));
    if(!g) return;
    const rowObj = {
      nama: g.nama || "",
      nip: g.nip || g.nuptk || "",
      ttl: lahir(g),
      gol: g.pangkat_golongan || g.status_kepegawaian || "",
      jabatan: cfg.jabatanDefault || "",
      ket: ""
    };
    if(skDraft.personil.length === 1 && !skDraft.personil[0].nama.trim()) skDraft.personil[0] = rowObj;
    else skDraft.personil.push(rowObj);
    $("#sk_pick_guru").value = "";
    drawList();
  };
  $("#sk_add_person").onclick = () => {
    skDraft.personil.push(emptyPersonRow(cfg.jabatanDefault || ""));
    drawList();
  };
  drawList();
}

/* ---------- Builder: SK Pembagian Tugas (Lampiran I & Lampiran II) ---------- */
function renderBuilderPembagian(guruOpts){
  $("#sk_body_spec").innerHTML = `
  <div class="sk-sec">
    <div class="sk-sec-head">
      <b>Lampiran I — Pembagian Tugas Mengajar Guru (<span id="sk_tot_jam">0</span> JP)</b>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${window.ROSTER ? `<button type="button" class="btn sm" id="sk_m_roster">Tarik Jadwal dari Roster</button>` : ""}
        ${S.guru.length ? `<button type="button" class="btn sec sm" id="sk_m_all">Muat Semua Data Guru</button>` : ""}
        <button type="button" class="btn sec sm" id="sk_m_add">+ Tambah Baris</button>
      </div>
    </div>
    <div class="tw">
      <table class="sk-mini">
        <thead><tr><th style="width:36px">No</th><th style="min-width:190px">Nama / NIP</th><th style="min-width:120px">Pangkat / Status</th><th style="min-width:140px">Mata Pelajaran</th><th style="width:105px">Kelas</th><th style="width:70px">Jml Jam</th><th style="width:110px">Ket</th><th style="width:54px"></th></tr></thead>
        <tbody id="sk_m_body"></tbody>
      </table>
    </div>
  </div>

  <div class="sk-sec">
    <div class="sk-sec-head">
      <b>Lampiran II — Pembagian Tugas Tambahan</b>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn sec sm" id="sk_t_add">+ Tambah Baris</button>
      </div>
    </div>
    <div class="tw">
      <table class="sk-mini">
        <thead><tr><th style="width:36px">No</th><th style="min-width:210px">Nama / NIP</th><th style="min-width:210px">Tugas Tambahan / Jabatan</th><th style="width:95px">Ekuivalen JP</th><th style="min-width:120px">Keterangan</th><th style="width:54px"></th></tr></thead>
        <tbody id="sk_t_body"></tbody>
      </table>
    </div>
  </div>`;

  const updateTotalJam = () => {
    const tot = skDraft.mengajar.reduce((s, r) => s + (parseFloat(r.jam) || 0), 0);
    $("#sk_tot_jam").textContent = Number.isInteger(tot) ? tot : tot.toFixed(1);
  };

  const drawMengajar = () => {
    $("#sk_m_body").innerHTML = skDraft.mengajar.map((r, i) => `
      <tr>
        <td style="text-align:center">${i + 1}</td>
        <td>
          ${S.guru.length ? `<select class="sk-m-pick" data-idx="${i}" style="margin-bottom:4px;font-size:11.5px">${guruOpts}</select>` : ""}
          <input data-mf="nama" data-idx="${i}" value="${esc(r.nama)}" placeholder="Nama Guru">
          <input data-mf="nip" data-idx="${i}" value="${esc(r.nip)}" placeholder="NIP / NUPTK" style="margin-top:3px;font-size:11.5px">
        </td>
        <td>
          <input data-mf="gol" data-idx="${i}" value="${esc(r.gol)}" placeholder="Golongan">
          <input data-mf="status" data-idx="${i}" value="${esc(r.status)}" placeholder="PNS/PPPK/GTT" style="margin-top:3px;font-size:11.5px">
        </td>
        <td><input data-mf="mapel" data-idx="${i}" value="${esc(r.mapel)}" placeholder="Mata Pelajaran"></td>
        <td><input data-mf="kelas" data-idx="${i}" value="${esc(r.kelas)}" placeholder="VII, VIII, IX"></td>
        <td><input data-mf="jam" data-idx="${i}" type="number" min="0" step="any" value="${esc(r.jam)}"></td>
        <td><input data-mf="ket" data-idx="${i}" value="${esc(r.ket)}" placeholder="Ket"></td>
        <td><button type="button" class="btn sec sm sk-m-del" data-idx="${i}" style="color:var(--bad)">✕</button></td>
      </tr>`).join("");

    document.querySelectorAll("[data-mf]").forEach(inp => inp.oninput = () => {
      skDraft.mengajar[Number(inp.dataset.idx)][inp.dataset.mf] = inp.value;
      if(inp.dataset.mf === "jam") updateTotalJam();
    });
    document.querySelectorAll(".sk-m-pick").forEach(sel => sel.onchange = () => {
      const g = S.guru.find(x => String(x.id) === String(sel.value));
      if(!g) return;
      const idx = Number(sel.dataset.idx);
      skDraft.mengajar[idx].nama = g.nama || "";
      skDraft.mengajar[idx].nip = g.nip || g.nuptk || "";
      skDraft.mengajar[idx].gol = g.pangkat_golongan || "-";
      skDraft.mengajar[idx].status = g.status_kepegawaian || g.jabatan || "";
      drawMengajar();
    });
    document.querySelectorAll(".sk-m-del").forEach(btn => btn.onclick = () => {
      if(skDraft.mengajar.length === 1) skDraft.mengajar[0] = emptyMengajarRow();
      else skDraft.mengajar.splice(Number(btn.dataset.idx), 1);
      drawMengajar();
    });
    updateTotalJam();
  };

  const drawTambahan = () => {
    $("#sk_t_body").innerHTML = skDraft.tambahan.map((r, i) => `
      <tr>
        <td style="text-align:center">${i + 1}</td>
        <td>
          ${S.guru.length ? `<select class="sk-t-pick" data-idx="${i}" style="margin-bottom:4px;font-size:11.5px">${guruOpts}</select>` : ""}
          <input data-tf="nama" data-idx="${i}" value="${esc(r.nama)}" placeholder="Nama Guru / Pegawai">
          <input data-tf="nip" data-idx="${i}" value="${esc(r.nip)}" placeholder="NIP / NUPTK" style="margin-top:3px;font-size:11.5px">
        </td>
        <td><input data-tf="tugas" data-idx="${i}" value="${esc(r.tugas)}" placeholder="Mis. Waka Kurikulum / Wali Kelas VII"></td>
        <td><input data-tf="ekuiv" data-idx="${i}" value="${esc(r.ekuiv)}" placeholder="Mis. 12 JP"></td>
        <td><input data-tf="ket" data-idx="${i}" value="${esc(r.ket)}" placeholder="Ket"></td>
        <td><button type="button" class="btn sec sm sk-t-del" data-idx="${i}" style="color:var(--bad)">✕</button></td>
      </tr>`).join("");

    document.querySelectorAll("[data-tf]").forEach(inp => inp.oninput = () => {
      skDraft.tambahan[Number(inp.dataset.idx)][inp.dataset.tf] = inp.value;
    });
    document.querySelectorAll(".sk-t-pick").forEach(sel => sel.onchange = () => {
      const g = S.guru.find(x => String(x.id) === String(sel.value));
      if(!g) return;
      const idx = Number(sel.dataset.idx);
      skDraft.tambahan[idx].nama = g.nama || "";
      skDraft.tambahan[idx].nip = g.nip || g.nuptk || "";
      if(!skDraft.tambahan[idx].tugas && g.tugas_tambahan) skDraft.tambahan[idx].tugas = g.tugas_tambahan;
      drawTambahan();
    });
    document.querySelectorAll(".sk-t-del").forEach(btn => btn.onclick = () => {
      if(skDraft.tambahan.length === 1) skDraft.tambahan[0] = emptyTambahanRow();
      else skDraft.tambahan.splice(Number(btn.dataset.idx), 1);
      drawTambahan();
    });
  };

  if($("#sk_m_roster")) $("#sk_m_roster").onclick = () => {
    if(!window.ROSTER || !window.ROSTER.teachers.length){
      toast("Data guru atau jadwal di Roster masih kosong.", true);
      return;
    }
    const rows = window.ROSTER.getPembagianTugasRows(S.guru);
    if(!rows.length){ toast("Tidak ada jadwal mengajar di Roster.", true); return; }
    skDraft.mengajar = rows;
    const dgTugas = S.guru.filter(g => g.tugas_tambahan);
    if(dgTugas.length){
      skDraft.tambahan = dgTugas.map(g => ({
        nama: g.nama || "",
        nip: g.nip || g.nuptk || "",
        tugas: g.tugas_tambahan || "",
        ekuiv: "",
        ket: ""
      }));
    }
    drawMengajar();
    drawTambahan();
    toast(`${rows.length} baris pembagian tugas ditarik otomatis dari Roster`);
  };
  if($("#sk_m_all")) $("#sk_m_all").onclick = () => {
    if(!S.guru.length) return;
    skDraft.mengajar = S.guru.map(g => ({
      nama: g.nama || "",
      nip: g.nip || g.nuptk || "",
      gol: g.pangkat_golongan || "-",
      status: g.status_kepegawaian || g.jabatan || "",
      mapel: "",
      kelas: "VII, VIII, IX",
      jam: "24",
      ket: ""
    }));
    const dgTugas = S.guru.filter(g => g.tugas_tambahan);
    if(dgTugas.length){
      skDraft.tambahan = dgTugas.map(g => ({
        nama: g.nama || "",
        nip: g.nip || g.nuptk || "",
        tugas: g.tugas_tambahan || "",
        ekuiv: "",
        ket: ""
      }));
    }
    drawMengajar();
    drawTambahan();
    toast(`${S.guru.length} guru dimuat ke tabel pembagian tugas`);
  };
  $("#sk_m_add").onclick = () => { skDraft.mengajar.push(emptyMengajarRow()); drawMengajar(); };
  $("#sk_t_add").onclick = () => { skDraft.tambahan.push(emptyTambahanRow()); drawTambahan(); };

  drawMengajar();
  drawTambahan();
}

/* ---------- Validasi, Simpan & Cetak SK ---------- */
function collectSkData(strict = true){
  const E = $("#sk_err"); E.textContent = "";
  const jk = $("#sk_jenis").value, cfg = SK_JENIS[jk];
  const tgl = $("#sk_tgl").value, noUrut = Number($("#sk_no").value), tmpt = $("#sk_tmpt").value.trim();
  const ta = $("#sk_ta").value.trim(), tentang = $("#sk_tentang").value.trim();

  if(!tgl){ E.textContent = "Tanggal penetapan SK wajib diisi."; return null; }
  if(!noUrut || noUrut < 1){ E.textContent = "Nomor urut SK harus minimal 1."; return null; }
  if(!tmpt){ E.textContent = "Tempat ditetapkan wajib diisi."; return null; }
  if(!tentang){ E.textContent = "Judul/Tentang SK wajib diisi."; return null; }

  const useCustom = !!$("#sk_use_custom")?.checked;
  const customNo = $("#sk_custom_no")?.value.trim() || "";
  if(useCustom && !customNo){ E.textContent = "Isi nomor SK kustom atau nonaktifkan centang nomor kustom."; return null; }

  const lines = id => ($(id)?.value || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const d = {
    jenis: jk,
    tgl,
    tmpt,
    ttd_role: $("#sk_role").value,
    ttd_digital: !!$("#sk_dig")?.checked,
    semester: $("#sk_sem").value,
    ta: ta || defaultTa(),
    use_custom_no: useCustom,
    custom_no: customNo,
    tentang,
    menimbang: lines("#sk_menimbang"),
    mengingat: lines("#sk_mengingat"),
    memperhatikan: $("#sk_memperhatikan").value.trim(),
    diktum_kesatu: $("#sk_d1").value.trim(),
    diktum_kedua: $("#sk_d2").value.trim(),
    diktum_ketiga: $("#sk_d3").value.trim(),
    diktum_keempat: $("#sk_d4").value.trim(),
    tembusan: lines("#sk_tembusan")
  };

  let namaUtama = "";
  if(cfg.mode === "pembagian"){
    d.mengajar = skDraft.mengajar.filter(r => r.nama.trim());
    d.tambahan = skDraft.tambahan.filter(r => r.nama.trim() || r.tugas.trim());
    if(strict && !d.mengajar.length){ E.textContent = "Isi minimal satu guru pada Lampiran I Pembagian Tugas Mengajar."; return null; }
    namaUtama = `Pembagian Tugas Sem. ${d.semester} ${d.ta}`;
  } else {
    d.personil = skDraft.personil.filter(p => p.nama.trim());
    if(strict && !d.personil.length){ E.textContent = "Isi minimal satu nama penerima SK."; return null; }
    if(strict && d.personil.some(p => !p.jabatan.trim())){ E.textContent = "Lengkapi Jabatan / Tugas yang ditetapkan pada penerima SK."; return null; }
    namaUtama = d.personil.map(p => p.nama.trim()).join(", ") || cfg.n;
  }

  const autoNo = formatNomorLengkap(noUrut, jk, tgl, KODE_SK_DEFAULT);
  const nomorLengkap = (useCustom && customNo) ? customNo : autoNo;
  const s = sekolah();
  const jab = d.ttd_role === "plt" ? "Plt. Kepala Sekolah" : d.ttd_role === "plh" ? "Plh. Kepala Sekolah" : "Kepala Sekolah";
  d.penandatangan = `${s.kep} (${jab})`;

  // Sinkronkan draft
  Object.assign(skDraft, {
    tgl: d.tgl, tmpt: d.tmpt, ttd_role: d.ttd_role, ttd_digital: d.ttd_digital,
    semester: d.semester, ta: d.ta, use_custom_no: d.use_custom_no, custom_no: d.custom_no,
    tentang: d.tentang, menimbang: d.menimbang.join("\n"), mengingat: d.mengingat.join("\n"),
    memperhatikan: d.memperhatikan, diktum_kesatu: d.diktum_kesatu, diktum_kedua: d.diktum_kedua,
    diktum_ketiga: d.diktum_ketiga, diktum_keempat: d.diktum_keempat, tembusan: d.tembusan.join("\n")
  });

  return { jenis: jk, noUrut, nomor_lengkap: nomorLengkap, nama_utama: namaUtama, detail: d };
}

async function simpanDanCetakSk(){
  const built = collectSkData(true);
  if(!built) return;
  const { jenis: jk, noUrut, nomor_lengkap, nama_utama, detail: d } = built;
  const E = $("#sk_err");

  lsSet("silima_last_tempat", d.tmpt);
  const yr = new Date(d.tgl + "T00:00:00").getFullYear(), key = `${jk}_${yr}`;

  $("#sk_save").disabled = true;
  if(!d.use_custom_no){
    let dupQ = sb.from("silima_surat_log").select("nomor_lengkap").eq("jenis", jk).eq("nomor_urut", noUrut)
      .gte("tanggal_surat", `${yr}-01-01`).lte("tanggal_surat", `${yr}-12-31`);
    if(editingSk) dupQ = dupQ.neq("id", editingSk.id);
    const dup = await dupQ.limit(1);
    if(dup.data?.length){
      $("#sk_save").disabled = false;
      E.textContent = `Nomor urut ${noUrut} sudah dipakai (${dup.data[0].nomor_lengkap}). Gunakan nomor berikutnya.`;
      return;
    }
  }

  const payload = {
    jenis: jk,
    nomor_urut: noUrut,
    nomor_lengkap,
    tanggal_surat: d.tgl,
    nama_utama,
    detail: d
  };

  if(editingSk){
    const res = await sb.from("silima_surat_log").update(payload).eq("id", editingSk.id).select();
    $("#sk_save").disabled = false;
    if(res.error){
      E.textContent = res.error.message || "Gagal menyimpan perubahan SK.";
      return;
    }
    if(!res.data?.length){
      E.textContent = "Perubahan tidak tersimpan: periksa izin edit di database.";
      return;
    }
    editingSk = null;
    skDraft = buildInitialSkDraft(jk);
    toast("Perubahan SK disimpan: " + nomor_lengkap);
    showDoc(buildSkDoc(built), {size:"215mm 330mm", margin:"12mm 18mm"});
    skPage("riwayat");
    return;
  }

  const res = await sb.from("silima_surat_log").insert(payload);
  $("#sk_save").disabled = false;

  if(res.error){
    const msg = res.error.message || "";
    const low = msg.toLowerCase();
    E.textContent = (low.includes("check") || low.includes("foreign key") || low.includes("violates"))
      ? `Database belum mengenal jenis SK baru (${msg}). Jalankan file migrasi_sk.sql di Supabase SQL Editor.`
      : msg;
    return;
  }

  if(!d.use_custom_no && NOMOR[key] !== undefined){
    NOMOR[key] = noUrut + 1;
    await sb.from("silima_nomor_urut").upsert({jenis: jk, tahun: yr, berikutnya: noUrut + 1});
  }

  toast("SK tersimpan: " + nomor_lengkap);
  showDoc(buildSkDoc(built), {size:"215mm 330mm", margin:"12mm 18mm"});
  skPage("buat");
}

/* ---------- Generator HTML Cetak Resmi SK ---------- */
function buildSkDoc(record){
  const d = record.detail, cfg = SK_JENIS[record.jenis], s = sekolah();
  const pre = d.ttd_role === "plt" ? "Plt. Kepala " : d.ttd_role === "plh" ? "Plh. Kepala " : "Kepala ";
  const kepFull = pre + s.nama;
  const listOl = (arr, type = "1") => arr?.length ? `<ol type="${type}">${arr.map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : "-";

  const personHtml = () => {
    const ps = d.personil || [];
    if(!ps.length) return "";
    if(ps.length === 1){
      const p = ps[0];
      return `<table class="sk-bio">
        ${row("Nama", p.nama, 175)}
        ${p.nip ? row("NIP / NUPTK", p.nip, 175) : ""}
        ${p.ttl ? row("Tempat, Tanggal Lahir", p.ttl, 175) : ""}
        ${p.gol ? row("Pangkat / Golongan", p.gol, 175) : ""}
        ${row("Jabatan / Tugas", p.jabatan, 175)}
        ${p.ket ? row("Keterangan / TMT", p.ket, 175) : ""}
      </table>`;
    }
    return `<table class="sk-tbl">
      <thead><tr><th style="width:32px">No</th><th>Nama / NIP</th><th>Pangkat / Pend.</th><th>Jabatan / Tugas</th><th>Ket / TMT</th></tr></thead>
      <tbody>${ps.map((p, i) => `<tr>
        <td style="text-align:center">${i + 1}</td>
        <td><b>${esc(p.nama)}</b>${p.nip ? `<br><span style="font-size:9pt">NIP/NUPTK: ${esc(p.nip)}</span>` : ""}${p.ttl ? `<br><span style="font-size:9pt">TTL: ${esc(p.ttl)}</span>` : ""}</td>
        <td>${esc(p.gol || "-")}</td>
        <td>${esc(p.jabatan)}</td>
        <td>${esc(p.ket || "-")}</td>
      </tr>`).join("")}</tbody>
    </table>`;
  };

  const jabTtd = d.ttd_role === "plt" ? "Plt. Kepala Sekolah" : d.ttd_role === "plh" ? "Plh. Kepala Sekolah" : "Kepala Sekolah";
  const ttdBlock = () => `
    <div class="sk-ttd-wrap">
      <div class="sk-ttd-box">
        ${ttdMetaHtml(d.tmpt || "Sarroanging", tglIndo(d.tgl))}
        <div class="sk-ttd-nama">
          ${esc(jabTtd)}
          ${d.ttd_digital ? ttdBox(true) : `<div style="height:68px"></div>`}
          <b><u>${esc(s.kep)}</u></b>${s.nip ? `<br>NIP. ${esc(s.nip)}` : ""}
        </div>
      </div>
    </div>`;

  const lampiranPembagian = () => {
    if(cfg.mode !== "pembagian") return "";
    const mj = d.mengajar || [], tbList = d.tambahan || [];
    const totalJam = mj.reduce((acc, r) => acc + (parseFloat(r.jam) || 0), 0);
    const lampHead = (noLamp) => `
      <div class="sk-lamp-head">
        <table>
          <tr><td style="width:115px"><b>LAMPIRAN ${noLamp}</b></td><td style="width:10px">:</td><td><b>KEPUTUSAN ${esc(kepFull.toUpperCase())}</b></td></tr>
          <tr><td>NOMOR</td><td>:</td><td>${esc(record.nomor_lengkap)}</td></tr>
          <tr><td>TANGGAL</td><td>:</td><td>${tglIndo(d.tgl)}</td></tr>
          <tr><td>TENTANG</td><td>:</td><td>${esc(d.tentang)}</td></tr>
        </table>
      </div>`;

    let html = `<div class="sk-lampiran">
      ${lampHead("I")}
      <div class="sk-lamp-judul">PEMBAGIAN TUGAS GURU DALAM KEGIATAN PROSES BELAJAR MENGAJAR<br>SEMESTER ${esc((d.semester || "").toUpperCase())} TAHUN PELAJARAN ${esc(d.ta)}</div>
      <table class="sk-tbl">
        <thead><tr><th style="width:32px">No</th><th>Nama / NIP</th><th>Pangkat / Status</th><th>Mata Pelajaran</th><th style="width:78px">Kelas</th><th style="width:52px">Jml Jam</th><th>Ket</th></tr></thead>
        <tbody>${mj.map((r, i) => `<tr>
          <td style="text-align:center">${i + 1}</td>
          <td><b>${esc(r.nama)}</b>${r.nip ? `<br><span style="font-size:9pt">NIP. ${esc(r.nip)}</span>` : ""}</td>
          <td>${esc(r.gol || "-")}${r.status ? `<br><span style="font-size:9pt">${esc(r.status)}</span>` : ""}</td>
          <td>${esc(r.mapel || "-")}</td>
          <td style="text-align:center">${esc(r.kelas || "-")}</td>
          <td style="text-align:center">${esc(r.jam || "-")}</td>
          <td>${esc(r.ket || "")}</td>
        </tr>`).join("")}
        <tr><td colspan="5" style="text-align:center"><b>Jumlah Total Jam Mengajar</b></td><td style="text-align:center"><b>${Number.isInteger(totalJam) ? totalJam : totalJam.toFixed(1)}</b></td><td></td></tr>
        </tbody>
      </table>
      ${ttdBlock()}
    </div>`;

    if(tbList.length){
      html += `<div class="sk-lampiran">
        ${lampHead("II")}
        <div class="sk-lamp-judul">PEMBAGIAN TUGAS TAMBAHAN GURU DAN TENAGA KEPENDIDIKAN<br>SEMESTER ${esc((d.semester || "").toUpperCase())} TAHUN PELAJARAN ${esc(d.ta)}</div>
        <table class="sk-tbl">
          <thead><tr><th style="width:34px">No</th><th>Nama / NIP</th><th>Tugas Tambahan / Jabatan</th><th style="width:90px">Ekuivalen JP</th><th>Keterangan</th></tr></thead>
          <tbody>${tbList.map((r, i) => `<tr>
            <td style="text-align:center">${i + 1}</td>
            <td><b>${esc(r.nama)}</b>${r.nip ? `<br><span style="font-size:9pt">NIP. ${esc(r.nip)}</span>` : ""}</td>
            <td>${esc(r.tugas || "-")}</td>
            <td style="text-align:center">${esc(r.ekuiv || "-")}</td>
            <td>${esc(r.ket || "")}</td>
          </tr>`).join("")}</tbody>
        </table>
        ${ttdBlock()}
      </div>`;
    }
    return html;
  };

  return `<div class="sk-doc">
    ${kopHtml()}
    <div class="sk-title">
      <b>KEPUTUSAN ${esc(kepFull.toUpperCase())}</b>
      <div class="sk-no">NOMOR : ${esc(record.nomor_lengkap)}</div>
      <div>TENTANG</div>
      <div class="sk-tentang">${esc(d.tentang)}</div>
    </div>
    <div class="sk-pejabat">${esc(kepFull.toUpperCase())}</div>
    <table class="sk-kons">
      <tr><td class="sk-lbl">Menimbang</td><td class="sk-col">:</td><td>${listOl(d.menimbang, "a")}</td></tr>
      <tr><td class="sk-lbl">Mengingat</td><td class="sk-col">:</td><td>${listOl(d.mengingat, "1")}</td></tr>
      ${d.memperhatikan ? `<tr><td class="sk-lbl">Memperhatikan</td><td class="sk-col">:</td><td>${esc(d.memperhatikan)}</td></tr>` : ""}
    </table>
    <div class="sk-memutuskan">MEMUTUSKAN :</div>
    <table class="sk-kons">
      <tr><td class="sk-lbl">Menetapkan</td><td class="sk-col">:</td><td></td></tr>
      <tr><td class="sk-lbl">KESATU</td><td class="sk-col">:</td><td>${esc(d.diktum_kesatu)}${cfg.mode === "personil" ? personHtml() : ""}</td></tr>
      ${d.diktum_kedua ? `<tr><td class="sk-lbl">KEDUA</td><td class="sk-col">:</td><td>${esc(d.diktum_kedua)}</td></tr>` : ""}
      ${d.diktum_ketiga ? `<tr><td class="sk-lbl">KETIGA</td><td class="sk-col">:</td><td>${esc(d.diktum_ketiga)}</td></tr>` : ""}
      ${d.diktum_keempat ? `<tr><td class="sk-lbl">${d.diktum_ketiga ? "KEEMPAT" : "KETIGA"}</td><td class="sk-col">:</td><td>${esc(d.diktum_keempat)}</td></tr>` : ""}
    </table>
    ${ttdBlock()}
    ${d.tembusan?.length ? `<div class="sk-tembusan"><b>Tembusan:</b><ol>${d.tembusan.map(t => `<li>${esc(t)}</li>`).join("")}</ol></div>` : ""}
    ${lampiranPembagian()}
  </div>`;
}

/* ---------- Tab: Atur Nomor Urut SK ---------- */
function renderSkTabNomor(){
  const yrNow = new Date().getFullYear();
  $("#sk-body").innerHTML = `
  <div class="panel pad">
    <div class="note" style="margin-bottom:16px"><b>Pengaturan Nomor Urut SK (${yrNow})</b><br>
      Sesuaikan angka urut berikutnya untuk setiap jenis SK jika melanjutkan dari buku agenda SK sekolah. Tersimpan di Supabase untuk admin.</div>
    <div class="tw"><table>
      <thead><tr><th>Jenis SK</th><th>Kode Arsip</th><th>Nomor Terakhir</th><th style="width:170px">Nomor Berikutnya</th><th>Contoh Format Lengkap</th></tr></thead>
      <tbody>${Object.entries(SK_JENIS).map(([jk, v]) => {
        const maxDb = riwayatSk.filter(r => r.jenis === jk && new Date(r.tanggal_surat + "T00:00:00").getFullYear() === yrNow)
                               .reduce((m, r) => Math.max(m, Number(r.nomor_urut) || 0), 0);
        const nextVal = getNextNomorUrut(jk, hariIni(), riwayatSk);
        return `<tr><td><b>${esc(v.n)}</b></td><td><span class="badge">${esc(S.arsip[jk] || KODE_SK_DEFAULT[jk] || "400.3.5.8")}</span></td>
          <td>${maxDb ? String(maxDb).padStart(3, "0") : "<span style='color:var(--mut)'>Belum ada</span>"}</td>
          <td><input type="number" min="1" class="sk-no-cfg" data-jk="${jk}" value="${nextVal}"></td>
          <td><code id="skex_${jk}" style="color:var(--pri);font-weight:600">${formatNomorLengkap(nextVal, jk, hariIni(), KODE_SK_DEFAULT)}</code></td></tr>`;
      }).join("")}</tbody>
    </table></div>
    <div class="row">
      <button class="btn sec" id="skBtnResetNo">Reset Ikuti Riwayat</button>
      <button class="btn" id="skBtnSaveNo">Simpan Pengaturan Nomor SK</button>
    </div>
  </div>`;

  document.querySelectorAll(".sk-no-cfg").forEach(inp => {
    inp.oninput = () => { $("#skex_" + inp.dataset.jk).textContent = formatNomorLengkap(inp.value, inp.dataset.jk, hariIni(), KODE_SK_DEFAULT); };
  });
  $("#skBtnSaveNo").onclick = async () => {
    const rows = [...document.querySelectorAll(".sk-no-cfg")]
      .map(inp => ({jenis:inp.dataset.jk, tahun:yrNow, berikutnya:Number(inp.value)}))
      .filter(r => r.berikutnya >= 1 && (NOMOR[`${r.jenis}_${r.tahun}`] !== undefined || r.berikutnya !== nomorOtomatis(r.jenis, r.tahun, riwayatSk)));
    if(!rows.length){ toast("Tidak ada perubahan dari nomor otomatis"); return; }
    const {error} = await sb.from("silima_nomor_urut").upsert(rows);
    if(error){ toast("Gagal menyimpan: " + error.message, true); return; }
    rows.forEach(r => NOMOR[`${r.jenis}_${r.tahun}`] = r.berikutnya);
    toast("Nomor urut SK disimpan");
  };
  $("#skBtnResetNo").onclick = async () => {
    const {error} = await sb.from("silima_nomor_urut").delete().eq("tahun", yrNow).in("jenis", Object.keys(SK_JENIS));
    if(error){ toast("Gagal mereset: " + error.message, true); return; }
    Object.keys(NOMOR).forEach(k => { if(k.endsWith("_" + yrNow) && k.startsWith("sk_")) delete NOMOR[k]; });
    toast("Nomor urut SK kembali mengikuti riwayat"); renderSkTabNomor();
  };
}

/* ---------- Tab: Riwayat SK ---------- */
function renderSkTabRiwayat(){
  $("#sk-body").innerHTML = `
  <div class="panel">
    <div class="tools">
      <select id="skr_jenis"><option value="">Semua Jenis SK</option>${Object.entries(SK_JENIS).map(([k, v]) => `<option value="${k}">${esc(v.n)}</option>`).join("")}</select>
      <input id="skr_q" placeholder="Cari nama penerima atau nomor SK…">
    </div>
    <div class="tw" id="sk_rw"></div>
    <div class="foot" id="sk_rw_ft"></div>
  </div>`;

  const draw = () => {
    const fj = $("#skr_jenis").value, fq = ($("#skr_q").value || "").toLowerCase();
    const sorter = window.sortByNomorSurat || ((a, b) => (Number(a.nomor_urut) || 0) - (Number(b.nomor_urut) || 0));
    const list = riwayatSk
      .filter(r => (!fj || r.jenis === fj) && (!fq || (r.nama_utama || "").toLowerCase().includes(fq) || (r.nomor_lengkap || "").toLowerCase().includes(fq) || (r.detail?.tentang || "").toLowerCase().includes(fq)))
      .sort(sorter);
    $("#sk_rw").innerHTML = list.length
      ? `<table><thead><tr><th>Tanggal</th><th>Nomor SK</th><th>Jenis SK</th><th>Penerima / Keterangan</th><th></th></tr></thead><tbody>${
          list.map(r => `<tr>
            <td>${tglIndo(r.tanggal_surat)}</td>
            <td><b>${esc(r.nomor_lengkap)}</b></td>
            <td><span class="badge">${esc(SK_JENIS[r.jenis]?.n || r.jenis)}</span></td>
            <td>${esc(r.nama_utama)}</td>
            <td class="act">
              <button class="btn sec sm" data-sk-act="cetak" data-id="${esc(r.id)}">Cetak Ulang</button>
              <button class="btn sec sm" data-sk-act="edit" data-id="${esc(r.id)}">Edit</button>
              <button class="btn sec sm" data-sk-act="salin" data-id="${esc(r.id)}">Salin</button>
              <button class="btn sec sm" style="color:var(--bad)" data-sk-act="hapus" data-id="${esc(r.id)}">Hapus</button>
            </td>
          </tr>`).join("")
        }</tbody></table>`
      : `<div class="empty">Belum ada riwayat SK yang cocok.</div>`;
    $("#sk_rw_ft").textContent = `Menampilkan ${list.length} dari ${riwayatSk.length} SK`;
  };

  $("#sk_rw").onclick = async e => {
    const b = e.target.closest("button[data-sk-act]"); if(!b) return;
    const r = riwayatSk.find(x => String(x.id) === String(b.dataset.id));
    if(!r) return;
    if(b.dataset.skAct === "cetak"){
      showDoc(buildSkDoc(r), {size:"215mm 330mm", margin:"12mm 18mm"});
    } else if(b.dataset.skAct === "edit" || b.dataset.skAct === "salin"){
      const isEdit = b.dataset.skAct === "edit";
      const dt = r.detail || {};
      editingSk = isEdit ? r : null;
      skDraft = {
        ...buildInitialSkDraft(r.jenis),
        ...dt,
        jenis: r.jenis,
        tgl: r.tanggal_surat || dt.tgl || hariIni(),
        menimbang: Array.isArray(dt.menimbang) ? dt.menimbang.join("\n") : (dt.menimbang || ""),
        mengingat: Array.isArray(dt.mengingat) ? dt.mengingat.join("\n") : (dt.mengingat || ""),
        tembusan: Array.isArray(dt.tembusan) ? dt.tembusan.join("\n") : (dt.tembusan || ""),
        personil: Array.isArray(dt.personil) && dt.personil.length ? JSON.parse(JSON.stringify(dt.personil)) : [],
        mengajar: Array.isArray(dt.mengajar) && dt.mengajar.length ? JSON.parse(JSON.stringify(dt.mengajar)) : [],
        tambahan: Array.isArray(dt.tambahan) && dt.tambahan.length ? JSON.parse(JSON.stringify(dt.tambahan)) : []
      };
      toast(isEdit ? "Mode edit SK: " + r.nomor_lengkap : "Data SK disalin ke formulir baru");
      skPage("buat");
    } else if(b.dataset.skAct === "hapus"){
      if(!confirm(`Hapus riwayat SK nomor "${r.nomor_lengkap}"?`)) return;
      const {data, error} = await sb.from("silima_surat_log").delete().eq("id", r.id).select();
      if(error){ toast(error.message, true); return; }
      if(!data?.length){ toast("SK tidak terhapus: periksa izin hapus di database.", true); return; }
      toast("Riwayat SK dihapus"); skPage("riwayat");
    }
  };

  $("#skr_jenis").onchange = draw;
  $("#skr_q").oninput = draw;
  draw();
}
