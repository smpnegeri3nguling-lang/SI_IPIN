/**
 * ============================================================================
 * SI IPIN - MODUL ROMBONGAN BELAJAR PRO v3.1 (TERPADU CLOUD FIRESTORE)
 * Sub-menu: Data Kelas, Data Mapel, Data Pembelajaran, Data Ekskul, Data Guru Wali
 * ============================================================================
 * Pembaruan v3.1 (melengkapi seluruh fitur v3.0):
 * 1. Kolom Aksi 1 baris rapi (anti-turun baris) pada tabel utama Data Ekskul,
 *    Data Guru Wali, Data Kelas, Data Mapel, dan Data Pembelajaran.
 * 2. Guru Pembina Ekstrakurikuler dapat mengakses & menyimpan "Kelola Anggota"
 *    untuk ekstrakurikuler yang diampunya.
 * 3. Penyelarasan presisi item menu "Catatan Wali" & "Catatan Ekstrakurikuler"
 *    pada Sidebar Siswa (#menu-siswa) mengikuti struktur menu di atasnya.
 * 4. Tampilan modern & profesional halaman Catatan Wali & Catatan Ekskul Siswa
 *    (KPI cards, filter kategori/pencarian, timeline) + fitur Unduh PDF F4
 *    Landscape resmi (Kop Surat, Logo, TTD Kepala Sekolah & Pembina/Wali).
 * 5. Pewarnaan Data Kelas (Admin & Guru, tampilan modal, Excel & PDF):
 *    - Default Siswa SMP: Nama = Hitam, Status = Biru.
 *    - Default Siswa Pondok: Nama = Hijau, Status = Hijau.
 *    - Dilengkapi pemilih beragam warna (10 warna + Reset Default) yang
 *      langsung mengikuti pada tampilan Web, Unduh Excel, dan Unduh PDF.
 * 6. Kolom NIP terisi otomatis pada seluruh form pilihan guru (Data Kelas,
 *    Pembelajaran, Ekskul, Guru Wali), tampil di tabel utama, dan tersimpan
 *    konsisten di Firestore sebagai ID relasi untuk fitur lainnya.
 * ============================================================================
 */
(function (global) {
  'use strict';

  // ==========================================================================
  // 1. KONSTANTA, PALET WARNA, STATE & HELPER DASAR
  // ==========================================================================
  const STORAGE_CASE_KEY = 'siipin_siswa_case_mode';
  const STORAGE_KAT_LOCAL_KEY = 'siipin_rombel_kategori_cache';
  const STORAGE_COLOR_CFG_KEY = 'siipin_rombel_status_color_cfg_v1';

  const BULAN_INDO = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const SINGKATAN_TETAP = new Set([
    'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII',
    'RT', 'RW', 'SD', 'SDN', 'SDI', 'MI', 'MIS', 'MIN', 'SMP', 'SMPN', 'MTS',
    'SMA', 'SMAN', 'SMK', 'MA', 'PAUD', 'TK', 'RA', 'KB', 'PKBM',
    'PNS', 'PPPK', 'TNI', 'POLRI', 'BUMN', 'BUMD', 'THL', 'ASN',
    'KIP', 'KPS', 'KKS', 'PIP', 'PKH', 'BPJS', 'KTP', 'KK', 'NIK', 'NIS', 'NISN',
    'WNI', 'WNA', 'TBC', 'FC', 'S1', 'S2', 'S3', 'D1', 'D2', 'D3', 'D4',
    'BRI', 'BNI', 'BCA', 'BSI', 'BTN', 'SKHUN', 'STTB', 'SKL', 'UN', 'TB', 'BB', 'LK'
  ]);

  const DEFAULT_KATEGORI = {
    wali: [
      'Akademik / Belajar',
      'Sikap & Karakter',
      'Kehadiran / Disiplin',
      'Prestasi / Apresiasi',
      'Bimbingan & Konseling',
      'Komunikasi Orang Tua'
    ],
    ekskul: [
      'Keaktifan Latihan',
      'Keterampilan & Teknik',
      'Kedisiplinan & Sikap',
      'Prestasi / Lomba',
      'Kerja Sama Tim',
      'Evaluasi Pembina'
    ]
  };

  // Palet Beragam Warna untuk Nama & Status Siswa (Sinkron Web, Excel & PDF)
  const COLOR_PALETTE_SISWA = {
    hitam: {
      key: 'hitam',
      label: 'Hitam',
      hex: '#0f172a',
      bgWeb: '#f1f5f9',
      borderWeb: '#94a3b8',
      rgbPdf: [0, 0, 0],
      argbExcel: 'FF000000',
      argbFill: 'FFF1F5F9'
    },
    biru: {
      key: 'biru',
      label: 'Biru',
      hex: '#1d4ed8',
      bgWeb: '#dbeafe',
      borderWeb: '#93c5fd',
      rgbPdf: [29, 78, 216],
      argbExcel: 'FF1D4ED8',
      argbFill: 'FFDBEAFE'
    },
    hijau: {
      key: 'hijau',
      label: 'Hijau',
      hex: '#15803d',
      bgWeb: '#dcfce7',
      borderWeb: '#86efac',
      rgbPdf: [21, 128, 61],
      argbExcel: 'FF15803D',
      argbFill: 'FFDCFCE7'
    },
    navy: {
      key: 'navy',
      label: 'Biru Tua (Navy)',
      hex: '#1e3a8a',
      bgWeb: '#e0e7ff',
      borderWeb: '#a5b4fc',
      rgbPdf: [30, 58, 138],
      argbExcel: 'FF1E3A8A',
      argbFill: 'FFE0E7FF'
    },
    tosca: {
      key: 'tosca',
      label: 'Tosca (Teal)',
      hex: '#0f766e',
      bgWeb: '#ccfbf1',
      borderWeb: '#5eead4',
      rgbPdf: [15, 118, 110],
      argbExcel: 'FF0F766E',
      argbFill: 'FFCCFBF1'
    },
    merah: {
      key: 'merah',
      label: 'Merah',
      hex: '#b91c1c',
      bgWeb: '#fee2e2',
      borderWeb: '#fca5a5',
      rgbPdf: [185, 28, 28],
      argbExcel: 'FFB91C1C',
      argbFill: 'FFFEE2E2'
    },
    ungu: {
      key: 'ungu',
      label: 'Ungu',
      hex: '#6d28d9',
      bgWeb: '#ede9fe',
      borderWeb: '#c4b5fd',
      rgbPdf: [109, 40, 217],
      argbExcel: 'FF6D28D9',
      argbFill: 'FFEDE9FE'
    },
    oranye: {
      key: 'oranye',
      label: 'Oranye',
      hex: '#c2410c',
      bgWeb: '#ffedd5',
      borderWeb: '#fdba74',
      rgbPdf: [194, 65, 12],
      argbExcel: 'FFC2410C',
      argbFill: 'FFFFEDD5'
    },
    magenta: {
      key: 'magenta',
      label: 'Magenta',
      hex: '#be185d',
      bgWeb: '#fce7f3',
      borderWeb: '#f9a8d4',
      rgbPdf: [190, 24, 93],
      argbExcel: 'FFBE185D',
      argbFill: 'FFFCE7F3'
    },
    coklat: {
      key: 'coklat',
      label: 'Coklat',
      hex: '#78350f',
      bgWeb: '#fef3c7',
      borderWeb: '#fcd34d',
      rgbPdf: [120, 53, 15],
      argbExcel: 'FF78350F',
      argbFill: 'FFFEF3C7'
    }
  };

  // Default: Siswa SMP -> Nama Hitam, Status Biru; Siswa Pondok -> Nama Hijau, Status Hijau
  const DEFAULT_STATUS_COLOR_CFG = {
    smpNama: 'hitam',
    smpStatus: 'biru',
    pondokNama: 'hijau',
    pondokStatus: 'hijau'
  };

const MAPEL_KELOMPOK_PRESET = [
    'Kelompok A',
    'Kelompok B',
    'Kelompok C',
    'Muatan Lokal'
  ];

  function parseNoUrutMapel(m) {
    if (!m) return null;
    const raw = (m.noUrutRapor !== undefined && m.noUrutRapor !== null && m.noUrutRapor !== '')
      ? m.noUrutRapor
      : (m.noUrut !== undefined && m.noUrut !== null && m.noUrut !== '')
        ? m.noUrut
        : m.urutanRapor;
    const n = parseInt(raw, 10);
    return (!isNaN(n) && n > 0) ? n : null;
  }

  const state = {
    kelasList: [],
    mapelList: [],
    pembelajaranList: [],
    pembelajaranTabAktif: '',
    guruList: [],
    guruNipMap: {},
    guruIdMap: {},
    siswaList: [],
    ekskulList: [],
    anggotaEkskulList: [],
    guruWaliList: [],
    anggotaGuruWaliList: [],
    profilCache: null,
    naskahCache: null,
    statusColorCfg: Object.assign({}, DEFAULT_STATUS_COLOR_CFG),
    statusColorLoaded: false,
    kategoriStore: {
      wali: DEFAULT_KATEGORI.wali.slice(),
      ekskul: DEFAULT_KATEGORI.ekskul.slice()
    },
    anggotaKelasAktifId: '',
    kelolaAnggotaCtx: null,
    lihatPembinaanCtx: null,
    catatanModalCtx: null,
    siswaPdfCtxJenis: null,
    siswaMembership: null,
    guruTugasVerified: null,
    initialized: false
  };

  function getDB() {
    if (global.db && typeof global.db.collection === 'function') return global.db;
    if (global.firebase && typeof global.firebase.firestore === 'function') {
      return global.firebase.firestore();
    }
    return null;
  }

  function getCol(name) {
    const db = getDB();
    if (!db) throw new Error('Koneksi Cloud Firestore belum siap.');
    return db.collection(name);
  }

  function str(v) {
    return (v === undefined || v === null) ? '' : String(v).trim();
  }

  function low(v) {
    return str(v).toLowerCase();
  }

  function escHtml(text) {
    return String(text === undefined || text === null ? '' : text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escJs(val) {
    return String(val === undefined || val === null ? '' : val)
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/"/g, '&quot;')
      .replace(/\r?\n/g, ' ');
  }

  function makeId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function getCurrentUser() {
    return global.currentUser || global.penggunaAktif || global.userData || null;
  }

  function getRoleKey() {
    const u = getCurrentUser();
    const r = low(u && u.role);
    if (r.includes('admin') || r.includes('operator')) return 'admin';
    if (r.includes('siswa') || r.includes('murid')) return 'siswa';
    if (r.includes('tendik') || r.includes('tu') || r.includes('pegawai')) return 'tendik';
    if (r.includes('wali') || r.includes('guru') || r.includes('kepala') || r.includes('kepsek')) return 'guru';
    const elAdmin = document.getElementById('menu-admin');
    if (elAdmin && elAdmin.style.display !== 'none') return 'admin';
    const elSiswa = document.getElementById('menu-siswa');
    if (elSiswa && elSiswa.style.display !== 'none') return 'siswa';
    const elGuru = document.getElementById('menu-guru');
    const elWali = document.getElementById('menu-wali');
    if ((elGuru && elGuru.style.display !== 'none') || (elWali && elWali.style.display !== 'none')) return 'guru';
    return 'admin';
  }

  function isAdmin() {
    return getRoleKey() === 'admin';
  }

  function isGuruRole() {
    return getRoleKey() === 'guru';
  }

  function isSiswaRole() {
    return getRoleKey() === 'siswa';
  }

  function cocokIdentitasGuru(namaTarget, nipTarget, user) {
    if (!user) return false;
    const uNip = str(user.nip || user.username).replace(/\s+/g, '');
    const uNama = low(user.nama || user.namaLengkap);
    const tNip = str(nipTarget).replace(/\s+/g, '');
    const tNama = low(namaTarget);
    if (uNip && tNip && uNip === tNip) return true;
    if (uNama && tNama && (uNama === tNama || tNama.includes(uNama) || uNama.includes(tNama))) return true;
    return false;
  }

  function cocokIdentitasSiswa(rec, user) {
    if (!rec || !user) return false;
    const uNisn = str(user.nisn || user.username).replace(/\s+/g, '');
    const uNis = str(user.nis).replace(/\s+/g, '');
    const uNama = low(user.nama || user.namaLengkap);
    const rNisn = str(rec.nisn).replace(/\s+/g, '');
    const rNis = str(rec.nis).replace(/\s+/g, '');
    const rNama = low(rec.nama || rec.namaSiswa);
    if (uNisn && rNisn && uNisn === rNisn) return true;
    if (uNis && rNis && uNis === rNis) return true;
    if (uNama && rNama && uNama === rNama) return true;
    return false;
  }

  function resolveNipGuru(namaGuru, fallbackNip) {
    const f = str(fallbackNip);
    if (f) return f;
    const nm = low(namaGuru);
    if (nm && state.guruNipMap[nm]) return state.guruNipMap[nm];
    return '';
  }

  function resolveGuruId(namaGuru, nipGuru) {
    const nipClean = str(nipGuru).replace(/\s+/g, '');
    if (nipClean) {
      const byNip = state.guruList.find(g => str(g.nip || g.NIP).replace(/\s+/g, '') === nipClean);
      if (byNip) return byNip.id;
    }
    const nm = low(namaGuru);
    if (nm && state.guruIdMap[nm]) return state.guruIdMap[nm];
    return '';
  }

  // Format Nama Siswa sinkron dengan modul siswa.js
  function getCaseModeSiswa() {
    try {
      return localStorage.getItem(STORAGE_CASE_KEY) || 'asli';
    } catch (_) {
      return 'asli';
    }
  }

  function formatNamaSiswa(teks) {
    const raw = str(teks).replace(/\s+/g, ' ');
    if (!raw) return '';
    const mode = getCaseModeSiswa();
    if (mode === 'upper') return raw.toUpperCase();
    if (mode === 'lower') return raw.toLowerCase();
    if (mode === 'title') {
      return raw.split(' ').map(w => {
        const up = w.toUpperCase();
        if (SINGKATAN_TETAP.has(up)) return up;
        return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
      }).join(' ');
    }
    return raw;
  }

  // Pengurutan Tingkat & Kelas: VII A..Z -> VIII A..Z -> IX A..Z
  function parseTingkatNum(raw) {
    const s = str(raw).toUpperCase();
    if (/^(VIII|8)\b/.test(s) || s === 'VIII' || s === '8') return 8;
    if (/^(VII|7)\b/.test(s) || s === 'VII' || s === '7') return 7;
    if (/^(IX|9)\b/.test(s) || s === 'IX' || s === '9') return 9;
    const m = s.match(/\d+/);
    return m ? parseInt(m[0], 10) : 99;
  }

  function parseKelasSortKey(kelasRaw) {
    const s = str(kelasRaw).toUpperCase().replace(/\s+/g, ' ');
    const tingkat = parseTingkatNum(s);
    const sisa = s.replace(/^(VIII|VII|IX|7|8|9)[\s\-]*/, '').trim();
    return { tingkat, sisa, full: s };
  }

  function bandingKelas(a, b) {
    const kA = parseKelasSortKey(a);
    const kB = parseKelasSortKey(b);
    if (kA.tingkat !== kB.tingkat) return kA.tingkat - kB.tingkat;
    return kA.sisa.localeCompare(kB.sisa, 'id', { numeric: true, sensitivity: 'base' });
  }

  function bandingTingkatDanKelas(itemA, itemB) {
    const nA = str(itemA.nama || itemA.namaKelas);
    const nB = str(itemB.nama || itemB.namaKelas);
    const tA = parseTingkatNum(itemA.tingkat || nA);
    const tB = parseTingkatNum(itemB.tingkat || nB);
    if (tA !== tB) return tA - tB;
    return bandingKelas(nA, nB);
  }

  function urutkanSiswaByKelasNama(list) {
    return (list || []).slice().sort((a, b) => {
      const k = bandingKelas(a.kelas || a.namaKelas, b.kelas || b.namaKelas);
      if (k !== 0) return k;
      return str(a.nama || a.namaSiswa).localeCompare(str(b.nama || b.namaSiswa), 'id', { sensitivity: 'base' });
    });
  }

  // Manajemen Pengaturan Warna Nama & Status Siswa (Web, Excel, PDF)
  function loadStatusColorConfigLocal() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_COLOR_CFG_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        ['smpNama', 'smpStatus', 'pondokNama', 'pondokStatus'].forEach(k => {
          if (saved[k] && COLOR_PALETTE_SISWA[saved[k]]) {
            state.statusColorCfg[k] = saved[k];
          }
        });
      }
    } catch (_) {}
  }

  async function syncStatusColorConfigCloud() {
    loadStatusColorConfigLocal();
    if (state.statusColorLoaded || !getDB()) return;
    try {
      const snap = await getCol('pengaturan').doc('warna_status_siswa_rombel').get();
      if (snap.exists) {
        const d = snap.data() || {};
        // Hanya pakai cloud jika local belum disetel manual
        let hasLocal = false;
        try { hasLocal = !!localStorage.getItem(STORAGE_COLOR_CFG_KEY); } catch (_) {}
        if (!hasLocal) {
          ['smpNama', 'smpStatus', 'pondokNama', 'pondokStatus'].forEach(k => {
            if (d[k] && COLOR_PALETTE_SISWA[d[k]]) state.statusColorCfg[k] = d[k];
          });
        }
      }
      state.statusColorLoaded = true;
    } catch (_) {}
  }

  async function saveStatusColorConfig() {
    try {
      localStorage.setItem(STORAGE_COLOR_CFG_KEY, JSON.stringify(state.statusColorCfg));
    } catch (_) {}
    if (isAdmin() && getDB()) {
      try {
        await getCol('pengaturan').doc('warna_status_siswa_rombel').set(
          Object.assign({}, state.statusColorCfg, { updatedAt: new Date().toISOString() }),
          { merge: true }
        );
      } catch (_) {}
    }
  }

  function getPaletteObj(key, fallbackKey) {
    return COLOR_PALETTE_SISWA[key] || COLOR_PALETTE_SISWA[fallbackKey] || COLOR_PALETTE_SISWA.hitam;
  }

  function getStatusSiswaMeta(statusRaw) {
    const s = str(statusRaw);
    const up = s.toUpperCase();
    const cfg = state.statusColorCfg;

    if (up.includes('PONDOK')) {
      const nameColor = getPaletteObj(cfg.pondokNama, 'hijau');
      const statusColor = getPaletteObj(cfg.pondokStatus, 'hijau');
      return {
        label: s || 'Siswa Pondok',
        tipe: 'pondok',
        nameColor,
        statusColor,
        badgeStyle: `background:${statusColor.bgWeb};color:${statusColor.hex};border:1px solid ${statusColor.borderWeb};`
      };
    }

    const nameColor = getPaletteObj(cfg.smpNama, 'hitam');
    const statusColor = getPaletteObj(cfg.smpStatus, 'biru');
    return {
      label: s || 'Siswa SMP',
      tipe: 'smp',
      nameColor,
      statusColor,
      badgeStyle: `background:${statusColor.bgWeb};color:${statusColor.hex};border:1px solid ${statusColor.borderWeb};`
    };
  }

  function formatLabelKepalaSekolah(statusRaw) {
    const s = low(statusRaw);
    if (!s || s.includes('definitif')) return 'Kepala Sekolah';
    if (s.includes('plt') || s.includes('pelaksana tugas')) return 'Plt. Kepala Sekolah';
    if (s.includes('plh') || s.includes('pelaksana harian')) return 'Plh. Kepala Sekolah';
    return str(statusRaw) || 'Kepala Sekolah';
  }

  function getTodayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatTanggalIndo(val) {
    if (!val) return '-';
    let d = null;
    if (val instanceof Date) d = val;
    else if (typeof val === 'object' && typeof val.toDate === 'function') d = val.toDate();
    else {
      const s = str(val);
      const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (m) d = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
      else {
        const dt = new Date(s);
        if (!isNaN(dt.getTime())) d = dt;
      }
    }
    if (!d || isNaN(d.getTime())) return str(val) || '-';
    return `${d.getDate()} ${BULAN_INDO[d.getMonth()]} ${d.getFullYear()}`;
  }

  function getTahunPelajaranOtomatis(profil) {
    if (profil && str(profil.tahunPelajaran || profil.tapel)) {
      return str(profil.tahunPelajaran || profil.tapel);
    }
    if (typeof global.getTahunPelajaranOtomatis === 'function') {
      try {
        const tp = global.getTahunPelajaranOtomatis();
        if (str(tp)) return str(tp);
      } catch (_) {}
    }
    const now = new Date();
    const y = now.getFullYear();
    return (now.getMonth() + 1 >= 7) ? `${y}/${y + 1}` : `${y - 1}/${y}`;
  }

  function parseKategoriList(doc) {
    if (!doc) return [];
    if (Array.isArray(doc.kategoriList) && doc.kategoriList.length) {
      return doc.kategoriList.map(str).filter(Boolean);
    }
    if (Array.isArray(doc.kategori) && doc.kategori.length) {
      return doc.kategori.map(str).filter(Boolean);
    }
    if (str(doc.kategori)) {
      return str(doc.kategori).split(',').map(str).filter(Boolean);
    }
    return ['Umum'];
  }

  function showModal(id) {
    const el = document.getElementById(id);
    if (!el || !global.bootstrap) return;
    global.bootstrap.Modal.getOrCreateInstance(el).show();
  }

  function hideModal(id) {
    const el = document.getElementById(id);
    if (!el || !global.bootstrap) return;
    const inst = global.bootstrap.Modal.getInstance(el);
    if (inst) inst.hide();
  }

  function notif(title, text, icon) {
    if (global.Swal) {
      return global.Swal.fire(title, text, icon || 'info');
    }
    alert(`${title}\n${text || ''}`);
    return Promise.resolve();
  }

  async function konfirmasi(title, text) {
    if (global.Swal) {
      const res = await global.Swal.fire({
        title,
        text,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        cancelButtonColor: '#64748b',
        confirmButtonText: 'Ya, Lanjutkan',
        cancelButtonText: 'Batal'
      });
      return !!res.isConfirmed;
    }
    return confirm(`${title}\n${text}`);
  }

  async function getAllDocs(colName) {
    const snap = await getCol(colName).get();
    return snap.docs.map(d => Object.assign({ id: d.id }, d.data() || {}));
  }

  async function commitOpsInChunks(ops) {
    const db = getDB();
    if (!db || !ops.length) return;
    const chunkSize = 400;
    for (let i = 0; i < ops.length; i += chunkSize) {
      const batch = db.batch();
      const slice = ops.slice(i, i + chunkSize);
      slice.forEach(op => {
        if (op.type === 'set') batch.set(op.ref, op.data, op.options || {});
        else if (op.type === 'update') batch.update(op.ref, op.data);
        else if (op.type === 'delete') batch.delete(op.ref);
      });
      await batch.commit();
    }
  }

  // ==========================================================================
  // 2. DATA PROFIL SEKOLAH, KEPALA SEKOLAH, NASKAH KOP & LOGO PNG
  // ==========================================================================
  async function getProfilDanNaskah(force) {
    if (!force && state.profilCache && state.naskahCache) {
      return { profil: state.profilCache, naskah: state.naskahCache };
    }
    const db = getDB();
    const profil = {
      namaSekolah: 'SMP NEGERI',
      tahunPelajaran: '',
      semester: '',
      namaKepalaSekolah: '',
      nipKepalaSekolah: '',
      statusKepalaSekolah: 'Definitif',
      labelKepalaSekolah: 'Kepala Sekolah',
      kota: ''
    };

    const mergeProfil = (obj) => {
      if (!obj || typeof obj !== 'object') return;
      if (str(obj.namaSekolah || obj.nama_sekolah)) profil.namaSekolah = str(obj.namaSekolah || obj.nama_sekolah);
      if (str(obj.tahunPelajaran || obj.tapel)) profil.tahunPelajaran = str(obj.tahunPelajaran || obj.tapel);
      if (str(obj.semester || obj.smt)) profil.semester = str(obj.semester || obj.smt);
      if (str(obj.namaKepalaSekolah || obj.kepalaSekolah || obj.kepsek)) {
        profil.namaKepalaSekolah = str(obj.namaKepalaSekolah || obj.kepalaSekolah || obj.kepsek);
      }
      if (str(obj.nipKepalaSekolah || obj.nipKepsek)) {
        profil.nipKepalaSekolah = str(obj.nipKepalaSekolah || obj.nipKepsek);
      }
      const st = str(obj.statusKepalaSekolah || obj.statusKepsek || obj.jabatanKepalaSekolah);
      if (st) profil.statusKepalaSekolah = st;
      if (str(obj.kota || obj.kabupaten || obj.kotaTtd || obj.wilayah)) {
        profil.kota = str(obj.kota || obj.kabupaten || obj.kotaTtd || obj.wilayah);
      }
    };

    mergeProfil(global.SIIPIN_PENGATURAN);
    try {
      const localSek = JSON.parse(localStorage.getItem('siipin_pengaturan_sekolah') || 'null');
      mergeProfil(localSek);
    } catch (_) {}

    let naskah = Object.assign({}, global.naskahConfigGlobal || {});

    if (db) {
      const kandidatProfil = [
        ['pengaturan', 'profil'],
        ['pengaturan', 'sekolah'],
        ['profil', 'admin'],
        ['config', 'sekolah']
      ];
      for (const [c, id] of kandidatProfil) {
        try {
          const snap = await db.collection(c).doc(id).get();
          if (snap.exists) mergeProfil(snap.data());
        } catch (_) {}
      }

      try {
        const snapNaskah = await db.collection('pengaturan').doc('naskah').get();
        if (snapNaskah.exists) {
          naskah = Object.assign({}, naskah, snapNaskah.data() || {});
        }
      } catch (_) {}
    }

    profil.labelKepalaSekolah = formatLabelKepalaSekolah(profil.statusKepalaSekolah);
    profil.tahunPelajaran = getTahunPelajaranOtomatis(profil);

    naskah.showPemda = (naskah.showPemda !== undefined) ? Boolean(naskah.showPemda) : Boolean(naskah.tampilPemda);
    naskah.showSekolah = (naskah.showSekolah !== undefined) ? Boolean(naskah.showSekolah) : Boolean(naskah.tampilSekolah);

    if (!profil.kota) {
      const barisAlamat = str(naskah.baris4 || naskah.baris5 || naskah.baris1);
      const mKab = barisAlamat.match(/(?:KABUPATEN|KOTA)\s+([A-Z\s]+)/i);
      if (mKab) {
        profil.kota = mKab[1].trim().split(/\s+/).slice(0, 2)
          .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
      }
    }

    state.profilCache = profil;
    state.naskahCache = naskah;
    return { profil, naskah };
  }

  function muatGambarSebagaiPNG(src) {
    return new Promise((resolve) => {
      if (!src) { resolve(null); return; }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () {
        try {
          const canvas = document.createElement('canvas');
          const w = img.naturalWidth || img.width || 120;
          const h = img.naturalHeight || img.height || 120;
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/png');
          resolve({
            dataUrl,
            base64: dataUrl.split(',')[1],
            width: w,
            height: h,
            ratio: w / Math.max(h, 1)
          });
        } catch (e) {
          resolve(null);
        }
      };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  async function siapkanKeduaLogo(naskah) {
    const n = naskah || {};
    const showPemda = (n.showPemda !== undefined) ? Boolean(n.showPemda) : Boolean(n.tampilPemda);
    const showSekolah = (n.showSekolah !== undefined) ? Boolean(n.showSekolah) : Boolean(n.tampilSekolah);
    const [pemda, sekolah] = await Promise.all([
      (showPemda && n.logoPemda) ? muatGambarSebagaiPNG(n.logoPemda) : Promise.resolve(null),
      (showSekolah && n.logoSekolah) ? muatGambarSebagaiPNG(n.logoSekolah) : Promise.resolve(null)
    ]);
    return { pemda, sekolah };
  }

  async function loadGuruCache(force) {
    if (!force && state.guruList.length) return state.guruList;
    const docs = await getAllDocs('guru');
    docs.sort((a, b) => str(a.nama).localeCompare(str(b.nama), 'id', { sensitivity: 'base' }));
    state.guruList = docs;
    state.guruNipMap = {};
    state.guruIdMap = {};
    docs.forEach(g => {
      const nama = str(g.nama);
      const nip = str(g.nip || g.NIP || g.nipGuru);
      if (nama) {
        state.guruNipMap[low(nama)] = nip;
        state.guruIdMap[low(nama)] = g.id;
      }
    });
    return docs;
  }

  async function loadSiswaCache(force) {
    if (!force && state.siswaList.length) return state.siswaList;
    const docs = await getAllDocs('siswa');
    state.siswaList = urutkanSiswaByKelasNama(docs);
    return state.siswaList;
  }

  async function loadKelasCache(force) {
    if (!force && state.kelasList.length) return state.kelasList;
    const docs = await getAllDocs('kelas');
    docs.sort(bandingTingkatDanKelas);
    state.kelasList = docs;
    return docs;
  }

  async function loadMapelCache(force) {
    if (!force && state.mapelList.length) return state.mapelList;
    const docs = await getAllDocs('mapel');
    docs.sort((a, b) => {
      const uA = parseNoUrutMapel(a);
      const uB = parseNoUrutMapel(b);
      const nA = uA !== null ? uA : 999999;
      const nB = uB !== null ? uB : 999999;
      if (nA !== nB) return nA - nB;
      return str(a.nama || a.namaMapel).localeCompare(str(b.nama || b.namaMapel), 'id', { sensitivity: 'base' });
    });
    state.mapelList = docs;
    return docs;
  }

  // ==========================================================================
  // 3. SINKRON TEMA GLOBAL (TERANG & RAMADHAN) + CSS KONTRAS & LAYOUT RAPI
  // ==========================================================================
  function isRamadhanActive() {
    return document.body.classList.contains('siipin-theme-ramadhan') ||
      document.documentElement.classList.contains('siipin-theme-ramadhan') ||
      low(document.body.getAttribute('data-theme')).includes('ramadhan');
  }

  function sinkronKelasTemaRombel() {
    const isRam = isRamadhanActive();
    const targets = document.querySelectorAll(
      '#page-kelas, #page-mapel, #page-pembelajaran, #page-ekskul, #page-guru-wali, ' +
      '#page-catatan-wali-siswa, #page-catatan-ekskul-siswa, .rb-modal-pro'
    );
    targets.forEach(el => {
      el.classList.toggle('rb-theme-ramadhan', isRam);
      el.classList.toggle('rb-theme-light', !isRam);
    });
  }

  function pasangObserverTemaGlobal() {
    if (global.__rbThemeObserverInstalled) return;
    global.__rbThemeObserverInstalled = true;
    const obs = new MutationObserver(() => sinkronKelasTemaRombel());
    obs.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    sinkronKelasTemaRombel();
  }

  function injectRombelStyles() {
    ['style-rombel-pro-v1', 'style-rombel-pro-v2', 'style-rombel-pro-v3', 'style-rombel-pro-v31'].forEach(id => {
      const old = document.getElementById(id);
      if (old) old.remove();
    });

    const R = ':is(body.siipin-theme-ramadhan, html.siipin-theme-ramadhan)';
    const st = document.createElement('style');
    st.id = 'style-rombel-pro-v31';
    st.textContent = `
      /* ================= TEMA TERANG (ORIGINAL SI IPIN) ================= */
      .rb-hero {
        position: relative;
        overflow: hidden;
        border-radius: 18px;
        padding: 20px 24px;
        margin-bottom: 18px;
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #0284c7 100%);
        color: #ffffff;
        box-shadow: 0 12px 28px rgba(15, 23, 42, 0.16);
      }
      .rb-hero::before {
        content: '';
        position: absolute;
        inset: 0;
        background: radial-gradient(circle at calc(100% - 70px) 15%, rgba(56, 189, 248, 0.30), rgba(56, 189, 248, 0) 48%);
        pointer-events: none;
      }
      .rb-hero > * { position: relative; z-index: 1; }
      .rb-hero-icon {
        width: 52px; height: 52px; border-radius: 14px;
        display: inline-flex; align-items: center; justify-content: center;
        font-size: 1.35rem;
        background: rgba(255, 255, 255, 0.16);
        border: 1px solid rgba(255, 255, 255, 0.25);
        color: #ffffff;
        flex-shrink: 0;
      }
      .rb-hero-sub { color: rgba(255, 255, 255, 0.90); font-size: 0.86rem; }

      .rb-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 16px;
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05);
        overflow: hidden;
      }
      .rb-card-body { padding: 18px 20px; }

      .rb-table thead th {
        background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%) !important;
        color: #f8fafc !important;
        font-weight: 700;
        font-size: 0.82rem;
        letter-spacing: 0.25px;
        border-bottom: none !important;
        vertical-align: middle;
        white-space: nowrap;
      }
      .rb-table tbody td {
        color: #0f172a;
        vertical-align: middle;
        border-color: #e2e8f0;
      }
      .rb-table tbody tr:hover > td { background-color: #f8fafc; }

      /* KOLOM AKSI 1 BARIS RAPI (ANTI-TURUN BARIS) */
      .rb-aksi-cell {
        white-space: nowrap !important;
        width: 1%;
      }
      .rb-aksi-group {
        display: inline-flex;
        flex-wrap: nowrap !important;
        align-items: center;
        justify-content: center;
        gap: 5px;
        white-space: nowrap;
      }
      .rb-aksi-group .btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        white-space: nowrap;
        padding: 4px 9px;
        font-size: 0.78rem;
        line-height: 1.3;
        border-radius: 8px;
      }
      .rb-nip-code {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 0.80rem;
        color: #334155;
        background: #f1f5f9;
        border: 1px solid #e2e8f0;
        padding: 2px 8px;
        border-radius: 6px;
        white-space: nowrap;
        display: inline-block;
      }

      /* BADGE JUMLAH ANGGOTA (KONTRAS TINGGI) */
      .rb-count-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 12px;
        border-radius: 999px;
        font-size: 0.80rem;
        font-weight: 700;
        background: #dbeafe !important;
        color: #1e3a8a !important;
        border: 1px solid #93c5fd !important;
        white-space: nowrap;
      }
      .rb-count-pill i { color: #1d4ed8 !important; }

      /* BADGE STATUS SISWA DINAMIS */
      .rb-status-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 3px 10px;
        border-radius: 999px;
        font-size: 0.76rem;
        font-weight: 700;
        white-space: nowrap;
      }

      /* PANEL PILIHAN WARNA NAMA & STATUS */
      .rb-color-panel {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 12px 14px;
        margin-bottom: 14px;
      }
      .rb-color-swatch {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        display: inline-block;
        border: 1px solid rgba(0, 0, 0, 0.2);
        flex-shrink: 0;
      }

      /* BADGE SINGKATAN MAPEL */
      .rb-singkatan-badge {
        display: inline-block;
        padding: 3px 10px;
        border-radius: 8px;
        font-size: 0.78rem;
        font-weight: 800;
        letter-spacing: 0.4px;
        background: #eef2ff;
        color: #3730a3;
        border: 1px solid #c7d2fe;
      }

      /* TAB KONTRAS TINGGI */
      .rb-tabs-wrap,
      #page-kelas .nav-tabs,
      #page-mapel .nav-tabs,
      #page-pembelajaran .nav-tabs,
      #page-ekskul .nav-tabs,
      #page-guru-wali .nav-tabs,
      #page-catatan-wali-siswa .nav-tabs,
      #page-catatan-ekskul-siswa .nav-tabs,
      .rb-modal-pro .nav-tabs,
      .rb-modal-pro .nav-pills {
        gap: 6px;
        border-bottom: 1px solid #cbd5e1 !important;
        padding-bottom: 8px;
      }
      .rb-tabs-wrap .rb-tab-btn,
      #page-kelas .nav-link,
      #page-mapel .nav-link,
      #page-pembelajaran .nav-link,
      #page-ekskul .nav-link,
      #page-guru-wali .nav-link,
      #page-catatan-wali-siswa .nav-link,
      #page-catatan-ekskul-siswa .nav-link,
      .rb-modal-pro .nav-link {
        background: #f1f5f9 !important;
        color: #0f172a !important;
        border: 1px solid #cbd5e1 !important;
        border-radius: 10px !important;
        font-weight: 700 !important;
        font-size: 0.84rem !important;
        padding: 7px 14px !important;
        opacity: 1 !important;
        transition: all 0.18s ease;
      }
      .rb-tabs-wrap .rb-tab-btn:hover,
      #page-pembelajaran .nav-link:hover,
      .rb-modal-pro .nav-link:hover {
        background: #e2e8f0 !important;
        color: #0f172a !important;
        border-color: #94a3b8 !important;
      }
      .rb-tabs-wrap .rb-tab-btn.active,
      #page-kelas .nav-link.active,
      #page-mapel .nav-link.active,
      #page-pembelajaran .nav-link.active,
      #page-ekskul .nav-link.active,
      #page-guru-wali .nav-link.active,
      #page-catatan-wali-siswa .nav-link.active,
      #page-catatan-ekskul-siswa .nav-link.active,
      .rb-modal-pro .nav-link.active {
        background: linear-gradient(135deg, #1e3a8a 0%, #0284c7 100%) !important;
        color: #ffffff !important;
        border-color: #1e3a8a !important;
        box-shadow: 0 4px 12px rgba(2, 132, 199, 0.28);
      }

      /* GRID INFO RAPI ANTI-TABRAKAN */
      .rb-meta-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
        gap: 10px 18px;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 14px 16px;
        margin-bottom: 14px;
      }
      .rb-meta-row {
        display: grid;
        grid-template-columns: minmax(175px, auto) 12px 1fr;
        align-items: start;
        gap: 4px;
        font-size: 0.86rem;
        line-height: 1.4;
      }
      .rb-meta-label { font-weight: 700; color: #334155; white-space: nowrap; }
      .rb-meta-sep { font-weight: 700; color: #64748b; text-align: center; }
      .rb-meta-val { font-weight: 700; color: #0f172a; word-break: break-word; }

      /* TAMPILAN PROFESIONAL CATATAN SISWA */
      .rb-siswa-kpi-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
        gap: 12px;
        margin-bottom: 16px;
      }
      .rb-siswa-kpi-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 14px;
        padding: 14px 16px;
        display: flex;
        align-items: center;
        gap: 12px;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
      }
      .rb-siswa-kpi-icon {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 1.15rem;
        flex-shrink: 0;
      }
      .rb-siswa-kpi-num { font-size: 1.25rem; font-weight: 800; color: #0f172a; line-height: 1.15; }
      .rb-siswa-kpi-lbl { font-size: 0.76rem; font-weight: 600; color: #64748b; margin-top: 2px; }

      .rb-siswa-filter-bar {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 12px 14px;
        margin-bottom: 16px;
      }
      .rb-timeline-card {
        position: relative;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-left: 5px solid #0284c7;
        border-radius: 14px;
        padding: 16px 18px;
        margin-bottom: 14px;
        box-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      .rb-timeline-card:hover {
        transform: translateY(-1px);
        box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
      }
      .rb-timeline-date {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 12px;
        border-radius: 999px;
        background: #eff6ff;
        color: #1d4ed8;
        border: 1px solid #bfdbfe;
        font-weight: 700;
        font-size: 0.78rem;
      }
      .rb-timeline-body {
        font-size: 0.92rem;
        line-height: 1.6;
        color: #1e293b;
        white-space: pre-line;
        background: #f8fafc;
        border-radius: 10px;
        padding: 12px 14px;
        border: 1px solid #eef2f7;
      }
      .rb-tindak-box {
        margin-top: 10px;
        padding: 10px 14px;
        border-radius: 10px;
        background: #fffbeb;
        border: 1px solid #fde68a;
        border-left: 4px solid #d97706;
        color: #78350f;
        font-size: 0.85rem;
        line-height: 1.5;
      }

      /* KARTU CATATAN & CHIP KATEGORI */
      .rb-kat-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 12px;
        border-radius: 999px;
        font-size: 0.80rem;
        font-weight: 600;
        cursor: pointer;
        border: 1px solid #cbd5e1;
        background: #f8fafc;
        color: #1e293b;
        user-select: none;
        transition: all 0.15s ease;
      }
      .rb-kat-chip.selected {
        background: #1e3a8a;
        color: #ffffff;
        border-color: #1e3a8a;
      }
      .rb-kat-badge {
        display: inline-block;
        padding: 3px 10px;
        border-radius: 999px;
        font-size: 0.74rem;
        font-weight: 700;
        background: #e0f2fe;
        color: #0369a1;
        border: 1px solid #bae6fd;
        margin: 2px 4px 2px 0;
      }
      .rb-note-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-left: 4px solid #0284c7;
        border-radius: 12px;
        padding: 14px 16px;
        margin-bottom: 12px;
        box-shadow: 0 3px 10px rgba(15, 23, 42, 0.04);
      }
      .rb-banner-readonly {
        background: #eff6ff;
        border: 1px solid #bfdbfe;
        border-left: 4px solid #2563eb;
        color: #1e3a8a;
        border-radius: 12px;
        padding: 10px 14px;
        font-size: 0.85rem;
        font-weight: 600;
        margin-bottom: 14px;
      }

      /* MODAL HEADER */
      .rb-modal-pro .modal-content {
        border: 1px solid #e2e8f0;
        border-radius: 16px;
        overflow: hidden;
      }
      .rb-modal-pro .modal-header {
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #0284c7 100%);
        color: #ffffff;
        border-bottom: none;
      }
      .rb-modal-pro .modal-header .btn-close { filter: invert(1) grayscale(100%) brightness(200%); }

      /* ================= SINKRON TEMA RAMADHAN GLOBAL (EMERALD & GOLD) ================= */
      ${R} .rb-hero {
        background: linear-gradient(128deg, #022c22 0%, #065f46 52%, #0f766e 100%) !important;
        border: 1px solid rgba(212, 175, 55, 0.48) !important;
        box-shadow: 0 12px 30px rgba(6, 78, 59, 0.28) !important;
      }
      ${R} .rb-hero::before {
        background: radial-gradient(circle at calc(100% - 70px) 15%, rgba(250, 204, 21, 0.28), rgba(250, 204, 21, 0) 48%) !important;
      }
      ${R} .rb-hero-icon {
        background: rgba(212, 175, 55, 0.18) !important;
        border: 1px solid rgba(250, 204, 21, 0.48) !important;
        color: #fef08a !important;
      }
      ${R} .rb-hero-sub { color: #fef3c7 !important; }
      ${R} .rb-hero .btn-light {
        background: #fffdf5 !important;
        border: 1px solid rgba(212, 175, 55, 0.7) !important;
        color: #065f46 !important;
      }
      ${R} .rb-hero .btn-light:hover {
        background: #fef9c3 !important;
        color: #022c22 !important;
      }
      ${R} .rb-card {
        background: #ffffff !important;
        border: 1px solid rgba(16, 185, 129, 0.28) !important;
        box-shadow: 0 10px 26px rgba(6, 78, 59, 0.08) !important;
      }
      ${R} .rb-table thead th {
        background: linear-gradient(180deg, #065f46 0%, #022c22 100%) !important;
        color: #fef9c3 !important;
      }
      ${R} .rb-table tbody tr:hover > td { background-color: #f0fdf4 !important; }

      ${R} .rb-count-pill {
        background: #ecfdf5 !important;
        color: #065f46 !important;
        border: 1px solid #d4af37 !important;
      }
      ${R} .rb-count-pill i { color: #b45309 !important; }

      ${R} .rb-singkatan-badge {
        background: #fef9c3 !important;
        color: #065f46 !important;
        border: 1px solid #d4af37 !important;
      }

      ${R} .rb-tabs-wrap,
      ${R} #page-pembelajaran .nav-tabs,
      ${R} .rb-modal-pro .nav-tabs {
        border-bottom-color: rgba(16, 185, 129, 0.35) !important;
      }
      ${R} .rb-tabs-wrap .rb-tab-btn,
      ${R} #page-kelas .nav-link,
      ${R} #page-mapel .nav-link,
      ${R} #page-pembelajaran .nav-link,
      ${R} #page-ekskul .nav-link,
      ${R} #page-guru-wali .nav-link,
      ${R} #page-catatan-wali-siswa .nav-link,
      ${R} #page-catatan-ekskul-siswa .nav-link,
      ${R} .rb-modal-pro .nav-link {
        background: #ecfdf5 !important;
        color: #064e3b !important;
        border: 1px solid rgba(16, 185, 129, 0.40) !important;
      }
      ${R} .rb-tabs-wrap .rb-tab-btn:hover,
      ${R} #page-pembelajaran .nav-link:hover,
      ${R} .rb-modal-pro .nav-link:hover {
        background: #d1fae5 !important;
        color: #022c22 !important;
      }
      ${R} .rb-tabs-wrap .rb-tab-btn.active,
      ${R} #page-kelas .nav-link.active,
      ${R} #page-mapel .nav-link.active,
      ${R} #page-pembelajaran .nav-link.active,
      ${R} #page-ekskul .nav-link.active,
      ${R} #page-guru-wali .nav-link.active,
      ${R} #page-catatan-wali-siswa .nav-link.active,
      ${R} #page-catatan-ekskul-siswa .nav-link.active,
      ${R} .rb-modal-pro .nav-link.active {
        background: linear-gradient(135deg, #065f46 0%, #0f766e 100%) !important;
        color: #fef08a !important;
        border-color: #d4af37 !important;
        box-shadow: 0 4px 12px rgba(6, 78, 59, 0.30) !important;
      }

      ${R} .rb-meta-grid,
      ${R} .rb-color-panel,
      ${R} .rb-siswa-filter-bar {
        background: #f0fdf4 !important;
        border: 1px solid rgba(16, 185, 129, 0.32) !important;
      }
      ${R} .rb-meta-label { color: #065f46 !important; }
      ${R} .rb-meta-val { color: #022c22 !important; }

      ${R} .rb-siswa-kpi-card {
        border-color: rgba(16, 185, 129, 0.28) !important;
      }
      ${R} .rb-timeline-card {
        border-color: rgba(16, 185, 129, 0.28) !important;
        border-left: 5px solid #d4af37 !important;
      }
      ${R} .rb-timeline-date {
        background: #ecfdf5 !important;
        color: #065f46 !important;
        border-color: #6ee7b7 !important;
      }
      ${R} .rb-kat-chip {
        background: #f0fdf4;
        border-color: rgba(16, 185, 129, 0.35);
        color: #065f46;
      }
      ${R} .rb-kat-chip.selected {
        background: #065f46 !important;
        color: #fef08a !important;
        border-color: #d4af37 !important;
      }
      ${R} .rb-kat-badge {
        background: #ecfdf5 !important;
        color: #065f46 !important;
        border-color: #6ee7b7 !important;
      }
      ${R} .rb-note-card {
        border-color: rgba(16, 185, 129, 0.25) !important;
        border-left: 4px solid #d4af37 !important;
      }
      ${R} .rb-banner-readonly {
        background: #ecfdf5 !important;
        border-color: rgba(16, 185, 129, 0.35) !important;
        border-left-color: #d4af37 !important;
        color: #065f46 !important;
      }
      ${R} .rb-modal-pro .modal-header {
        background: linear-gradient(128deg, #022c22 0%, #065f46 55%, #0f766e 100%) !important;
        border-bottom: 2px solid #d4af37 !important;
      }
    `;
    document.head.appendChild(st);
  }

  // ==========================================================================
  // 4. MANAJEMEN KATEGORI CATATAN (FIRESTORE + LOCALSTORAGE)
  // ==========================================================================
  async function loadKategoriStore(force) {
    try {
      const local = JSON.parse(localStorage.getItem(STORAGE_KAT_LOCAL_KEY) || 'null');
      if (local && Array.isArray(local.wali)) state.kategoriStore.wali = local.wali;
      if (local && Array.isArray(local.ekskul)) state.kategoriStore.ekskul = local.ekskul;
    } catch (_) {}

    if (!force && state._katLoaded) return state.kategoriStore;
    try {
      const snap = await getCol('pengaturan').doc('kategori_catatan_rombel').get();
      if (snap.exists) {
        const d = snap.data() || {};
        if (Array.isArray(d.wali) && d.wali.length) state.kategoriStore.wali = d.wali.map(str).filter(Boolean);
        if (Array.isArray(d.ekskul) && d.ekskul.length) state.kategoriStore.ekskul = d.ekskul.map(str).filter(Boolean);
      }
      state._katLoaded = true;
    } catch (_) {}
    return state.kategoriStore;
  }

  async function saveKategoriStore() {
    try {
      localStorage.setItem(STORAGE_KAT_LOCAL_KEY, JSON.stringify(state.kategoriStore));
    } catch (_) {}
    try {
      await getCol('pengaturan').doc('kategori_catatan_rombel').set({
        wali: state.kategoriStore.wali,
        ekskul: state.kategoriStore.ekskul,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (_) {}
  }

  // ==========================================================================
  // 5. INJEKSI MODAL-MODAL PRO ROMBONGAN BELAJAR
  // ==========================================================================
  function injectRombelModals() {
    if (document.getElementById('rb-modals-root')) return;
    const wrap = document.createElement('div');
    wrap.id = 'rb-modals-root';
    wrap.innerHTML = `
      <!-- MODAL TAMBAH / EDIT KELAS (+ NIP OTOMATIS) -->
      <div class="modal fade rb-modal-pro" id="rbModalKelas" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold" id="rbModalKelasTitle"><i class="fas fa-chalkboard me-2"></i>Data Kelas</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <form id="rbFormKelas">
              <div class="modal-body">
                <input type="hidden" id="rb-k-id">
                <div class="mb-3">
                  <label class="form-label fw-semibold">Tingkat</label>
                  <select class="form-select" id="rb-k-tingkat" required>
                    <option value="7">Tingkat 7 (VII)</option>
                    <option value="8">Tingkat 8 (VIII)</option>
                    <option value="9">Tingkat 9 (IX)</option>
                  </select>
                </div>
                <div class="mb-3">
                  <label class="form-label fw-semibold">Nama Kelas</label>
                  <input type="text" class="form-control" id="rb-k-nama" required placeholder="Contoh: VII A">
                </div>
                <div class="mb-3">
                  <label class="form-label fw-semibold">Wali Kelas</label>
                  <select class="form-select" id="rb-k-wali"></select>
                </div>
                <div class="mb-2">
                  <label class="form-label fw-semibold">NIP Wali Kelas <span class="badge bg-secondary-subtle text-dark ms-1">Terisi Otomatis</span></label>
                  <input type="text" class="form-control bg-light font-monospace" id="rb-k-nip-wali" readonly placeholder="Otomatis terisi saat memilih Wali Kelas">
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
                <button type="submit" class="btn btn-primary fw-semibold"><i class="fas fa-save me-1"></i>Simpan</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- MODAL LIHAT ANGGOTA KELAS (PENGATURAN WARNA + UNDUH 1 HALAMAN F4) -->
      <div class="modal fade rb-modal-pro" id="rbModalAnggotaKelas" tabindex="-1">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold" id="rbModalAnggotaKelasTitle"><i class="fas fa-users me-2"></i>Anggota Kelas</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body" id="rbModalAnggotaKelasBody"></div>
          </div>
        </div>
      </div>

      <!-- MODAL TAMBAH / EDIT MAPEL (+ NO URUT RAPOR, SINGKATAN & KELOMPOK) -->
      <div class="modal fade rb-modal-pro" id="rbModalMapel" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold" id="rbModalMapelTitle"><i class="fas fa-book me-2"></i>Data Mata Pelajaran</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <form id="rbFormMapel">
              <div class="modal-body">
                <input type="hidden" id="rb-m-id">
                <div class="row g-2 mb-3">
                  <div class="col-4">
                    <label class="form-label fw-semibold">No. Urut Rapor</label>
                    <input type="number" min="1" max="999" class="form-control" id="rb-m-urut" required placeholder="1">
                  </div>
                  <div class="col-8">
                    <label class="form-label fw-semibold">Singkatan Mapel</label>
                    <input type="text" class="form-control text-uppercase" id="rb-m-singkatan" required maxlength="18" placeholder="Contoh: MTK, B.IND, IPA, PAI">
                  </div>
                  <div class="col-12">
                    <div class="form-text mt-0">No. Urut menjadi acuan kode jadwal pelajaran & urutan mapel pada Rapor.</div>
                  </div>
                </div>
                <div class="mb-3">
                  <label class="form-label fw-semibold">Nama Mata Pelajaran</label>
                  <input type="text" class="form-control" id="rb-m-nama" required placeholder="Contoh: Matematika">
                </div>
                <div class="mb-3">
                  <label class="form-label fw-semibold">Kelompok Mapel</label>
                  <select class="form-select" id="rb-m-kelompok">
                    <option value="">-- Pilih Kelompok (Opsional) --</option>
                    <option value="Kelompok A">Kelompok A</option>
                    <option value="Kelompok B">Kelompok B</option>
                    <option value="Kelompok C">Kelompok C</option>
                    <option value="Muatan Lokal">Muatan Lokal</option>
                    <option value="__CUSTOM__">Pilihan / Isi Sendiri...</option>
                  </select>
                </div>
                <div class="mb-2 d-none" id="rb-m-kelompok-custom-wrap">
                  <label class="form-label fw-semibold">Isi Kelompok Sendiri</label>
                  <input type="text" class="form-control" id="rb-m-kelompok-custom" placeholder="Ketik nama kelompok mapel...">
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
                <button type="submit" class="btn btn-primary fw-semibold"><i class="fas fa-save me-1"></i>Simpan</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- MODAL TAMBAH / EDIT PLOTTING PEMBELAJARAN (+ NIP GURU OTOMATIS) -->
      <div class="modal fade rb-modal-pro" id="rbModalPlotting" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold" id="rbModalPlottingTitle"><i class="fas fa-book-open me-2"></i>Tambah Plotting Pembelajaran</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <form id="rbFormPlotting">
              <div class="modal-body">
                <input type="hidden" id="rb-p-id">
                <div class="mb-3">
                  <label class="form-label fw-semibold">Kelas</label>
                  <select class="form-select" id="rb-p-kelas" required></select>
                </div>
                <div class="mb-3">
                  <label class="form-label fw-semibold">Mata Pelajaran</label>
                  <select class="form-select" id="rb-p-mapel" required></select>
                </div>
                <div class="mb-3">
                  <label class="form-label fw-semibold">Guru Pengampu</label>
                  <select class="form-select" id="rb-p-guru" required></select>
                </div>
                <div class="mb-3">
                  <label class="form-label fw-semibold">NIP Guru Pengampu <span class="badge bg-secondary-subtle text-dark ms-1">Terisi Otomatis</span></label>
                  <input type="text" class="form-control bg-light font-monospace" id="rb-p-nip-guru" readonly placeholder="Otomatis terisi saat memilih Guru Pengampu">
                </div>
                <div class="mb-2">
                  <label class="form-label fw-semibold">JP / Minggu (Opsional)</label>
                  <input type="number" min="0" max="20" class="form-control" id="rb-p-jp" placeholder="Contoh: 4">
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
                <button type="submit" class="btn btn-primary fw-semibold"><i class="fas fa-save me-1"></i>Simpan Plotting</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- MODAL TAMBAH / EDIT EKSKUL & GURU WALI (+ NIP OTOMATIS) -->
      <div class="modal fade rb-modal-pro" id="rbModalPembinaan" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold" id="rbModalPembinaanTitle">Data Pembinaan</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <form id="rbFormPembinaan">
              <div class="modal-body">
                <input type="hidden" id="rb-pb-jenis">
                <input type="hidden" id="rb-pb-id">
                <div class="mb-3">
                  <label class="form-label fw-semibold" id="rb-pb-label-nama">Nama</label>
                  <input type="text" class="form-control" id="rb-pb-nama" required>
                </div>
                <div class="mb-3">
                  <label class="form-label fw-semibold" id="rb-pb-label-guru">Guru Pembina / Wali</label>
                  <select class="form-select" id="rb-pb-guru" required></select>
                </div>
                <div class="mb-2">
                  <label class="form-label fw-semibold" id="rb-pb-label-nip">NIP Guru <span class="badge bg-secondary-subtle text-dark ms-1">Terisi Otomatis</span></label>
                  <input type="text" class="form-control bg-light font-monospace" id="rb-pb-nip-guru" readonly placeholder="Otomatis terisi saat memilih Guru">
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
                <button type="submit" class="btn btn-primary fw-semibold"><i class="fas fa-save me-1"></i>Simpan</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- MODAL KELOLA ANGGOTA EKSKUL / GURU WALI -->
      <div class="modal fade rb-modal-pro" id="rbModalKelolaAnggota" tabindex="-1">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold" id="rbModalKelolaAnggotaTitle"><i class="fas fa-user-plus me-2"></i>Kelola Anggota</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="row g-2 mb-3 align-items-center">
                <div class="col-md-4">
                  <select class="form-select form-select-sm" id="rb-ka-filter-kelas"></select>
                </div>
                <div class="col-md-5">
                  <input type="text" class="form-control form-control-sm" id="rb-ka-cari" placeholder="Cari nama / NISN siswa...">
                </div>
                <div class="col-md-3 text-end">
                  <span class="rb-count-pill" id="rb-ka-counter"><i class="fas fa-users"></i> 0 dipilih</span>
                </div>
              </div>
              <div class="table-responsive" style="max-height:55vh;">
                <table class="table table-sm table-bordered rb-table mb-0">
                  <thead>
                    <tr>
                      <th class="text-center" style="width:42px;"><input type="checkbox" id="rb-ka-check-all"></th>
                      <th style="width:90px;">Kelas</th>
                      <th>Nama Siswa</th>
                      <th style="width:130px;">NISN</th>
                      <th style="width:70px;" class="text-center">L/P</th>
                      <th style="width:135px;" class="text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody id="rb-ka-tbody"></tbody>
                </table>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Tutup</button>
              <button type="button" class="btn btn-primary fw-semibold" id="rb-ka-btn-simpan"><i class="fas fa-save me-1"></i>Simpan Anggota</button>
            </div>
          </div>
        </div>
      </div>

      <!-- MODAL LIHAT ANGGOTA & JURNAL PEMBINAAN (EKSKUL / GURU WALI) -->
      <div class="modal fade rb-modal-pro" id="rbModalLihatPembinaan" tabindex="-1">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold" id="rbModalLihatPembinaanTitle"><i class="fas fa-users me-2"></i>Daftar Anggota & Catatan</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body" id="rbModalLihatPembinaanBody"></div>
          </div>
        </div>
      </div>

      <!-- MODAL CATATAN SISWA (MULTI-KATEGORI + CUSTOM + CRUD) -->
      <div class="modal fade rb-modal-pro" id="rbModalCatatanSiswa" tabindex="-1">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold" id="rbModalCatatanTitle"><i class="fas fa-clipboard-list me-2"></i>Catatan Siswa</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div id="rb-cat-info-siswa" class="rb-meta-grid"></div>
              <form id="rbFormCatatan" class="card border-0 shadow-sm p-3 mb-3">
                <input type="hidden" id="rb-cat-edit-id">
                <div class="row g-2 mb-2">
                  <div class="col-md-4">
                    <label class="form-label fw-semibold small">Tanggal</label>
                    <input type="date" class="form-control form-control-sm" id="rb-cat-tanggal" required>
                  </div>
                  <div class="col-md-8">
                    <label class="form-label fw-semibold small">Tambah Kategori Custom</label>
                    <div class="input-group input-group-sm">
                      <input type="text" class="form-control" id="rb-cat-custom-input" placeholder="Ketik kategori baru lalu klik Tambah...">
                      <button type="button" class="btn btn-outline-primary" id="rb-cat-btn-add-kat"><i class="fas fa-plus"></i> Tambah</button>
                      <button type="button" class="btn btn-outline-secondary" id="rb-cat-btn-kelola-kat"><i class="fas fa-sliders-h"></i> Kelola</button>
                    </div>
                  </div>
                </div>
                <div class="mb-2">
                  <label class="form-label fw-semibold small d-block mb-1">Pilih Kategori (boleh lebih dari 1)</label>
                  <div id="rb-cat-chips" class="d-flex flex-wrap gap-2"></div>
                </div>
                <div class="row g-2 mb-2">
                  <div class="col-md-7">
                    <label class="form-label fw-semibold small">Isi Catatan / Perkembangan Siswa</label>
                    <textarea class="form-control form-control-sm" id="rb-cat-isi" rows="3" required placeholder="Tuliskan catatan perkembangan, sikap, kehadiran, atau prestasi siswa..."></textarea>
                  </div>
                  <div class="col-md-5">
                    <label class="form-label fw-semibold small">Tindak Lanjut / Rekomendasi</label>
                    <textarea class="form-control form-control-sm" id="rb-cat-tindak" rows="3" placeholder="Opsional: rencana tindak lanjut..."></textarea>
                  </div>
                </div>
                <div class="d-flex justify-content-between align-items-center mt-2">
                  <button type="button" class="btn btn-outline-secondary btn-sm d-none" id="rb-cat-btn-batal-edit">Batal Edit</button>
                  <button type="submit" class="btn btn-primary btn-sm fw-semibold ms-auto" id="rb-cat-btn-submit"><i class="fas fa-save me-1"></i>Simpan Catatan</button>
                </div>
              </form>
              <div class="d-flex justify-content-between align-items-center mb-2">
                <h6 class="fw-bold mb-0"><i class="fas fa-history me-1"></i>Riwayat Catatan</h6>
                <div class="btn-group btn-group-sm">
                  <button type="button" class="btn btn-success" id="rb-cat-unduh-excel-siswa"><i class="fas fa-file-excel me-1"></i>Unduh Excel</button>
                  <button type="button" class="btn btn-danger" id="rb-cat-unduh-pdf-siswa"><i class="fas fa-file-pdf me-1"></i>Unduh PDF</button>
                </div>
              </div>
              <div id="rb-cat-riwayat-list"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- MODAL KELOLA KATEGORI CUSTOM -->
      <div class="modal fade rb-modal-pro" id="rbModalKelolaKategori" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold"><i class="fas fa-tags me-2"></i>Kelola Kategori Catatan</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body" id="rb-kelola-kat-body"></div>
          </div>
        </div>
      </div>

      <!-- MODAL FILTER & UNDUH JURNAL CATATAN (ADMIN & GURU - LANDSCAPE F4) -->
      <div class="modal fade rb-modal-pro" id="rbModalUnduhJurnal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold" id="rbModalUnduhJurnalTitle"><i class="fas fa-download me-2"></i>Unduh Jurnal Catatan (F4 Landscape)</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label fw-semibold small">Cakupan Siswa</label>
                <select class="form-select form-select-sm" id="rb-uj-cakupan"></select>
              </div>
              <div class="mb-3">
                <label class="form-label fw-semibold small">Periode Laporan</label>
                <select class="form-select form-select-sm" id="rb-uj-periode">
                  <option value="semua">Semua Tanggal</option>
                  <option value="harian">Harian</option>
                  <option value="mingguan">Mingguan</option>
                  <option value="bulanan">Bulanan</option>
                  <option value="semester">Semester</option>
                  <option value="rentang">Rentang Tanggal Manual</option>
                </select>
              </div>
              <div id="rb-uj-periode-extra" class="mb-3"></div>
              <div class="row g-2">
                <div class="col-6">
                  <label class="form-label fw-semibold small">Kota Tanda Tangan</label>
                  <input type="text" class="form-control form-control-sm" id="rb-uj-kota" placeholder="Contoh: Gresik">
                </div>
                <div class="col-6">
                  <label class="form-label fw-semibold small">Tanggal Tanda Tangan</label>
                  <input type="date" class="form-control form-control-sm" id="rb-uj-tgl-ttd">
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Batal</button>
              <button type="button" class="btn btn-success btn-sm fw-semibold" id="rb-uj-btn-excel"><i class="fas fa-file-excel me-1"></i>Unduh Excel (F4 Landscape)</button>
              <button type="button" class="btn btn-danger btn-sm fw-semibold" id="rb-uj-btn-pdf"><i class="fas fa-file-pdf me-1"></i>Unduh PDF (F4 Landscape)</button>
            </div>
          </div>
        </div>
      </div>

      <!-- MODAL UNDUH PDF CATATAN SISWA (F4 LANDSCAPE SEPERTI GURU) -->
      <div class="modal fade rb-modal-pro" id="rbModalUnduhPdfSiswa" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold" id="rbModalUnduhPdfSiswaTitle"><i class="fas fa-file-pdf me-2"></i>Unduh PDF Catatan Saya</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label fw-semibold small" id="rb-ups-label-kelompok">Kelompok / Ekstrakurikuler</label>
                <select class="form-select form-select-sm" id="rb-ups-kelompok"></select>
              </div>
              <div class="mb-3">
                <label class="form-label fw-semibold small">Periode Laporan</label>
                <select class="form-select form-select-sm" id="rb-ups-periode">
                  <option value="semua">Semua Tanggal</option>
                  <option value="harian">Harian</option>
                  <option value="mingguan">Mingguan</option>
                  <option value="bulanan">Bulanan</option>
                  <option value="semester">Semester</option>
                  <option value="rentang">Rentang Tanggal Manual</option>
                </select>
              </div>
              <div id="rb-ups-periode-extra" class="mb-3"></div>
              <div class="row g-2">
                <div class="col-6">
                  <label class="form-label fw-semibold small">Kota Tanda Tangan</label>
                  <input type="text" class="form-control form-control-sm" id="rb-ups-kota" placeholder="Contoh: Gresik">
                </div>
                <div class="col-6">
                  <label class="form-label fw-semibold small">Tanggal Cetak</label>
                  <input type="date" class="form-control form-control-sm" id="rb-ups-tgl-ttd">
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Batal</button>
              <button type="button" class="btn btn-danger btn-sm fw-semibold" id="rb-ups-btn-pdf"><i class="fas fa-file-pdf me-1"></i>Unduh PDF (F4 Landscape)</button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    ikatEventModals();
    sinkronKelasTemaRombel();
  }

  function sinkronInputNipDariSelect(selectId, nipInputId, fallbackNip) {
    const sel = document.getElementById(selectId);
    const inp = document.getElementById(nipInputId);
    if (!sel || !inp) return;
    const opt = sel.options[sel.selectedIndex];
    const nipAttr = opt ? str(opt.getAttribute('data-nip')) : '';
    const nipResolved = nipAttr || resolveNipGuru(sel.value, fallbackNip);
    inp.value = nipResolved || (sel.value ? '-' : '');
  }

  function isiDropdownGuru(selectId, selectedVal, nipInputId, fallbackNip) {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    const targetLow = low(selectedVal);
    const targetNipClean = str(fallbackNip).replace(/\s+/g, '');

    let html = '<option value="" data-nip="" data-guru-id="">-- Pilih Guru --</option>';
    let matched = false;

    state.guruList.forEach(g => {
      const nama = str(g.nama);
      const nip = str(g.nip || g.NIP || g.nipGuru);
      const isMatch = (targetNipClean && nip && nip.replace(/\s+/g, '') === targetNipClean) ||
        (targetLow && low(nama) === targetLow);
      if (isMatch) matched = true;
      html += `<option value="${escHtml(nama)}" data-nip="${escHtml(nip)}" data-guru-id="${escHtml(g.id)}" ${isMatch ? 'selected' : ''}>${escHtml(nama)}${nip ? ' (NIP: ' + escHtml(nip) + ')' : ''}</option>`;
    });

    if (selectedVal && !matched) {
      const nipExtra = resolveNipGuru(selectedVal, fallbackNip);
      html += `<option value="${escHtml(selectedVal)}" data-nip="${escHtml(nipExtra)}" data-guru-id="" selected>${escHtml(selectedVal)}${nipExtra ? ' (NIP: ' + escHtml(nipExtra) + ')' : ''}</option>`;
    }

    sel.innerHTML = html;

    if (nipInputId) {
      sinkronInputNipDariSelect(selectId, nipInputId, fallbackNip);
      if (!sel.__rbNipBound) {
        sel.__rbNipBound = true;
        sel.addEventListener('change', () => sinkronInputNipDariSelect(selectId, nipInputId, ''));
      }
    }
  }

  // ==========================================================================
  // 6. SUB-MENU 1: DATA KELAS (ADMIN CRUD, GURU READ-ONLY, WARNA & EKSPOR 1 HAL)
  // ==========================================================================
  function renderShellKelas() {
    const page = document.getElementById('page-kelas');
    if (!page) return;
    const admin = isAdmin();
    page.innerHTML = `
      <div class="rb-hero">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div class="d-flex align-items-center gap-3">
            <div class="rb-hero-icon"><i class="fas fa-chalkboard"></i></div>
            <div>
              <h4 class="mb-0 fw-bold">Data Kelas / Rombongan Belajar</h4>
              <div class="rb-hero-sub">${admin ? 'Kelola daftar kelas (terurut VII A – IX Z), wali kelas & NIP otomatis, serta daftar anggota 1 halaman F4' : 'Mode Lihat Saja — Daftar kelas & anggota siswa binaan Anda'}</div>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            ${admin ? `<button type="button" class="btn btn-light btn-sm fw-bold rounded-pill px-3" onclick="rbBukaModalKelas()"><i class="fas fa-plus me-1"></i>Tambah Kelas</button>` : ''}
            <button type="button" class="btn btn-outline-light btn-sm fw-semibold rounded-pill px-3" onclick="loadDataKelas()"><i class="fas fa-sync-alt me-1"></i>Muat Ulang</button>
          </div>
        </div>
      </div>
      ${!admin ? `<div class="rb-banner-readonly"><i class="fas fa-eye me-2"></i>Halaman Data Kelas pada akun Guru ditampilkan dalam <strong>mode hanya lihat (Read-Only)</strong>. Anda dapat melihat anggota kelas, memilih warna tampilan, dan mengunduh daftar kelas (Excel/PDF).</div>` : ''}
      <div class="rb-card">
        <div class="rb-card-body">
          <div class="row g-2 mb-3 align-items-center">
            <div class="col-md-4">
              <input type="text" class="form-control form-control-sm" id="rb-kelas-search" placeholder="Cari nama kelas, wali kelas, atau NIP..." oninput="rbRenderTabelKelas()">
            </div>
            <div class="col-md-3">
              <select class="form-select form-select-sm" id="rb-kelas-filter-tingkat" onchange="rbRenderTabelKelas()">
                <option value="">Semua Tingkat</option>
                <option value="7">Tingkat VII (7)</option>
                <option value="8">Tingkat VIII (8)</option>
                <option value="9">Tingkat IX (9)</option>
              </select>
            </div>
            <div class="col-md-5 text-md-end">
              <span class="rb-count-pill" id="rb-kelas-summary"><i class="fas fa-layer-group"></i> 0 Kelas</span>
            </div>
          </div>
          <div class="table-responsive">
            <table class="table table-hover table-bordered rb-table mb-0">
              <thead>
                <tr>
                  <th class="text-center" style="width:52px;">No</th>
                  <th class="text-center" style="width:92px;">Tingkat</th>
                  <th style="width:120px;">Nama Kelas</th>
                  <th>Wali Kelas</th>
                  <th class="text-center" style="width:165px;">NIP Wali</th>
                  <th class="text-center" style="width:130px;">Jumlah Siswa</th>
                  <th class="text-center rb-aksi-cell">Aksi</th>
                </tr>
              </thead>
              <tbody id="rb-kelas-tbody">
                <tr><td colspan="7" class="text-center py-4 text-muted"><i class="fas fa-spinner fa-spin me-2"></i>Memuat data kelas...</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    sinkronKelasTemaRombel();
  }

  async function loadDataKelas() {
    renderShellKelas();
    try {
      await Promise.all([
        loadKelasCache(true),
        loadSiswaCache(true),
        loadGuruCache(false),
        syncStatusColorConfigCloud()
      ]);
      rbRenderTabelKelas();
    } catch (err) {
      const tb = document.getElementById('rb-kelas-tbody');
      if (tb) tb.innerHTML = `<tr><td colspan="7" class="text-center text-danger py-3">Gagal memuat data kelas: ${escHtml(err.message)}</td></tr>`;
    }
  }

  function rbRenderTabelKelas() {
    const tb = document.getElementById('rb-kelas-tbody');
    if (!tb) return;
    const admin = isAdmin();
    const q = low((document.getElementById('rb-kelas-search') || {}).value);
    const ft = str((document.getElementById('rb-kelas-filter-tingkat') || {}).value);

    const countMap = {};
    state.siswaList.forEach(s => {
      const k = str(s.kelas).toUpperCase();
      if (k) countMap[k] = (countMap[k] || 0) + 1;
    });

    let rows = state.kelasList.slice();
    if (!admin && isGuruRole()) {
      const u = getCurrentUser();
      const kelasWali = rows.filter(k => cocokIdentitasGuru(k.wali || k.waliKelas, k.nipWali || k.nipGuru, u));
      if (kelasWali.length > 0) rows = kelasWali;
    }

    rows = rows.filter(k => {
      const nama = str(k.nama || k.namaKelas);
      const wali = str(k.wali || k.waliKelas);
      const nipW = resolveNipGuru(wali, k.nipWali || k.nipGuru || k.nip);
      const tNum = String(parseTingkatNum(k.tingkat || nama));
      if (ft && tNum !== ft) return false;
      if (q && !low(nama).includes(q) && !low(wali).includes(q) && !low(nipW).includes(q)) return false;
      return true;
    });

    const sumEl = document.getElementById('rb-kelas-summary');
    if (sumEl) sumEl.innerHTML = `<i class="fas fa-layer-group"></i> ${rows.length} Kelas`;

    if (!rows.length) {
      tb.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">Belum ada data kelas yang sesuai.</td></tr>`;
      return;
    }

    tb.innerHTML = rows.map((k, i) => {
      const nama = str(k.nama || k.namaKelas);
      const wali = str(k.wali || k.waliKelas) || '-';
      const nipW = resolveNipGuru(wali, k.nipWali || k.nipGuru || k.nip);
      const tingkat = parseTingkatNum(k.tingkat || nama);
      const jml = countMap[nama.toUpperCase()] || 0;
      return `
        <tr>
          <td class="text-center fw-semibold">${i + 1}</td>
          <td class="text-center"><span class="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1">Tingkat ${tingkat}</span></td>
          <td class="fw-bold">${escHtml(nama)}</td>
          <td>${escHtml(wali)}</td>
          <td class="text-center">${nipW ? `<span class="rb-nip-code">${escHtml(nipW)}</span>` : '<span class="text-muted small">-</span>'}</td>
          <td class="text-center"><span class="rb-count-pill"><i class="fas fa-users"></i> ${jml} Siswa</span></td>
          <td class="text-center rb-aksi-cell">
            <div class="rb-aksi-group">
              <button type="button" class="btn btn-info btn-sm text-white fw-semibold" onclick="rbLihatAnggotaKelas('${escJs(k.id)}')" title="${admin ? 'Kelola & Lihat Anggota Kelas' : 'Lihat Anggota Kelas'}">
                <i class="fas fa-users"></i><span>${admin ? 'Anggota' : 'Lihat Anggota'}</span>
              </button>
              ${admin ? `
                <button type="button" class="btn btn-warning btn-sm text-dark" onclick="rbBukaModalKelas('${escJs(k.id)}')" title="Edit Kelas"><i class="fas fa-edit"></i></button>
                <button type="button" class="btn btn-danger btn-sm" onclick="rbHapusKelas('${escJs(k.id)}')" title="Hapus Kelas"><i class="fas fa-trash"></i></button>
              ` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  async function rbBukaModalKelas(id) {
    if (!isAdmin()) return;
    await loadGuruCache(false);
    const item = id ? state.kelasList.find(x => x.id === id) : null;
    document.getElementById('rb-k-id').value = item ? item.id : '';
    document.getElementById('rb-k-tingkat').value = item ? String(parseTingkatNum(item.tingkat || item.nama || item.namaKelas)) : '7';
    document.getElementById('rb-k-nama').value = item ? str(item.nama || item.namaKelas) : '';
    document.getElementById('rbModalKelasTitle').innerHTML = `<i class="fas fa-chalkboard me-2"></i>${item ? 'Edit' : 'Tambah'} Data Kelas`;
    isiDropdownGuru(
      'rb-k-wali',
      item ? str(item.wali || item.waliKelas) : '',
      'rb-k-nip-wali',
      item ? str(item.nipWali || item.nipGuru || item.nip) : ''
    );
    showModal('rbModalKelas');
  }

  async function rbHapusKelas(id) {
    if (!isAdmin()) return;
    const item = state.kelasList.find(x => x.id === id);
    if (!item) return;
    const ok = await konfirmasi('Hapus Kelas?', `Kelas "${str(item.nama || item.namaKelas)}" akan dihapus permanen.`);
    if (!ok) return;
    try {
      await getCol('kelas').doc(id).delete();
      await loadKelasCache(true);
      rbRenderTabelKelas();
      notif('Berhasil', 'Data kelas berhasil dihapus.', 'success');
    } catch (e) {
      notif('Gagal', e.message, 'error');
    }
  }

  function buatOpsiWarnaHtml(selectedKey) {
    return Object.values(COLOR_PALETTE_SISWA).map(c =>
      `<option value="${c.key}" ${c.key === selectedKey ? 'selected' : ''}>${escHtml(c.label)}</option>`
    ).join('');
  }

  async function rbUbahWarnaSiswa(field, val) {
    if (!COLOR_PALETTE_SISWA[val]) return;
    state.statusColorCfg[field] = val;
    await saveStatusColorConfig();
    if (state.anggotaKelasAktifId) {
      rbRenderIsiModalAnggotaKelas(state.anggotaKelasAktifId);
    }
  }

  async function rbResetWarnaSiswaDefault() {
    state.statusColorCfg = Object.assign({}, DEFAULT_STATUS_COLOR_CFG);
    await saveStatusColorConfig();
    if (state.anggotaKelasAktifId) {
      rbRenderIsiModalAnggotaKelas(state.anggotaKelasAktifId);
    }
  }

  function rbLihatAnggotaKelas(kelasId) {
    loadStatusColorConfigLocal();
    state.anggotaKelasAktifId = kelasId;
    rbRenderIsiModalAnggotaKelas(kelasId);
    showModal('rbModalAnggotaKelas');
  }

  function rbRenderIsiModalAnggotaKelas(kelasId) {
    const kls = state.kelasList.find(x => x.id === kelasId);
    if (!kls) return;
    const namaKelas = str(kls.nama || kls.namaKelas);
    const waliKelas = str(kls.wali || kls.waliKelas) || '-';
    const nipWali = resolveNipGuru(waliKelas, kls.nipWali || kls.nipGuru || kls.nip);
    const anggota = state.siswaList.filter(s => str(s.kelas).toUpperCase() === namaKelas.toUpperCase());
    anggota.sort((a, b) => str(a.nama).localeCompare(str(b.nama), 'id', { sensitivity: 'base' }));

    let jmlL = 0, jmlP = 0, jmlSmp = 0, jmlPondok = 0;
    anggota.forEach(s => {
      const jk = str(s.jk).charAt(0).toUpperCase();
      if (jk === 'L') jmlL++;
      else if (jk === 'P') jmlP++;
      const stMeta = getStatusSiswaMeta(s.status);
      if (stMeta.tipe === 'pondok') jmlPondok++;
      else jmlSmp++;
    });

    const smpMeta = getStatusSiswaMeta('Siswa SMP');
    const pondokMeta = getStatusSiswaMeta('Siswa Pondok');
    const cfg = state.statusColorCfg;

    document.getElementById('rbModalAnggotaKelasTitle').innerHTML = `<i class="fas fa-users me-2"></i>Daftar Anggota Kelas ${escHtml(namaKelas)}`;
    document.getElementById('rbModalAnggotaKelasBody').innerHTML = `
      <div class="rb-meta-grid">
        <div class="rb-meta-row"><span class="rb-meta-label">Nama Kelas</span><span class="rb-meta-sep">:</span><span class="rb-meta-val">${escHtml(namaKelas)}</span></div>
        <div class="rb-meta-row"><span class="rb-meta-label">Wali Kelas</span><span class="rb-meta-sep">:</span><span class="rb-meta-val">${escHtml(waliKelas)}${nipWali ? ` <span class="rb-nip-code ms-1">NIP: ${escHtml(nipWali)}</span>` : ''}</span></div>
        <div class="rb-meta-row"><span class="rb-meta-label">Rekap Gender</span><span class="rb-meta-sep">:</span><span class="rb-meta-val">L: ${jmlL} | P: ${jmlP} | Total: ${anggota.length} Siswa</span></div>
        <div class="rb-meta-row"><span class="rb-meta-label">Rekap Status</span><span class="rb-meta-sep">:</span><span class="rb-meta-val">
          <span class="rb-status-badge me-1" style="${smpMeta.badgeStyle}">SMP: ${jmlSmp}</span>
          <span class="rb-status-badge" style="${pondokMeta.badgeStyle}">Pondok: ${jmlPondok}</span>
        </span></div>
      </div>

      <!-- PENGATURAN PILIHAN BERAGAM WARNA NAMA & STATUS (SINKRON WEB, EXCEL & PDF) -->
      <div class="rb-color-panel">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <div class="small fw-bold text-dark"><i class="fas fa-palette me-1 text-primary"></i>Pengaturan Warna Nama & Status Siswa <span class="text-muted fw-normal">(Otomatis mengikuti pada tampilan tabel, Excel & PDF)</span></div>
          <button type="button" class="btn btn-outline-secondary btn-sm py-0 px-2" style="font-size:0.75rem;" onclick="rbResetWarnaSiswaDefault()">
            <i class="fas fa-undo me-1"></i>Reset Default
          </button>
        </div>
        <div class="row g-2 align-items-end">
          <div class="col-6 col-md-3">
            <label class="form-label mb-1 small fw-semibold d-flex align-items-center gap-1">
              <span class="rb-color-swatch" style="background:${smpMeta.nameColor.hex};"></span>Nama Siswa SMP
            </label>
            <select class="form-select form-select-sm" onchange="rbUbahWarnaSiswa('smpNama', this.value)">
              ${buatOpsiWarnaHtml(cfg.smpNama)}
            </select>
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label mb-1 small fw-semibold d-flex align-items-center gap-1">
              <span class="rb-color-swatch" style="background:${smpMeta.statusColor.hex};"></span>Status Siswa SMP
            </label>
            <select class="form-select form-select-sm" onchange="rbUbahWarnaSiswa('smpStatus', this.value)">
              ${buatOpsiWarnaHtml(cfg.smpStatus)}
            </select>
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label mb-1 small fw-semibold d-flex align-items-center gap-1">
              <span class="rb-color-swatch" style="background:${pondokMeta.nameColor.hex};"></span>Nama Siswa Pondok
            </label>
            <select class="form-select form-select-sm" onchange="rbUbahWarnaSiswa('pondokNama', this.value)">
              ${buatOpsiWarnaHtml(cfg.pondokNama)}
            </select>
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label mb-1 small fw-semibold d-flex align-items-center gap-1">
              <span class="rb-color-swatch" style="background:${pondokMeta.statusColor.hex};"></span>Status Siswa Pondok
            </label>
            <select class="form-select form-select-sm" onchange="rbUbahWarnaSiswa('pondokStatus', this.value)">
              ${buatOpsiWarnaHtml(cfg.pondokStatus)}
            </select>
          </div>
        </div>
      </div>

      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div class="small">
          <span class="me-2">Pratinjau: <strong style="color:${smpMeta.nameColor.hex};">Nama SMP</strong> <span class="rb-status-badge ms-1" style="${smpMeta.badgeStyle}">Siswa SMP</span></span>
          <span><strong style="color:${pondokMeta.nameColor.hex};">Nama Pondok</strong> <span class="rb-status-badge ms-1" style="${pondokMeta.badgeStyle}">Siswa Pondok</span></span>
        </div>
        <div class="d-flex gap-2">
          <button type="button" class="btn btn-success btn-sm fw-semibold" onclick="rbEksporKelas('${escJs(kelasId)}', 'excel')">
            <i class="fas fa-file-excel me-1"></i>Unduh Excel (1 Hal F4)
          </button>
          <button type="button" class="btn btn-danger btn-sm fw-semibold" onclick="rbEksporKelas('${escJs(kelasId)}', 'pdf')">
            <i class="fas fa-file-pdf me-1"></i>Unduh PDF (1 Hal F4)
          </button>
        </div>
      </div>

      <div class="table-responsive">
        <table class="table table-sm table-bordered table-hover rb-table mb-0">
          <thead>
            <tr>
              <th class="text-center" style="width:50px;">No</th>
              <th class="text-center" style="width:170px;">NISN / NIS</th>
              <th>Nama Siswa</th>
              <th class="text-center" style="width:65px;">L/P</th>
              <th class="text-center" style="width:145px;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${anggota.length ? anggota.map((s, idx) => {
              const stMeta = getStatusSiswaMeta(s.status);
              const nisnNis = (s.nisn && s.nis) ? `${s.nisn} / ${s.nis}` : (s.nisn || s.nis || '-');
              const nameWeight = stMeta.nameColor.key === 'hitam' ? 'fw-semibold' : 'fw-bold';
              return `
                <tr>
                  <td class="text-center">${idx + 1}</td>
                  <td class="text-center">${escHtml(nisnNis)}</td>
                  <td class="${nameWeight}" style="color:${stMeta.nameColor.hex};">${escHtml(formatNamaSiswa(s.nama))}</td>
                  <td class="text-center fw-bold">${escHtml(str(s.jk).charAt(0).toUpperCase() || '-')}</td>
                  <td class="text-center"><span class="rb-status-badge" style="${stMeta.badgeStyle}">${escHtml(stMeta.label)}</span></td>
                </tr>
              `;
            }).join('') : `<tr><td colspan="5" class="text-center py-4 text-muted">Belum ada siswa di kelas ini.</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  }

  // Ekspor Daftar Anggota Kelas: 1 Halaman F4 Portrait + Kop & Logo + Warna Dinamis Nama & Status
  async function rbEksporKelas(kelasId, format) {
    loadStatusColorConfigLocal();
    const kls = state.kelasList.find(x => x.id === kelasId);
    if (!kls) return;
    const namaKelas = str(kls.nama || kls.namaKelas);
    const waliKelas = str(kls.wali || kls.waliKelas) || '-';
    const nipWali = resolveNipGuru(waliKelas, kls.nipWali || kls.nipGuru || kls.nip);
    const anggota = state.siswaList
      .filter(s => str(s.kelas).toUpperCase() === namaKelas.toUpperCase())
      .sort((a, b) => str(a.nama).localeCompare(str(b.nama), 'id', { sensitivity: 'base' }));

    if (!anggota.length) {
      notif('Data Kosong', 'Tidak ada siswa di kelas ini untuk diunduh.', 'warning');
      return;
    }

    const { profil, naskah } = await getProfilDanNaskah(false);
    const logos = await siapkanKeduaLogo(naskah);
    const tapel = profil.tahunPelajaran;

    let jmlL = 0, jmlP = 0, jmlSmp = 0, jmlPondok = 0;
    anggota.forEach(s => {
      const jk = str(s.jk).charAt(0).toUpperCase();
      if (jk === 'L') jmlL++;
      else if (jk === 'P') jmlP++;
      if (getStatusSiswaMeta(s.status).tipe === 'pondok') jmlPondok++;
      else jmlSmp++;
    });

    if (format === 'pdf') {
      if (!global.jspdf || !global.jspdf.jsPDF) {
        notif('Library Belum Siap', 'Library jsPDF belum termuat.', 'error');
        return;
      }
      const doc = new global.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: [215, 330] });
      const marginL = 12, marginR = 12, marginT = 12;
      const pageW = 215, pageH = 330, contentW = pageW - marginL - marginR;
      const yAfterKop = gambarKopSuratPdf(doc, naskah, logos, { pageW, marginL, marginR, marginT });

      doc.setFont('times', 'bold');
      doc.setFontSize(11);
      doc.text(`DAFTAR ANGGOTA KELAS ${namaKelas.toUpperCase()}`, pageW / 2, yAfterKop + 5, { align: 'center' });

      const yInfo = yAfterKop + 10.5;
      doc.setFontSize(9.5);
      doc.text(`KELAS : ${namaKelas.toUpperCase()}`, marginL, yInfo);
      doc.text(`TAHUN PELAJARAN : ${tapel.toUpperCase()}`, pageW - marginR, yInfo, { align: 'right' });
      doc.text(`WALI KELAS : ${waliKelas}`, marginL, yInfo + 4.5);

      const startY = yInfo + 7;
      const ruangBawah = 48;
      const availH = pageH - startY - 9 - ruangBawah;
      const rowH = Math.min(7.0, Math.max(4.4, Math.floor((availH / Math.max(anggota.length, 1)) * 100) / 100));
      const padV = rowH >= 6.0 ? 0.9 : Math.max(0.25, rowH * 0.12);
      const fsBody = Math.min(9.2, Math.max(5.8, Math.floor(((rowH - padV * 2) / 0.44) * 10) / 10));

      const bodyRows = anggota.map((s, idx) => {
        const nisnNis = (s.nisn && s.nis) ? `${s.nisn} / ${s.nis}` : (s.nisn || s.nis || '-');
        const stMeta = getStatusSiswaMeta(s.status);
        return [
          idx + 1,
          nisnNis,
          formatNamaSiswa(s.nama),
          str(s.jk).charAt(0).toUpperCase() || '-',
          stMeta.label
        ];
      });

      doc.autoTable({
        startY,
        margin: { left: marginL, right: marginR, top: marginT, bottom: 8 },
        tableWidth: contentW,
        theme: 'grid',
        pageBreak: 'avoid',
        head: [['No.', 'NISN / NIS', 'NAMA SISWA', 'L/P', 'STATUS']],
        body: bodyRows,
        styles: {
          font: 'times',
          fontSize: fsBody,
          textColor: [0, 0, 0],
          lineColor: [0, 0, 0],
          lineWidth: 0.12,
          cellPadding: { top: padV, right: 2, bottom: padV, left: 2 },
          valign: 'middle',
          minCellHeight: rowH
        },
        headStyles: {
          fillColor: [238, 242, 247],
          textColor: [0, 0, 0],
          fontStyle: 'bold',
          fontSize: 9,
          halign: 'center',
          minCellHeight: 7
        },
        columnStyles: {
          0: { cellWidth: 11, halign: 'center' },
          1: { cellWidth: 38, halign: 'center' },
          2: { cellWidth: 96, halign: 'left' },
          3: { cellWidth: 14, halign: 'center' },
          4: { cellWidth: 32, halign: 'center' }
        },
        didParseCell: function (data) {
          if (data.section === 'body') {
            const s = anggota[data.row.index];
            const stMeta = getStatusSiswaMeta(s && s.status);
            if (data.column.index === 2) {
              // Warna Nama Siswa (Default SMP = Hitam, Pondok = Hijau, atau warna pilihan user)
              data.cell.styles.textColor = stMeta.nameColor.rgbPdf;
              data.cell.styles.fontStyle = stMeta.nameColor.key === 'hitam' ? 'normal' : 'bold';
            } else if (data.column.index === 4) {
              // Warna Status Siswa (Default SMP = Biru, Pondok = Hijau, atau warna pilihan user)
              data.cell.styles.textColor = stMeta.statusColor.rgbPdf;
              data.cell.styles.fontStyle = 'bold';
            }
          }
        }
      });

      const yEnd = doc.lastAutoTable.finalY + 5;
      doc.setFont('times', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(0, 0, 0);
      doc.text(`Rekapitulasi :  L = ${jmlL}   |   P = ${jmlP}   |   Total = ${anggota.length}   |   Siswa SMP = ${jmlSmp}   |   Siswa Pondok = ${jmlPondok}`, marginL, yEnd);

      const yTtd = Math.min(pageH - 36, yEnd + 7);
      const kota = profil.kota || '................';
      const tglStr = formatTanggalIndo(new Date());
      doc.setFont('times', 'normal');
      doc.setFontSize(9.5);
      doc.text('Mengetahui,', marginL + 8, yTtd);
      doc.text(profil.labelKepalaSekolah, marginL + 8, yTtd + 4.5);
      doc.text(`${kota}, ${tglStr}`, pageW - marginR - 62, yTtd);
      doc.text('Wali Kelas', pageW - marginR - 62, yTtd + 4.5);

      doc.setFont('times', 'bold');
      doc.text(profil.namaKepalaSekolah || '________________________', marginL + 8, yTtd + 22);
      doc.text(waliKelas || '________________________', pageW - marginR - 62, yTtd + 22);
      doc.setFont('times', 'normal');
      doc.text(profil.nipKepalaSekolah ? `NIP. ${profil.nipKepalaSekolah}` : 'NIP. -', marginL + 8, yTtd + 26.5);
      doc.text(nipWali ? `NIP. ${nipWali}` : 'NIP. -', pageW - marginR - 62, yTtd + 26.5);

      doc.save(`Daftar_Kelas_${namaKelas.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`);
      return;
    }

    // EXCELJS 1 HALAMAN F4 PORTRAIT
    if (typeof global.ExcelJS === 'undefined') {
      notif('Library Belum Siap', 'Library ExcelJS belum dimuat.', 'error');
      return;
    }
    const wb = new global.ExcelJS.Workbook();
    const ws = wb.addWorksheet(namaKelas.replace(/[\\/?*[\]:]/g, '').slice(0, 30) || 'Kelas', {
      views: [{ showGridLines: true }],
      pageSetup: {
        paperSize: 14, // F4
        orientation: 'portrait',
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 1,
        horizontalCentered: true,
        margins: { left: 0.4, right: 0.4, top: 0.45, bottom: 0.35, header: 0.2, footer: 0.2 }
      }
    });

    ws.columns = [
      { width: 6 },
      { width: 22 },
      { width: 38 },
      { width: 7 },
      { width: 18 }
    ];

    isiKopSuratExcelJS(wb, ws, naskah, logos, 5);

    ws.getRow(8).height = 6;
    ws.mergeCells('A9:E9');
    ws.getCell('A9').value = `DAFTAR ANGGOTA KELAS ${namaKelas.toUpperCase()}`;
    ws.getCell('A9').font = { name: 'Times New Roman', size: 12, bold: true };
    ws.getCell('A9').alignment = { horizontal: 'center', vertical: 'middle' };
    ws.getRow(9).height = 18;

    ws.mergeCells('A10:C10');
    ws.getCell('A10').value = `WALI KELAS : ${waliKelas}`;
    ws.getCell('A10').font = { name: 'Times New Roman', size: 10, bold: true };
    ws.mergeCells('D10:E10');
    ws.getCell('D10').value = `TAHUN PELAJARAN : ${tapel}`;
    ws.getCell('D10').font = { name: 'Times New Roman', size: 10, bold: true };
    ws.getCell('D10').alignment = { horizontal: 'right', vertical: 'middle' };
    ws.getRow(10).height = 16;

    const borderThin = {
      top: { style: 'thin', color: { argb: 'FF000000' } },
      left: { style: 'thin', color: { argb: 'FF000000' } },
      bottom: { style: 'thin', color: { argb: 'FF000000' } },
      right: { style: 'thin', color: { argb: 'FF000000' } }
    };

    const rHead = ws.getRow(11);
    rHead.values = ['No.', 'NISN / NIS', 'NAMA SISWA', 'L/P', 'STATUS'];
    rHead.height = 20;
    for (let c = 1; c <= 5; c++) {
      const cell = rHead.getCell(c);
      cell.font = { name: 'Times New Roman', size: 10, bold: true };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEF2F7' } };
      cell.border = borderThin;
    }

    const rowHeightExcel = Math.min(19.5, Math.max(14, Math.floor((580 / Math.max(anggota.length, 1)) * 10) / 10));
    anggota.forEach((s, idx) => {
      const r = ws.getRow(12 + idx);
      const nisnNis = (s.nisn && s.nis) ? `${s.nisn} / ${s.nis}` : (s.nisn || s.nis || '-');
      const stMeta = getStatusSiswaMeta(s.status);
      r.values = [idx + 1, nisnNis, formatNamaSiswa(s.nama), str(s.jk).charAt(0).toUpperCase() || '-', stMeta.label];
      r.height = rowHeightExcel;
      for (let c = 1; c <= 5; c++) {
        const cell = r.getCell(c);
        cell.border = borderThin;
        let argbColor = 'FF000000';
        let isBold = false;
        if (c === 3) {
          // Warna Nama Siswa mengikuti konfigurasi (Default SMP = Hitam, Pondok = Hijau)
          argbColor = stMeta.nameColor.argbExcel;
          isBold = stMeta.nameColor.key !== 'hitam';
        } else if (c === 5) {
          // Warna Status mengikuti konfigurasi (Default SMP = Biru, Pondok = Hijau)
          argbColor = stMeta.statusColor.argbExcel;
          isBold = true;
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: stMeta.statusColor.argbFill } };
        }
        cell.font = {
          name: 'Times New Roman',
          size: 9.5,
          bold: isBold,
          color: { argb: argbColor }
        };
        cell.alignment = {
          horizontal: c === 3 ? 'left' : 'center',
          vertical: 'middle',
          shrinkToFit: c === 2 || c === 3
        };
      }
    });

    const rRekap = 12 + anggota.length + 1;
    ws.mergeCells(rRekap, 1, rRekap, 5);
    ws.getCell(rRekap, 1).value = `Rekapitulasi :  L = ${jmlL}  |  P = ${jmlP}  |  Total = ${anggota.length}  |  Siswa SMP = ${jmlSmp}  |  Siswa Pondok = ${jmlPondok}`;
    ws.getCell(rRekap, 1).font = { name: 'Times New Roman', size: 9.5, bold: true };

    const rTtd = rRekap + 2;
    const kota = profil.kota || '................';
    ws.mergeCells(rTtd, 1, rTtd, 2);
    ws.getCell(rTtd, 1).value = 'Mengetahui,';
    ws.mergeCells(rTtd + 1, 1, rTtd + 1, 2);
    ws.getCell(rTtd + 1, 1).value = profil.labelKepalaSekolah;
    ws.mergeCells(rTtd + 5, 1, rTtd + 5, 2);
    ws.getCell(rTtd + 5, 1).value = profil.namaKepalaSekolah || '________________________';
    ws.getCell(rTtd + 5, 1).font = { name: 'Times New Roman', size: 10, bold: true };
    ws.mergeCells(rTtd + 6, 1, rTtd + 6, 2);
    ws.getCell(rTtd + 6, 1).value = profil.nipKepalaSekolah ? `NIP. ${profil.nipKepalaSekolah}` : 'NIP. -';

    ws.mergeCells(rTtd, 4, rTtd, 5);
    ws.getCell(rTtd, 4).value = `${kota}, ${formatTanggalIndo(new Date())}`;
    ws.mergeCells(rTtd + 1, 4, rTtd + 1, 5);
    ws.getCell(rTtd + 1, 4).value = 'Wali Kelas';
    ws.mergeCells(rTtd + 5, 4, rTtd + 5, 5);
    ws.getCell(rTtd + 5, 4).value = waliKelas;
    ws.getCell(rTtd + 5, 4).font = { name: 'Times New Roman', size: 10, bold: true };
    ws.mergeCells(rTtd + 6, 4, rTtd + 6, 5);
    ws.getCell(rTtd + 6, 4).value = nipWali ? `NIP. ${nipWali}` : 'NIP. -';

    for (let rr = rTtd; rr <= rTtd + 6; rr++) {
      [1, 4].forEach(cc => {
        const cel = ws.getCell(rr, cc);
        if (!cel.font) cel.font = { name: 'Times New Roman', size: 10 };
        cel.alignment = { horizontal: 'left', vertical: 'middle' };
      });
    }

    const buf = await wb.xlsx.writeBuffer();
    downloadBlob(
      new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
      `Daftar_Kelas_${namaKelas.replace(/[^a-zA-Z0-9_-]/g, '_')}.xlsx`
    );
  }

  // ==========================================================================
  // 7. SUB-MENU 2: DATA MAPEL (+ KOLOM SINGKATAN MAPEL)
  // ==========================================================================
  function renderShellMapel() {
    const page = document.getElementById('page-mapel');
    if (!page) return;
    const admin = isAdmin();
    page.innerHTML = `
      <div class="rb-hero">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div class="d-flex align-items-center gap-3">
            <div class="rb-hero-icon"><i class="fas fa-book"></i></div>
            <div>
              <h4 class="mb-0 fw-bold">Data Mata Pelajaran</h4>
              <div class="rb-hero-sub">Kelola urutan rapor, nama mapel, singkatan resmi, dan kelompok mata pelajaran</div>
            </div>
          </div>
          <div class="d-flex gap-2">
            ${admin ? `<button type="button" class="btn btn-light btn-sm fw-bold rounded-pill px-3" onclick="rbBukaModalMapel()"><i class="fas fa-plus me-1"></i>Tambah Mapel</button>` : ''}
            <button type="button" class="btn btn-outline-light btn-sm fw-semibold rounded-pill px-3" onclick="loadDataMapel()"><i class="fas fa-sync-alt me-1"></i>Muat Ulang</button>
          </div>
        </div>
      </div>
      <div class="rb-card">
        <div class="rb-card-body">
          <div class="row g-2 mb-3 align-items-center">
            <div class="col-md-5">
              <input type="text" class="form-control form-control-sm" id="rb-mapel-search" placeholder="Cari no. urut, nama mapel, singkatan, atau kelompok..." oninput="rbRenderTabelMapel()">
            </div>
            <div class="col-md-7 text-md-end">
              <span class="rb-count-pill" id="rb-mapel-summary"><i class="fas fa-book"></i> 0 Mapel</span>
            </div>
          </div>
          <div class="table-responsive">
            <table class="table table-hover table-bordered rb-table mb-0">
              <thead>
                <tr>
                  <th class="text-center" style="width:55px;">No</th>
                  <th class="text-center" style="width:125px;">No. Urut Rapor</th>
                  <th>Nama Mata Pelajaran</th>
                  <th class="text-center" style="width:150px;">Singkatan Mapel</th>
                  <th style="width:185px;">Kelompok</th>
                  ${admin ? `<th class="text-center rb-aksi-cell">Aksi</th>` : ''}
                </tr>
              </thead>
              <tbody id="rb-mapel-tbody">
                <tr><td colspan="${admin ? 6 : 5}" class="text-center py-4 text-muted"><i class="fas fa-spinner fa-spin me-2"></i>Memuat mata pelajaran...</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    sinkronKelasTemaRombel();
  }

  async function loadDataMapel() {
    renderShellMapel();
    try {
      await loadMapelCache(true);
      rbRenderTabelMapel();
    } catch (e) {
      const tb = document.getElementById('rb-mapel-tbody');
      if (tb) tb.innerHTML = `<tr><td colspan="6" class="text-center text-danger py-3">${escHtml(e.message)}</td></tr>`;
    }
  }

  function rbRenderTabelMapel() {
    const tb = document.getElementById('rb-mapel-tbody');
    if (!tb) return;
    const admin = isAdmin();
    const q = low((document.getElementById('rb-mapel-search') || {}).value);
    const list = state.mapelList.filter(m => {
      const urut = parseNoUrutMapel(m);
      const urutStr = urut !== null ? String(urut) : '';
      const nama = str(m.nama || m.namaMapel);
      const singk = str(m.singkatan || m.kodeMapel || m.kode);
      const kel = str(m.kelompok);
      return !q || urutStr.includes(q) || low(nama).includes(q) || low(singk).includes(q) || low(kel).includes(q);
    });

    const sum = document.getElementById('rb-mapel-summary');
    if (sum) sum.innerHTML = `<i class="fas fa-book"></i> ${list.length} Mapel`;

    if (!list.length) {
      tb.innerHTML = `<tr><td colspan="${admin ? 6 : 5}" class="text-center py-4 text-muted">Belum ada data mata pelajaran.</td></tr>`;
      return;
    }

    tb.innerHTML = list.map((m, idx) => {
      const urut = parseNoUrutMapel(m);
      const nama = str(m.nama || m.namaMapel);
      const singk = str(m.singkatan || m.kodeMapel || m.kode) || '-';
      const kel = str(m.kelompok) || '-';
      return `
        <tr>
          <td class="text-center fw-semibold">${idx + 1}</td>
          <td class="text-center">
            ${urut !== null
              ? `<span class="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1 fw-bold">${urut}</span>`
              : '<span class="text-muted small">-</span>'}
          </td>
          <td class="fw-bold">${escHtml(nama)}</td>
          <td class="text-center"><span class="rb-singkatan-badge">${escHtml(singk)}</span></td>
          <td>${escHtml(kel)}</td>
          ${admin ? `
            <td class="text-center rb-aksi-cell">
              <div class="rb-aksi-group">
                <button type="button" class="btn btn-warning btn-sm text-dark" onclick="rbBukaModalMapel('${escJs(m.id)}')" title="Edit"><i class="fas fa-edit"></i></button>
                <button type="button" class="btn btn-danger btn-sm" onclick="rbHapusMapel('${escJs(m.id)}')" title="Hapus"><i class="fas fa-trash"></i></button>
              </div>
            </td>
          ` : ''}
        </tr>
      `;
    }).join('');
  }

  function rbToggleKelompokMapelCustom() {
    const sel = document.getElementById('rb-m-kelompok');
    const wrap = document.getElementById('rb-m-kelompok-custom-wrap');
    const inp = document.getElementById('rb-m-kelompok-custom');
    if (!sel || !wrap || !inp) return;
    const isCustom = sel.value === '__CUSTOM__';
    wrap.classList.toggle('d-none', !isCustom);
    inp.required = isCustom;
    if (!isCustom) inp.value = '';
  }

  function rbBukaModalMapel(id) {
    if (!isAdmin()) return;
    const m = id ? state.mapelList.find(x => x.id === id) : null;

    // Saat tambah baru, sarankan otomatis nomor urut berikutnya
    let nextUrut = 1;
    state.mapelList.forEach(item => {
      const u = parseNoUrutMapel(item);
      if (u !== null && u >= nextUrut) nextUrut = u + 1;
    });

    const urutVal = m ? parseNoUrutMapel(m) : nextUrut;
    document.getElementById('rb-m-id').value = m ? m.id : '';
    document.getElementById('rb-m-urut').value = urutVal !== null ? urutVal : '';
    document.getElementById('rb-m-nama').value = m ? str(m.nama || m.namaMapel) : '';
    document.getElementById('rb-m-singkatan').value = m ? str(m.singkatan || m.kodeMapel || m.kode) : '';

    const kelSaved = m ? str(m.kelompok) : '';
    const selKel = document.getElementById('rb-m-kelompok');
    const inpCustom = document.getElementById('rb-m-kelompok-custom');
    const presetMatch = MAPEL_KELOMPOK_PRESET.find(p => low(p) === low(kelSaved));

    if (!kelSaved) {
      selKel.value = '';
      inpCustom.value = '';
    } else if (presetMatch) {
      selKel.value = presetMatch;
      inpCustom.value = '';
    } else {
      // Nilai lama di luar daftar preset otomatis masuk ke mode "Isi Sendiri"
      selKel.value = '__CUSTOM__';
      inpCustom.value = kelSaved;
    }
    rbToggleKelompokMapelCustom();

    document.getElementById('rbModalMapelTitle').innerHTML = `<i class="fas fa-book me-2"></i>${m ? 'Edit' : 'Tambah'} Mata Pelajaran`;
    showModal('rbModalMapel');
  }

  async function rbHapusMapel(id) {
    if (!isAdmin()) return;
    const m = state.mapelList.find(x => x.id === id);
    if (!m) return;
    if (!(await konfirmasi('Hapus Mapel?', `Mata pelajaran "${str(m.nama || m.namaMapel)}" akan dihapus.`))) return;
    try {
      await getCol('mapel').doc(id).delete();
      await loadMapelCache(true);
      rbRenderTabelMapel();
      notif('Berhasil', 'Mata pelajaran dihapus.', 'success');
    } catch (e) {
      notif('Gagal', e.message, 'error');
    }
  }

  // ==========================================================================
  // 8. SUB-MENU 3: DATA PEMBELAJARAN (+ TOMBOL PLOTTING + NIP GURU OTOMATIS)
  // ==========================================================================
  function renderShellPembelajaran() {
    const page = document.getElementById('page-pembelajaran');
    if (!page) return;
    const admin = isAdmin();
    page.innerHTML = `
      <div class="rb-hero">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div class="d-flex align-items-center gap-3">
            <div class="rb-hero-icon"><i class="fas fa-book-open"></i></div>
            <div>
              <h4 class="mb-0 fw-bold">Data Pembelajaran (Plotting Guru Mapel)</h4>
              <div class="rb-hero-sub">Atur guru pengampu mata pelajaran beserta NIP otomatis untuk setiap kelas</div>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            ${admin ? `<button type="button" class="btn btn-light btn-sm fw-bold rounded-pill px-3" onclick="rbBukaModalPlotting()"><i class="fas fa-plus me-1"></i>Tambah Plotting</button>` : ''}
            <button type="button" class="btn btn-outline-light btn-sm fw-semibold rounded-pill px-3" onclick="loadDataPembelajaran()"><i class="fas fa-sync-alt me-1"></i>Muat Ulang</button>
          </div>
        </div>
      </div>
      <div class="rb-card">
        <div class="rb-card-body">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <div class="d-flex flex-wrap rb-tabs-wrap w-100" id="rb-pemb-tabs"></div>
          </div>
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <span class="rb-count-pill" id="rb-pemb-summary"><i class="fas fa-chalkboard-teacher"></i> 0 Plotting</span>
            ${admin ? `<button type="button" class="btn btn-primary btn-sm fw-semibold" onclick="rbBukaModalPlotting()"><i class="fas fa-plus-circle me-1"></i>Tambah Plotting untuk Kelas Ini</button>` : ''}
          </div>
          <div class="table-responsive">
            <table class="table table-hover table-bordered rb-table mb-0">
              <thead>
                <tr>
                  <th class="text-center" style="width:52px;">No</th>
                  <th style="width:95px;" class="text-center">Kelas</th>
                  <th>Mata Pelajaran</th>
                  <th style="width:110px;" class="text-center">Singkatan</th>
                  <th>Guru Pengampu</th>
                  <th style="width:160px;" class="text-center">NIP Guru</th>
                  <th style="width:72px;" class="text-center">JP</th>
                  ${admin ? `<th class="text-center rb-aksi-cell">Aksi</th>` : ''}
                </tr>
              </thead>
              <tbody id="rb-pemb-tbody">
                <tr><td colspan="${admin ? 8 : 7}" class="text-center py-4 text-muted"><i class="fas fa-spinner fa-spin me-2"></i>Memuat data pembelajaran...</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    sinkronKelasTemaRombel();
  }

  async function loadDataPembelajaran() {
    renderShellPembelajaran();
    try {
      const [,, , docs] = await Promise.all([
        loadKelasCache(false),
        loadMapelCache(false),
        loadGuruCache(false),
        getAllDocs('pembelajaran')
      ]);
      state.pembelajaranList = docs;
      rbRenderPembelajaranTabs();
      rbRenderPembelajaranTabel();
    } catch (e) {
      const tb = document.getElementById('rb-pemb-tbody');
      if (tb) tb.innerHTML = `<tr><td colspan="8" class="text-center text-danger py-3">${escHtml(e.message)}</td></tr>`;
    }
  }

  function rbRenderPembelajaranTabs() {
    const wrap = document.getElementById('rb-pemb-tabs');
    if (!wrap) return;
    const kelasSet = new Set(state.kelasList.map(k => str(k.nama || k.namaKelas)).filter(Boolean));
    state.pembelajaranList.forEach(p => {
      const nk = str(p.kelas || p.namaKelas);
      if (nk) kelasSet.add(nk);
    });
    const sortedKelas = Array.from(kelasSet).sort(bandingKelas);
    if (!state.pembelajaranTabAktif || (state.pembelajaranTabAktif !== 'SEMUA' && !sortedKelas.includes(state.pembelajaranTabAktif))) {
      state.pembelajaranTabAktif = sortedKelas[0] || 'SEMUA';
    }

    let html = `<button type="button" class="rb-tab-btn ${state.pembelajaranTabAktif === 'SEMUA' ? 'active' : ''}" onclick="rbPilihTabPembelajaran('SEMUA')">Semua Kelas</button>`;
    sortedKelas.forEach(k => {
      html += `<button type="button" class="rb-tab-btn ${state.pembelajaranTabAktif === k ? 'active' : ''}" onclick="rbPilihTabPembelajaran('${escJs(k)}')">${escHtml(k)}</button>`;
    });
    wrap.innerHTML = html;
  }

  function rbPilihTabPembelajaran(kelasName) {
    state.pembelajaranTabAktif = kelasName;
    rbRenderPembelajaranTabs();
    rbRenderPembelajaranTabel();
  }

 function rbRenderPembelajaranTabel() {
    const tb = document.getElementById('rb-pemb-tbody');
    if (!tb) return;
    const admin = isAdmin();
    const tab = state.pembelajaranTabAktif;

    const singkMap = {};
    const urutMap = {};
    state.mapelList.forEach(m => {
      const key = low(m.nama || m.namaMapel);
      singkMap[key] = str(m.singkatan || m.kodeMapel || m.kode);
      const u = parseNoUrutMapel(m);
      if (u !== null) urutMap[key] = u;
    });

    const rows = state.pembelajaranList
      .filter(p => tab === 'SEMUA' || str(p.kelas || p.namaKelas) === tab)
      .sort((a, b) => {
        const ck = bandingKelas(a.kelas || a.namaKelas, b.kelas || b.namaKelas);
        if (ck !== 0) return ck;
        const uA = urutMap[low(a.mapel || a.namaMapel)] || 999999;
        const uB = urutMap[low(b.mapel || b.namaMapel)] || 999999;
        if (uA !== uB) return uA - uB;
        return str(a.mapel || a.namaMapel).localeCompare(str(b.mapel || b.namaMapel), 'id');
      });

    const sum = document.getElementById('rb-pemb-summary');
    if (sum) sum.innerHTML = `<i class="fas fa-chalkboard-teacher"></i> ${rows.length} Plotting (${escHtml(tab)})`;

    if (!rows.length) {
      tb.innerHTML = `<tr><td colspan="${admin ? 8 : 7}" class="text-center py-4 text-muted">Belum ada plotting pembelajaran pada tab ini. Klik <strong>Tambah Plotting</strong> untuk menambahkan.</td></tr>`;
      return;
    }
    
    tb.innerHTML = rows.map((p, idx) => {
      const kls = str(p.kelas || p.namaKelas);
      const mpl = str(p.mapel || p.namaMapel);
      const singk = str(p.singkatanMapel) || singkMap[low(mpl)] || '-';
      const guru = str(p.guru || p.namaGuru || p.pengampu) || '-';
      const nipG = resolveNipGuru(guru, p.nipGuru || p.nip);
      const jp = str(p.jp) || '-';
      return `
        <tr>
          <td class="text-center fw-semibold">${idx + 1}</td>
          <td class="text-center fw-bold">${escHtml(kls)}</td>
          <td class="fw-semibold">${escHtml(mpl)}</td>
          <td class="text-center"><span class="rb-singkatan-badge">${escHtml(singk)}</span></td>
          <td>${escHtml(guru)}</td>
          <td class="text-center">${nipG ? `<span class="rb-nip-code">${escHtml(nipG)}</span>` : '<span class="text-muted small">-</span>'}</td>
          <td class="text-center">${escHtml(jp)}</td>
          ${admin ? `
            <td class="text-center rb-aksi-cell">
              <div class="rb-aksi-group">
                <button type="button" class="btn btn-warning btn-sm text-dark" onclick="rbBukaModalPlotting('${escJs(p.id)}')" title="Edit"><i class="fas fa-edit"></i></button>
                <button type="button" class="btn btn-danger btn-sm" onclick="rbHapusPlotting('${escJs(p.id)}')" title="Hapus"><i class="fas fa-trash"></i></button>
              </div>
            </td>
          ` : ''}
        </tr>
      `;
    }).join('');
  }

  async function rbBukaModalPlotting(id) {
    if (!isAdmin()) return;
    await Promise.all([loadKelasCache(false), loadMapelCache(false), loadGuruCache(false)]);
    const item = id ? state.pembelajaranList.find(x => x.id === id) : null;

    document.getElementById('rb-p-id').value = item ? item.id : '';
    document.getElementById('rbModalPlottingTitle').innerHTML = `<i class="fas fa-book-open me-2"></i>${item ? 'Edit' : 'Tambah'} Plotting Pembelajaran`;

    const selK = document.getElementById('rb-p-kelas');
    const defK = item ? str(item.kelas || item.namaKelas) : (state.pembelajaranTabAktif !== 'SEMUA' ? state.pembelajaranTabAktif : '');
    selK.innerHTML = '<option value="">-- Pilih Kelas --</option>' +
      state.kelasList.map(k => {
        const nk = str(k.nama || k.namaKelas);
        return `<option value="${escHtml(nk)}" ${nk === defK ? 'selected' : ''}>${escHtml(nk)}</option>`;
      }).join('');

    const selM = document.getElementById('rb-p-mapel');
    const defM = item ? str(item.mapel || item.namaMapel) : '';
    selM.innerHTML = '<option value="">-- Pilih Mata Pelajaran --</option>' +
      state.mapelList.map(m => {
        const nm = str(m.nama || m.namaMapel);
        const sg = str(m.singkatan || m.kodeMapel || m.kode);
        return `<option value="${escHtml(nm)}" data-singkatan="${escHtml(sg)}" ${low(nm) === low(defM) ? 'selected' : ''}>${escHtml(nm)}${sg ? ' (' + escHtml(sg) + ')' : ''}</option>`;
      }).join('');

    isiDropdownGuru(
      'rb-p-guru',
      item ? str(item.guru || item.namaGuru || item.pengampu) : '',
      'rb-p-nip-guru',
      item ? str(item.nipGuru || item.nip) : ''
    );
    document.getElementById('rb-p-jp').value = item ? str(item.jp) : '';
    showModal('rbModalPlotting');
  }

  async function rbHapusPlotting(id) {
    if (!isAdmin()) return;
    if (!(await konfirmasi('Hapus Plotting?', 'Data plotting pembelajaran ini akan dihapus.'))) return;
    try {
      await getCol('pembelajaran').doc(id).delete();
      state.pembelajaranList = state.pembelajaranList.filter(x => x.id !== id);
      rbRenderPembelajaranTabel();
      notif('Berhasil', 'Plotting pembelajaran dihapus.', 'success');
    } catch (e) {
      notif('Gagal', e.message, 'error');
    }
  }

  // ==========================================================================
  // 9. SUB-MENU 4 & 5: ENGINE TERPADU DATA EKSKUL & DATA GURU WALI
  //    (MENU AKSI 1 BARIS RAPI + KOLOM NIP + KELOLA ANGGOTA UNTUK PEMBINA EKSKUL)
  // ==========================================================================
  function getPembinaanMeta(jenis) {
    if (jenis === 'ekskul') {
      return {
        jenis: 'ekskul',
        pageId: 'page-ekskul',
        colParent: 'ekskul',
        colAnggota: 'anggota_ekskul',
        colCatatan: 'catatan_ekskul',
        judulHalaman: 'Data Ekstrakurikuler',
        subHalaman: 'Kelola ekstrakurikuler, pembina, anggota, dan jurnal catatan perkembangan siswa',
        icon: 'fas fa-running',
        labelNama: 'Nama Ekstrakurikuler',
        labelGuru: 'Pembina Ekstrakurikuler',
        labelTtdGuru: 'Pembina Ekstrakurikuler',
        judulJurnal: 'JURNAL CATATAN EKSTRAKURIKULER',
        fieldNamaParent: 'nama',
        fieldAnggotaLink: 'namaEkskul'
      };
    }
    return {
      jenis: 'wali',
      pageId: 'page-guru-wali',
      colParent: 'guru_wali',
      colAnggota: 'anggota_guru_wali',
      colCatatan: 'catatan_guru_wali',
      judulHalaman: 'Data Guru Wali',
      subHalaman: 'Kelola kelompok bimbingan Guru Wali, anggota binaan, dan jurnal catatan pembinaan',
      icon: 'fas fa-user-tie',
      labelNama: 'Nama Kelompok / Kelas Wali',
      labelGuru: 'Guru Wali',
      labelTtdGuru: 'Guru Wali',
      judulJurnal: 'JURNAL CATATAN GURU WALI',
      fieldNamaParent: 'kelas',
      fieldAnggotaLink: 'namaKelas'
    };
  }

  function getParentName(jenis, item) {
    if (!item) return '';
    return jenis === 'ekskul'
      ? str(item.nama || item.namaEkskul)
      : str(item.kelas || item.namaKelas || item.nama);
  }

  function getParentGuru(item) {
    return str(item && (item.guru || item.namaGuru || item.pembina || item.wali));
  }

  function getParentNip(item) {
    const guru = getParentGuru(item);
    return resolveNipGuru(guru, item && (item.nipGuru || item.nipPembina || item.nipWali || item.nip));
  }

  // Izin Kelola Anggota: Admin (semua) + Guru Pembina Ekskul (untuk ekskul yang diampunya)
  function canKelolaAnggotaPembinaan(jenis, item) {
    if (isAdmin()) return true;
    if (jenis === 'ekskul' && isGuruRole() && item) {
      return cocokIdentitasGuru(getParentGuru(item), getParentNip(item), getCurrentUser());
    }
    return false;
  }

  function renderShellPembinaan(jenis) {
    const meta = getPembinaanMeta(jenis);
    const page = document.getElementById(meta.pageId);
    if (!page) return;
    const admin = isAdmin();

    page.innerHTML = `
      <div class="rb-hero">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div class="d-flex align-items-center gap-3">
            <div class="rb-hero-icon"><i class="${meta.icon}"></i></div>
            <div>
              <h4 class="mb-0 fw-bold">${meta.judulHalaman}</h4>
              <div class="rb-hero-sub">${meta.subHalaman}</div>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            ${admin ? `<button type="button" class="btn btn-light btn-sm fw-bold rounded-pill px-3" onclick="rbBukaModalPembinaan('${jenis}')"><i class="fas fa-plus me-1"></i>Tambah ${jenis === 'ekskul' ? 'Ekskul' : 'Guru Wali'}</button>` : ''}
            <button type="button" class="btn btn-outline-light btn-sm fw-semibold rounded-pill px-3" onclick="rbMuatDataPembinaan('${jenis}')"><i class="fas fa-sync-alt me-1"></i>Muat Ulang</button>
          </div>
        </div>
      </div>
      <div class="rb-card">
        <div class="rb-card-body">
          <div class="row g-2 mb-3 align-items-center">
            <div class="col-md-5">
              <input type="text" class="form-control form-control-sm" id="rb-pb-search-${jenis}" placeholder="Cari nama, guru, atau NIP..." oninput="rbRenderTabelPembinaan('${jenis}')">
            </div>
            <div class="col-md-7 text-md-end">
              <span class="rb-count-pill" id="rb-pb-sum-${jenis}"><i class="${meta.icon}"></i> 0 Data</span>
            </div>
          </div>
          <div class="table-responsive">
            <table class="table table-hover table-bordered rb-table mb-0">
              <thead>
                <tr>
                  <th class="text-center" style="width:50px;">No</th>
                  <th>${meta.labelNama}</th>
                  <th>${meta.labelGuru}</th>
                  <th class="text-center" style="width:165px;">NIP</th>
                  <th class="text-center" style="width:130px;">Jumlah Anggota</th>
                  <th class="text-center rb-aksi-cell">Aksi</th>
                </tr>
              </thead>
              <tbody id="rb-pb-tbody-${jenis}">
                <tr><td colspan="6" class="text-center py-4 text-muted"><i class="fas fa-spinner fa-spin me-2"></i>Memuat data...</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    sinkronKelasTemaRombel();
  }

  async function rbMuatDataPembinaan(jenis) {
    renderShellPembinaan(jenis);
    const meta = getPembinaanMeta(jenis);
    try {
      const [parents, anggota] = await Promise.all([
        getAllDocs(meta.colParent),
        getAllDocs(meta.colAnggota),
        loadGuruCache(false),
        loadSiswaCache(false),
        loadKelasCache(false),
        syncStatusColorConfigCloud()
      ]);
      parents.sort((a, b) => getParentName(jenis, a).localeCompare(getParentName(jenis, b), 'id', { numeric: true }));
      if (jenis === 'ekskul') {
        state.ekskulList = parents;
        state.anggotaEkskulList = anggota;
      } else {
        state.guruWaliList = parents;
        state.anggotaGuruWaliList = anggota;
      }
      rbRenderTabelPembinaan(jenis);
    } catch (e) {
      const tb = document.getElementById(`rb-pb-tbody-${jenis}`);
      if (tb) tb.innerHTML = `<tr><td colspan="6" class="text-center text-danger py-3">${escHtml(e.message)}</td></tr>`;
    }
  }

  function rbRenderTabelPembinaan(jenis) {
    const meta = getPembinaanMeta(jenis);
    const tb = document.getElementById(`rb-pb-tbody-${jenis}`);
    if (!tb) return;

    const admin = isAdmin();
    const u = getCurrentUser();
    const q = low((document.getElementById(`rb-pb-search-${jenis}`) || {}).value);
    const allParents = jenis === 'ekskul' ? state.ekskulList : state.guruWaliList;
    const allAnggota = jenis === 'ekskul' ? state.anggotaEkskulList : state.anggotaGuruWaliList;

    let list = allParents.filter(item => {
      if (!admin && isGuruRole()) {
        if (!cocokIdentitasGuru(getParentGuru(item), getParentNip(item), u)) return false;
      }
      const nm = getParentName(jenis, item);
      const gr = getParentGuru(item);
      const nip = getParentNip(item);
      if (q && !low(nm).includes(q) && !low(gr).includes(q) && !low(nip).includes(q)) return false;
      return true;
    });

    const sum = document.getElementById(`rb-pb-sum-${jenis}`);
    if (sum) sum.innerHTML = `<i class="${meta.icon}"></i> ${list.length} Data`;

    if (!list.length) {
      tb.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">${!admin ? `Anda tidak terdaftar sebagai ${meta.labelGuru}.` : 'Belum ada data.'}</td></tr>`;
      return;
    }

    tb.innerHTML = list.map((item, idx) => {
      const nama = getParentName(jenis, item);
      const guru = getParentGuru(item) || '-';
      const nip = getParentNip(item);
      const jml = allAnggota.filter(a => {
        const linkVal = jenis === 'ekskul' ? str(a.namaEkskul || a.ekskul) : str(a.namaKelas || a.kelasWali || a.kelas);
        return (a.parentId && a.parentId === item.id) || (linkVal && low(linkVal) === low(nama));
      }).length;
      const bolehKelolaAnggota = canKelolaAnggotaPembinaan(jenis, item);

      return `
        <tr>
          <td class="text-center fw-semibold">${idx + 1}</td>
          <td class="fw-bold">${escHtml(nama)}</td>
          <td>${escHtml(guru)}</td>
          <td class="text-center">${nip ? `<span class="rb-nip-code">${escHtml(nip)}</span>` : '<span class="text-muted small">-</span>'}</td>
          <td class="text-center">
            <span class="rb-count-pill"><i class="fas fa-users"></i> ${jml} Siswa</span>
          </td>
          <td class="text-center rb-aksi-cell">
            <div class="rb-aksi-group">
              <button type="button" class="btn btn-info btn-sm text-white fw-semibold" onclick="rbLihatPembinaan('${jenis}', '${escJs(item.id)}')" title="Lihat Anggota & Catatan">
                <i class="fas fa-clipboard-list"></i><span>Anggota & Catatan</span>
              </button>
              ${bolehKelolaAnggota ? `
                <button type="button" class="btn btn-success btn-sm fw-semibold" onclick="rbBukaKelolaAnggota('${jenis}', '${escJs(item.id)}')" title="Kelola Anggota">
                  <i class="fas fa-user-plus"></i>${!admin ? '<span>Kelola Anggota</span>' : ''}
                </button>
              ` : ''}
              ${admin ? `
                <button type="button" class="btn btn-warning btn-sm text-dark" onclick="rbBukaModalPembinaan('${jenis}', '${escJs(item.id)}')" title="Edit"><i class="fas fa-edit"></i></button>
                <button type="button" class="btn btn-danger btn-sm" onclick="rbHapusPembinaan('${jenis}', '${escJs(item.id)}')" title="Hapus"><i class="fas fa-trash"></i></button>
              ` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  async function rbBukaModalPembinaan(jenis, id) {
    if (!isAdmin()) return;
    await loadGuruCache(false);
    const meta = getPembinaanMeta(jenis);
    const list = jenis === 'ekskul' ? state.ekskulList : state.guruWaliList;
    const item = id ? list.find(x => x.id === id) : null;

    document.getElementById('rb-pb-jenis').value = jenis;
    document.getElementById('rb-pb-id').value = item ? item.id : '';
    document.getElementById('rb-pb-label-nama').innerText = meta.labelNama;
    document.getElementById('rb-pb-label-guru').innerText = meta.labelGuru;
    document.getElementById('rb-pb-label-nip').innerHTML = `NIP ${escHtml(meta.labelGuru)} <span class="badge bg-secondary-subtle text-dark ms-1">Terisi Otomatis</span>`;
    document.getElementById('rb-pb-nama').value = item ? getParentName(jenis, item) : '';
    document.getElementById('rbModalPembinaanTitle').innerHTML = `<i class="${meta.icon} me-2"></i>${item ? 'Edit' : 'Tambah'} ${meta.judulHalaman}`;
    isiDropdownGuru(
      'rb-pb-guru',
      item ? getParentGuru(item) : '',
      'rb-pb-nip-guru',
      item ? getParentNip(item) : ''
    );
    showModal('rbModalPembinaan');
  }

  async function rbHapusPembinaan(jenis, id) {
    if (!isAdmin()) return;
    const meta = getPembinaanMeta(jenis);
    const list = jenis === 'ekskul' ? state.ekskulList : state.guruWaliList;
    const item = list.find(x => x.id === id);
    if (!item) return;
    if (!(await konfirmasi('Hapus Data?', `"${getParentName(jenis, item)}" akan dihapus.`))) return;
    try {
      await getCol(meta.colParent).doc(id).delete();
      await rbMuatDataPembinaan(jenis);
      notif('Berhasil', 'Data berhasil dihapus.', 'success');
    } catch (e) {
      notif('Gagal', e.message, 'error');
    }
  }

  // Kelola Anggota Ekskul / Guru Wali (Admin + Pembina Ekskul)
  async function rbBukaKelolaAnggota(jenis, parentId) {
    const parents = jenis === 'ekskul' ? state.ekskulList : state.guruWaliList;
    const parent = parents.find(x => x.id === parentId);
    if (!parent) return;
    if (!canKelolaAnggotaPembinaan(jenis, parent)) {
      notif('Akses Dibatasi', 'Anda tidak memiliki izin mengelola anggota pada kelompok ini.', 'warning');
      return;
    }

    await Promise.all([loadSiswaCache(false), loadKelasCache(false), syncStatusColorConfigCloud()]);
    const allAnggota = jenis === 'ekskul' ? state.anggotaEkskulList : state.anggotaGuruWaliList;

    const namaParent = getParentName(jenis, parent);
    const existing = allAnggota.filter(a => {
      const lv = jenis === 'ekskul' ? str(a.namaEkskul || a.ekskul) : str(a.namaKelas || a.kelasWali || a.kelas);
      return (a.parentId && a.parentId === parentId) || (lv && low(lv) === low(namaParent));
    });

    const selectedKeys = new Set();
    existing.forEach(a => {
      if (str(a.nisn)) selectedKeys.add('nisn:' + str(a.nisn));
      if (str(a.nama || a.namaSiswa)) selectedKeys.add('nama:' + low(a.nama || a.namaSiswa));
    });

    state.kelolaAnggotaCtx = { jenis, parent, namaParent, existing, selectedSet: new Set() };
    state.siswaList.forEach(s => {
      if ((str(s.nisn) && selectedKeys.has('nisn:' + str(s.nisn))) || selectedKeys.has('nama:' + low(s.nama))) {
        state.kelolaAnggotaCtx.selectedSet.add(s.id);
      }
    });

    document.getElementById('rbModalKelolaAnggotaTitle').innerHTML = `<i class="fas fa-user-plus me-2"></i>Kelola Anggota: ${escHtml(namaParent)}`;
    const selK = document.getElementById('rb-ka-filter-kelas');
    selK.innerHTML = '<option value="">Semua Kelas (VII A – IX Z)</option>' +
      state.kelasList.map(k => `<option value="${escHtml(str(k.nama || k.namaKelas))}">${escHtml(str(k.nama || k.namaKelas))}</option>`).join('');
    document.getElementById('rb-ka-cari').value = '';
    const chkAll = document.getElementById('rb-ka-check-all');
    if (chkAll) chkAll.checked = false;

    rbRenderTabelKelolaAnggota();
    showModal('rbModalKelolaAnggota');
  }

  function rbRenderTabelKelolaAnggota() {
    const ctx = state.kelolaAnggotaCtx;
    if (!ctx) return;
    const fk = str((document.getElementById('rb-ka-filter-kelas') || {}).value);
    const q = low((document.getElementById('rb-ka-cari') || {}).value);

    const list = state.siswaList.filter(s => {
      if (fk && str(s.kelas).toUpperCase() !== fk.toUpperCase()) return false;
      if (q && !low(s.nama).includes(q) && !low(s.nisn).includes(q)) return false;
      return true;
    });

    const tb = document.getElementById('rb-ka-tbody');
    tb.innerHTML = list.map(s => {
      const checked = ctx.selectedSet.has(s.id) ? 'checked' : '';
      const stMeta = getStatusSiswaMeta(s.status);
      const nameWeight = stMeta.nameColor.key === 'hitam' ? 'fw-semibold' : 'fw-bold';
      return `
        <tr>
          <td class="text-center"><input type="checkbox" class="rb-ka-chk" data-id="${escHtml(s.id)}" ${checked}></td>
          <td class="fw-semibold">${escHtml(str(s.kelas))}</td>
          <td class="${nameWeight}" style="color:${stMeta.nameColor.hex};">${escHtml(formatNamaSiswa(s.nama))}</td>
          <td>${escHtml(str(s.nisn || s.nis || '-'))}</td>
          <td class="text-center">${escHtml(str(s.jk).charAt(0).toUpperCase() || '-')}</td>
          <td class="text-center"><span class="rb-status-badge" style="${stMeta.badgeStyle}">${escHtml(stMeta.label)}</span></td>
        </tr>
      `;
    }).join('') || `<tr><td colspan="6" class="text-center py-3 text-muted">Tidak ada siswa yang sesuai filter.</td></tr>`;

    tb.querySelectorAll('.rb-ka-chk').forEach(chk => {
      chk.addEventListener('change', function () {
        const sid = this.getAttribute('data-id');
        if (this.checked) ctx.selectedSet.add(sid);
        else ctx.selectedSet.delete(sid);
        rbUpdateCounterKelola();
      });
    });
    rbUpdateCounterKelola();
  }

  function rbUpdateCounterKelola() {
    const ctx = state.kelolaAnggotaCtx;
    const el = document.getElementById('rb-ka-counter');
    if (ctx && el) el.innerHTML = `<i class="fas fa-users"></i> ${ctx.selectedSet.size} dipilih`;
  }

  async function rbSimpanKelolaAnggota() {
    const ctx = state.kelolaAnggotaCtx;
    if (!ctx) return;
    if (!canKelolaAnggotaPembinaan(ctx.jenis, ctx.parent)) return;

    const meta = getPembinaanMeta(ctx.jenis);
    const col = getCol(meta.colAnggota);
    const btn = document.getElementById('rb-ka-btn-simpan');
    if (btn) btn.disabled = true;
    try {
      const ops = [];
      ctx.existing.forEach(oldDoc => {
        ops.push({ type: 'delete', ref: col.doc(oldDoc.id) });
      });
      const guruNama = getParentGuru(ctx.parent);
      const nipGuru = getParentNip(ctx.parent);
      const guruId = resolveGuruId(guruNama, nipGuru);

      state.siswaList.forEach(s => {
        if (!ctx.selectedSet.has(s.id)) return;
        const payload = {
          parentId: ctx.parent.id,
          siswaId: s.id,
          nisn: str(s.nisn),
          nis: str(s.nis),
          nama: str(s.nama),
          kelas: str(s.kelas),
          jk: str(s.jk),
          status: str(s.status),
          guru: guruNama,
          nipGuru,
          nip: nipGuru,
          guruId
        };
        if (ctx.jenis === 'ekskul') payload.namaEkskul = ctx.namaParent;
        else payload.namaKelas = ctx.namaParent;
        ops.push({ type: 'set', ref: col.doc(makeId('ang')), data: payload });
      });
      await commitOpsInChunks(ops);
      hideModal('rbModalKelolaAnggota');
      await rbMuatDataPembinaan(ctx.jenis);

      // Segarkan modal lihat pembinaan jika sedang terbuka untuk parent yang sama
      if (state.lihatPembinaanCtx && state.lihatPembinaanCtx.parent && state.lihatPembinaanCtx.parent.id === ctx.parent.id) {
        const modalEl = document.getElementById('rbModalLihatPembinaan');
        if (modalEl && modalEl.classList.contains('show')) {
          rbLihatPembinaan(ctx.jenis, ctx.parent.id);
        }
      }
      notif('Berhasil', `Anggota "${ctx.namaParent}" berhasil diperbarui.`, 'success');
    } catch (e) {
      notif('Gagal', e.message, 'error');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  // Lihat Anggota & Jurnal Catatan Ekskul / Guru Wali
  async function rbLihatPembinaan(jenis, parentId) {
    loadStatusColorConfigLocal();
    const meta = getPembinaanMeta(jenis);
    const parents = jenis === 'ekskul' ? state.ekskulList : state.guruWaliList;
    const allAnggota = jenis === 'ekskul' ? state.anggotaEkskulList : state.anggotaGuruWaliList;
    const parent = parents.find(x => x.id === parentId);
    if (!parent) return;

    const namaParent = getParentName(jenis, parent);
    const guru = getParentGuru(parent) || '-';
    const nipGuru = getParentNip(parent);

    const anggota = urutkanSiswaByKelasNama(allAnggota.filter(a => {
      const lv = jenis === 'ekskul' ? str(a.namaEkskul || a.ekskul) : str(a.namaKelas || a.kelasWali || a.kelas);
      return (a.parentId && a.parentId === parentId) || (lv && low(lv) === low(namaParent));
    }));

    document.getElementById('rbModalLihatPembinaanTitle').innerHTML = `<i class="${meta.icon} me-2"></i>${escHtml(namaParent)}`;
    document.getElementById('rbModalLihatPembinaanBody').innerHTML = `<div class="text-center py-4"><i class="fas fa-spinner fa-spin me-2"></i>Memuat catatan siswa...</div>`;
    showModal('rbModalLihatPembinaan');

    let catatanAll = [];
    try {
      const docs = await getAllDocs(meta.colCatatan);
      catatanAll = docs.filter(c => {
        const pn = jenis === 'ekskul' ? str(c.namaEkskul || c.namaKelompok) : str(c.namaKelas || c.namaKelompok);
        return (c.parentId && c.parentId === parentId) || (pn && low(pn) === low(namaParent));
      });
    } catch (_) {}

    state.lihatPembinaanCtx = { jenis, meta, parent, namaParent, guru, nipGuru, anggota, catatanAll };
    rbRenderBodyLihatPembinaan();
  }

  function rbRenderBodyLihatPembinaan() {
    const ctx = state.lihatPembinaanCtx;
    if (!ctx) return;
    const { jenis, meta, parent, namaParent, guru, nipGuru, anggota, catatanAll } = ctx;
    const bolehKelolaAnggota = canKelolaAnggotaPembinaan(jenis, parent);

    const hitungCat = (s) => catatanAll.filter(c => cocokIdentitasSiswa(c, s)).length;

    document.getElementById('rbModalLihatPembinaanBody').innerHTML = `
      <div class="rb-meta-grid">
        <div class="rb-meta-row">
          <span class="rb-meta-label">${escHtml(meta.labelNama)}</span>
          <span class="rb-meta-sep">:</span>
          <span class="rb-meta-val">${escHtml(namaParent)}</span>
        </div>
        <div class="rb-meta-row">
          <span class="rb-meta-label">${escHtml(meta.labelGuru)}</span>
          <span class="rb-meta-sep">:</span>
          <span class="rb-meta-val">${escHtml(guru)}${nipGuru ? ` <span class="rb-nip-code ms-1">NIP: ${escHtml(nipGuru)}</span>` : ''}</span>
        </div>
        <div class="rb-meta-row">
          <span class="rb-meta-label">Jumlah Anggota</span>
          <span class="rb-meta-sep">:</span>
          <span class="rb-meta-val"><span class="rb-count-pill"><i class="fas fa-users"></i> ${anggota.length} Siswa</span></span>
        </div>
        <div class="rb-meta-row">
          <span class="rb-meta-label">Total Catatan</span>
          <span class="rb-meta-sep">:</span>
          <span class="rb-meta-val"><span class="rb-count-pill"><i class="fas fa-sticky-note"></i> ${catatanAll.length} Catatan</span></span>
        </div>
      </div>

      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div class="small text-muted">Klik <strong>Catatan</strong> pada siswa untuk menambah/melihat catatan multi-kategori.</div>
        <div class="d-flex flex-wrap gap-2">
          ${bolehKelolaAnggota ? `
            <button type="button" class="btn btn-success btn-sm fw-semibold" onclick="rbBukaKelolaAnggota('${jenis}', '${escJs(parent.id)}')">
              <i class="fas fa-user-plus me-1"></i>Kelola Anggota
            </button>
          ` : ''}
          <button type="button" class="btn btn-primary btn-sm fw-semibold" onclick="rbBukaModalUnduhJurnal('ALL')">
            <i class="fas fa-download me-1"></i>Unduh Jurnal Catatan (Excel / PDF Landscape)
          </button>
        </div>
      </div>

      <div class="table-responsive">
        <table class="table table-sm table-bordered table-hover rb-table mb-0">
          <thead>
            <tr>
              <th class="text-center" style="width:50px;">No</th>
              <th class="text-center" style="width:95px;">Kelas</th>
              <th>Nama Siswa</th>
              <th class="text-center" style="width:130px;">NISN</th>
              <th class="text-center" style="width:130px;">Status</th>
              <th class="text-center" style="width:120px;">Catatan</th>
              <th class="text-center rb-aksi-cell">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${anggota.length ? anggota.map((s, idx) => {
              const stMeta = getStatusSiswaMeta(s.status);
              const nameWeight = stMeta.nameColor.key === 'hitam' ? 'fw-semibold' : 'fw-bold';
              const jmlCat = hitungCat(s);
              return `
                <tr>
                  <td class="text-center">${idx + 1}</td>
                  <td class="text-center fw-bold">${escHtml(str(s.kelas || '-'))}</td>
                  <td class="${nameWeight}" style="color:${stMeta.nameColor.hex};">${escHtml(formatNamaSiswa(s.nama))}</td>
                  <td class="text-center">${escHtml(str(s.nisn || s.nis || '-'))}</td>
                  <td class="text-center"><span class="rb-status-badge" style="${stMeta.badgeStyle}">${escHtml(stMeta.label)}</span></td>
                  <td class="text-center"><span class="rb-count-pill">${jmlCat} Catatan</span></td>
                  <td class="text-center rb-aksi-cell">
                    <div class="rb-aksi-group">
                      <button type="button" class="btn btn-primary btn-sm fw-semibold" onclick="rbBukaModalCatatanSiswa(${idx})">
                        <i class="fas fa-edit"></i><span>Catatan</span>
                      </button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('') : `<tr><td colspan="7" class="text-center py-4 text-muted">Belum ada anggota terdaftar.</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  }

  // ==========================================================================
  // 10. MODAL CATATAN SISWA (MULTI-KATEGORI, CUSTOM, CRUD)
  // ==========================================================================
  async function rbBukaModalCatatanSiswa(idxAnggota) {
    const ctx = state.lihatPembinaanCtx;
    if (!ctx || !ctx.anggota[idxAnggota]) return;
    await loadKategoriStore(false);
    const siswa = ctx.anggota[idxAnggota];
    const katKey = ctx.jenis === 'ekskul' ? 'ekskul' : 'wali';

    state.catatanModalCtx = {
      siswa,
      idxAnggota,
      katKey,
      selectedKategori: new Set()
    };

    document.getElementById('rbModalCatatanTitle').innerHTML = `<i class="fas fa-clipboard-list me-2"></i>Catatan ${ctx.jenis === 'ekskul' ? 'Ekstrakurikuler' : 'Guru Wali'} — ${escHtml(formatNamaSiswa(siswa.nama))}`;
    document.getElementById('rb-cat-info-siswa').innerHTML = `
      <div class="rb-meta-row"><span class="rb-meta-label">Nama Siswa</span><span class="rb-meta-sep">:</span><span class="rb-meta-val">${escHtml(formatNamaSiswa(siswa.nama))}</span></div>
      <div class="rb-meta-row"><span class="rb-meta-label">Kelas / NISN</span><span class="rb-meta-sep">:</span><span class="rb-meta-val">${escHtml(str(siswa.kelas || '-'))} / ${escHtml(str(siswa.nisn || siswa.nis || '-'))}</span></div>
      <div class="rb-meta-row"><span class="rb-meta-label">${escHtml(ctx.meta.labelNama)}</span><span class="rb-meta-sep">:</span><span class="rb-meta-val">${escHtml(ctx.namaParent)}</span></div>
      <div class="rb-meta-row"><span class="rb-meta-label">${escHtml(ctx.meta.labelGuru)}</span><span class="rb-meta-sep">:</span><span class="rb-meta-val">${escHtml(ctx.guru)}${ctx.nipGuru ? ` <span class="rb-nip-code ms-1">NIP: ${escHtml(ctx.nipGuru)}</span>` : ''}</span></div>
    `;

    rbResetFormCatatan();
    rbRenderKategoriChips();
    rbRenderRiwayatCatatanSiswa();
    showModal('rbModalCatatanSiswa');
  }

  function rbResetFormCatatan() {
    document.getElementById('rb-cat-edit-id').value = '';
    document.getElementById('rb-cat-tanggal').value = getTodayISO();
    document.getElementById('rb-cat-isi').value = '';
    document.getElementById('rb-cat-tindak').value = '';
    document.getElementById('rb-cat-btn-batal-edit').classList.add('d-none');
    document.getElementById('rb-cat-btn-submit').innerHTML = '<i class="fas fa-save me-1"></i>Simpan Catatan';
    if (state.catatanModalCtx) state.catatanModalCtx.selectedKategori.clear();
    rbRenderKategoriChips();
  }

  function rbRenderKategoriChips() {
    const cctx = state.catatanModalCtx;
    const wrap = document.getElementById('rb-cat-chips');
    if (!cctx || !wrap) return;
    const daftar = state.kategoriStore[cctx.katKey] || [];
    wrap.innerHTML = daftar.map(k => {
      const sel = cctx.selectedKategori.has(k) ? 'selected' : '';
      return `<span class="rb-kat-chip ${sel}" onclick="rbToggleKategoriChip('${escJs(k)}')"><i class="fas ${sel ? 'fa-check-circle' : 'fa-tag'}"></i>${escHtml(k)}</span>`;
    }).join('');
  }

  function rbToggleKategoriChip(kat) {
    const cctx = state.catatanModalCtx;
    if (!cctx) return;
    if (cctx.selectedKategori.has(kat)) cctx.selectedKategori.delete(kat);
    else cctx.selectedKategori.add(kat);
    rbRenderKategoriChips();
  }

  function rbRenderRiwayatCatatanSiswa() {
    const ctx = state.lihatPembinaanCtx;
    const cctx = state.catatanModalCtx;
    const wrap = document.getElementById('rb-cat-riwayat-list');
    if (!ctx || !cctx || !wrap) return;

    const list = ctx.catatanAll
      .filter(c => cocokIdentitasSiswa(c, cctx.siswa))
      .sort((a, b) => str(b.tanggal).localeCompare(str(a.tanggal)));

    if (!list.length) {
      wrap.innerHTML = `<div class="text-center text-muted py-4 border rounded-3">Belum ada catatan untuk siswa ini.</div>`;
      return;
    }

    wrap.innerHTML = list.map(c => {
      const kats = parseKategoriList(c);
      return `
        <div class="rb-note-card">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <div>
              <span class="fw-bold text-primary small"><i class="fas fa-calendar-day me-1"></i>${escHtml(formatTanggalIndo(c.tanggal))}</span>
              <div class="mt-1">${kats.map(k => `<span class="rb-kat-badge">${escHtml(k)}</span>`).join('')}</div>
            </div>
            <div class="btn-group btn-group-sm">
              <button type="button" class="btn btn-outline-warning" onclick="rbEditCatatan('${escJs(c.id)}')" title="Edit"><i class="fas fa-edit"></i></button>
              <button type="button" class="btn btn-outline-danger" onclick="rbHapusCatatan('${escJs(c.id)}')" title="Hapus"><i class="fas fa-trash"></i></button>
            </div>
          </div>
          <div class="small mb-1" style="white-space:pre-line;">${escHtml(str(c.catatan || c.isi))}</div>
          ${str(c.tindakLanjut) ? `<div class="small text-muted mt-1"><strong>Tindak Lanjut:</strong> ${escHtml(str(c.tindakLanjut))}</div>` : ''}
        </div>
      `;
    }).join('');
  }

  function rbEditCatatan(id) {
    const ctx = state.lihatPembinaanCtx;
    const cctx = state.catatanModalCtx;
    if (!ctx || !cctx) return;
    const c = ctx.catatanAll.find(x => x.id === id);
    if (!c) return;
    document.getElementById('rb-cat-edit-id').value = c.id;
    document.getElementById('rb-cat-tanggal').value = str(c.tanggal).slice(0, 10) || getTodayISO();
    document.getElementById('rb-cat-isi').value = str(c.catatan || c.isi);
    document.getElementById('rb-cat-tindak').value = str(c.tindakLanjut);
    cctx.selectedKategori = new Set(parseKategoriList(c));
    cctx.selectedKategori.forEach(k => {
      if (!state.kategoriStore[cctx.katKey].includes(k)) state.kategoriStore[cctx.katKey].push(k);
    });
    rbRenderKategoriChips();
    document.getElementById('rb-cat-btn-batal-edit').classList.remove('d-none');
    document.getElementById('rb-cat-btn-submit').innerHTML = '<i class="fas fa-save me-1"></i>Perbarui Catatan';
  }

  async function rbHapusCatatan(id) {
    const ctx = state.lihatPembinaanCtx;
    if (!ctx) return;
    if (!(await konfirmasi('Hapus Catatan?', 'Catatan ini akan dihapus permanen.'))) return;
    try {
      await getCol(ctx.meta.colCatatan).doc(id).delete();
      ctx.catatanAll = ctx.catatanAll.filter(x => x.id !== id);
      rbRenderRiwayatCatatanSiswa();
      rbRenderBodyLihatPembinaan();
    } catch (e) {
      notif('Gagal', e.message, 'error');
    }
  }

  // ==========================================================================
  // 11. HELPER FILTER PERIODE & EKSPOR JURNAL CATATAN (LANDSCAPE F4)
  // ==========================================================================
  function renderExtraPeriodeTo(mode, boxId, prefix) {
    const box = document.getElementById(boxId);
    if (!box) return;
    const today = getTodayISO();
    const yr = new Date().getFullYear();
    const mo = new Date().getMonth() + 1;

    if (mode === 'harian' || mode === 'mingguan') {
      box.innerHTML = `
        <label class="form-label fw-semibold small">${mode === 'harian' ? 'Pilih Tanggal' : 'Pilih Salah Satu Tanggal pada Minggu Tersebut'}</label>
        <input type="date" class="form-control form-control-sm" id="${prefix}-tgl1" value="${today}">
      `;
    } else if (mode === 'bulanan') {
      box.innerHTML = `
        <div class="row g-2">
          <div class="col-7">
            <label class="form-label fw-semibold small">Bulan</label>
            <select class="form-select form-select-sm" id="${prefix}-bulan">
              ${BULAN_INDO.map((b, i) => `<option value="${i + 1}" ${i + 1 === mo ? 'selected' : ''}>${b}</option>`).join('')}
            </select>
          </div>
          <div class="col-5">
            <label class="form-label fw-semibold small">Tahun</label>
            <input type="number" class="form-control form-control-sm" id="${prefix}-tahun" value="${yr}">
          </div>
        </div>
      `;
    } else if (mode === 'semester') {
      box.innerHTML = `
        <div class="row g-2">
          <div class="col-7">
            <label class="form-label fw-semibold small">Semester</label>
            <select class="form-select form-select-sm" id="${prefix}-smt">
              <option value="ganjil" ${mo >= 7 ? 'selected' : ''}>Ganjil (Juli – Desember)</option>
              <option value="genap" ${mo < 7 ? 'selected' : ''}>Genap (Januari – Juni)</option>
            </select>
          </div>
          <div class="col-5">
            <label class="form-label fw-semibold small">Tahun</label>
            <input type="number" class="form-control form-control-sm" id="${prefix}-tahun" value="${yr}">
          </div>
        </div>
      `;
    } else if (mode === 'rentang') {
      box.innerHTML = `
        <div class="row g-2">
          <div class="col-6">
            <label class="form-label fw-semibold small">Dari Tanggal</label>
            <input type="date" class="form-control form-control-sm" id="${prefix}-tgl1" value="${today}">
          </div>
          <div class="col-6">
            <label class="form-label fw-semibold small">Sampai Tanggal</label>
            <input type="date" class="form-control form-control-sm" id="${prefix}-tgl2" value="${today}">
          </div>
        </div>
      `;
    } else {
      box.innerHTML = '';
    }
  }

  function ambilFilterPeriodeFrom(selectId, prefix) {
    const mode = (document.getElementById(selectId) || {}).value || 'semua';
    if (mode === 'semua') return { start: null, end: null, label: 'Semua Periode' };
    if (mode === 'harian') {
      const t = (document.getElementById(`${prefix}-tgl1`) || {}).value || getTodayISO();
      return { start: t, end: t, label: `Harian (${formatTanggalIndo(t)})` };
    }
    if (mode === 'mingguan') {
      const t = (document.getElementById(`${prefix}-tgl1`) || {}).value || getTodayISO();
      const d = new Date(t + 'T00:00:00');
      const day = d.getDay() || 7;
      const mon = new Date(d); mon.setDate(d.getDate() - (day - 1));
      const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
      const iso = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
      return { start: iso(mon), end: iso(sun), label: `Mingguan (${formatTanggalIndo(mon)} s.d. ${formatTanggalIndo(sun)})` };
    }
    if (mode === 'bulanan') {
      const b = parseInt((document.getElementById(`${prefix}-bulan`) || {}).value, 10) || 1;
      const y = parseInt((document.getElementById(`${prefix}-tahun`) || {}).value, 10) || new Date().getFullYear();
      const last = new Date(y, b, 0).getDate();
      return {
        start: `${y}-${String(b).padStart(2, '0')}-01`,
        end: `${y}-${String(b).padStart(2, '0')}-${String(last).padStart(2, '0')}`,
        label: `Bulan ${BULAN_INDO[b - 1]} ${y}`
      };
    }
    if (mode === 'semester') {
      const smt = (document.getElementById(`${prefix}-smt`) || {}).value || 'ganjil';
      const y = parseInt((document.getElementById(`${prefix}-tahun`) || {}).value, 10) || new Date().getFullYear();
      if (smt === 'ganjil') return { start: `${y}-07-01`, end: `${y}-12-31`, label: `Semester Ganjil ${y}` };
      return { start: `${y}-01-01`, end: `${y}-06-30`, label: `Semester Genap ${y}` };
    }
    const t1 = (document.getElementById(`${prefix}-tgl1`) || {}).value || getTodayISO();
    const t2 = (document.getElementById(`${prefix}-tgl2`) || {}).value || t1;
    const s = t1 <= t2 ? t1 : t2;
    const e = t1 <= t2 ? t2 : t1;
    return { start: s, end: e, label: `${formatTanggalIndo(s)} s.d. ${formatTanggalIndo(e)}` };
  }

  async function rbBukaModalUnduhJurnal(targetSiswaNisnOrAll) {
    const ctx = state.lihatPembinaanCtx;
    if (!ctx) return;
    const { profil } = await getProfilDanNaskah(false);

    document.getElementById('rbModalUnduhJurnalTitle').innerHTML =
      `<i class="fas fa-download me-2"></i>Unduh ${escHtml(ctx.meta.judulJurnal)} (Landscape F4)`;

    const selCak = document.getElementById('rb-uj-cakupan');
    selCak.innerHTML = `<option value="ALL">Semua Siswa (${ctx.anggota.length} siswa)</option>` +
      ctx.anggota.map((s, i) => `<option value="${i}" ${targetSiswaNisnOrAll === String(i) ? 'selected' : ''}>${escHtml(formatNamaSiswa(s.nama))} (${escHtml(str(s.kelas))})</option>`).join('');

    document.getElementById('rb-uj-periode').value = 'semua';
    renderExtraPeriodeTo('semua', 'rb-uj-periode-extra', 'rb-uj');
    document.getElementById('rb-uj-kota').value = profil.kota || '';
    document.getElementById('rb-uj-tgl-ttd').value = getTodayISO();
    showModal('rbModalUnduhJurnal');
  }

  async function prosesEksporJurnal(format, forcedIdxSiswa) {
    const ctx = state.lihatPembinaanCtx;
    if (!ctx) return;

    const { profil, naskah } = await getProfilDanNaskah(false);
    const logos = await siapkanKeduaLogo(naskah);

    let siswaTarget = null;
    let periode = { start: null, end: null, label: 'Semua Periode' };
    let kotaTtd = profil.kota || '................';
    let tglTtd = getTodayISO();

    if (forcedIdxSiswa !== undefined && forcedIdxSiswa !== null) {
      siswaTarget = ctx.anggota[forcedIdxSiswa] || null;
    } else {
      const cak = (document.getElementById('rb-uj-cakupan') || {}).value || 'ALL';
      if (cak !== 'ALL') siswaTarget = ctx.anggota[parseInt(cak, 10)] || null;
      periode = ambilFilterPeriodeFrom('rb-uj-periode', 'rb-uj');
      kotaTtd = str((document.getElementById('rb-uj-kota') || {}).value) || kotaTtd;
      tglTtd = str((document.getElementById('rb-uj-tgl-ttd') || {}).value) || tglTtd;
    }

    let rows = ctx.catatanAll.slice();
    if (siswaTarget) rows = rows.filter(c => cocokIdentitasSiswa(c, siswaTarget));
    if (periode.start && periode.end) {
      rows = rows.filter(c => {
        const t = str(c.tanggal).slice(0, 10);
        return t >= periode.start && t <= periode.end;
      });
    }
    rows.sort((a, b) => str(a.tanggal).localeCompare(str(b.tanggal)));

    if (!rows.length) {
      notif('Catatan Kosong', 'Tidak ada data catatan pada cakupan dan periode yang dipilih.', 'warning');
      return;
    }

    const fileSlug = `${ctx.jenis === 'ekskul' ? 'Jurnal_Ekskul' : 'Jurnal_Guru_Wali'}_${ctx.namaParent}`
      .replace(/[^a-zA-Z0-9_-]/g, '_');

    if (format === 'pdf') {
      eksporJurnalPdfLandscapeF4({ ctx, profil, naskah, logos, rows, periode, siswaTarget, kotaTtd, tglTtd, fileSlug });
    } else {
      await eksporJurnalExcelLandscapeF4({ ctx, profil, naskah, logos, rows, periode, siswaTarget, kotaTtd, tglTtd, fileSlug });
    }
    hideModal('rbModalUnduhJurnal');
  }

  // ==========================================================================
  // 12. GENERATOR KOP SURAT RESMI, PDF LANDSCAPE F4 & EXCELJS LANDSCAPE F4
  // ==========================================================================
  function gambarKopSuratPdf(doc, naskah, logos, opt) {
    const n = naskah || {};
    const pageW = opt.pageW;
    const marginL = opt.marginL;
    const marginR = opt.marginR;
    const yKop = opt.marginT;
    const tengahX = pageW / 2;
    const maxTextW = pageW - marginL - marginR - 54;

    if (logos && logos.pemda) {
      let hP = 20, wP = hP * logos.pemda.ratio;
      if (wP > 22) { wP = 22; hP = wP / logos.pemda.ratio; }
      doc.addImage(logos.pemda.dataUrl, 'PNG', marginL + 2 + (22 - wP) / 2, yKop + (22 - hP) / 2, wP, hP);
    }
    if (logos && logos.sekolah) {
      let hS = 20, wS = hS * logos.sekolah.ratio;
      if (wS > 22) { wS = 22; hS = wS / logos.sekolah.ratio; }
      doc.addImage(logos.sekolah.dataUrl, 'PNG', (pageW - marginR - 24) + (22 - wS) / 2, yKop + (22 - hS) / 2, wS, hS);
    }

    doc.setTextColor(0, 0, 0);
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.text(str(n.baris1), tengahX, yKop + 3.5, { align: 'center', maxWidth: maxTextW });
    doc.text(str(n.baris2), tengahX, yKop + 7.8, { align: 'center', maxWidth: maxTextW });
    doc.setFontSize(14);
    doc.text(str(n.baris3), tengahX, yKop + 13.0, { align: 'center', maxWidth: maxTextW });

    doc.setFont('times', 'normal');
    doc.setFontSize(8.5);
    doc.text(str(n.baris4), tengahX, yKop + 17.0, { align: 'center', maxWidth: maxTextW });
    doc.text(str(n.baris5), tengahX, yKop + 20.2, { align: 'center', maxWidth: maxTextW });
    doc.text(str(n.baris6), tengahX, yKop + 23.4, { align: 'center', maxWidth: maxTextW });

    const yGaris = yKop + 25.5;
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.75);
    doc.line(marginL, yGaris, pageW - marginR, yGaris);
    doc.setLineWidth(0.2);
    doc.line(marginL, yGaris + 1.0, pageW - marginR, yGaris + 1.0);
    return yGaris + 1.5;
  }

  function isiKopSuratExcelJS(wb, ws, naskah, logos, totalCols) {
    const n = naskah || {};
    const kopRows = [
      { text: str(n.baris1), size: 11, bold: true, h: 15 },
      { text: str(n.baris2), size: 11, bold: true, h: 15 },
      { text: str(n.baris3), size: 14, bold: true, h: 19 },
      { text: str(n.baris4), size: 8.5, bold: false, h: 12 },
      { text: str(n.baris5), size: 8.5, bold: false, h: 12 },
      { text: str(n.baris6), size: 8.5, bold: false, h: 13 }
    ];

    kopRows.forEach((k, i) => {
      const r = i + 1;
      ws.mergeCells(r, 1, r, totalCols);
      const cell = ws.getCell(r, 1);
      cell.value = k.text;
      cell.font = { name: 'Times New Roman', size: k.size, bold: k.bold, color: { argb: 'FF000000' } };
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      ws.getRow(r).height = k.h;
    });

    ws.mergeCells(7, 1, 7, totalCols);
    ws.getRow(7).height = 5;
    for (let c = 1; c <= totalCols; c++) {
      ws.getCell(7, c).border = {
        top: { style: 'medium', color: { argb: 'FF000000' } },
        bottom: { style: 'thin', color: { argb: 'FF000000' } }
      };
    }

    try {
      if (logos && logos.pemda && logos.pemda.base64) {
        const imgIdP = wb.addImage({ base64: logos.pemda.base64, extension: 'png' });
        const hPx = 74;
        const wPx = Math.min(78, Math.round(hPx * (logos.pemda.ratio || 1)));
        ws.addImage(imgIdP, {
          tl: { col: 0.15, row: 0.15 },
          ext: { width: wPx, height: hPx }
        });
      }
      if (logos && logos.sekolah && logos.sekolah.base64) {
        const imgIdS = wb.addImage({ base64: logos.sekolah.base64, extension: 'png' });
        const hPx = 74;
        const wPx = Math.min(78, Math.round(hPx * (logos.sekolah.ratio || 1)));
        ws.addImage(imgIdS, {
          tl: { col: Math.max(totalCols - 0.95, 0.5), row: 0.15 },
          ext: { width: wPx, height: hPx }
        });
      }
    } catch (_) {}
  }

  function eksporJurnalPdfLandscapeF4({ ctx, profil, naskah, logos, rows, periode, siswaTarget, kotaTtd, tglTtd, fileSlug }) {
    if (!global.jspdf || !global.jspdf.jsPDF) {
      notif('Library Belum Siap', 'Library jsPDF belum termuat.', 'error');
      return;
    }

    const doc = new global.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: [330, 215] });
    const pageW = 330, pageH = 215;
    const marginL = 12, marginR = 12, marginT = 10, marginB = 12;
    const contentW = pageW - marginL - marginR;

    const yAfterKop = gambarKopSuratPdf(doc, naskah, logos, { pageW, marginL, marginR, marginT });

    doc.setFont('times', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(ctx.meta.judulJurnal, pageW / 2, yAfterKop + 5.5, { align: 'center' });

    const yMeta = yAfterKop + 11;
    const colKiriLabelX = marginL;
    const colKiriSepX = marginL + 48;
    const colKiriValX = marginL + 51;
    const colKananLabelX = pageW / 2 + 10;
    const colKananSepX = colKananLabelX + 36;
    const colKananValX = colKananLabelX + 39;

    doc.setFontSize(9.5);
    const tulisMeta = (lx, sx, vx, y, label, val, maxW) => {
      doc.setFont('times', 'bold');
      doc.text(label, lx, y);
      doc.text(':', sx, y);
      doc.setFont('times', 'normal');
      doc.text(str(val) || '-', vx, y, { maxWidth: maxW || 105 });
    };

    const cakupanText = siswaTarget
      ? `${formatNamaSiswa(siswaTarget.nama)} (${str(siswaTarget.kelas || '-')}${str(siswaTarget.nisn) ? ' • NISN: ' + str(siswaTarget.nisn) : ''})`
      : `Semua Anggota (${(ctx.anggota || []).length} Siswa)`;

    tulisMeta(colKiriLabelX, colKiriSepX, colKiriValX, yMeta, ctx.meta.labelNama, ctx.namaParent, 108);
    tulisMeta(colKiriLabelX, colKiriSepX, colKiriValX, yMeta + 4.8, ctx.meta.labelGuru, ctx.guru, 108);
    tulisMeta(colKiriLabelX, colKiriSepX, colKiriValX, yMeta + 9.6, 'Cakupan Siswa', cakupanText, 108);

    tulisMeta(colKananLabelX, colKananSepX, colKananValX, yMeta, 'Tahun Pelajaran', profil.tahunPelajaran, 100);
    tulisMeta(colKananLabelX, colKananSepX, colKananValX, yMeta + 4.8, 'Periode Laporan', periode.label, 100);
    tulisMeta(colKananLabelX, colKananSepX, colKananValX, yMeta + 9.6, 'Jumlah Catatan', `${rows.length} Catatan`, 100);

    const bodyRows = rows.map((c, idx) => [
      idx + 1,
      formatTanggalIndo(c.tanggal),
      formatNamaSiswa(c.nama || c.namaSiswa || (siswaTarget && siswaTarget.nama) || '-'),
      str(c.kelas || (siswaTarget && siswaTarget.kelas) || '-'),
      parseKategoriList(c).join(', '),
      str(c.catatan || c.isi || '-'),
      str(c.tindakLanjut || '-')
    ]);

    doc.autoTable({
      startY: yMeta + 13.5,
      margin: { left: marginL, right: marginR, top: 14, bottom: marginB },
      tableWidth: contentW,
      theme: 'grid',
      showHead: 'everyPage',
      head: [['No.', 'Tanggal', 'Nama Siswa', 'Kelas', 'Kategori', 'Isi Catatan / Perkembangan', 'Tindak Lanjut']],
      body: bodyRows,
      styles: {
        font: 'times',
        fontSize: 9,
        textColor: [0, 0, 0],
        lineColor: [0, 0, 0],
        lineWidth: 0.15,
        cellPadding: { top: 2, right: 2.2, bottom: 2, left: 2.2 },
        valign: 'top',
        overflow: 'linebreak'
      },
      headStyles: {
        fillColor: [232, 238, 245],
        textColor: [0, 0, 0],
        fontStyle: 'bold',
        fontSize: 9.2,
        halign: 'center',
        valign: 'middle',
        minCellHeight: 8
      },
      columnStyles: {
        0: { cellWidth: 11, halign: 'center' },
        1: { cellWidth: 30, halign: 'center' },
        2: { cellWidth: 48, halign: 'left' },
        3: { cellWidth: 16, halign: 'center' },
        4: { cellWidth: 45, halign: 'left' },
        5: { cellWidth: 94, halign: 'left' },
        6: { cellWidth: 62, halign: 'left' }
      }
    });

    let yTtd = (doc.lastAutoTable ? doc.lastAutoTable.finalY : yMeta + 20) + 10;
    if (yTtd + 36 > pageH - marginB) {
      doc.addPage();
      yTtd = 20;
    }

    const xKiri = marginL + 18;
    const xKanan = pageW - marginR - 86;

    doc.setFont('times', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);

    doc.text('Mengetahui,', xKiri, yTtd);
    doc.text(profil.labelKepalaSekolah, xKiri, yTtd + 5);
    doc.text(`${kotaTtd}, ${formatTanggalIndo(tglTtd)}`, xKanan, yTtd);
    doc.text(ctx.meta.labelTtdGuru, xKanan, yTtd + 5);

    doc.setFont('times', 'bold');
    doc.text(profil.namaKepalaSekolah || '__________________________', xKiri, yTtd + 24);
    doc.text(ctx.guru || '__________________________', xKanan, yTtd + 24);

    doc.setFont('times', 'normal');
    doc.text(profil.nipKepalaSekolah ? `NIP. ${profil.nipKepalaSekolah}` : 'NIP. -', xKiri, yTtd + 29);
    doc.text(ctx.nipGuru ? `NIP. ${ctx.nipGuru}` : 'NIP. -', xKanan, yTtd + 29);

    doc.save(`${fileSlug}.pdf`);
  }

  async function eksporJurnalExcelLandscapeF4({ ctx, profil, naskah, logos, rows, periode, siswaTarget, kotaTtd, tglTtd, fileSlug }) {
    if (typeof global.ExcelJS === 'undefined') {
      notif('Library Belum Siap', 'Library ExcelJS belum dimuat.', 'error');
      return;
    }

    const wb = new global.ExcelJS.Workbook();
    const sheetName = (ctx.namaParent || 'Jurnal').replace(/[\\/?*[\]:]/g, '').slice(0, 30) || 'Jurnal';
    const ws = wb.addWorksheet(sheetName, {
      views: [{ showGridLines: true }],
      pageSetup: {
        paperSize: 14, // F4
        orientation: 'landscape',
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0,
        horizontalCentered: true,
        printTitlesRow: '14:14', // Halaman 2+ HANYA mengulang header tabel
        margins: { left: 0.35, right: 0.35, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 }
      }
    });

    ws.columns = [
      { width: 6 },   // A: No
      { width: 17 },  // B: Tanggal
      { width: 27 },  // C: Nama Siswa
      { width: 10 },  // D: Kelas
      { width: 24 },  // E: Kategori
      { width: 44 },  // F: Isi Catatan
      { width: 30 }   // G: Tindak Lanjut
    ];

    isiKopSuratExcelJS(wb, ws, naskah, logos, 7);

    ws.getRow(8).height = 6;
    ws.mergeCells('A9:G9');
    const cJudul = ws.getCell('A9');
    cJudul.value = ctx.meta.judulJurnal;
    cJudul.font = { name: 'Times New Roman', size: 12, bold: true };
    cJudul.alignment = { horizontal: 'center', vertical: 'middle' };
    ws.getRow(9).height = 20;

    const setMetaRow = (rowNum, leftLabel, leftVal, rightLabel, rightVal) => {
      ws.mergeCells(rowNum, 1, rowNum, 4);
      const cL = ws.getCell(rowNum, 1);
      cL.value = `${leftLabel} : ${str(leftVal) || '-'}`;
      cL.font = { name: 'Times New Roman', size: 10, bold: true };
      cL.alignment = { horizontal: 'left', vertical: 'middle' };

      ws.mergeCells(rowNum, 5, rowNum, 7);
      const cR = ws.getCell(rowNum, 5);
      cR.value = `${rightLabel} : ${str(rightVal) || '-'}`;
      cR.font = { name: 'Times New Roman', size: 10, bold: true };
      cR.alignment = { horizontal: 'right', vertical: 'middle' };
      ws.getRow(rowNum).height = 16;
    };

    const cakupanText = siswaTarget
      ? `${formatNamaSiswa(siswaTarget.nama)} (${str(siswaTarget.kelas || '-')})`
      : `Semua Anggota (${(ctx.anggota || []).length} Siswa)`;

    setMetaRow(10, ctx.meta.labelNama, ctx.namaParent, 'Tahun Pelajaran', profil.tahunPelajaran);
    setMetaRow(11, ctx.meta.labelGuru, ctx.guru, 'Periode Laporan', periode.label);
    setMetaRow(12, 'Cakupan Siswa', cakupanText, 'Total Catatan', `${rows.length} Catatan`);
    ws.getRow(13).height = 6;

    const borderThin = {
      top: { style: 'thin', color: { argb: 'FF000000' } },
      left: { style: 'thin', color: { argb: 'FF000000' } },
      bottom: { style: 'thin', color: { argb: 'FF000000' } },
      right: { style: 'thin', color: { argb: 'FF000000' } }
    };

    const rHead = ws.getRow(14);
    rHead.values = ['No.', 'Tanggal', 'Nama Siswa', 'Kelas', 'Kategori', 'Isi Catatan / Perkembangan', 'Tindak Lanjut'];
    rHead.height = 24;
    for (let c = 1; c <= 7; c++) {
      const cell = rHead.getCell(c);
      cell.font = { name: 'Times New Roman', size: 10, bold: true, color: { argb: 'FF000000' } };
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8EEF5' } };
      cell.border = borderThin;
    }

    rows.forEach((rec, idx) => {
      const rNum = 15 + idx;
      const r = ws.getRow(rNum);
      const katText = parseKategoriList(rec).join(', ');
      const isiText = str(rec.catatan || rec.isi || '-');
      const tindakText = str(rec.tindakLanjut || '-');

      r.values = [
        idx + 1,
        formatTanggalIndo(rec.tanggal),
        formatNamaSiswa(rec.nama || rec.namaSiswa || (siswaTarget && siswaTarget.nama) || '-'),
        str(rec.kelas || (siswaTarget && siswaTarget.kelas) || '-'),
        katText,
        isiText,
        tindakText
      ];

      const maxLines = Math.max(
        1,
        Math.ceil(katText.length / 22),
        Math.ceil(isiText.length / 42),
        Math.ceil(tindakText.length / 28),
        (isiText.match(/\n/g) || []).length + 1
      );
      r.height = Math.max(20, Math.min(130, maxLines * 14.5));

      for (let c = 1; c <= 7; c++) {
        const cell = r.getCell(c);
        cell.font = { name: 'Times New Roman', size: 9.5, color: { argb: 'FF000000' } };
        cell.border = borderThin;
        cell.alignment = {
          horizontal: (c === 1 || c === 2 || c === 4) ? 'center' : 'left',
          vertical: 'top',
          wrapText: true
        };
      }
    });

    const rTtd = 15 + rows.length + 2;
    const setTtd = (rowNum, c1, c2, text, bold) => {
      ws.mergeCells(rowNum, c1, rowNum, c2);
      const cel = ws.getCell(rowNum, c1);
      cel.value = text;
      cel.font = { name: 'Times New Roman', size: 10, bold: !!bold };
      cel.alignment = { horizontal: 'left', vertical: 'middle' };
      ws.getRow(rowNum).height = 16;
    };

    setTtd(rTtd, 1, 3, 'Mengetahui,', false);
    setTtd(rTtd + 1, 1, 3, profil.labelKepalaSekolah, false);
    setTtd(rTtd + 5, 1, 3, profil.namaKepalaSekolah || '__________________________', true);
    setTtd(rTtd + 6, 1, 3, profil.nipKepalaSekolah ? `NIP. ${profil.nipKepalaSekolah}` : 'NIP. -', false);

    setTtd(rTtd, 6, 7, `${kotaTtd}, ${formatTanggalIndo(tglTtd)}`, false);
    setTtd(rTtd + 1, 6, 7, ctx.meta.labelTtdGuru, false);
    setTtd(rTtd + 5, 6, 7, ctx.guru || '__________________________', true);
    setTtd(rTtd + 6, 6, 7, ctx.nipGuru ? `NIP. ${ctx.nipGuru}` : 'NIP. -', false);

    const buf = await wb.xlsx.writeBuffer();
    downloadBlob(
      new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
      `${fileSlug}.xlsx`
    );
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 300);
  }

  // ==========================================================================
  // 13. EVENT HANDLER MODAL & KELOLA KATEGORI CUSTOM
  // ==========================================================================
  function bukaModalKelolaKategori() {
    const cctx = state.catatanModalCtx;
    if (!cctx) return;
    renderIsiKelolaKategori();
    showModal('rbModalKelolaKategori');
  }

  function renderIsiKelolaKategori() {
    const cctx = state.catatanModalCtx;
    const body = document.getElementById('rb-kelola-kat-body');
    if (!cctx || !body) return;
    const daftar = state.kategoriStore[cctx.katKey] || [];

    body.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="small text-muted">Daftar kategori aktif untuk ${cctx.katKey === 'ekskul' ? 'Ekstrakurikuler' : 'Guru Wali'}:</span>
        <button type="button" class="btn btn-outline-secondary btn-sm" onclick="rbResetKategoriDefault()"><i class="fas fa-undo me-1"></i>Reset Default</button>
      </div>
      <div class="list-group">
        ${daftar.map((k, idx) => `
          <div class="list-group-item d-flex justify-content-between align-items-center py-2">
            <span class="fw-semibold small">${escHtml(k)}</span>
            <button type="button" class="btn btn-outline-danger btn-sm" onclick="rbHapusKategoriItem(${idx})" title="Hapus Kategori"><i class="fas fa-trash"></i></button>
          </div>
        `).join('') || '<div class="text-center text-muted py-3">Belum ada kategori.</div>'}
      </div>
    `;
  }

  async function rbHapusKategoriItem(idx) {
    const cctx = state.catatanModalCtx;
    if (!cctx) return;
    const daftar = state.kategoriStore[cctx.katKey] || [];
    const removed = daftar.splice(idx, 1)[0];
    if (removed) cctx.selectedKategori.delete(removed);
    await saveKategoriStore();
    renderIsiKelolaKategori();
    rbRenderKategoriChips();
  }

  async function rbResetKategoriDefault() {
    const cctx = state.catatanModalCtx;
    if (!cctx) return;
    state.kategoriStore[cctx.katKey] = DEFAULT_KATEGORI[cctx.katKey].slice();
    await saveKategoriStore();
    renderIsiKelolaKategori();
    rbRenderKategoriChips();
  }

  function ikatEventModals() {
    // 1. Form Simpan Kelas (+ NIP Wali & guruId otomatis)
    const fKelas = document.getElementById('rbFormKelas');
    if (fKelas) {
      fKelas.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdmin()) return;
        const id = str(document.getElementById('rb-k-id').value);
        const tingkat = str(document.getElementById('rb-k-tingkat').value);
        const nama = str(document.getElementById('rb-k-nama').value);
        const selWali = document.getElementById('rb-k-wali');
        const wali = str(selWali.value);
        const opt = selWali.options[selWali.selectedIndex];
        const nipRaw = (opt && str(opt.getAttribute('data-nip'))) || str(document.getElementById('rb-k-nip-wali').value);
        const nipWali = (nipRaw && nipRaw !== '-') ? nipRaw : resolveNipGuru(wali, '');
        const guruId = (opt && str(opt.getAttribute('data-guru-id'))) || resolveGuruId(wali, nipWali);

        if (!nama) return;
        try {
          const payload = {
            tingkat,
            nama,
            namaKelas: nama,
            wali,
            waliKelas: wali,
            nipWali,
            nipGuru: nipWali,
            nip: nipWali,
            guruId,
            updatedAt: new Date().toISOString()
          };
          const docId = id || makeId('kls');
          await getCol('kelas').doc(docId).set(payload, { merge: true });
          hideModal('rbModalKelas');
          await loadKelasCache(true);
          rbRenderTabelKelas();
          notif('Berhasil', `Data kelas "${nama}" berhasil disimpan.`, 'success');
        } catch (err) {
          notif('Gagal', err.message, 'error');
        }
      });
    }

    // 2. Form Simpan Mapel (+ No. Urut Rapor, Singkatan & Kelompok Pilihan/Custom)
    const selKelMapel = document.getElementById('rb-m-kelompok');
    if (selKelMapel) {
      selKelMapel.addEventListener('change', rbToggleKelompokMapelCustom);
    }

    const fMapel = document.getElementById('rbFormMapel');
    if (fMapel) {
      fMapel.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdmin()) return;
        const id = str(document.getElementById('rb-m-id').value);
        const urutRaw = str(document.getElementById('rb-m-urut').value);
        const noUrutRapor = urutRaw ? parseInt(urutRaw, 10) : null;
        const nama = str(document.getElementById('rb-m-nama').value);
        const singkatan = str(document.getElementById('rb-m-singkatan').value).toUpperCase();
        const selKelVal = str(document.getElementById('rb-m-kelompok').value);
        const kelompok = selKelVal === '__CUSTOM__'
          ? str(document.getElementById('rb-m-kelompok-custom').value)
          : selKelVal;

        if (!nama || !singkatan || !noUrutRapor || noUrutRapor < 1) return;
        if (selKelVal === '__CUSTOM__' && !kelompok) return;

        try {
          const payload = {
            noUrutRapor,
            noUrut: noUrutRapor,
            urutanRapor: noUrutRapor,
            nama,
            namaMapel: nama,
            singkatan,
            kodeMapel: singkatan,
            kelompok,
            updatedAt: new Date().toISOString()
          };
          const docId = id || makeId('mpl');
          await getCol('mapel').doc(docId).set(payload, { merge: true });
          hideModal('rbModalMapel');
          await loadMapelCache(true);
          rbRenderTabelMapel();
          notif('Berhasil', `Mata pelajaran "${nama}" (Urut ${noUrutRapor} • ${singkatan}) berhasil disimpan.`, 'success');
        } catch (err) {
          notif('Gagal', err.message, 'error');
        }
      });
    }

    // 3. Form Simpan Plotting Pembelajaran (+ NIP Guru & guruId otomatis)
    const fPlot = document.getElementById('rbFormPlotting');
    if (fPlot) {
      fPlot.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdmin()) return;
        const id = str(document.getElementById('rb-p-id').value);
        const kelas = str(document.getElementById('rb-p-kelas').value);
        const selM = document.getElementById('rb-p-mapel');
        const mapel = str(selM.value);
        const optM = selM.options[selM.selectedIndex];
        const singkatanMapel = optM ? str(optM.getAttribute('data-singkatan')) : '';
        const selG = document.getElementById('rb-p-guru');
        const guru = str(selG.value);
        const optG = selG.options[selG.selectedIndex];
        const nipRaw = (optG && str(optG.getAttribute('data-nip'))) || str(document.getElementById('rb-p-nip-guru').value);
        const nipGuru = (nipRaw && nipRaw !== '-') ? nipRaw : resolveNipGuru(guru, '');
        const guruId = (optG && str(optG.getAttribute('data-guru-id'))) || resolveGuruId(guru, nipGuru);
        const jp = str(document.getElementById('rb-p-jp').value);

        if (!kelas || !mapel || !guru) return;
        try {
          const payload = {
            kelas,
            namaKelas: kelas,
            mapel,
            namaMapel: mapel,
            singkatanMapel,
            guru,
            namaGuru: guru,
            nipGuru,
            nip: nipGuru,
            guruId,
            jp,
            updatedAt: new Date().toISOString()
          };
          const docId = id || makeId('pl');
          await getCol('pembelajaran').doc(docId).set(payload, { merge: true });
          hideModal('rbModalPlotting');
          state.pembelajaranTabAktif = kelas;
          state.pembelajaranList = await getAllDocs('pembelajaran');
          rbRenderPembelajaranTabs();
          rbRenderPembelajaranTabel();
          notif('Berhasil', `Plotting ${mapel} kelas ${kelas} berhasil disimpan.`, 'success');
        } catch (err) {
          notif('Gagal', err.message, 'error');
        }
      });
    }

    // 4. Form Simpan Ekskul / Guru Wali (+ NIP & guruId otomatis)
    const fPb = document.getElementById('rbFormPembinaan');
    if (fPb) {
      fPb.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAdmin()) return;
        const jenis = str(document.getElementById('rb-pb-jenis').value);
        const id = str(document.getElementById('rb-pb-id').value);
        const namaVal = str(document.getElementById('rb-pb-nama').value);
        const selG = document.getElementById('rb-pb-guru');
        const guru = str(selG.value);
        const optG = selG.options[selG.selectedIndex];
        const nipRaw = (optG && str(optG.getAttribute('data-nip'))) || str(document.getElementById('rb-pb-nip-guru').value);
        const nipGuru = (nipRaw && nipRaw !== '-') ? nipRaw : resolveNipGuru(guru, '');
        const guruId = (optG && str(optG.getAttribute('data-guru-id'))) || resolveGuruId(guru, nipGuru);
        const meta = getPembinaanMeta(jenis);

        if (!namaVal || !guru) return;
        try {
          const payload = {
            guru,
            namaGuru: guru,
            nipGuru,
            nip: nipGuru,
            guruId,
            updatedAt: new Date().toISOString()
          };
          if (jenis === 'ekskul') {
            payload.nama = namaVal;
            payload.namaEkskul = namaVal;
            payload.pembina = guru;
            payload.nipPembina = nipGuru;
          } else {
            payload.kelas = namaVal;
            payload.namaKelas = namaVal;
            payload.nama = namaVal;
            payload.wali = guru;
            payload.nipWali = nipGuru;
          }
          const docId = id || makeId(jenis === 'ekskul' ? 'eks' : 'gw');
          await getCol(meta.colParent).doc(docId).set(payload, { merge: true });
          hideModal('rbModalPembinaan');
          await rbMuatDataPembinaan(jenis);
          notif('Berhasil', `Data "${namaVal}" berhasil disimpan.`, 'success');
        } catch (err) {
          notif('Gagal', err.message, 'error');
        }
      });
    }

    // 5. Filter & Simpan Kelola Anggota
    const kaFilterK = document.getElementById('rb-ka-filter-kelas');
    const kaCari = document.getElementById('rb-ka-cari');
    const kaCheckAll = document.getElementById('rb-ka-check-all');
    const kaBtnSimpan = document.getElementById('rb-ka-btn-simpan');

    if (kaFilterK) kaFilterK.addEventListener('change', rbRenderTabelKelolaAnggota);
    if (kaCari) kaCari.addEventListener('input', rbRenderTabelKelolaAnggota);
    if (kaCheckAll) {
      kaCheckAll.addEventListener('change', function () {
        const ctx = state.kelolaAnggotaCtx;
        if (!ctx) return;
        document.querySelectorAll('#rb-ka-tbody .rb-ka-chk').forEach(chk => {
          chk.checked = this.checked;
          const sid = chk.getAttribute('data-id');
          if (this.checked) ctx.selectedSet.add(sid);
          else ctx.selectedSet.delete(sid);
        });
        rbUpdateCounterKelola();
      });
    }
    if (kaBtnSimpan) kaBtnSimpan.addEventListener('click', rbSimpanKelolaAnggota);

    // 6. Form Catatan Siswa (Multi-Kategori + Custom + Edit)
    const fCat = document.getElementById('rbFormCatatan');
    if (fCat) {
      fCat.addEventListener('submit', async (e) => {
        e.preventDefault();
        const ctx = state.lihatPembinaanCtx;
        const cctx = state.catatanModalCtx;
        if (!ctx || !cctx) return;

        const editId = str(document.getElementById('rb-cat-edit-id').value);
        const tanggal = str(document.getElementById('rb-cat-tanggal').value) || getTodayISO();
        const isi = str(document.getElementById('rb-cat-isi').value);
        const tindakLanjut = str(document.getElementById('rb-cat-tindak').value);
        const kategoriList = Array.from(cctx.selectedKategori);
        if (!kategoriList.length) kategoriList.push('Umum');
        if (!isi) return;

        const nipGuru = str(ctx.nipGuru || resolveNipGuru(ctx.guru, ''));
        const guruId = resolveGuruId(ctx.guru, nipGuru);

        const payload = {
          parentId: ctx.parent.id,
          namaKelompok: ctx.namaParent,
          siswaId: str(cctx.siswa.siswaId || cctx.siswa.id),
          nisn: str(cctx.siswa.nisn),
          nis: str(cctx.siswa.nis),
          nama: str(cctx.siswa.nama),
          namaSiswa: str(cctx.siswa.nama),
          kelas: str(cctx.siswa.kelas),
          guru: ctx.guru,
          nipGuru,
          nip: nipGuru,
          guruId,
          tanggal,
          kategoriList,
          kategori: kategoriList.join(', '),
          catatan: isi,
          isi,
          tindakLanjut,
          updatedAt: new Date().toISOString()
        };
        if (ctx.jenis === 'ekskul') payload.namaEkskul = ctx.namaParent;
        else payload.namaKelas = ctx.namaParent;

        try {
          const docId = editId || makeId('cat');
          await getCol(ctx.meta.colCatatan).doc(docId).set(payload, { merge: true });
          const savedRec = Object.assign({ id: docId }, payload);
          const idxOld = ctx.catatanAll.findIndex(x => x.id === docId);
          if (idxOld >= 0) ctx.catatanAll[idxOld] = savedRec;
          else ctx.catatanAll.push(savedRec);

          rbResetFormCatatan();
          rbRenderRiwayatCatatanSiswa();
          rbRenderBodyLihatPembinaan();
          notif('Tersimpan', 'Catatan siswa berhasil disimpan.', 'success');
        } catch (err) {
          notif('Gagal', err.message, 'error');
        }
      });
    }

    const btnBatalEdit = document.getElementById('rb-cat-btn-batal-edit');
    if (btnBatalEdit) btnBatalEdit.addEventListener('click', rbResetFormCatatan);

    const btnAddKat = document.getElementById('rb-cat-btn-add-kat');
    if (btnAddKat) {
      btnAddKat.addEventListener('click', async () => {
        const cctx = state.catatanModalCtx;
        const inp = document.getElementById('rb-cat-custom-input');
        if (!cctx || !inp) return;
        const baru = str(inp.value);
        if (!baru) return;
        const daftar = state.kategoriStore[cctx.katKey];
        if (!daftar.some(k => low(k) === low(baru))) {
          daftar.push(baru);
          await saveKategoriStore();
        }
        cctx.selectedKategori.add(baru);
        inp.value = '';
        rbRenderKategoriChips();
      });
    }

    const btnKelolaKat = document.getElementById('rb-cat-btn-kelola-kat');
    if (btnKelolaKat) btnKelolaKat.addEventListener('click', bukaModalKelolaKategori);

    const btnUnduhExcelSiswa = document.getElementById('rb-cat-unduh-excel-siswa');
    if (btnUnduhExcelSiswa) {
      btnUnduhExcelSiswa.addEventListener('click', () => {
        if (state.catatanModalCtx) prosesEksporJurnal('excel', state.catatanModalCtx.idxAnggota);
      });
    }

    const btnUnduhPdfSiswa = document.getElementById('rb-cat-unduh-pdf-siswa');
    if (btnUnduhPdfSiswa) {
      btnUnduhPdfSiswa.addEventListener('click', () => {
        if (state.catatanModalCtx) prosesEksporJurnal('pdf', state.catatanModalCtx.idxAnggota);
      });
    }

    // 7. Modal Unduh Jurnal (Admin & Guru)
    const selPeriode = document.getElementById('rb-uj-periode');
    if (selPeriode) {
      selPeriode.addEventListener('change', function () {
        renderExtraPeriodeTo(this.value, 'rb-uj-periode-extra', 'rb-uj');
      });
    }

    const btnUjExcel = document.getElementById('rb-uj-btn-excel');
    if (btnUjExcel) btnUjExcel.addEventListener('click', () => prosesEksporJurnal('excel'));

    const btnUjPdf = document.getElementById('rb-uj-btn-pdf');
    if (btnUjPdf) btnUjPdf.addEventListener('click', () => prosesEksporJurnal('pdf'));

    // 8. Modal Unduh PDF Catatan Siswa (F4 Landscape)
    const selPeriodeSiswa = document.getElementById('rb-ups-periode');
    if (selPeriodeSiswa) {
      selPeriodeSiswa.addEventListener('change', function () {
        renderExtraPeriodeTo(this.value, 'rb-ups-periode-extra', 'rb-ups');
      });
    }

    const btnUpsPdf = document.getElementById('rb-ups-btn-pdf');
    if (btnUpsPdf) btnUpsPdf.addEventListener('click', prosesEksporPdfSiswa);
  }

  // ==========================================================================
  // 14. HAK AKSES DINAMIS HALAMAN GURU (GURU WALI & PEMBINA EKSKUL)
  // ==========================================================================
  function aturVisibilitasMenuByTarget(targets, visible) {
    const selectors = targets.map(t =>
      `[onclick*="'${t}'"], [onclick*='"${t}"'], [data-page="${t}"], [href="#${t}"], #nav-${t}, #menu-item-${t}`
    ).join(', ');
    if (!selectors) return;

    const containers = [
      document.getElementById('menu-guru'),
      document.getElementById('menu-wali'),
      document.getElementById('mobile-menu-container')
    ].filter(Boolean);

    containers.forEach(box => {
      box.querySelectorAll(selectors).forEach(el => {
        const wrapper = el.closest('li, .nav-item, .mobile-menu-item, .col, .col-4, .col-6') || el;
        wrapper.style.display = visible ? '' : 'none';
      });
    });
  }

  async function sinkronMenuGuru() {
    if (!isGuruRole() || isAdmin()) return;
    const u = getCurrentUser();
    if (!u || !getDB()) return;

    try {
      const [ekskulDocs, waliDocs] = await Promise.all([
        getAllDocs('ekskul'),
        getAllDocs('guru_wali'),
        loadGuruCache(false)
      ]);
      state.ekskulList = ekskulDocs;
      state.guruWaliList = waliDocs;

      const isPembinaEkskul = ekskulDocs.some(item =>
        cocokIdentitasGuru(getParentGuru(item), getParentNip(item), u)
      );
      const isGuruWali = waliDocs.some(item =>
        cocokIdentitasGuru(getParentGuru(item), getParentNip(item), u)
      );

      state.guruTugasVerified = { isPembinaEkskul, isGuruWali };

      aturVisibilitasMenuByTarget(['ekskul', 'page-ekskul', 'loadDataEkskul'], isPembinaEkskul);
      aturVisibilitasMenuByTarget(['guru-wali', 'page-guru-wali', 'loadDataGuruWali'], isGuruWali);
    } catch (_) {}
  }

  // ==========================================================================
  // 15. HALAMAN SISWA: PENYELARASAN PRESISI SIDEBAR, TAMPILAN PROFESIONAL &
  //     UNDUH PDF F4 LANDSCAPE RESMI (CATATAN WALI & CATATAN EKSTRAKURIKULER)
  // ==========================================================================
  function pastikanContainerHalamanSiswa(pageId) {
    let page = document.getElementById(pageId);
    if (page) return page;
    const refPage = document.getElementById('page-kelas') ||
      document.querySelector('.page-section, .content-section, [id^="page-"]');
    const parent = (refPage && refPage.parentElement) || document.querySelector('main, .main-content') || document.body;

    page = document.createElement('div');
    page.id = pageId;
    page.className = refPage ? refPage.className : 'page-section';
    page.style.display = 'none';
    parent.appendChild(page);
    return page;
  }

  // Penyelarasan presisi item menu Sidebar Siswa mengikuti struktur & CSS menu di atasnya
  // Penyelarasan presisi item menu Sidebar Siswa mengikuti struktur & CSS menu di atasnya
  function buatItemSidebarSiswaSelaras(menuDesktop, it) {
    const existingLinks = Array.from(menuDesktop.querySelectorAll('a, button')).filter(
      el => !str(el.id).startsWith('rb-nav-siswa-')
    );
    // Prioritaskan menu di atasnya yang memiliki ikon (i / svg / img) sebagai referensi
    const linksWithIcon = existingLinks.filter(el => el.querySelector('i, svg, img'));
    const refLink = linksWithIcon.length
      ? linksWithIcon[linksWithIcon.length - 1]
      : (existingLinks.length ? existingLinks[existingLinks.length - 1] : null);

    if (refLink) {
      let directChild = refLink;
      while (directChild && directChild.parentElement && directChild.parentElement !== menuDesktop) {
        directChild = directChild.parentElement;
      }

      const clonedNode = directChild.cloneNode(true);
      clonedNode.style.display = '';

      const targetLink = (directChild === refLink)
        ? clonedNode
        : (clonedNode.querySelector('a, button') || clonedNode);

      if (directChild !== refLink) {
        clonedNode.id = it.deskWrapId;
      } else {
        targetLink.setAttribute('data-rb-wrap-id', it.deskWrapId);
      }

      targetLink.id = it.deskLinkId;
      targetLink.classList.remove('active');
      if (targetLink.tagName === 'A') targetLink.setAttribute('href', 'javascript:void(0)');
      targetLink.removeAttribute('data-page');
      targetLink.setAttribute('onclick', `rbBukaHalamanSiswaCatatan('${it.jenis}')`);

      // Bersihkan badge sisa dari menu referensi (selain yang membungkus ikon)
      targetLink.querySelectorAll('.badge').forEach(b => {
        if (!b.querySelector('i, svg, img')) b.remove();
      });

      // 1. Ganti ikon dengan mempertahankan kelas spacing & alignment (me-2, fa-fw, dll.)
      const faKeep = new Set(['fa-fw', 'fa-lg', 'fa-sm', 'fa-xs', 'fa-1x', 'fa-2x']);
      let iconEl = targetLink.querySelector('i');
      if (iconEl) {
        const keepClasses = Array.from(iconEl.classList).filter(c => {
          if (c === 'fas' || c === 'far' || c === 'fab' || c === 'fa' ||
              c === 'fa-solid' || c === 'fa-regular' || c === 'fa-brands' ||
              c === 'bi' || c === 'bx' || c.startsWith('bi-') || c.startsWith('bx-')) {
            return false;
          }
          if (c.startsWith('fa-') && !faKeep.has(c)) return false;
          return true;
        });
        iconEl.className = `${it.icon}${keepClasses.length ? ' ' + keepClasses.join(' ') : ''}`;
      } else {
        const altIcon = targetLink.querySelector('svg, img');
        const newIcon = document.createElement('i');
        newIcon.className = `${it.icon} me-2`;
        if (altIcon && altIcon.parentNode) {
          altIcon.parentNode.replaceChild(newIcon, altIcon);
        } else {
          targetLink.insertBefore(newIcon, targetLink.firstChild);
        }
        iconEl = newIcon;
      }

      // 2. Ganti teks label HANYA pada elemen teks murni agar ikon tidak ikut terhapus
      const labelEl = Array.from(targetLink.querySelectorAll('span, div, p')).find(el =>
        !el.querySelector('i, svg, img') &&
        !el.classList.contains('badge') &&
        el.children.length === 0 &&
        el.textContent.trim().length > 0
      );

      if (labelEl) {
        labelEl.textContent = it.label;
      } else {
        const iconParent = (iconEl && iconEl.parentElement && targetLink.contains(iconEl.parentElement))
          ? iconEl.parentElement
          : targetLink;
        const parentTextNodes = Array.from(iconParent.childNodes).filter(
          n => n.nodeType === 3 && n.textContent.trim().length > 0
        );
        const linkTextNodes = (iconParent !== targetLink)
          ? Array.from(targetLink.childNodes).filter(n => n.nodeType === 3 && n.textContent.trim().length > 0)
          : [];

        if (parentTextNodes.length) {
          parentTextNodes[0].textContent = ' ' + it.label;
          for (let i = 1; i < parentTextNodes.length; i++) parentTextNodes[i].textContent = '';
        } else if (linkTextNodes.length) {
          linkTextNodes[0].textContent = ' ' + it.label;
          for (let i = 1; i < linkTextNodes.length; i++) linkTextNodes[i].textContent = '';
        } else {
          targetLink.appendChild(document.createTextNode(' ' + it.label));
        }
      }

      return clonedNode;
    }

    // Fallback jika #menu-siswa belum berisi item referensi
    const isUl = menuDesktop.tagName === 'UL' || !!menuDesktop.querySelector('li');
    if (isUl) {
      const li = document.createElement('li');
      li.id = it.deskWrapId;
      li.className = 'nav-item';
      li.innerHTML = `<a href="javascript:void(0)" id="${it.deskLinkId}" class="nav-link" onclick="rbBukaHalamanSiswaCatatan('${it.jenis}')"><i class="${it.icon} me-2"></i>${it.label}</a>`;
      return li;
    }
    const a = document.createElement('a');
    a.id = it.deskLinkId;
    a.href = 'javascript:void(0)';
    a.className = 'nav-link';
    a.setAttribute('onclick', `rbBukaHalamanSiswaCatatan('${it.jenis}')`);
    a.innerHTML = `<i class="${it.icon} me-2"></i>${it.label}`;
    return a;
  }

  function rbBukaHalamanSiswaCatatan(jenis) {
    const targetId = jenis === 'ekskul' ? 'page-catatan-ekskul-siswa' : 'page-catatan-wali-siswa';
    pastikanContainerHalamanSiswa(targetId);

    document.querySelectorAll('[id^="page-"]').forEach(el => {
      if (el.id !== targetId) {
        el.style.display = 'none';
        el.classList.remove('active');
      }
    });

    const target = document.getElementById(targetId);
    if (target) {
      target.style.display = 'block';
      target.classList.add('active');
    }

    document.querySelectorAll('#menu-siswa .nav-link, #menu-siswa a, #menu-siswa button').forEach(a => a.classList.remove('active'));
    const activeLink = document.getElementById(jenis === 'ekskul' ? 'rb-nav-siswa-ekskul' : 'rb-nav-siswa-wali');
    if (activeLink) activeLink.classList.add('active');

    if (jenis === 'ekskul') loadCatatanEkskulSiswa();
    else loadCatatanWaliSiswa();
  }

  async function sinkronMenuSiswa() {
    if (!isSiswaRole()) return;
    const u = getCurrentUser();
    if (!u || !getDB()) return;

    try {
      const [angWali, angEkskul] = await Promise.all([
        getAllDocs('anggota_guru_wali'),
        getAllDocs('anggota_ekskul')
      ]);

      const waliKu = angWali.filter(a => cocokIdentitasSiswa(a, u));
      const ekskulKu = angEkskul.filter(a => cocokIdentitasSiswa(a, u));
      state.siswaMembership = { waliKu, ekskulKu };

      const menuDesktop = document.getElementById('menu-siswa');
      const menuMobile = document.getElementById('mobile-menu-container');

      [
        'rb-nav-siswa-wali-wrap', 'rb-nav-siswa-ekskul-wrap',
        'rb-nav-siswa-wali', 'rb-nav-siswa-ekskul',
        'rb-mob-siswa-wali', 'rb-mob-siswa-ekskul'
      ].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });

      const itemsToInject = [];
      if (waliKu.length > 0) {
        itemsToInject.push({
          jenis: 'wali',
          deskWrapId: 'rb-nav-siswa-wali-wrap',
          deskLinkId: 'rb-nav-siswa-wali',
          mobId: 'rb-mob-siswa-wali',
          label: 'Catatan Wali',
          icon: 'fas fa-user-tie',
          color: '#0284c7'
        });
      }
      if (ekskulKu.length > 0) {
        itemsToInject.push({
          jenis: 'ekskul',
          deskWrapId: 'rb-nav-siswa-ekskul-wrap',
          deskLinkId: 'rb-nav-siswa-ekskul',
          mobId: 'rb-mob-siswa-ekskul',
          label: 'Catatan Ekstrakurikuler',
          icon: 'fas fa-running',
          color: '#16a34a'
        });
      }

      if (menuDesktop && itemsToInject.length) {
        itemsToInject.forEach(it => {
          const itemEl = buatItemSidebarSiswaSelaras(menuDesktop, it);
          menuDesktop.appendChild(itemEl);
        });
      }

      if (menuMobile && itemsToInject.length) {
        itemsToInject.forEach(it => {
          const card = document.createElement('div');
          card.id = it.mobId;
          card.className = 'col-4 col-sm-3 mb-2';
          card.innerHTML = `
            <a href="javascript:void(0)" class="d-flex flex-column align-items-center justify-content-center text-decoration-none p-2 rounded-3 border bg-white shadow-sm h-100 text-center" onclick="rbBukaHalamanSiswaCatatan('${it.jenis}')">
              <div class="d-inline-flex align-items-center justify-content-center rounded-circle mb-1" style="width:42px;height:42px;background:${it.color}1a;color:${it.color};font-size:1.1rem;">
                <i class="${it.icon}"></i>
              </div>
              <span class="small fw-semibold text-dark" style="font-size:0.74rem;line-height:1.15;">${it.label}</span>
            </a>
          `;
          menuMobile.appendChild(card);
        });
      }
    } catch (_) {}
  }

  async function renderHalamanCatatanSiswa(jenis) {
    const isEkskul = jenis === 'ekskul';
    const pageId = isEkskul ? 'page-catatan-ekskul-siswa' : 'page-catatan-wali-siswa';
    const page = pastikanContainerHalamanSiswa(pageId);
    const u = getCurrentUser();

    page.innerHTML = `
      <div class="rb-hero">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div class="d-flex align-items-center gap-3">
            <div class="rb-hero-icon"><i class="${isEkskul ? 'fas fa-running' : 'fas fa-user-tie'}"></i></div>
            <div>
              <h4 class="mb-0 fw-bold">${isEkskul ? 'Catatan Ekstrakurikuler Saya' : 'Catatan Guru Wali Saya'}</h4>
              <div class="rb-hero-sub">Jurnal perkembangan, apresiasi, dan tindak lanjut untuk <strong>${escHtml(formatNamaSiswa((u && u.nama) || 'Siswa'))}</strong></div>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-light btn-sm fw-bold rounded-pill px-3" onclick="rbBukaModalUnduhPdfSiswa('${jenis}')">
              <i class="fas fa-file-pdf text-danger me-1"></i>Unduh PDF
            </button>
            <button type="button" class="btn btn-outline-light btn-sm fw-semibold rounded-pill px-3" onclick="${isEkskul ? 'loadCatatanEkskulSiswa()' : 'loadCatatanWaliSiswa()'}">
              <i class="fas fa-sync-alt me-1"></i>Muat Ulang
            </button>
          </div>
        </div>
      </div>
      <div class="rb-card">
        <div class="rb-card-body" id="${pageId}-body">
          <div class="text-center py-4 text-muted"><i class="fas fa-spinner fa-spin me-2"></i>Memuat catatan...</div>
        </div>
      </div>
    `;
    sinkronKelasTemaRombel();

    try {
      const colParent = isEkskul ? 'ekskul' : 'guru_wali';
      const colAnggota = isEkskul ? 'anggota_ekskul' : 'anggota_guru_wali';
      const colCatatan = isEkskul ? 'catatan_ekskul' : 'catatan_guru_wali';
      const [allParents, allAnggota, allCatatan] = await Promise.all([
        getAllDocs(colParent),
        getAllDocs(colAnggota),
        getAllDocs(colCatatan),
        loadGuruCache(false)
      ]);

      const parentMap = {};
      allParents.forEach(p => {
        const nm = getParentName(jenis, p);
        if (nm) parentMap[low(nm)] = { guru: getParentGuru(p), nip: getParentNip(p) };
      });

      const membership = allAnggota.filter(a => cocokIdentitasSiswa(a, u));
      const catatanKu = allCatatan
        .filter(c => cocokIdentitasSiswa(c, u))
        .sort((a, b) => str(b.tanggal).localeCompare(str(a.tanggal)));

      const kelompokList = [];
      const seen = new Set();

      const tambahKelompok = (namaK, guruRaw, nipRaw) => {
        if (!namaK || seen.has(low(namaK))) return;
        seen.add(low(namaK));
        const pInfo = parentMap[low(namaK)] || {};
        const guru = str(guruRaw || pInfo.guru || '-');
        const nip = resolveNipGuru(guru, nipRaw || pInfo.nip);
        kelompokList.push({ nama: namaK, guru, nip });
      };

      membership.forEach(m => {
        const namaK = isEkskul ? str(m.namaEkskul || m.ekskul) : str(m.namaKelas || m.kelasWali || m.kelas);
        tambahKelompok(namaK, m.guru, m.nipGuru || m.nip);
      });
      catatanKu.forEach(c => {
        const namaK = isEkskul ? str(c.namaEkskul || c.namaKelompok) : str(c.namaKelas || c.namaKelompok);
        tambahKelompok(namaK, c.guru, c.nipGuru || c.nip);
      });

      const siswaInfo = {
        nama: str((u && (u.nama || u.namaLengkap)) || (membership[0] && membership[0].nama) || 'Siswa'),
        kelas: str((u && u.kelas) || (membership[0] && membership[0].kelas) || (catatanKu[0] && catatanKu[0].kelas) || '-'),
        nisn: str((u && (u.nisn || u.username)) || (membership[0] && membership[0].nisn) || '')
      };

      state[`siswaCatatanCache_${jenis}`] = {
        siswaInfo,
        kelompokList,
        catatanKu,
        tabAktif: 'SEMUA',
        filterKat: '',
        filterQuery: ''
      };
      rbRenderKontenCatatanSiswa(jenis);
    } catch (e) {
      const body = document.getElementById(`${pageId}-body`);
      if (body) body.innerHTML = `<div class="alert alert-danger mb-0">Gagal memuat catatan: ${escHtml(e.message)}</div>`;
    }
  }

  function rbPilihTabCatatanSiswa(jenis, tabVal) {
    const cache = state[`siswaCatatanCache_${jenis}`];
    if (!cache) return;
    cache.tabAktif = tabVal;
    rbRenderKontenCatatanSiswa(jenis);
  }

  function rbFilterCatatanSiswa(jenis, field, val) {
    const cache = state[`siswaCatatanCache_${jenis}`];
    if (!cache) return;
    cache[field] = val;
    rbRenderKontenCatatanSiswa(jenis, true);
  }

  function rbResetFilterCatatanSiswa(jenis) {
    const cache = state[`siswaCatatanCache_${jenis}`];
    if (!cache) return;
    cache.tabAktif = 'SEMUA';
    cache.filterKat = '';
    cache.filterQuery = '';
    rbRenderKontenCatatanSiswa(jenis);
  }

  function rbRenderKontenCatatanSiswa(jenis, onlyTimeline) {
    const isEkskul = jenis === 'ekskul';
    const pageId = isEkskul ? 'page-catatan-ekskul-siswa' : 'page-catatan-wali-siswa';
    const body = document.getElementById(`${pageId}-body`);
    const cache = state[`siswaCatatanCache_${jenis}`];
    if (!body || !cache) return;

    const { kelompokList, catatanKu, tabAktif, filterKat, filterQuery } = cache;

    const filtered = catatanKu.filter(c => {
      const nk = isEkskul ? str(c.namaEkskul || c.namaKelompok) : str(c.namaKelas || c.namaKelompok);
      if (tabAktif !== 'SEMUA' && low(nk) !== low(tabAktif)) return false;
      const kats = parseKategoriList(c);
      if (filterKat && !kats.some(k => low(k) === low(filterKat))) return false;
      if (str(filterQuery)) {
        const q = low(filterQuery);
        const hay = low(`${nk} ${c.guru} ${kats.join(' ')} ${c.catatan || c.isi} ${c.tindakLanjut}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const timelineHtml = filtered.length ? filtered.map((c, idx) => {
      const kats = parseKategoriList(c);
      const nk = isEkskul ? str(c.namaEkskul || c.namaKelompok) : str(c.namaKelas || c.namaKelompok);
      const guruNama = str(c.guru || '-');
      const nipG = resolveNipGuru(guruNama, c.nipGuru || c.nip);
      return `
        <div class="rb-timeline-card">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
            <div class="d-flex flex-wrap align-items-center gap-2">
              <span class="rb-timeline-date"><i class="fas fa-calendar-alt"></i> ${escHtml(formatTanggalIndo(c.tanggal))}</span>
              ${nk ? `<span class="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1"><i class="${isEkskul ? 'fas fa-running' : 'fas fa-user-tie'} me-1"></i>${escHtml(nk)}</span>` : ''}
            </div>
            <div class="small text-muted fw-semibold">
              <i class="fas fa-chalkboard-teacher me-1 text-primary"></i>${escHtml(guruNama)}
              ${nipG ? `<span class="rb-nip-code ms-1">NIP: ${escHtml(nipG)}</span>` : ''}
            </div>
          </div>
          <div class="mb-2">${kats.map(k => `<span class="rb-kat-badge"><i class="fas fa-tag me-1"></i>${escHtml(k)}</span>`).join('')}</div>
          <div class="rb-timeline-body">${escHtml(str(c.catatan || c.isi || '-'))}</div>
          ${str(c.tindakLanjut) ? `
            <div class="rb-tindak-box">
              <div class="fw-bold mb-1"><i class="fas fa-lightbulb me-1"></i>Tindak Lanjut / Rekomendasi</div>
              <div style="white-space:pre-line;">${escHtml(str(c.tindakLanjut))}</div>
            </div>
          ` : ''}
          <div class="text-end mt-2">
            <span class="text-muted" style="font-size:0.72rem;">Catatan #${filtered.length - idx}</span>
          </div>
        </div>
      `;
    }).join('') : `
      <div class="text-center text-muted py-5 border rounded-4 bg-light">
        <i class="fas fa-clipboard-check fa-3x mb-2 opacity-50"></i>
        <div class="fw-bold">Belum ada catatan ${isEkskul ? 'ekstrakurikuler' : 'guru wali'} yang cocok.</div>
        <div class="small">Catatan dari ${isEkskul ? 'Pembina Ekstrakurikuler' : 'Guru Wali'} akan tampil otomatis di sini.</div>
      </div>
    `;

    if (onlyTimeline) {
      const tlBox = document.getElementById(`${pageId}-timeline`);
      const countEl = document.getElementById(`${pageId}-shown-count`);
      if (tlBox) tlBox.innerHTML = timelineHtml;
      if (countEl) countEl.innerHTML = `<i class="fas fa-list-ul"></i> Menampilkan ${filtered.length} dari ${catatanKu.length} Catatan`;
      return;
    }

    // Hitung statistik KPI profesional
    const totalCatatan = catatanKu.length;
    const totalTindak = catatanKu.filter(c => str(c.tindakLanjut).length > 0).length;
    const tglTerbaru = catatanKu.length ? formatTanggalIndo(catatanKu[0].tanggal) : '-';

    const katSet = new Set();
    catatanKu.forEach(c => parseKategoriList(c).forEach(k => katSet.add(k)));
    const allKatSorted = Array.from(katSet).sort((a, b) => a.localeCompare(b, 'id'));

    const kpiHtml = `
      <div class="rb-siswa-kpi-grid">
        <div class="rb-siswa-kpi-card">
          <div class="rb-siswa-kpi-icon" style="background:#dbeafe;color:#1d4ed8;"><i class="fas fa-clipboard-list"></i></div>
          <div>
            <div class="rb-siswa-kpi-num">${totalCatatan}</div>
            <div class="rb-siswa-kpi-lbl">Total Catatan</div>
          </div>
        </div>
        <div class="rb-siswa-kpi-card">
          <div class="rb-siswa-kpi-icon" style="background:#dcfce7;color:#15803d;"><i class="${isEkskul ? 'fas fa-running' : 'fas fa-user-tie'}"></i></div>
          <div>
            <div class="rb-siswa-kpi-num">${kelompokList.length}</div>
            <div class="rb-siswa-kpi-lbl">${isEkskul ? 'Ekskul Diikuti' : 'Kelompok Wali'}</div>
          </div>
        </div>
        <div class="rb-siswa-kpi-card">
          <div class="rb-siswa-kpi-icon" style="background:#fef3c7;color:#b45309;"><i class="fas fa-lightbulb"></i></div>
          <div>
            <div class="rb-siswa-kpi-num">${totalTindak}</div>
            <div class="rb-siswa-kpi-lbl">Tindak Lanjut</div>
          </div>
        </div>
        <div class="rb-siswa-kpi-card">
          <div class="rb-siswa-kpi-icon" style="background:#ede9fe;color:#6d28d9;"><i class="fas fa-calendar-check"></i></div>
          <div>
            <div class="rb-siswa-kpi-num" style="font-size:0.95rem;">${escHtml(tglTerbaru)}</div>
            <div class="rb-siswa-kpi-lbl">Catatan Terbaru</div>
          </div>
        </div>
      </div>
    `;

    const infoHtml = kelompokList.length ? `
      <div class="rb-meta-grid">
        ${kelompokList.map(k => `
          <div class="rb-meta-row">
            <span class="rb-meta-label">${isEkskul ? 'Ekstrakurikuler' : 'Kelompok / Kelas Wali'}</span>
            <span class="rb-meta-sep">:</span>
            <span class="rb-meta-val">${escHtml(k.nama)}
              <div class="small text-muted fw-normal mt-1">
                ${isEkskul ? 'Pembina' : 'Guru Wali'}: <strong>${escHtml(k.guru)}</strong>
                ${k.nip ? `<span class="rb-nip-code ms-1">NIP: ${escHtml(k.nip)}</span>` : ''}
              </div>
            </span>
          </div>
        `).join('')}
      </div>
    ` : '';

    const tabsHtml = kelompokList.length > 1 ? `
      <div class="d-flex flex-wrap rb-tabs-wrap mb-3">
        <button type="button" class="rb-tab-btn ${tabAktif === 'SEMUA' ? 'active' : ''}" onclick="rbPilihTabCatatanSiswa('${jenis}', 'SEMUA')">Semua (${catatanKu.length})</button>
        ${kelompokList.map(k => `
          <button type="button" class="rb-tab-btn ${low(tabAktif) === low(k.nama) ? 'active' : ''}" onclick="rbPilihTabCatatanSiswa('${jenis}', '${escJs(k.nama)}')">${escHtml(k.nama)}</button>
        `).join('')}
      </div>
    ` : '';

    const filterHtml = `
      <div class="rb-siswa-filter-bar">
        <div class="row g-2 align-items-center">
          <div class="col-md-5">
            <input type="text" class="form-control form-control-sm" value="${escHtml(filterQuery)}" placeholder="Cari isi catatan, tindak lanjut, atau pembina..." oninput="rbFilterCatatanSiswa('${jenis}', 'filterQuery', this.value)">
          </div>
          <div class="col-md-3">
            <select class="form-select form-select-sm" onchange="rbFilterCatatanSiswa('${jenis}', 'filterKat', this.value)">
              <option value="">Semua Kategori</option>
              ${allKatSorted.map(k => `<option value="${escHtml(k)}" ${low(filterKat) === low(k) ? 'selected' : ''}>${escHtml(k)}</option>`).join('')}
            </select>
          </div>
          <div class="col-md-4 d-flex flex-wrap justify-content-md-end align-items-center gap-2">
            <span class="rb-count-pill" id="${pageId}-shown-count"><i class="fas fa-list-ul"></i> Menampilkan ${filtered.length} dari ${catatanKu.length} Catatan</span>
            ${(filterKat || filterQuery || tabAktif !== 'SEMUA') ? `<button type="button" class="btn btn-outline-secondary btn-sm" onclick="rbResetFilterCatatanSiswa('${jenis}')" title="Reset Filter"><i class="fas fa-undo"></i></button>` : ''}
          </div>
        </div>
      </div>
    `;

    body.innerHTML = `${kpiHtml}${infoHtml}${tabsHtml}${filterHtml}<div id="${pageId}-timeline">${timelineHtml}</div>`;
  }

  async function rbBukaModalUnduhPdfSiswa(jenis) {
    const cache = state[`siswaCatatanCache_${jenis}`];
    if (!cache || !cache.catatanKu.length) {
      notif('Belum Ada Catatan', 'Belum ada data catatan yang dapat diunduh ke PDF.', 'info');
      return;
    }

    const { profil } = await getProfilDanNaskah(false);
    const isEkskul = jenis === 'ekskul';
    state.siswaPdfCtxJenis = jenis;

    document.getElementById('rbModalUnduhPdfSiswaTitle').innerHTML =
      `<i class="fas fa-file-pdf me-2"></i>Unduh PDF Catatan ${isEkskul ? 'Ekstrakurikuler' : 'Guru Wali'} Saya`;
    document.getElementById('rb-ups-label-kelompok').innerText = isEkskul ? 'Pilih Ekstrakurikuler' : 'Pilih Kelompok / Kelas Wali';

    const selK = document.getElementById('rb-ups-kelompok');
    let optHtml = cache.kelompokList.length > 1
      ? `<option value="SEMUA">Semua ${isEkskul ? 'Ekstrakurikuler' : 'Kelompok Wali'} (${cache.catatanKu.length} catatan)</option>`
      : '';
    optHtml += cache.kelompokList.map(k =>
      `<option value="${escHtml(k.nama)}" ${low(cache.tabAktif) === low(k.nama) ? 'selected' : ''}>${escHtml(k.nama)} (${escHtml(k.guru)})</option>`
    ).join('');
    if (!optHtml) optHtml = '<option value="SEMUA">Semua Catatan</option>';
    selK.innerHTML = optHtml;

    document.getElementById('rb-ups-periode').value = 'semua';
    renderExtraPeriodeTo('semua', 'rb-ups-periode-extra', 'rb-ups');
    document.getElementById('rb-ups-kota').value = profil.kota || '';
    document.getElementById('rb-ups-tgl-ttd').value = getTodayISO();
    showModal('rbModalUnduhPdfSiswa');
  }

  async function prosesEksporPdfSiswa() {
    const jenis = state.siswaPdfCtxJenis;
    const cache = jenis ? state[`siswaCatatanCache_${jenis}`] : null;
    if (!cache) return;

    const isEkskul = jenis === 'ekskul';
    const meta = getPembinaanMeta(jenis);
    const { profil, naskah } = await getProfilDanNaskah(false);
    const logos = await siapkanKeduaLogo(naskah);

    const kelVal = str((document.getElementById('rb-ups-kelompok') || {}).value) || 'SEMUA';
    const periode = ambilFilterPeriodeFrom('rb-ups-periode', 'rb-ups');
    const kotaTtd = str((document.getElementById('rb-ups-kota') || {}).value) || profil.kota || '................';
    const tglTtd = str((document.getElementById('rb-ups-tgl-ttd') || {}).value) || getTodayISO();

    let rows = cache.catatanKu.slice();
    if (kelVal !== 'SEMUA') {
      rows = rows.filter(c => {
        const nk = isEkskul ? str(c.namaEkskul || c.namaKelompok) : str(c.namaKelas || c.namaKelompok);
        return low(nk) === low(kelVal);
      });
    }
    if (periode.start && periode.end) {
      rows = rows.filter(c => {
        const t = str(c.tanggal).slice(0, 10);
        return t >= periode.start && t <= periode.end;
      });
    }
    rows.sort((a, b) => str(a.tanggal).localeCompare(str(b.tanggal)));

    if (!rows.length) {
      notif('Catatan Kosong', 'Tidak ada catatan pada kelompok dan periode yang dipilih.', 'warning');
      return;
    }

    const kelObj = (kelVal !== 'SEMUA'
      ? cache.kelompokList.find(k => low(k.nama) === low(kelVal))
      : cache.kelompokList[0]) || {};

    const namaParent = kelVal !== 'SEMUA'
      ? kelVal
      : (cache.kelompokList.map(k => k.nama).join(', ') || (isEkskul ? 'Ekstrakurikuler' : 'Guru Wali'));
    const guru = str(kelObj.guru || (rows[0] && rows[0].guru) || '-');
    const nipGuru = resolveNipGuru(guru, kelObj.nip || (rows[0] && (rows[0].nipGuru || rows[0].nip)));

    const ctxSiswaPdf = {
      jenis,
      meta,
      namaParent,
      guru,
      nipGuru,
      anggota: [cache.siswaInfo]
    };

    const fileSlug = `${isEkskul ? 'Catatan_Ekskul' : 'Catatan_Wali'}_${cache.siswaInfo.nama}`
      .replace(/[^a-zA-Z0-9_-]/g, '_');

    eksporJurnalPdfLandscapeF4({
      ctx: ctxSiswaPdf,
      profil,
      naskah,
      logos,
      rows,
      periode,
      siswaTarget: cache.siswaInfo,
      kotaTtd,
      tglTtd,
      fileSlug
    });
    hideModal('rbModalUnduhPdfSiswa');
  }

  function loadCatatanWaliSiswa() {
    return renderHalamanCatatanSiswa('wali');
  }

  function loadCatatanEkskulSiswa() {
    return renderHalamanCatatanSiswa('ekskul');
  }

  function loadDataEkskul() {
    return rbMuatDataPembinaan('ekskul');
  }

  function loadDataGuruWali() {
    return rbMuatDataPembinaan('wali');
  }

  // ==========================================================================
  // 16. INISIALISASI, SINKRON AKSES, HOOK NAVIGASI & EKSPOS GLOBAL
  // ==========================================================================
  async function rbSinkronAksesRombel() {
    sinkronKelasTemaRombel();
    if (isGuruRole() && !isAdmin()) await sinkronMenuGuru();
    if (isSiswaRole()) await sinkronMenuSiswa();
  }

  function pasangHookNavigasi() {
    ['showPage', 'pindahHalaman', 'bukaHalaman', 'navigateTo'].forEach(fnName => {
      if (typeof global[fnName] === 'function' && !global[fnName].__rbHooked) {
        const orig = global[fnName];
        const wrapped = function (pageName) {
          const res = orig.apply(this, arguments);
          const p = low(pageName);
          if (p === 'kelas' || p === 'page-kelas') loadDataKelas();
          else if (p === 'mapel' || p === 'page-mapel') loadDataMapel();
          else if (p === 'pembelajaran' || p === 'page-pembelajaran') loadDataPembelajaran();
          else if (p === 'ekskul' || p === 'page-ekskul') loadDataEkskul();
          else if (p === 'guru-wali' || p === 'page-guru-wali' || p === 'guru_wali') loadDataGuruWali();
          else if (p === 'catatan-wali-siswa' || p === 'page-catatan-wali-siswa') loadCatatanWaliSiswa();
          else if (p === 'catatan-ekskul-siswa' || p === 'page-catatan-ekskul-siswa') loadCatatanEkskulSiswa();
          sinkronKelasTemaRombel();
          return res;
        };
        wrapped.__rbHooked = true;
        global[fnName] = wrapped;
      }
    });
  }

  function initRombelPro() {
    if (state.initialized) return;
    state.initialized = true;
    loadStatusColorConfigLocal();
    injectRombelStyles();
    injectRombelModals();
    pasangObserverTemaGlobal();
    pasangHookNavigasi();

    let attempts = 0;
    const timer = setInterval(() => {
      attempts++;
      const dbReady = !!getDB();
      const userReady = !!getCurrentUser();
      if (dbReady && userReady) {
        clearInterval(timer);
        rbSinkronAksesRombel();
      } else if (attempts >= 30) {
        clearInterval(timer);
      }
    }, 600);
  }

  // Ekspos seluruh fungsi publik ke global (window)
  Object.assign(global, {
    // Sub-menu utama
    loadDataKelas,
    loadDataMapel,
    loadDataPembelajaran,
    loadDataEkskul,
    loadDataGuruWali,
    // Kelas & Pengaturan Warna Nama/Status
    rbRenderTabelKelas,
    rbBukaModalKelas,
    rbHapusKelas,
    rbLihatAnggotaKelas,
    rbEksporKelas,
    rbUbahWarnaSiswa,
    rbResetWarnaSiswaDefault,
    // Mapel
    rbRenderTabelMapel,
    rbBukaModalMapel,
    rbHapusMapel,
    // Pembelajaran
    rbPilihTabPembelajaran,
    rbBukaModalPlotting,
    rbHapusPlotting,
    // Ekskul & Guru Wali
    rbMuatDataPembinaan,
    rbRenderTabelPembinaan,
    rbBukaModalPembinaan,
    rbHapusPembinaan,
    rbBukaKelolaAnggota,
    rbLihatPembinaan,
    // Catatan & Kategori & Jurnal
    rbBukaModalCatatanSiswa,
    rbToggleKategoriChip,
    rbEditCatatan,
    rbHapusCatatan,
    rbBukaModalUnduhJurnal,
    rbHapusKategoriItem,
    rbResetKategoriDefault,
    // Halaman Siswa (Catatan Wali & Ekskul + Unduh PDF + Sinkron Akses)
    loadCatatanWaliSiswa,
    loadCatatanEkskulSiswa,
    rbBukaHalamanSiswaCatatan,
    rbPilihTabCatatanSiswa,
    rbFilterCatatanSiswa,
    rbResetFilterCatatanSiswa,
    rbBukaModalUnduhPdfSiswa,
    rbSinkronAksesRombel,
    sinkronKelasTemaRombel
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRombelPro);
  } else {
    initRombelPro();
  }
})(window);