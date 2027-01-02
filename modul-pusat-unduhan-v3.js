/**
 * ============================================================================
 * MODUL PUSAT UNDUHAN PRO v3.0 - SI IPIN (SMPN 3 NGULING)
 * Fitur Lengkap & Sinkronisasi Global:
 * 1. Sinkronisasi Global (PDF & ExcelJS):
 *    - Logo Kop Surat Pemda & Sekolah otomatis mengikuti Tata Naskah (PNG Canvas Base64)
 *    - Warna Nama Siswa otomatis mengikuti Pengaturan Warna Rombongan Belajar (10 Palet)
 *    - Besar/Kecil Huruf Nama Siswa & Orang Tua mengikuti Modul Siswa (asli / upper / title)
 *    - Anti-Turun Baris (Single Line): shrinkToFit di Excel & auto-shrink font di PDF
 *    - Wajib 1 Halaman F4 (Auto-Fit) untuk seluruh format (Portrait & Landscape, dengan/tanpa Kop & TTD)
 *    - Profil & Jabatan Kepala Sekolah (Definitif/Plt/Plh) otomatis dari Profil Admin
 * 2. Kategori Absensi & Daftar Nama (Kelas, Ekstrakurikuler, Guru Wali):
 *    - Daftar Nama: Format resmi 13 kolom (A-M) persis DAFTAR NAMA KELAS.xlsx + Rekap L/P/Total
 *    - Daftar Absensi: Pilihan 1–31 kolom tanggal kosong, F4 Landscape 1 halaman + TTD otomatis
 * 3. Kategori Daftar Hadir:
 *    - Daftar Hadir Wali Murid: F4 Portrait 1 halaman + Opsi Nama Ortu (Otomatis / Kosongan) + Zigzag
 *    - Daftar Hadir Guru, Tenaga Kependidikan & Tamu: Filter Semua/ASN/PNS/PPPK/THL + Tamu 1–40 baris, F4 Portrait 1 halaman
 *    - Penerimaan & Pengembalian Rapor: F4 Portrait 1 halaman + Semester/Tapel Profil Admin
 * 4. Kategori Penilaian & Jurnal:
 *    - Daftar Nilai: Portrait (1–12 kolom SF) & Landscape (1–20 kolom SF), F4 wajib 1 halaman + TTD otomatis
 *    - Jurnal Guru Wali: F4 Landscape 1 halaman/siswa, 1–20 baris isian, Kop/Identitas/TTD/Tempat & Tanggal fleksibel
 * ============================================================================
 */
(function (global) {
  'use strict';

  // ==========================================================================
  // 1. STATE, KONSTANTA SINKRONISASI MODUL SISWA & ROMBONGAN BELAJAR
  // ==========================================================================
  const STORAGE_CASE_KEY = 'siipin_siswa_case_mode';
  const STORAGE_COLOR_CFG_KEY = 'siipin_rombel_status_color_cfg_v1';

  // Singkatan/Romawi yang dipertahankan kapital saat mode "Besar Di Awal Kata" (sinkron modul siswa.js)
  const SINGKATAN_TETAP = new Set([
    'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII',
    'RT', 'RW', 'SD', 'SDN', 'SDI', 'MI', 'MIS', 'MIN', 'SMP', 'SMPN', 'MTS',
    'SMA', 'SMAN', 'SMK', 'MA', 'PAUD', 'TK', 'RA', 'KB', 'PKBM',
    'PNS', 'PPPK', 'TNI', 'POLRI', 'BUMN', 'BUMD', 'THL', 'ASN',
    'KIP', 'KPS', 'KKS', 'PIP', 'PKH', 'BPJS', 'KTP', 'KK', 'NIK', 'NIS', 'NISN',
    'WNI', 'WNA', 'TBC', 'FC', 'S1', 'S2', 'S3', 'D1', 'D2', 'D3', 'D4',
    'BRI', 'BNI', 'BCA', 'BSI', 'BTN', 'SKHUN', 'STTB', 'SKL', 'UN', 'TB', 'BB', 'LK'
  ]);

  // Palet 10 warna siswa (sinkron penuh Modul Rombongan Belajar V3.js)
  const COLOR_PALETTE_SISWA = {
    hitam:   { key: 'hitam',   label: 'Hitam',           hex: '#0f172a', rgbPdf: [0, 0, 0],       argbExcel: 'FF000000' },
    biru:    { key: 'biru',    label: 'Biru',            hex: '#1d4ed8', rgbPdf: [29, 78, 216],   argbExcel: 'FF1D4ED8' },
    hijau:   { key: 'hijau',   label: 'Hijau',           hex: '#15803d', rgbPdf: [21, 128, 61],   argbExcel: 'FF15803D' },
    navy:    { key: 'navy',    label: 'Biru Tua (Navy)', hex: '#1e3a8a', rgbPdf: [30, 58, 138],   argbExcel: 'FF1E3A8A' },
    tosca:   { key: 'tosca',   label: 'Tosca (Teal)',    hex: '#0f766e', rgbPdf: [15, 118, 110],  argbExcel: 'FF0F766E' },
    merah:   { key: 'merah',   label: 'Merah',           hex: '#b91c1c', rgbPdf: [185, 28, 28],   argbExcel: 'FFB91C1C' },
    ungu:    { key: 'ungu',    label: 'Ungu',            hex: '#6d28d9', rgbPdf: [109, 40, 217],  argbExcel: 'FF6D28D9' },
    oranye:  { key: 'oranye',  label: 'Oranye',          hex: '#c2410c', rgbPdf: [194, 65, 12],   argbExcel: 'FFC2410C' },
    magenta: { key: 'magenta', label: 'Magenta',         hex: '#be185d', rgbPdf: [190, 24, 93],   argbExcel: 'FFBE185D' },
    coklat:  { key: 'coklat',  label: 'Coklat',          hex: '#78350f', rgbPdf: [120, 53, 15],   argbExcel: 'FF78350F' }
  };

  const PU = {
    data: null,
    loading: false,
    warnaConfig: {
      smpPalette: COLOR_PALETTE_SISWA.hitam,
      pondokPalette: COLOR_PALETTE_SISWA.hijau,
      smpText: COLOR_PALETTE_SISWA.hitam.hex,
      pondokText: COLOR_PALETTE_SISWA.hijau.hex,
      pondokBg: '#dcfce7',
      smpBg: '#f1f5f9',
      pakaiBgExcel: false,
      sumber: 'Default (SMP Hitam, Pondok Hijau)'
    },
    imgCache: {}
  };

  const HARI_INDO = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const BULAN_INDO = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  // ==========================================================================
  // 2. UTILITAS UMUM, FORMAT HURUF SISWA, PENGURUTAN KELAS NATURAL & PROFIL
  // ==========================================================================
  function str(v) {
    return (v === undefined || v === null) ? '' : String(v).trim();
  }

  function escHtml(v) {
    return str(v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCaseModeSiswa() {
    try {
      const m = localStorage.getItem(STORAGE_CASE_KEY);
      if (m === 'upper' || m === 'title' || m === 'asli') return m;
    } catch (_) {}
    return 'asli';
  }

  function getLabelCaseModeSiswa() {
    const m = getCaseModeSiswa();
    if (m === 'upper') return 'KAPITAL SEMUA';
    if (m === 'title') return 'Awal Kata Besar';
    return 'Asli Database';
  }

  function formatTeksModeSiswa(teks) {
    const s = str(teks);
    const m = getCaseModeSiswa();
    if (!s || m === 'asli') return s;
    if (m === 'upper') return s.toUpperCase();
    if (m === 'title') {
      return s.toLowerCase().split(/(\s+|\/|-|,|\.|;|\(|\))/).map(token => {
        if (!token || /^[\s\/\-,.;()\d]+$/.test(token)) return token;
        const up = token.toUpperCase();
        if (up === 'MTS') return 'MTs';
        if (SINGKATAN_TETAP.has(up)) return up;
        return token.charAt(0).toUpperCase() + token.slice(1);
      }).join('');
    }
    return s;
  }

  function formatNisnNis(s) {
    const nisn = str(s && s.nisn);
    const nis = str(s && s.nis);
    const parts = [nisn, nis].filter(x => x && x !== '-');
    return parts.length ? parts.join(' / ') : '-';
  }

  function formatJabatanKepsek(statusRaw, namaSekolah) {
    const sek = str(namaSekolah) || 'SMPN 3 Nguling';
    const up = str(statusRaw).toUpperCase();
    if (up.includes('PLT')) return `Plt. Kepala ${sek},`;
    if (up.includes('PLH')) return `Plh. Kepala ${sek},`;
    return `Kepala ${sek},`;
  }

  function parseKelasKey(namaKelas) {
    const s = str(namaKelas).toUpperCase();
    const romanMap = {
      'I': 1, 'II': 2, 'III': 3, 'IV': 4, 'V': 5, 'VI': 6,
      'VII': 7, 'VIII': 8, 'IX': 9, 'X': 10, 'XI': 11, 'XII': 12
    };
    const m = s.match(/^(VIII|VII|IX|XII|XI|VI|IV|III|II|I|V|X|\d+)\s*[-./]?\s*(.*)$/);
    if (m) {
      const tingkat = romanMap[m[1]] || parseInt(m[1], 10) || 99;
      return { tingkat, rombel: (m[2] || '').trim(), raw: s };
    }
    return { tingkat: 99, rombel: s, raw: s };
  }

  function compareKelasNatural(a, b) {
    const ka = parseKelasKey(a);
    const kb = parseKelasKey(b);
    if (ka.tingkat !== kb.tingkat) return ka.tingkat - kb.tingkat;
    return ka.rombel.localeCompare(kb.rombel, 'id', { numeric: true, sensitivity: 'base' });
  }

  function getTingkatDariKelas(namaKelas) {
    const k = parseKelasKey(namaKelas);
    if (k.tingkat === 7) return 'VII';
    if (k.tingkat === 8) return 'VIII';
    if (k.tingkat === 9) return 'IX';
    return '';
  }

  function formatTanggalLengkap(isoDate) {
    const s = str(isoDate);
    if (!s) return '................................................';
    const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (!m) return s;
    const d = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
    if (isNaN(d.getTime())) return s;
    return `${HARI_INDO[d.getDay()]}, ${d.getDate()} ${BULAN_INDO[d.getMonth()]} ${d.getFullYear()}`;
  }

  function getKotaDariNaskah(naskah, profil) {
    if (profil && str(profil.kota)) return str(profil.kota);
    const teks = `${str(naskah && naskah.baris1)} ${str(naskah && naskah.baris4)}`.toLowerCase();
    if (teks.includes('pasuruan')) return 'Pasuruan';
    if (teks.includes('nguling')) return 'Nguling';
    const mKab = `${str(naskah && naskah.baris4)} ${str(naskah && naskah.baris1)}`.match(/(?:KABUPATEN|KOTA)\s+([A-Z\s]+)/i);
    if (mKab) {
      return mKab[1].trim().split(/\s+/).slice(0, 2)
        .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
    }
    return 'Pasuruan';
  }

  function hexToRgb(hex) {
    let h = str(hex).replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return [0, 0, 0];
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16)
    ];
  }

  function hexToArgb(hex) {
    let h = str(hex).replace('#', '').toUpperCase();
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    if (!/^[0-9A-F]{6}$/.test(h)) return 'FF000000';
    return 'FF' + h;
  }

  function isValidHex(c) {
    return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(str(c));
  }

  function sanitizeFilename(name) {
    return str(name).replace(/[^a-zA-Z0-9_\-]/g, '_').replace(/_+/g, '_');
  }

  function getModalSafe(id) {
    const el = document.getElementById(id);
    return (el && typeof bootstrap !== 'undefined') ? bootstrap.Modal.getOrCreateInstance(el) : null;
  }

  // ==========================================================================
  // 3. DETEKSI & SINKRONISASI WARNA NAMA SISWA (MODUL ROMBONGAN BELAJAR V3)
  // ==========================================================================
  function buatMetaDariHex(hex) {
    return {
      key: 'custom',
      hex,
      rgbPdf: hexToRgb(hex),
      argbExcel: hexToArgb(hex)
    };
  }

  function terapkanObjekPaletteRombel(obj, labelSumber) {
    if (!obj || typeof obj !== 'object') return false;
    let found = false;
    if (obj.smpNama && COLOR_PALETTE_SISWA[obj.smpNama]) {
      PU.warnaConfig.smpPalette = COLOR_PALETTE_SISWA[obj.smpNama];
      PU.warnaConfig.smpText = PU.warnaConfig.smpPalette.hex;
      found = true;
    }
    if (obj.pondokNama && COLOR_PALETTE_SISWA[obj.pondokNama]) {
      PU.warnaConfig.pondokPalette = COLOR_PALETTE_SISWA[obj.pondokNama];
      PU.warnaConfig.pondokText = PU.warnaConfig.pondokPalette.hex;
      found = true;
    }
    if (found) PU.warnaConfig.sumber = labelSumber;
    return found;
  }

  function ekstrakWarnaDariObjek(obj, labelSumber) {
    if (!obj || typeof obj !== 'object') return false;
    if (terapkanObjekPaletteRombel(obj, labelSumber)) return true;

    let found = false;
    const calonPondok =
      obj.warnaPondok || obj.warnaSiswaPondok || obj.warnaTeksPondok ||
      obj.colorPondok || obj.textPondok || obj.pondokText || obj.pondok;
    const calonSmp =
      obj.warnaSmp || obj.warnaSMP || obj.warnaSiswaSmp || obj.warnaSiswaSMP ||
      obj.warnaTeksSmp || obj.colorSmp || obj.textSmp || obj.smpText || obj.smp;

    if (isValidHex(calonPondok)) {
      PU.warnaConfig.pondokText = calonPondok;
      PU.warnaConfig.pondokPalette = buatMetaDariHex(calonPondok);
      found = true;
    }
    if (isValidHex(calonSmp)) {
      PU.warnaConfig.smpText = calonSmp;
      PU.warnaConfig.smpPalette = buatMetaDariHex(calonSmp);
      found = true;
    }
    if (found) PU.warnaConfig.sumber = labelSumber;
    return found;
  }

  function syncWarnaDariLocalLive() {
    try {
      const raw = localStorage.getItem(STORAGE_COLOR_CFG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (terapkanObjekPaletteRombel(parsed, 'Rombongan Belajar (LocalStorage)')) {
          return true;
        }
      }
    } catch (_) {}
    return false;
  }

  async function muatPengaturanWarnaDariDataKelas(db, COL, dataKelasDocs) {
    // Reset default sama persis dengan Modul Rombongan Belajar V3 (SMP Hitam, Pondok Hijau)
    PU.warnaConfig = {
      smpPalette: COLOR_PALETTE_SISWA.hitam,
      pondokPalette: COLOR_PALETTE_SISWA.hijau,
      smpText: COLOR_PALETTE_SISWA.hitam.hex,
      pondokText: COLOR_PALETTE_SISWA.hijau.hex,
      pondokBg: '#dcfce7',
      smpBg: '#f1f5f9',
      pakaiBgExcel: false,
      sumber: 'Default Rombel (SMP Hitam, Pondok Hijau)'
    };

    // 1. Prioritas utama: localStorage Modul Rombongan Belajar V3 (selalu paling terbaru di browser)
    if (syncWarnaDariLocalLive()) return;

    // 2. Prioritas kedua: Firestore pengaturan/warna_status_siswa_rombel
    const colPengaturan = (COL && COL.PENGATURAN) ? COL.PENGATURAN : 'pengaturan';
    if (db) {
      try {
        const snapRombel = await db.collection(colPengaturan).doc('warna_status_siswa_rombel').get();
        if (snapRombel.exists && terapkanObjekPaletteRombel(snapRombel.data(), 'Rombongan Belajar (Firestore)')) {
          return;
        }
      } catch (_) {}
    }

    // 3. Fallback variabel global / dokumen pengaturan lain / localStorage lama
    const globalCandidates = [
      global.pengaturanWarnaSiswa,
      global.warnaSiswaConfig,
      global.configWarnaKelas,
      global.warnaNamaSiswa
    ];
    for (const cand of globalCandidates) {
      if (ekstrakWarnaDariObjek(cand, 'Pengaturan Data Kelas (Memori)')) return;
    }

    if (db) {
      const docNames = ['warna_siswa', 'warna_kelas', 'kelas_warna', 'kelas', 'tampilan'];
      for (const dn of docNames) {
        try {
          const snap = await db.collection(colPengaturan).doc(dn).get();
          if (snap.exists) {
            const d = snap.data();
            if (ekstrakWarnaDariObjek(d, `Pengaturan Data Kelas (Firestore: ${dn})`)) return;
            if (d && d.warnaSiswa && ekstrakWarnaDariObjek(d.warnaSiswa, `Pengaturan Data Kelas (Firestore: ${dn})`)) return;
          }
        } catch (_) {}
      }
    }

    if (Array.isArray(dataKelasDocs)) {
      for (const kDoc of dataKelasDocs) {
        if (ekstrakWarnaDariObjek(kDoc, 'Pengaturan Data Kelas (Dokumen Kelas)')) return;
      }
    }

    const lsKeys = [
      'siipin_warna_siswa', 'pengaturanWarnaSiswa', 'warnaSiswaKelas',
      'siipin_warna_kelas', 'warnaNamaSiswa', 'dataKelasWarna'
    ];
    for (const key of lsKeys) {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (ekstrakWarnaDariObjek(parsed, `Pengaturan Data Kelas (Local: ${key})`)) return;
      } catch (_) {}
    }
  }

  function getWarnaMetaSiswa(siswa, kelasObj) {
    // Selalu cek update lokal secara live sebelum mengekspor
    syncWarnaDariLocalLive();
    const isPondok = str(siswa && siswa.status).toUpperCase().includes('PONDOK');
    if (kelasObj) {
      const overrideHex = isPondok
        ? (kelasObj.warnaPondok || kelasObj.warnaSiswaPondok)
        : (kelasObj.warnaSmp || kelasObj.warnaSiswaSmp);
      if (isValidHex(overrideHex)) return buatMetaDariHex(overrideHex);
    }
    return isPondok
      ? (PU.warnaConfig.pondokPalette || COLOR_PALETTE_SISWA.hijau)
      : (PU.warnaConfig.smpPalette || COLOR_PALETTE_SISWA.hitam);
  }

  function getWarnaNamaSiswa(siswa, kelasObj) {
    return getWarnaMetaSiswa(siswa, kelasObj).hex;
  }

  // ==========================================================================
  // 4. INJEKSI CSS ADAPTIF (TEMA TERANG & TEMA RAMADHAN BERANDA ADMIN)
  // ==========================================================================
  function injectStylesPusatUnduhan() {
    if (document.getElementById('style-modul-pusat-unduhan')) return;
    const style = document.createElement('style');
    style.id = 'style-modul-pusat-unduhan';
    style.textContent = `
      /* ===== BASE: TEMA TERANG (MENGIKUTI BERANDA ADMIN) ===== */
      #halamanPusatUnduhan {
        --pu-surface: var(--siipin-surface, #ffffff);
        --pu-surface-soft: #f8fafc;
        --pu-border: #e6ecf5;
        --pu-text: #1e293b;
        --pu-muted: #64748b;
        --pu-hero-bg: linear-gradient(135deg, #3b5bdb 0%, #1d4ed8 100%);
        --pu-accent-abs: #10b981;
        --pu-accent-hadir: #f59e0b;
        --pu-accent-nilai: #6366f1;
        --pu-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
        --pu-shadow-hover: 0 14px 28px rgba(15, 23, 42, 0.11);
      }

      /* ===== ADAPTIF: TEMA RAMADHAN (MENGIKUTI BERANDA ADMIN) ===== */
      body.theme-ramadhan #halamanPusatUnduhan,
      body.ramadhan-theme #halamanPusatUnduhan,
      body.tema-ramadhan #halamanPusatUnduhan,
      body.ramadhan #halamanPusatUnduhan,
      body[data-theme="ramadhan"] #halamanPusatUnduhan,
      html[data-theme="ramadhan"] #halamanPusatUnduhan {
        --pu-surface: #0f2f28;
        --pu-surface-soft: #133b32;
        --pu-border: rgba(245, 197, 66, 0.28);
        --pu-text: #f8fafc;
        --pu-muted: #cbd5e1;
        --pu-hero-bg: linear-gradient(135deg, #064e3b 0%, #065f46 55%, #0f766e 100%);
        --pu-accent-abs: #34d399;
        --pu-accent-hadir: #fbbf24;
        --pu-accent-nilai: #38bdf8;
        --pu-shadow: 0 8px 22px rgba(0, 0, 0, 0.28);
        --pu-shadow-hover: 0 14px 30px rgba(245, 197, 66, 0.18);
      }

      .pu-hero-banner {
        background: var(--pu-hero-bg);
        color: #ffffff;
        border-radius: 18px;
        padding: 20px 24px;
        box-shadow: var(--pu-shadow);
        margin-bottom: 22px;
        position: relative;
        overflow: hidden;
      }

      body.theme-ramadhan .pu-hero-banner,
      body.ramadhan-theme .pu-hero-banner,
      body.tema-ramadhan .pu-hero-banner,
      body.ramadhan .pu-hero-banner,
      body[data-theme="ramadhan"] .pu-hero-banner,
      html[data-theme="ramadhan"] .pu-hero-banner {
        border: 1px solid rgba(251, 191, 36, 0.45);
      }

      .pu-section-card {
        background: var(--pu-surface);
        border: 1px solid var(--pu-border);
        border-radius: 18px;
        box-shadow: var(--pu-shadow);
        margin-bottom: 22px;
        overflow: hidden;
      }

      .pu-section-header {
        background: var(--pu-surface);
        border-bottom: 1px solid var(--pu-border);
        padding: 16px 22px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
      }

      .pu-section-header h5 {
        margin: 0;
        font-weight: 700;
        color: var(--pu-text);
      }

      .pu-tile-card {
        background: var(--pu-surface-soft);
        border: 1px solid var(--pu-border);
        border-radius: 16px;
        padding: 22px 18px;
        height: 100%;
        text-align: center;
        cursor: pointer;
        transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
        position: relative;
      }

      .pu-tile-card:hover {
        transform: translateY(-5px);
        box-shadow: var(--pu-shadow-hover);
        border-color: var(--pu-accent-abs);
      }

      .pu-tile-card h6 {
        color: var(--pu-text);
        font-weight: 700;
        margin-bottom: 6px;
      }

      .pu-tile-card p {
        color: var(--pu-muted);
        font-size: 0.82rem;
        margin-bottom: 10px;
      }

      .pu-tile-icon {
        width: 62px;
        height: 62px;
        border-radius: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 14px auto;
        color: #ffffff;
        font-size: 1.65rem;
        box-shadow: 0 6px 14px rgba(0, 0, 0, 0.12);
      }

      .pu-chip-badge {
        display: inline-block;
        font-size: 0.72rem;
        font-weight: 600;
        padding: 3px 10px;
        border-radius: 999px;
        background: rgba(59, 91, 219, 0.1);
        color: #3b5bdb;
      }

      body.theme-ramadhan .pu-chip-badge,
      body.ramadhan-theme .pu-chip-badge,
      body.tema-ramadhan .pu-chip-badge,
      body.ramadhan .pu-chip-badge,
      body[data-theme="ramadhan"] .pu-chip-badge,
      html[data-theme="ramadhan"] .pu-chip-badge {
        background: rgba(251, 191, 36, 0.18);
        color: #fde68a;
        border: 1px solid rgba(251, 191, 36, 0.35);
      }

      .pu-warna-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.76rem;
        font-weight: 600;
        background: rgba(255, 255, 255, 0.16);
        color: #ffffff;
      }

      .pu-color-dot {
        width: 11px;
        height: 11px;
        border-radius: 50%;
        display: inline-block;
        border: 1.5px solid #ffffff;
      }

      /* Modal adaptif untuk tema Ramadhan */
      body.theme-ramadhan .pu-modal .modal-content,
      body.ramadhan-theme .pu-modal .modal-content,
      body.tema-ramadhan .pu-modal .modal-content,
      body.ramadhan .pu-modal .modal-content,
      body[data-theme="ramadhan"] .pu-modal .modal-content,
      html[data-theme="ramadhan"] .pu-modal .modal-content {
        background-color: #0f2f28;
        color: #f8fafc;
        border: 1px solid rgba(251, 191, 36, 0.38);
      }

      body.theme-ramadhan .pu-modal .form-control,
      body.theme-ramadhan .pu-modal .form-select,
      body.ramadhan-theme .pu-modal .form-control,
      body.ramadhan-theme .pu-modal .form-select,
      body.tema-ramadhan .pu-modal .form-control,
      body.tema-ramadhan .pu-modal .form-select,
      body[data-theme="ramadhan"] .pu-modal .form-control,
      body[data-theme="ramadhan"] .pu-modal .form-select,
      html[data-theme="ramadhan"] .pu-modal .form-control,
      html[data-theme="ramadhan"] .pu-modal .form-select {
        background-color: #133b32;
        color: #f8fafc;
        border-color: rgba(251, 191, 36, 0.32);
      }

      body.theme-ramadhan .pu-modal .text-muted,
      body.ramadhan-theme .pu-modal .text-muted,
      body.tema-ramadhan .pu-modal .text-muted,
      body[data-theme="ramadhan"] .pu-modal .text-muted,
      html[data-theme="ramadhan"] .pu-modal .text-muted {
        color: #cbd5e1 !important;
      }

      .pu-option-box {
        background: rgba(15, 23, 42, 0.03);
        border: 1px dashed rgba(100, 116, 139, 0.35);
        border-radius: 12px;
        padding: 12px 14px;
      }

      .pu-preview-strip {
        background: rgba(13, 110, 253, 0.08);
        border: 1px solid rgba(13, 110, 253, 0.25);
        color: #0d6efd;
        border-radius: 8px;
        padding: 6px 10px;
        font-size: 0.82rem;
        font-weight: 600;
      }

      body.theme-ramadhan .pu-preview-strip,
      body.ramadhan-theme .pu-preview-strip,
      body.tema-ramadhan .pu-preview-strip,
      body.ramadhan .pu-preview-strip,
      body[data-theme="ramadhan"] .pu-preview-strip,
      html[data-theme="ramadhan"] .pu-preview-strip {
        background: rgba(251, 191, 36, 0.14);
        border-color: rgba(251, 191, 36, 0.35);
        color: #fde68a;
      }
    `;
    document.head.appendChild(style);
  }

  // ==========================================================================
  // 5. RENDER ULANG HALAMAN PUSAT UNDUHAN & MODAL-MODALNYA
  // ==========================================================================
  function renderHalamanPusatUnduhanHTML() {
    const container = document.getElementById('halamanPusatUnduhan');
    if (!container) return;

    container.innerHTML = `
      <div class="pu-hero-banner">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div class="d-flex align-items-center gap-3">
            <div class="rounded-circle d-flex align-items-center justify-content-center" style="width:54px;height:54px;background:rgba(255,255,255,0.2);flex-shrink:0;">
              <i class="fas fa-cloud-download-alt fa-lg text-white"></i>
            </div>
            <div>
              <h3 class="mb-1 fw-bold text-white">Pusat Unduhan Dokumen</h3>
              <div class="small" style="opacity:0.9;">
                Unduh otomatis format PDF (F4) &amp; Excel resmi sekolah dengan Kop Surat Tata Naskah &amp; Warna Siswa dari Data Kelas.
              </div>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2 align-items-center" id="pu-badge-warna-aktif">
            <span class="pu-warna-pill"><i class="fas fa-palette"></i> Sinkron Warna Data Kelas...</span>
          </div>
        </div>
      </div>

      <!-- KATEGORI 1: ABSENSI & DAFTAR NAMA -->
      <div class="pu-section-card">
        <div class="pu-section-header">
          <h5><i class="fas fa-clipboard-list text-success me-2"></i>1. Kategori Absensi &amp; Daftar Nama</h5>
          <span class="pu-chip-badge">Daftar Nama &amp; Daftar Absensi (F4 Landscape)</span>
        </div>
        <div class="p-4">
          <div class="row g-4">
            <div class="col-12 col-md-4">
              <div class="pu-tile-card" onclick="bukaModalAbsensi('kelas')">
                <div class="pu-tile-icon bg-grad-green"><i class="fas fa-chalkboard-teacher"></i></div>
                <h6>Absensi Kelas</h6>
                <p>Cetak Daftar Nama Siswa (tanpa TTD) atau Daftar Kehadiran Murid F4 Landscape per rombel urut VII–IX.</p>
                <span class="pu-chip-badge">PDF &amp; Excel</span>
              </div>
            </div>
            <div class="col-12 col-md-4">
              <div class="pu-tile-card" onclick="bukaModalAbsensi('ekskul')">
                <div class="pu-tile-icon bg-grad-teal"><i class="fas fa-running"></i></div>
                <h6>Absensi Ekstrakurikuler</h6>
                <p>Cetak Daftar Nama Anggota atau Daftar Absensi Ekstrakurikuler dengan pembina otomatis/kosongan.</p>
                <span class="pu-chip-badge">PDF &amp; Excel</span>
              </div>
            </div>
            <div class="col-12 col-md-4">
              <div class="pu-tile-card" onclick="bukaModalAbsensi('wali')">
                <div class="pu-tile-icon bg-grad-emerald"><i class="fas fa-user-tie"></i></div>
                <h6>Absensi Guru Wali</h6>
                <p>Cetak Daftar Nama Bimbingan atau Daftar Absensi Guru Wali dengan Kop &amp; TTD fleksibel.</p>
                <span class="pu-chip-badge">PDF &amp; Excel</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- KATEGORI 2: DAFTAR HADIR -->
      <div class="pu-section-card">
        <div class="pu-section-header">
          <h5><i class="fas fa-users text-warning me-2"></i>2. Kategori Daftar Hadir</h5>
          <span class="pu-chip-badge">Wali Murid, Guru/Tendik/Tamu &amp; Rapor</span>
        </div>
        <div class="p-4">
          <div class="row g-4">
            <div class="col-12 col-md-4">
              <div class="pu-tile-card" onclick="bukaModalDaftarHadir('rapat-wali')">
                <div class="pu-tile-icon bg-grad-amber"><i class="fas fa-handshake"></i></div>
                <h6>Daftar Hadir Wali Murid</h6>
                <p>Judul acara custom ("Dalam Rangka..."), pilih Hari/Tanggal sendiri, kolom Nama Ortu/Wali &amp; Tanda Tangan nomor zigzag.</p>
                <span class="pu-chip-badge">PDF &amp; Excel</span>
              </div>
            </div>
            <div class="col-12 col-md-4">
              <div class="pu-tile-card" onclick="bukaModalDaftarHadir('guru-tendik-tamu')">
                <div class="pu-tile-icon bg-grad-teal"><i class="fas fa-user-check"></i></div>
                <h6>Daftar Hadir Guru, Tendik &amp; Tamu</h6>
                <p>Rapat Dewan Guru, Tenaga Kependidikan (filter Semua/ASN/PNS/PPPK/THL) &amp; Daftar Hadir Tamu (1–40 baris) pas 1 halaman F4.</p>
                <span class="pu-chip-badge">PDF &amp; Excel</span>
              </div>
            </div>
            <div class="col-12 col-md-4">
              <div class="pu-tile-card" onclick="bukaModalDaftarHadir('rapor')">
                <div class="pu-tile-icon bg-grad-orange"><i class="fas fa-book-open"></i></div>
                <h6>Penerimaan &amp; Pengembalian Rapor</h6>
                <p>Kelanjutan judul bebas, Semester &amp; Tahun Pelajaran otomatis dari Profil Admin, tabel Serah &amp; Terima Rapor lengkap.</p>
                <span class="pu-chip-badge">PDF &amp; Excel</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- KATEGORI 3: PENILAIAN & JURNAL -->
      <div class="pu-section-card mb-5">
        <div class="pu-section-header">
          <h5><i class="fas fa-file-signature text-primary me-2"></i>3. Kategori Penilaian &amp; Jurnal</h5>
          <span class="pu-chip-badge">Daftar Nilai Resmi &amp; Jurnal Guru Wali</span>
        </div>
        <div class="p-4">
          <div class="row g-4">
            <div class="col-12 col-md-6">
              <div class="pu-tile-card" onclick="bukaModalPenilaianUnduh()">
                <div class="pu-tile-icon bg-grad-indigo"><i class="fas fa-table"></i></div>
                <h6>Daftar Nilai Siswa</h6>
                <p>Format Daftar Nilai (Sumatif/Formatif, STS, SAS, NR) per kelas dengan pilihan Kop, Mapel, dan Guru Pengampu otomatis/kosongan.</p>
                <span class="pu-chip-badge">PDF &amp; Excel</span>
              </div>
            </div>
            <div class="col-12 col-md-6">
              <div class="pu-tile-card" onclick="bukaModalJurnalGuruWali()">
                <div class="pu-tile-icon bg-grad-emerald"><i class="fas fa-book-reader"></i></div>
                <h6>Jurnal Guru Wali</h6>
                <p>Jurnal Catatan Guru Wali F4 Landscape (1 halaman per siswa), pilihan 1–20 baris isian, Kop, Identitas, Tempat/Tanggal &amp; TTD fleksibel.</p>
                <span class="pu-chip-badge">PDF &amp; Excel</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function buildOptionsAngka(minVal, maxVal, defaultVal, suffixFn) {
    let html = '';
    for (let i = minVal; i <= maxVal; i++) {
      const extra = typeof suffixFn === 'function' ? suffixFn(i) : '';
      html += `<option value="${i}"${i === defaultVal ? ' selected' : ''}>${i} Kolom${extra ? ' ' + extra : ''}</option>`;
    }
    return html;
  }

  function injectModalsPusatUnduhan() {
    ['modalUnduhAbsensi', 'modalDaftarHadir', 'modalUnduhPenilaian', 'modalUnduhJurnalGuruWali'].forEach(id => {
      const old = document.getElementById(id);
      if (old) old.remove();
    });
    const oldWrap = document.getElementById('pu-modals-container');
    if (oldWrap) oldWrap.remove();

    const opsiKolomAbsensi = buildOptionsAngka(1, 31, 24, (n) => {
      if (n === 20) return '(Sangat Lebar)';
      if (n === 24) return '(Standar Lega)';
      if (n === 31) return '(1 Bulan Penuh)';
      return '';
    });

    const wrap = document.createElement('div');
    wrap.id = 'pu-modals-container';
    wrap.innerHTML = `
      <!-- ================= MODAL 1: UNDUH ABSENSI & DAFTAR NAMA ================= -->
      <div class="modal fade pu-modal" id="modalUnduhAbsensi" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-scrollable">
          <div class="modal-content rounded-4 border-0 shadow-lg">
            <div class="modal-header bg-success text-white">
              <h5 class="modal-title fw-bold" id="modalUnduhAbsensiTitle"><i class="fas fa-clipboard-list me-2"></i>Unduh Absensi</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
              <input type="hidden" id="pu-abs-jenis" value="kelas">

              <div id="pu-abs-loading" class="alert alert-info py-2 small" style="display:none;">
                <i class="fas fa-spinner fa-spin me-2"></i>Memuat data terbaru dari Cloud Firestore...
              </div>

              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label fw-bold">Jenis Format Dokumen</label>
                  <select class="form-select" id="pu-abs-format" onchange="onChangeModeDokumenAbsensi()">
                    <option value="absensi">Daftar Absensi Siswa (Landscape F4 - Wajib 1 Halaman)</option>
                    <option value="daftar-nama">Daftar Nama Siswa (Portrait F4 - 13 Kolom Resmi)</option>
                  </select>
                </div>

                <div class="col-md-6">
                  <label class="form-label fw-bold">Kop Surat (Tata Naskah)</label>
                  <select class="form-select" id="pu-abs-kop">
                    <option value="ya">Gunakan Kop Surat Sekolah</option>
                    <option value="tidak">Tanpa Kop Surat</option>
                  </select>
                </div>

                <div class="col-md-6">
                  <label class="form-label fw-bold">Filter Kategori Siswa</label>
                  <select class="form-select" id="pu-abs-kategori">
                    <option value="1">Semua Siswa</option>
                    <option value="2">Siswa SMP</option>
                    <option value="3">Siswa Pondok</option>
                  </select>
                  <small class="text-muted d-block mt-1" id="pu-abs-warna-info">Warna &amp; huruf siswa mengikuti Rombel &amp; Modul Siswa.</small>
                </div>

                <div class="col-md-6" id="pu-abs-div-lingkup">
                  <label class="form-label fw-bold">Ruang Lingkup</label>
                  <select class="form-select" id="pu-abs-lingkup" onchange="togglePilihanSpesifik()">
                    <option value="semua">Semua Kelas (Urut VII A – IX)</option>
                    <option value="tingkat">Berdasarkan Tingkat (VII / VIII / IX)</option>
                    <option value="kelas">Berdasarkan Kelas Tertentu</option>
                  </select>
                </div>

                <div class="col-md-12" id="pu-abs-div-spesifik" style="display:none;">
                  <label class="form-label fw-bold" id="pu-abs-label-spesifik">Pilih Spesifik</label>
                  <select class="form-select" id="pu-abs-spesifik" onchange="onChangeModeGuruAbsensi()"></select>
                </div>
              </div>

              <!-- Opsi Khusus Daftar Absensi (Tanda Tangan & Kolom Tanggal 1-31) -->
              <div id="pu-abs-opsi-ttd" class="pu-option-box mt-3">
                <div class="fw-bold small mb-2 text-success"><i class="fas fa-pen-nib me-1"></i> Pengaturan Tanda Tangan &amp; Kolom Absensi (1–31 Kolom)</div>
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label small fw-bold mb-1">Pengisian Nama Guru / Wali</label>
                    <select class="form-select form-select-sm" id="pu-abs-mode-guru" onchange="onChangeModeGuruAbsensi()">
                      <option value="kosong">Kosongan (Isi Manual Setelah Cetak)</option>
                      <option value="wali-kelas">Otomatis dari Data Kelas (Wali Kelas)</option>
                      <option value="plotting">Otomatis dari Plotting Pembelajaran (Guru Mapel)</option>
                    </select>
                  </div>

                  <div class="col-md-6" id="pu-abs-div-mapel" style="display:none;">
                    <label class="form-label small fw-bold mb-1">Pilih Mata Pelajaran (Plotting)</label>
                    <select class="form-select form-select-sm" id="pu-abs-mapel"></select>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label small fw-bold mb-1">Jumlah Kolom Tanggal Kosong (1–31)</label>
                    <select class="form-select form-select-sm" id="pu-abs-jml-kolom">
                      ${opsiKolomAbsensi}
                    </select>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label small fw-bold mb-1">Tanda Tangan Kepala Sekolah (Profil Admin)</label>
                    <input type="text" class="form-control form-control-sm" id="pu-abs-info-kepsek" readonly>
                  </div>
                </div>
              </div>
            </div>
            <div class="modal-footer d-flex justify-content-between">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
              <div class="d-flex gap-2">
                <button type="button" class="btn btn-success btn-unduh-aksi" onclick="prosesUnduhAbsensi('excel')">
                  <i class="fas fa-file-excel me-1"></i> Unduh Excel
                </button>
                <button type="button" class="btn btn-danger btn-unduh-aksi" onclick="prosesUnduhAbsensi('pdf')">
                  <i class="fas fa-file-pdf me-1"></i> Unduh PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ================= MODAL 2: DAFTAR HADIR (WALI MURID, GURU/TENDIK/TAMU & RAPOR) ================= -->
      <div class="modal fade pu-modal" id="modalDaftarHadir" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-scrollable">
          <div class="modal-content rounded-4 border-0 shadow-lg">
            <div class="modal-header bg-warning text-dark">
              <h5 class="modal-title fw-bold" id="modalDaftarHadirTitle"><i class="fas fa-users me-2"></i>Unduh Daftar Hadir</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
              <input type="hidden" id="pu-dh-jenis" value="rapat-wali">

              <!-- ===== A. PENGATURAN KHUSUS WALI MURID & PENERIMAAN RAPOR ===== -->
              <div id="pu-dh-wrap-wali-rapor">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label fw-bold">Pilih Kelas</label>
                    <select class="form-select" id="pu-dh-kelas"></select>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-bold">Kop Surat (Tata Naskah)</label>
                    <select class="form-select" id="pu-dh-kop">
                      <option value="ya">Gunakan Kop Surat Sekolah</option>
                      <option value="tidak">Tanpa Kop Surat</option>
                    </select>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-bold">Filter Kategori Siswa</label>
                    <select class="form-select" id="pu-dh-kategori">
                      <option value="1">Semua Siswa</option>
                      <option value="2">Siswa SMP</option>
                      <option value="3">Siswa Pondok</option>
                    </select>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-bold">Tanda Tangan Wali Kelas</label>
                    <select class="form-select" id="pu-dh-ttd-wali">
                      <option value="otomatis">Otomatis dari Data Kelas (Wali Kelas)</option>
                      <option value="kosong">Kosongan</option>
                      <option value="tanpa">Tanpa Blok Tanda Tangan</option>
                    </select>
                  </div>

                  <!-- Field khusus Rapat Wali Murid -->
                  <div class="col-md-12" id="pu-dh-div-mode-ortu">
                    <label class="form-label fw-bold">Kolom Nama Orang Tua / Wali Murid</label>
                    <select class="form-select" id="pu-dh-mode-ortu">
                      <option value="otomatis" selected>Otomatis Terisi dari Data Siswa (Ikuti Pengaturan Huruf Siswa)</option>
                      <option value="kosong">Kosongan (Diisi Manual oleh Orang Tua / Wali)</option>
                    </select>
                  </div>

                  <div class="col-md-7" id="pu-dh-div-acara">
                    <label class="form-label fw-bold">Dalam Rangka (Nama Acara)</label>
                    <input type="text" class="form-control" id="pu-dh-acara" placeholder="Contoh: Rapat Sosialisasi Program Sekolah &amp; Pembagian Rapor">
                  </div>
                  <div class="col-md-5" id="pu-dh-div-tanggal">
                    <label class="form-label fw-bold">Hari / Tanggal</label>
                    <input type="date" class="form-control" id="pu-dh-tanggal">
                    <small class="text-muted">Kosongkan jika ingin dicetak garis titik-titik.</small>
                  </div>

                  <!-- Field khusus Penerimaan Rapor -->
                  <div class="col-md-12" id="pu-dh-div-rapor-judul" style="display:none;">
                    <label class="form-label fw-bold">Kelanjutan Judul "DAFTAR PENERIMAAN RAPOR ..."</label>
                    <input type="text" class="form-control" id="pu-dh-rapor-lanjutan" placeholder="Contoh: TENGAH SEMESTER / SEMESTER GANJIL / KENAIKAN KELAS">
                    <small class="text-muted d-block mt-1" id="pu-dh-info-profil-rapor"></small>
                  </div>
                </div>
              </div>

              <!-- ===== B. PENGATURAN KHUSUS GURU, TENAGA KEPENDIDIKAN & TAMU ===== -->
              <div id="pu-dh-wrap-gtt" style="display:none;">
                <div class="row g-3">
                  <div class="col-md-12">
                    <label class="form-label fw-bold">Jenis Daftar Hadir</label>
                    <select class="form-select" id="pu-dh-gtt-jenis" onchange="onChangeJenisGtt()">
                      <option value="guru">Guru Saja (RAPAT DEWAN GURU)</option>
                      <option value="tendik">Tenaga Kependidikan Saja (RAPAT TENAGA KEPENDIDIKAN)</option>
                      <option value="guru-tendik">Guru dan Tenaga Kependidikan (RAPAT DEWAN GURU DAN TENAGA KEPENDIDIKAN)</option>
                      <option value="tamu">Tamu (DAFTAR HADIR TAMU — Kosongan 1–40 Baris)</option>
                    </select>
                    <div class="pu-preview-strip mt-2" id="pu-dh-gtt-preview-judul">
                      Judul Cetak: DAFTAR HADIR RAPAT DEWAN GURU
                    </div>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-bold">Kop Sekolah (Tata Naskah)</label>
                    <select class="form-select" id="pu-dh-gtt-kop">
                      <option value="ya">Ya — Gunakan Kop Surat Sekolah</option>
                      <option value="tidak">Tidak — Tanpa Kop Surat</option>
                    </select>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-bold">Tanda Tangan Kepala Sekolah</label>
                    <select class="form-select" id="pu-dh-gtt-ttd-ks">
                      <option value="ya">Ya — Tampilkan TTD Kepala Sekolah</option>
                      <option value="tidak">Tidak — Tanpa TTD Kepala Sekolah</option>
                    </select>
                    <small class="text-muted d-block mt-1" id="pu-dh-gtt-info-ks"></small>
                  </div>

                  <!-- Filter Status Peserta (khusus Guru / Tendik / Keduanya) -->
                  <div class="col-md-12" id="pu-dh-gtt-div-status">
                    <label class="form-label fw-bold">Filter Peserta (Status Kepegawaian)</label>
                    <select class="form-select" id="pu-dh-gtt-status" onchange="updateInfoPesertaGtt()">
                      <option value="semua">Semuanya (PNS, PPPK, THL &amp; Lainnya)</option>
                      <option value="asn">ASN (PNS dan PPPK)</option>
                      <option value="pns">PNS Saja</option>
                      <option value="pppk">PPPK Saja</option>
                      <option value="thl">THL Saja</option>
                    </select>
                    <small class="text-success fw-semibold d-block mt-1" id="pu-dh-gtt-info-peserta"></small>
                  </div>

                  <!-- Pilihan Jumlah Baris (khusus Tamu: 1 - 40) -->
                  <div class="col-md-12" id="pu-dh-gtt-div-baris-tamu" style="display:none;">
                    <label class="form-label fw-bold">Jumlah Baris Tabel Tamu (Otomatis Pas 1 Halaman F4)</label>
                    <select class="form-select" id="pu-dh-gtt-baris-tamu">
                      ${Array.from({ length: 40 }, (_, i) => {
                        const n = i + 1;
                        return `<option value="${n}"${n === 25 ? ' selected' : ''}>${n} Baris${n === 25 ? ' (Standar Lega)' : ''}</option>`;
                      }).join('')}
                    </select>
                    <small class="text-muted d-block mt-1" id="pu-dh-gtt-info-lembaga"></small>
                  </div>

                  <div class="col-md-12">
                    <label class="form-label fw-bold">Dalam Rangka (Isi Sendiri)</label>
                    <input type="text" class="form-control" id="pu-dh-gtt-acara" placeholder="Contoh: Rapat Pembagian Tugas Semester Genap / Kunjungan Kerja">
                    <small class="text-muted">Kosongkan jika ingin dicetak garis titik-titik.</small>
                  </div>

                  <!-- Semester & Tahun Pelajaran (khusus Guru / Tendik / Keduanya — isi sendiri, default Profil Admin) -->
                  <div class="col-md-6" id="pu-dh-gtt-div-semester">
                    <label class="form-label fw-bold">Semester (Isi Sendiri)</label>
                    <input type="text" class="form-control" id="pu-dh-gtt-semester" placeholder="Contoh: Ganjil / Genap">
                  </div>
                  <div class="col-md-6" id="pu-dh-gtt-div-tapel">
                    <label class="form-label fw-bold">Tahun Pelajaran (Isi Sendiri)</label>
                    <input type="text" class="form-control" id="pu-dh-gtt-tapel" placeholder="Contoh: 2026/2027">
                  </div>

                  <!-- Hari / Tanggal (bisa pilih dari kalender atau ketik bebas) -->
                  <div class="col-md-5">
                    <label class="form-label fw-bold">Pilih Tanggal (Bantu Isi Otomatis)</label>
                    <input type="date" class="form-control" id="pu-dh-gtt-tgl-picker" onchange="syncTanggalGttDariPicker()">
                  </div>
                  <div class="col-md-7">
                    <label class="form-label fw-bold">Hari / Tanggal (Isi Sendiri)</label>
                    <input type="text" class="form-control" id="pu-dh-gtt-tanggal" placeholder="Contoh: Senin, 12 Januari 2026 (kosongkan = titik-titik)">
                  </div>
                </div>
              </div>
            </div>
            <div class="modal-footer d-flex justify-content-between">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
              <div class="d-flex gap-2">
                <button type="button" class="btn btn-success btn-unduh-aksi" onclick="prosesUnduhDaftarHadir('excel')">
                  <i class="fas fa-file-excel me-1"></i> Unduh Excel
                </button>
                <button type="button" class="btn btn-danger btn-unduh-aksi" onclick="prosesUnduhDaftarHadir('pdf')">
                  <i class="fas fa-file-pdf me-1"></i> Unduh PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ================= MODAL 3: KATEGORI PENILAIAN (DAFTAR NILAI) ================= -->
      <div class="modal fade pu-modal" id="modalUnduhPenilaian" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-scrollable">
          <div class="modal-content rounded-4 border-0 shadow-lg">
            <div class="modal-header bg-primary text-white">
              <h5 class="modal-title fw-bold"><i class="fas fa-table me-2"></i>Unduh Daftar Nilai Siswa</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label fw-bold">Ruang Lingkup Kelas</label>
                  <select class="form-select" id="pu-nil-lingkup" onchange="togglePilihanSpesifikPenilaian()">
                    <option value="semua">Semua Kelas (Urut VII A – IX)</option>
                    <option value="tingkat">Berdasarkan Tingkat (VII / VIII / IX)</option>
                    <option value="kelas">Berdasarkan Kelas Tertentu</option>
                  </select>
                </div>

                <div class="col-md-6">
                  <label class="form-label fw-bold">Kop Surat (Tata Naskah)</label>
                  <select class="form-select" id="pu-nil-kop">
                    <option value="ya">Gunakan Kop Surat Sekolah</option>
                    <option value="tidak">Tanpa Kop Surat</option>
                  </select>
                </div>

                <div class="col-md-12" id="pu-nil-div-spesifik" style="display:none;">
                  <label class="form-label fw-bold" id="pu-nil-label-spesifik">Pilih Spesifik</label>
                  <select class="form-select" id="pu-nil-spesifik"></select>
                </div>

                <div class="col-md-6">
                  <label class="form-label fw-bold">Filter Kategori Siswa</label>
                  <select class="form-select" id="pu-nil-kategori">
                    <option value="1">Semua Siswa</option>
                    <option value="2">Siswa SMP</option>
                    <option value="3">Siswa Pondok</option>
                  </select>
                </div>

                <div class="col-md-6">
                  <label class="form-label fw-bold">Orientasi Kertas (F4 - Wajib 1 Halaman)</label>
                  <select class="form-select" id="pu-nil-orientasi" onchange="onChangeOrientasiPenilaian()">
                    <option value="portrait" selected>Portrait F4 (Kolom SF 1–12)</option>
                    <option value="landscape">Landscape F4 (Kolom SF 1–20)</option>
                  </select>
                </div>
              </div>

              <div class="pu-option-box mt-3">
                <div class="fw-bold small mb-2 text-primary"><i class="fas fa-chalkboard-teacher me-1"></i> Mata Pelajaran, Kolom Sumatif/Formatif &amp; Tanda Tangan</div>
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label small fw-bold mb-1">Pengisian Nama Guru / Wali</label>
                    <select class="form-select form-select-sm" id="pu-nil-mode-guru" onchange="onChangeModeGuruPenilaian()">
                      <option value="kosong">Kosongan (Isi Manual)</option>
                      <option value="plotting">Otomatis dari Plotting Pembelajaran (Guru Mapel)</option>
                      <option value="wali-kelas">Otomatis dari Data Kelas (Wali Kelas)</option>
                    </select>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label small fw-bold mb-1">Mata Pelajaran</label>
                    <select class="form-select form-select-sm" id="pu-nil-mapel"></select>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label small fw-bold mb-1" id="pu-nil-lbl-kolom-sf">Jumlah Kolom Sumatif / Formatif</label>
                    <select class="form-select form-select-sm" id="pu-nil-kolom-sf">
                      ${buildOptionsAngka(1, 12, 8, (n) => n === 8 ? '(Standar)' : '')}
                    </select>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label small fw-bold mb-1">Tanda Tangan Kepala Sekolah (Profil Admin)</label>
                    <input type="text" class="form-control form-control-sm" id="pu-nil-info-kepsek" readonly>
                  </div>
                </div>
              </div>
            </div>
            <div class="modal-footer d-flex justify-content-between">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
              <div class="d-flex gap-2">
                <button type="button" class="btn btn-success btn-unduh-aksi" onclick="prosesUnduhPenilaian('excel')">
                  <i class="fas fa-file-excel me-1"></i> Unduh Excel
                </button>
                <button type="button" class="btn btn-danger btn-unduh-aksi" onclick="prosesUnduhPenilaian('pdf')">
                  <i class="fas fa-file-pdf me-1"></i> Unduh PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ================= MODAL 4: JURNAL GURU WALI (F4 LANDSCAPE - 1 HALAMAN/SISWA) ================= -->
      <div class="modal fade pu-modal" id="modalUnduhJurnalGuruWali" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-scrollable">
          <div class="modal-content rounded-4 border-0 shadow-lg">
            <div class="modal-header bg-success text-white">
              <h5 class="modal-title fw-bold"><i class="fas fa-book-reader me-2"></i>Unduh Jurnal Guru Wali (F4 Landscape)</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
              <!-- A. Sumber Data Kelompok & Siswa -->
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label fw-bold">Pilih Kelompok / Kelas Wali</label>
                  <select class="form-select" id="pu-jgw-kelompok" onchange="onChangeKelompokJurnalWali()"></select>
                </div>

                <div class="col-md-6">
                  <label class="form-label fw-bold">Target Siswa (1 Halaman F4 Landscape / Siswa)</label>
                  <select class="form-select" id="pu-jgw-siswa"></select>
                </div>

                <div class="col-md-6">
                  <label class="form-label fw-bold">Filter Kategori Siswa</label>
                  <select class="form-select" id="pu-jgw-kategori" onchange="onChangeKelompokJurnalWali()">
                    <option value="1">Semua Siswa</option>
                    <option value="2">Siswa SMP</option>
                    <option value="3">Siswa Pondok</option>
                  </select>
                </div>

                <div class="col-md-6">
                  <label class="form-label fw-bold">Kop Sekolah (Tata Naskah)</label>
                  <select class="form-select" id="pu-jgw-kop">
                    <option value="ya">Memakai Kop Surat Sekolah</option>
                    <option value="tidak">Tanpa Kop Surat</option>
                  </select>
                </div>
              </div>

              <!-- B. Pengaturan Isian Identitas & Jumlah Baris -->
              <div class="pu-option-box mt-3">
                <div class="fw-bold small mb-2 text-success"><i class="fas fa-sliders-h me-1"></i> Pengaturan Identitas Atas &amp; Baris Isian (1–20 Baris)</div>
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label small fw-bold mb-1">Nama Kelompok / Kelas Wali</label>
                    <select class="form-select form-select-sm" id="pu-jgw-mode-kelompok">
                      <option value="otomatis" selected>Terisi Otomatis (Data Guru Wali)</option>
                      <option value="kosong">Kosong</option>
                    </select>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label small fw-bold mb-1">Nama Guru Wali (Identitas Atas)</label>
                    <select class="form-select form-select-sm" id="pu-jgw-mode-guru">
                      <option value="otomatis" selected>Terisi Otomatis (Data Guru Wali)</option>
                      <option value="kosong">Kosong</option>
                    </select>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label small fw-bold mb-1">Nama Siswa (Identitas Atas)</label>
                    <select class="form-select form-select-sm" id="pu-jgw-mode-siswa">
                      <option value="otomatis" selected>Terisi Otomatis (Anggota Guru Wali)</option>
                      <option value="kosong">Kosong</option>
                    </select>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label small fw-bold mb-1">Jumlah Baris Isian Tabel (Pas 1 Halaman F4 Landscape)</label>
                    <select class="form-select form-select-sm" id="pu-jgw-jml-baris">
                      ${Array.from({ length: 20 }, (_, i) => {
                        const n = i + 1;
                        return `<option value="${n}"${n === 15 ? ' selected' : ''}>${n} Baris${n === 15 ? ' (Standar Contoh)' : ''}</option>`;
                      }).join('')}
                    </select>
                  </div>
                </div>
              </div>

              <!-- C. Pengaturan Tanda Tangan & Tempat/Tanggal -->
              <div class="pu-option-box mt-3">
                <div class="fw-bold small mb-2 text-success"><i class="fas fa-pen-nib me-1"></i> Pengaturan Tanda Tangan, Tempat &amp; Tanggal Bawah Tabel</div>
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label small fw-bold mb-1">Tanda Tangan Kepala Sekolah</label>
                    <select class="form-select form-select-sm" id="pu-jgw-ttd-ks">
                      <option value="otomatis" selected>Terisi Otomatis (Profil Admin)</option>
                      <option value="kosong">Kosong (Isi Manual Titik-Titik)</option>
                      <option value="tanpa">Tanpa Tanda Tangan Kepala Sekolah</option>
                    </select>
                    <small class="text-muted d-block mt-1" id="pu-jgw-info-ks"></small>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label small fw-bold mb-1">Tanda Tangan Guru Wali</label>
                    <select class="form-select form-select-sm" id="pu-jgw-ttd-wali">
                      <option value="otomatis" selected>Terisi Otomatis (Data Guru Wali)</option>
                      <option value="kosong">Kosong (Isi Manual Titik-Titik)</option>
                      <option value="tanpa">Tanpa Tanda Tangan Guru Wali</option>
                    </select>
                  </div>

                  <div class="col-md-4">
                    <label class="form-label small fw-bold mb-1">Tempat (Isi Sendiri)</label>
                    <input type="text" class="form-control form-control-sm" id="pu-jgw-tempat" placeholder="Contoh: Pasuruan">
                  </div>

                  <div class="col-md-4">
                    <label class="form-label small fw-bold mb-1">Bantu Pilih Tanggal</label>
                    <input type="date" class="form-control form-control-sm" id="pu-jgw-tgl-picker" onchange="syncTanggalJurnalWaliDariPicker()">
                  </div>

                  <div class="col-md-4">
                    <label class="form-label small fw-bold mb-1">Tanggal (Isi Sendiri)</label>
                    <input type="text" class="form-control form-control-sm" id="pu-jgw-tanggal" placeholder="Kosong = .........................">
                  </div>

                  <div class="col-12">
                    <div class="pu-preview-strip" id="pu-jgw-preview-ttd-tgl">
                      Pratinjau baris tanggal: Pasuruan, .........................
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="modal-footer d-flex justify-content-between">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
              <div class="d-flex gap-2">
                <button type="button" class="btn btn-success btn-unduh-aksi" onclick="prosesUnduhJurnalGuruWali('excel')">
                  <i class="fas fa-file-excel me-1"></i> Unduh Excel
                </button>
                <button type="button" class="btn btn-danger btn-unduh-aksi" onclick="prosesUnduhJurnalGuruWali('pdf')">
                  <i class="fas fa-file-pdf me-1"></i> Unduh PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
  }

  // ==========================================================================
  // 6. AMBIL SELURUH DATA PUSAT UNDUHAN LANGSUNG DARI FIRESTORE
  // ==========================================================================
  async function loadDataPusatUnduhanLengkap(forceRefresh) {
    if (PU.data && !forceRefresh) {
      syncWarnaDariLocalLive();
      updateBadgeWarnaUI();
      return PU.data;
    }
    const db = global.SIIPIN_DB || (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length ? firebase.firestore() : null);
    const COL = global.SIIPIN_COL || {
      PENGATURAN: 'pengaturan',
      SISWA: 'siswa',
      KELAS: 'kelas',
      MAPEL: 'mapel',
      PEMBELAJARAN: 'pembelajaran',
      EKSKUL: 'ekskul',
      ANGGOTA_EKSKUL: 'anggota_ekskul',
      GURU_WALI: 'guru_wali',
      ANGGOTA_GURU_WALI: 'anggota_guru_wali',
      GURU: 'guru',
      TENDIK: 'tendik'
    };

    if (!db) {
      throw new Error('Koneksi Firestore (SIIPIN_DB) belum tersedia.');
    }

    const fetchCol = async (name) => {
      try {
        const snap = await db.collection(name).get();
        return snap.docs.map(d => Object.assign({ _id: d.id }, d.data()));
      } catch (_) {
        return [];
      }
    };

    const fetchDocSafe = async (colName, docId) => {
      try {
        const snap = await db.collection(colName).doc(docId).get();
        return snap.exists ? (snap.data() || {}) : null;
      } catch (_) {
        return null;
      }
    };

    const colPeng = COL.PENGATURAN || 'pengaturan';
    const [
      profilDocData, sekolahDocData, profilAdminDoc, configSekolahDoc, naskahDocData,
      siswaList, kelasList, mapelList, pembelajaranList,
      ekskulList, angEksList, waliList, angWaliList, guruList, tendikList
    ] = await Promise.all([
      fetchDocSafe(colPeng, 'profil'),
      fetchDocSafe(colPeng, 'sekolah'),
      fetchDocSafe('profil', 'admin'),
      fetchDocSafe('config', 'sekolah'),
      fetchDocSafe(colPeng, 'naskah'),
      fetchCol(COL.SISWA || 'siswa'),
      fetchCol(COL.KELAS || 'kelas'),
      fetchCol(COL.MAPEL || 'mapel'),
      fetchCol(COL.PEMBELAJARAN || 'pembelajaran'),
      fetchCol(COL.EKSKUL || 'ekskul'),
      fetchCol(COL.ANGGOTA_EKSKUL || 'anggota_ekskul'),
      fetchCol(COL.GURU_WALI || 'guru_wali'),
      fetchCol(COL.ANGGOTA_GURU_WALI || 'anggota_guru_wali'),
      fetchCol(COL.GURU || 'guru'),
      fetchCol(COL.TENDIK || 'tendik')
    ]);

    await muatPengaturanWarnaDariDataKelas(db, COL, kelasList);

    // Profil Sekolah & Kepala Sekolah sinkron dengan modul-profil-pro-v2.3.js
    const profil = {
      namaSekolah: global.namaSekolahGlobal || 'UPT SATUAN PENDIDIKAN SMPN 3 NGULING',
      tapel: global.tapelGlobal || '2026/2027',
      semester: global.semesterGlobal || 'Ganjil',
      kepsek: global.kepsekGlobal || '-',
      nipKepsek: global.nipKepsekGlobal || '-',
      statusKepalaSekolah: 'Definitif',
      kota: ''
    };

    const mergeProfil = (obj) => {
      if (!obj || typeof obj !== 'object') return;
      if (str(obj.namaSekolah || obj.nama_sekolah)) profil.namaSekolah = str(obj.namaSekolah || obj.nama_sekolah);
      if (str(obj.tahunPelajaran || obj.tapel)) profil.tapel = str(obj.tahunPelajaran || obj.tapel);
      if (str(obj.semester || obj.smt)) profil.semester = str(obj.semester || obj.smt);
      const nmKs = str(obj.namaKepalaSekolah || obj.kepalaSekolah || obj.kepsek);
      if (nmKs && nmKs !== '-') profil.kepsek = nmKs;
      const nipKs = str(obj.nipKepalaSekolah || obj.nipKepsek);
      if (nipKs && nipKs !== '-') profil.nipKepsek = nipKs;
      const stKs = str(obj.statusKepalaSekolah || obj.statusKepsek || obj.jabatanKepalaSekolah);
      if (stKs) profil.statusKepalaSekolah = stKs;
      const kt = str(obj.kota || obj.kabupaten || obj.kotaTtd || obj.wilayah);
      if (kt) profil.kota = kt;
    };

    mergeProfil(global.SIIPIN_PENGATURAN);
    try {
      mergeProfil(JSON.parse(localStorage.getItem('siipin_pengaturan_sekolah') || 'null'));
    } catch (_) {}
    mergeProfil(configSekolahDoc);
    mergeProfil(profilAdminDoc);
    mergeProfil(profilDocData);
    mergeProfil(sekolahDocData); // modul-profil-pro-v2.3.js menyimpan perubahan admin ke pengaturan/sekolah

    profil.jabatanKepsek = formatJabatanKepsek(profil.statusKepalaSekolah, profil.namaSekolah);

    // Peta NIP Guru sebagai fallback otomatis
    const guruNipMap = {};
    guruList.forEach(g => {
      const nm = str(g.nama).toLowerCase();
      const np = str(g.nip || g.NIP || g.nipGuru);
      if (nm && np && np !== '-') guruNipMap[nm] = np;
    });
    const resolveNip = (nipVal, namaGuru) => {
      const n = str(nipVal);
      if (n && n !== '-') return n;
      const nm = str(namaGuru).toLowerCase();
      return (nm && guruNipMap[nm]) ? guruNipMap[nm] : '-';
    };

    // Tata Naskah & Logo (sinkron penuh dengan Modul Rombongan Belajar V3 & Pengaturan Naskah)
    const rawNaskah = Object.assign({}, global.naskahConfigGlobal || {}, naskahDocData || {});
    const srcPemda = str(rawNaskah.logoPemda || rawNaskah.urlPemda || '');
    const srcSekolah = str(rawNaskah.logoSekolah || rawNaskah.urlSekolah || '');
    const naskah = Object.assign({}, rawNaskah, {
      baris1: str(rawNaskah.baris1 || rawNaskah.teksBaris1 || 'PEMERINTAH KABUPATEN PASURUAN'),
      baris2: str(rawNaskah.baris2 || rawNaskah.teksBaris2 || 'DINAS PENDIDIKAN DAN KEBUDAYAAN'),
      baris3: str(rawNaskah.baris3 || rawNaskah.teksBaris3 || profil.namaSekolah || 'SMPN 3 NGULING'),
      baris4: str(rawNaskah.baris4 || rawNaskah.teksBaris4 || ''),
      baris5: str(rawNaskah.baris5 || rawNaskah.teksBaris5 || ''),
      baris6: str(rawNaskah.baris6 || rawNaskah.teksBaris6 || ''),
      logoPemda: srcPemda,
      urlPemda: srcPemda,
      logoSekolah: srcSekolah,
      urlSekolah: srcSekolah,
      urlTTD: str(rawNaskah.urlTTD || rawNaskah.ttd || ''),
      urlStempel: str(rawNaskah.urlStempel || rawNaskah.stempel || ''),
      showPemda: rawNaskah.showPemda !== undefined ? Boolean(rawNaskah.showPemda) : (rawNaskah.tampilPemda !== undefined ? Boolean(rawNaskah.tampilPemda) : Boolean(srcPemda)),
      showSekolah: rawNaskah.showSekolah !== undefined ? Boolean(rawNaskah.showSekolah) : (rawNaskah.tampilSekolah !== undefined ? Boolean(rawNaskah.tampilSekolah) : Boolean(srcSekolah)),
      showTTD: rawNaskah.showTTD !== undefined ? Boolean(rawNaskah.showTTD) : Boolean(rawNaskah.tampilTTD),
      showStempel: rawNaskah.showStempel !== undefined ? Boolean(rawNaskah.showStempel) : Boolean(rawNaskah.tampilStempel)
    });

    // Normalisasi & pengurutan natural
    const dataKelas = kelasList
      .map(k => {
        const wali = str(k.waliKelas || k.wali);
        return {
          id: k._id,
          nama: str(k.namaKelas || k.nama),
          tingkat: str(k.tingkat) || getTingkatDariKelas(k.namaKelas || k.nama),
          wali,
          nip: resolveNip(k.nip || k.nipWali, wali),
          warnaPondok: k.warnaPondok || k.warnaSiswaPondok || '',
          warnaSmp: k.warnaSmp || k.warnaSiswaSmp || ''
        };
      })
      .filter(k => k.nama)
      .sort((a, b) => compareKelasNatural(a.nama, b.nama));

    const dataSiswa = siswaList
      .map(s => ({
        kelas: str(s.kelas),
        nis: str(s.nis),
        nisn: str(s.nisn),
        nama: str(s.nama),
        jk: str(s.jk || s.lp).toUpperCase().charAt(0),
        // Prioritas field orang tua persis sama dengan modul siswa.js
        ortu: str(s.ayahNama || s.ibuNama || s.waliNama || s.ortu || s.namaOrtu || s.namaWali || s.ayah || s.ibu),
        status: str(s.status || 'Siswa SMP')
      }))
      .filter(s => s.nama)
      .sort((a, b) => compareKelasNatural(a.kelas, b.kelas) || a.nama.localeCompare(b.nama, 'id'));

    // Peta lookup siswa untuk melengkapi NISN/NIS/Status pada anggota ekskul & guru wali
    const siswaByNis = {};
    const siswaByNisn = {};
    const siswaByNama = {};
    dataSiswa.forEach(s => {
      if (s.nis && s.nis !== '-') siswaByNis[s.nis] = s;
      if (s.nisn && s.nisn !== '-') siswaByNisn[s.nisn] = s;
      if (s.nama) siswaByNama[s.nama.toLowerCase()] = s;
    });
    const perkayaAnggota = (a) => {
      const ref = (a.nisn && siswaByNisn[a.nisn]) || (a.nis && siswaByNis[a.nis]) || siswaByNama[str(a.nama).toLowerCase()];
      if (!ref) return a;
      return Object.assign({}, a, {
        nis: a.nis || ref.nis,
        nisn: a.nisn || ref.nisn,
        jk: a.jk || ref.jk,
        status: a.status || ref.status || 'Siswa SMP',
        kelas: a.kelas || ref.kelas
      });
    };

    const kelasSet = new Set(dataKelas.map(k => k.nama.toUpperCase()));
    dataSiswa.forEach(s => {
      if (s.kelas && !kelasSet.has(s.kelas.toUpperCase())) {
        kelasSet.add(s.kelas.toUpperCase());
        dataKelas.push({
          id: '',
          nama: s.kelas,
          tingkat: getTingkatDariKelas(s.kelas),
          wali: '',
          nip: '-'
        });
      }
    });
    dataKelas.sort((a, b) => compareKelasNatural(a.nama, b.nama));

    const dataMapel = mapelList
      .map(m => ({
        nama: str(m.namaMapel || m.nama),
        kelompok: str(m.kelompok),
        noUrut: parseInt(m.noUrut, 10) || 999
      }))
      .filter(m => m.nama)
      .sort((a, b) => a.kelompok.localeCompare(b.kelompok) || a.noUrut - b.noUrut);

    const dataPembelajaran = pembelajaranList.map(p => {
      const guru = str(p.guru);
      return {
        kelas: str(p.kelas),
        mapel: str(p.mapel),
        guru,
        nip: resolveNip(p.nip, guru)
      };
    });

    const dataEkskul = ekskulList
      .map(e => {
        const guru = str(e.guru || e.pembina);
        return {
          id: str(e.id || e._id),
          nama: str(e.namaEkskul || e.nama),
          guru,
          nip: resolveNip(e.nip, guru)
        };
      })
      .sort((a, b) => a.nama.localeCompare(b.nama, 'id'));

    const anggotaEkskul = angEksList
      .map(a => perkayaAnggota({
        idEkskul: str(a.idEkskul),
        namaEkskul: str(a.namaEkskul),
        kelas: str(a.kelas),
        nis: str(a.nis),
        nisn: str(a.nisn),
        nama: str(a.nama),
        jk: str(a.lp || a.jk).toUpperCase().charAt(0),
        status: str(a.status || '')
      }))
      .filter(a => a.nama)
      .sort((a, b) => compareKelasNatural(a.kelas, b.kelas) || a.nama.localeCompare(b.nama, 'id'));

    const dataGuruWali = waliList
      .map(w => {
        const guru = str(w.guru || w.guruWali);
        return {
          id: str(w.id || w._id),
          nama: str(w.namaKelas || w.nama),
          guru,
          nip: resolveNip(w.nip, guru)
        };
      })
      .sort((a, b) => compareKelasNatural(a.nama, b.nama));

    const anggotaGuruWali = angWaliList
      .map(a => perkayaAnggota({
        idWali: str(a.idWali),
        namaKelas: str(a.namaKelas),
        kelas: str(a.kelasAsal || a.kelas),
        nis: str(a.nis),
        nisn: str(a.nisn),
        nama: str(a.nama),
        jk: str(a.lp || a.jk).toUpperCase().charAt(0),
        status: str(a.status || '')
      }))
      .filter(a => a.nama)
      .sort((a, b) => compareKelasNatural(a.kelas, b.kelas) || a.nama.localeCompare(b.nama, 'id'));

    // ========================================================================
    // HELPER PENGURUTAN DUK TENAGA KEPENDIDIKAN (SINKRON MODUL TENDIK PRO)
    // Prioritas: Status (PNS > CPNS > PPPK > THL) -> Golongan Tertinggi ->
    //            TMT Pangkat Terlama -> MK Golongan Terbanyak -> Usia Tertua -> Nama
    // ========================================================================
    const SKOR_GOL_PNS_PU = {
      'I/A': 1, 'I/B': 2, 'I/C': 3, 'I/D': 4,
      'II/A': 5, 'II/B': 6, 'II/C': 7, 'II/D': 8,
      'III/A': 9, 'III/B': 10, 'III/C': 11, 'III/D': 12,
      'IV/A': 13, 'IV/B': 14, 'IV/C': 15, 'IV/D': 16, 'IV/E': 17
    };
    const SKOR_GOL_PPPK_PU = {
      'I': 1, 'II': 2, 'III': 3, 'IV': 4, 'V': 5, 'VI': 6, 'VII': 7, 'VIII': 8,
      'IX': 9, 'X': 10, 'XI': 11, 'XII': 12, 'XIII': 13, 'XIV': 14, 'XV': 15,
      'XVI': 16, 'XVII': 17
    };

    const numIntDUK = (v) => {
      const n = parseInt(str(v).replace(/[^\d-]/g, ''), 10);
      return Number.isNaN(n) ? 0 : n;
    };

    const getPrioritasStatusDUK_PU = (statusRaw) => {
      const up = str(statusRaw).toUpperCase();
      if (!up) return 5;
      if (up.includes('CPNS')) return 2;
      if (up.includes('PNS')) return 1;
      if (up.includes('PPPK') || up.includes('P3K')) return 3;
      if (up.includes('THL') || up.includes('HONOR') || up.includes('PTT') || up.includes('KONTRAK') || up.includes('NON ASN') || up.includes('NON-ASN')) {
        return 4;
      }
      return 5;
    };

    const getSkorGolonganDUK_PU = (item) => {
      let raw = str(item.golru);
      if (!raw && Array.isArray(item.riwayatPekerjaan) && item.riwayatPekerjaan.length) {
        raw = str(item.riwayatPekerjaan[item.riwayatPekerjaan.length - 1].golongan);
      }
      if (!raw) return 0;

      const upRaw = raw.toUpperCase();
      const mapArabKeRomawi = { '1': 'I', '2': 'II', '3': 'III', '4': 'IV' };

      // 1. Cek pola golongan PNS (misal IV/a, III/d, 4/a, atau "Penata Muda, III/a")
      const mPns = upRaw.match(/(?:^|[\s,(])([1-4]|IV|I{1,3})\s*[/.]\s*([A-E])(?:$|[\s,)])/);
      if (mPns) {
        const rom = mapArabKeRomawi[mPns[1]] || mPns[1];
        const keyPns = `${rom}/${mPns[2]}`;
        if (SKOR_GOL_PNS_PU[keyPns]) return SKOR_GOL_PNS_PU[keyPns];
      }

      // 2. Cek pola golongan PPPK (Romawi I s.d. XVII atau angka biasa)
      const norm = upRaw
        .replace(/^GOLONGAN\s*/i, '')
        .replace(/^GOL\.?\s*/i, '')
        .replace(/\s+/g, '');

      if (SKOR_GOL_PPPK_PU[norm]) return SKOR_GOL_PPPK_PU[norm];
      const mPppkRom = upRaw.match(/\b(XVII|XVI|XV|XIV|XIII|XII|XI|X|IX|VIII|VII|VI|V|IV|III|II|I)\b/);
      if (mPppkRom && SKOR_GOL_PPPK_PU[mPppkRom[1]]) return SKOR_GOL_PPPK_PU[mPppkRom[1]];
      if (/^\d+$/.test(norm)) return parseInt(norm, 10);

      return 0;
    };

    const parseTanggalKeAngkaDUK_PU = (raw) => {
      if (!raw) return Infinity;
      if (typeof raw === 'object') {
        const dt = typeof raw.toDate === 'function' ? raw.toDate() : (raw instanceof Date ? raw : null);
        if (dt && !isNaN(dt.getTime())) {
          return (dt.getFullYear() * 10000) + ((dt.getMonth() + 1) * 100) + dt.getDate();
        }
        return Infinity;
      }

      const s = str(raw);
      if (!s || s === '-') return Infinity;

      // Format ISO: YYYY-MM-DD
      const mIso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (mIso) {
        return (parseInt(mIso[1], 10) * 10000) + (parseInt(mIso[2], 10) * 100) + parseInt(mIso[3], 10);
      }

      // Format DD/MM/YYYY atau DD-MM-YYYY
      const mDmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
      if (mDmy) {
        return (parseInt(mDmy[3], 10) * 10000) + (parseInt(mDmy[2], 10) * 100) + parseInt(mDmy[1], 10);
      }

      // Format teks bulan Indonesia (misal "01 April 2021")
      const mTxt = s.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
      if (mTxt) {
        const idxBln = BULAN_INDO.findIndex(b => b.toLowerCase() === mTxt[2].toLowerCase());
        if (idxBln >= 0) {
          return (parseInt(mTxt[3], 10) * 10000) + ((idxBln + 1) * 100) + parseInt(mTxt[1], 10);
        }
      }

      return Infinity;
    };

    const getTmtDUK_PU = (item) => {
      const tmtUtama = parseTanggalKeAngkaDUK_PU(item.tmtPangkat);
      if (tmtUtama !== Infinity) return tmtUtama;
      return parseTanggalKeAngkaDUK_PU(item.tmtCapeg);
    };

    const getTotalBulanMkDUK_PU = (item) => {
      const hasMkGol = str(item.mkGolonganTahun) !== '' || str(item.mkGolonganBulan) !== '';
      if (hasMkGol) {
        return (Math.max(0, numIntDUK(item.mkGolonganTahun)) * 12) + Math.max(0, numIntDUK(item.mkGolonganBulan));
      }
      return (Math.max(0, numIntDUK(item.mkKeseluruhanTahun)) * 12) + Math.max(0, numIntDUK(item.mkKeseluruhanBulan));
    };

    const bandingkanDUKTendikPU = (a, b) => {
      // 1. Status Kepegawaian: PNS -> CPNS -> PPPK -> THL -> Lainnya
      const stA = getPrioritasStatusDUK_PU(a.status);
      const stB = getPrioritasStatusDUK_PU(b.status);
      if (stA !== stB) return stA - stB;

      // 2. Golongan Tertinggi Lebih Dulu
      const golA = getSkorGolonganDUK_PU(a);
      const golB = getSkorGolonganDUK_PU(b);
      if (golA !== golB) return golB - golA;

      // 3. TMT Pangkat Terlama Lebih Dulu (fallback TMT Capeg)
      const tmtA = getTmtDUK_PU(a);
      const tmtB = getTmtDUK_PU(b);
      if (tmtA !== tmtB) return tmtA < tmtB ? -1 : 1;

      // 4. Masa Kerja Golongan Terbanyak Lebih Dulu (fallback MK Keseluruhan)
      const mkA = getTotalBulanMkDUK_PU(a);
      const mkB = getTotalBulanMkDUK_PU(b);
      if (mkA !== mkB) return mkB - mkA;

      // 5. Usia Paling Tua Lebih Dulu
      const lahirA = parseTanggalKeAngkaDUK_PU(a.tanggalLahir);
      const lahirB = parseTanggalKeAngkaDUK_PU(b.tanggalLahir);
      if (lahirA !== lahirB) return lahirA < lahirB ? -1 : 1;

      // 6. Pemecah Terakhir: Abjad Nama (A-Z)
      return a.nama.localeCompare(b.nama, 'id', { sensitivity: 'base' });
    };

    // Normalisasi Data Guru & Tendik (sinkron modul-guru-pro-v3.5.js & modul-tendik-pro-v3.4.js)
    const normalisasiPegawaiPU = (list, jenisPegawai) => {
      const normalized = (Array.isArray(list) ? list : [])
        .map(p => ({
          id: str(p._id || p.id),
          jenis: jenisPegawai, // 'guru' | 'tendik'
          kode: str(p.kodeGuru || p.kodeTendik || p.kode || p['Kode Guru'] || p['Kode Tendik']),
          nama: str(p.nama || p.namaLengkap),
          nip: str(p.nip || p.NIP || p.nipGuru || p.nipPegawai),
          status: str(p.status || p.statusKepegawaian || p.kepegawaian),
          jabatan: str(p.jabatan || p.namaJabatan),
          tugasSebagai: str(
            p.tugasSebagai || p.tugas_sebagai || p['Tugas Sebagai'] ||
            p.jenisTendik || p.tugas || p.tugasPokok || p.jenisTugas ||
            p.jabatanTugas || p.tugasTambahan || p.keteranganTugas || p.jabatan
          ),
          // Field DUK (untuk pengurutan Tenaga Kependidikan)
          golru: str(p.golru || p.golongan || p.golonganRuang || p.pangkatGolongan),
          tmtPangkat: p.tmtPangkat || p.tmtPangkatTerakhir || p.tmt_pangkat || '',
          tmtCapeg: p.tmtCapeg || p.tmtCpns || p.tmt_capeg || '',
          mkGolonganTahun: p.mkGolonganTahun ?? p.mkGolTahun ?? '',
          mkGolonganBulan: p.mkGolonganBulan ?? p.mkGolBulan ?? '',
          mkKeseluruhanTahun: p.mkKeseluruhanTahun ?? p.mkTotalTahun ?? '',
          mkKeseluruhanBulan: p.mkKeseluruhanBulan ?? p.mkTotalBulan ?? '',
          tanggalLahir: p.tanggalLahir || p.tglLahir || p.tgl_lahir || '',
          riwayatPekerjaan: Array.isArray(p.riwayatPekerjaan) ? p.riwayatPekerjaan : []
        }))
        .filter(p => p.nama);

      if (jenisPegawai === 'tendik') {
        return normalized.sort(bandingkanDUKTendikPU);
      }

      return normalized.sort((a, b) => {
        if (a.kode && b.kode) return a.kode.localeCompare(b.kode, 'id', { numeric: true });
        if (a.kode) return -1;
        if (b.kode) return 1;
        return a.nama.localeCompare(b.nama, 'id');
      });
    };

    const dataGuru = normalisasiPegawaiPU(guruList, 'guru');
    const dataTendik = normalisasiPegawaiPU(tendikList, 'tendik');

    PU.data = {
      profil,
      naskah,
      dataSiswa,
      dataKelas,
      dataMapel,
      dataPembelajaran,
      dataEkskul,
      anggotaEkskul,
      dataGuruWali,
      anggotaGuruWali,
      dataGuru,
      dataTendik
    };

    updateBadgeWarnaUI();
    return PU.data;
  }

  function updateBadgeWarnaUI() {
    const el = document.getElementById('pu-badge-warna-aktif');
    if (!el) return;
    el.innerHTML = `
      <span class="pu-warna-pill" title="${escHtml(PU.warnaConfig.sumber)}">
        <span class="pu-color-dot" style="background:${escHtml(PU.warnaConfig.smpText)};"></span> SMP
      </span>
      <span class="pu-warna-pill" title="${escHtml(PU.warnaConfig.sumber)}">
        <span class="pu-color-dot" style="background:${escHtml(PU.warnaConfig.pondokText)};"></span> Pondok
      </span>
      <span class="pu-warna-pill" title="Sinkron Pengaturan Huruf Modul Siswa">
        <i class="fas fa-font"></i> ${escHtml(getLabelCaseModeSiswa())}
      </span>
    `;
  }

  // ==========================================================================
  // 7. NAVIGASI & PEMBUKAAN MODAL
  // ==========================================================================
  global.bukaHalamanPusatUnduhan = async function () {
    injectStylesPusatUnduhan();
    if (typeof global.sembunyikanSemuaHalaman === 'function') {
      global.sembunyikanSemuaHalaman();
    }
    const page = document.getElementById('halamanPusatUnduhan');
    if (page) {
      renderHalamanPusatUnduhanHTML();
      page.style.display = 'block';
    }
    injectModalsPusatUnduhan();

    try {
      await loadDataPusatUnduhanLengkap(true);
    } catch (err) {
      console.error('[Pusat Unduhan] Gagal memuat data awal:', err);
    }
  };

  function filterSiswaByKategori(list, kategoriVal) {
    if (kategoriVal === '2') {
      return list.filter(s => !str(s.status).toUpperCase().includes('PONDOK'));
    }
    if (kategoriVal === '3') {
      return list.filter(s => str(s.status).toUpperCase().includes('PONDOK'));
    }
    return list;
  }

  function isiDropdownMapel(selectId, sertakanKosong) {
    const sel = document.getElementById(selectId);
    if (!sel || !PU.data) return;
    let html = sertakanKosong ? '<option value="">-- Kosongkan / Tulis Manual --</option>' : '';
    PU.data.dataMapel.forEach(m => {
      html += `<option value="${escHtml(m.nama)}">${escHtml(m.nama)}</option>`;
    });
    sel.innerHTML = html;
  }

  // ---- A. MODAL ABSENSI (KELAS / EKSKUL / GURU WALI) ----
  global.bukaModalAbsensi = async function (jenis) {
    if (!document.getElementById('modalUnduhAbsensi')) injectModalsPusatUnduhan();

    const titles = {
      kelas: '<i class="fas fa-chalkboard-teacher me-2"></i>Unduh Absensi / Daftar Nama Kelas',
      ekskul: '<i class="fas fa-running me-2"></i>Unduh Absensi / Daftar Nama Ekstrakurikuler',
      wali: '<i class="fas fa-user-tie me-2"></i>Unduh Absensi / Daftar Nama Guru Wali'
    };

    document.getElementById('pu-abs-jenis').value = jenis;
    document.getElementById('modalUnduhAbsensiTitle').innerHTML = titles[jenis] || 'Unduh Absensi';

    const loadingEl = document.getElementById('pu-abs-loading');
    const modal = getModalSafe('modalUnduhAbsensi');
    if (modal) modal.show();

    if (loadingEl) loadingEl.style.display = 'block';
    try {
      await loadDataPusatUnduhanLengkap(false);
    } catch (err) {
      Swal.fire('Gagal Memuat Data', err.message, 'error');
      return;
    } finally {
      if (loadingEl) loadingEl.style.display = 'none';
    }

    const d = PU.data;
    document.getElementById('pu-abs-info-kepsek').value = `${d.profil.kepsek || '-'} (NIP. ${d.profil.nipKepsek || '-'})`;
    document.getElementById('pu-abs-warna-info').innerHTML =
      `Warna Rombel: <b style="color:${escHtml(PU.warnaConfig.smpText)}">SMP</b> | <b style="color:${escHtml(PU.warnaConfig.pondokText)}">Pondok</b> &bull; Huruf: <b>${escHtml(getLabelCaseModeSiswa())}</b>`;

    const divLingkup = document.getElementById('pu-abs-div-lingkup');
    const divSpesifik = document.getElementById('pu-abs-div-spesifik');
    const labelSpesifik = document.getElementById('pu-abs-label-spesifik');
    const selSpesifik = document.getElementById('pu-abs-spesifik');
    const selModeGuru = document.getElementById('pu-abs-mode-guru');

    if (jenis === 'kelas') {
      divLingkup.style.display = 'block';
      document.getElementById('pu-abs-lingkup').value = 'semua';
      selModeGuru.innerHTML = `
        <option value="kosong">Kosongan (Isi Manual Setelah Cetak)</option>
        <option value="wali-kelas">Otomatis dari Data Kelas (Wali Kelas)</option>
        <option value="plotting">Otomatis dari Plotting Pembelajaran (Guru Mapel)</option>
      `;
      isiDropdownMapel('pu-abs-mapel', false);
      global.togglePilihanSpesifik();
    } else if (jenis === 'ekskul') {
      divLingkup.style.display = 'none';
      divSpesifik.style.display = 'block';
      labelSpesifik.innerText = 'Pilih Ekstrakurikuler';
      let opts = '<option value="ALL">-- Semua Ekstrakurikuler --</option>';
      d.dataEkskul.forEach(e => {
        opts += `<option value="${escHtml(e.id)}">${escHtml(e.nama)} (${escHtml(e.guru || '-')})</option>`;
      });
      selSpesifik.innerHTML = opts;
      selModeGuru.innerHTML = `
        <option value="otomatis-ekskul">Otomatis Pembina Ekstrakurikuler</option>
        <option value="kosong">Kosongan (Isi Manual)</option>
      `;
    } else if (jenis === 'wali') {
      divLingkup.style.display = 'none';
      divSpesifik.style.display = 'block';
      labelSpesifik.innerText = 'Pilih Kelompok / Guru Wali';
      let opts = '<option value="ALL">-- Semua Guru Wali --</option>';
      d.dataGuruWali.forEach(w => {
        opts += `<option value="${escHtml(w.id)}">${escHtml(w.nama)} - ${escHtml(w.guru || '-')}</option>`;
      });
      selSpesifik.innerHTML = opts;
      selModeGuru.innerHTML = `
        <option value="otomatis-wali">Otomatis Nama Guru Wali</option>
        <option value="kosong">Kosongan (Isi Manual)</option>
      `;
    }

    global.onChangeModeDokumenAbsensi();
    global.onChangeModeGuruAbsensi();
  };

  global.onChangeModeDokumenAbsensi = function () {
    const mode = document.getElementById('pu-abs-format').value;
    const boxTtd = document.getElementById('pu-abs-opsi-ttd');
    if (boxTtd) boxTtd.style.display = (mode === 'absensi') ? 'block' : 'none';
  };

  global.onChangeModeGuruAbsensi = function () {
    const jenis = document.getElementById('pu-abs-jenis').value;
    const modeGuru = document.getElementById('pu-abs-mode-guru').value;
    const divMapel = document.getElementById('pu-abs-div-mapel');
    if (divMapel) {
      divMapel.style.display = (jenis === 'kelas' && modeGuru === 'plotting') ? 'block' : 'none';
    }
  };

  global.togglePilihanSpesifik = function () {
    const lingkup = document.getElementById('pu-abs-lingkup').value;
    const divSp = document.getElementById('pu-abs-div-spesifik');
    const lbl = document.getElementById('pu-abs-label-spesifik');
    const sel = document.getElementById('pu-abs-spesifik');
    if (!PU.data) return;

    if (lingkup === 'semua') {
      divSp.style.display = 'none';
      sel.innerHTML = '';
    } else if (lingkup === 'tingkat') {
      divSp.style.display = 'block';
      lbl.innerText = 'Pilih Tingkat';
      sel.innerHTML = `
        <option value="VII">Tingkat VII (Kelas 7)</option>
        <option value="VIII">Tingkat VIII (Kelas 8)</option>
        <option value="IX">Tingkat IX (Kelas 9)</option>
      `;
    } else if (lingkup === 'kelas') {
      divSp.style.display = 'block';
      lbl.innerText = 'Pilih Kelas (Urut VII A – IX)';
      sel.innerHTML = PU.data.dataKelas
        .map(k => `<option value="${escHtml(k.nama)}">${escHtml(k.nama)} ${k.wali ? '(' + escHtml(k.wali) + ')' : ''}</option>`)
        .join('');
    }
  };

  // ---- B. MODAL DAFTAR HADIR (WALI MURID, GURU/TENDIK/TAMU & RAPOR) ----
  function klasifikasiStatusPegawai(statusRaw) {
    const up = str(statusRaw).toUpperCase();
    if (!up) return 'LAINNYA';
    if (up.includes('PPPK') || up.includes('P3K')) return 'PPPK';
    if (up.includes('PNS')) return 'PNS';
    if (up.includes('THL') || up.includes('HONOR') || up.includes('GTT') || up.includes('PTT') || up.includes('NON ASN') || up.includes('NON-ASN')) {
      return 'THL';
    }
    return 'LAINNYA';
  }

  function ambilDaftarPesertaGtt(jenisGtt, filterStatus) {
    if (!PU.data) return [];
    let sumber = [];
    if (jenisGtt === 'guru') sumber = (PU.data.dataGuru || []).slice();
    else if (jenisGtt === 'tendik') sumber = (PU.data.dataTendik || []).slice();
    else if (jenisGtt === 'guru-tendik') sumber = [].concat(PU.data.dataGuru || [], PU.data.dataTendik || []);

    return sumber.filter(p => {
      const kat = klasifikasiStatusPegawai(p.status);
      if (filterStatus === 'asn') return kat === 'PNS' || kat === 'PPPK';
      if (filterStatus === 'pns') return kat === 'PNS';
      if (filterStatus === 'pppk') return kat === 'PPPK';
      if (filterStatus === 'thl') return kat === 'THL';
      return true; // 'semua'
    });
  }

  function getJudulGtt(jenisGtt) {
    if (jenisGtt === 'guru') return 'DAFTAR HADIR RAPAT DEWAN GURU';
    if (jenisGtt === 'tendik') return 'DAFTAR HADIR RAPAT TENAGA KEPENDIDIKAN';
    if (jenisGtt === 'guru-tendik') return 'DAFTAR HADIR RAPAT DEWAN GURU DAN TENAGA KEPENDIDIKAN';
    return 'DAFTAR HADIR TAMU';
  }

  global.syncTanggalGttDariPicker = function () {
    const iso = document.getElementById('pu-dh-gtt-tgl-picker')?.value || '';
    const inp = document.getElementById('pu-dh-gtt-tanggal');
    if (inp && iso) inp.value = formatTanggalLengkap(iso);
  };

  global.updateInfoPesertaGtt = function () {
    const jenisGtt = document.getElementById('pu-dh-gtt-jenis')?.value || 'guru';
    const filterStatus = document.getElementById('pu-dh-gtt-status')?.value || 'semua';
    const infoEl = document.getElementById('pu-dh-gtt-info-peserta');
    if (!infoEl || !PU.data || jenisGtt === 'tamu') return;

    const list = ambilDaftarPesertaGtt(jenisGtt, filterStatus);
    const labelMap = {
      semua: 'Semua Status',
      asn: 'ASN (PNS & PPPK)',
      pns: 'PNS',
      pppk: 'PPPK',
      thl: 'THL'
    };
    infoEl.innerHTML = `<i class="fas fa-users me-1"></i>Terdeteksi <b>${list.length} peserta</b> (${labelMap[filterStatus] || filterStatus}). PNS/PPPK tampil Jabatan, THL tampil Tugas Sebagai.`;
  };

  global.onChangeJenisGtt = function () {
    const jenisGtt = document.getElementById('pu-dh-gtt-jenis')?.value || 'guru';
    const isTamu = (jenisGtt === 'tamu');

    const prevEl = document.getElementById('pu-dh-gtt-preview-judul');
    if (prevEl) prevEl.textContent = `Judul Cetak: ${getJudulGtt(jenisGtt)}`;

    const toggleEl = (id, show) => {
      const el = document.getElementById(id);
      if (el) el.style.display = show ? 'block' : 'none';
    };

    toggleEl('pu-dh-gtt-div-status', !isTamu);
    toggleEl('pu-dh-gtt-div-semester', !isTamu);
    toggleEl('pu-dh-gtt-div-tapel', !isTamu);
    toggleEl('pu-dh-gtt-div-baris-tamu', isTamu);

    if (!isTamu) global.updateInfoPesertaGtt();
  };

  global.bukaModalDaftarHadir = async function (jenis) {
    if (!document.getElementById('modalDaftarHadir')) injectModalsPusatUnduhan();

    document.getElementById('pu-dh-jenis').value = jenis;
    const isRapor = (jenis === 'rapor');
    const isGtt = (jenis === 'guru-tendik-tamu');

    const titleMap = {
      'rapat-wali': '<i class="fas fa-handshake me-2"></i>Daftar Hadir Wali Murid',
      'guru-tendik-tamu': '<i class="fas fa-user-check me-2"></i>Daftar Hadir Guru, Tenaga Kependidikan &amp; Tamu',
      'rapor': '<i class="fas fa-book-open me-2"></i>Penerimaan &amp; Pengembalian Rapor'
    };
    document.getElementById('modalDaftarHadirTitle').innerHTML = titleMap[jenis] || titleMap['rapat-wali'];

    const wrapWR = document.getElementById('pu-dh-wrap-wali-rapor');
    const wrapGtt = document.getElementById('pu-dh-wrap-gtt');
    if (wrapWR) wrapWR.style.display = isGtt ? 'none' : 'block';
    if (wrapGtt) wrapGtt.style.display = isGtt ? 'block' : 'none';

    if (!isGtt) {
      document.getElementById('pu-dh-div-acara').style.display = isRapor ? 'none' : 'block';
      document.getElementById('pu-dh-div-tanggal').style.display = isRapor ? 'none' : 'block';
      const divOrtu = document.getElementById('pu-dh-div-mode-ortu');
      if (divOrtu) divOrtu.style.display = isRapor ? 'none' : 'block';
      document.getElementById('pu-dh-div-rapor-judul').style.display = isRapor ? 'block' : 'none';
    }

    const modal = getModalSafe('modalDaftarHadir');
    if (modal) modal.show();

    try {
      await loadDataPusatUnduhanLengkap(false);
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
      return;
    }

    const d = PU.data;

    if (isGtt) {
      const inpSem = document.getElementById('pu-dh-gtt-semester');
      const inpTapel = document.getElementById('pu-dh-gtt-tapel');
      if (inpSem && !inpSem.value) inpSem.value = d.profil.semester || '';
      if (inpTapel && !inpTapel.value) inpTapel.value = d.profil.tapel || '';

      const infoKs = document.getElementById('pu-dh-gtt-info-ks');
      if (infoKs) {
        infoKs.innerHTML = `Profil Admin: <b>${escHtml(d.profil.kepsek || '-')}</b> (NIP. ${escHtml(d.profil.nipKepsek || '-')})`;
      }
      const infoLembaga = document.getElementById('pu-dh-gtt-info-lembaga');
      if (infoLembaga) {
        infoLembaga.innerHTML = `Nama Lembaga otomatis dari Profil Admin: <b>${escHtml(d.profil.namaSekolah || '-')}</b>`;
      }

      global.onChangeJenisGtt();
      return;
    }

    const selKelas = document.getElementById('pu-dh-kelas');
    let opts = '<option value="ALL">-- Semua Kelas (Urut VII A – IX) --</option>';
    d.dataKelas.forEach(k => {
      opts += `<option value="${escHtml(k.nama)}">${escHtml(k.nama)} ${k.wali ? '(' + escHtml(k.wali) + ')' : ''}</option>`;
    });
    selKelas.innerHTML = opts;

    if (isRapor) {
      const infoEl = document.getElementById('pu-dh-info-profil-rapor');
      if (infoEl) {
        infoEl.innerHTML = `Otomatis dari Profil Admin: <b>${escHtml(d.profil.namaSekolah)}</b> | Semester <b>${escHtml(d.profil.semester)}</b> | Tahun Pelajaran <b>${escHtml(d.profil.tapel)}</b>`;
      }
    }
  };

  // ---- C. MODAL PENILAIAN (DAFTAR NILAI) ----
  global.bukaModalPenilaianUnduh = async function () {
    if (!document.getElementById('modalUnduhPenilaian')) injectModalsPusatUnduhan();

    const modal = getModalSafe('modalUnduhPenilaian');
    if (modal) modal.show();

    try {
      await loadDataPusatUnduhanLengkap(false);
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
      return;
    }

    const d = PU.data;
    document.getElementById('pu-nil-info-kepsek').value = `${d.profil.kepsek || '-'} (NIP. ${d.profil.nipKepsek || '-'})`;
    document.getElementById('pu-nil-lingkup').value = 'semua';
    isiDropdownMapel('pu-nil-mapel', true);
    global.togglePilihanSpesifikPenilaian();
    global.onChangeOrientasiPenilaian();
    global.onChangeModeGuruPenilaian();
  };

  global.onChangeOrientasiPenilaian = function () {
    const orientasi = document.getElementById('pu-nil-orientasi')?.value || 'portrait';
    const selSf = document.getElementById('pu-nil-kolom-sf');
    const lblSf = document.getElementById('pu-nil-lbl-kolom-sf');
    if (!selSf) return;

    const prev = parseInt(selSf.value, 10) || 8;
    const isLand = orientasi === 'landscape';
    const maxCol = isLand ? 20 : 12;
    const defVal = isLand ? (prev >= 1 && prev <= 20 ? prev : 10) : (prev >= 1 && prev <= 12 ? prev : 8);

    selSf.innerHTML = buildOptionsAngka(1, maxCol, defVal, (n) => {
      if (!isLand && n === 8) return '(Standar Portrait)';
      if (isLand && n === 10) return '(Standar Landscape)';
      return '';
    });
    if (lblSf) {
      lblSf.innerText = isLand
        ? 'Jumlah Kolom Sumatif / Formatif (Landscape: 1–20)'
        : 'Jumlah Kolom Sumatif / Formatif (Portrait: 1–12)';
    }
  };

  global.togglePilihanSpesifikPenilaian = function () {
    const lingkup = document.getElementById('pu-nil-lingkup').value;
    const divSp = document.getElementById('pu-nil-div-spesifik');
    const lbl = document.getElementById('pu-nil-label-spesifik');
    const sel = document.getElementById('pu-nil-spesifik');
    if (!PU.data) return;

    if (lingkup === 'semua') {
      divSp.style.display = 'none';
      sel.innerHTML = '';
    } else if (lingkup === 'tingkat') {
      divSp.style.display = 'block';
      lbl.innerText = 'Pilih Tingkat';
      sel.innerHTML = `
        <option value="VII">Tingkat VII (Kelas 7)</option>
        <option value="VIII">Tingkat VIII (Kelas 8)</option>
        <option value="IX">Tingkat IX (Kelas 9)</option>
      `;
    } else {
      divSp.style.display = 'block';
      lbl.innerText = 'Pilih Kelas (Urut VII A – IX)';
      sel.innerHTML = PU.data.dataKelas
        .map(k => `<option value="${escHtml(k.nama)}">${escHtml(k.nama)}</option>`)
        .join('');
    }
  };

  global.onChangeModeGuruPenilaian = function () {
    const mode = document.getElementById('pu-nil-mode-guru').value;
    const selMapel = document.getElementById('pu-nil-mapel');
    if (mode === 'plotting' && selMapel && !selMapel.value && selMapel.options.length > 1) {
      selMapel.selectedIndex = 1;
    }
  };

  // ---- D. MODAL JURNAL GURU WALI ----
  function formatTanggalIndonesiaTanpaHari(isoDate) {
    const s = str(isoDate);
    if (!s) return '';
    const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (!m) return s;
    const d = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
    if (isNaN(d.getTime())) return s;
    return `${d.getDate()} ${BULAN_INDO[d.getMonth()]} ${d.getFullYear()}`;
  }

  function formatBarisTempatTanggalJurnal(tempatRaw, tanggalRaw) {
    const tempat = str(tempatRaw) || 'Pasuruan';
    const tanggal = str(tanggalRaw);
    return tanggal ? `${tempat}, ${tanggal}` : `${tempat}, .........................`;
  }

  function updatePreviewTempatTanggalJurnal() {
    const el = document.getElementById('pu-jgw-preview-ttd-tgl');
    if (!el) return;
    const teks = formatBarisTempatTanggalJurnal(
      document.getElementById('pu-jgw-tempat')?.value,
      document.getElementById('pu-jgw-tanggal')?.value
    );
    el.innerHTML = `Pratinjau baris tanggal: <b>${escHtml(teks)}</b>`;
  }

  global.syncTanggalJurnalWaliDariPicker = function () {
    const iso = document.getElementById('pu-jgw-tgl-picker')?.value || '';
    const inp = document.getElementById('pu-jgw-tanggal');
    if (inp) inp.value = formatTanggalIndonesiaTanpaHari(iso);
    updatePreviewTempatTanggalJurnal();
  };

  global.bukaModalJurnalGuruWali = async function () {
    if (!document.getElementById('modalUnduhJurnalGuruWali')) injectModalsPusatUnduhan();

    const modal = getModalSafe('modalUnduhJurnalGuruWali');
    if (modal) modal.show();

    try {
      await loadDataPusatUnduhanLengkap(false);
    } catch (err) {
      Swal.fire('Error', err.message, 'error');
      return;
    }

    const d = PU.data;
    const selKel = document.getElementById('pu-jgw-kelompok');
    let opts = '<option value="ALL">-- Semua Kelompok Guru Wali --</option>';
    d.dataGuruWali.forEach(w => {
      opts += `<option value="${escHtml(w.id)}">${escHtml(w.nama)} ${w.guru ? '(' + escHtml(w.guru) + ')' : ''}</option>`;
    });
    opts += '<option value="TEMPLATE">-- Cetak 1 Lembar Template Kosong --</option>';
    selKel.innerHTML = opts;

    const infoKs = document.getElementById('pu-jgw-info-ks');
    if (infoKs) {
      infoKs.innerHTML = `Profil Admin: <b>${escHtml(d.profil.kepsek || '-')}</b> (NIP. ${escHtml(d.profil.nipKepsek || '-')})`;
    }

    const inpTempat = document.getElementById('pu-jgw-tempat');
    if (inpTempat && !inpTempat.value) {
      inpTempat.value = getKotaDariNaskah(d.naskah, d.profil) || 'Pasuruan';
    }
    if (inpTempat && !inpTempat.dataset.boundPreview) {
      inpTempat.dataset.boundPreview = '1';
      inpTempat.addEventListener('input', updatePreviewTempatTanggalJurnal);
    }
    const inpTgl = document.getElementById('pu-jgw-tanggal');
    if (inpTgl && !inpTgl.dataset.boundPreview) {
      inpTgl.dataset.boundPreview = '1';
      inpTgl.addEventListener('input', updatePreviewTempatTanggalJurnal);
    }

    updatePreviewTempatTanggalJurnal();
    global.onChangeKelompokJurnalWali();
  };

  global.onChangeKelompokJurnalWali = function () {
    if (!PU.data) return;
    const selKel = document.getElementById('pu-jgw-kelompok');
    const selSiswa = document.getElementById('pu-jgw-siswa');
    const kategori = document.getElementById('pu-jgw-kategori')?.value || '1';
    if (!selKel || !selSiswa) return;

    const pilihKel = selKel.value;
    if (pilihKel === 'TEMPLATE') {
      selSiswa.innerHTML = '<option value="TEMPLATE">1 Lembar Template Kosong</option>';
      return;
    }

    if (pilihKel === 'ALL') {
      const total = filterSiswaByKategori(PU.data.anggotaGuruWali, kategori).length;
      selSiswa.innerHTML = `
        <option value="ALL">Semua Siswa di Semua Kelompok (${total} Halaman)</option>
        <option value="TEMPLATE_PER_KELOMPOK">1 Lembar Kosong per Kelompok (${PU.data.dataGuruWali.length} Halaman)</option>
      `;
      return;
    }

    const waliObj = PU.data.dataGuruWali.find(w => w.id === pilihKel);
    if (!waliObj) {
      selSiswa.innerHTML = '<option value="ALL">Semua Siswa</option>';
      return;
    }

    const anggota = filterSiswaByKategori(
      PU.data.anggotaGuruWali.filter(a => a.idWali === waliObj.id || str(a.namaKelas).toLowerCase() === str(waliObj.nama).toLowerCase()),
      kategori
    );

    let opts = `<option value="ALL">Semua Siswa pada Kelompok ${escHtml(waliObj.nama)} (${anggota.length} Halaman)</option>`;
    opts += `<option value="TEMPLATE_KELOMPOK">1 Lembar Kosong untuk Kelompok ${escHtml(waliObj.nama)}</option>`;
    anggota.forEach((a, idx) => {
      opts += `<option value="IDX_${idx}">${idx + 1}. ${escHtml(formatTeksModeSiswa(a.nama))}${a.kelas ? ' (' + escHtml(a.kelas) + ')' : ''}</option>`;
    });
    selSiswa.innerHTML = opts;
  };

  // ==========================================================================
  // 8. HELPER LOGO PNG (PDF & EXCELJS), KOP SURAT, ANTI-WRAP & AUTO-FIT 1 HALAMAN
  // ==========================================================================
  function konversiImgKePNGObj(img) {
    const w = img.naturalWidth || img.width || 120;
    const h = img.naturalHeight || img.height || 120;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/png');
    return {
      dataUrl,
      base64: dataUrl.split(',')[1],
      width: w,
      height: h,
      ratio: w / Math.max(h, 1)
    };
  }

  function loadImageViaElement(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      const timer = setTimeout(() => resolve(null), 5000);
      img.onload = function () {
        clearTimeout(timer);
        try {
          resolve(konversiImgKePNGObj(img));
        } catch (_) {
          resolve(null);
        }
      };
      img.onerror = function () {
        clearTimeout(timer);
        resolve(null);
      };
      img.src = src;
    });
  }

  async function muatGambarSebagaiPNG(src) {
    const u = str(src);
    if (!u) return null;
    if (PU.imgCache[u] !== undefined) return PU.imgCache[u];

    // 1. Coba muat via Image + Canvas (menghasilkan PNG murni + rasio akurat)
    let hasil = await loadImageViaElement(u);

    // 2. Jika gagal dan URL berupa http(s), coba fetch blob -> FileReader -> Canvas
    if (!hasil && /^https?:\/\//i.test(u) && typeof fetch === 'function') {
      try {
        const resp = await fetch(u, { mode: 'cors' });
        if (resp.ok) {
          const blob = await resp.blob();
          const b64Url = await new Promise((res) => {
            const fr = new FileReader();
            fr.onload = () => res(fr.result || null);
            fr.onerror = () => res(null);
            fr.readAsDataURL(blob);
          });
          if (b64Url) hasil = await loadImageViaElement(b64Url);
        }
      } catch (_) {}
    }

    // 3. Fallback terakhir jika sudah berupa data:image/png;base64,...
    if (!hasil && /^data:image\/png;base64,/i.test(u)) {
      hasil = {
        dataUrl: u,
        base64: u.split(',')[1],
        width: 120,
        height: 120,
        ratio: 1
      };
    }

    PU.imgCache[u] = hasil || null;
    return PU.imgCache[u];
  }

  async function siapkanKeduaLogo(naskah) {
    const n = naskah || {};
    const showPemda = n.showPemda !== undefined ? Boolean(n.showPemda) : Boolean(n.tampilPemda);
    const showSekolah = n.showSekolah !== undefined ? Boolean(n.showSekolah) : Boolean(n.tampilSekolah);
    const srcPemda = str(n.logoPemda || n.urlPemda);
    const srcSekolah = str(n.logoSekolah || n.urlSekolah);
    const [pemda, sekolah] = await Promise.all([
      (showPemda && srcPemda) ? muatGambarSebagaiPNG(srcPemda) : Promise.resolve(null),
      (showSekolah && srcSekolah) ? muatGambarSebagaiPNG(srcSekolah) : Promise.resolve(null)
    ]);
    return { pemda, sekolah };
  }

  function gambarKopSuratPDF(doc, naskah, logos, marginX, startY, isCompact) {
    const pageW = doc.internal.pageSize.getWidth();
    const contentW = pageW - marginX * 2;
    const centerX = pageW / 2;
    const compact = Boolean(isCompact);

    const maxLogoH = compact ? 16.5 : 19.5;
    const maxLogoW = compact ? 17.5 : 21;

    if (logos && logos.pemda && logos.pemda.dataUrl) {
      const ratio = logos.pemda.ratio || 1;
      let hP = maxLogoH;
      let wP = hP * ratio;
      if (wP > maxLogoW) { wP = maxLogoW; hP = wP / ratio; }
      try {
        doc.addImage(
          logos.pemda.dataUrl, 'PNG',
          marginX + 1.5 + (maxLogoW - wP) / 2,
          startY + 0.5 + (maxLogoH - hP) / 2,
          wP, hP
        );
      } catch (_) {}
    }

    if (logos && logos.sekolah && logos.sekolah.dataUrl) {
      const ratio = logos.sekolah.ratio || 1;
      let hS = maxLogoH;
      let wS = hS * ratio;
      if (wS > maxLogoW) { wS = maxLogoW; hS = wS / ratio; }
      try {
        doc.addImage(
          logos.sekolah.dataUrl, 'PNG',
          (pageW - marginX - maxLogoW - 1.5) + (maxLogoW - wS) / 2,
          startY + 0.5 + (maxLogoH - hS) / 2,
          wS, hS
        );
      } catch (_) {}
    }

    let y = startY + (compact ? 3.2 : 3.8);
    doc.setTextColor(0, 0, 0);
    doc.setFont('times', 'bold');
    if (naskah.baris1) {
      doc.setFontSize(compact ? 9.5 : 11);
      doc.text(naskah.baris1, centerX, y, { align: 'center' });
      y += compact ? 3.4 : 4.1;
    }
    if (naskah.baris2) {
      doc.setFontSize(compact ? 9.5 : 11);
      doc.text(naskah.baris2, centerX, y, { align: 'center' });
      y += compact ? 3.8 : 4.6;
    }
    if (naskah.baris3) {
      doc.setFont('times', 'bold');
      doc.setFontSize(compact ? 12 : 13.5);
      doc.text(naskah.baris3, centerX, y, { align: 'center' });
      y += compact ? 3.4 : 4.0;
    }
    doc.setFont('times', 'normal');
    doc.setFontSize(compact ? 7.5 : 8.2);
    const maxTextW = contentW - (maxLogoW * 2 + 8);
    if (naskah.baris4) {
      doc.text(naskah.baris4, centerX, y, { align: 'center', maxWidth: maxTextW });
      y += compact ? 2.8 : 3.2;
    }
    if (naskah.baris5) {
      doc.text(naskah.baris5, centerX, y, { align: 'center', maxWidth: maxTextW });
      y += compact ? 2.8 : 3.2;
    }
    if (naskah.baris6) {
      doc.text(naskah.baris6, centerX, y, { align: 'center', maxWidth: maxTextW });
      y += compact ? 2.6 : 3.0;
    }

    const lineY = Math.max(y + 0.4, startY + maxLogoH + 1.8);
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.8);
    doc.line(marginX, lineY, pageW - marginX, lineY);
    doc.setLineWidth(0.25);
    doc.line(marginX, lineY + 1.0, pageW - marginX, lineY + 1.0);

    return lineY + (compact ? 3.2 : 4.0);
  }

  // Paksa teks 1 baris penuh (Anti-Turun Baris) untuk sel Nama Siswa, NISN/NIS, & Ortu di jsPDF
  function fitTeksSatuBarisPDF(doc, cell, colWidthMm, padLR, baseFs, minFs) {
    const raw = (Array.isArray(cell.text) ? cell.text.join(' ') : str(cell.raw !== undefined ? cell.raw : cell.text))
      .replace(/\s+/g, ' ')
      .trim();
    if (!raw) return;

    const availW = Math.max(8, colWidthMm - (padLR * 2) - 0.8);
    let fs = baseFs || cell.styles.fontSize || 8.5;
    const batasMin = minFs || 4.8;

    doc.setFont('times', cell.styles.fontStyle || 'normal');
    doc.setFontSize(fs);
    while (fs > batasMin && doc.getTextWidth(raw) > availW) {
      fs = +(fs - 0.25).toFixed(2);
      doc.setFontSize(fs);
    }

    cell.styles.fontSize = fs;
    cell.styles.overflow = 'hidden';
    cell.text = [raw];
  }

  // Kalkulator Layout Wajib 1 Halaman F4 PDF (menyesuaikan jumlah siswa, kop, dan blok TTD/rekap)
  function hitungLayoutSatuHalamanPDF(opts) {
    const pageH = opts.pageH;
    const startY = opts.startY;
    const n = Math.max(opts.jumlahSiswa || 1, 1);
    const marginBottom = opts.marginBottom !== undefined ? opts.marginBottom : 4.5;
    const headH = opts.tinggiHead !== undefined ? opts.tinggiHead : 11;
    const ttdH = opts.butuhTtd ? (pageH <= 220 ? 24.5 : 29) : 0;
    const rekapH = opts.tinggiRekap || 0;

    const ruangBody = Math.max(42, pageH - marginBottom - startY - headH - ttdH - rekapH);
    const maxRowH = ruangBody / n;

    let fs = opts.idealFs || 9.0;
    let padV = opts.idealPadV || 1.4;
    const minFs = opts.minFs || 5.5;
    const minPadV = opts.minPadV !== undefined ? opts.minPadV : 0.35;

    const estH = (f, p) => (f * 0.3528 * 1.18) + (p * 2);

    while (estH(fs, padV) > maxRowH && padV > minPadV) {
      padV = +(padV - 0.08).toFixed(2);
    }
    while (estH(fs, padV) > maxRowH && fs > minFs) {
      fs = +(fs - 0.2).toFixed(2);
    }

    // Jika ruang masih sangat lega, sedikit pertebal padding (maksimal 2.4mm) agar proporsional
    if (opts.stretchIfSpacious !== false && estH(fs, padV) < maxRowH * 0.85) {
      const targetPad = Math.min(opts.maxPadV || 2.1, (maxRowH - (fs * 0.3528 * 1.18)) / 2);
      if (targetPad > padV) padV = +targetPad.toFixed(2);
    }

    return {
      fontSize: +fs.toFixed(2),
      padV: +Math.max(minPadV, padV).toFixed(2),
      maxRowH: +maxRowH.toFixed(2)
    };
  }

  // Blok TTD PDF: dijamin TIDAK PERNAH loncat halaman 2 (adaptif terhadap sisa ruang bawah)
  function gambarBlokTandaTanganPDF(doc, opsi) {
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const isLand = pageW > pageH;
    const marginBottom = isLand ? 3.5 : 4.5;
    const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 120;
    const sisaY = pageH - marginBottom - finalY;

    // Hitung jarak & font adaptif agar selalu pas di halaman 1
    let gapTop = isLand ? 3.5 : 5.0;
    let fs = isLand ? 8.5 : 9.2;
    let lineStep = isLand ? 3.6 : 4.1;
    let ttdSpace = isLand ? 12.5 : 16.0;

    const totalNeed = () => gapTop + lineStep + ttdSpace + lineStep;
    if (totalNeed() > sisaY) {
      gapTop = Math.max(1.8, Math.min(gapTop, sisaY * 0.12));
      const sisaSetelahGap = Math.max(12, sisaY - gapTop);
      if (sisaSetelahGap < 22) {
        fs = 7.6;
        lineStep = 3.1;
        ttdSpace = Math.max(6.5, sisaSetelahGap - (lineStep * 2));
      } else {
        fs = 8.2;
        lineStep = 3.5;
        ttdSpace = Math.max(9.0, sisaSetelahGap - (lineStep * 2));
      }
    }

    const y = finalY + gapTop;
    const leftX = opsi.marginX + (isLand ? 18 : 10);
    const rightX = pageW - opsi.marginX - (isLand ? 82 : 68);
    const kota = opsi.kota || 'Pasuruan';

    doc.setFont('times', 'normal');
    doc.setFontSize(fs);
    doc.setTextColor(0, 0, 0);

    if (opsi.tampilKepsek !== false) {
      doc.text('Mengetahui,', leftX, y);
      doc.text(opsi.jabatanKepsek || `Kepala ${opsi.namaSekolah || 'Sekolah'},`, leftX, y + lineStep);
      doc.setFont('times', 'bold');
      doc.text(opsi.namaKepsek || '-', leftX, y + lineStep + ttdSpace);
      doc.setFont('times', 'normal');
      doc.text(`NIP. ${opsi.nipKepsek || '-'}`, leftX, y + (lineStep * 2) + ttdSpace);
    }

    if (opsi.tampilKanan !== false) {
      doc.text(`${kota}, ........................................`, rightX, y);
      doc.text(opsi.jabatanKanan || 'Guru Mata Pelajaran', rightX, y + lineStep);
      if (opsi.namaKanan) {
        doc.setFont('times', 'bold');
        doc.text(opsi.namaKanan, rightX, y + lineStep + ttdSpace);
        doc.setFont('times', 'normal');
        doc.text(`NIP. ${opsi.nipKanan || '-'}`, rightX, y + (lineStep * 2) + ttdSpace);
      } else {
        doc.text('................................................', rightX, y + lineStep + ttdSpace);
        doc.text('NIP. ........................................', rightX, y + (lineStep * 2) + ttdSpace);
      }
    }
  }

  function cariGuruPlotting(kelasNama, mapelNama) {
    if (!PU.data || !mapelNama) return null;
    const kLow = str(kelasNama).toLowerCase();
    const mLow = str(mapelNama).toLowerCase();
    return PU.data.dataPembelajaran.find(
      p => str(p.kelas).toLowerCase() === kLow && str(p.mapel).toLowerCase() === mLow
    ) || null;
  }

  function pilihDaftarKelasTarget(lingkup, spesifik) {
    const allKelas = PU.data.dataKelas.slice().sort((a, b) => compareKelasNatural(a.nama, b.nama));
    if (lingkup === 'tingkat') {
      return allKelas.filter(k => str(k.tingkat || getTingkatDariKelas(k.nama)).toUpperCase() === str(spesifik).toUpperCase());
    }
    if (lingkup === 'kelas') {
      return allKelas.filter(k => str(k.nama).toUpperCase() === str(spesifik).toUpperCase());
    }
    return allKelas;
  }

  // ==========================================================================
  // 9. HELPER EXCELJS (F4 1 HALAMAN, KOP + LOGO PNG, TANDA TANGAN, DOWNLOAD)
  // ==========================================================================
  async function downloadExcelWorkbook(workbook, filename) {
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function buatSheetNameAman(raw, usedSet) {
    let base = str(raw).replace(/[\\/*?:[\]]/g, '').slice(0, 28) || 'Sheet';
    let candidate = base;
    let idx = 2;
    while (usedSet.has(candidate.toLowerCase())) {
      candidate = `${base.slice(0, 25)}_${idx++}`;
    }
    usedSet.add(candidate.toLowerCase());
    return candidate;
  }

  function buatPageSetupF4Excel(orientation, customMargins) {
    const isLand = orientation === 'landscape';
    return {
      paperSize: 14, // Folio / F4 (8.5 x 13 in) sesuai DAFTAR NAMA KELAS.xlsx
      orientation: isLand ? 'landscape' : 'portrait',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 1, // Wajib 1 Halaman!
      horizontalCentered: true,
      margins: customMargins || (isLand
        ? { left: 0.2, right: 0.2, top: 0.22, bottom: 0.2, header: 0.1, footer: 0.1 }
        : { left: 0.3, right: 0.3, top: 0.32, bottom: 0.25, header: 0.12, footer: 0.12 })
    };
  }

  function hitungColLogoKananExcel(ws, totalCols, wPx) {
    let accPx = 0;
    for (let c = totalCols; c >= 1; c--) {
      const colW = (ws.getColumn(c).width || 8.43) * 7.2;
      if (accPx + colW >= wPx + 6) {
        const sisaPx = Math.max(0, (wPx + 6) - accPx);
        return Math.max(0.5, (c - 1) + Math.max(0, 1 - (sisaPx / Math.max(colW, 1))));
      }
      accPx += colW;
    }
    return Math.max(0.5, totalCols - 1);
  }

  function tambahKopExcel(wb, ws, naskah, logos, totalCols) {
    const kopRows = [
      { text: str(naskah.baris1), size: 11, bold: true,  h: 15 },
      { text: str(naskah.baris2), size: 11, bold: true,  h: 15 },
      { text: str(naskah.baris3), size: 14, bold: true,  h: 19 },
      { text: str(naskah.baris4), size: 8.5, bold: false, h: 12 },
      { text: str(naskah.baris5), size: 8.5, bold: false, h: 12 },
      { text: str(naskah.baris6), size: 8.5, bold: false, h: 13 }
    ];

    kopRows.forEach((k, i) => {
      const r = i + 1;
      ws.mergeCells(r, 1, r, totalCols);
      const cell = ws.getCell(r, 1);
      cell.value = k.text;
      cell.font = { name: 'Times New Roman', size: k.size, bold: k.bold, color: { argb: 'FF000000' } };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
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
      const hPx = 74;
      if (logos && logos.pemda && logos.pemda.base64) {
        const imgIdP = wb.addImage({ base64: logos.pemda.base64, extension: 'png' });
        const wP = Math.min(76, Math.round(hPx * (logos.pemda.ratio || 1)));
        ws.addImage(imgIdP, {
          tl: { col: 0.15, row: 0.15 },
          ext: { width: wP, height: hPx }
        });
      }
      if (logos && logos.sekolah && logos.sekolah.base64) {
        const imgIdS = wb.addImage({ base64: logos.sekolah.base64, extension: 'png' });
        const wS = Math.min(76, Math.round(hPx * (logos.sekolah.ratio || 1)));
        ws.addImage(imgIdS, {
          tl: { col: hitungColLogoKananExcel(ws, totalCols, wS), row: 0.15 },
          ext: { width: wS, height: hPx }
        });
      }
    } catch (e) {
      console.warn('[Pusat Unduhan] Gagal menyisipkan logo Excel:', e);
    }

    ws.getRow(8).height = 6;
    return 9;
  }

  function tambahBlokTtdExcel(ws, startRow, totalCols, opsi) {
    const r = startRow + 1;
    const colKananStart = Math.max(4, Math.floor(totalCols * 0.62));
    const colKiriEnd = Math.min(colKananStart - 1, Math.max(3, Math.floor(totalCols * 0.42)));
    const kota = opsi.kota || 'Pasuruan';

    const setLine = (rowIdx, c1, c2, text, bold) => {
      if (c2 > c1) ws.mergeCells(rowIdx, c1, rowIdx, c2);
      const cell = ws.getCell(rowIdx, c1);
      cell.value = text;
      cell.font = { name: 'Times New Roman', size: 9.5, bold: !!bold, color: { argb: 'FF000000' } };
      cell.alignment = { horizontal: 'left', vertical: 'middle' };
      ws.getRow(rowIdx).height = 14.5;
    };

    ws.getRow(r + 2).height = 12;
    ws.getRow(r + 3).height = 12;
    ws.getRow(r + 4).height = 12;

    if (opsi.tampilKepsek !== false) {
      setLine(r, 2, colKiriEnd, 'Mengetahui,', false);
      setLine(r + 1, 2, colKiriEnd, opsi.jabatanKepsek || `Kepala ${opsi.namaSekolah || 'Sekolah'},`, false);
      setLine(r + 5, 2, colKiriEnd, opsi.namaKepsek || '-', true);
      setLine(r + 6, 2, colKiriEnd, `NIP. ${opsi.nipKepsek || '-'}`, false);
    }

    if (opsi.tampilKanan !== false) {
      setLine(r, colKananStart, totalCols, `${kota}, ........................................`, false);
      setLine(r + 1, colKananStart, totalCols, opsi.jabatanKanan || 'Guru Mata Pelajaran', false);
      if (opsi.namaKanan) {
        setLine(r + 5, colKananStart, totalCols, opsi.namaKanan, true);
        setLine(r + 6, colKananStart, totalCols, `NIP. ${opsi.nipKanan || '-'}`, false);
      } else {
        setLine(r + 5, colKananStart, totalCols, '................................................', false);
        setLine(r + 6, colKananStart, totalCols, 'NIP. ........................................', false);
      }
    }
  }

  // ==========================================================================
  // 10. PROSES UNDUH KATEGORI 1: ABSENSI & DAFTAR NAMA (KELAS, EKSKUL, WALI)
  // ==========================================================================
  function kumpulkanGrupAbsensi() {
    const jenis = document.getElementById('pu-abs-jenis').value;
    const kategori = document.getElementById('pu-abs-kategori').value;
    const modeGuru = document.getElementById('pu-abs-mode-guru').value;
    const mapelTerpilih = document.getElementById('pu-abs-mapel') ? document.getElementById('pu-abs-mapel').value : '';
    const d = PU.data;
    const groups = [];

    if (jenis === 'kelas') {
      const lingkup = document.getElementById('pu-abs-lingkup').value;
      const spesifik = document.getElementById('pu-abs-spesifik').value;
      const targetKelas = pilihDaftarKelasTarget(lingkup, spesifik);

      targetKelas.forEach(k => {
        const siswaKelas = filterSiswaByKategori(
          d.dataSiswa.filter(s => str(s.kelas).toUpperCase() === str(k.nama).toUpperCase()),
          kategori
        );
        if (siswaKelas.length === 0) return;

        let namaKanan = '';
        let nipKanan = '';
        let jabatanKanan = 'Guru Mata Pelajaran';
        let infoMapel = '';

        if (modeGuru === 'wali-kelas') {
          jabatanKanan = `Wali Kelas ${k.nama}`;
          namaKanan = k.wali || '';
          nipKanan = k.nip || '-';
        } else if (modeGuru === 'plotting') {
          jabatanKanan = 'Guru Mata Pelajaran';
          infoMapel = mapelTerpilih;
          const plot = cariGuruPlotting(k.nama, mapelTerpilih);
          if (plot) {
            namaKanan = plot.guru || '';
            nipKanan = plot.nip || '-';
          }
        }

        groups.push({
          jenis: 'kelas',
          labelUtama: `KELAS : ${k.nama}`,
          labelRekapKiri: 'WALI KELAS',
          nilaiRekapPengampu: k.wali || '-',
          namaSheet: k.nama,
          subInfo: infoMapel ? `MATA PELAJARAN : ${infoMapel}` : '',
          kelasObj: k,
          siswa: siswaKelas,
          jabatanKanan,
          namaKanan,
          nipKanan
        });
      });
    } else if (jenis === 'ekskul') {
      const pilihId = document.getElementById('pu-abs-spesifik').value;
      const targetEks = (pilihId === 'ALL') ? d.dataEkskul : d.dataEkskul.filter(e => e.id === pilihId);

      targetEks.forEach(e => {
        const ang = filterSiswaByKategori(
          d.anggotaEkskul.filter(a => a.idEkskul === e.id || str(a.namaEkskul).toLowerCase() === str(e.nama).toLowerCase()),
          kategori
        );
        if (ang.length === 0) return;

        groups.push({
          jenis: 'ekskul',
          labelUtama: `EKSTRAKURIKULER : ${e.nama.toUpperCase()}`,
          labelRekapKiri: 'PEMBINA',
          nilaiRekapPengampu: e.guru || '-',
          namaSheet: e.nama,
          subInfo: '',
          kelasObj: null,
          siswa: ang,
          jabatanKanan: 'Pembina Ekstrakurikuler',
          namaKanan: (modeGuru === 'kosong') ? '' : (e.guru || ''),
          nipKanan: (modeGuru === 'kosong') ? '' : (e.nip || '-')
        });
      });
    } else if (jenis === 'wali') {
      const pilihId = document.getElementById('pu-abs-spesifik').value;
      const targetWali = (pilihId === 'ALL') ? d.dataGuruWali : d.dataGuruWali.filter(w => w.id === pilihId);

      targetWali.forEach(w => {
        const ang = filterSiswaByKategori(
          d.anggotaGuruWali.filter(a => a.idWali === w.id || str(a.namaKelas).toLowerCase() === str(w.nama).toLowerCase()),
          kategori
        );
        if (ang.length === 0) return;

        groups.push({
          jenis: 'wali',
          labelUtama: `GURU WALI : ${w.nama.toUpperCase()}`,
          labelRekapKiri: 'GURU WALI',
          nilaiRekapPengampu: w.guru || '-',
          namaSheet: w.nama,
          subInfo: w.guru ? `Guru Wali : ${w.guru}` : '',
          kelasObj: null,
          siswa: ang,
          jabatanKanan: 'Guru Wali',
          namaKanan: (modeGuru === 'kosong') ? '' : (w.guru || ''),
          nipKanan: (modeGuru === 'kosong') ? '' : (w.nip || '-')
        });
      });
    }

    return groups;
  }

  global.prosesUnduhAbsensi = async function (tipeFile) {
    try {
      await loadDataPusatUnduhanLengkap(false);
      const formatDok = document.getElementById('pu-abs-format').value;
      const pakaiKop = document.getElementById('pu-abs-kop').value === 'ya';
      const jmlKolomTgl = Math.min(31, Math.max(1, parseInt(document.getElementById('pu-abs-jml-kolom').value, 10) || 24));
      const jenis = document.getElementById('pu-abs-jenis').value;

      const groups = kumpulkanGrupAbsensi();
      if (groups.length === 0) {
        Swal.fire('Data Kosong', 'Tidak ada siswa yang sesuai dengan filter yang dipilih.', 'warning');
        return;
      }

      Swal.fire({
        title: 'Menyiapkan Dokumen...',
        text: `Memproses ${groups.length} lembar ${formatDok === 'absensi' ? 'Daftar Absensi' : 'Daftar Nama'} (${tipeFile.toUpperCase()})`,
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });

      const prefix = formatDok === 'absensi' ? 'Daftar_Absensi' : 'Daftar_Nama';
      const labelJenis = jenis === 'kelas' ? 'Kelas' : (jenis === 'ekskul' ? 'Ekskul' : 'Guru_Wali');
      const suffix = groups.length === 1 ? sanitizeFilename(groups[0].namaSheet) : 'Semua';

      if (tipeFile === 'pdf') {
        if (formatDok === 'daftar-nama') {
          await generatePdfDaftarNama(groups, pakaiKop, `${prefix}_${labelJenis}_${suffix}.pdf`);
        } else {
          await generatePdfDaftarAbsensi(groups, pakaiKop, jmlKolomTgl, `${prefix}_${labelJenis}_${suffix}.pdf`);
        }
      } else {
        if (formatDok === 'daftar-nama') {
          await generateExcelDaftarNama(groups, pakaiKop, `${prefix}_${labelJenis}_${suffix}.xlsx`);
        } else {
          await generateExcelDaftarAbsensi(groups, pakaiKop, jmlKolomTgl, `${prefix}_${labelJenis}_${suffix}.xlsx`);
        }
      }

      Swal.close();
      const m = getModalSafe('modalUnduhAbsensi');
      if (m) m.hide();
    } catch (err) {
      console.error('[Pusat Unduhan Absensi Error]', err);
      Swal.fire('Gagal Membuat Dokumen', err.message || 'Terjadi kesalahan.', 'error');
    }
  };

  // --- 10A. PDF DAFTAR NAMA (13 KOLOM A-M PERSIS DAFTAR NAMA KELAS.xlsx, F4 PORTRAIT 1 HALAMAN) ---
  async function generatePdfDaftarNama(groups, pakaiKop, filename) {
    const { jsPDF } = global.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [215, 330] });
    const d = PU.data;
    const logos = pakaiKop ? await siapkanKeduaLogo(d.naskah) : { pemda: null, sekolah: null };
    const marginX = 9;
    const pageW = 215;
    const pageH = 330;
    const contentW = pageW - marginX * 2; // 197 mm

    // Proporsi 13 kolom identik DAFTAR NAMA KELAS.xlsx:
    // No(9), NISN/NIS(34), NAMA(67), L/P(10), 9 kolom kosong x 8.55mm = 77mm -> Total = 197mm
    const wNo = 9;
    const wNis = 34;
    const wNama = 67;
    const wLp = 10;
    const jmlKosong = 9;
    const wKosong = +((contentW - (wNo + wNis + wNama + wLp)) / jmlKosong).toFixed(2);

    for (let i = 0; i < groups.length; i++) {
      if (i > 0) doc.addPage([215, 330], 'portrait');
      const g = groups[i];
      let y = 7;

      if (pakaiKop) {
        y = gambarKopSuratPDF(doc, d.naskah, logos, marginX, y, false);
      }

      // Baris Info Kiri (KELAS / EKSTRAKURIKULER / GURU WALI) & Kanan (TAHUN PELAJARAN) seperti baris 9 xlsx
      doc.setTextColor(0, 0, 0);
      doc.setFont('times', 'bold');
      doc.setFontSize(10);
      doc.text(g.labelUtama, marginX, y + 2);
      doc.text(`TAHUN PELAJARAN : ${d.profil.tapel || '-'}`, pageW - marginX, y + 2, { align: 'right' });
      y += 5;

      // Header 2 tingkat identik A10:M11 pada DAFTAR NAMA KELAS.xlsx
      const headRow1 = [
        { content: 'No.', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'NISN / NIS', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'NAMA', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'L/P', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: '', colSpan: jmlKosong, styles: { halign: 'center', valign: 'middle', minCellHeight: 4.5 } }
      ];
      const headRow2 = [];
      for (let k = 0; k < jmlKosong; k++) {
        headRow2.push({ content: '', styles: { minCellHeight: 4.5 } });
      }

      let jmlL = 0;
      let jmlP = 0;
      const body = g.siswa.map((s, idx) => {
        const jk = str(s.jk).toUpperCase().charAt(0);
        if (jk === 'L') jmlL++;
        else if (jk === 'P') jmlP++;
        const row = [idx + 1, formatNisnNis(s), formatTeksModeSiswa(s.nama), jk || '-'];
        for (let k = 0; k < jmlKosong; k++) row.push('');
        return row;
      });

      const colStyles = {
        0: { cellWidth: wNo, halign: 'center' },
        1: { cellWidth: wNis, halign: 'center' },
        2: { cellWidth: wNama, halign: 'left' },
        3: { cellWidth: wLp, halign: 'center' }
      };
      for (let k = 0; k < jmlKosong; k++) {
        colStyles[4 + k] = { cellWidth: wKosong, halign: 'center' };
      }

      const layout = hitungLayoutSatuHalamanPDF({
        pageH,
        startY: y,
        jumlahSiswa: g.siswa.length,
        tinggiHead: 10.5,
        butuhTtd: false,
        tinggiRekap: 20, // WALI KELAS, L, P, TOTAL
        marginBottom: 5,
        idealFs: 9.2,
        minFs: 5.5,
        idealPadV: 1.5,
        maxPadV: 2.0
      });

      doc.autoTable({
        startY: y,
        head: [headRow1, headRow2],
        body,
        theme: 'grid',
        margin: { left: marginX, right: marginX, top: 6, bottom: 5 },
        styles: {
          font: 'times',
          fontSize: layout.fontSize,
          textColor: [0, 0, 0],
          lineColor: [0, 0, 0],
          lineWidth: 0.2,
          cellPadding: { top: layout.padV, bottom: layout.padV, left: 1.3, right: 1.3 },
          valign: 'middle'
        },
        headStyles: {
          fillColor: [242, 242, 242],
          textColor: [0, 0, 0],
          fontStyle: 'bold',
          fontSize: 9
        },
        columnStyles: colStyles,
        didParseCell: function (hook) {
          if (hook.section === 'body') {
            if (hook.column.index === 1) {
              fitTeksSatuBarisPDF(doc, hook.cell, wNis, 1.3, layout.fontSize, 5.2);
            } else if (hook.column.index === 2) {
              const meta = getWarnaMetaSiswa(g.siswa[hook.row.index], g.kelasObj);
              hook.cell.styles.textColor = meta.rgbPdf;
              fitTeksSatuBarisPDF(doc, hook.cell, wNama, 1.3, layout.fontSize, 5.0);
            }
          }
        }
      });

      // Blok Rekap Bawah identik DAFTAR NAMA KELAS.xlsx (A45:M48, tanpa TTD)
      let yRekap = (doc.lastAutoTable ? doc.lastAutoTable.finalY : y + 40) + 4.5;
      const sisaRekap = pageH - 4 - yRekap;
      const stepR = Math.min(4.5, Math.max(3.3, sisaRekap / 4.2));
      doc.setFont('times', 'bold');
      doc.setFontSize(stepR < 3.8 ? 8.2 : 9.2);
      doc.setTextColor(0, 0, 0);

      const xVal = marginX + wNo + wNis;
      const barisRekap = [
        [g.labelRekapKiri || 'WALI KELAS', `: ${g.nilaiRekapPengampu || '-'}`],
        ['L', `: ${jmlL}`],
        ['P', `: ${jmlP}`],
        ['TOTAL', `: ${g.siswa.length}`]
      ];
      barisRekap.forEach((br, idxR) => {
        doc.text(br[0], marginX, yRekap + idxR * stepR);
        doc.text(br[1], xVal, yRekap + idxR * stepR);
      });
    }

    doc.save(filename);
  }

  // --- 10B. PDF DAFTAR ABSENSI (1–31 KOLOM TANGGAL, F4 LANDSCAPE WAJIB 1 HALAMAN) ---
  async function generatePdfDaftarAbsensi(groups, pakaiKop, jmlKolomTgl, filename) {
    const { jsPDF } = global.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [330, 215] });
    const d = PU.data;
    const logos = pakaiKop ? await siapkanKeduaLogo(d.naskah) : { pemda: null, sekolah: null };
    const marginX = 6;
    const pageW = 330;
    const pageH = 215;
    const contentW = pageW - marginX * 2; // 318 mm

    for (let i = 0; i < groups.length; i++) {
      if (i > 0) doc.addPage([330, 215], 'landscape');
      const g = groups[i];
      let y = 4.5;

      if (pakaiKop) {
        y = gambarKopSuratPDF(doc, d.naskah, logos, marginX, y, true);
      }

      doc.setFont('times', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(0, 0, 0);
      doc.text('DAFTAR KEHADIRAN MURID', pageW / 2, y + 1.5, { align: 'center' });
      y += 4.8;

      doc.setFontSize(9.2);
      doc.text(g.labelUtama, marginX, y);
      if (g.subInfo) {
        doc.text(g.subInfo, pageW / 2, y, { align: 'center' });
      }
      doc.setFont('times', 'normal');
      doc.setFontSize(8.8);
      doc.text(`Tahun Pelajaran : ${d.profil.tapel || '-'}  |  Semester : ${d.profil.semester || '-'}`, pageW - marginX, y, { align: 'right' });
      y += 2.6;

      // Lebar kolom proporsional F4 Landscape untuk 1..31 kolom tanggal
      const showKelasCol = g.jenis !== 'kelas';
      const wNo = 7.5;
      const wKls = showKelasCol ? 12 : 0;
      const wNama = jmlKolomTgl >= 28 ? (showKelasCol ? 48 : 54) : (showKelasCol ? 54 : 62);
      const wSIA = jmlKolomTgl >= 28 ? 5.8 : 6.5;
      const wKet = jmlKolomTgl >= 28 ? 14 : 18;
      const sisaLebarTgl = contentW - (wNo + wKls + wNama + wSIA * 3 + wKet);
      const wPerTgl = +(sisaLebarTgl / jmlKolomTgl).toFixed(2);

      const headRow1 = [
        { content: 'No.', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } }
      ];
      if (showKelasCol) {
        headRow1.push({ content: 'Kls', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } });
      }
      headRow1.push(
        { content: 'NAMA MURID', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: jmlKolomTgl <= 4 ? 'Tanggal' : 'Tanggal dan Keterangan Ketidakhadiran Murid', colSpan: jmlKolomTgl, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Jumlah', colSpan: 3, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Ket', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } }
      );

      const headRow2 = [];
      for (let t = 0; t < jmlKolomTgl; t++) {
        headRow2.push({ content: '', styles: { minCellHeight: 4.2 } });
      }
      headRow2.push(
        { content: 'S', styles: { halign: 'center', valign: 'middle' } },
        { content: 'I', styles: { halign: 'center', valign: 'middle' } },
        { content: 'A', styles: { halign: 'center', valign: 'middle' } }
      );

      const body = g.siswa.map((s, idx) => {
        const row = [idx + 1];
        if (showKelasCol) row.push(s.kelas || '-');
        row.push(formatTeksModeSiswa(s.nama));
        for (let t = 0; t < jmlKolomTgl; t++) row.push('');
        row.push('', '', '', '');
        return row;
      });

      const colStyles = {};
      let cIdx = 0;
      colStyles[cIdx++] = { cellWidth: wNo, halign: 'center' };
      if (showKelasCol) colStyles[cIdx++] = { cellWidth: wKls, halign: 'center' };
      const namaColIndex = cIdx;
      colStyles[cIdx++] = { cellWidth: wNama, halign: 'left' };
      for (let t = 0; t < jmlKolomTgl; t++) {
        colStyles[cIdx++] = { cellWidth: wPerTgl, halign: 'center' };
      }
      colStyles[cIdx++] = { cellWidth: wSIA, halign: 'center' };
      colStyles[cIdx++] = { cellWidth: wSIA, halign: 'center' };
      colStyles[cIdx++] = { cellWidth: wSIA, halign: 'center' };
      colStyles[cIdx++] = { cellWidth: wKet, halign: 'left' };

      const layout = hitungLayoutSatuHalamanPDF({
        pageH,
        startY: y,
        jumlahSiswa: g.siswa.length,
        tinggiHead: 9.5,
        butuhTtd: true,
        marginBottom: 4,
        idealFs: 8.5,
        minFs: 5.2,
        idealPadV: 1.0,
        minPadV: 0.28,
        maxPadV: 1.6
      });

      doc.autoTable({
        startY: y,
        head: [headRow1, headRow2],
        body,
        theme: 'grid',
        margin: { left: marginX, right: marginX, top: 4, bottom: 4 },
        styles: {
          font: 'times',
          fontSize: layout.fontSize,
          textColor: [0, 0, 0],
          lineColor: [0, 0, 0],
          lineWidth: 0.18,
          cellPadding: { top: layout.padV, bottom: layout.padV, left: 1.0, right: 1.0 },
          valign: 'middle'
        },
        headStyles: {
          fillColor: [242, 245, 250],
          textColor: [0, 0, 0],
          fontStyle: 'bold',
          fontSize: 7.8,
          cellPadding: { top: 0.9, bottom: 0.9, left: 0.6, right: 0.6 }
        },
        columnStyles: colStyles,
        didParseCell: function (hook) {
          if (hook.section === 'body' && hook.column.index === namaColIndex) {
            const meta = getWarnaMetaSiswa(g.siswa[hook.row.index], g.kelasObj);
            hook.cell.styles.textColor = meta.rgbPdf;
            fitTeksSatuBarisPDF(doc, hook.cell, wNama, 1.0, layout.fontSize, 4.8);
          }
        }
      });

      gambarBlokTandaTanganPDF(doc, {
        marginX,
        kota: getKotaDariNaskah(d.naskah, d.profil),
        namaSekolah: d.profil.namaSekolah,
        jabatanKepsek: d.profil.jabatanKepsek,
        namaKepsek: d.profil.kepsek,
        nipKepsek: d.profil.nipKepsek,
        jabatanKanan: g.jabatanKanan,
        namaKanan: g.namaKanan,
        nipKanan: g.nipKanan
      });
    }

    doc.save(filename);
  }

  // --- 10C. EXCEL DAFTAR NAMA (13 KOLOM A-M PERSIS DAFTAR NAMA KELAS.xlsx, F4 PORTRAIT 1 HALAMAN) ---
  async function generateExcelDaftarNama(groups, pakaiKop, filename) {
    const wb = new global.ExcelJS.Workbook();
    const d = PU.data;
    const logos = pakaiKop ? await siapkanKeduaLogo(d.naskah) : { pemda: null, sekolah: null };
    const usedNames = new Set();
    const totalCols = 13; // A..M

    groups.forEach(g => {
      const ws = wb.addWorksheet(buatSheetNameAman(g.namaSheet, usedNames), {
        pageSetup: buatPageSetupF4Excel('portrait', {
          left: 0.35, right: 0.35, top: 0.4, bottom: 0.3, header: 0.15, footer: 0.15
        })
      });

      // Lebar kolom persis DAFTAR NAMA KELAS.xlsx: A=5, B=20, C=34, D=5, E..M=4.8 (9 kolom kosong)
      const colsDef = [
        { width: 5.0 },
        { width: 20.0 },
        { width: 34.0 },
        { width: 5.0 }
      ];
      for (let k = 0; k < 9; k++) colsDef.push({ width: 4.8 });
      ws.columns = colsDef;

      let r = 1;
      if (pakaiKop) {
        r = tambahKopExcel(wb, ws, d.naskah, logos, totalCols); // returns 9
      }

      // Baris Info Kiri (A:D) & Kanan (E:M) identik baris 9 DAFTAR NAMA KELAS.xlsx
      ws.mergeCells(r, 1, r, 4);
      const cellKiri = ws.getCell(r, 1);
      cellKiri.value = g.labelUtama;
      cellKiri.font = { name: 'Times New Roman', size: 10, bold: true, color: { argb: 'FF000000' } };
      cellKiri.alignment = { horizontal: 'left', vertical: 'middle' };

      ws.mergeCells(r, 5, r, totalCols);
      const cellKanan = ws.getCell(r, 5);
      cellKanan.value = `TAHUN PELAJARAN : ${d.profil.tapel || '-'}`;
      cellKanan.font = { name: 'Times New Roman', size: 10, bold: true, color: { argb: 'FF000000' } };
      cellKanan.alignment = { horizontal: 'right', vertical: 'middle' };
      ws.getRow(r).height = 16;
      r++;

      // Header 2 baris identik A10:M11 pada DAFTAR NAMA KELAS.xlsx
      const rH1 = r;
      const rH2 = r + 1;
      ws.mergeCells(rH1, 1, rH2, 1); ws.getCell(rH1, 1).value = 'No.';
      ws.mergeCells(rH1, 2, rH2, 2); ws.getCell(rH1, 2).value = 'NISN / NIS';
      ws.mergeCells(rH1, 3, rH2, 3); ws.getCell(rH1, 3).value = 'NAMA';
      ws.mergeCells(rH1, 4, rH2, 4); ws.getCell(rH1, 4).value = 'L/P';
      ws.mergeCells(rH1, 5, rH1, totalCols); ws.getCell(rH1, 5).value = '';

      ws.getRow(rH1).height = 15;
      ws.getRow(rH2).height = 15;
      for (let hr = rH1; hr <= rH2; hr++) {
        for (let c = 1; c <= totalCols; c++) {
          const cell = ws.getCell(hr, c);
          cell.font = { name: 'Times New Roman', size: 10, bold: true, color: { argb: 'FF000000' } };
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F2F2' } };
          cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        }
      }

      r = rH2 + 1;
      let jmlL = 0;
      let jmlP = 0;
      const rowH = g.siswa.length > 36 ? 16.8 : (g.siswa.length > 32 ? 18.0 : 19.6);

      g.siswa.forEach((s, idx) => {
        const jk = str(s.jk).toUpperCase().charAt(0);
        if (jk === 'L') jmlL++;
        else if (jk === 'P') jmlP++;

        const row = ws.getRow(r);
        const metaWarna = getWarnaMetaSiswa(s, g.kelasObj);

        row.getCell(1).value = idx + 1;
        row.getCell(2).value = formatNisnNis(s);
        row.getCell(2).numFmt = '@';
        row.getCell(3).value = formatTeksModeSiswa(s.nama);
        row.getCell(4).value = jk || '-';
        for (let c = 5; c <= totalCols; c++) row.getCell(c).value = '';

        for (let c = 1; c <= totalCols; c++) {
          const cell = row.getCell(c);
          cell.font = {
            name: 'Times New Roman',
            size: 10,
            color: { argb: c === 3 ? metaWarna.argbExcel : 'FF000000' }
          };
          cell.alignment = {
            horizontal: c === 3 ? 'left' : 'center',
            vertical: 'middle',
            wrapText: false,
            shrinkToFit: (c === 2 || c === 3)
          };
          cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        }
        row.height = rowH;
        r++;
      });

      // 1 baris kosong + Rekap Bawah identik A45:M48 pada DAFTAR NAMA KELAS.xlsx
      r++;
      const rekapRows = [
        [g.labelRekapKiri || 'WALI KELAS', `: ${g.nilaiRekapPengampu || '-'}`],
        ['L', `: ${jmlL}`],
        ['P', `: ${jmlP}`],
        ['TOTAL', `: ${g.siswa.length}`]
      ];
      rekapRows.forEach(([lbl, val]) => {
        ws.mergeCells(r, 1, r, 2);
        ws.mergeCells(r, 3, r, totalCols);
        const cLbl = ws.getCell(r, 1);
        const cVal = ws.getCell(r, 3);
        cLbl.value = lbl;
        cVal.value = val;
        cLbl.font = { name: 'Times New Roman', size: 10, bold: true, color: { argb: 'FF000000' } };
        cVal.font = { name: 'Times New Roman', size: 10, bold: true, color: { argb: 'FF000000' } };
        cLbl.alignment = { horizontal: 'left', vertical: 'middle' };
        cVal.alignment = { horizontal: 'left', vertical: 'middle' };
        ws.getRow(r).height = 15;
        r++;
      });
    });

    await downloadExcelWorkbook(wb, filename);
  }

  // --- 10D. EXCEL DAFTAR ABSENSI (1–31 KOLOM TANGGAL, F4 LANDSCAPE WAJIB 1 HALAMAN) ---
  async function generateExcelDaftarAbsensi(groups, pakaiKop, jmlKolomTgl, filename) {
    const wb = new global.ExcelJS.Workbook();
    const d = PU.data;
    const logos = pakaiKop ? await siapkanKeduaLogo(d.naskah) : { pemda: null, sekolah: null };
    const usedNames = new Set();

    groups.forEach(g => {
      const showKelas = g.jenis !== 'kelas';
      const baseCols = showKelas ? 3 : 2;
      const totalCols = baseCols + jmlKolomTgl + 4; // + S, I, A, Ket

      const ws = wb.addWorksheet(buatSheetNameAman(g.namaSheet, usedNames), {
        pageSetup: buatPageSetupF4Excel('landscape')
      });

      // Lebar kolom dinamis menyesuaikan F4 Landscape (~165 karakter total) agar 1..31 kolom selalu proporsional
      const wNo = 4.5;
      const wKls = showKelas ? 7.5 : 0;
      const wNama = jmlKolomTgl >= 28 ? 30 : 34;
      const wSia = 3.8;
      const wKet = 11;
      const targetTotalW = 166;
      const sisaW = Math.max(jmlKolomTgl * 3.2, targetTotalW - (wNo + wKls + wNama + wSia * 3 + wKet));
      const wPerTgl = +Math.min(18, Math.max(3.2, sisaW / jmlKolomTgl)).toFixed(2);

      const colsDef = [{ width: wNo }];
      if (showKelas) colsDef.push({ width: wKls });
      colsDef.push({ width: wNama });
      for (let t = 0; t < jmlKolomTgl; t++) colsDef.push({ width: wPerTgl });
      colsDef.push({ width: wSia }, { width: wSia }, { width: wSia }, { width: wKet });
      ws.columns = colsDef;

      let r = 1;
      if (pakaiKop) r = tambahKopExcel(wb, ws, d.naskah, logos, totalCols);

      ws.mergeCells(r, 1, r, totalCols);
      ws.getCell(r, 1).value = 'DAFTAR KEHADIRAN MURID';
      ws.getCell(r, 1).font = { name: 'Times New Roman', size: 12, bold: true };
      ws.getCell(r, 1).alignment = { horizontal: 'center', vertical: 'middle' };
      ws.getRow(r).height = 17;
      r++;

      ws.mergeCells(r, 1, r, totalCols);
      const infoBar = [g.labelUtama, g.subInfo, `TP ${d.profil.tapel || '-'} / Smt ${d.profil.semester || '-'}`]
        .filter(Boolean).join('   |   ');
      ws.getCell(r, 1).value = infoBar;
      ws.getCell(r, 1).font = { name: 'Times New Roman', size: 10, bold: true };
      ws.getCell(r, 1).alignment = { horizontal: 'center', vertical: 'middle' };
      ws.getRow(r).height = 15;
      r++;

      const rHead1 = r;
      const rHead2 = r + 1;
      const colStartTgl = baseCols + 1;
      const colEndTgl = baseCols + jmlKolomTgl;
      const colS = colEndTgl + 1;
      const colKet = totalCols;

      ws.mergeCells(rHead1, 1, rHead2, 1);
      ws.getCell(rHead1, 1).value = 'No.';
      if (showKelas) {
        ws.mergeCells(rHead1, 2, rHead2, 2);
        ws.getCell(rHead1, 2).value = 'Kls';
      }
      ws.mergeCells(rHead1, baseCols, rHead2, baseCols);
      ws.getCell(rHead1, baseCols).value = 'NAMA MURID';

      if (colEndTgl > colStartTgl) {
        ws.mergeCells(rHead1, colStartTgl, rHead1, colEndTgl);
      }
      ws.getCell(rHead1, colStartTgl).value = jmlKolomTgl <= 4 ? 'Tanggal' : 'Tanggal dan Keterangan Ketidakhadiran Murid';

      ws.mergeCells(rHead1, colS, rHead1, colS + 2);
      ws.getCell(rHead1, colS).value = 'Jumlah';
      ws.getCell(rHead2, colS).value = 'S';
      ws.getCell(rHead2, colS + 1).value = 'I';
      ws.getCell(rHead2, colS + 2).value = 'A';

      ws.mergeCells(rHead1, colKet, rHead2, colKet);
      ws.getCell(rHead1, colKet).value = 'Ket';

      for (let hr = rHead1; hr <= rHead2; hr++) {
        ws.getRow(hr).height = 16;
        for (let c = 1; c <= totalCols; c++) {
          const cell = ws.getCell(hr, c);
          cell.font = { name: 'Times New Roman', size: 9, bold: true };
          cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F5FA' } };
          cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        }
      }

      r = rHead2 + 1;
      const bodyRowH = g.siswa.length > 35 ? 14.5 : (g.siswa.length > 30 ? 15.5 : 16.5);
      g.siswa.forEach((s, idx) => {
        const row = ws.getRow(r);
        const metaWarna = getWarnaMetaSiswa(s, g.kelasObj);

        row.getCell(1).value = idx + 1;
        if (showKelas) row.getCell(2).value = s.kelas || '-';
        row.getCell(baseCols).value = formatTeksModeSiswa(s.nama);

        for (let c = 1; c <= totalCols; c++) {
          const cell = row.getCell(c);
          cell.font = {
            name: 'Times New Roman',
            size: 9.5,
            color: { argb: c === baseCols ? metaWarna.argbExcel : 'FF000000' }
          };
          cell.alignment = {
            horizontal: c === baseCols ? 'left' : 'center',
            vertical: 'middle',
            wrapText: false,
            shrinkToFit: c === baseCols
          };
          cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        }
        row.height = bodyRowH;
        r++;
      });

      tambahBlokTtdExcel(ws, r, totalCols, {
        kota: getKotaDariNaskah(d.naskah, d.profil),
        namaSekolah: d.profil.namaSekolah,
        jabatanKepsek: d.profil.jabatanKepsek,
        namaKepsek: d.profil.kepsek,
        nipKepsek: d.profil.nipKepsek,
        jabatanKanan: g.jabatanKanan,
        namaKanan: g.namaKanan,
        nipKanan: g.nipKanan
      });
    });

    await downloadExcelWorkbook(wb, filename);
  }

  // ==========================================================================
  // 11. PROSES UNDUH KATEGORI 2: DAFTAR HADIR (WALI MURID, GURU/TENDIK/TAMU & RAPOR)
  // ==========================================================================
  global.prosesUnduhDaftarHadir = async function (tipeFile) {
    try {
      await loadDataPusatUnduhanLengkap(false);
      const jenis = document.getElementById('pu-dh-jenis').value;
      const d = PU.data;

      // ===== CABANG BARU: DAFTAR HADIR GURU, TENAGA KEPENDIDIKAN & TAMU =====
      if (jenis === 'guru-tendik-tamu') {
        const jenisGtt = document.getElementById('pu-dh-gtt-jenis').value;
        const pakaiKop = document.getElementById('pu-dh-gtt-kop').value === 'ya';
        const pakaiTtdKs = document.getElementById('pu-dh-gtt-ttd-ks').value === 'ya';
        const acara = str(document.getElementById('pu-dh-gtt-acara').value) || '................................................................................';
        const hariTanggal = str(document.getElementById('pu-dh-gtt-tanggal').value) || '..................................................';

        if (jenisGtt === 'tamu') {
          const jumlahBaris = Math.max(1, Math.min(40, parseInt(document.getElementById('pu-dh-gtt-baris-tamu').value, 10) || 25));

          Swal.fire({
            title: 'Menyiapkan Dokumen...',
            text: `Memproses Daftar Hadir Tamu (${jumlahBaris} baris - ${tipeFile.toUpperCase()})`,
            allowOutsideClick: false,
            didOpen: () => Swal.showLoading()
          });

          const namaFile = `Daftar_Hadir_Tamu_${jumlahBaris}_Baris.${tipeFile === 'pdf' ? 'pdf' : 'xlsx'}`;
          if (tipeFile === 'pdf') {
            await generatePdfDaftarHadirTamu(pakaiKop, pakaiTtdKs, acara, hariTanggal, jumlahBaris, namaFile);
          } else {
            await generateExcelDaftarHadirTamu(pakaiKop, pakaiTtdKs, acara, hariTanggal, jumlahBaris, namaFile);
          }

          Swal.close();
          const m = getModalSafe('modalDaftarHadir');
          if (m) m.hide();
          return;
        }

        const filterStatus = document.getElementById('pu-dh-gtt-status').value;
        const semester = str(document.getElementById('pu-dh-gtt-semester').value) || '....................';
        const tapel = str(document.getElementById('pu-dh-gtt-tapel').value) || '....................';
        const peserta = ambilDaftarPesertaGtt(jenisGtt, filterStatus);

        if (peserta.length === 0) {
          Swal.fire('Data Kosong', 'Tidak ada data peserta yang sesuai dengan pilihan kategori & status kepegawaian tersebut.', 'warning');
          return;
        }

        Swal.fire({
          title: 'Menyiapkan Dokumen...',
          text: `Memproses ${peserta.length} peserta (${tipeFile.toUpperCase()})`,
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading()
        });

        const judulUtama = getJudulGtt(jenisGtt);
        const tagJenis = sanitizeFilename(jenisGtt + '_' + filterStatus);
        const namaFile = `Daftar_Hadir_${tagJenis}.${tipeFile === 'pdf' ? 'pdf' : 'xlsx'}`;

        if (tipeFile === 'pdf') {
          await generatePdfDaftarHadirPegawai(peserta, judulUtama, pakaiKop, pakaiTtdKs, acara, semester, tapel, hariTanggal, namaFile);
        } else {
          await generateExcelDaftarHadirPegawai(peserta, judulUtama, pakaiKop, pakaiTtdKs, acara, semester, tapel, hariTanggal, namaFile);
        }

        Swal.close();
        const m = getModalSafe('modalDaftarHadir');
        if (m) m.hide();
        return;
      }

      // ===== CABANG WALI MURID & PENERIMAAN RAPOR =====
      const kelasPilih = document.getElementById('pu-dh-kelas').value;
      const pakaiKop = document.getElementById('pu-dh-kop').value === 'ya';
      const kategori = document.getElementById('pu-dh-kategori').value;
      const modeTtdWali = document.getElementById('pu-dh-ttd-wali').value;
      const modeOrtu = document.getElementById('pu-dh-mode-ortu')?.value || 'otomatis';

      const targetKelas = (kelasPilih === 'ALL')
        ? d.dataKelas.slice().sort((a, b) => compareKelasNatural(a.nama, b.nama))
        : d.dataKelas.filter(k => str(k.nama).toUpperCase() === str(kelasPilih).toUpperCase());

      const groups = [];
      targetKelas.forEach(k => {
        const siswa = filterSiswaByKategori(
          d.dataSiswa.filter(s => str(s.kelas).toUpperCase() === str(k.nama).toUpperCase()),
          kategori
        );
        if (siswa.length > 0) groups.push({ kelasObj: k, siswa });
      });

      if (groups.length === 0) {
        Swal.fire('Data Kosong', 'Tidak ada data siswa pada kelas yang dipilih.', 'warning');
        return;
      }

      Swal.fire({
        title: 'Menyiapkan Dokumen...',
        text: `Memproses ${groups.length} kelas (${tipeFile.toUpperCase()})`,
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });

      const suffix = groups.length === 1 ? sanitizeFilename(groups[0].kelasObj.nama) : 'Semua_Kelas';

      if (jenis === 'rapat-wali') {
        const acara = str(document.getElementById('pu-dh-acara').value) || '................................................................................';
        const tglStr = formatTanggalLengkap(document.getElementById('pu-dh-tanggal').value);
        if (tipeFile === 'pdf') {
          await generatePdfWaliMurid(groups, pakaiKop, acara, tglStr, modeTtdWali, modeOrtu, `Daftar_Hadir_Wali_Murid_${suffix}.pdf`);
        } else {
          await generateExcelWaliMurid(groups, pakaiKop, acara, tglStr, modeTtdWali, modeOrtu, `Daftar_Hadir_Wali_Murid_${suffix}.xlsx`);
        }
      } else {
        const lanjutanJudul = str(document.getElementById('pu-dh-rapor-lanjutan').value);
        if (tipeFile === 'pdf') {
          await generatePdfRapor(groups, pakaiKop, lanjutanJudul, modeTtdWali, `Daftar_Penerimaan_Rapor_${suffix}.pdf`);
        } else {
          await generateExcelRapor(groups, pakaiKop, lanjutanJudul, modeTtdWali, `Daftar_Penerimaan_Rapor_${suffix}.xlsx`);
        }
      }

      Swal.close();
      const m = getModalSafe('modalDaftarHadir');
      if (m) m.hide();
    } catch (err) {
      console.error('[Pusat Unduhan Daftar Hadir Error]', err);
      Swal.fire('Gagal Membuat Dokumen', err.message || 'Terjadi kesalahan.', 'error');
    }
  };

  // --- HELPER TTD KEPALA SEKOLAH TUNGGAL (KANAN BAWAH - ANTI LONCAT HALAMAN) ---
  function gambarTtdKepsekKananPDF(doc, opsi) {
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const marginBottom = 4.5;
    const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 120;
    const sisaY = pageH - marginBottom - finalY;

    let gapTop = 5.0;
    let fs = 9.2;
    let lineStep = 4.1;
    let ttdSpace = 16.0;

    const totalNeed = () => gapTop + lineStep + ttdSpace + lineStep;
    if (totalNeed() > sisaY) {
      gapTop = Math.max(1.8, Math.min(gapTop, sisaY * 0.12));
      const sisaSetelahGap = Math.max(12, sisaY - gapTop);
      if (sisaSetelahGap < 22) {
        fs = 7.6;
        lineStep = 3.1;
        ttdSpace = Math.max(6.5, sisaSetelahGap - (lineStep * 2));
      } else {
        fs = 8.2;
        lineStep = 3.5;
        ttdSpace = Math.max(9.0, sisaSetelahGap - (lineStep * 2));
      }
    }

    const y = finalY + gapTop;
    const rightX = pageW - opsi.marginX - 72;
    const kota = opsi.kota || 'Pasuruan';
    const tglTampil = opsi.tanggalKanan || '........................................';

    doc.setFont('times', 'normal');
    doc.setFontSize(fs);
    doc.setTextColor(0, 0, 0);
    doc.text(`${kota}, ${tglTampil}`, rightX, y);
    doc.text(opsi.jabatanKepsek || `Kepala ${opsi.namaSekolah || 'Sekolah'},`, rightX, y + lineStep);
    doc.setFont('times', 'bold');
    doc.text(opsi.namaKepsek || '-', rightX, y + lineStep + ttdSpace);
    doc.setFont('times', 'normal');
    doc.text(`NIP. ${opsi.nipKepsek || '-'}`, rightX, y + (lineStep * 2) + ttdSpace);
  }

  function tambahTtdKepsekKananExcel(ws, startRow, totalCols, opsi) {
    const r = startRow + 1;
    const colStart = Math.max(4, totalCols - 2);
    const kota = opsi.kota || 'Pasuruan';
    const tglTampil = opsi.tanggalKanan || '........................................';

    const setLine = (rowIdx, text, bold) => {
      if (totalCols > colStart) ws.mergeCells(rowIdx, colStart, rowIdx, totalCols);
      const cell = ws.getCell(rowIdx, colStart);
      cell.value = text;
      cell.font = { name: 'Times New Roman', size: 9.5, bold: !!bold, color: { argb: 'FF000000' } };
      cell.alignment = { horizontal: 'left', vertical: 'middle' };
      ws.getRow(rowIdx).height = 14.5;
    };

    ws.getRow(r + 2).height = 12;
    ws.getRow(r + 3).height = 12;
    ws.getRow(r + 4).height = 12;

    setLine(r, `${kota}, ${tglTampil}`, false);
    setLine(r + 1, opsi.jabatanKepsek || `Kepala ${opsi.namaSekolah || 'Sekolah'},`, false);
    setLine(r + 5, opsi.namaKepsek || '-', true);
    setLine(r + 6, `NIP. ${opsi.nipKepsek || '-'}`, false);
  }

  function hitungTinggiBarisExcelF4(jumlahBaris, pakaiKop, pakaiTtdKs, minH, maxH) {
    const ruangTotalPt = 825; // Ruang cetak efektif F4 Portrait (330mm - margin)
    const tinggiKop = pakaiKop ? 114 : 0;
    const tinggiHeader = 95;
    const tinggiTtd = pakaiTtdKs ? 112 : 0;
    const sisa = Math.max(120, ruangTotalPt - tinggiKop - tinggiHeader - tinggiTtd);
    const ideal = Math.floor((sisa / Math.max(jumlahBaris, 1)) * 10) / 10;
    return Math.max(minH || 14.5, Math.min(maxH || 28, ideal));
  }

  function getKolomJabatanPeserta(p) {
    const kat = klasifikasiStatusPegawai(p.status);
    if (kat === 'PNS' || kat === 'PPPK') {
      return str(p.jabatan) || '-';
    }
    return str(p.tugasSebagai || p.jabatan) || '-';
  }

  // --- 11E. PDF DAFTAR HADIR GURU / TENAGA KEPENDIDIKAN (WAJIB 1 HALAMAN F4 PORTRAIT + ZIGZAG) ---
  async function generatePdfDaftarHadirPegawai(peserta, judulUtama, pakaiKop, pakaiTtdKs, acara, semester, tapel, hariTanggal, filename) {
    const { jsPDF } = global.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [215, 330] });
    const d = PU.data;
    const logos = pakaiKop ? await siapkanKeduaLogo(d.naskah) : { pemda: null, sekolah: null };
    const marginX = 9;
    const pageW = 215;
    const pageH = 330;

    // Total lebar = 197mm (No + Nama + NIP + Jabatan + TTD1 + TTD2)
    const wNo = 9;
    const wNama = 54;
    const wNip = 35;
    const wJabatan = 47;
    const wTtd1 = 26;
    const wTtd2 = 26;

    let y = 6.5;
    if (pakaiKop) {
      y = gambarKopSuratPDF(doc, d.naskah, logos, marginX, y, false);
    }

    doc.setTextColor(0, 0, 0);
    doc.setFont('times', 'bold');
    doc.setFontSize(11.5);
    doc.text(judulUtama.toUpperCase(), pageW / 2, y + 1.5, { align: 'center' });
    y += 5.0;

    doc.setFontSize(10);
    const acaraLines = doc.splitTextToSize(`DALAM RANGKA ${acara.toUpperCase()}`, pageW - marginX * 2);
    doc.text(acaraLines, pageW / 2, y, { align: 'center' });
    y += Math.max(4.5, acaraLines.length * 4.2);

    doc.setFontSize(9.8);
    doc.text(`SEMESTER ${semester.toUpperCase()} TAHUN PELAJARAN ${tapel.toUpperCase()}`, pageW / 2, y, { align: 'center' });
    y += 5.2;

    doc.setFont('times', 'normal');
    doc.setFontSize(9.2);
    doc.text(`Hari / Tanggal : ${hariTanggal}`, marginX, y);
    y += 3.0;

    const head = [[
      { content: 'NO', styles: { halign: 'center' } },
      { content: 'Nama', styles: { halign: 'center' } },
      { content: 'NIP', styles: { halign: 'center' } },
      { content: 'Jabatan', styles: { halign: 'center' } },
      { content: 'Tanda Tangan', colSpan: 2, styles: { halign: 'center' } }
    ]];

    const body = peserta.map((p, idx) => {
      const no = idx + 1;
      const isGanjil = no % 2 === 1;
      return [
        no,
        str(p.nama),
        str(p.nip) || '-',
        getKolomJabatanPeserta(p),
        isGanjil ? `${no}. ....................` : '',
        !isGanjil ? `${no}. ....................` : ''
      ];
    });

    const layout = hitungLayoutSatuHalamanPDF({
      pageH,
      startY: y,
      jumlahSiswa: peserta.length,
      tinggiHead: 7.5,
      butuhTtd: pakaiTtdKs,
      marginBottom: 4.5,
      idealFs: 8.8,
      minFs: 5.4,
      idealPadV: 1.5,
      minPadV: 0.35,
      maxPadV: 2.8
    });

    doc.autoTable({
      startY: y,
      head,
      body,
      theme: 'grid',
      margin: { left: marginX, right: marginX, top: 6, bottom: 4.5 },
      styles: {
        font: 'times',
        fontSize: layout.fontSize,
        textColor: [0, 0, 0],
        lineColor: [0, 0, 0],
        lineWidth: 0.2,
        cellPadding: { top: layout.padV, bottom: layout.padV, left: 1.4, right: 1.4 },
        valign: 'middle'
      },
      headStyles: {
        fillColor: [242, 245, 250],
        textColor: [0, 0, 0],
        fontStyle: 'bold',
        fontSize: 8.8
      },
      columnStyles: {
        0: { cellWidth: wNo, halign: 'center' },
        1: { cellWidth: wNama, halign: 'left' },
        2: { cellWidth: wNip, halign: 'center' },
        3: { cellWidth: wJabatan, halign: 'left' },
        4: { cellWidth: wTtd1, halign: 'left' },
        5: { cellWidth: wTtd2, halign: 'left' }
      },
      didParseCell: function (hook) {
        if (hook.section === 'body') {
          if (hook.column.index === 1) {
            fitTeksSatuBarisPDF(doc, hook.cell, wNama, 1.4, layout.fontSize, 5.0);
          } else if (hook.column.index === 2) {
            fitTeksSatuBarisPDF(doc, hook.cell, wNip, 1.4, layout.fontSize, 5.0);
          } else if (hook.column.index === 3) {
            fitTeksSatuBarisPDF(doc, hook.cell, wJabatan, 1.4, layout.fontSize, 5.0);
          } else if (hook.column.index === 4) {
            hook.cell.styles.lineWidth = { top: 0.2, bottom: 0.2, left: 0.2, right: 0 };
          } else if (hook.column.index === 5) {
            hook.cell.styles.lineWidth = { top: 0.2, bottom: 0.2, left: 0, right: 0.2 };
          }
        }
      }
    });

    if (pakaiTtdKs) {
      const tglKanan = hariTanggal.includes(',') ? hariTanggal.split(',').slice(1).join(',').trim() : '';
      gambarTtdKepsekKananPDF(doc, {
        marginX,
        kota: getKotaDariNaskah(d.naskah, d.profil),
        tanggalKanan: tglKanan,
        namaSekolah: d.profil.namaSekolah,
        jabatanKepsek: d.profil.jabatanKepsek,
        namaKepsek: d.profil.kepsek,
        nipKepsek: d.profil.nipKepsek
      });
    }

    doc.save(filename);
  }

  // --- 11F. EXCEL DAFTAR HADIR GURU / TENAGA KEPENDIDIKAN (WAJIB 1 HALAMAN F4 PORTRAIT + ZIGZAG) ---
  async function generateExcelDaftarHadirPegawai(peserta, judulUtama, pakaiKop, pakaiTtdKs, acara, semester, tapel, hariTanggal, filename) {
    const wb = new global.ExcelJS.Workbook();
    const d = PU.data;
    const logos = pakaiKop ? await siapkanKeduaLogo(d.naskah) : { pemda: null, sekolah: null };

    const ws = wb.addWorksheet('Daftar Hadir', {
      pageSetup: buatPageSetupF4Excel('portrait', {
        left: 0.3, right: 0.3, top: 0.28, bottom: 0.25, header: 0.12, footer: 0.12
      })
    });

    const totalCols = 6;
    ws.columns = [
      { width: 5.5 }, { width: 32 }, { width: 22 }, { width: 28 }, { width: 15 }, { width: 15 }
    ];

    let r = 1;
    if (pakaiKop) r = tambahKopExcel(wb, ws, d.naskah, logos, totalCols);

    const addCenterTitle = (text, size) => {
      ws.mergeCells(r, 1, r, totalCols);
      ws.getCell(r, 1).value = text;
      ws.getCell(r, 1).font = { name: 'Times New Roman', size, bold: true };
      ws.getCell(r, 1).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      ws.getRow(r).height = size >= 12 ? 17 : 15;
      r++;
    };

    addCenterTitle(judulUtama.toUpperCase(), 12);
    addCenterTitle(`DALAM RANGKA ${acara.toUpperCase()}`, 10.5);
    addCenterTitle(`SEMESTER ${semester.toUpperCase()} TAHUN PELAJARAN ${tapel.toUpperCase()}`, 10.5);

    ws.mergeCells(r, 1, r, totalCols);
    ws.getCell(r, 1).value = `Hari / Tanggal : ${hariTanggal}`;
    ws.getCell(r, 1).font = { name: 'Times New Roman', size: 10 };
    ws.getRow(r).height = 16;
    r++;

    ws.getCell(r, 1).value = 'NO';
    ws.getCell(r, 2).value = 'Nama';
    ws.getCell(r, 3).value = 'NIP';
    ws.getCell(r, 4).value = 'Jabatan';
    ws.mergeCells(r, 5, r, 6);
    ws.getCell(r, 5).value = 'Tanda Tangan';

    ws.getRow(r).height = 20;
    for (let c = 1; c <= totalCols; c++) {
      const cell = ws.getCell(r, c);
      cell.font = { name: 'Times New Roman', size: 9.5, bold: true };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F5FA' } };
      cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
    }
    r++;

    const rowH = hitungTinggiBarisExcelF4(peserta.length, pakaiKop, pakaiTtdKs, 14.5, 24);
    peserta.forEach((p, idx) => {
      const no = idx + 1;
      const isGanjil = no % 2 === 1;
      const row = ws.getRow(r);

      row.getCell(1).value = no;
      row.getCell(2).value = str(p.nama);
      row.getCell(3).value = str(p.nip) || '-';
      row.getCell(3).numFmt = '@';
      row.getCell(4).value = getKolomJabatanPeserta(p);
      row.getCell(5).value = isGanjil ? `${no}. ..............` : '';
      row.getCell(6).value = !isGanjil ? `${no}. ..............` : '';

      for (let c = 1; c <= totalCols; c++) {
        const cell = row.getCell(c);
        cell.font = { name: 'Times New Roman', size: 9.5, color: { argb: 'FF000000' } };
        cell.alignment = {
          horizontal: (c === 1 || c === 3) ? 'center' : 'left',
          vertical: 'middle',
          wrapText: false,
          shrinkToFit: (c === 2 || c === 3 || c === 4)
        };
        if (c === 5) {
          cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' } };
        } else if (c === 6) {
          cell.border = { top: { style: 'thin' }, right: { style: 'thin' }, bottom: { style: 'thin' } };
        } else {
          cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        }
      }
      row.height = rowH;
      r++;
    });

    if (pakaiTtdKs) {
      const tglKanan = hariTanggal.includes(',') ? hariTanggal.split(',').slice(1).join(',').trim() : '';
      tambahTtdKepsekKananExcel(ws, r, totalCols, {
        kota: getKotaDariNaskah(d.naskah, d.profil),
        tanggalKanan: tglKanan,
        namaSekolah: d.profil.namaSekolah,
        jabatanKepsek: d.profil.jabatanKepsek,
        namaKepsek: d.profil.kepsek,
        nipKepsek: d.profil.nipKepsek
      });
    }

    await downloadExcelWorkbook(wb, filename);
  }

  // --- 11G. PDF DAFTAR HADIR TAMU (KOSONGAN 1–40 BARIS, WAJIB 1 HALAMAN F4 PORTRAIT + ZIGZAG) ---
  async function generatePdfDaftarHadirTamu(pakaiKop, pakaiTtdKs, acara, hariTanggal, jumlahBaris, filename) {
    const { jsPDF } = global.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [215, 330] });
    const d = PU.data;
    const logos = pakaiKop ? await siapkanKeduaLogo(d.naskah) : { pemda: null, sekolah: null };
    const marginX = 9;
    const pageW = 215;
    const pageH = 330;

    // Total lebar = 197mm (No + Nama + Jabatan + Asal Lembaga + TTD1 + TTD2)
    const wNo = 9;
    const wNama = 50;
    const wJabatan = 40;
    const wAsal = 46;
    const wTtd1 = 26;
    const wTtd2 = 26;

    let y = 6.5;
    if (pakaiKop) {
      y = gambarKopSuratPDF(doc, d.naskah, logos, marginX, y, false);
    }

    doc.setTextColor(0, 0, 0);
    doc.setFont('times', 'bold');
    doc.setFontSize(11.5);
    doc.text('DAFTAR HADIR TAMU', pageW / 2, y + 1.5, { align: 'center' });
    y += 5.0;

    doc.setFontSize(10);
    const acaraLines = doc.splitTextToSize(`DALAM RANGKA ${acara.toUpperCase()}`, pageW - marginX * 2);
    doc.text(acaraLines, pageW / 2, y, { align: 'center' });
    y += Math.max(4.5, acaraLines.length * 4.2);

    doc.setFontSize(10);
    doc.text((d.profil.namaSekolah || 'SMPN 3 NGULING').toUpperCase(), pageW / 2, y, { align: 'center' });
    y += 5.2;

    doc.setFont('times', 'normal');
    doc.setFontSize(9.2);
    doc.text(`Hari / Tanggal : ${hariTanggal}`, marginX, y);
    y += 3.0;

    const head = [[
      { content: 'NO', styles: { halign: 'center' } },
      { content: 'Nama', styles: { halign: 'center' } },
      { content: 'Jabatan', styles: { halign: 'center' } },
      { content: 'Asal Lembaga', styles: { halign: 'center' } },
      { content: 'Tanda Tangan', colSpan: 2, styles: { halign: 'center' } }
    ]];

    const body = [];
    for (let i = 1; i <= jumlahBaris; i++) {
      const isGanjil = i % 2 === 1;
      body.push([
        i,
        '',
        '',
        '',
        isGanjil ? `${i}. ....................` : '',
        !isGanjil ? `${i}. ....................` : ''
      ]);
    }

    const layout = hitungLayoutSatuHalamanPDF({
      pageH,
      startY: y,
      jumlahSiswa: jumlahBaris,
      tinggiHead: 7.5,
      butuhTtd: pakaiTtdKs,
      marginBottom: 4.5,
      idealFs: 9.0,
      minFs: 5.5,
      idealPadV: 1.8,
      minPadV: 0.35,
      maxPadV: 4.8
    });

    doc.autoTable({
      startY: y,
      head,
      body,
      theme: 'grid',
      margin: { left: marginX, right: marginX, top: 6, bottom: 4.5 },
      styles: {
        font: 'times',
        fontSize: layout.fontSize,
        textColor: [0, 0, 0],
        lineColor: [0, 0, 0],
        lineWidth: 0.2,
        cellPadding: { top: layout.padV, bottom: layout.padV, left: 1.4, right: 1.4 },
        valign: 'middle'
      },
      headStyles: {
        fillColor: [242, 245, 250],
        textColor: [0, 0, 0],
        fontStyle: 'bold',
        fontSize: 8.8
      },
      columnStyles: {
        0: { cellWidth: wNo, halign: 'center' },
        1: { cellWidth: wNama, halign: 'left' },
        2: { cellWidth: wJabatan, halign: 'left' },
        3: { cellWidth: wAsal, halign: 'left' },
        4: { cellWidth: wTtd1, halign: 'left' },
        5: { cellWidth: wTtd2, halign: 'left' }
      },
      didParseCell: function (hook) {
        if (hook.section === 'body') {
          if (hook.column.index === 4) {
            hook.cell.styles.lineWidth = { top: 0.2, bottom: 0.2, left: 0.2, right: 0 };
          } else if (hook.column.index === 5) {
            hook.cell.styles.lineWidth = { top: 0.2, bottom: 0.2, left: 0, right: 0.2 };
          }
        }
      }
    });

    if (pakaiTtdKs) {
      const tglKanan = hariTanggal.includes(',') ? hariTanggal.split(',').slice(1).join(',').trim() : '';
      gambarTtdKepsekKananPDF(doc, {
        marginX,
        kota: getKotaDariNaskah(d.naskah, d.profil),
        tanggalKanan: tglKanan,
        namaSekolah: d.profil.namaSekolah,
        jabatanKepsek: d.profil.jabatanKepsek,
        namaKepsek: d.profil.kepsek,
        nipKepsek: d.profil.nipKepsek
      });
    }

    doc.save(filename);
  }

  // --- 11H. EXCEL DAFTAR HADIR TAMU (KOSONGAN 1–40 BARIS, WAJIB 1 HALAMAN F4 PORTRAIT + ZIGZAG) ---
  async function generateExcelDaftarHadirTamu(pakaiKop, pakaiTtdKs, acara, hariTanggal, jumlahBaris, filename) {
    const wb = new global.ExcelJS.Workbook();
    const d = PU.data;
    const logos = pakaiKop ? await siapkanKeduaLogo(d.naskah) : { pemda: null, sekolah: null };

    const ws = wb.addWorksheet('Daftar Hadir Tamu', {
      pageSetup: buatPageSetupF4Excel('portrait', {
        left: 0.3, right: 0.3, top: 0.28, bottom: 0.25, header: 0.12, footer: 0.12
      })
    });

    const totalCols = 6;
    ws.columns = [
      { width: 5.5 }, { width: 30 }, { width: 24 }, { width: 28 }, { width: 15 }, { width: 15 }
    ];

    let r = 1;
    if (pakaiKop) r = tambahKopExcel(wb, ws, d.naskah, logos, totalCols);

    const addCenterTitle = (text, size) => {
      ws.mergeCells(r, 1, r, totalCols);
      ws.getCell(r, 1).value = text;
      ws.getCell(r, 1).font = { name: 'Times New Roman', size, bold: true };
      ws.getCell(r, 1).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      ws.getRow(r).height = size >= 12 ? 17 : 15;
      r++;
    };

    addCenterTitle('DAFTAR HADIR TAMU', 12);
    addCenterTitle(`DALAM RANGKA ${acara.toUpperCase()}`, 10.5);
    addCenterTitle((d.profil.namaSekolah || 'SMPN 3 NGULING').toUpperCase(), 10.5);

    ws.mergeCells(r, 1, r, totalCols);
    ws.getCell(r, 1).value = `Hari / Tanggal : ${hariTanggal}`;
    ws.getCell(r, 1).font = { name: 'Times New Roman', size: 10 };
    ws.getRow(r).height = 16;
    r++;

    ws.getCell(r, 1).value = 'NO';
    ws.getCell(r, 2).value = 'Nama';
    ws.getCell(r, 3).value = 'Jabatan';
    ws.getCell(r, 4).value = 'Asal Lembaga';
    ws.mergeCells(r, 5, r, 6);
    ws.getCell(r, 5).value = 'Tanda Tangan';

    ws.getRow(r).height = 20;
    for (let c = 1; c <= totalCols; c++) {
      const cell = ws.getCell(r, c);
      cell.font = { name: 'Times New Roman', size: 9.5, bold: true };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F5FA' } };
      cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
    }
    r++;

    const rowH = hitungTinggiBarisExcelF4(jumlahBaris, pakaiKop, pakaiTtdKs, 14.5, 28);
    for (let i = 1; i <= jumlahBaris; i++) {
      const isGanjil = i % 2 === 1;
      const row = ws.getRow(r);

      row.getCell(1).value = i;
      row.getCell(2).value = '';
      row.getCell(3).value = '';
      row.getCell(4).value = '';
      row.getCell(5).value = isGanjil ? `${i}. ..............` : '';
      row.getCell(6).value = !isGanjil ? `${i}. ..............` : '';

      for (let c = 1; c <= totalCols; c++) {
        const cell = row.getCell(c);
        cell.font = { name: 'Times New Roman', size: 9.5, color: { argb: 'FF000000' } };
        cell.alignment = {
          horizontal: c === 1 ? 'center' : 'left',
          vertical: 'middle'
        };
        if (c === 5) {
          cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' } };
        } else if (c === 6) {
          cell.border = { top: { style: 'thin' }, right: { style: 'thin' }, bottom: { style: 'thin' } };
        } else {
          cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        }
      }
      row.height = rowH;
      r++;
    }

    if (pakaiTtdKs) {
      const tglKanan = hariTanggal.includes(',') ? hariTanggal.split(',').slice(1).join(',').trim() : '';
      tambahTtdKepsekKananExcel(ws, r, totalCols, {
        kota: getKotaDariNaskah(d.naskah, d.profil),
        tanggalKanan: tglKanan,
        namaSekolah: d.profil.namaSekolah,
        jabatanKepsek: d.profil.jabatanKepsek,
        namaKepsek: d.profil.kepsek,
        nipKepsek: d.profil.nipKepsek
      });
    }

    await downloadExcelWorkbook(wb, filename);
  }

  // --- 11A. PDF DAFTAR HADIR WALI MURID (WAJIB 1 HALAMAN F4 PORTRAIT + OPSI ORTU + ZIGZAG) ---
  async function generatePdfWaliMurid(groups, pakaiKop, acara, hariTanggal, modeTtdWali, modeOrtu, filename) {
    const { jsPDF } = global.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [215, 330] });
    const d = PU.data;
    const logos = pakaiKop ? await siapkanKeduaLogo(d.naskah) : { pemda: null, sekolah: null };
    const marginX = 9;
    const pageW = 215;
    const pageH = 330;

    // Total lebar = 197mm
    const wNo = 8.5;
    const wNis = 32.5;
    const wNama = 54;
    const wOrtu = 50;
    const wTtd1 = 26;
    const wTtd2 = 26;

    for (let i = 0; i < groups.length; i++) {
      if (i > 0) doc.addPage([215, 330], 'portrait');
      const { kelasObj, siswa } = groups[i];
      let y = 6.5;

      if (pakaiKop) {
        y = gambarKopSuratPDF(doc, d.naskah, logos, marginX, y, false);
      }

      doc.setTextColor(0, 0, 0);
      doc.setFont('times', 'bold');
      doc.setFontSize(11.5);
      doc.text('DAFTAR HADIR WALI MURID', pageW / 2, y + 1.5, { align: 'center' });
      y += 5.0;

      doc.setFontSize(10);
      const acaraLines = doc.splitTextToSize(`DALAM RANGKA ${acara.toUpperCase()}`, pageW - marginX * 2);
      doc.text(acaraLines, pageW / 2, y, { align: 'center' });
      y += Math.max(4.5, acaraLines.length * 4.2);

      doc.text((d.profil.namaSekolah || 'SMPN 3 NGULING').toUpperCase(), pageW / 2, y, { align: 'center' });
      y += 5.0;

      doc.setFont('times', 'normal');
      doc.setFontSize(9.2);
      doc.text(`Hari / Tanggal : ${hariTanggal}`, marginX, y);
      doc.setFont('times', 'bold');
      doc.text(`Kelas : ${kelasObj.nama}`, pageW - marginX, y, { align: 'right' });
      y += 3.0;

      const head = [[
        { content: 'No', styles: { halign: 'center' } },
        { content: 'NISN / NIS', styles: { halign: 'center' } },
        { content: 'Nama Siswa', styles: { halign: 'center' } },
        { content: 'Nama Orang Tua / Wali Murid', styles: { halign: 'center' } },
        { content: 'Tanda Tangan', colSpan: 2, styles: { halign: 'center' } }
      ]];

      const body = siswa.map((s, idx) => {
        const no = idx + 1;
        const isGanjil = no % 2 === 1;
        const teksOrtu = (modeOrtu === 'kosong') ? '' : formatTeksModeSiswa(s.ortu || '');
        return [
          no,
          formatNisnNis(s),
          formatTeksModeSiswa(s.nama),
          teksOrtu,
          isGanjil ? `${no}. ....................` : '',
          !isGanjil ? `${no}. ....................` : ''
        ];
      });

      const layout = hitungLayoutSatuHalamanPDF({
        pageH,
        startY: y,
        jumlahSiswa: siswa.length,
        tinggiHead: 7.5,
        butuhTtd: modeTtdWali !== 'tanpa',
        marginBottom: 4.5,
        idealFs: 8.8,
        minFs: 5.5,
        idealPadV: 1.5,
        minPadV: 0.35,
        maxPadV: 2.1
      });

      doc.autoTable({
        startY: y,
        head,
        body,
        theme: 'grid',
        margin: { left: marginX, right: marginX, top: 6, bottom: 4.5 },
        styles: {
          font: 'times',
          fontSize: layout.fontSize,
          textColor: [0, 0, 0],
          lineColor: [0, 0, 0],
          lineWidth: 0.2,
          cellPadding: { top: layout.padV, bottom: layout.padV, left: 1.4, right: 1.4 },
          valign: 'middle'
        },
        headStyles: {
          fillColor: [242, 245, 250],
          textColor: [0, 0, 0],
          fontStyle: 'bold',
          fontSize: 8.8
        },
        columnStyles: {
          0: { cellWidth: wNo, halign: 'center' },
          1: { cellWidth: wNis, halign: 'center' },
          2: { cellWidth: wNama, halign: 'left' },
          3: { cellWidth: wOrtu, halign: 'left' },
          4: { cellWidth: wTtd1, halign: 'left' },
          5: { cellWidth: wTtd2, halign: 'left' }
        },
        didParseCell: function (hook) {
          if (hook.section === 'body') {
            if (hook.column.index === 1) {
              fitTeksSatuBarisPDF(doc, hook.cell, wNis, 1.4, layout.fontSize, 5.2);
            } else if (hook.column.index === 2) {
              const meta = getWarnaMetaSiswa(siswa[hook.row.index], kelasObj);
              hook.cell.styles.textColor = meta.rgbPdf;
              fitTeksSatuBarisPDF(doc, hook.cell, wNama, 1.4, layout.fontSize, 5.0);
            } else if (hook.column.index === 3) {
              fitTeksSatuBarisPDF(doc, hook.cell, wOrtu, 1.4, layout.fontSize, 5.0);
            } else if (hook.column.index === 4) {
              hook.cell.styles.lineWidth = { top: 0.2, bottom: 0.2, left: 0.2, right: 0 };
            } else if (hook.column.index === 5) {
              hook.cell.styles.lineWidth = { top: 0.2, bottom: 0.2, left: 0, right: 0.2 };
            }
          }
        }
      });

      if (modeTtdWali !== 'tanpa') {
        gambarBlokTandaTanganPDF(doc, {
          marginX,
          kota: getKotaDariNaskah(d.naskah, d.profil),
          namaSekolah: d.profil.namaSekolah,
          jabatanKepsek: d.profil.jabatanKepsek,
          namaKepsek: d.profil.kepsek,
          nipKepsek: d.profil.nipKepsek,
          jabatanKanan: `Wali Kelas ${kelasObj.nama}`,
          namaKanan: modeTtdWali === 'otomatis' ? kelasObj.wali : '',
          nipKanan: modeTtdWali === 'otomatis' ? kelasObj.nip : ''
        });
      }
    }

    doc.save(filename);
  }

  // --- 11B. EXCEL DAFTAR HADIR WALI MURID (WAJIB 1 HALAMAN F4 + LOGO + OPSI ORTU + ZIGZAG) ---
  async function generateExcelWaliMurid(groups, pakaiKop, acara, hariTanggal, modeTtdWali, modeOrtu, filename) {
    const wb = new global.ExcelJS.Workbook();
    const d = PU.data;
    const logos = pakaiKop ? await siapkanKeduaLogo(d.naskah) : { pemda: null, sekolah: null };
    const usedNames = new Set();

    groups.forEach(({ kelasObj, siswa }) => {
      const ws = wb.addWorksheet(buatSheetNameAman(kelasObj.nama, usedNames), {
        pageSetup: buatPageSetupF4Excel('portrait', {
          left: 0.3, right: 0.3, top: 0.3, bottom: 0.25, header: 0.12, footer: 0.12
        })
      });

      const totalCols = 6;
      ws.columns = [
        { width: 5 }, { width: 20 }, { width: 32 }, { width: 28 }, { width: 15 }, { width: 15 }
      ];

      let r = 1;
      if (pakaiKop) r = tambahKopExcel(wb, ws, d.naskah, logos, totalCols);

      const addCenterTitle = (text, size) => {
        ws.mergeCells(r, 1, r, totalCols);
        ws.getCell(r, 1).value = text;
        ws.getCell(r, 1).font = { name: 'Times New Roman', size, bold: true };
        ws.getCell(r, 1).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        ws.getRow(r).height = size >= 12 ? 17 : 15;
        r++;
      };

      addCenterTitle('DAFTAR HADIR WALI MURID', 12);
      addCenterTitle(`DALAM RANGKA ${acara.toUpperCase()}`, 10.5);
      addCenterTitle((d.profil.namaSekolah || 'SMPN 3 NGULING').toUpperCase(), 10.5);

      ws.mergeCells(r, 1, r, 4);
      ws.getCell(r, 1).value = `Hari / Tanggal : ${hariTanggal}`;
      ws.getCell(r, 1).font = { name: 'Times New Roman', size: 10 };
      ws.mergeCells(r, 5, r, totalCols);
      ws.getCell(r, 5).value = `Kelas : ${kelasObj.nama}`;
      ws.getCell(r, 5).font = { name: 'Times New Roman', size: 10, bold: true };
      ws.getCell(r, 5).alignment = { horizontal: 'right', vertical: 'middle' };
      ws.getRow(r).height = 16;
      r++;

      ws.getCell(r, 1).value = 'No';
      ws.getCell(r, 2).value = 'NISN / NIS';
      ws.getCell(r, 3).value = 'Nama Siswa';
      ws.getCell(r, 4).value = 'Nama Orang Tua / Wali Murid';
      ws.mergeCells(r, 5, r, 6);
      ws.getCell(r, 5).value = 'Tanda Tangan';

      ws.getRow(r).height = 20;
      for (let c = 1; c <= totalCols; c++) {
        const cell = ws.getCell(r, c);
        cell.font = { name: 'Times New Roman', size: 9.5, bold: true };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F5FA' } };
        cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
      }
      r++;

      const rowH = siswa.length > 35 ? 16.5 : (siswa.length > 30 ? 18 : 20);
      siswa.forEach((s, idx) => {
        const no = idx + 1;
        const isGanjil = no % 2 === 1;
        const row = ws.getRow(r);
        const metaWarna = getWarnaMetaSiswa(s, kelasObj);
        const teksOrtu = (modeOrtu === 'kosong') ? '' : formatTeksModeSiswa(s.ortu || '');

        row.getCell(1).value = no;
        row.getCell(2).value = formatNisnNis(s);
        row.getCell(2).numFmt = '@';
        row.getCell(3).value = formatTeksModeSiswa(s.nama);
        row.getCell(4).value = teksOrtu;
        row.getCell(5).value = isGanjil ? `${no}. ..............` : '';
        row.getCell(6).value = !isGanjil ? `${no}. ..............` : '';

        for (let c = 1; c <= totalCols; c++) {
          const cell = row.getCell(c);
          cell.font = {
            name: 'Times New Roman',
            size: 9.5,
            color: { argb: c === 3 ? metaWarna.argbExcel : 'FF000000' }
          };
          cell.alignment = {
            horizontal: (c === 1 || c === 2) ? 'center' : 'left',
            vertical: 'middle',
            wrapText: false,
            shrinkToFit: (c === 2 || c === 3 || c === 4)
          };
          if (c === 5) {
            cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' } };
          } else if (c === 6) {
            cell.border = { top: { style: 'thin' }, right: { style: 'thin' }, bottom: { style: 'thin' } };
          } else {
            cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
          }
        }
        row.height = rowH;
        r++;
      });

      if (modeTtdWali !== 'tanpa') {
        tambahBlokTtdExcel(ws, r, totalCols, {
          kota: getKotaDariNaskah(d.naskah, d.profil),
          namaSekolah: d.profil.namaSekolah,
          jabatanKepsek: d.profil.jabatanKepsek,
          namaKepsek: d.profil.kepsek,
          nipKepsek: d.profil.nipKepsek,
          jabatanKanan: `Wali Kelas ${kelasObj.nama}`,
          namaKanan: modeTtdWali === 'otomatis' ? kelasObj.wali : '',
          nipKanan: modeTtdWali === 'otomatis' ? kelasObj.nip : ''
        });
      }
    });

    await downloadExcelWorkbook(wb, filename);
  }

  // --- 11C. PDF PENERIMAAN & PENGEMBALIAN RAPOR (WAJIB 1 HALAMAN F4 PORTRAIT) ---
  async function generatePdfRapor(groups, pakaiKop, lanjutanJudul, modeTtdWali, filename) {
    const { jsPDF } = global.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [215, 330] });
    const d = PU.data;
    const logos = pakaiKop ? await siapkanKeduaLogo(d.naskah) : { pemda: null, sekolah: null };
    const marginX = 9;
    const pageW = 215;
    const pageH = 330;

    // Total = 197mm
    const wNo = 9;
    const wNis = 33;
    const wNama = 57;
    const wTglS = 22;
    const wTtdS = 27;
    const wTglT = 22;
    const wTtdT = 27;

    for (let i = 0; i < groups.length; i++) {
      if (i > 0) doc.addPage([215, 330], 'portrait');
      const { kelasObj, siswa } = groups[i];
      let y = 6.5;

      if (pakaiKop) {
        y = gambarKopSuratPDF(doc, d.naskah, logos, marginX, y, false);
      }

      doc.setTextColor(0, 0, 0);
      doc.setFont('times', 'bold');
      doc.setFontSize(11.5);
      const judulLengkap = lanjutanJudul
        ? `DAFTAR PENERIMAAN RAPOR ${lanjutanJudul.toUpperCase()}`
        : 'DAFTAR PENERIMAAN RAPOR';
      doc.text(judulLengkap, pageW / 2, y + 1.5, { align: 'center', maxWidth: pageW - marginX * 2 });
      y += 5.0;

      doc.setFontSize(10.5);
      doc.text((d.profil.namaSekolah || 'SMPN 3 NGULING').toUpperCase(), pageW / 2, y, { align: 'center' });
      y += 4.6;

      doc.setFont('times', 'normal');
      doc.setFontSize(9.5);
      doc.text(
        `Semester : ${d.profil.semester || '-'}     |     Tahun Pelajaran : ${d.profil.tapel || '-'}`,
        pageW / 2,
        y,
        { align: 'center' }
      );
      y += 4.6;

      doc.setFont('times', 'bold');
      doc.setFontSize(9.5);
      doc.text(`Kelas : ${kelasObj.nama}`, marginX, y);
      y += 2.8;

      const head = [['No', 'NISN / NIS', 'Nama Siswa', 'Tgl Serah', 'Tanda Tangan', 'Tgl Terima', 'Tanda Tangan']];
      const body = siswa.map((s, idx) => [
        idx + 1,
        formatNisnNis(s),
        formatTeksModeSiswa(s.nama),
        '', '', '', ''
      ]);

      const layout = hitungLayoutSatuHalamanPDF({
        pageH,
        startY: y,
        jumlahSiswa: siswa.length,
        tinggiHead: 7.5,
        butuhTtd: modeTtdWali !== 'tanpa',
        marginBottom: 4.5,
        idealFs: 8.8,
        minFs: 5.5,
        idealPadV: 1.5,
        minPadV: 0.35,
        maxPadV: 2.1
      });

      doc.autoTable({
        startY: y,
        head,
        body,
        theme: 'grid',
        margin: { left: marginX, right: marginX, top: 6, bottom: 4.5 },
        styles: {
          font: 'times',
          fontSize: layout.fontSize,
          textColor: [0, 0, 0],
          lineColor: [0, 0, 0],
          lineWidth: 0.2,
          cellPadding: { top: layout.padV, bottom: layout.padV, left: 1.3, right: 1.3 },
          valign: 'middle'
        },
        headStyles: {
          fillColor: [242, 245, 250],
          textColor: [0, 0, 0],
          fontStyle: 'bold',
          halign: 'center',
          fontSize: 8.8
        },
        columnStyles: {
          0: { cellWidth: wNo, halign: 'center' },
          1: { cellWidth: wNis, halign: 'center' },
          2: { cellWidth: wNama, halign: 'left' },
          3: { cellWidth: wTglS, halign: 'center' },
          4: { cellWidth: wTtdS, halign: 'center' },
          5: { cellWidth: wTglT, halign: 'center' },
          6: { cellWidth: wTtdT, halign: 'center' }
        },
        didParseCell: function (hook) {
          if (hook.section === 'body') {
            if (hook.column.index === 1) {
              fitTeksSatuBarisPDF(doc, hook.cell, wNis, 1.3, layout.fontSize, 5.2);
            } else if (hook.column.index === 2) {
              const meta = getWarnaMetaSiswa(siswa[hook.row.index], kelasObj);
              hook.cell.styles.textColor = meta.rgbPdf;
              fitTeksSatuBarisPDF(doc, hook.cell, wNama, 1.3, layout.fontSize, 5.0);
            }
          }
        }
      });

      if (modeTtdWali !== 'tanpa') {
        gambarBlokTandaTanganPDF(doc, {
          marginX,
          kota: getKotaDariNaskah(d.naskah, d.profil),
          namaSekolah: d.profil.namaSekolah,
          jabatanKepsek: d.profil.jabatanKepsek,
          namaKepsek: d.profil.kepsek,
          nipKepsek: d.profil.nipKepsek,
          jabatanKanan: `Wali Kelas ${kelasObj.nama}`,
          namaKanan: modeTtdWali === 'otomatis' ? kelasObj.wali : '',
          nipKanan: modeTtdWali === 'otomatis' ? kelasObj.nip : ''
        });
      }
    }

    doc.save(filename);
  }

  // --- 11D. EXCEL PENERIMAAN & PENGEMBALIAN RAPOR (WAJIB 1 HALAMAN F4 PORTRAIT + LOGO) ---
  async function generateExcelRapor(groups, pakaiKop, lanjutanJudul, modeTtdWali, filename) {
    const wb = new global.ExcelJS.Workbook();
    const d = PU.data;
    const logos = pakaiKop ? await siapkanKeduaLogo(d.naskah) : { pemda: null, sekolah: null };
    const usedNames = new Set();

    groups.forEach(({ kelasObj, siswa }) => {
      const ws = wb.addWorksheet(buatSheetNameAman(kelasObj.nama, usedNames), {
        pageSetup: buatPageSetupF4Excel('portrait', {
          left: 0.28, right: 0.28, top: 0.28, bottom: 0.24, header: 0.12, footer: 0.12
        })
      });

      const totalCols = 7;
      ws.columns = [
        { width: 5 }, { width: 20 }, { width: 34 }, { width: 13 }, { width: 16 }, { width: 13 }, { width: 16 }
      ];

      let r = 1;
      if (pakaiKop) r = tambahKopExcel(wb, ws, d.naskah, logos, totalCols);

      const judulLengkap = lanjutanJudul
        ? `DAFTAR PENERIMAAN RAPOR ${lanjutanJudul.toUpperCase()}`
        : 'DAFTAR PENERIMAAN RAPOR';

      const addLineCenter = (txt, size, bold) => {
        ws.mergeCells(r, 1, r, totalCols);
        ws.getCell(r, 1).value = txt;
        ws.getCell(r, 1).font = { name: 'Times New Roman', size, bold };
        ws.getCell(r, 1).alignment = { horizontal: 'center', vertical: 'middle' };
        ws.getRow(r).height = size >= 12 ? 17 : 15;
        r++;
      };

      addLineCenter(judulLengkap, 12, true);
      addLineCenter((d.profil.namaSekolah || 'SMPN 3 NGULING').toUpperCase(), 10.5, true);
      addLineCenter(`Semester : ${d.profil.semester || '-'}   |   Tahun Pelajaran : ${d.profil.tapel || '-'}`, 9.5, false);

      ws.mergeCells(r, 1, r, totalCols);
      ws.getCell(r, 1).value = `Kelas : ${kelasObj.nama}`;
      ws.getCell(r, 1).font = { name: 'Times New Roman', size: 10, bold: true };
      ws.getRow(r).height = 15.5;
      r++;

      const headers = ['No', 'NISN / NIS', 'Nama Siswa', 'Tgl Serah', 'Tanda Tangan', 'Tgl Terima', 'Tanda Tangan'];
      const hRow = ws.getRow(r);
      headers.forEach((h, idx) => {
        const cell = hRow.getCell(idx + 1);
        cell.value = h;
        cell.font = { name: 'Times New Roman', size: 9.5, bold: true };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F5FA' } };
        cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
      });
      hRow.height = 20;
      r++;

      const rowH = siswa.length > 35 ? 16.5 : (siswa.length > 30 ? 18 : 20);
      siswa.forEach((s, idx) => {
        const row = ws.getRow(r);
        const metaWarna = getWarnaMetaSiswa(s, kelasObj);
        const vals = [idx + 1, formatNisnNis(s), formatTeksModeSiswa(s.nama), '', '', '', ''];

        vals.forEach((v, cIdx) => {
          const cell = row.getCell(cIdx + 1);
          cell.value = v;
          cell.font = {
            name: 'Times New Roman',
            size: 9.5,
            color: { argb: cIdx === 2 ? metaWarna.argbExcel : 'FF000000' }
          };
          cell.alignment = {
            horizontal: cIdx === 2 ? 'left' : 'center',
            vertical: 'middle',
            wrapText: false,
            shrinkToFit: (cIdx === 1 || cIdx === 2)
          };
          if (cIdx === 1) cell.numFmt = '@';
          cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        });
        row.height = rowH;
        r++;
      });

      if (modeTtdWali !== 'tanpa') {
        tambahBlokTtdExcel(ws, r, totalCols, {
          kota: getKotaDariNaskah(d.naskah, d.profil),
          namaSekolah: d.profil.namaSekolah,
          jabatanKepsek: d.profil.jabatanKepsek,
          namaKepsek: d.profil.kepsek,
          nipKepsek: d.profil.nipKepsek,
          jabatanKanan: `Wali Kelas ${kelasObj.nama}`,
          namaKanan: modeTtdWali === 'otomatis' ? kelasObj.wali : '',
          nipKanan: modeTtdWali === 'otomatis' ? kelasObj.nip : ''
        });
      }
    });

    await downloadExcelWorkbook(wb, filename);
  }

  // ==========================================================================
  // 12. PROSES UNDUH KATEGORI 3: PENILAIAN (DAFTAR NILAI - WAJIB 1 HALAMAN F4)
  // ==========================================================================
  global.prosesUnduhPenilaian = async function (tipeFile) {
    try {
      await loadDataPusatUnduhanLengkap(false);
      const lingkup = document.getElementById('pu-nil-lingkup').value;
      const spesifik = document.getElementById('pu-nil-spesifik').value;
      const pakaiKop = document.getElementById('pu-nil-kop').value === 'ya';
      const kategori = document.getElementById('pu-nil-kategori').value;
      const orientasi = document.getElementById('pu-nil-orientasi').value;
      const modeGuru = document.getElementById('pu-nil-mode-guru').value;
      const mapelNama = document.getElementById('pu-nil-mapel').value;
      const maxSF = orientasi === 'landscape' ? 20 : 12;
      const jmlKolomSF = Math.min(maxSF, Math.max(1, parseInt(document.getElementById('pu-nil-kolom-sf').value, 10) || 8));
      const d = PU.data;

      const targetKelas = pilihDaftarKelasTarget(lingkup, spesifik);
      const groups = [];

      targetKelas.forEach(k => {
        const siswa = filterSiswaByKategori(
          d.dataSiswa.filter(s => str(s.kelas).toUpperCase() === str(k.nama).toUpperCase()),
          kategori
        );
        if (siswa.length === 0) return;

        let namaKanan = '';
        let nipKanan = '';
        let jabatanKanan = 'Guru Mata Pelajaran';

        if (modeGuru === 'wali-kelas') {
          jabatanKanan = `Wali Kelas ${k.nama}`;
          namaKanan = k.wali || '';
          nipKanan = k.nip || '-';
        } else if (modeGuru === 'plotting' && mapelNama) {
          const plot = cariGuruPlotting(k.nama, mapelNama);
          if (plot) {
            namaKanan = plot.guru || '';
            nipKanan = plot.nip || '-';
          }
        }

        groups.push({
          kelasObj: k,
          siswa,
          mapelNama,
          jabatanKanan,
          namaKanan,
          nipKanan
        });
      });

      if (groups.length === 0) {
        Swal.fire('Data Kosong', 'Tidak ada siswa sesuai filter kelas & kategori yang dipilih.', 'warning');
        return;
      }

      Swal.fire({
        title: 'Menyiapkan Daftar Nilai...',
        text: `Memproses ${groups.length} lembar (${tipeFile.toUpperCase()})`,
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });

      const suffixKelas = groups.length === 1 ? sanitizeFilename(groups[0].kelasObj.nama) : 'Semua_Kelas';
      const suffixMapel = mapelNama ? '_' + sanitizeFilename(mapelNama) : '';

      if (tipeFile === 'pdf') {
        await generatePdfDaftarNilai(groups, pakaiKop, orientasi, jmlKolomSF, `Daftar_Nilai_${suffixKelas}${suffixMapel}.pdf`);
      } else {
        await generateExcelDaftarNilai(groups, pakaiKop, orientasi, jmlKolomSF, `Daftar_Nilai_${suffixKelas}${suffixMapel}.xlsx`);
      }

      Swal.close();
      const m = getModalSafe('modalUnduhPenilaian');
      if (m) m.hide();
    } catch (err) {
      console.error('[Pusat Unduhan Penilaian Error]', err);
      Swal.fire('Gagal Membuat Daftar Nilai', err.message || 'Terjadi kesalahan.', 'error');
    }
  };

  // --- 12A. PDF DAFTAR NILAI (PORTRAIT & LANDSCAPE WAJIB 1 HALAMAN F4) ---
  async function generatePdfDaftarNilai(groups, pakaiKop, orientasi, jmlKolomSF, filename) {
    const { jsPDF } = global.jspdf;
    const isLand = orientasi === 'landscape';
    const fmt = isLand ? [330, 215] : [215, 330];
    const doc = new jsPDF({ orientation: orientasi, unit: 'mm', format: fmt });
    const d = PU.data;
    const logos = pakaiKop ? await siapkanKeduaLogo(d.naskah) : { pemda: null, sekolah: null };
    const marginX = isLand ? 6 : 8;
    const pageW = fmt[0];
    const pageH = fmt[1];
    const contentW = pageW - marginX * 2;

    for (let i = 0; i < groups.length; i++) {
      if (i > 0) doc.addPage(fmt, orientasi);
      const g = groups[i];
      let y = isLand ? 4.5 : 6.5;

      if (pakaiKop) {
        y = gambarKopSuratPDF(doc, d.naskah, logos, marginX, y, isLand);
      }

      doc.setTextColor(0, 0, 0);
      doc.setFont('times', 'bold');
      doc.setFontSize(isLand ? 11 : 11.5);
      doc.text('DAFTAR NILAI', pageW / 2, y + 1.5, { align: 'center' });
      y += isLand ? 4.6 : 5.2;

      doc.setFontSize(isLand ? 9 : 9.5);
      if (isLand) {
        doc.text(`MATA PELAJARAN : ${g.mapelNama || '........................................'}`, marginX, y);
        doc.text(`KELAS : ${g.kelasObj.nama}`, pageW * 0.56, y);
        doc.setFont('times', 'normal');
        doc.setFontSize(8.8);
        doc.text(`TP ${d.profil.tapel || '-'} | Smt ${d.profil.semester || '-'}`, pageW - marginX, y, { align: 'right' });
        y += 2.6;
      } else {
        doc.text(`KELAS : ${g.kelasObj.nama}`, marginX, y);
        doc.setFont('times', 'normal');
        doc.text(`Tahun Pelajaran ${d.profil.tapel || '-'} | Semester ${d.profil.semester || '-'}`, pageW - marginX, y, { align: 'right' });
        y += 4.3;
        doc.setFont('times', 'bold');
        doc.text(`MATA PELAJARAN : ${g.mapelNama || '....................................................'}`, marginX, y);
        y += 2.8;
      }

      // Proporsi kolom presisi menyesuaikan F4 Portrait / Landscape (1..20 kolom SF di Landscape)
      const wNo = 7.5;
      const wNis = isLand ? 31 : 28;
      const wNama = isLand ? (jmlKolomSF >= 16 ? 56 : 64) : 52;
      const wSts = isLand ? 17 : 13.5;
      const wSas = isLand ? 17 : 13.5;
      const wNr = isLand ? 11 : 10;
      const sisaSF = contentW - (wNo + wNis + wNama + wSts + wSas + wNr);
      const wPerSF = +(sisaSF / jmlKolomSF).toFixed(2);

      const headRow1 = [
        { content: 'NO', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'NISN / NIS', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'NAMA MURID', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: jmlKolomSF <= 2 ? 'SF' : 'SUMATIF / FORMATIF', colSpan: jmlKolomSF, styles: { halign: 'center', valign: 'middle' } },
        { content: 'SUMATIF\nTENGAH\nSEMESTER', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'SUMATIF\nAKHIR\nSEMESTER', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'NR', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } }
      ];

      const headRow2 = [];
      for (let k = 1; k <= jmlKolomSF; k++) {
        headRow2.push({ content: '', styles: { minCellHeight: 4.0 } });
      }

      const body = g.siswa.map((s, idx) => {
        const row = [idx + 1, formatNisnNis(s), formatTeksModeSiswa(s.nama)];
        for (let k = 0; k < jmlKolomSF; k++) row.push('');
        row.push('', '', '');
        return row;
      });

      const colStyles = {
        0: { cellWidth: wNo, halign: 'center' },
        1: { cellWidth: wNis, halign: 'center' },
        2: { cellWidth: wNama, halign: 'left' }
      };
      let ci = 3;
      for (let k = 0; k < jmlKolomSF; k++) {
        colStyles[ci++] = { cellWidth: wPerSF, halign: 'center' };
      }
      colStyles[ci++] = { cellWidth: wSts, halign: 'center' };
      colStyles[ci++] = { cellWidth: wSas, halign: 'center' };
      colStyles[ci++] = { cellWidth: wNr, halign: 'center' };

      const layout = hitungLayoutSatuHalamanPDF({
        pageH,
        startY: y,
        jumlahSiswa: g.siswa.length,
        tinggiHead: 11.5,
        butuhTtd: true,
        marginBottom: isLand ? 4 : 4.5,
        idealFs: isLand ? 8.4 : 8.6,
        minFs: 5.2,
        idealPadV: isLand ? 0.95 : 1.4,
        minPadV: 0.28,
        maxPadV: isLand ? 1.5 : 2.0
      });

      doc.autoTable({
        startY: y,
        head: [headRow1, headRow2],
        body,
        theme: 'grid',
        margin: { left: marginX, right: marginX, top: 4, bottom: 4 },
        styles: {
          font: 'times',
          fontSize: layout.fontSize,
          textColor: [0, 0, 0],
          lineColor: [0, 0, 0],
          lineWidth: 0.18,
          cellPadding: { top: layout.padV, bottom: layout.padV, left: 1.0, right: 1.0 },
          valign: 'middle'
        },
        headStyles: {
          fillColor: [242, 245, 250],
          textColor: [0, 0, 0],
          fontStyle: 'bold',
          fontSize: isLand ? 7.2 : 7.0,
          cellPadding: { top: 0.8, bottom: 0.8, left: 0.5, right: 0.5 }
        },
        columnStyles: colStyles,
        didParseCell: function (hook) {
          if (hook.section === 'body') {
            if (hook.column.index === 1) {
              fitTeksSatuBarisPDF(doc, hook.cell, wNis, 1.0, layout.fontSize, 5.0);
            } else if (hook.column.index === 2) {
              const meta = getWarnaMetaSiswa(g.siswa[hook.row.index], g.kelasObj);
              hook.cell.styles.textColor = meta.rgbPdf;
              fitTeksSatuBarisPDF(doc, hook.cell, wNama, 1.0, layout.fontSize, 4.8);
            }
          }
        }
      });

      gambarBlokTandaTanganPDF(doc, {
        marginX,
        kota: getKotaDariNaskah(d.naskah, d.profil),
        namaSekolah: d.profil.namaSekolah,
        jabatanKepsek: d.profil.jabatanKepsek,
        namaKepsek: d.profil.kepsek,
        nipKepsek: d.profil.nipKepsek,
        jabatanKanan: g.jabatanKanan,
        namaKanan: g.namaKanan,
        nipKanan: g.nipKanan
      });
    }

    doc.save(filename);
  }

  // --- 12B. EXCEL DAFTAR NILAI (PORTRAIT & LANDSCAPE WAJIB 1 HALAMAN F4 + LOGO) ---
  async function generateExcelDaftarNilai(groups, pakaiKop, orientasi, jmlKolomSF, filename) {
    const wb = new global.ExcelJS.Workbook();
    const d = PU.data;
    const logos = pakaiKop ? await siapkanKeduaLogo(d.naskah) : { pemda: null, sekolah: null };
    const usedNames = new Set();
    const isLand = orientasi === 'landscape';

    groups.forEach(g => {
      const totalCols = 3 + jmlKolomSF + 3; // NO, NISN/NIS, NAMA + SF(1..20) + STS, SAS, NR
      const ws = wb.addWorksheet(buatSheetNameAman(g.kelasObj.nama, usedNames), {
        pageSetup: buatPageSetupF4Excel(orientasi)
      });

      // Lebar kolom dinamis menyesuaikan F4 Portrait (~108 char) atau Landscape (~166 char)
      const wNo = 4.5;
      const wNis = 19.5;
      const wNama = isLand ? 33 : 30;
      const wSts = isLand ? 10.5 : 9;
      const wSas = isLand ? 10.5 : 9;
      const wNr = isLand ? 6.5 : 6;
      const targetTotalW = isLand ? 166 : 108;
      const sisaW = Math.max(jmlKolomSF * 3.8, targetTotalW - (wNo + wNis + wNama + wSts + wSas + wNr));
      const wPerSf = +Math.min(18, Math.max(3.8, sisaW / jmlKolomSF)).toFixed(2);

      const colsDef = [{ width: wNo }, { width: wNis }, { width: wNama }];
      for (let k = 0; k < jmlKolomSF; k++) colsDef.push({ width: wPerSf });
      colsDef.push({ width: wSts }, { width: wSas }, { width: wNr });
      ws.columns = colsDef;

      let r = 1;
      if (pakaiKop) r = tambahKopExcel(wb, ws, d.naskah, logos, totalCols);

      ws.mergeCells(r, 1, r, totalCols);
      ws.getCell(r, 1).value = 'DAFTAR NILAI';
      ws.getCell(r, 1).font = { name: 'Times New Roman', size: 12, bold: true };
      ws.getCell(r, 1).alignment = { horizontal: 'center', vertical: 'middle' };
      ws.getRow(r).height = 17;
      r++;

      ws.mergeCells(r, 1, r, totalCols);
      ws.getCell(r, 1).value = `KELAS : ${g.kelasObj.nama}   |   MATA PELAJARAN : ${g.mapelNama || '....................................'}   |   Semester ${d.profil.semester || '-'} TP ${d.profil.tapel || '-'}`;
      ws.getCell(r, 1).font = { name: 'Times New Roman', size: 9.5, bold: true };
      ws.getCell(r, 1).alignment = { horizontal: 'center', vertical: 'middle' };
      ws.getRow(r).height = 15.5;
      r++;

      const rH1 = r;
      const rH2 = r + 1;
      const colSfStart = 4;
      const colSfEnd = 3 + jmlKolomSF;
      const colSts = colSfEnd + 1;
      const colSas = colSfEnd + 2;
      const colNr = colSfEnd + 3;

      ws.mergeCells(rH1, 1, rH2, 1); ws.getCell(rH1, 1).value = 'NO';
      ws.mergeCells(rH1, 2, rH2, 2); ws.getCell(rH1, 2).value = 'NISN / NIS';
      ws.mergeCells(rH1, 3, rH2, 3); ws.getCell(rH1, 3).value = 'NAMA MURID';
      if (colSfEnd > colSfStart) {
        ws.mergeCells(rH1, colSfStart, rH1, colSfEnd);
      }
      ws.getCell(rH1, colSfStart).value = jmlKolomSF <= 2 ? 'SF' : 'SUMATIF / FORMATIF';
      ws.mergeCells(rH1, colSts, rH2, colSts); ws.getCell(rH1, colSts).value = 'SUMATIF TENGAH SEMESTER';
      ws.mergeCells(rH1, colSas, rH2, colSas); ws.getCell(rH1, colSas).value = 'SUMATIF AKHIR SEMESTER';
      ws.mergeCells(rH1, colNr, rH2, colNr); ws.getCell(rH1, colNr).value = 'NR';

      ws.getRow(rH1).height = 20;
      ws.getRow(rH2).height = 15;
      for (let hr = rH1; hr <= rH2; hr++) {
        for (let c = 1; c <= totalCols; c++) {
          const cell = ws.getCell(hr, c);
          cell.font = { name: 'Times New Roman', size: 8.5, bold: true };
          cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F5FA' } };
          cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        }
      }

      r = rH2 + 1;
      const bodyRowH = isLand
        ? (g.siswa.length > 35 ? 14.5 : 16.0)
        : (g.siswa.length > 35 ? 16.0 : 18.0);

      g.siswa.forEach((s, idx) => {
        const row = ws.getRow(r);
        const metaWarna = getWarnaMetaSiswa(s, g.kelasObj);

        row.getCell(1).value = idx + 1;
        row.getCell(2).value = formatNisnNis(s);
        row.getCell(2).numFmt = '@';
        row.getCell(3).value = formatTeksModeSiswa(s.nama);

        for (let c = 1; c <= totalCols; c++) {
          const cell = row.getCell(c);
          cell.font = {
            name: 'Times New Roman',
            size: 9.5,
            color: { argb: c === 3 ? metaWarna.argbExcel : 'FF000000' }
          };
          cell.alignment = {
            horizontal: c === 3 ? 'left' : 'center',
            vertical: 'middle',
            wrapText: false,
            shrinkToFit: (c === 2 || c === 3)
          };
          cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        }
        row.height = bodyRowH;
        r++;
      });

      tambahBlokTtdExcel(ws, r, totalCols, {
        kota: getKotaDariNaskah(d.naskah, d.profil),
        namaSekolah: d.profil.namaSekolah,
        jabatanKepsek: d.profil.jabatanKepsek,
        namaKepsek: d.profil.kepsek,
        nipKepsek: d.profil.nipKepsek,
        jabatanKanan: g.jabatanKanan,
        namaKanan: g.namaKanan,
        nipKanan: g.nipKanan
      });
    });

    await downloadExcelWorkbook(wb, filename);
  }

  // ==========================================================================
  // 12B. PROSES UNDUH JURNAL GURU WALI (F4 LANDSCAPE - 1 HALAMAN PER SISWA)
  // ==========================================================================
  function kumpulkanHalamanJurnalGuruWali() {
    const d = PU.data;
    const pilihKel = document.getElementById('pu-jgw-kelompok').value;
    const pilihSiswa = document.getElementById('pu-jgw-siswa').value;
    const kategori = document.getElementById('pu-jgw-kategori').value;

    const pages = [];

    if (pilihKel === 'TEMPLATE') {
      pages.push({
        namaKelompok: '',
        namaGuruWali: '',
        nipGuruWali: '',
        namaSiswa: '',
        sheetLabel: 'Jurnal Guru Wali'
      });
      return pages;
    }

    const targetWali = (pilihKel === 'ALL')
      ? d.dataGuruWali
      : d.dataGuruWali.filter(w => w.id === pilihKel);

    targetWali.forEach(w => {
      if (pilihSiswa === 'TEMPLATE_PER_KELOMPOK' || pilihSiswa === 'TEMPLATE_KELOMPOK') {
        pages.push({
          namaKelompok: w.nama,
          namaGuruWali: w.guru,
          nipGuruWali: w.nip,
          namaSiswa: '',
          sheetLabel: w.nama || 'Jurnal'
        });
        return;
      }

      const anggota = filterSiswaByKategori(
        d.anggotaGuruWali.filter(a => a.idWali === w.id || str(a.namaKelas).toLowerCase() === str(w.nama).toLowerCase()),
        kategori
      );

      if (pilihSiswa.startsWith('IDX_')) {
        const idx = parseInt(pilihSiswa.replace('IDX_', ''), 10);
        const target = anggota[idx];
        if (target) {
          pages.push({
            namaKelompok: w.nama,
            namaGuruWali: w.guru,
            nipGuruWali: w.nip,
            namaSiswa: formatTeksModeSiswa(target.nama),
            sheetLabel: `${w.nama} ${target.nama}`
          });
        }
        return;
      }

      anggota.forEach(a => {
        pages.push({
          namaKelompok: w.nama,
          namaGuruWali: w.guru,
          nipGuruWali: w.nip,
          namaSiswa: formatTeksModeSiswa(a.nama),
          sheetLabel: `${w.nama} ${a.nama}`
        });
      });
    });

    return pages;
  }

  global.prosesUnduhJurnalGuruWali = async function (tipeFile) {
    try {
      await loadDataPusatUnduhanLengkap(false);
      const pages = kumpulkanHalamanJurnalGuruWali();

      if (pages.length === 0) {
        Swal.fire('Data Kosong', 'Tidak ada data kelompok/siswa Guru Wali yang sesuai dengan pilihan. Pilih opsi "Cetak 1 Lembar Template Kosong" jika ingin mencetak format kosong.', 'warning');
        return;
      }

      const cfg = {
        pakaiKop: document.getElementById('pu-jgw-kop').value === 'ya',
        modeKelompok: document.getElementById('pu-jgw-mode-kelompok').value, // 'otomatis' | 'kosong'
        modeGuru: document.getElementById('pu-jgw-mode-guru').value,         // 'otomatis' | 'kosong'
        modeSiswa: document.getElementById('pu-jgw-mode-siswa').value,       // 'otomatis' | 'kosong'
        modeTtdKs: document.getElementById('pu-jgw-ttd-ks').value,           // 'otomatis' | 'kosong' | 'tanpa'
        modeTtdWali: document.getElementById('pu-jgw-ttd-wali').value,       // 'otomatis' | 'kosong' | 'tanpa'
        jumlahBaris: Math.max(1, Math.min(20, parseInt(document.getElementById('pu-jgw-jml-baris').value, 10) || 15)),
        barisTempatTanggal: formatBarisTempatTanggalJurnal(
          document.getElementById('pu-jgw-tempat').value,
          document.getElementById('pu-jgw-tanggal').value
        )
      };

      Swal.fire({
        title: 'Menyiapkan Jurnal Guru Wali...',
        text: `Memproses ${pages.length} halaman F4 Landscape (${tipeFile.toUpperCase()})`,
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });

      const pilihKel = document.getElementById('pu-jgw-kelompok').value;
      const waliObj = PU.data.dataGuruWali.find(w => w.id === pilihKel);
      const suffix = pilihKel === 'TEMPLATE'
        ? 'Template_Kosong'
        : (waliObj ? sanitizeFilename(waliObj.nama) : 'Semua_Kelompok');
      const filename = `Jurnal_Guru_Wali_${suffix}.${tipeFile === 'pdf' ? 'pdf' : 'xlsx'}`;

      if (tipeFile === 'pdf') {
        await generatePdfJurnalGuruWali(pages, cfg, filename);
      } else {
        await generateExcelJurnalGuruWali(pages, cfg, filename);
      }

      Swal.close();
      const m = getModalSafe('modalUnduhJurnalGuruWali');
      if (m) m.hide();
    } catch (err) {
      console.error('[Pusat Unduhan Jurnal Guru Wali Error]', err);
      Swal.fire('Gagal Membuat Dokumen', err.message || 'Terjadi kesalahan.', 'error');
    }
  };

  // --- HELPER TTD KHUSUS JURNAL GURU WALI (PDF - F4 LANDSCAPE ANTI LONCAT HALAMAN) ---
  function gambarTtdJurnalGuruWaliPDF(doc, opsi) {
    if (opsi.modeTtdKs === 'tanpa' && opsi.modeTtdWali === 'tanpa') return;

    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const marginBottom = 4.0;
    const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 155;
    const sisaY = pageH - marginBottom - finalY;

    let gapTop = 4.0;
    let fs = 9.5;
    let lineStep = 4.0;
    let ttdSpace = 13.5;

    const totalNeed = () => gapTop + lineStep + ttdSpace + lineStep;
    if (totalNeed() > sisaY) {
      gapTop = Math.max(1.8, Math.min(gapTop, sisaY * 0.12));
      const sisaSetelahGap = Math.max(12, sisaY - gapTop);
      if (sisaSetelahGap < 21) {
        fs = 8.0;
        lineStep = 3.2;
        ttdSpace = Math.max(6.8, sisaSetelahGap - (lineStep * 2));
      } else {
        fs = 8.8;
        lineStep = 3.6;
        ttdSpace = Math.max(9.5, sisaSetelahGap - (lineStep * 2));
      }
    }

    const y = finalY + gapTop;
    const leftX = opsi.marginX + 16;
    const rightX = pageW - opsi.marginX - 80;

    doc.setFont('times', 'normal');
    doc.setFontSize(fs);
    doc.setTextColor(0, 0, 0);

    // Kiri: Kepala Sekolah
    if (opsi.modeTtdKs !== 'tanpa') {
      doc.text('Mengetahui,', leftX, y);
      doc.text(opsi.jabatanKepsek || `Kepala ${opsi.namaSekolah || 'Sekolah'},`, leftX, y + lineStep);
      if (opsi.modeTtdKs === 'otomatis') {
        doc.setFont('times', 'bold');
        doc.text(opsi.namaKepsek || '-', leftX, y + lineStep + ttdSpace);
        doc.setFont('times', 'normal');
        doc.text(`NIP. ${opsi.nipKepsek || '-'}`, leftX, y + (lineStep * 2) + ttdSpace);
      } else {
        doc.text('................................................', leftX, y + lineStep + ttdSpace);
        doc.text('NIP. ........................................', leftX, y + (lineStep * 2) + ttdSpace);
      }
    }

    // Kanan: Tempat, Tanggal + Guru Wali
    if (opsi.modeTtdWali !== 'tanpa') {
      doc.text(opsi.barisTempatTanggal, rightX, y);
      doc.text('Guru Wali', rightX, y + lineStep);
      if (opsi.modeTtdWali === 'otomatis' && str(opsi.namaGuruWali)) {
        doc.setFont('times', 'bold');
        doc.text(opsi.namaGuruWali, rightX, y + lineStep + ttdSpace);
        doc.setFont('times', 'normal');
        doc.text(`NIP. ${opsi.nipGuruWali || '-'}`, rightX, y + (lineStep * 2) + ttdSpace);
      } else {
        doc.text('................................................', rightX, y + lineStep + ttdSpace);
        doc.text('NIP. ........................................', rightX, y + (lineStep * 2) + ttdSpace);
      }
    }
  }

  // --- 12B-1. PDF JURNAL GURU WALI (F4 LANDSCAPE 330x215mm, WAJIB 1 HALAMAN PER SISWA) ---
  async function generatePdfJurnalGuruWali(pages, cfg, filename) {
    const { jsPDF } = global.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [330, 215] });
    const d = PU.data;
    const logos = cfg.pakaiKop ? await siapkanKeduaLogo(d.naskah) : { pemda: null, sekolah: null };

    const pageW = 330;
    const pageH = 215;
    const marginX = 9;
    // Total lebar = 312 mm persis proporsi Jurnal_Guru_Wali_7_1.xlsx
    const wNo = 11;
    const wTapel = 32;
    const wTgl = 30;
    const wKelas = 18;
    const wKat = 33;
    const wCatatan = 114;
    const wTindak = 74;

    const head = [[
      { content: 'No.', styles: { halign: 'center' } },
      { content: 'Tahun Pelajaran', styles: { halign: 'center' } },
      { content: 'Tanggal', styles: { halign: 'center' } },
      { content: 'Kelas', styles: { halign: 'center' } },
      { content: 'Kategori', styles: { halign: 'center' } },
      { content: 'Isi Catatan / Perkembangan', styles: { halign: 'center' } },
      { content: 'Tindak Lanjut', styles: { halign: 'center' } }
    ]];

    const bodyKosong = Array.from({ length: cfg.jumlahBaris }, () => ['', '', '', '', '', '', '']);
    const butuhTtd = (cfg.modeTtdKs !== 'tanpa' || cfg.modeTtdWali !== 'tanpa');

    for (let i = 0; i < pages.length; i++) {
      if (i > 0) doc.addPage([330, 215], 'landscape');
      const pg = pages[i];
      let y = 5.5;

      if (cfg.pakaiKop) {
        y = gambarKopSuratPDF(doc, d.naskah, logos, marginX, y, true);
      }

      doc.setTextColor(0, 0, 0);
      doc.setFont('times', 'bold');
      doc.setFontSize(12);
      doc.text('JURNAL CATATAN GURU WALI', pageW / 2, y + 1.5, { align: 'center' });
      y += 6.0;

      // 3 Baris Identitas (Otomatis atau Kosong)
      const valKelompok = (cfg.modeKelompok === 'otomatis') ? str(pg.namaKelompok) : '';
      const valGuru = (cfg.modeGuru === 'otomatis') ? str(pg.namaGuruWali) : '';
      const valSiswa = (cfg.modeSiswa === 'otomatis') ? str(pg.namaSiswa) : '';

      const xLabel = marginX;
      const xColon = marginX + 47;
      const xVal = marginX + 50;

      doc.setFontSize(9.8);
      const barisInfo = [
        ['Nama Kelompok / Kelas Wali', valKelompok],
        ['Guru Wali', valGuru],
        ['Nama Siswa', valSiswa]
      ];
      barisInfo.forEach(([lbl, val]) => {
        doc.setFont('times', 'bold');
        doc.text(lbl, xLabel, y);
        doc.text(':', xColon, y);
        if (val) doc.text(val, xVal, y);
        y += 4.3;
      });

      y += 1.0;

      // Kalkulasi tinggi baris agar 1–20 baris selalu pas & lega di 1 halaman F4 Landscape
      const layout = hitungLayoutSatuHalamanPDF({
        pageH,
        startY: y,
        jumlahSiswa: cfg.jumlahBaris,
        tinggiHead: 8.5,
        butuhTtd,
        marginBottom: 4.5,
        idealFs: 9.5,
        minFs: 7.0,
        idealPadV: 2.2,
        minPadV: 0.65,
        maxPadV: 4.5
      });

      doc.autoTable({
        startY: y,
        head,
        body: bodyKosong,
        theme: 'grid',
        margin: { left: marginX, right: marginX, top: 5, bottom: 4.5 },
        styles: {
          font: 'times',
          fontSize: layout.fontSize,
          textColor: [0, 0, 0],
          lineColor: [0, 0, 0],
          lineWidth: 0.22,
          cellPadding: { top: layout.padV, bottom: layout.padV, left: 1.5, right: 1.5 },
          valign: 'top'
        },
        headStyles: {
          fillColor: [232, 238, 245], // #E8EEF5 persis contoh Excel
          textColor: [0, 0, 0],
          fontStyle: 'bold',
          fontSize: 9.8,
          valign: 'middle',
          minCellHeight: 8.2
        },
        columnStyles: {
          0: { cellWidth: wNo, halign: 'center' },
          1: { cellWidth: wTapel, halign: 'center' },
          2: { cellWidth: wTgl, halign: 'center' },
          3: { cellWidth: wKelas, halign: 'center' },
          4: { cellWidth: wKat, halign: 'left' },
          5: { cellWidth: wCatatan, halign: 'left' },
          6: { cellWidth: wTindak, halign: 'left' }
        }
      });

      gambarTtdJurnalGuruWaliPDF(doc, {
        marginX,
        modeTtdKs: cfg.modeTtdKs,
        modeTtdWali: cfg.modeTtdWali,
        barisTempatTanggal: cfg.barisTempatTanggal,
        namaSekolah: d.profil.namaSekolah,
        jabatanKepsek: d.profil.jabatanKepsek,
        namaKepsek: d.profil.kepsek,
        nipKepsek: d.profil.nipKepsek,
        namaGuruWali: pg.namaGuruWali,
        nipGuruWali: pg.nipGuruWali
      });
    }

    doc.save(filename);
  }

  // --- 12B-2. EXCEL JURNAL GURU WALI (1 SHEET F4 LANDSCAPE PER SISWA, PERSIS CONTOH EXCEL) ---
  async function generateExcelJurnalGuruWali(pages, cfg, filename) {
    const wb = new global.ExcelJS.Workbook();
    const d = PU.data;
    const logos = cfg.pakaiKop ? await siapkanKeduaLogo(d.naskah) : { pemda: null, sekolah: null };
    const usedNames = new Set();

    const totalCols = 7;
    const butuhTtd = (cfg.modeTtdKs !== 'tanpa' || cfg.modeTtdWali !== 'tanpa');

    // Hitung tinggi baris adaptif untuk F4 Landscape 1 halaman (1–20 baris)
    const ruangTotalPt = 535;
    const tinggiKop = cfg.pakaiKop ? 112 : 0;
    const tinggiJudulInfo = 78;
    const tinggiHeadTabel = 24;
    const tinggiTtd = butuhTtd ? 102 : 0;
    const sisaPt = Math.max(110, ruangTotalPt - tinggiKop - tinggiJudulInfo - tinggiHeadTabel - tinggiTtd);
    const rowH = Math.max(15.5, Math.min(30, Math.floor((sisaPt / cfg.jumlahBaris) * 10) / 10));

    pages.forEach((pg, idxPage) => {
      const wsName = buatSheetNameAman(pg.sheetLabel || `Siswa ${idxPage + 1}`, usedNames);
      const ws = wb.addWorksheet(wsName, {
        pageSetup: buatPageSetupF4Excel('landscape', {
          left: 0.4, right: 0.35, top: 0.22, bottom: 0.18, header: 0.1, footer: 0.1
        })
      });

      // Lebar kolom persis Jurnal_Guru_Wali_7_1.xlsx
      ws.columns = [
        { width: 6.8 },
        { width: 18.5 },
        { width: 17.0 },
        { width: 10.2 },
        { width: 18.0 },
        { width: 51.6 },
        { width: 33.2 }
      ];

      let r = 1;
      if (cfg.pakaiKop) {
        r = tambahKopExcel(wb, ws, d.naskah, logos, totalCols);
      }

      // Judul Utama
      ws.mergeCells(r, 1, r, totalCols);
      const titleCell = ws.getCell(r, 1);
      titleCell.value = 'JURNAL CATATAN GURU WALI';
      titleCell.font = { name: 'Times New Roman', size: 12, bold: true, color: { argb: 'FF000000' } };
      titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
      ws.getRow(r).height = 20;
      r++;

      // 3 Baris Identitas
      const valKelompok = (cfg.modeKelompok === 'otomatis') ? str(pg.namaKelompok) : '';
      const valGuru = (cfg.modeGuru === 'otomatis') ? str(pg.namaGuruWali) : '';
      const valSiswa = (cfg.modeSiswa === 'otomatis') ? str(pg.namaSiswa) : '';

      const infoRows = [
        ['Nama Kelompok / Kelas Wali', valKelompok],
        ['Guru Wali', valGuru],
        ['Nama Siswa', valSiswa]
      ];

      infoRows.forEach(([lbl, val]) => {
        ws.mergeCells(r, 1, r, 2);
        ws.getCell(r, 1).value = lbl;
        ws.getCell(r, 1).font = { name: 'Times New Roman', size: 10, bold: true };
        ws.getCell(r, 1).alignment = { horizontal: 'left', vertical: 'middle' };

        ws.getCell(r, 3).value = ':';
        ws.getCell(r, 3).font = { name: 'Times New Roman', size: 10, bold: true };
        ws.getCell(r, 3).alignment = { horizontal: 'center', vertical: 'middle' };

        ws.mergeCells(r, 4, r, totalCols);
        ws.getCell(r, 4).value = val;
        ws.getCell(r, 4).font = { name: 'Times New Roman', size: 10, bold: true };
        ws.getCell(r, 4).alignment = { horizontal: 'left', vertical: 'middle' };

        ws.getRow(r).height = 16;
        r++;
      });

      // Spasi tipis sebelum tabel
      ws.getRow(r).height = 6;
      r++;

      // Header Tabel (7 kolom persis contoh)
      const headers = [
        'No.', 'Tahun Pelajaran', 'Tanggal', 'Kelas',
        'Kategori', 'Isi Catatan / Perkembangan', 'Tindak Lanjut'
      ];
      ws.getRow(r).height = 24;
      headers.forEach((hText, cIdx) => {
        const cell = ws.getCell(r, cIdx + 1);
        cell.value = hText;
        cell.font = { name: 'Times New Roman', size: 10, bold: true, color: { argb: 'FF000000' } };
        cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8EEF5' } };
        cell.border = {
          top: { style: 'thin' }, left: { style: 'thin' },
          bottom: { style: 'thin' }, right: { style: 'thin' }
        };
      });
      r++;

      // Baris Isian Kosong (1–20 baris)
      for (let b = 0; b < cfg.jumlahBaris; b++) {
        const row = ws.getRow(r);
        for (let c = 1; c <= totalCols; c++) {
          const cell = row.getCell(c);
          cell.value = '';
          cell.font = { name: 'Times New Roman', size: 9.5, color: { argb: 'FF000000' } };
          cell.alignment = {
            horizontal: c <= 4 ? 'center' : 'left',
            vertical: 'top',
            wrapText: true
          };
          cell.border = {
            top: { style: 'thin' }, left: { style: 'thin' },
            bottom: { style: 'thin' }, right: { style: 'thin' }
          };
        }
        row.height = rowH;
        r++;
      }

      // Blok Tanda Tangan (Persis posisi kolom B..C untuk Kepsek & kolom G untuk Guru Wali)
      if (butuhTtd) {
        ws.getRow(r).height = 8;
        r++;

        const setTtdCell = (rowIdx, c1, c2, text, bold) => {
          if (c2 > c1) ws.mergeCells(rowIdx, c1, rowIdx, c2);
          const cell = ws.getCell(rowIdx, c1);
          cell.value = text;
          cell.font = { name: 'Times New Roman', size: 10, bold: !!bold, color: { argb: 'FF000000' } };
          cell.alignment = { horizontal: 'left', vertical: 'middle' };
          ws.getRow(rowIdx).height = 16;
        };

        ws.getRow(r + 2).height = 14;
        ws.getRow(r + 3).height = 14;
        ws.getRow(r + 4).height = 14;

        if (cfg.modeTtdKs !== 'tanpa') {
          setTtdCell(r, 2, 3, 'Mengetahui,', false);
          setTtdCell(r + 1, 2, 3, d.profil.jabatanKepsek || `Kepala ${d.profil.namaSekolah || 'Sekolah'},`, false);
          if (cfg.modeTtdKs === 'otomatis') {
            setTtdCell(r + 5, 2, 3, d.profil.kepsek || '-', true);
            setTtdCell(r + 6, 2, 3, `NIP. ${d.profil.nipKepsek || '-'}`, false);
          } else {
            setTtdCell(r + 5, 2, 3, '................................................', false);
            setTtdCell(r + 6, 2, 3, 'NIP. ........................................', false);
          }
        }

        if (cfg.modeTtdWali !== 'tanpa') {
          setTtdCell(r, 7, 7, cfg.barisTempatTanggal, false);
          setTtdCell(r + 1, 7, 7, 'Guru Wali', false);
          if (cfg.modeTtdWali === 'otomatis' && str(pg.namaGuruWali)) {
            setTtdCell(r + 5, 7, 7, pg.namaGuruWali, true);
            setTtdCell(r + 6, 7, 7, `NIP. ${pg.nipGuruWali || '-'}`, false);
          } else {
            setTtdCell(r + 5, 7, 7, '................................................', false);
            setTtdCell(r + 6, 7, 7, 'NIP. ........................................', false);
          }
        }
      }
    });

    await downloadExcelWorkbook(wb, filename);
  }

  // ==========================================================================
  // 13. INISIALISASI OTOMATIS SAAT DOM SIAP
  // ==========================================================================
  document.addEventListener('DOMContentLoaded', function () {
    injectStylesPusatUnduhan();
    if (document.getElementById('halamanPusatUnduhan')) {
      renderHalamanPusatUnduhanHTML();
    }
    injectModalsPusatUnduhan();
  });

  // Ekspos untuk debugging / refresh paksa dari modul Rombel atau Siswa
  global.ModulPusatUnduhan = {
    refreshData: () => loadDataPusatUnduhanLengkap(true),
    getWarnaConfig: () => PU.warnaConfig,
    getCaseMode: () => getCaseModeSiswa()
  };

// ==========================================================================
  // SINKRONISASI TEMA GLOBAL (TERANG ORIGINAL & RAMADHAN ELEGAN)
  // Mengikuti Pengaturan Beranda Admin (localStorage, Event & Firestore)
  // ==========================================================================
  const PU_STORAGE_KEY_TEMA = 'siipin_global_theme_v1';
  const PU_THEME_STYLE_ID = 'style-pu-tema-global-sync';
  let puTemaAktif = null;
  let puTemaFirestoreStarted = false;
  let puTemaObserver = null;

  function injectStylesTemaPusatUnduhan() {
    if (document.getElementById(PU_THEME_STYLE_ID)) return;

    const svgPatternLight = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cg fill='none' stroke='%23b48e3a' stroke-width='0.75' opacity='0.14'%3E%3Cpath d='M32 4 L40 24 L60 32 L40 40 L32 60 L24 40 L4 32 L24 24 Z'/%3E%3Crect x='20' y='20' width='24' height='24' transform='rotate(45 32 32)'/%3E%3Ccircle cx='32' cy='32' r='4'/%3E%3C/g%3E%3C/svg%3E\")";
    const svgPatternGoldDark = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='72' viewBox='0 0 72 72'%3E%3Cg fill='none' stroke='%23fde68a' stroke-width='0.8' opacity='0.16'%3E%3Cpath d='M36 6 L44 28 L66 36 L44 44 L36 66 L28 44 L6 36 L28 28 Z'/%3E%3Crect x='22' y='22' width='28' height='28' transform='rotate(45 36 36)'/%3E%3Ccircle cx='36' cy='36' r='3.5'/%3E%3C/g%3E%3C/svg%3E\")";
    const svgLanternCrescent = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='120' viewBox='0 0 180 120'%3E%3Cg fill='none' stroke='%23fde68a' stroke-width='1.3' opacity='0.34'%3E%3Cline x1='46' y1='0' x2='46' y2='28'/%3E%3Cpath d='M38 34 L46 26 L54 34 L52 54 L46 60 L40 54 Z' fill='%23fbbf24' fill-opacity='0.16'/%3E%3Ccircle cx='46' cy='43' r='3' fill='%23fef3c7' fill-opacity='0.45'/%3E%3Cline x1='92' y1='0' x2='92' y2='18'/%3E%3Cpath d='M86 23 L92 17 L98 23 L96 38 L92 43 L88 38 Z' fill='%23fbbf24' fill-opacity='0.14'/%3E%3Cpath d='M145 22 A24 24 0 1 0 165 56 A18 18 0 1 1 145 22 Z' fill='%23fde68a' fill-opacity='0.28' stroke='%23fde68a'/%3E%3Cpolygon points='124,24 126,29 131,29 127,32 128,37 124,34 120,37 121,32 117,29 122,29' fill='%23fef3c7' fill-opacity='0.42' stroke='none'/%3E%3Cpolygon points='156,14 157.5,18 161.5,18 158.2,20.3 159.3,24 156,21.8 152.7,24 153.8,20.3 150.5,18 154.5,18' fill='%23fef3c7' fill-opacity='0.38' stroke='none'/%3E%3C/g%3E%3C/svg%3E\")";

    const st = document.createElement('style');
    st.id = PU_THEME_STYLE_ID;
    st.textContent = `
      /* ===== LENCANA RAMADHAN DI HERO (TERSEMBUNYI SAAT TEMA TERANG) ===== */
      .pu-ramadhan-chip {
        display: none;
        align-items: center;
        gap: 6px;
        padding: 4px 11px;
        border-radius: 999px;
        font-size: 0.74rem;
        font-weight: 700;
      }

      /* ===== 1. TEMA TERANG ORIGINAL ===== */
      #halamanPusatUnduhan[data-pu-theme="terang"] {
        --pu-surface: #ffffff;
        --pu-surface-soft: #f8fafc;
        --pu-border: #e6ecf5;
        --pu-text: #1e293b;
        --pu-muted: #64748b;
        --pu-hero-bg: linear-gradient(135deg, #3b5bdb 0%, #1d4ed8 100%);
        --pu-accent-abs: #10b981;
        --pu-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
        --pu-shadow-hover: 0 14px 28px rgba(15, 23, 42, 0.11);
      }

      /* ===== 2. TEMA RAMADHAN ELEGAN (ROYAL EMERALD & CHAMPAGNE GOLD) =====
         Selaras dengan modul-beranda-pro (body.siipin-theme-ramadhan) */
      body.siipin-theme-ramadhan #halamanPusatUnduhan,
      body[data-siipin-theme="ramadhan"] #halamanPusatUnduhan,
      html[data-siipin-theme="ramadhan"] #halamanPusatUnduhan,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] {
        --pu-surface: #ffffff;
        --pu-surface-soft: #faf9f4;
        --pu-border: rgba(180, 142, 58, 0.28);
        --pu-text: #064e3b;
        --pu-muted: #475569;
        --pu-accent-abs: #047857;
        --pu-shadow: 0 8px 22px rgba(6, 78, 59, 0.07);
        --pu-shadow-hover: 0 14px 30px rgba(6, 78, 59, 0.14);
      }

      /* Hero Banner Ramadhan dengan Ornamen Lentera, Bulan Sabit & Pola Geometris */
      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-hero-banner,
      body[data-siipin-theme="ramadhan"] #halamanPusatUnduhan .pu-hero-banner,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-hero-banner {
        background-color: #044e3b !important;
        background-image:
          ${svgLanternCrescent},
          ${svgPatternGoldDark},
          linear-gradient(128deg, #022c22 0%, #065f46 52%, #0f766e 100%) !important;
        background-position: right 14px top 0, center, center !important;
        background-repeat: no-repeat, repeat, no-repeat !important;
        border: 1px solid rgba(212, 175, 55, 0.48) !important;
        box-shadow: 0 14px 32px rgba(2, 44, 34, 0.22) !important;
      }

      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-ramadhan-chip,
      body[data-siipin-theme="ramadhan"] #halamanPusatUnduhan .pu-ramadhan-chip,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-ramadhan-chip {
        display: inline-flex !important;
        background: linear-gradient(135deg, rgba(250, 204, 21, 0.24), rgba(217, 119, 6, 0.30)) !important;
        border: 1px solid rgba(253, 224, 71, 0.58) !important;
        color: #fef08a !important;
      }

      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-warna-pill,
      body[data-siipin-theme="ramadhan"] #halamanPusatUnduhan .pu-warna-pill,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-warna-pill {
        background: rgba(255, 255, 255, 0.13) !important;
        border: 1px solid rgba(253, 224, 71, 0.34) !important;
        color: #fef9c3 !important;
      }

      /* Section Card & Header */
      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-section-card,
      body[data-siipin-theme="ramadhan"] #halamanPusatUnduhan .pu-section-card,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-section-card {
        background-color: #ffffff !important;
        border: 1px solid rgba(180, 142, 58, 0.28) !important;
        box-shadow: 0 8px 22px rgba(6, 78, 59, 0.06) !important;
      }

      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-section-header,
      body[data-siipin-theme="ramadhan"] #halamanPusatUnduhan .pu-section-header,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-section-header {
        background: linear-gradient(180deg, #ffffff 0%, #f8faf7 100%) !important;
        border-bottom: 1px solid rgba(180, 142, 58, 0.25) !important;
      }

      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-section-header h5,
      body[data-siipin-theme="ramadhan"] #halamanPusatUnduhan .pu-section-header h5,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-section-header h5 {
        color: #064e3b !important;
      }

      /* Kartu Tile Dokumen */
      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-tile-card,
      body[data-siipin-theme="ramadhan"] #halamanPusatUnduhan .pu-tile-card,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-tile-card {
        background-color: #fffdf8 !important;
        background-image: ${svgPatternLight};
        border: 1px solid rgba(180, 142, 58, 0.28) !important;
      }

      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-tile-card:hover,
      body[data-siipin-theme="ramadhan"] #halamanPusatUnduhan .pu-tile-card:hover,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-tile-card:hover {
        border-color: #d4af37 !important;
        box-shadow: 0 14px 28px rgba(6, 78, 59, 0.14), 0 0 0 1px rgba(212, 175, 55, 0.35) !important;
      }

      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-tile-card h6,
      body[data-siipin-theme="ramadhan"] #halamanPusatUnduhan .pu-tile-card h6,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-tile-card h6 {
        color: #064e3b !important;
      }

      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-tile-card p,
      body[data-siipin-theme="ramadhan"] #halamanPusatUnduhan .pu-tile-card p,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-tile-card p {
        color: #475569 !important;
      }

      /* Ikon Tile Jewel-Tone Ramadhan */
      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-tile-icon,
      body[data-siipin-theme="ramadhan"] #halamanPusatUnduhan .pu-tile-icon,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-tile-icon {
        border: 1px solid rgba(253, 224, 71, 0.42);
        box-shadow: 0 8px 18px rgba(2, 44, 34, 0.18) !important;
      }
      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-tile-icon.bg-grad-green,
      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-tile-icon.bg-grad-emerald,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-tile-icon.bg-grad-green,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-tile-icon.bg-grad-emerald {
        background: linear-gradient(135deg, #065f46 0%, #047857 55%, #10b981 100%) !important;
      }
      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-tile-icon.bg-grad-teal,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-tile-icon.bg-grad-teal {
        background: linear-gradient(135deg, #0f766e 0%, #0d9488 100%) !important;
      }
      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-tile-icon.bg-grad-amber,
      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-tile-icon.bg-grad-orange,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-tile-icon.bg-grad-amber,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-tile-icon.bg-grad-orange {
        background: linear-gradient(135deg, #92400e 0%, #b45309 55%, #d97706 100%) !important;
      }
      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-tile-icon.bg-grad-indigo,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-tile-icon.bg-grad-indigo {
        background: linear-gradient(135deg, #022c22 0%, #065f46 65%, #b45309 100%) !important;
      }

      /* Badge Chip Ramadhan */
      body.siipin-theme-ramadhan #halamanPusatUnduhan .pu-chip-badge,
      body[data-siipin-theme="ramadhan"] #halamanPusatUnduhan .pu-chip-badge,
      #halamanPusatUnduhan[data-pu-theme="ramadhan"] .pu-chip-badge {
        background: #fef3c7 !important;
        color: #92400e !important;
        border: 1px solid rgba(212, 175, 55, 0.5) !important;
      }

      /* Modal Pusat Unduhan (Tema Ramadhan Elegan - Terang Bersih, Header Emerald & Aksen Emas) */
      body.siipin-theme-ramadhan .pu-modal .modal-content,
      body[data-siipin-theme="ramadhan"] .pu-modal .modal-content,
      .pu-modal[data-pu-theme="ramadhan"] .modal-content {
        background-color: #ffffff !important;
        color: #0f172a !important;
        border: 1px solid rgba(180, 142, 58, 0.42) !important;
        box-shadow: 0 20px 45px rgba(2, 44, 34, 0.28) !important;
      }

      body.siipin-theme-ramadhan .pu-modal .modal-header,
      body[data-siipin-theme="ramadhan"] .pu-modal .modal-header,
      .pu-modal[data-pu-theme="ramadhan"] .modal-header {
        background: linear-gradient(125deg, #022c22 0%, #065f46 65%, #047857 100%) !important;
        color: #fef9c3 !important;
        border-bottom: 2px solid rgba(212, 175, 55, 0.55) !important;
      }

      body.siipin-theme-ramadhan .pu-modal .modal-header .modal-title,
      body[data-siipin-theme="ramadhan"] .pu-modal .modal-header .modal-title,
      .pu-modal[data-pu-theme="ramadhan"] .modal-header .modal-title {
        color: #fef9c3 !important;
      }

      body.siipin-theme-ramadhan .pu-modal .modal-header .btn-close,
      body[data-siipin-theme="ramadhan"] .pu-modal .modal-header .btn-close,
      .pu-modal[data-pu-theme="ramadhan"] .modal-header .btn-close {
        filter: invert(1) grayscale(100%) brightness(200%) !important;
      }

      body.siipin-theme-ramadhan .pu-modal .modal-footer,
      body[data-siipin-theme="ramadhan"] .pu-modal .modal-footer,
      .pu-modal[data-pu-theme="ramadhan"] .modal-footer {
        background-color: #faf9f4 !important;
        border-top: 1px solid rgba(180, 142, 58, 0.24) !important;
      }

      body.siipin-theme-ramadhan .pu-modal .pu-option-box,
      body[data-siipin-theme="ramadhan"] .pu-modal .pu-option-box,
      .pu-modal[data-pu-theme="ramadhan"] .pu-option-box {
        background: #faf9f4 !important;
        border: 1px dashed rgba(180, 142, 58, 0.48) !important;
      }

      body.siipin-theme-ramadhan .pu-modal .pu-preview-strip,
      body[data-siipin-theme="ramadhan"] .pu-modal .pu-preview-strip,
      .pu-modal[data-pu-theme="ramadhan"] .pu-preview-strip {
        background: #ecfdf5 !important;
        border: 1px solid rgba(4, 120, 87, 0.28) !important;
        color: #065f46 !important;
      }

      body.siipin-theme-ramadhan .pu-modal .form-control:focus,
      body.siipin-theme-ramadhan .pu-modal .form-select:focus,
      .pu-modal[data-pu-theme="ramadhan"] .form-control:focus,
      .pu-modal[data-pu-theme="ramadhan"] .form-select:focus {
        border-color: #059669 !important;
        box-shadow: 0 0 0 0.2rem rgba(16, 185, 129, 0.18) !important;
      }
    `;
    document.head.appendChild(st);
  }

  function deteksiTemaAktifPusatUnduhan() {
    if (document.body && document.body.classList.contains('siipin-theme-ramadhan')) return 'ramadhan';
    const attrDoc = str(document.documentElement.getAttribute('data-siipin-theme')).toLowerCase();
    if (attrDoc === 'ramadhan' || attrDoc === 'terang') return attrDoc;
    const attrBody = document.body ? str(document.body.getAttribute('data-siipin-theme')).toLowerCase() : '';
    if (attrBody === 'ramadhan' || attrBody === 'terang') return attrBody;
    try {
      const saved = str(localStorage.getItem(PU_STORAGE_KEY_TEMA)).toLowerCase();
      if (saved === 'ramadhan' || saved === 'terang') return saved;
    } catch (_) {}
    return 'terang';
  }

  function pasangBadgeRamadhanHeroPU() {
    const badgeWrap = document.getElementById('pu-badge-warna-aktif');
    if (!badgeWrap) return;
    if (!document.getElementById('pu-ramadhan-chip-badge')) {
      const chip = document.createElement('span');
      chip.id = 'pu-ramadhan-chip-badge';
      chip.className = 'pu-ramadhan-chip';
      chip.innerHTML = '<i class="fas fa-moon"></i> Ramadhan Kareem';
      badgeWrap.prepend(chip);
    }
  }

  function terapkanTemaPusatUnduhan(mode) {
    injectStylesTemaPusatUnduhan();
    const temaFinal = (str(mode).toLowerCase() === 'ramadhan') ? 'ramadhan' : 'terang';
    const isRmd = temaFinal === 'ramadhan';
    puTemaAktif = temaFinal;

    const halaman = document.getElementById('halamanPusatUnduhan');
    if (halaman) {
      halaman.setAttribute('data-pu-theme', temaFinal);
    }
    document.querySelectorAll('.pu-modal').forEach(m => {
      m.setAttribute('data-pu-theme', temaFinal);
    });

    // Pastikan body/html juga selaras jika user langsung membuka Pusat Unduhan sebelum Beranda
    if (document.documentElement.getAttribute('data-siipin-theme') !== temaFinal) {
      document.documentElement.setAttribute('data-siipin-theme', temaFinal);
    }
    if (document.body) {
      if (document.body.classList.contains('siipin-theme-ramadhan') !== isRmd) {
        document.body.classList.toggle('siipin-theme-ramadhan', isRmd);
      }
      if (document.body.getAttribute('data-siipin-theme') !== temaFinal) {
        document.body.setAttribute('data-siipin-theme', temaFinal);
      }
    }

    pasangBadgeRamadhanHeroPU();
  }

  function mulaiSinkronTemaFirestorePU(sisaCoba) {
    if (puTemaFirestoreStarted) return;
    const db = global.SIIPIN_DB || (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length ? firebase.firestore() : null);
    if (!db) {
      if (sisaCoba > 0) setTimeout(() => mulaiSinkronTemaFirestorePU(sisaCoba - 1), 500);
      return;
    }

    puTemaFirestoreStarted = true;
    const docRef = db.collection('pengaturan').doc('tampilan');
    try {
      docRef.onSnapshot(
        snap => {
          if (snap && snap.exists) {
            const d = snap.data() || {};
            const t = d.tema === 'ramadhan' ? 'ramadhan' : 'terang';
            try { localStorage.setItem(PU_STORAGE_KEY_TEMA, t); } catch (_) {}
            terapkanTemaPusatUnduhan(t);
          }
        },
        () => {
          docRef.get().then(snap => {
            if (snap && snap.exists) {
              const d = snap.data() || {};
              terapkanTemaPusatUnduhan(d.tema === 'ramadhan' ? 'ramadhan' : 'terang');
            }
          }).catch(() => {});
        }
      );
    } catch (_) {
      puTemaFirestoreStarted = false;
    }
  }

  function initTemaPusatUnduhan() {
    terapkanTemaPusatUnduhan(deteksiTemaAktifPusatUnduhan());

    // 1. Dengarkan perubahan real-time saat Admin klik tombol Terang / Ramadhan di Beranda
    window.addEventListener('siipin:theme-changed', function (ev) {
      const t = ev && ev.detail && ev.detail.tema ? ev.detail.tema : deteksiTemaAktifPusatUnduhan();
      terapkanTemaPusatUnduhan(t);
    });

    // 2. Dengarkan perubahan lintas tab browser
    window.addEventListener('storage', function (ev) {
      if (ev && ev.key === PU_STORAGE_KEY_TEMA) {
        terapkanTemaPusatUnduhan(ev.newValue || 'terang');
      }
    });

    // 3. Pantau perubahan class/atribut body jika diubah modul lain
    if (!puTemaObserver && typeof MutationObserver !== 'undefined' && document.body) {
      puTemaObserver = new MutationObserver(() => {
        const terbaru = deteksiTemaAktifPusatUnduhan();
        if (terbaru !== puTemaAktif) {
          terapkanTemaPusatUnduhan(terbaru);
        }
      });
      puTemaObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['class', 'data-siipin-theme']
      });
    }

    // 4. Sinkron langsung ke Firestore (pengaturan/tampilan) agar tetap akurat meski belum buka Beranda
    mulaiSinkronTemaFirestorePU(15);
  }

  // Bungkus bukaHalamanPusatUnduhan & updateBadgeWarnaUI agar tema + badge selalu terpasang saat halaman dirender ulang
  if (typeof global.bukaHalamanPusatUnduhan === 'function' && !global.bukaHalamanPusatUnduhan._puTemaWrapped) {
    const _origBukaHalamanPU = global.bukaHalamanPusatUnduhan;
    const wrappedBukaHalamanPU = async function () {
      const hasil = await _origBukaHalamanPU.apply(this, arguments);
      terapkanTemaPusatUnduhan(deteksiTemaAktifPusatUnduhan());
      return hasil;
    };
    wrappedBukaHalamanPU._puTemaWrapped = true;
    global.bukaHalamanPusatUnduhan = wrappedBukaHalamanPU;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTemaPusatUnduhan);
  } else {
    initTemaPusatUnduhan();
  }

})(window);
