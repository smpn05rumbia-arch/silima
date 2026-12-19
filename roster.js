/* =====================================================================
   SILIMA & ROSTER TERPADU - Modul Manajemen Roster & Jadwal Pelajaran
   Terhubung langsung ke Supabase (roster_data) dan state SILIMA (S.guru, SC, ASET)
   ===================================================================== */

const ROSTER_STORAGE_KEY = 'roster_smp5_v12_smp_unit_name';
const ROSTER_TIME_KEY = 'roster_smp5_v12_time_config';
const ALL_DAYS_LIST = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const PRINT_PAPERS = { f4: { w: 215, h: 330 }, legal: { w: 216, h: 356 }, a4: { w: 210, h: 297 } };
const TEACHER_PALETTE = [
  '#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed', '#0891b2',
  '#db2777', '#4f46e5', '#16a34a', '#ea580c', '#9333ea', '#0284c7',
  '#65a30d', '#e11d48', '#0d9488', '#b45309'
];

const DEFAULT_ROMBEL_CONFIG = { VII: 1, VIII: 1, IX: 1 };

const DEFAULT_SCHOOL_CONFIG = {
  govHeader: "PEMERINTAH KABUPATEN JENEPONTO",
  deptHeader: "DINAS PENDIDIKAN DAN KEBUDAYAAN",
  schoolName: "UPT SMP NEGERI SATAP 5 RUMBIA",
  schoolAddress: "Sarroanging, Desa Bontomanai, Kec. Rumbia, Kabupaten Jeneponto",
  npsn: "40314628",
  academicYear: "2026/2027 - Semester Ganjil",
  principalName: "SUDIRMAN P, S.Pd.I., M.Pd.",
  principalNip: "",
  govLogo: "data:image/png;base64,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",
  schoolLogo: ""
};

function createDefaultBreaksByDay() {
  const out = {};
  ALL_DAYS_LIST.forEach(d => {
    out[d] = [{ name: "ISTIRAHAT 1", startTime: "09:30", endTime: "10:00" }];
  });
  return out;
}

const DEFAULT_TIME_CONFIG = {
  kbmStartTime: "07:30",
  jpDuration: 40,
  maxPeriodsRegular: 8,
  maxPeriods5Days: 9,
  maxPeriodsFriday: 6,
  enableMorningActivities: true,
  morningActivities: [
    { day: "Senin", title: "Upacara Bendera", startTime: "07:15", endTime: "08:10" }
  ],
  breaksByDay: createDefaultBreaksByDay()
};

const DEFAULT_SUBJECTS = [
  { code: "PP", name: "PPKn / P.Pancasila", targetVII: 3, targetVIII: 3, targetIX: 3 },
  { code: "PA", name: "Pend. Agama Islam", targetVII: 3, targetVIII: 3, targetIX: 1 },
  { code: "BA", name: "Bahasa Indonesia", targetVII: 6, targetVIII: 6, targetIX: 6 },
  { code: "MT", name: "Matematika", targetVII: 5, targetVIII: 5, targetIX: 5 },
  { code: "IA", name: "Ilmu Pengetahuan Alam", targetVII: 5, targetVIII: 5, targetIX: 5 },
  { code: "BI", name: "Bahasa Inggris", targetVII: 4, targetVIII: 4, targetIX: 4 },
  { code: "OR", name: "Pend. Jasmani (PJOK)", targetVII: 3, targetVIII: 3, targetIX: 3 },
  { code: "IT", name: "Informatika", targetVII: 2, targetVIII: 2, targetIX: 2 },
  { code: "SB", name: "Seni Budaya", targetVII: 3, targetVIII: 0, targetIX: 0 },
  { code: "MK", name: "Muatan Lokal", targetVII: 2, targetVIII: 2, targetIX: 2 },
  { code: "IS", name: "Ilmu Pengetahuan Sosial", targetVII: 4, targetVIII: 4, targetIX: 4 },
  { code: "KKA", name: "Koding dan Kecerdasan Artifisial", targetVII: 2, targetVIII: 0, targetIX: 0 },
  { code: "P5", name: "Projek P5", targetVII: 0, targetVIII: 0, targetIX: 0 }
];

function normalizeTimeConfig(rawObj) {
  const base = JSON.parse(JSON.stringify(DEFAULT_TIME_CONFIG));
  const merged = Object.assign(base, rawObj || {});
  const normalizedByDay = {};
  ALL_DAYS_LIST.forEach(d => {
    if (rawObj && rawObj.breaksByDay && Array.isArray(rawObj.breaksByDay[d])) {
      normalizedByDay[d] = JSON.parse(JSON.stringify(rawObj.breaksByDay[d]));
    } else if (rawObj && Array.isArray(rawObj.breaks)) {
      normalizedByDay[d] = d === "Jumat"
        ? rawObj.breaks.slice(0, 1).map(b => ({ ...b }))
        : JSON.parse(JSON.stringify(rawObj.breaks));
    } else {
      normalizedByDay[d] = JSON.parse(JSON.stringify(DEFAULT_TIME_CONFIG.breaksByDay[d]));
    }
  });
  merged.breaksByDay = normalizedByDay;
  return merged;
}

function buildRombelLabels(rombelConfig) {
  const levels = ['VII', 'VIII', 'IX'];
  const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const list = [];
  levels.forEach(lvl => {
    const count = Math.max(1, Math.min(8, parseInt(rombelConfig[lvl] || 1, 10)));
    if (count === 1) list.push(lvl);
    else for (let i = 0; i < count; i++) list.push(`${lvl} ${letters[i]}`);
  });
  return list;
}

function generateDefaultSchedule(rombelConfig = DEFAULT_ROMBEL_CONFIG) {
  const classes = buildRombelLabels(rombelConfig);
  const sched = {};
  ALL_DAYS_LIST.forEach(day => {
    sched[day] = {};
    const maxP = day === "Jumat" ? 6 : 9;
    for (let p = 1; p <= maxP; p++) {
      sched[day][p] = {};
      classes.forEach(c => { sched[day][p][c] = { teacherCode: "", subjectCode: "" }; });
    }
  });
  return sched;
}

function timeToMinutes(tStr) {
  if (!tStr || typeof tStr !== 'string') return 0;
  const parts = tStr.split(/[:.]/);
  if (parts.length < 2) return 0;
  return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
}

function minutesToTime(mins) {
  const safeMins = ((mins % 1440) + 1440) % 1440;
  const h = Math.floor(safeMins / 60);
  const m = safeMins % 60;
  return `${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')}`;
}

function compressLogoFile(file, maxSize = 320, callback) {
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxSize || height > maxSize) {
        if (width >= height) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      callback(canvas.toDataURL('image/png', 0.85));
    };
    img.onerror = () => callback(e.target.result);
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function isValidSmpName(name) {
  if (!name || typeof name !== 'string') return false;
  const cleaned = name.trim();
  if (!cleaned) return false;
  return /\b(smp|smpn|mts)\b/i.test(cleaned) || /smp\s*(negeri|satap|islam|swasta|terpadu|it|plus)/i.test(cleaned);
}

function writeStorageSafe(key, valueStr) {
  try {
    if (window.localStorage) { window.localStorage.setItem(key, valueStr); return { ok: true, backend: 'localStorage' }; }
  } catch (_) {}
  return { ok: false, backend: 'memory' };
}

function readStorageSafe(key) {
  try { return window.localStorage ? window.localStorage.getItem(key) : null; } catch (_) { return null; }
}

function rosterApp() {
  return {
    activeTab: 'master',
    workDays: 5,
    selectedDayFilter: 'ALL',
    highlightTeacher: '',
    selectedClassView: 'VII',
    selectedTeacherView: '01',
    printPaper: 'f4',
    printOrient: 'landscape',
    printShowTeacherOnClass: false,
    printUseDigitalSign: false,
    selectedBreakDay: 'Senin',
    allDays: ALL_DAYS_LIST,

    rombelConfig: JSON.parse(JSON.stringify(DEFAULT_ROMBEL_CONFIG)),
    teachers: [],
    subjects: JSON.parse(JSON.stringify(DEFAULT_SUBJECTS)),
    schedule: generateDefaultSchedule(DEFAULT_ROMBEL_CONFIG),
    conflicts: [],
    timeConfig: normalizeTimeConfig(DEFAULT_TIME_CONFIG),
    draftTimeConfig: normalizeTimeConfig(DEFAULT_TIME_CONFIG),
    schoolConfig: JSON.parse(JSON.stringify(DEFAULT_SCHOOL_CONFIG)),

    unlocked: false,
    remoteLoaded: false,
    syncStatus: 'connecting',
    pushTimer: null,
    refreshing: false,

    modalFeedback: { type: 'success', message: '' },
    showRombelModal: false,
    tempRombelConfig: { VII: 1, VIII: 1, IX: 1 },
    showTimeModal: false,
    showSlotModal: false,
    modalSlot: { day: '', period: 1, classId: 'VII', subjectCode: '', teacherCode: '', batchCount: 1 },
    showSubjectModal: false,
    isEditSubjectMode: false,
    subjectForm: { oldCode: '', code: '', name: '', targetVII: 0, targetVIII: 0, targetIX: 0 },
    showTeacherModal: false,
    isEditTeacherMode: false,
    teacherForm: { oldCode: '', code: '', name: '', color: '#3b82f6', guruId: null },

    get classes() {
      return buildRombelLabels(this.rombelConfig);
    },

    get activeDays() {
      return this.workDays === 5 ? ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"] : ALL_DAYS_LIST;
    },

    get filteredDays() {
      if (this.selectedDayFilter === 'ALL') return this.activeDays;
      return this.activeDays.filter(d => d === this.selectedDayFilter);
    },

    initApp() {
      this.loadSavedData();
      this.ensureValidSelectedClass();
      this.recalculateConflicts();
      this.loadPrintPrefs();

      if (typeof window._pendingAdminState === 'boolean') {
        this.unlocked = window._pendingAdminState;
      }

      // Register bridge so app.js and sk.js can interact directly with Roster
      window.ROSTER = this;

      this.$watch('activeTab', () => setTimeout(() => window.lucide?.createIcons(), 40));
      this.$watch('showRombelModal', () => setTimeout(() => window.lucide?.createIcons(), 40));
      this.$watch('showTimeModal', () => setTimeout(() => window.lucide?.createIcons(), 40));
      this.$watch('showSlotModal', () => setTimeout(() => window.lucide?.createIcons(), 40));
      this.$watch('showSubjectModal', () => setTimeout(() => window.lucide?.createIcons(), 40));
      this.$watch('showTeacherModal', () => setTimeout(() => window.lucide?.createIcons(), 40));
      this.$watch('conflicts', () => this.updateConflictBadge());
      this.$watch('syncStatus', () => this.updateTopSyncBadge());

      setTimeout(() => {
        window.lucide?.createIcons();
        this.updateConflictBadge();
        this.updateTopSyncBadge();
      }, 80);
    },

    hasDigitalSign() {
      return Boolean(window.ASET && (window.ASET.ttd_kepsek || window.ASET.stempel));
    },

    updateConflictBadge() {
      const badge = document.getElementById('nav-conflict-badge');
      if (!badge) return;
      if (this.conflicts.length > 0) {
        badge.textContent = String(this.conflicts.length);
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    },

    updateTopSyncBadge() {
      if (typeof window.setSyncBadge === 'function') window.setSyncBadge(this.syncStatus);
    },

    setAdminState(isAdm) {
      this.unlocked = Boolean(isAdm);
    },

    notify(type, title, message) {
      if (typeof window.notifyToast === 'function') {
        window.notifyToast(type, title, message);
      } else if (typeof window.toast === 'function') {
        window.toast(`${title}: ${message}`, type === 'error');
      }
    },

    setModalAlert(type, message) {
      this.modalFeedback = { type, message };
    },

    ensureValidSelectedClass() {
      if (!this.classes.includes(this.selectedClassView)) {
        this.selectedClassView = this.classes[0] || 'VII';
      }
      if (this.teachers.length && !this.teachers.some(t => t.code === this.selectedTeacherView)) {
        this.selectedTeacherView = this.teachers[0].code;
      }
    },

    applyPayload(parsed) {
      this.rombelConfig = Object.assign(JSON.parse(JSON.stringify(DEFAULT_ROMBEL_CONFIG)), parsed.rombelConfig || {});
      this.teachers = Array.isArray(parsed.teachers) ? parsed.teachers : [];
      this.subjects = Array.isArray(parsed.subjects) && parsed.subjects.length ? parsed.subjects : JSON.parse(JSON.stringify(DEFAULT_SUBJECTS));
      this.schedule = parsed.schedule || generateDefaultSchedule(this.rombelConfig);
      this.workDays = parsed.workDays || 5;
      this.timeConfig = normalizeTimeConfig(parsed.timeConfig || {});
      this.schoolConfig = Object.assign(JSON.parse(JSON.stringify(DEFAULT_SCHOOL_CONFIG)), parsed.schoolConfig || {});
      this.presensiGuruOrder = Array.isArray(parsed.presensiGuruOrder) ? parsed.presensiGuruOrder.map(String) : null;
      this.ensureValidSelectedClass();
      this.recalculateConflicts();
      this.syncSchoolConfigToApp();
    },

    buildPayload() {
      return {
        rombelConfig: this.rombelConfig,
        teachers: this.teachers,
        subjects: this.subjects,
        schedule: this.schedule,
        workDays: this.workDays,
        timeConfig: this.timeConfig,
        schoolConfig: this.schoolConfig,
        presensiGuruOrder: this.presensiGuruOrder || null
      };
    },

    syncSchoolConfigToApp() {
      if (typeof window.onSchoolConfigChanged === 'function') {
        window.onSchoolConfigChanged(this.schoolConfig);
      }
    },

    async pullRemote() {
      const client = window.sb;
      if (!client) return;
      this.syncStatus = 'connecting';
      try {
        const { data, error } = await client.from('roster_data').select('payload').eq('id', 1).maybeSingle();
        if (error) throw error;
        if (data && data.payload) {
          this.applyPayload(data.payload);
          writeStorageSafe(ROSTER_STORAGE_KEY, JSON.stringify(data.payload));
          this.remoteLoaded = true;
          this.syncStatus = 'synced';
        } else {
          this.remoteLoaded = true;
          if (this.unlocked) await this.pushRemote(true);
          else this.syncStatus = 'empty';
        }
      } catch (e) {
        console.error('Gagal memuat roster_data:', e);
        this.syncStatus = 'offline';
      }
    },

    async refreshData() {
      if (this.refreshing || !window.sb) return;
      this.refreshing = true;
      try {
        if (this.pushTimer) {
          clearTimeout(this.pushTimer);
          this.pushTimer = null;
          await this.pushRemote(true);
        }
        await this.pullRemote();
      } finally {
        this.refreshing = false;
      }
    },

    schedulePush() {
      if (!window.sb || !this.unlocked || !this.remoteLoaded) return;
      if (this.pushTimer) clearTimeout(this.pushTimer);
      this.syncStatus = 'saving';
      this.pushTimer = setTimeout(() => this.pushRemote(false), 600);
    },

    async pushRemote(silent) {
      if (!window.sb || !this.unlocked) return;
      try {
        const { error } = await window.sb.from('roster_data').upsert({
          id: 1,
          payload: this.buildPayload(),
          updated_at: new Date().toISOString()
        });
        if (error) throw error;
        this.remoteLoaded = true;
        this.syncStatus = 'synced';
      } catch (e) {
        console.error('Gagal menyimpan roster_data:', e);
        this.syncStatus = 'error';
        if (!silent) this.notify('error', 'Gagal Menyimpan ke Server', 'Perubahan hanya tersimpan lokal. Periksa koneksi internet.');
      }
    },

    guard() {
      if (this.unlocked) return true;
      this.notify('warning', 'Mode Lihat', 'Akun guru hanya dapat melihat & mencetak jadwal. Masuk sebagai admin untuk mengedit.');
      return false;
    },

    loadSavedData() {
      try {
        const raw = readStorageSafe(ROSTER_STORAGE_KEY);
        if (raw) this.applyPayload(JSON.parse(raw));
        const timeRaw = readStorageSafe(ROSTER_TIME_KEY);
        if (timeRaw) this.timeConfig = normalizeTimeConfig(JSON.parse(timeRaw));
      } catch (e) {
        console.warn('Error loading local roster:', e);
      }
    },

    saveData() {
      writeStorageSafe(ROSTER_TIME_KEY, JSON.stringify(this.timeConfig));
      const payload = this.buildPayload();
      const res = writeStorageSafe(ROSTER_STORAGE_KEY, JSON.stringify(payload));
      this.syncSchoolConfigToApp();
      this.schedulePush();
      return { ok: true, backend: res.backend };
    },

    clearLocalData() {
      try {
        window.localStorage?.removeItem(ROSTER_STORAGE_KEY);
        window.localStorage?.removeItem(ROSTER_TIME_KEY);
      } catch (_) {}
      this.remoteLoaded = false;
      this.rombelConfig = JSON.parse(JSON.stringify(DEFAULT_ROMBEL_CONFIG));
      this.teachers = [];
      this.subjects = JSON.parse(JSON.stringify(DEFAULT_SUBJECTS));
      this.schedule = generateDefaultSchedule(this.rombelConfig);
      this.schoolConfig = JSON.parse(JSON.stringify(DEFAULT_SCHOOL_CONFIG));
      this.timeConfig = normalizeTimeConfig(DEFAULT_TIME_CONFIG);
      this.presensiGuruOrder = null;
      this.recalculateConflicts();
    },

    // ===== Config Actions =====
    getMaxPeriods(day) {
      if (day === "Jumat") return Number(this.timeConfig?.maxPeriodsFriday) || 6;
      return this.workDays === 5
        ? (Number(this.timeConfig?.maxPeriods5Days) || 9)
        : (Number(this.timeConfig?.maxPeriodsRegular) || 8);
    },

    setWorkDays(days) {
      if (!this.guard()) return;
      this.workDays = days;
      if (this.selectedDayFilter !== 'ALL' && !this.activeDays.includes(this.selectedDayFilter)) {
        this.selectedDayFilter = 'ALL';
      }
      this.allDays.forEach(day => {
        const maxP = this.getMaxPeriods(day);
        if (!this.schedule[day]) this.schedule[day] = {};
        for (let p = 1; p <= maxP; p++) {
          if (!this.schedule[day][p]) this.schedule[day][p] = {};
          this.classes.forEach(c => {
            if (!this.schedule[day][p][c]) this.schedule[day][p][c] = { teacherCode: "", subjectCode: "" };
          });
        }
      });
      this.saveData();
      this.recalculateConflicts();
      this.notify('success', 'Hari Efektif Diperbarui', `Jadwal diatur menjadi ${days} hari kerja (${days === 5 ? '9 JP/hari, Jumat 6 JP' : '8 JP/hari, Jumat 6 JP'}).`);
    },

    openRombelModal() {
      if (!this.guard()) return;
      this.tempRombelConfig = {
        VII: this.rombelConfig.VII || 1,
        VIII: this.rombelConfig.VIII || 1,
        IX: this.rombelConfig.IX || 1
      };
      this.showRombelModal = true;
    },

    previewRombelLabels(level, count) {
      const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
      const c = Math.max(1, Math.min(8, parseInt(count || 1, 10)));
      if (c === 1) return [level];
      return Array.from({ length: c }, (_, i) => `${level} ${letters[i]}`);
    },

    getAllPreviewLabels() {
      return buildRombelLabels(this.tempRombelConfig);
    },

    saveRombelConfig() {
      const oldConfig = { ...this.rombelConfig };
      const newConfig = {
        VII: Math.max(1, Math.min(8, parseInt(this.tempRombelConfig.VII || 1, 10))),
        VIII: Math.max(1, Math.min(8, parseInt(this.tempRombelConfig.VIII || 1, 10))),
        IX: Math.max(1, Math.min(8, parseInt(this.tempRombelConfig.IX || 1, 10)))
      };
      const levels = ['VII', 'VIII', 'IX'];
      const newClasses = buildRombelLabels(newConfig);

      this.allDays.forEach(day => {
        const maxP = day === "Jumat" ? 6 : 9;
        if (!this.schedule[day]) this.schedule[day] = {};
        for (let p = 1; p <= maxP; p++) {
          if (!this.schedule[day][p]) this.schedule[day][p] = {};
          const dayPeriodObj = this.schedule[day][p];
          levels.forEach(lvl => {
            if (oldConfig[lvl] === 1 && newConfig[lvl] > 1) {
              const oldSlot = dayPeriodObj[lvl] || { teacherCode: "", subjectCode: "" };
              dayPeriodObj[`${lvl} A`] = { ...oldSlot };
              delete dayPeriodObj[lvl];
            } else if (oldConfig[lvl] > 1 && newConfig[lvl] === 1) {
              const firstSlot = dayPeriodObj[`${lvl} A`] || { teacherCode: "", subjectCode: "" };
              dayPeriodObj[lvl] = { ...firstSlot };
            }
          });
          newClasses.forEach(c => {
            if (!dayPeriodObj[c]) dayPeriodObj[c] = { teacherCode: "", subjectCode: "" };
          });
        }
      });

      this.rombelConfig = newConfig;
      this.schedule = JSON.parse(JSON.stringify(this.schedule));
      this.ensureValidSelectedClass();
      this.saveData();
      this.recalculateConflicts();
      this.showRombelModal = false;
      this.notify('success', 'Rombel Diterapkan', `${newClasses.length} rombel aktif: ${newClasses.join(', ')}.`);
    },

    // Update schoolConfig from Pengaturan Sekolah page
    updateSchoolConfig(newCfg) {
      this.schoolConfig = Object.assign(JSON.parse(JSON.stringify(DEFAULT_SCHOOL_CONFIG)), newCfg || {});
      this.saveData();
    },

    async setPresensiGuruOrder(ids) {
      this.presensiGuruOrder = Array.isArray(ids) && ids.length ? ids.map(String) : null;
      this.saveData();
      if (this.unlocked && window.sb) {
        if (this.pushTimer) {
          clearTimeout(this.pushTimer);
          this.pushTimer = null;
        }
        await this.pushRemote(true);
      }
    },

    // ===== Time Engine =====
    getDayTimeline(day) {
      const timeline = [];
      const maxPeriods = this.getMaxPeriods(day);
      const jpDuration = Number(this.timeConfig.jpDuration) || 40;
      let currentMin = timeToMinutes(this.timeConfig.kbmStartTime || "07:30");
      let firstPeriod = 1;

      if (this.timeConfig.enableMorningActivities && this.timeConfig.morningActivities) {
        const mAct = this.timeConfig.morningActivities.find(a => a.day === day);
        if (mAct && mAct.startTime && mAct.endTime) {
          const mStart = timeToMinutes(mAct.startTime);
          const mEnd = timeToMinutes(mAct.endTime);
          firstPeriod = 2;
          timeline.push({
            type: 'MORNING_ACT',
            period: 1,
            title: mAct.title || 'Kegiatan Pagi',
            startTimeStr: minutesToTime(mStart),
            endTimeStr: minutesToTime(mEnd),
            timeLabel: `${minutesToTime(mStart)} - ${minutesToTime(mEnd)}`
          });
          if (mEnd > currentMin) currentMin = mEnd;
        }
      }

      const dayBreaks = (this.timeConfig.breaksByDay && Array.isArray(this.timeConfig.breaksByDay[day]))
        ? this.timeConfig.breaksByDay[day] : [];
      const sortedBreaks = [...dayBreaks]
        .map((b, idx) => ({ ...b, breakIndex: idx }))
        .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

      for (let p = firstPeriod; p <= maxPeriods; p++) {
        const matchedBreak = sortedBreaks.find(b => {
          if (b._used) return false;
          const bStart = timeToMinutes(b.startTime);
          const bEnd = timeToMinutes(b.endTime);
          return Math.abs(bStart - currentMin) <= 5 || (currentMin >= bStart && currentMin < bEnd);
        });
        if (matchedBreak) {
          matchedBreak._used = true;
          const bStart = timeToMinutes(matchedBreak.startTime);
          const bEnd = timeToMinutes(matchedBreak.endTime);
          timeline.push({
            type: 'BREAK',
            breakIndex: matchedBreak.breakIndex,
            name: matchedBreak.name || 'ISTIRAHAT',
            startTimeStr: minutesToTime(bStart),
            endTimeStr: minutesToTime(bEnd),
            timeLabel: `${minutesToTime(bStart)} - ${minutesToTime(bEnd)}`
          });
          currentMin = Math.max(currentMin, bEnd);
        }
        const pStart = currentMin;
        const pEnd = pStart + jpDuration;
        timeline.push({
          type: 'PERIOD',
          period: p,
          startTimeStr: minutesToTime(pStart),
          endTimeStr: minutesToTime(pEnd),
          timeLabel: `${minutesToTime(pStart)} - ${minutesToTime(pEnd)}`
        });
        currentMin = pEnd;
      }

      sortedBreaks.forEach(b => {
        if (!b._used) {
          const bStart = timeToMinutes(b.startTime);
          const bEnd = timeToMinutes(b.endTime);
          timeline.push({
            type: 'BREAK',
            breakIndex: b.breakIndex,
            name: b.name || 'ISTIRAHAT',
            startTimeStr: minutesToTime(bStart),
            endTimeStr: minutesToTime(bEnd),
            timeLabel: `${minutesToTime(bStart)} - ${minutesToTime(bEnd)}`
          });
        }
      });

      return timeline;
    },

    getDayPeriodInfo(day, period) {
      return this.getDayTimeline(day).find(item => (item.type === 'PERIOD' || item.type === 'MORNING_ACT') && item.period === period) || null;
    },

    getDayBreakBySlot(day, breakIdx) {
      const list = (this.timeConfig.breaksByDay && this.timeConfig.breaksByDay[day]) || [];
      return list[breakIdx] || null;
    },

    // Fixed: inspects ALL activeDays to place break rows accurately
    getUnifiedPrintRows() {
      const rows = [];
      const maxBreakCount = Math.max(
        0,
        ...this.activeDays.map(d => ((this.timeConfig.breaksByDay && this.timeConfig.breaksByDay[d]) || []).length)
      );
      const periodBreaksMap = {};
      const placedBreakIndices = new Set();

      this.activeDays.forEach(d => {
        const tl = this.getDayTimeline(d);
        let lastPeriodSeen = 0;
        tl.forEach(item => {
          if (item.type === 'PERIOD' || item.type === 'MORNING_ACT') {
            lastPeriodSeen = item.period;
          } else if (item.type === 'BREAK') {
            if (!periodBreaksMap[lastPeriodSeen]) periodBreaksMap[lastPeriodSeen] = new Set();
            periodBreaksMap[lastPeriodSeen].add(item.breakIndex);
          }
        });
      });

      const maxRowPeriod = Math.max(...this.activeDays.map(d => this.getMaxPeriods(d)));
      for (let p = 1; p <= maxRowPeriod; p++) {
        rows.push({ isBreak: false, period: p, rowKey: 'period-' + p });
        const afterSet = periodBreaksMap[p];
        if (afterSet) {
          [...afterSet].sort((a, b) => a - b).forEach(bIdx => {
            if (!placedBreakIndices.has(bIdx)) {
              placedBreakIndices.add(bIdx);
              rows.push({ isBreak: true, breakIndex: bIdx, name: `ISTIRAHAT ${bIdx + 1}`, rowKey: 'break-' + bIdx });
            }
          });
        }
      }

      for (let bIdx = 0; bIdx < maxBreakCount; bIdx++) {
        if (!placedBreakIndices.has(bIdx)) {
          rows.push({ isBreak: true, breakIndex: bIdx, name: `ISTIRAHAT ${bIdx + 1}`, rowKey: 'break-extra-' + bIdx });
        }
      }
      return rows;
    },

    openTimeModal() {
      if (!this.guard()) return;
      this.modalFeedback = { type: 'success', message: '' };
      this.draftTimeConfig = normalizeTimeConfig(this.timeConfig);
      if (!this.allDays.includes(this.selectedBreakDay)) this.selectedBreakDay = 'Senin';
      this.showTimeModal = true;
    },

    copyBreaksToTargets(targetDays) {
      const src = this.selectedBreakDay;
      const srcBreaks = JSON.parse(JSON.stringify(this.draftTimeConfig.breaksByDay[src] || []));
      const applied = [];
      targetDays.forEach(d => {
        if (d !== src) {
          this.draftTimeConfig.breaksByDay[d] = JSON.parse(JSON.stringify(srcBreaks));
          applied.push(d);
        }
      });
      if (applied.length) {
        this.setModalAlert('warning', `Pola istirahat ${src} disalin ke: ${applied.join(', ')}. Klik "Simpan & Terapkan".`);
      }
    },

    saveTimeConfig() {
      const jpDur = parseInt(this.draftTimeConfig.jpDuration, 10);
      if (!this.draftTimeConfig.kbmStartTime) {
        this.setModalAlert('error', 'Jam Mulai KBM wajib diisi.');
        return;
      }
      if (isNaN(jpDur) || jpDur < 15 || jpDur > 120) {
        this.setModalAlert('error', 'Durasi 1 JP harus antara 15 hingga 120 menit.');
        return;
      }

      const cleanedByDay = {};
      const invalid = [];
      this.allDays.forEach(day => {
        const list = (this.draftTimeConfig.breaksByDay && this.draftTimeConfig.breaksByDay[day]) || [];
        const arr = [];
        list.forEach((brk, idx) => {
          const name = (brk.name || '').trim() || `ISTIRAHAT ${idx + 1}`;
          const startTime = (brk.startTime || '').trim();
          const endTime = (brk.endTime || '').trim();
          if (!startTime || !endTime || timeToMinutes(endTime) <= timeToMinutes(startTime)) {
            invalid.push(`${day} (${name})`);
            return;
          }
          arr.push({ name, startTime, endTime });
        });
        arr.sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
        cleanedByDay[day] = arr;
      });

      if (invalid.length) {
        this.setModalAlert('error', `Periksa jam istirahat pada: ${invalid.join(', ')}.`);
        return;
      }

      this.timeConfig = normalizeTimeConfig({
        kbmStartTime: this.draftTimeConfig.kbmStartTime,
        jpDuration: jpDur,
        maxPeriodsRegular: this.draftTimeConfig.maxPeriodsRegular || 8,
        maxPeriodsFriday: this.draftTimeConfig.maxPeriodsFriday || 6,
        enableMorningActivities: Boolean(this.draftTimeConfig.enableMorningActivities),
        morningActivities: JSON.parse(JSON.stringify(this.draftTimeConfig.morningActivities || [])),
        breaksByDay: cleanedByDay
      });
      this.saveData();
      this.showTimeModal = false;
      this.notify('success', 'Pengaturan Waktu Tersimpan', 'Jam KBM dan istirahat per hari telah diterapkan.');
    },

    addBreak() {
      const day = this.selectedBreakDay || 'Senin';
      if (!this.draftTimeConfig.breaksByDay[day]) this.draftTimeConfig.breaksByDay[day] = [];
      const idx = this.draftTimeConfig.breaksByDay[day].length + 1;
      this.draftTimeConfig.breaksByDay[day].push({ name: `ISTIRAHAT ${idx}`, startTime: "10:00", endTime: "10:15" });
    },

    removeBreak(idx) {
      const day = this.selectedBreakDay || 'Senin';
      (this.draftTimeConfig.breaksByDay[day] || []).splice(idx, 1);
    },

    addMorningActivity() {
      if (!this.draftTimeConfig.morningActivities) this.draftTimeConfig.morningActivities = [];
      this.draftTimeConfig.morningActivities.push({ day: "Selasa", title: "Literasi / Senam Pagi", startTime: "07:15", endTime: "07:45" });
    },

    removeMorningActivity(idx) {
      this.draftTimeConfig.morningActivities.splice(idx, 1);
    },

    // ===== Slot Operations =====
    hasMorningActivity(day) {
      if (!this.timeConfig.enableMorningActivities || !this.timeConfig.morningActivities) return false;
      const a = this.timeConfig.morningActivities.find(x => x.day === day);
      return Boolean(a && a.startTime && a.endTime);
    },

    getSlotData(day, period, classId) {
      if (period === 1 && this.hasMorningActivity(day)) return { teacherCode: "", subjectCode: "" };
      return (this.schedule && this.schedule[day] && this.schedule[day][period] && this.schedule[day][period][classId])
        || { teacherCode: "", subjectCode: "" };
    },

    getTeacherName(code) {
      const t = this.teachers.find(g => g.code === code);
      return t ? t.name : code;
    },

    getTeacherColor(code) {
      const t = this.teachers.find(g => g.code === code);
      return t ? t.color : '#64748b';
    },

    getSubjectName(code) {
      const s = this.subjects.find(m => m.code === code);
      return s ? s.name : code;
    },

    getClassSubjectJP(classId, sCode) {
      let cnt = 0;
      this.activeDays.forEach(d => {
        const maxP = this.getMaxPeriods(d);
        for (let p = 1; p <= maxP; p++) {
          if (this.getSlotData(d, p, classId).subjectCode === sCode) cnt++;
        }
      });
      return cnt;
    },

    getSubjectTargetForClass(subj, classId) {
      if (!subj || !classId) return 0;
      if (classId === 'VII' || classId.startsWith('VII ')) return subj.targetVII || 0;
      if (classId === 'VIII' || classId.startsWith('VIII ')) return subj.targetVIII || 0;
      if (classId === 'IX' || classId.startsWith('IX ')) return subj.targetIX || 0;
      return 0;
    },

    openSlotModal(day, period, classId) {
      if (!this.guard()) return;
      const cur = this.getSlotData(day, period, classId);
      this.modalSlot = {
        day, period, classId,
        subjectCode: cur.subjectCode || '',
        teacherCode: cur.teacherCode || '',
        batchCount: 1
      };
      this.showSlotModal = true;
    },

    saveSlotModal() {
      const { day, period, classId, subjectCode, teacherCode, batchCount } = this.modalSlot;
      const maxP = this.getMaxPeriods(day);
      const count = Math.max(1, Math.min(4, parseInt(batchCount || 1, 10)));
      if (!this.schedule[day]) this.schedule[day] = {};

      let filled = 0;
      for (let offset = 0; offset < count; offset++) {
        const targetP = period + offset;
        if (targetP > maxP) break;
        if (targetP === 1 && this.hasMorningActivity(day)) continue;
        if (!this.schedule[day][targetP]) this.schedule[day][targetP] = {};
        this.schedule[day][targetP][classId] = { teacherCode, subjectCode };
        filled++;
      }

      this.schedule = JSON.parse(JSON.stringify(this.schedule));
      this.saveData();
      this.recalculateConflicts();
      this.showSlotModal = false;
      this.notify('success', 'Slot Jadwal Tersimpan', `${day} Jam ke-${period}${filled > 1 ? ' s.d. ' + (period + filled - 1) : ''} (${classId}) diperbarui.`);
    },

    quickClearSlot(day, period, classId) {
      if (!this.guard()) return;
      if (!this.schedule[day]) this.schedule[day] = {};
      if (!this.schedule[day][period]) this.schedule[day][period] = {};
      this.schedule[day][period][classId] = { teacherCode: "", subjectCode: "" };
      this.schedule = JSON.parse(JSON.stringify(this.schedule));
      this.saveData();
      this.recalculateConflicts();
      this.notify('warning', 'Slot Dikosongkan', `${day} Jam ke-${period} (${classId}) dikosongkan.`);
    },

    clearCurrentSlot() {
      this.modalSlot.subjectCode = '';
      this.modalSlot.teacherCode = '';
      this.modalSlot.batchCount = 1;
      this.saveSlotModal();
    },

    clearAllSchedule() {
      if (!this.guard()) return;
      if (!confirm("Kosongkan SEMUA slot jadwal pelajaran? (Data Guru, Mapel, Rombel & Pengaturan Jam tetap aman)")) return;
      this.schedule = generateDefaultSchedule(this.rombelConfig);
      this.saveData();
      this.recalculateConflicts();
      this.notify('warning', 'Jadwal Dikosongkan', 'Seluruh slot jadwal berhasil dikosongkan.');
    },

    isTeacherBusy(day, period, teacherCode, excludeClassId) {
      if (!teacherCode) return false;
      return this.classes.some(c => c !== excludeClassId && this.getSlotData(day, period, c).teacherCode === teacherCode);
    },

    recalculateConflicts() {
      const found = [];
      this.activeDays.forEach(day => {
        const maxP = this.getMaxPeriods(day);
        for (let p = 1; p <= maxP; p++) {
          const teacherMap = {};
          this.classes.forEach(c => {
            const slot = this.getSlotData(day, p, c);
            if (slot && slot.teacherCode) {
              if (!teacherMap[slot.teacherCode]) teacherMap[slot.teacherCode] = [];
              teacherMap[slot.teacherCode].push(c);
            }
          });
          for (const tCode in teacherMap) {
            if (teacherMap[tCode].length > 1) {
              found.push({ day, period: p, teacherCode: tCode, classes: teacherMap[tCode] });
            }
          }
        }
      });
      this.conflicts = found;
    },

    isSlotConflicting(day, period, classId) {
      const slot = this.getSlotData(day, period, classId);
      if (!slot || !slot.teacherCode) return false;
      return this.conflicts.some(c => c.day === day && c.period === period && c.teacherCode === slot.teacherCode);
    },

    // ===== Master Mapel =====
    openAddSubjectModal() {
      if (!this.guard()) return;
      this.isEditSubjectMode = false;
      this.subjectForm = { oldCode: '', code: '', name: '', targetVII: 2, targetVIII: 2, targetIX: 2 };
      this.showSubjectModal = true;
    },

    openEditSubjectModal(subj) {
      if (!this.guard()) return;
      this.isEditSubjectMode = true;
      this.subjectForm = { oldCode: subj.code, ...subj };
      this.showSubjectModal = true;
    },

    saveSubjectForm() {
      const newCode = this.subjectForm.code.trim().toUpperCase();
      const name = this.subjectForm.name.trim();
      if (!newCode || !name) return;

      if (this.isEditSubjectMode) {
        const oldCode = this.subjectForm.oldCode;
        if (newCode !== oldCode && this.subjects.some(s => s.code === newCode)) {
          this.notify('error', 'Kode Duplikat', `Kode "${newCode}" sudah digunakan mapel lain.`);
          return;
        }
        const idx = this.subjects.findIndex(s => s.code === oldCode);
        if (idx !== -1) {
          this.subjects[idx] = {
            code: newCode, name,
            targetVII: Number(this.subjectForm.targetVII) || 0,
            targetVIII: Number(this.subjectForm.targetVIII) || 0,
            targetIX: Number(this.subjectForm.targetIX) || 0
          };
        }
        if (newCode !== oldCode) {
          this.allDays.forEach(d => {
            for (let p = 1; p <= 9; p++) {
              this.classes.forEach(c => {
                if (this.schedule[d]?.[p]?.[c]?.subjectCode === oldCode) {
                  this.schedule[d][p][c].subjectCode = newCode;
                }
              });
            }
          });
        }
      } else {
        if (this.subjects.some(s => s.code === newCode)) {
          this.notify('error', 'Kode Sudah Ada', `Kode "${newCode}" sudah terdaftar.`);
          return;
        }
        this.subjects.push({
          code: newCode, name,
          targetVII: Number(this.subjectForm.targetVII) || 0,
          targetVIII: Number(this.subjectForm.targetVIII) || 0,
          targetIX: Number(this.subjectForm.targetIX) || 0
        });
      }
      this.saveData();
      this.recalculateConflicts();
      this.showSubjectModal = false;
      this.notify('success', 'Mapel Tersimpan', `${newCode} - ${name} berhasil disimpan.`);
    },

    deleteSubject(code) {
      if (!this.guard()) return;
      if (!confirm(`Hapus mata pelajaran "${code}"? Slot terkait akan dikosongkan.`)) return;
      this.allDays.forEach(d => {
        for (let p = 1; p <= 9; p++) {
          this.classes.forEach(c => {
            if (this.schedule[d]?.[p]?.[c]?.subjectCode === code) this.schedule[d][p][c].subjectCode = '';
          });
        }
      });
      this.subjects = this.subjects.filter(s => s.code !== code);
      this.saveData();
      this.recalculateConflicts();
      this.notify('warning', 'Mapel Dihapus', `Mata pelajaran ${code} telah dihapus.`);
    },

    // ===== Master Guru & Sinkronisasi SILIMA =====
    openAddTeacherModal() {
      if (!this.guard()) return;
      const used = new Set(this.teachers.map(t => String(t.code)));
      let seq = 1;
      while (used.has(String(seq).padStart(2, '0'))) seq++;
      const nextNum = String(seq).padStart(2, '0');
      const color = TEACHER_PALETTE[this.teachers.length % TEACHER_PALETTE.length];
      this.isEditTeacherMode = false;
      this.teacherForm = { oldCode: '', code: nextNum, name: '', color, guruId: null };
      this.showTeacherModal = true;
    },

    openEditTeacherModal(t) {
      if (!this.guard()) return;
      this.isEditTeacherMode = true;
      this.teacherForm = { oldCode: t.code, code: t.code, name: t.name, color: t.color || '#2563eb', guruId: t.guruId || null };
      this.showTeacherModal = true;
    },

    saveTeacherForm() {
      const name = this.teacherForm.name.trim();
      if (!name) return;

      if (this.isEditTeacherMode) {
        const oldCode = this.teacherForm.oldCode;
        const idx = this.teachers.findIndex(t => t.code === oldCode);
        if (idx !== -1) {
          this.teachers[idx] = { code: oldCode, name, color: this.teacherForm.color, guruId: this.teacherForm.guruId || undefined };
        }
      } else {
        const used = new Set(this.teachers.map(t => String(t.code)));
        let seq = 1;
        while (used.has(String(seq).padStart(2, '0'))) seq++;
        const newCode = String(seq).padStart(2, '0');
        this.teachers.push({ code: newCode, name, color: this.teacherForm.color, guruId: this.teacherForm.guruId || undefined });
      }
      this.saveData();
      this.ensureValidSelectedClass();
      this.recalculateConflicts();
      this.showTeacherModal = false;
      this.notify('success', 'Data Guru Tersimpan', `${name} berhasil disimpan.`);
    },

    deleteTeacher(code) {
      if (!this.guard()) return;
      const tName = this.getTeacherName(code);
      if (!confirm(`Hapus "${tName}" dari Roster? Penugasan pada slot jadwal akan dikosongkan.`)) return;
      this.allDays.forEach(d => {
        for (let p = 1; p <= 9; p++) {
          this.classes.forEach(c => {
            if (this.schedule[d]?.[p]?.[c]?.teacherCode === code) this.schedule[d][p][c].teacherCode = '';
          });
        }
      });
      this.teachers = this.teachers.filter(t => t.code !== code);
      this.saveData();
      this.recalculateConflicts();
      this.notify('warning', 'Guru Dihapus', `${tName} dihapus dari Roster.`);
    },

    async syncTeachersFromSilima() {
      if (!this.guard()) return;
      if (typeof window.suratCtx === 'function') await window.suratCtx();
      const silimaGuru = (window.S && Array.isArray(window.S.guru)) ? window.S.guru : [];
      if (!silimaGuru.length) {
        this.notify('warning', 'Data Guru Kosong', 'Belum ada data guru di menu Data Guru SILIMA.');
        return;
      }

      let added = 0, updated = 0;
      const usedCodes = new Set(this.teachers.map(t => String(t.code)));
      let codeSeq = 1;
      const nextFreeCode = () => {
        while (usedCodes.has(String(codeSeq).padStart(2, '0'))) codeSeq++;
        const c = String(codeSeq).padStart(2, '0');
        usedCodes.add(c);
        return c;
      };

      silimaGuru.forEach(g => {
        const normName = (g.nama || '').trim().toLowerCase();
        if (!normName) return;
        const match = this.teachers.find(t => (t.guruId && String(t.guruId) === String(g.id)) || (t.name || '').trim().toLowerCase() === normName);
        if (match) {
          if (match.name !== g.nama || String(match.guruId || '') !== String(g.id)) {
            match.name = g.nama;
            match.guruId = g.id;
            updated++;
          }
        } else {
          const code = nextFreeCode();
          const color = TEACHER_PALETTE[(this.teachers.length + added) % TEACHER_PALETTE.length];
          this.teachers.push({ code, name: g.nama, color, guruId: g.id });
          added++;
        }
      });

      this.saveData();
      this.ensureValidSelectedClass();
      this.notify('success', 'Sinkronisasi Data Guru Selesai', `${added} guru baru ditambahkan, ${updated} nama/tautan diperbarui.`);
    },

    // ===== Calculations & Bridges =====
    getTeacherSlotsAt(tCode, day, period) {
      const res = [];
      this.classes.forEach(c => {
        const slot = this.getSlotData(day, period, c);
        if (slot.teacherCode === tCode) res.push({ classId: c, subjectCode: slot.subjectCode });
      });
      return res;
    },

    calculateTeacherTotalJP(tCode) {
      let total = 0;
      this.activeDays.forEach(day => {
        const maxP = this.getMaxPeriods(day);
        for (let p = 1; p <= maxP; p++) {
          this.classes.forEach(c => {
            if (this.getSlotData(day, p, c).teacherCode === tCode) total++;
          });
        }
      });
      return total;
    },

    getTeacherLoadBreakdown(tCode) {
      const byClass = {};
      let total = 0;
      this.classes.forEach(c => { byClass[c] = 0; });
      this.activeDays.forEach(day => {
        const maxP = this.getMaxPeriods(day);
        for (let p = 1; p <= maxP; p++) {
          this.classes.forEach(c => {
            if (this.getSlotData(day, p, c).teacherCode === tCode) {
              byClass[c] = (byClass[c] || 0) + 1;
              total++;
            }
          });
        }
      });
      return { byClass, total };
    },

    auditSubjectJP(sCode) {
      const subj = this.subjects.find(s => s.code === sCode);
      const target7 = (subj ? subj.targetVII : 0) * (this.rombelConfig.VII || 1);
      const target8 = (subj ? subj.targetVIII : 0) * (this.rombelConfig.VIII || 1);
      const target9 = (subj ? subj.targetIX : 0) * (this.rombelConfig.IX || 1);
      let act7 = 0, act8 = 0, act9 = 0;

      this.activeDays.forEach(day => {
        const maxP = this.getMaxPeriods(day);
        for (let p = 1; p <= maxP; p++) {
          this.classes.forEach(c => {
            if (this.getSlotData(day, p, c).subjectCode === sCode) {
              if (c === 'VII' || c.startsWith('VII ')) act7++;
              else if (c === 'VIII' || c.startsWith('VIII ')) act8++;
              else if (c === 'IX' || c.startsWith('IX ')) act9++;
            }
          });
        }
      });

      const totalActual = act7 + act8 + act9;
      const totalTarget = target7 + target8 + target9;
      const status = totalActual < totalTarget ? 'KURANG' : totalActual > totalTarget ? 'LEBIH' : 'PAS';
      return { c7: { actual: act7, target: target7 }, c8: { actual: act8, target: target8 }, c9: { actual: act9, target: target9 }, totalActual, totalTarget, status };
    },

    getSummary() {
      let totalSlots = 0, filledSlots = 0;
      this.activeDays.forEach(day => {
        const maxP = this.getMaxPeriods(day);
        for (let p = 1; p <= maxP; p++) {
          if (p === 1 && this.hasMorningActivity(day)) continue;
          this.classes.forEach(c => {
            totalSlots++;
            const s = this.getSlotData(day, p, c);
            if (s.teacherCode || s.subjectCode) filledSlots++;
          });
        }
      });
      const incompleteSubj = this.subjects.filter(s => {
        const a = this.auditSubjectJP(s.code);
        return a.totalTarget > 0 && a.totalActual !== a.totalTarget;
      }).length;
      return {
        rombelCount: this.classes.length,
        classes: this.classes,
        teacherCount: this.teachers.length,
        totalSlots,
        filledSlots,
        fillPct: totalSlots ? Math.round((filledSlots / totalSlots) * 100) : 0,
        conflictsCount: this.conflicts.length,
        incompleteSubj,
        workDays: this.workDays
      };
    },

    findRosterTeacherForGuru(guruObj) {
      if (!guruObj) return null;
      const nm = (guruObj.nama || '').trim().toLowerCase();
      return this.teachers.find(t => (t.guruId && String(t.guruId) === String(guruObj.id)) || (t.name || '').trim().toLowerCase() === nm) || null;
    },

    getTeacherScheduleSummary(guruObj) {
      const rt = this.findRosterTeacherForGuru(guruObj);
      if (!rt) return null;
      const mapelMap = new Map();
      let totalJp = 0;
      this.activeDays.forEach(d => {
        const maxP = this.getMaxPeriods(d);
        for (let p = 1; p <= maxP; p++) {
          this.classes.forEach(c => {
            const sl = this.getSlotData(d, p, c);
            if (sl.teacherCode === rt.code) {
              const sName = this.getSubjectName(sl.subjectCode) || sl.subjectCode || 'Lainnya';
              if (!mapelMap.has(sName)) mapelMap.set(sName, { classes: new Set(), jp: 0 });
              const entry = mapelMap.get(sName);
              entry.classes.add(c);
              entry.jp++;
              totalJp++;
            }
          });
        }
      });
      return {
        code: rt.code,
        color: rt.color,
        totalJp,
        subjects: [...mapelMap.entries()].map(([mapel, v]) => ({
          mapel,
          classes: [...v.classes],
          jp: v.jp
        }))
      };
    },

    // Bridge for sk.js: generates Lampiran I rows directly from Roster + silima_guru
    getPembagianTugasRows(silimaGuruList = []) {
      const rows = [];
      this.teachers.forEach(rt => {
        const sg = silimaGuruList.find(g => (rt.guruId && String(g.id) === String(rt.guruId)) || (g.nama || '').trim().toLowerCase() === (rt.name || '').trim().toLowerCase());
        const sum = this.getTeacherScheduleSummary(sg || { id: rt.guruId, nama: rt.name });
        if (!sum || !sum.subjects.length) {
          rows.push({
            nama: sg?.nama || rt.name,
            nip: sg ? (sg.nip || sg.nuptk || '') : '',
            gol: sg?.pangkat_golongan || '-',
            status: sg ? (sg.status_kepegawaian || sg.jabatan || '') : '',
            mapel: '',
            kelas: this.classes.join(', '),
            jam: '0',
            ket: 'Belum ada jam di Roster'
          });
          return;
        }
        sum.subjects.forEach((s, idx) => {
          rows.push({
            nama: idx === 0 ? (sg?.nama || rt.name) : (sg?.nama || rt.name),
            nip: sg ? (sg.nip || sg.nuptk || '') : '',
            gol: sg?.pangkat_golongan || '-',
            status: sg ? (sg.status_kepegawaian || sg.jabatan || '') : '',
            mapel: s.mapel,
            kelas: s.classes.join(', '),
            jam: String(s.jp),
            ket: ''
          });
        });
      });
      return rows;
    },

    // ===== Export / Import JSON =====
    exportData() {
      try {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(this.buildPayload(), null, 2));
        const a = document.createElement('a');
        a.setAttribute("href", dataStr);
        a.setAttribute("download", `Roster_SMP_${new Date().toISOString().slice(0, 10)}.json`);
        document.body.appendChild(a);
        a.click();
        a.remove();
        this.notify('success', 'Ekspor Berhasil', 'File cadangan JSON roster berhasil diunduh.');
      } catch (e) {
        this.notify('error', 'Ekspor Gagal', e.message);
      }
    },

    importPayload(parsed) {
      if (!this.guard()) return false;
      if (!parsed || !parsed.teachers || !parsed.subjects || !parsed.schedule) {
        this.notify('error', 'Format Tidak Valid', 'File JSON tidak sesuai struktur roster.');
        return false;
      }
      this.applyPayload(parsed);
      this.remoteLoaded = true;
      this.saveData();
      this.notify('success', 'Impor Berhasil', 'Data roster berhasil dimuat dan disinkronkan.');
      return true;
    },

    // ===== Unified Printing via #sp =====
    loadPrintPrefs() {
      try {
        const raw = readStorageSafe('roster_print_prefs');
        if (!raw) return;
        const pr = JSON.parse(raw);
        if (PRINT_PAPERS[pr.paper]) this.printPaper = pr.paper;
        if (pr.orient === 'portrait' || pr.orient === 'landscape') this.printOrient = pr.orient;
      } catch (_) {}
    },

    savePrintPrefs() {
      writeStorageSafe('roster_print_prefs', JSON.stringify({ paper: this.printPaper, orient: this.printOrient }));
    },

    esc(v) {
      return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    },

    buildKopHtml() {
      const s = this.schoolConfig;
      const img = src => src ? `<img src="${this.esc(src)}" style="height:64px;width:auto;object-fit:contain" alt="">` : `<span style="width:64px"></span>`;
      return `<div class="kop">${img(s.govLogo)}<div style="font-size:13pt;font-weight:bold;line-height:1.25">${this.esc(s.govHeader)}<br>${this.esc(s.deptHeader)}<br>${this.esc(s.schoolName)}<div style="font-size:8.5pt;font-weight:normal;font-style:italic;margin-top:2px">${this.esc(s.schoolAddress)}</div></div>${img(s.schoolLogo)}</div>`;
    },

    buildTtdHtml() {
      const s = this.schoolConfig;
      const dig = this.printUseDigitalSign && typeof window.ttdBox === 'function'
        ? window.ttdBox(true)
        : `<div style="height:56px"></div>`;
      return `<div class="rp-ttd-row"><div class="rp-ttd-box">
        <div>Kepala ${this.esc(s.schoolName)},</div>
        ${dig}
        <div><b><u>${this.esc(s.principalName)}</u></b>${s.principalNip ? `<br>NIP. ${this.esc(s.principalNip)}` : ''}</div>
      </div></div>`;
    },

    buildClassPageHtml(classId) {
      const rows = this.getUnifiedPrintRows();
      const thead = `<tr><th style="width:48px">Jam</th>${this.activeDays.map(d => `<th>${this.esc(d)}</th>`).join('')}</tr>`;
      const tbody = rows.map(rowItem => {
        if (rowItem.isBreak) {
          const cells = this.activeDays.map(day => {
            const b = this.getDayBreakBySlot(day, rowItem.breakIndex);
            return `<td class="rp-brk">${b ? `<div>${this.esc(b.name)}</div><div class="rp-time">${this.esc(b.startTime)} - ${this.esc(b.endTime)}</div>` : '-'}</td>`;
          }).join('');
          return `<tr><td class="rp-brk" style="font-size:7.5pt">${this.esc(rowItem.name)}</td>${cells}</tr>`;
        }
        const cells = this.activeDays.map(day => {
          const pInfo = this.getDayPeriodInfo(day, rowItem.period);
          if (!pInfo) return `<td>-</td>`;
          if (pInfo.type === 'MORNING_ACT') {
            return `<td class="rp-morn"><div class="rp-time">${this.esc(pInfo.timeLabel)}</div><div class="rp-sub">${this.esc(pInfo.title)}</div></td>`;
          }
          const sl = this.getSlotData(day, rowItem.period, classId);
          const sub = sl.subjectCode ? this.getSubjectName(sl.subjectCode) : '';
          const tea = this.printShowTeacherOnClass && sl.teacherCode ? `<div class="rp-tea">${this.esc(this.getTeacherName(sl.teacherCode))}</div>` : '';
          return `<td><div class="rp-time">${this.esc(pInfo.timeLabel)}</div>${sub ? `<div class="rp-sub">${this.esc(sub)}</div>${tea}` : `<span style="color:#94a3b8;font-style:italic">Kosong</span>`}</td>`;
        }).join('');
        return `<tr><td><b>${rowItem.period}</b></td>${cells}</tr>`;
      }).join('');

      return `<div class="roster-print-page">
        ${this.buildKopHtml()}
        <div class="roster-meta">
          <div><b>ROSTER PELAJARAN — KELAS ${this.esc(classId)}</b></div>
          <div>Tahun Pelajaran ${this.esc(this.schoolConfig.academicYear)}</div>
        </div>
        <table class="rp-tbl"><thead>${thead}</thead><tbody>${tbody}</tbody></table>
        ${this.buildTtdHtml()}
      </div>`;
    },

    buildTeacherPageHtml(tCode) {
      const rows = this.getUnifiedPrintRows();
      const totalJp = this.calculateTeacherTotalJP(tCode);
      const thead = `<tr><th style="width:48px">Jam</th>${this.activeDays.map(d => `<th>${this.esc(d)}</th>`).join('')}</tr>`;
      const tbody = rows.map(rowItem => {
        if (rowItem.isBreak) {
          const cells = this.activeDays.map(day => {
            const b = this.getDayBreakBySlot(day, rowItem.breakIndex);
            return `<td class="rp-brk">${b ? `<div>${this.esc(b.name)}</div><div class="rp-time">${this.esc(b.startTime)} - ${this.esc(b.endTime)}</div>` : '-'}</td>`;
          }).join('');
          return `<tr><td class="rp-brk" style="font-size:7.5pt">${this.esc(rowItem.name)}</td>${cells}</tr>`;
        }
        const cells = this.activeDays.map(day => {
          const pInfo = this.getDayPeriodInfo(day, rowItem.period);
          if (!pInfo) return `<td>-</td>`;
          if (pInfo.type === 'MORNING_ACT') {
            return `<td class="rp-morn"><div class="rp-time">${this.esc(pInfo.timeLabel)}</div><div class="rp-sub">${this.esc(pInfo.title)}</div></td>`;
          }
          const slots = this.getTeacherSlotsAt(tCode, day, rowItem.period);
          if (!slots.length) return `<td><div class="rp-time">${this.esc(pInfo.timeLabel)}</div><span>-</span></td>`;
          const items = slots.map(s => `<div class="rp-sub">Kelas ${this.esc(s.classId)}: ${this.esc(this.getSubjectName(s.subjectCode))}</div>`).join('');
          return `<td><div class="rp-time">${this.esc(pInfo.timeLabel)}</div>${items}</td>`;
        }).join('');
        return `<tr><td><b>${rowItem.period}</b></td>${cells}</tr>`;
      }).join('');

      return `<div class="roster-print-page">
        ${this.buildKopHtml()}
        <div class="roster-meta">
          <div><b>JADWAL MENGAJAR: ${this.esc(this.getTeacherName(tCode))}</b></div>
          <div>TP ${this.esc(this.schoolConfig.academicYear)} • Total: <b>${totalJp} JP/Minggu</b></div>
        </div>
        <table class="rp-tbl"><thead>${thead}</thead><tbody>${tbody}</tbody></table>
        ${this.buildTtdHtml()}
      </div>`;
    },

    buildMasterMatrixHtml() {
      const thead = `<tr><th style="width:52px">Hari</th><th style="width:32px">Jam</th><th style="width:76px">Waktu</th>${this.classes.map(c => `<th>Kelas ${this.esc(c)}</th>`).join('')}</tr>`;
      let tbody = '';
      this.activeDays.forEach(day => {
        const tl = this.getDayTimeline(day);
        tl.forEach((item, idx) => {
          const dayCell = idx === 0 ? `<td rowspan="${tl.length}" style="font-weight:800;background:#f8fafc">${this.esc(day)}</td>` : '';
          if (item.type === 'MORNING_ACT') {
            tbody += `<tr>${dayCell}<td colspan="${this.classes.length + 2}" class="rp-morn"><b>${this.esc(item.title)}</b> (${this.esc(item.timeLabel)})</td></tr>`;
          } else if (item.type === 'BREAK') {
            tbody += `<tr>${dayCell}<td colspan="${this.classes.length + 2}" class="rp-brk">${this.esc(item.name)} (${this.esc(item.timeLabel)})</td></tr>`;
          } else {
            const cells = this.classes.map(c => {
              const sl = this.getSlotData(day, item.period, c);
              if (!sl.subjectCode && !sl.teacherCode) return `<td>-</td>`;
              return `<td><div class="rp-sub">${this.esc(sl.subjectCode || '-')}</div><div class="rp-tea">${this.esc(this.getTeacherName(sl.teacherCode))}</div></td>`;
            }).join('');
            tbody += `<tr>${dayCell}<td><b>${item.period}</b></td><td class="rp-time">${this.esc(item.timeLabel)}</td>${cells}</tr>`;
          }
        });
      });
      return `<div class="roster-print-page">
        ${this.buildKopHtml()}
        <div class="roster-meta">
          <div><b>MASTER MATRIKS ROSTER PELAJARAN</b></div>
          <div>TP ${this.esc(this.schoolConfig.academicYear)} • ${this.classes.length} Rombel</div>
        </div>
        <table class="rp-tbl"><thead>${thead}</thead><tbody>${tbody}</tbody></table>
        ${this.buildTtdHtml()}
      </div>`;
    },

    openRosterPrint(html) {
      const paper = PRINT_PAPERS[this.printPaper] || PRINT_PAPERS.f4;
      const land = this.printOrient === 'landscape';
      const size = land ? `${paper.h}mm ${paper.w}mm` : `${paper.w}mm ${paper.h}mm`;
      if (typeof window.showDoc === 'function') {
        window.showDoc(html, {
          size,
          margin: '8mm',
          rosterControls: {
            paper: this.printPaper,
            orient: this.printOrient,
            onChange: (p, o) => {
              this.printPaper = p;
              this.printOrient = o;
              this.savePrintPrefs();
              const d = PRINT_PAPERS[p] || PRINT_PAPERS.f4;
              const s = o === 'landscape' ? `${d.h}mm ${d.w}mm` : `${d.w}mm ${d.h}mm`;
              document.getElementById('pgstyle').textContent = `@page{size:${s};margin:8mm}`;
            }
          }
        });
      }
    },

    printClassRoster(classId) {
      this.openRosterPrint(this.buildClassPageHtml(classId));
    },

    printAllClassesRoster() {
      const html = this.classes.map(c => this.buildClassPageHtml(c)).join('');
      this.openRosterPrint(html);
    },

    printTeacherRoster(tCode) {
      this.openRosterPrint(this.buildTeacherPageHtml(tCode));
    },

    printAllTeachersRoster() {
      const active = this.teachers.filter(t => this.calculateTeacherTotalJP(t.code) > 0);
      if (!active.length) {
        this.notify('warning', 'Belum Ada Jadwal Guru', 'Belum ada guru yang memiliki jam mengajar pada roster.');
        return;
      }
      this.openRosterPrint(active.map(t => this.buildTeacherPageHtml(t.code)).join(''));
    },

    printMasterMatrix() {
      this.printOrient = 'landscape';
      this.savePrintPrefs();
      this.openRosterPrint(this.buildMasterMatrixHtml());
    }
  };
}
window.rosterApp = rosterApp;
