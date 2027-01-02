/**
 * ============================================================================
 * SI IPIN - MODUL DATA SISWA PRO (DAPODIK + BUKU INDUK + CLOUD FIRESTORE)
 * Versi Revisi Lengkap:
 * - Pilihan jumlah tampilan tabel: 10, 20, 30, 40, 50, 100, 250, 500, All
 *   beserta navigasi halaman (pagination) & penomoran otomatis
 * - Format huruf global (Asli / BESAR SEMUA / Besar Di Awal Kata) di 7 tab,
 *   tabel, modal lihat profil, dan cetak (termasuk nama bulan & tanggal)
 * - Cetak Buku Induk F4 (215 mm x 330 mm) full 1 halaman tanpa bagian KIP/Bank
 * - Tabel bersih tanpa kolom Alamat
 * - Badge warna Kelas: VII (Hijau), VIII (Kuning), IX (Magenta)
 * - Badge warna Status: SMP (Biru), Pondok (Hijau)
 * - Upload Pas Foto 3x4 otomatis crop & kompresi
 * - Sinkronisasi Manual & Impor Excel cerdas (NISN + NIK sama = Update, beda = Baru)
 * ============================================================================
 */
(function (global) {
  'use strict';

  const STORAGE_CASE_KEY = 'siipin_siswa_case_mode';
  const STORAGE_LIMIT_KEY = 'siipin_siswa_table_limit';
  const PILIHAN_LIMIT = ['10', '20', '30', '40', '50', '100', '250', '500', 'all'];

  const NAMA_BULAN = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  // Singkatan/Romawi yang dipertahankan kapital saat mode "Besar Di Awal Kata"
  const SINGKATAN_TETAP = new Set([
    'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII',
    'RT', 'RW', 'SD', 'SDN', 'SDI', 'MI', 'MIS', 'MIN', 'SMP', 'SMPN', 'MTS',
    'SMA', 'SMAN', 'SMK', 'MA', 'PAUD', 'TK', 'RA', 'KB', 'PKBM',
    'PNS', 'PPPK', 'TNI', 'POLRI', 'BUMN', 'BUMD', 'THL', 'ASN',
    'KIP', 'KPS', 'KKS', 'PIP', 'PKH', 'BPJS', 'KTP', 'KK', 'NIK', 'NIS', 'NISN',
    'WNI', 'WNA', 'TBC', 'FC', 'S1', 'S2', 'S3', 'D1', 'D2', 'D3', 'D4',
    'BRI', 'BNI', 'BCA', 'BSI', 'BTN', 'SKHUN', 'STTB', 'SKL', 'UN', 'TB', 'BB', 'LK'
  ]);

  let uiSudahInit = false;
  let cacheSiswa = [];
  let hasilFilterSiswa = [];
  let siswaById = {};
  let modeHurufAktif = localStorage.getItem(STORAGE_CASE_KEY) || 'asli';
  let limitTampil = PILIHAN_LIMIT.includes(localStorage.getItem(STORAGE_LIMIT_KEY))
    ? localStorage.getItem(STORAGE_LIMIT_KEY)
    : '20';
  let halamanAktif = 1;
  let profilAktifId = '';

  // ==========================================================================
  // 1. HELPER KONEKSI FIRESTORE, FORMAT HURUF GLOBAL, ROMAWI & TANGGAL
  // ==========================================================================
  function getDB() {
    if (global.SIIPIN_DB) return global.SIIPIN_DB;
    if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) {
      return firebase.firestore();
    }
    return null;
  }

  function getColSiswa() {
    return (global.SIIPIN_COL && global.SIIPIN_COL.SISWA) ? global.SIIPIN_COL.SISWA : 'siswa';
  }

  function isAdmin() {
    if (typeof global.isUserAdminSiipin === 'function') return global.isUserAdminSiipin();
    return true;
  }

  function str(v) {
    return (v === undefined || v === null) ? '' : String(v).trim();
  }

  function normKey(v) {
    const s = str(v).replace(/[\s'-]+/g, '').toLowerCase();
    return (!s || s === '0' || s === 'null' || s === 'undefined') ? '' : s;
  }

  function escHtml(text) {
    return str(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeImgSrc(val) {
    const s = str(val);
    if (!s) return '';
    if (s.startsWith('data:image/') || s.startsWith('https://') || s.startsWith('http://')) return s;
    return '';
  }

  function formatTeksMode(teks, mode) {
    const s = str(teks);
    const m = mode || modeHurufAktif || 'asli';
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

  function fmtTampil(teks, fallback) {
    const hasil = formatTeksMode(teks, modeHurufAktif);
    return hasil || (fallback !== undefined ? fallback : '-');
  }

  // Parsing tingkat kelas Romawi/Angka agar urutan selalu: VII A..Z -> VIII A..Z -> IX A..Z
  function parseKelasSortKey(kelasRaw) {
    const clean = str(kelasRaw).toUpperCase().replace(/^KELAS\s+/i, '').trim();
    if (!clean) return { tingkat: 999, rombel: 'ZZZ', raw: '' };

    const romanMap = {
      'I': 1, 'II': 2, 'III': 3, 'IV': 4, 'V': 5, 'VI': 6,
      'VII': 7, 'VIII': 8, 'IX': 9, 'X': 10, 'XI': 11, 'XII': 12
    };

    const mRom = clean.match(/^(XII|XI|X|IX|VIII|VII|VI|V|IV|III|II|I)[\s\-_.]*(.*)$/);
    if (mRom && romanMap[mRom[1]]) {
      return { tingkat: romanMap[mRom[1]], rombel: str(mRom[2]), raw: clean };
    }
    const mNum = clean.match(/^(\d+)[\s\-_.]*(.*)$/);
    if (mNum) {
      return { tingkat: parseInt(mNum[1], 10), rombel: str(mNum[2]), raw: clean };
    }
    return { tingkat: 500, rombel: clean, raw: clean };
  }

  function bandingKelas(a, b) {
    const ka = parseKelasSortKey(a);
    const kb = parseKelasSortKey(b);
    if (ka.tingkat !== kb.tingkat) return ka.tingkat - kb.tingkat;
    return ka.rombel.localeCompare(kb.rombel, 'id', { numeric: true, sensitivity: 'base' });
  }

  function urutkanSiswa(list) {
    return list.sort((a, b) => {
      const ck = bandingKelas(a.kelas, b.kelas);
      if (ck !== 0) return ck;
      return str(a.nama).localeCompare(str(b.nama), 'id', { sensitivity: 'base' });
    });
  }

  function getKelasBadgeClass(kelasRaw) {
    const t = parseKelasSortKey(kelasRaw).tingkat;
    if (t === 7) return 'sp-kelas-7';
    if (t === 8) return 'sp-kelas-8';
    if (t === 9) return 'sp-kelas-9';
    return 'sp-kelas-default';
  }

  function getStatusBadgeClass(statusRaw) {
    const low = str(statusRaw).toLowerCase();
    if (low.includes('pondok') || low.includes('santri')) return 'sp-status-pondok';
    if (low.includes('smp')) return 'sp-status-smp';
    if (low === 'aktif') return 'sp-status-aktif';
    if (low === 'lulus') return 'sp-status-lulus';
    return 'sp-status-lain';
  }

  function formatTanggalIndo(val, mode) {
    const s = str(val);
    if (!s) return '-';
    let hasil = s;
    const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) {
      const bln = NAMA_BULAN[parseInt(m[2], 10) - 1];
      if (bln) hasil = `${parseInt(m[3], 10)} ${bln} ${m[1]}`;
    }
    return formatTeksMode(hasil, mode || modeHurufAktif);
  }

  function parseTanggalKeISO(val) {
    const s = str(val);
    if (!s) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const mSlash = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (mSlash) {
      return `${mSlash[3]}-${mSlash[2].padStart(2, '0')}-${mSlash[1].padStart(2, '0')}`;
    }
    const parts = s.split(/\s+/);
    if (parts.length === 3) {
      const idxBln = NAMA_BULAN.findIndex(b => b.toLowerCase() === parts[1].toLowerCase());
      if (idxBln !== -1) {
        return `${parts[2]}-${String(idxBln + 1).padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
      }
    }
    return '';
  }

  function formatRupiah(v) {
    const s = str(v);
    if (!s) return '-';
    if (/[^\d.,]/.test(s)) return fmtTampil(s);
    const n = parseInt(s.replace(/[^\d]/g, ''), 10);
    if (isNaN(n)) return fmtTampil(s);
    const prefix = modeHurufAktif === 'upper' ? 'RP ' : 'Rp ';
    return prefix + n.toLocaleString('id-ID');
  }

  function normalisasiSiswa(docId, raw) {
    const d = Object.assign({}, raw || {});
    d._id = docId;
    d.id = docId;
    d.kelas = str(d.kelas || d.rombel);
    d.nis = str(d.nis || d.nipd);
    d.nisn = str(d.nisn);
    d.nik = str(d.nik);
    d.nama = str(d.nama);
    d.namaPanggilan = str(d.namaPanggilan);
    d.jk = str(d.jk).toUpperCase().startsWith('P') ? 'P' : (str(d.jk).toUpperCase().startsWith('L') ? 'L' : str(d.jk).toUpperCase());
    d.tempatLahir = str(d.tempatLahir || d.tempat);
    d.tanggalLahir = parseTanggalKeISO(d.tanggalLahir || d.tgl) || str(d.tanggalLahir || d.tgl);
    d.tempat = d.tempatLahir;
    d.tgl = d.tanggalLahir;
    d.agama = str(d.agama);
    d.kewarganegaraan = str(d.kewarganegaraan || 'WNI');
    d.status = str(d.status || 'SMP');
    d.ayahNama = str(d.ayahNama);
    d.ibuNama = str(d.ibuNama);
    d.waliNama = str(d.waliNama);
    d.ortu = str(d.ortu || d.ayahNama || d.ibuNama || d.waliNama);
    d.alamat = str(d.alamat);
    d.foto = safeImgSrc(d.foto);
    return d;
  }

  function kompresFoto3x4(file) {
    return new Promise((resolve, reject) => {
      const okType = file && file.type && file.type.startsWith('image/');
      const okExt = file && /\.(jpe?g|png|webp)$/i.test(file.name || '');
      if (!file || (!okType && !okExt)) return reject(new Error('Pilih file gambar JPG, PNG, atau WEBP.'));
      if (file.size > 5 * 1024 * 1024) return reject(new Error('Ukuran foto maksimal 5 MB.'));

      const reader = new FileReader();
      reader.onload = ev => {
        const img = new Image();
        img.onload = () => {
          const w = 300, h = 400;
          const targetRatio = w / h;
          const srcRatio = img.width / img.height;
          let sx = 0, sy = 0, sw = img.width, sh = img.height;

          if (srcRatio > targetRatio) {
            sw = img.height * targetRatio;
            sx = (img.width - sw) / 2;
          } else if (srcRatio < targetRatio) {
            sh = img.width / targetRatio;
            sy = (img.height - sh) * 0.15;
          }

          const cv = document.createElement('canvas');
          cv.width = w;
          cv.height = h;
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);

          let out = cv.toDataURL('image/jpeg', 0.78);
          if (out.length > 180000) out = cv.toDataURL('image/jpeg', 0.62);
          resolve(out);
        };
        img.onerror = () => reject(new Error('Gagal membaca file foto.'));
        img.src = ev.target.result;
      };
      reader.onerror = () => reject(new Error('Gagal memuat foto.'));
      reader.readAsDataURL(file);
    });
  }

  function showModal(id) {
    const el = document.getElementById(id);
    if (el && typeof bootstrap !== 'undefined') bootstrap.Modal.getOrCreateInstance(el).show();
  }

  function hideModal(id) {
    const el = document.getElementById(id);
    if (el && typeof bootstrap !== 'undefined') {
      const inst = bootstrap.Modal.getInstance(el);
      if (inst) inst.hide();
    }
  }

  // ==========================================================================
  // 2. INJEKSI STYLE, HALAMAN #page-siswa, DAN MODAL-MODAL PRO
  // ==========================================================================
  function injectStyles() {
    ['style-siswa-pro-v2', 'style-siswa-pro-v3', 'style-siswa-pro-v4'].forEach(id => {
      const oldSt = document.getElementById(id);
      if (oldSt) oldSt.remove();
    });
    if (document.getElementById('style-siswa-pro-v5')) return;

    const st = document.createElement('style');
    st.id = 'style-siswa-pro-v5';
    st.textContent = `
      .sp-hero {
        background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #0284c7 100%);
        color: #fff;
        border-radius: 16px;
        padding: 18px 22px;
        box-shadow: 0 10px 26px rgba(15, 23, 42, 0.14);
      }
      .sp-hero-icon {
        width: 48px; height: 48px; border-radius: 14px;
        background: rgba(255,255,255,0.16);
        display: flex; align-items: center; justify-content: center;
        font-size: 1.35rem; flex-shrink: 0;
      }
      .sp-card {
        background: #fff;
        border: 1px solid #e2e8f0;
        border-radius: 16px;
        box-shadow: 0 6px 20px rgba(15, 23, 42, 0.04);
      }
      .sp-table thead th {
        background: #f1f5f9;
        color: #1e293b;
        font-size: 0.74rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: .3px;
        white-space: nowrap;
        border-bottom: 2px solid #cbd5e1;
      }
      .sp-table tbody td {
        font-size: 0.84rem;
        vertical-align: middle;
        border-color: #edf2f7;
      }

      /* Badge Kelas: VII = Hijau, VIII = Kuning, IX = Magenta */
      .sp-badge-kelas {
        display: inline-block; padding: 3px 11px; border-radius: 999px;
        font-weight: 800; font-size: 0.76rem; white-space: nowrap;
      }
      .sp-kelas-7 { background: #dcfce7; color: #166534; border: 1.5px solid #22c55e; }
      .sp-kelas-8 { background: #fef9c3; color: #854d0e; border: 1.5px solid #eab308; }
      .sp-kelas-9 { background: #fae8ff; color: #a21caf; border: 1.5px solid #d946ef; }
      .sp-kelas-default { background: #eff6ff; color: #1d4ed8; border: 1.5px solid #93c5fd; }

      /* Badge Status: SMP = Biru, Pondok = Hijau */
      .sp-badge-status {
        display: inline-block; padding: 4px 11px; border-radius: 999px;
        font-weight: 700; font-size: 0.75rem; white-space: nowrap;
      }
      .sp-status-smp { background: #2563eb; color: #ffffff; }
      .sp-status-pondok { background: #16a34a; color: #ffffff; }
      .sp-status-aktif { background: #0d9488; color: #ffffff; }
      .sp-status-lulus { background: #4f46e5; color: #ffffff; }
      .sp-status-lain { background: #64748b; color: #ffffff; }

      .sp-badge-jk-l { background: #e0f2fe; color: #0369a1; font-weight: 700; padding: 2px 9px; border-radius: 999px; font-size: 0.75rem; }
      .sp-badge-jk-p { background: #fce7f3; color: #be185d; font-weight: 700; padding: 2px 9px; border-radius: 999px; font-size: 0.75rem; }

      /* Pagination */
      .sp-pagination .page-link {
        font-size: 0.78rem;
        font-weight: 600;
        color: #1e3a8a;
        border-color: #cbd5e1;
        padding: 4px 10px;
      }
      .sp-pagination .page-item.active .page-link {
        background-color: #1d4ed8;
        border-color: #1d4ed8;
        color: #fff;
      }

      /* Scrollable Modal Fix Permanen */
      #modalSiswaPro .modal-content {
        max-height: 92vh;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border-radius: 16px;
      }
      #modalSiswaPro .modal-body {
        flex: 1 1 auto;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch;
        max-height: calc(92vh - 185px);
        background: #f8fafc;
      }
      #modalSiswaPro .sp-tabs-bar {
        display: flex; flex-wrap: nowrap; overflow-x: auto; gap: 6px;
        padding: 10px 16px; background: #fff; border-bottom: 1px solid #e2e8f0;
        flex-shrink: 0;
      }
      #modalSiswaPro .sp-tabs-bar .nav-link {
        white-space: nowrap; font-size: 0.8rem; font-weight: 700;
        border-radius: 999px; padding: 6px 14px; color: #475569;
        border: 1px solid #e2e8f0; background: #f8fafc;
      }
      #modalSiswaPro .sp-tabs-bar .nav-link.active {
        background: #1d4ed8; color: #fff; border-color: #1d4ed8;
      }
      .sp-sec-box {
        background: #fff; border: 1px solid #e2e8f0; border-radius: 12px;
        padding: 14px 16px; margin-bottom: 12px;
      }
      .sp-sec-title {
        font-size: 0.78rem; font-weight: 800; color: #1d4ed8;
        text-transform: uppercase; letter-spacing: .4px;
        border-bottom: 1px dashed #cbd5e1; padding-bottom: 6px; margin-bottom: 12px;
      }
      .sp-foto-frame {
        width: 114px; height: 152px; aspect-ratio: 3 / 4;
        border: 2px dashed #94a3b8; border-radius: 10px;
        background: #f1f5f9; overflow: hidden;
        display: flex; align-items: center; justify-content: center;
        flex-direction: column; color: #64748b; font-size: 0.75rem;
      }
      .sp-foto-frame img { width: 100%; height: 100%; object-fit: cover; object-position: center top; display: block; }

      /* Desain Preview Buku Induk Elegan */
      .bi-sheet {
        background: #fff; border: 1px solid #cbd5e1; border-radius: 14px;
        padding: 22px 24px; color: #0f172a; box-shadow: 0 8px 24px rgba(15,23,42,.06);
      }
      .bi-header {
        display: flex; align-items: center; justify-content: space-between; gap: 16px;
        border-bottom: 3px double #1e3a8a; padding-bottom: 12px; margin-bottom: 14px;
      }
      .bi-photo-box {
        width: 88px; height: 118px; border: 2px solid #1e3a8a; border-radius: 6px;
        overflow: hidden; background: #f8fafc; flex-shrink: 0;
        display: flex; align-items: center; justify-content: center; color: #94a3b8; font-size: 0.72rem; text-align: center;
      }
      .bi-photo-box img { width: 100%; height: 100%; object-fit: cover; object-position: center top; }
      .bi-sec-head {
        background: linear-gradient(90deg, #1e3a8a, #2563eb);
        color: #fff; font-weight: 800; font-size: 0.76rem; letter-spacing: .5px;
        text-transform: uppercase; padding: 5px 11px; border-radius: 6px; margin: 12px 0 6px;
      }
      .bi-table { width: 100%; border-collapse: collapse; font-size: 0.82rem; }
      .bi-table td { padding: 4px 7px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
      .bi-table td.bi-no { width: 26px; color: #64748b; font-weight: 700; text-align: center; }
      .bi-table td.bi-lbl { width: 34%; color: #334155; font-weight: 600; }
      .bi-table td.bi-sep { width: 12px; text-align: center; color: #64748b; }
      .bi-table td.bi-val { color: #0f172a; font-weight: 600; }
      .bi-table-half td.bi-lbl { width: 41%; }
    `;
    document.head.appendChild(st);
  }

  function upgradePageSiswaUI() {
    const page = document.getElementById('page-siswa');
    if (!page || page.dataset.siswaProV5 === 'true') return;
    page.dataset.siswaProV5 = 'true';

    page.innerHTML = `
      <div class="sp-hero mb-3">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div class="d-flex align-items-center gap-3">
            <div class="sp-hero-icon"><i class="fas fa-user-graduate"></i></div>
            <div>
              <h4 class="fw-bold mb-1">Manajemen Data Siswa</h4>
              <div class="small" style="opacity:.88;">Basis data induk peserta didik terpadu Dapodik &amp; Lembar Buku Induk Siswa</div>
            </div>
          </div>
          <div id="aksi-admin-siswa" class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-light btn-sm rounded-pill px-3 fw-semibold text-primary shadow-sm" onclick="downloadTemplateSiswa()">
              <i class="fas fa-file-download me-1"></i> Template Excel
            </button>
            <button type="button" class="btn btn-success btn-sm rounded-pill px-3 fw-semibold shadow-sm" onclick="bukaModalImporSiswa()">
              <i class="fas fa-file-excel me-1"></i> Impor Excel
            </button>
            <button type="button" class="btn btn-warning btn-sm rounded-pill px-3 fw-bold text-dark shadow-sm" onclick="bukaModalSiswa()">
              <i class="fas fa-user-plus me-1"></i> Tambah Siswa
            </button>
          </div>
        </div>
      </div>

      <div id="banner-readonly-siswa" class="alert alert-info py-2 px-3 rounded-3 small mb-3" style="display:none;">
        <i class="fas fa-eye me-1"></i> <strong>Mode Lihat Saja:</strong> Anda dapat mencari, memfilter, melihat profil, dan mencetak Buku Induk Siswa.
      </div>

      <div class="sp-card p-3">
        <div class="row g-2 align-items-end mb-3">
          <div class="col-12 col-md-3">
            <label class="form-label small fw-bold text-muted mb-1">Cari Siswa</label>
            <div class="input-group input-group-sm">
              <span class="input-group-text bg-white"><i class="fas fa-search text-muted"></i></span>
              <input type="text" id="sp-search" class="form-control" placeholder="Nama, NIS, NISN, NIK, Ortu..." oninput="filterTabelSiswa(true)">
            </div>
          </div>
          <div class="col-6 col-md-2">
            <label class="form-label small fw-bold text-muted mb-1">Kelas</label>
            <select id="sp-filter-kelas" class="form-select form-select-sm" onchange="filterTabelSiswa(true)">
              <option value="">Semua Kelas</option>
            </select>
          </div>
          <div class="col-6 col-md-2">
            <label class="form-label small fw-bold text-muted mb-1">L / P</label>
            <select id="sp-filter-jk" class="form-select form-select-sm" onchange="filterTabelSiswa(true)">
              <option value="">Semua</option>
              <option value="L">Laki-laki (L)</option>
              <option value="P">Perempuan (P)</option>
            </select>
          </div>
          <div class="col-6 col-md-2">
            <label class="form-label small fw-bold text-muted mb-1">Status</label>
            <select id="sp-filter-status" class="form-select form-select-sm" onchange="filterTabelSiswa(true)">
              <option value="">Semua Status</option>
              <option value="SMP">SMP</option>
              <option value="Pondok">Pondok</option>
              <option value="Aktif">Aktif</option>
              <option value="Pindah">Pindah</option>
              <option value="Lulus">Lulus</option>
              <option value="Keluar">Keluar</option>
            </select>
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label small fw-bold text-muted mb-1">Format Huruf (Semua Tampilan)</label>
            <select id="sp-case-tabel" class="form-select form-select-sm" onchange="ubahFormatHurufGlobal(this.value)">
              <option value="asli">Asli (Sesuai Data)</option>
              <option value="upper">HURUF BESAR SEMUA</option>
              <option value="title">Besar Di Awal Kata</option>
            </select>
          </div>
        </div>

        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2 small text-muted">
          <div class="d-flex align-items-center gap-2">
            <label for="sp-limit-tabel" class="mb-0 fw-semibold">Tampilkan</label>
            <select id="sp-limit-tabel" class="form-select form-select-sm" style="width:auto; min-width:84px;" onchange="ubahLimitTabelSiswa(this.value)">
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="30">30</option>
              <option value="40">40</option>
              <option value="50">50</option>
              <option value="100">100</option>
              <option value="250">250</option>
              <option value="500">500</option>
              <option value="all">All (Semua)</option>
            </select>
            <span>data</span>
            <span class="ms-2 d-none d-sm-inline" id="sp-info-jumlah">Menampilkan 0 siswa</span>
          </div>
          <button type="button" class="btn btn-outline-secondary btn-sm py-0 px-2" onclick="resetFilterSiswa()">
            <i class="fas fa-undo me-1"></i> Reset Filter
          </button>
        </div>

        <div class="table-responsive">
          <table id="tabelSiswa" class="table table-hover align-middle sp-table mb-0">
            <thead>
              <tr>
                <th class="text-center" style="width:42px;">No</th>
                <th>Kelas</th>
                <th>NIS / NISN</th>
                <th>Nama Lengkap</th>
                <th class="text-center">L/P</th>
                <th>Tempat, Tanggal Lahir</th>
                <th>Orang Tua / Wali</th>
                <th class="text-center">Status</th>
                <th class="text-center" style="width:128px;">Aksi</th>
              </tr>
            </thead>
            <tbody id="body-tabel-siswa">
              <tr><td colspan="9" class="text-center py-4 text-muted">Klik menu Data Siswa untuk memuat data.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 pt-2 border-top">
          <div class="small text-muted" id="sp-info-halaman">Menampilkan 0 siswa</div>
          <nav aria-label="Navigasi halaman siswa">
            <ul class="pagination pagination-sm sp-pagination mb-0" id="sp-pagination-nav"></ul>
          </nav>
        </div>
      </div>
    `;

    const selCase = document.getElementById('sp-case-tabel');
    if (selCase) selCase.value = modeHurufAktif;
    const selLimit = document.getElementById('sp-limit-tabel');
    if (selLimit) selLimit.value = limitTampil;
  }

  function injectModals() {
    ['modalSiswaPro', 'modalProfilSiswaPro', 'modalImporSiswaPro'].forEach(id => {
      const old = document.getElementById(id);
      if (old) old.remove();
    });

    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <!-- ================= MODAL TAMBAH / EDIT SISWA (SCROLLABLE 7 TAB) ================= -->
      <div class="modal fade" id="modalSiswaPro" tabindex="-1" data-bs-backdrop="static">
        <div class="modal-dialog modal-xl modal-dialog-centered">
          <div class="modal-content border-0 shadow-lg">
            <div class="modal-header text-white py-3" style="background: linear-gradient(135deg, #1e3a8a, #0284c7);">
              <div>
                <h5 class="modal-title fw-bold mb-0" id="modalSiswaProTitle"><i class="fas fa-user-graduate me-2"></i>Tambah Data Siswa</h5>
                <div class="small" style="opacity:.88;">Gabungan Formulir Dapodik &amp; Lembar Buku Induk Siswa</div>
              </div>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>

            <!-- Bar Format Huruf Global + Tab Navigasi -->
            <div class="px-3 py-2 bg-light border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div class="small fw-semibold text-secondary">
                <i class="fas fa-font me-1 text-primary"></i> Format Huruf (Berlaku di Semua 7 Tab, Tabel, Lihat &amp; Cetak):
              </div>
              <div class="btn-group btn-group-sm" role="group" id="sp-form-case-group">
                <button type="button" class="btn btn-outline-primary" data-case="asli" onclick="ubahFormatHurufGlobal('asli')">Asli</button>
                <button type="button" class="btn btn-outline-primary" data-case="upper" onclick="ubahFormatHurufGlobal('upper')">BESAR SEMUA</button>
                <button type="button" class="btn btn-outline-primary" data-case="title" onclick="ubahFormatHurufGlobal('title')">Besar Awal Kata</button>
              </div>
            </div>

            <ul class="nav sp-tabs-bar" id="spTabsNav" role="tablist">
              <li class="nav-item"><button class="nav-link active" type="button" data-bs-toggle="tab" data-bs-target="#sptab-identitas">1. Identitas &amp; Foto</button></li>
              <li class="nav-item"><button class="nav-link" type="button" data-bs-toggle="tab" data-bs-target="#sptab-alamat">2. Tempat Tinggal</button></li>
              <li class="nav-item"><button class="nav-link" type="button" data-bs-toggle="tab" data-bs-target="#sptab-kesehatan">3. Kesehatan &amp; Fisik</button></li>
              <li class="nav-item"><button class="nav-link" type="button" data-bs-toggle="tab" data-bs-target="#sptab-pendidikan">4. Pendidikan &amp; Asal</button></li>
              <li class="nav-item"><button class="nav-link" type="button" data-bs-toggle="tab" data-bs-target="#sptab-ortu">5. Ayah, Ibu &amp; Wali</button></li>
              <li class="nav-item"><button class="nav-link" type="button" data-bs-toggle="tab" data-bs-target="#sptab-bantuan">6. Dapodik, KIP &amp; Bank</button></li>
              <li class="nav-item"><button class="nav-link" type="button" data-bs-toggle="tab" data-bs-target="#sptab-minat">7. Minat &amp; Lampiran</button></li>
            </ul>

            <div class="modal-body p-3">
              <form id="formSiswaPro" onsubmit="simpanSiswaPro(event)">
                <input type="hidden" id="sp-isEdit" value="false">
                <input type="hidden" id="sp-docId" value="">
                <input type="hidden" id="sp-foto-data" value="">

                <div class="tab-content">
                  <!-- TAB 1: IDENTITAS & FOTO -->
                  <div class="tab-pane fade show active" id="sptab-identitas">
                    <div class="sp-sec-box">
                      <div class="sp-sec-title"><i class="fas fa-id-card me-1"></i> Pas Foto &amp; Data Pokok Siswa</div>
                      <div class="row g-3">
                        <div class="col-12 col-md-3 d-flex flex-column align-items-center">
                          <div class="sp-foto-frame mb-2" id="sp-foto-preview">
                            <i class="fas fa-user fa-2x mb-1 opacity-50"></i>
                            <span>Pas Foto 3x4</span>
                          </div>
                          <input type="file" id="sp-foto-input" accept="image/jpeg,image/png,image/webp" class="d-none">
                          <div class="d-flex gap-1">
                            <button type="button" class="btn btn-outline-primary btn-sm" onclick="document.getElementById('sp-foto-input').click()">
                              <i class="fas fa-camera me-1"></i> Unggah
                            </button>
                            <button type="button" class="btn btn-outline-danger btn-sm" id="sp-btn-hapus-foto" style="display:none;" onclick="hapusFotoFormSiswa()">
                              <i class="fas fa-trash"></i>
                            </button>
                          </div>
                          <small class="text-muted text-center mt-1" style="font-size:0.7rem;">Otomatis crop 3x4 (JPG/PNG)</small>
                        </div>

                        <div class="col-12 col-md-9">
                          <div class="row g-2">
                            <div class="col-md-6">
                              <label class="form-label small fw-bold">Nama Lengkap Siswa <span class="text-danger">*</span></label>
                              <input type="text" id="sp-nama" class="form-control form-control-sm sp-fmt" required>
                            </div>
                            <div class="col-md-3">
                              <label class="form-label small fw-bold">Nama Panggilan</label>
                              <input type="text" id="sp-namaPanggilan" class="form-control form-control-sm sp-fmt">
                            </div>
                            <div class="col-md-3">
                              <label class="form-label small fw-bold">Kelas / Rombel <span class="text-danger">*</span></label>
                              <input type="text" id="sp-kelas" class="form-control form-control-sm sp-fmt" placeholder="Contoh: VII A" required>
                            </div>
                            <div class="col-md-3">
                              <label class="form-label small fw-bold">NIS / NIPD</label>
                              <input type="text" id="sp-nis" class="form-control form-control-sm">
                            </div>
                            <div class="col-md-3">
                              <label class="form-label small fw-bold">NISN</label>
                              <input type="text" id="sp-nisn" class="form-control form-control-sm">
                            </div>
                            <div class="col-md-3">
                              <label class="form-label small fw-bold">NIK Siswa</label>
                              <input type="text" id="sp-nik" class="form-control form-control-sm">
                            </div>
                            <div class="col-md-3">
                              <label class="form-label small fw-bold">No. KK</label>
                              <input type="text" id="sp-noKK" class="form-control form-control-sm">
                            </div>
                            <div class="col-md-3">
                              <label class="form-label small fw-bold">Jenis Kelamin <span class="text-danger">*</span></label>
                              <select id="sp-jk" class="form-select form-select-sm" required>
                                <option value="L">Laki-laki (L)</option>
                                <option value="P">Perempuan (P)</option>
                              </select>
                            </div>
                            <div class="col-md-3">
                              <label class="form-label small fw-bold">Tempat Lahir</label>
                              <input type="text" id="sp-tempatLahir" class="form-control form-control-sm sp-fmt">
                            </div>
                            <div class="col-md-3">
                              <label class="form-label small fw-bold">Tanggal Lahir</label>
                              <input type="date" id="sp-tanggalLahir" class="form-control form-control-sm">
                            </div>
                            <div class="col-md-3">
                              <label class="form-label small fw-bold">Agama</label>
                              <select id="sp-agama" class="form-select form-select-sm">
                                <option value="Islam">Islam</option>
                                <option value="Kristen">Kristen</option>
                                <option value="Katolik">Katolik</option>
                                <option value="Hindu">Hindu</option>
                                <option value="Buddha">Buddha</option>
                                <option value="Khonghucu">Khonghucu</option>
                              </select>
                            </div>
                            <div class="col-md-3">
                              <label class="form-label small fw-bold">Status Siswa</label>
                              <select id="sp-status" class="form-select form-select-sm">
                                <option value="SMP">SMP</option>
                                <option value="Pondok">Pondok</option>
                                <option value="Aktif">Aktif</option>
                                <option value="Pindah">Pindah</option>
                                <option value="Lulus">Lulus</option>
                                <option value="Keluar">Keluar</option>
                              </select>
                            </div>
                            <div class="col-md-3">
                              <label class="form-label small fw-bold">Kewarganegaraan</label>
                              <input type="text" id="sp-kewarganegaraan" class="form-control form-control-sm sp-fmt" value="WNI">
                            </div>
                            <div class="col-md-3">
                              <label class="form-label small fw-bold">Bahasa Sehari-hari</label>
                              <input type="text" id="sp-bahasa" class="form-control form-control-sm sp-fmt">
                            </div>
                            <div class="col-md-3">
                              <label class="form-label small fw-bold">No. Reg. Akta Lahir</label>
                              <input type="text" id="sp-noAktaLahir" class="form-control form-control-sm">
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div class="sp-sec-box">
                      <div class="sp-sec-title"><i class="fas fa-users me-1"></i> Status Anak dalam Keluarga (Buku Induk)</div>
                      <div class="row g-2">
                        <div class="col-6 col-md-2">
                          <label class="form-label small fw-bold">Anak Ke-</label>
                          <input type="number" id="sp-anakKe" class="form-control form-control-sm" min="1">
                        </div>
                        <div class="col-6 col-md-2">
                          <label class="form-label small fw-bold">Sdr. Kandung</label>
                          <input type="number" id="sp-jmlSdrKandung" class="form-control form-control-sm" min="0">
                        </div>
                        <div class="col-6 col-md-2">
                          <label class="form-label small fw-bold">Sdr. Tiri</label>
                          <input type="number" id="sp-jmlSdrTiri" class="form-control form-control-sm" min="0">
                        </div>
                        <div class="col-6 col-md-2">
                          <label class="form-label small fw-bold">Sdr. Angkat</label>
                          <input type="number" id="sp-jmlSdrAngkat" class="form-control form-control-sm" min="0">
                        </div>
                        <div class="col-12 col-md-4">
                          <label class="form-label small fw-bold">Status Yatim / Piatu</label>
                          <select id="sp-statusYatim" class="form-select form-select-sm">
                            <option value="Orang Tua Lengkap">Orang Tua Lengkap</option>
                            <option value="Yatim">Yatim</option>
                            <option value="Piatu">Piatu</option>
                            <option value="Yatim Piatu">Yatim Piatu</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 2: TEMPAT TINGGAL -->
                  <div class="tab-pane fade" id="sptab-alamat">
                    <div class="sp-sec-box">
                      <div class="sp-sec-title"><i class="fas fa-map-marker-alt me-1"></i> Alamat Lengkap &amp; Kontak</div>
                      <div class="row g-2">
                        <div class="col-md-6">
                          <label class="form-label small fw-bold">Alamat Jalan / Gang</label>
                          <input type="text" id="sp-alamat" class="form-control form-control-sm sp-fmt">
                        </div>
                        <div class="col-md-3">
                          <label class="form-label small fw-bold">Dusun / Lingkungan</label>
                          <input type="text" id="sp-dusun" class="form-control form-control-sm sp-fmt">
                        </div>
                        <div class="col-6 col-md-1">
                          <label class="form-label small fw-bold">RT</label>
                          <input type="text" id="sp-rt" class="form-control form-control-sm">
                        </div>
                        <div class="col-6 col-md-1">
                          <label class="form-label small fw-bold">RW</label>
                          <input type="text" id="sp-rw" class="form-control form-control-sm">
                        </div>
                        <div class="col-md-1">
                          <label class="form-label small fw-bold">Kd Pos</label>
                          <input type="text" id="sp-kodePos" class="form-control form-control-sm">
                        </div>
                        <div class="col-md-4">
                          <label class="form-label small fw-bold">Desa / Kelurahan</label>
                          <input type="text" id="sp-kelurahan" class="form-control form-control-sm sp-fmt">
                        </div>
                        <div class="col-md-4">
                          <label class="form-label small fw-bold">Kecamatan</label>
                          <input type="text" id="sp-kecamatan" class="form-control form-control-sm sp-fmt">
                        </div>
                        <div class="col-md-4">
                          <label class="form-label small fw-bold">Kabupaten / Kota</label>
                          <input type="text" id="sp-kabupaten" class="form-control form-control-sm sp-fmt">
                        </div>
                        <div class="col-md-3">
                          <label class="form-label small fw-bold">Jenis Tinggal</label>
                          <select id="sp-jenisTinggal" class="form-select form-select-sm">
                            <option value="Bersama orang tua">Bersama orang tua</option>
                            <option value="Wali">Wali</option>
                            <option value="Kost">Kost</option>
                            <option value="Asrama">Asrama</option>
                            <option value="Pesantren">Pesantren</option>
                            <option value="Panti asuhan">Panti asuhan</option>
                            <option value="Lainnya">Lainnya</option>
                          </select>
                        </div>
                        <div class="col-md-3">
                          <label class="form-label small fw-bold">Alat Transportasi</label>
                          <input type="text" id="sp-transportasi" class="form-control form-control-sm sp-fmt">
                        </div>
                        <div class="col-md-3">
                          <label class="form-label small fw-bold">Jarak ke Sekolah (km)</label>
                          <input type="text" id="sp-jarakSekolah" class="form-control form-control-sm">
                        </div>
                        <div class="col-md-3">
                          <label class="form-label small fw-bold">No. HP / Telepon</label>
                          <input type="text" id="sp-hp" class="form-control form-control-sm">
                        </div>
                        <div class="col-md-4">
                          <label class="form-label small fw-bold">Email Siswa</label>
                          <input type="email" id="sp-email" class="form-control form-control-sm">
                        </div>
                        <div class="col-md-4">
                          <label class="form-label small fw-bold">Lintang (Latitude)</label>
                          <input type="text" id="sp-lintang" class="form-control form-control-sm">
                        </div>
                        <div class="col-md-4">
                          <label class="form-label small fw-bold">Bujur (Longitude)</label>
                          <input type="text" id="sp-bujur" class="form-control form-control-sm">
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 3: KESEHATAN & FISIK -->
                  <div class="tab-pane fade" id="sptab-kesehatan">
                    <div class="sp-sec-box">
                      <div class="sp-sec-title"><i class="fas fa-heartbeat me-1"></i> Data Kesehatan &amp; Periodik Fisik</div>
                      <div class="row g-2">
                        <div class="col-6 col-md-3">
                          <label class="form-label small fw-bold">Golongan Darah</label>
                          <select id="sp-golDarah" class="form-select form-select-sm">
                            <option value="">-</option>
                            <option value="A">A</option>
                            <option value="B">B</option>
                            <option value="AB">AB</option>
                            <option value="O">O</option>
                          </select>
                        </div>
                        <div class="col-6 col-md-3">
                          <label class="form-label small fw-bold">Tinggi Badan (cm)</label>
                          <input type="number" id="sp-tinggiBadan" class="form-control form-control-sm">
                        </div>
                        <div class="col-6 col-md-3">
                          <label class="form-label small fw-bold">Berat Badan (kg)</label>
                          <input type="number" id="sp-beratBadan" class="form-control form-control-sm">
                        </div>
                        <div class="col-6 col-md-3">
                          <label class="form-label small fw-bold">Lingkar Kepala (cm)</label>
                          <input type="number" id="sp-lingkarKepala" class="form-control form-control-sm">
                        </div>
                        <div class="col-md-4">
                          <label class="form-label small fw-bold">Penyakit yang Pernah Diderita</label>
                          <input type="text" id="sp-riwayatPenyakit" class="form-control form-control-sm sp-fmt">
                        </div>
                        <div class="col-md-4">
                          <label class="form-label small fw-bold">Kelainan Jasmani</label>
                          <input type="text" id="sp-kelainanJasmani" class="form-control form-control-sm sp-fmt">
                        </div>
                        <div class="col-md-4">
                          <label class="form-label small fw-bold">Kebutuhan Khusus (Dapodik)</label>
                          <input type="text" id="sp-kebutuhanKhusus" class="form-control form-control-sm sp-fmt">
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 4: PENDIDIKAN & ASAL SEKOLAH -->
                  <div class="tab-pane fade" id="sptab-pendidikan">
                    <div class="sp-sec-box">
                      <div class="sp-sec-title"><i class="fas fa-school me-1"></i> Pendidikan Sebelumnya &amp; Penerimaan Siswa</div>
                      <div class="row g-2">
                        <div class="col-md-4">
                          <label class="form-label small fw-bold">Sekolah Asal (SD / MI / Pindahan)</label>
                          <input type="text" id="sp-sekolahAsal" class="form-control form-control-sm sp-fmt">
                        </div>
                        <div class="col-md-4">
                          <label class="form-label small fw-bold">Tanggal &amp; Nomor Ijazah/STTB</label>
                          <input type="text" id="sp-noIjazahAsal" class="form-control form-control-sm sp-fmt">
                        </div>
                        <div class="col-md-2">
                          <label class="form-label small fw-bold">Lama Belajar (Thn)</label>
                          <input type="text" id="sp-lamaBelajarAsal" class="form-control form-control-sm">
                        </div>
                        <div class="col-md-2">
                          <label class="form-label small fw-bold">Diterima di Kelas</label>
                          <input type="text" id="sp-diterimaDiKelas" class="form-control form-control-sm sp-fmt">
                        </div>
                        <div class="col-md-3">
                          <label class="form-label small fw-bold">Tanggal Diterima</label>
                          <input type="date" id="sp-tanggalDiterima" class="form-control form-control-sm">
                        </div>
                        <div class="col-md-3">
                          <label class="form-label small fw-bold">Pindahan Dari Sekolah</label>
                          <input type="text" id="sp-pindahanDari" class="form-control form-control-sm sp-fmt">
                        </div>
                        <div class="col-md-6">
                          <label class="form-label small fw-bold">Alasan Pindah</label>
                          <input type="text" id="sp-alasanPindah" class="form-control form-control-sm sp-fmt">
                        </div>
                        <div class="col-md-6">
                          <label class="form-label small fw-bold">No. SKHUN (Dapodik)</label>
                          <input type="text" id="sp-skhun" class="form-control form-control-sm">
                        </div>
                        <div class="col-md-6">
                          <label class="form-label small fw-bold">No. Peserta Ujian Nasional</label>
                          <input type="text" id="sp-noPesertaUN" class="form-control form-control-sm">
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 5: AYAH, IBU & WALI -->
                  <div class="tab-pane fade" id="sptab-ortu">
                    <div class="sp-sec-box">
                      <div class="sp-sec-title"><i class="fas fa-male me-1"></i> Data Ayah Kandung</div>
                      <div class="row g-2">
                        <div class="col-md-4"><label class="form-label small fw-bold">Nama Ayah</label><input type="text" id="sp-ayahNama" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">NIK Ayah</label><input type="text" id="sp-ayahNik" class="form-control form-control-sm"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Tempat Lahir</label><input type="text" id="sp-ayahTempatLahir" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-2"><label class="form-label small fw-bold">Tahun/Tgl Lahir</label><input type="text" id="sp-ayahTahunLahir" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Pendidikan</label><input type="text" id="sp-ayahPendidikan" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Pekerjaan</label><input type="text" id="sp-ayahPekerjaan" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Penghasilan</label><input type="text" id="sp-ayahPenghasilan" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Status Hidup</label>
                          <select id="sp-ayahStatusHidup" class="form-select form-select-sm">
                            <option value="Masih Hidup">Masih Hidup</option>
                            <option value="Sudah Meninggal">Sudah Meninggal</option>
                          </select>
                        </div>
                        <div class="col-md-4"><label class="form-label small fw-bold">Agama &amp; Kewarganegaraan</label><input type="text" id="sp-ayahAgamaWn" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-5"><label class="form-label small fw-bold">Alamat Rumah</label><input type="text" id="sp-ayahAlamat" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">No. HP Ayah</label><input type="text" id="sp-ayahHp" class="form-control form-control-sm"></div>
                      </div>
                    </div>

                    <div class="sp-sec-box">
                      <div class="sp-sec-title"><i class="fas fa-female me-1"></i> Data Ibu Kandung</div>
                      <div class="row g-2">
                        <div class="col-md-4"><label class="form-label small fw-bold">Nama Ibu</label><input type="text" id="sp-ibuNama" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">NIK Ibu</label><input type="text" id="sp-ibuNik" class="form-control form-control-sm"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Tempat Lahir</label><input type="text" id="sp-ibuTempatLahir" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-2"><label class="form-label small fw-bold">Tahun/Tgl Lahir</label><input type="text" id="sp-ibuTahunLahir" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Pendidikan</label><input type="text" id="sp-ibuPendidikan" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Pekerjaan</label><input type="text" id="sp-ibuPekerjaan" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Penghasilan</label><input type="text" id="sp-ibuPenghasilan" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Status Hidup</label>
                          <select id="sp-ibuStatusHidup" class="form-select form-select-sm">
                            <option value="Masih Hidup">Masih Hidup</option>
                            <option value="Sudah Meninggal">Sudah Meninggal</option>
                          </select>
                        </div>
                        <div class="col-md-4"><label class="form-label small fw-bold">Agama &amp; Kewarganegaraan</label><input type="text" id="sp-ibuAgamaWn" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-5"><label class="form-label small fw-bold">Alamat Rumah</label><input type="text" id="sp-ibuAlamat" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">No. HP Ibu</label><input type="text" id="sp-ibuHp" class="form-control form-control-sm"></div>
                      </div>
                    </div>

                    <div class="sp-sec-box">
                      <div class="sp-sec-title"><i class="fas fa-user-shield me-1"></i> Data Wali (Jika Ada)</div>
                      <div class="row g-2">
                        <div class="col-md-4"><label class="form-label small fw-bold">Nama Wali</label><input type="text" id="sp-waliNama" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">NIK Wali</label><input type="text" id="sp-waliNik" class="form-control form-control-sm"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Hubungan Keluarga</label><input type="text" id="sp-waliHubungan" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-2"><label class="form-label small fw-bold">Tahun Lahir</label><input type="text" id="sp-waliTahunLahir" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Pendidikan</label><input type="text" id="sp-waliPendidikan" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Pekerjaan</label><input type="text" id="sp-waliPekerjaan" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Penghasilan</label><input type="text" id="sp-waliPenghasilan" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">No. HP Wali</label><input type="text" id="sp-waliHp" class="form-control form-control-sm"></div>
                        <div class="col-md-12"><label class="form-label small fw-bold">Alamat Wali</label><input type="text" id="sp-waliAlamat" class="form-control form-control-sm sp-fmt"></div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 6: DAPODIK, KIP, PIP & BANK -->
                  <div class="tab-pane fade" id="sptab-bantuan">
                    <div class="sp-sec-box">
                      <div class="sp-sec-title"><i class="fas fa-hand-holding-heart me-1"></i> Bantuan Sosial, PIP / KIP &amp; Rekening Bank (Dapodik)</div>
                      <div class="row g-2">
                        <div class="col-md-3"><label class="form-label small fw-bold">Penerima KPS</label>
                          <select id="sp-penerimaKPS" class="form-select form-select-sm"><option value="Tidak">Tidak</option><option value="Ya">Ya</option></select>
                        </div>
                        <div class="col-md-3"><label class="form-label small fw-bold">No. KPS</label><input type="text" id="sp-noKPS" class="form-control form-control-sm"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Penerima KIP</label>
                          <select id="sp-penerimaKIP" class="form-select form-select-sm"><option value="Tidak">Tidak</option><option value="Ya">Ya</option></select>
                        </div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Nomor KIP</label><input type="text" id="sp-noKIP" class="form-control form-control-sm"></div>
                        <div class="col-md-4"><label class="form-label small fw-bold">Nama di KIP</label><input type="text" id="sp-namaKIP" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-4"><label class="form-label small fw-bold">Nomor KKS</label><input type="text" id="sp-noKKS" class="form-control form-control-sm"></div>
                        <div class="col-md-4"><label class="form-label small fw-bold">Layak PIP (Usulan Sekolah)</label>
                          <select id="sp-layakPIP" class="form-select form-select-sm"><option value="Tidak">Tidak</option><option value="Ya">Ya</option></select>
                        </div>
                        <div class="col-md-12"><label class="form-label small fw-bold">Alasan Layak PIP</label><input type="text" id="sp-alasanPIP" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-4"><label class="form-label small fw-bold">Nama Bank</label><input type="text" id="sp-bank" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-4"><label class="form-label small fw-bold">No. Rekening Bank</label><input type="text" id="sp-noRekening" class="form-control form-control-sm"></div>
                        <div class="col-md-4"><label class="form-label small fw-bold">Rekening Atas Nama</label><input type="text" id="sp-atasNamaRekening" class="form-control form-control-sm sp-fmt"></div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 7: MINAT, HOBI, CITA-CITA & LAMPIRAN -->
                  <div class="tab-pane fade" id="sptab-minat">
                    <div class="sp-sec-box">
                      <div class="sp-sec-title"><i class="fas fa-star me-1"></i> Kegemaran, Hobi, Cita-Cita &amp; Lampiran Berkas</div>
                      <div class="row g-2">
                        <div class="col-md-6"><label class="form-label small fw-bold">Hobi / Kegemaran</label><input type="text" id="sp-hobi" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-6"><label class="form-label small fw-bold">Cita-Cita</label><input type="text" id="sp-citaCita" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Bidang Kesenian</label><input type="text" id="sp-gemarKesenian" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Bidang Olahraga</label><input type="text" id="sp-gemarOlahraga" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Kemasyarakatan / Organisasi</label><input type="text" id="sp-gemarOrganisasi" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-md-3"><label class="form-label small fw-bold">Kegemaran Lain-lain</label><input type="text" id="sp-gemarLain" class="form-control form-control-sm sp-fmt"></div>
                        <div class="col-12 mt-2">
                          <label class="form-label small fw-bold d-block">Checklist Lampiran Buku Induk:</label>
                          <div class="d-flex flex-wrap gap-3">
                            <div class="form-check"><input class="form-check-input" type="checkbox" id="sp-lamp-akta"><label class="form-check-label small" for="sp-lamp-akta">FC Akta Kelahiran</label></div>
                            <div class="form-check"><input class="form-check-input" type="checkbox" id="sp-lamp-kk"><label class="form-check-label small" for="sp-lamp-kk">FC Kartu Keluarga</label></div>
                            <div class="form-check"><input class="form-check-input" type="checkbox" id="sp-lamp-ijazah"><label class="form-check-label small" for="sp-lamp-ijazah">FC Ijazah / SKL SD/MI</label></div>
                            <div class="form-check"><input class="form-check-input" type="checkbox" id="sp-lamp-kip"><label class="form-check-label small" for="sp-lamp-kip">FC KIP / KKS / PKH</label></div>
                            <div class="form-check"><input class="form-check-input" type="checkbox" id="sp-lamp-foto"><label class="form-check-label small" for="sp-lamp-foto">Pas Foto 3x4</label></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>

            <div class="modal-footer bg-white py-2">
              <button type="button" class="btn btn-light border btn-sm px-3" data-bs-dismiss="modal">Batal</button>
              <button type="submit" form="formSiswaPro" id="btn-simpan-siswa-pro" class="btn btn-primary btn-sm px-4 fw-bold">
                <i class="fas fa-save me-1"></i> Simpan Data Siswa
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ================= MODAL LIHAT PROFIL & CETAK BUKU INDUK ================= -->
      <div class="modal fade" id="modalProfilSiswaPro" tabindex="-1">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
          <div class="modal-content border-0 shadow-lg rounded-4">
            <div class="modal-header text-white py-3" style="background: linear-gradient(135deg, #0f172a, #1d4ed8);">
              <h5 class="modal-title fw-bold mb-0"><i class="fas fa-book-open me-2"></i>Lembar Buku Induk &amp; Profil Dapodik Siswa</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="px-3 py-2 bg-white border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div class="small fw-semibold text-secondary"><i class="fas fa-font me-1 text-primary"></i> Format Huruf Lihat &amp; Cetak:</div>
              <div class="btn-group btn-group-sm" role="group" id="sp-profil-case-group">
                <button type="button" class="btn btn-outline-primary" data-case="asli" onclick="ubahFormatHurufGlobal('asli')">Asli</button>
                <button type="button" class="btn btn-outline-primary" data-case="upper" onclick="ubahFormatHurufGlobal('upper')">BESAR SEMUA</button>
                <button type="button" class="btn btn-outline-primary" data-case="title" onclick="ubahFormatHurufGlobal('title')">Besar Awal Kata</button>
              </div>
            </div>
            <div class="modal-body bg-light p-3" id="body-profil-siswa-pro"></div>
            <div class="modal-footer bg-white py-2 d-flex flex-wrap justify-content-between gap-2">
              <div class="small text-muted"><i class="fas fa-print me-1"></i> Format cetak 1 halaman penuh F4 (215 &times; 330 mm) tanpa bagian KIP/PIP/Bank</div>
              <div class="d-flex gap-2">
                <button type="button" class="btn btn-warning btn-sm fw-bold text-dark px-3 only-admin-ctrl" id="btn-edit-dari-profil-siswa">
                  <i class="fas fa-edit me-1"></i> Edit Data
                </button>
                <button type="button" class="btn btn-primary btn-sm fw-bold px-3" id="btn-cetak-profil-siswa">
                  <i class="fas fa-print me-1"></i> Cetak Buku Induk (1 Hal F4)
                </button>
                <button type="button" class="btn btn-secondary btn-sm px-3" data-bs-dismiss="modal">Tutup</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ================= MODAL IMPOR EXCEL SISWA ================= -->
      <div class="modal fade" id="modalImporSiswaPro" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow-lg rounded-4">
            <div class="modal-header bg-success text-white py-3">
              <h5 class="modal-title fw-bold mb-0"><i class="fas fa-file-excel me-2"></i>Impor Data Siswa Excel</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <form id="formImporSiswaPro" onsubmit="prosesImporExcelSiswa(event)">
              <div class="modal-body">
                <div class="alert alert-info small py-2 mb-3">
                  <strong>Aturan Sinkronisasi Cerdas:</strong>
                  <ul class="mb-0 ps-3 mt-1">
                    <li>Jika <strong>NISN dan NIK sama</strong> dengan data di Firestore &rarr; <strong>Diperbarui (Update)</strong>.</li>
                    <li>Jika <strong>NISN atau NIK berbeda</strong> &rarr; <strong>Ditambahkan sebagai siswa baru</strong>.</li>
                    <li>Mendukung file ekspor langsung dari <strong>Dapodik</strong> maupun <strong>Template Excel SI IPIN</strong> (2 sheet).</li>
                  </ul>
                </div>
                <label class="form-label small fw-bold">Pilih File Excel (.xlsx / .xls)</label>
                <input type="file" id="sp-file-excel" class="form-control" accept=".xlsx,.xls" required>
              </div>
              <div class="modal-footer bg-light py-2">
                <button type="button" class="btn btn-light border btn-sm" data-bs-dismiss="modal">Batal</button>
                <button type="submit" id="btn-proses-impor-siswa" class="btn btn-success btn-sm fw-bold px-4">
                  <i class="fas fa-upload me-1"></i> Mulai Impor
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper);

    // Event listener unggah foto 3x4
    const inputFoto = document.getElementById('sp-foto-input');
    if (inputFoto) {
      inputFoto.addEventListener('change', async function () {
        const f = this.files && this.files[0];
        if (!f) return;
        try {
          const dataUrl = await kompresFoto3x4(f);
          setFotoFormSiswa(dataUrl);
        } catch (err) {
          if (typeof Swal !== 'undefined') Swal.fire('Foto Tidak Valid', err.message, 'warning');
        } finally {
          this.value = '';
        }
      });
    }

    // Auto-format seluruh input .sp-fmt di semua 7 tab saat keluar dari kolom (blur)
    document.querySelectorAll('#formSiswaPro .sp-fmt').forEach(inp => {
      inp.addEventListener('blur', function () {
        if (modeHurufAktif !== 'asli' && this.value) {
          this.value = formatTeksMode(this.value, modeHurufAktif);
        }
      });
    });

    sinkronSemuaKontrolHuruf();
  }

  function initSiswaProUI() {
    if (uiSudahInit) return;
    injectStyles();
    upgradePageSiswaUI();
    injectModals();
    uiSudahInit = true;
  }

  function setFotoFormSiswa(fotoUrl) {
    const clean = safeImgSrc(fotoUrl);
    const hidden = document.getElementById('sp-foto-data');
    const box = document.getElementById('sp-foto-preview');
    const btnDel = document.getElementById('sp-btn-hapus-foto');
    if (hidden) hidden.value = clean;
    if (box) {
      box.innerHTML = clean
        ? `<img src="${clean}" alt="Foto Siswa">`
        : `<i class="fas fa-user fa-2x mb-1 opacity-50"></i><span>Pas Foto 3x4</span>`;
    }
    if (btnDel) btnDel.style.display = clean ? 'inline-block' : 'none';
  }

  function hapusFotoFormSiswa() {
    setFotoFormSiswa('');
  }

  // ==========================================================================
  // 3. PENGATURAN FORMAT HURUF GLOBAL (TABEL + SEMUA 7 TAB + LIHAT + CETAK)
  // ==========================================================================
  function sinkronSemuaKontrolHuruf() {
    const selTabel = document.getElementById('sp-case-tabel');
    if (selTabel) selTabel.value = modeHurufAktif;

    ['#sp-form-case-group', '#sp-profil-case-group'].forEach(selector => {
      document.querySelectorAll(`${selector} button`).forEach(btn => {
        const aktif = btn.getAttribute('data-case') === modeHurufAktif;
        btn.classList.toggle('btn-primary', aktif);
        btn.classList.toggle('btn-outline-primary', !aktif);
      });
    });
  }

  function terapkanHurufKeSemuaTabForm(mode) {
    const m = mode || modeHurufAktif;
    if (m === 'asli') return;
    document.querySelectorAll('#formSiswaPro .sp-fmt').forEach(inp => {
      if (inp.value) inp.value = formatTeksMode(inp.value, m);
    });
  }

  function ubahFormatHurufGlobal(mode) {
    modeHurufAktif = ['asli', 'upper', 'title'].includes(mode) ? mode : 'asli';
    try { localStorage.setItem(STORAGE_CASE_KEY, modeHurufAktif); } catch (_) {}

    sinkronSemuaKontrolHuruf();
    terapkanHurufKeSemuaTabForm(modeHurufAktif);

    if (cacheSiswa.length) filterTabelSiswa(false);

    const modalProfilEl = document.getElementById('modalProfilSiswaPro');
    if (modalProfilEl && modalProfilEl.classList.contains('show') && profilAktifId && siswaById[profilAktifId]) {
      document.getElementById('body-profil-siswa-pro').innerHTML = bangunHtmlBukuInduk(siswaById[profilAktifId], false);
    }
  }

  // ==========================================================================
  // 4. LOAD DATA, FILTER, PAGINATION & RENDER TABEL
  // ==========================================================================
  async function loadDataSiswa() {
    initSiswaProUI();

    if (typeof global.sembunyikanSemuaHalaman === 'function') {
      global.sembunyikanSemuaHalaman();
    }
    const pageEl = document.getElementById('page-siswa');
    if (pageEl) pageEl.style.display = 'block';
    const titleEl = document.getElementById('page-title');
    if (titleEl) titleEl.innerText = 'Data Siswa';

    const admin = isAdmin();
    const aksiAdmin = document.getElementById('aksi-admin-siswa');
    const bannerRo = document.getElementById('banner-readonly-siswa');
    if (aksiAdmin) aksiAdmin.style.display = admin ? 'flex' : 'none';
    if (bannerRo) bannerRo.style.display = admin ? 'none' : 'block';

    const tbody = document.getElementById('body-tabel-siswa');
    const db = getDB();
    if (!db) {
      if (tbody) tbody.innerHTML = '<tr><td colspan="9" class="text-center text-danger py-4">Koneksi Cloud Firestore belum siap.</td></tr>';
      return;
    }

    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="9" class="text-center py-4"><div class="spinner-border spinner-border-sm text-primary me-2"></div>Memuat data siswa...</td></tr>';
    }

    try {
      const snap = await db.collection(getColSiswa()).get();
      const list = snap.docs.map(doc => normalisasiSiswa(doc.id, doc.data()));
      urutkanSiswa(list);

      cacheSiswa = list;
      siswaById = {};
      list.forEach(s => { siswaById[s._id] = s; });
      global._cacheSiswaPro = list;

      const selKelas = document.getElementById('sp-filter-kelas');
      if (selKelas) {
        const prev = selKelas.value;
        const kelasUnik = [...new Set(list.map(s => s.kelas).filter(Boolean))].sort(bandingKelas);
        selKelas.innerHTML = '<option value="">Semua Kelas</option>' +
          kelasUnik.map(k => `<option value="${escHtml(k)}">${escHtml(k)}</option>`).join('');
        if (kelasUnik.includes(prev)) selKelas.value = prev;
      }

      const selStatus = document.getElementById('sp-filter-status');
      if (selStatus) {
        const prevSt = selStatus.value;
        const dasar = ['SMP', 'Pondok', 'Aktif', 'Pindah', 'Lulus', 'Keluar'];
        const unik = [...new Set([...dasar, ...list.map(s => s.status).filter(Boolean)])];
        selStatus.innerHTML = '<option value="">Semua Status</option>' +
          unik.map(st => `<option value="${escHtml(st)}">${escHtml(st)}</option>`).join('');
        if (unik.includes(prevSt)) selStatus.value = prevSt;
      }

      const selLimit = document.getElementById('sp-limit-tabel');
      if (selLimit) selLimit.value = limitTampil;

      sinkronSemuaKontrolHuruf();
      filterTabelSiswa(false);
    } catch (err) {
      console.error('[loadDataSiswa]', err);
      if (tbody) tbody.innerHTML = `<tr><td colspan="9" class="text-center text-danger py-4">Gagal memuat data: ${escHtml(err.message || err)}</td></tr>`;
    }
  }

  function resetFilterSiswa() {
    const setVal = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    setVal('sp-search', '');
    setVal('sp-filter-kelas', '');
    setVal('sp-filter-jk', '');
    setVal('sp-filter-status', '');
    filterTabelSiswa(true);
  }

  function ubahLimitTabelSiswa(val) {
    limitTampil = PILIHAN_LIMIT.includes(val) ? val : '20';
    try { localStorage.setItem(STORAGE_LIMIT_KEY, limitTampil); } catch (_) {}
    halamanAktif = 1;
    renderTabelSiswa(hasilFilterSiswa);
  }

  function pindahHalamanSiswa(hal) {
    const total = hasilFilterSiswa.length;
    const perHal = limitTampil === 'all' ? Math.max(1, total) : parseInt(limitTampil, 10);
    const totalHal = Math.max(1, Math.ceil(total / perHal));
    halamanAktif = Math.min(Math.max(1, parseInt(hal, 10) || 1), totalHal);
    renderTabelSiswa(hasilFilterSiswa);
  }

  function filterTabelSiswa(resetHal) {
    if (resetHal !== false) halamanAktif = 1;

    const q = str(document.getElementById('sp-search')?.value).toLowerCase();
    const fKelas = str(document.getElementById('sp-filter-kelas')?.value);
    const fJk = str(document.getElementById('sp-filter-jk')?.value);
    const fStatus = str(document.getElementById('sp-filter-status')?.value).toLowerCase();

    const filtered = cacheSiswa.filter(s => {
      if (fKelas && s.kelas !== fKelas) return false;
      if (fJk && s.jk !== fJk) return false;
      if (fStatus && str(s.status).toLowerCase() !== fStatus) return false;
      if (q) {
        const gabung = [s.nama, s.nis, s.nisn, s.nik, s.kelas, s.ayahNama, s.ibuNama, s.ortu, s.alamat, s.kelurahan, s.status]
          .join(' ').toLowerCase();
        if (!gabung.includes(q)) return false;
      }
      return true;
    });

    hasilFilterSiswa = urutkanSiswa(filtered);
    renderTabelSiswa(hasilFilterSiswa);
  }

  function renderNavigasiHalaman(totalHal) {
    const nav = document.getElementById('sp-pagination-nav');
    if (!nav) return;

    if (limitTampil === 'all' || totalHal <= 1) {
      nav.innerHTML = '';
      return;
    }

    const items = [];
    items.push(`
      <li class="page-item ${halamanAktif <= 1 ? 'disabled' : ''}">
        <button type="button" class="page-link" onclick="pindahHalamanSiswa(${halamanAktif - 1})" aria-label="Sebelumnya">&laquo;</button>
      </li>
    `);

    const tombolHal = [];
    if (totalHal <= 7) {
      for (let i = 1; i <= totalHal; i++) tombolHal.push(i);
    } else {
      tombolHal.push(1);
      if (halamanAktif > 3) tombolHal.push('...');
      const start = Math.max(2, halamanAktif - 1);
      const end = Math.min(totalHal - 1, halamanAktif + 1);
      for (let i = start; i <= end; i++) tombolHal.push(i);
      if (halamanAktif < totalHal - 2) tombolHal.push('...');
      tombolHal.push(totalHal);
    }

    tombolHal.forEach(p => {
      if (p === '...') {
        items.push('<li class="page-item disabled"><span class="page-link">&hellip;</span></li>');
      } else {
        items.push(`
          <li class="page-item ${p === halamanAktif ? 'active' : ''}">
            <button type="button" class="page-link" onclick="pindahHalamanSiswa(${p})">${p}</button>
          </li>
        `);
      }
    });

    items.push(`
      <li class="page-item ${halamanAktif >= totalHal ? 'disabled' : ''}">
        <button type="button" class="page-link" onclick="pindahHalamanSiswa(${halamanAktif + 1})" aria-label="Berikutnya">&raquo;</button>
      </li>
    `);

    nav.innerHTML = items.join('');
  }

  function renderTabelSiswa(rows) {
    const tbody = document.getElementById('body-tabel-siswa');
    const infoEl = document.getElementById('sp-info-jumlah');
    const infoHalEl = document.getElementById('sp-info-halaman');
    const totalCocok = rows.length;
    const totalSemua = cacheSiswa.length;

    if (!tbody) return;

    if (!totalCocok) {
      const teksKosong = `Menampilkan 0 dari ${totalSemua} siswa`;
      if (infoEl) infoEl.textContent = teksKosong;
      if (infoHalEl) infoHalEl.textContent = teksKosong;
      renderNavigasiHalaman(1);
      tbody.innerHTML = '<tr><td colspan="9" class="text-center py-4 text-muted">Tidak ada data siswa yang cocok.</td></tr>';
      return;
    }

    const perHal = limitTampil === 'all' ? totalCocok : parseInt(limitTampil, 10);
    const totalHal = Math.max(1, Math.ceil(totalCocok / perHal));
    if (halamanAktif > totalHal) halamanAktif = totalHal;

    const startIdx = (halamanAktif - 1) * perHal;
    const endIdx = Math.min(startIdx + perHal, totalCocok);
    const tampilRows = rows.slice(startIdx, endIdx);

    const teksInfo = totalCocok === totalSemua
      ? `Menampilkan ${startIdx + 1}–${endIdx} dari ${totalSemua} siswa`
      : `Menampilkan ${startIdx + 1}–${endIdx} dari ${totalCocok} siswa (total ${totalSemua})`;

    if (infoEl) infoEl.textContent = teksInfo;
    if (infoHalEl) infoHalEl.textContent = `${teksInfo}${totalHal > 1 ? ` • Halaman ${halamanAktif} / ${totalHal}` : ''}`;

    renderNavigasiHalaman(totalHal);

    const admin = isAdmin();
    tbody.innerHTML = tampilRows.map((s, idx) => {
      const nomorUrut = startIdx + idx + 1;
      const tmp = s.tempatLahir ? fmtTampil(s.tempatLahir, '') : '';
      const tgl = s.tanggalLahir ? formatTanggalIndo(s.tanggalLahir) : '';
      const ttl = [tmp, tgl].filter(x => x && x !== '-').join(', ') || '-';
      const ortu = fmtTampil(s.ayahNama || s.ibuNama || s.waliNama || s.ortu);
      const jkBadge = s.jk === 'P'
        ? '<span class="sp-badge-jk-p">P</span>'
        : (s.jk === 'L' ? '<span class="sp-badge-jk-l">L</span>' : '-');

      const kelasCls = getKelasBadgeClass(s.kelas);
      const statusCls = getStatusBadgeClass(s.status);
      const statusTxt = fmtTampil(s.status || 'SMP');

      const btnAdmin = admin ? `
        <button type="button" class="btn btn-outline-warning btn-sm px-2 py-1" title="Edit Data" onclick="editSiswa('${escHtml(s._id)}')">
          <i class="fas fa-edit"></i>
        </button>
        <button type="button" class="btn btn-outline-danger btn-sm px-2 py-1" title="Hapus Siswa" onclick="hapusSiswa('${escHtml(s._id)}')">
          <i class="fas fa-trash"></i>
        </button>` : '';

      return `
        <tr>
          <td class="text-center text-muted fw-semibold">${nomorUrut}</td>
          <td><span class="sp-badge-kelas ${kelasCls}">${escHtml(fmtTampil(s.kelas))}</span></td>
          <td>
            <div class="fw-semibold">${escHtml(s.nis || '-')}</div>
            <div class="small text-muted">${escHtml(s.nisn || '-')}</div>
          </td>
          <td class="fw-bold text-dark">${escHtml(fmtTampil(s.nama))}</td>
          <td class="text-center">${jkBadge}</td>
          <td class="small">${escHtml(ttl)}</td>
          <td class="small">${escHtml(ortu)}</td>
          <td class="text-center"><span class="sp-badge-status ${statusCls}">${escHtml(statusTxt)}</span></td>
          <td class="text-center text-nowrap">
            <button type="button" class="btn btn-outline-primary btn-sm px-2 py-1" title="Lihat &amp; Cetak Buku Induk" onclick="lihatProfilSiswa('${escHtml(s._id)}')">
              <i class="fas fa-eye"></i>
            </button>
            ${btnAdmin}
          </td>
        </tr>
      `;
    }).join('');
  }

  // ==========================================================================
  // 5. FORM TAMBAH, EDIT, SIMPAN & HAPUS (ATURAN NISN + NIK)
  // ==========================================================================
  const FIELD_MAP = [
    ['sp-nama', 'nama'], ['sp-namaPanggilan', 'namaPanggilan'], ['sp-kelas', 'kelas'],
    ['sp-nis', 'nis'], ['sp-nisn', 'nisn'], ['sp-nik', 'nik'], ['sp-noKK', 'noKK'],
    ['sp-jk', 'jk'], ['sp-tempatLahir', 'tempatLahir'], ['sp-tanggalLahir', 'tanggalLahir'],
    ['sp-agama', 'agama'], ['sp-status', 'status'], ['sp-kewarganegaraan', 'kewarganegaraan'],
    ['sp-bahasa', 'bahasa'], ['sp-noAktaLahir', 'noAktaLahir'],
    ['sp-anakKe', 'anakKe'], ['sp-jmlSdrKandung', 'jmlSdrKandung'], ['sp-jmlSdrTiri', 'jmlSdrTiri'],
    ['sp-jmlSdrAngkat', 'jmlSdrAngkat'], ['sp-statusYatim', 'statusYatim'],
    ['sp-alamat', 'alamat'], ['sp-dusun', 'dusun'], ['sp-rt', 'rt'], ['sp-rw', 'rw'],
    ['sp-kodePos', 'kodePos'], ['sp-kelurahan', 'kelurahan'], ['sp-kecamatan', 'kecamatan'],
    ['sp-kabupaten', 'kabupaten'], ['sp-jenisTinggal', 'jenisTinggal'], ['sp-transportasi', 'transportasi'],
    ['sp-jarakSekolah', 'jarakSekolah'], ['sp-hp', 'hp'], ['sp-email', 'email'],
    ['sp-lintang', 'lintang'], ['sp-bujur', 'bujur'],
    ['sp-golDarah', 'golDarah'], ['sp-tinggiBadan', 'tinggiBadan'], ['sp-beratBadan', 'beratBadan'],
    ['sp-lingkarKepala', 'lingkarKepala'], ['sp-riwayatPenyakit', 'riwayatPenyakit'],
    ['sp-kelainanJasmani', 'kelainanJasmani'], ['sp-kebutuhanKhusus', 'kebutuhanKhusus'],
    ['sp-sekolahAsal', 'sekolahAsal'], ['sp-noIjazahAsal', 'noIjazahAsal'],
    ['sp-lamaBelajarAsal', 'lamaBelajarAsal'], ['sp-diterimaDiKelas', 'diterimaDiKelas'],
    ['sp-tanggalDiterima', 'tanggalDiterima'], ['sp-pindahanDari', 'pindahanDari'],
    ['sp-alasanPindah', 'alasanPindah'], ['sp-skhun', 'skhun'], ['sp-noPesertaUN', 'noPesertaUN'],
    ['sp-ayahNama', 'ayahNama'], ['sp-ayahNik', 'ayahNik'], ['sp-ayahTempatLahir', 'ayahTempatLahir'],
    ['sp-ayahTahunLahir', 'ayahTahunLahir'], ['sp-ayahPendidikan', 'ayahPendidikan'],
    ['sp-ayahPekerjaan', 'ayahPekerjaan'], ['sp-ayahPenghasilan', 'ayahPenghasilan'],
    ['sp-ayahStatusHidup', 'ayahStatusHidup'], ['sp-ayahAgamaWn', 'ayahAgamaWn'],
    ['sp-ayahAlamat', 'ayahAlamat'], ['sp-ayahHp', 'ayahHp'],
    ['sp-ibuNama', 'ibuNama'], ['sp-ibuNik', 'ibuNik'], ['sp-ibuTempatLahir', 'ibuTempatLahir'],
    ['sp-ibuTahunLahir', 'ibuTahunLahir'], ['sp-ibuPendidikan', 'ibuPendidikan'],
    ['sp-ibuPekerjaan', 'ibuPekerjaan'], ['sp-ibuPenghasilan', 'ibuPenghasilan'],
    ['sp-ibuStatusHidup', 'ibuStatusHidup'], ['sp-ibuAgamaWn', 'ibuAgamaWn'],
    ['sp-ibuAlamat', 'ibuAlamat'], ['sp-ibuHp', 'ibuHp'],
    ['sp-waliNama', 'waliNama'], ['sp-waliNik', 'waliNik'], ['sp-waliHubungan', 'waliHubungan'],
    ['sp-waliTahunLahir', 'waliTahunLahir'], ['sp-waliPendidikan', 'waliPendidikan'],
    ['sp-waliPekerjaan', 'waliPekerjaan'], ['sp-waliPenghasilan', 'waliPenghasilan'],
    ['sp-waliHp', 'waliHp'], ['sp-waliAlamat', 'waliAlamat'],
    ['sp-penerimaKPS', 'penerimaKPS'], ['sp-noKPS', 'noKPS'], ['sp-penerimaKIP', 'penerimaKIP'],
    ['sp-noKIP', 'noKIP'], ['sp-namaKIP', 'namaKIP'], ['sp-noKKS', 'noKKS'],
    ['sp-layakPIP', 'layakPIP'], ['sp-alasanPIP', 'alasanPIP'], ['sp-bank', 'bank'],
    ['sp-noRekening', 'noRekening'], ['sp-atasNamaRekening', 'atasNamaRekening'],
    ['sp-hobi', 'hobi'], ['sp-citaCita', 'citaCita'], ['sp-gemarKesenian', 'gemarKesenian'],
    ['sp-gemarOlahraga', 'gemarOlahraga'], ['sp-gemarOrganisasi', 'gemarOrganisasi'],
    ['sp-gemarLain', 'gemarLain']
  ];

  function pastikanOpsiSelect(selectEl, val) {
    if (!selectEl || selectEl.tagName !== 'SELECT' || !val) return;
    const match = Array.from(selectEl.options).find(o => o.value.toLowerCase() === val.toLowerCase());
    if (match) {
      selectEl.value = match.value;
      return;
    }
    const opt = document.createElement('option');
    opt.value = val;
    opt.textContent = val;
    selectEl.appendChild(opt);
    selectEl.value = val;
  }

  function aktifkanTabPertama() {
    const firstBtn = document.querySelector('#spTabsNav .nav-link');
    if (firstBtn && typeof bootstrap !== 'undefined') bootstrap.Tab.getOrCreateInstance(firstBtn).show();
    const body = document.querySelector('#modalSiswaPro .modal-body');
    if (body) body.scrollTop = 0;
  }

  function bukaModalSiswa(docId) {
    initSiswaProUI();
    if (!isAdmin()) {
      if (typeof Swal !== 'undefined') Swal.fire('Akses Ditolak', 'Hanya Admin yang dapat menambah atau mengubah data siswa.', 'warning');
      return;
    }

    const form = document.getElementById('formSiswaPro');
    if (form) form.reset();

    const data = docId ? siswaById[docId] : null;
    document.getElementById('sp-isEdit').value = data ? 'true' : 'false';
    document.getElementById('sp-docId').value = data ? data._id : '';
    document.getElementById('modalSiswaProTitle').innerHTML = data
      ? `<i class="fas fa-user-edit me-2"></i>Edit Data Siswa: ${escHtml(fmtTampil(data.nama))}`
      : '<i class="fas fa-user-plus me-2"></i>Tambah Data Siswa';

    if (data) {
      FIELD_MAP.forEach(([elId, key]) => {
        const el = document.getElementById(elId);
        if (!el) return;
        const val = data[key];
        if (val !== undefined && val !== null && val !== '') {
          if (el.tagName === 'SELECT') {
            pastikanOpsiSelect(el, str(val));
          } else {
            el.value = val;
          }
        }
      });
      setFotoFormSiswa(data.foto || '');
      const lamp = data.lampiran || {};
      document.getElementById('sp-lamp-akta').checked = !!lamp.akta;
      document.getElementById('sp-lamp-kk').checked = !!lamp.kk;
      document.getElementById('sp-lamp-ijazah').checked = !!lamp.ijazah;
      document.getElementById('sp-lamp-kip').checked = !!lamp.kip;
      document.getElementById('sp-lamp-foto').checked = !!lamp.foto;
    } else {
      document.getElementById('sp-kewarganegaraan').value = 'WNI';
      document.getElementById('sp-agama').value = 'Islam';
      document.getElementById('sp-status').value = 'SMP';
      setFotoFormSiswa('');
    }

    sinkronSemuaKontrolHuruf();
    terapkanHurufKeSemuaTabForm(modeHurufAktif);
    aktifkanTabPertama();
    showModal('modalSiswaPro');
  }

  function editSiswa(docId) {
    bukaModalSiswa(docId);
  }

  function cariSiswaCocokNisnNik(nisnVal, nikVal, kecualiId) {
    const nNisn = normKey(nisnVal);
    const nNik = normKey(nikVal);
    if (!nNisn || !nNik) return null;
    return cacheSiswa.find(s =>
      s._id !== kecualiId &&
      normKey(s.nisn) === nNisn &&
      normKey(s.nik) === nNik
    ) || null;
  }

  async function simpanSiswaPro(e) {
    e.preventDefault();
    if (!isAdmin()) return;

    const db = getDB();
    if (!db) {
      Swal.fire('Error', 'Koneksi Cloud Firestore belum tersedia.', 'error');
      return;
    }

    terapkanHurufKeSemuaTabForm(modeHurufAktif);

    const payload = {};
    FIELD_MAP.forEach(([elId, key]) => {
      const el = document.getElementById(elId);
      payload[key] = el ? str(el.value) : '';
    });

    if (!payload.nama || !payload.kelas) {
      Swal.fire('Data Belum Lengkap', 'Nama Lengkap dan Kelas wajib diisi.', 'warning');
      return;
    }

    payload.foto = str(document.getElementById('sp-foto-data')?.value);
    payload.lampiran = {
      akta: !!document.getElementById('sp-lamp-akta')?.checked,
      kk: !!document.getElementById('sp-lamp-kk')?.checked,
      ijazah: !!document.getElementById('sp-lamp-ijazah')?.checked,
      kip: !!document.getElementById('sp-lamp-kip')?.checked,
      foto: !!document.getElementById('sp-lamp-foto')?.checked
    };
    payload.tempat = payload.tempatLahir;
    payload.tgl = payload.tanggalLahir;
    payload.ortu = payload.ayahNama || payload.ibuNama || payload.waliNama || '';
    payload.updatedAt = Date.now();

    let isEdit = document.getElementById('sp-isEdit').value === 'true';
    let targetDocId = str(document.getElementById('sp-docId').value);

    if (!isEdit) {
      const cocok = cariSiswaCocokNisnNik(payload.nisn, payload.nik, '');
      if (cocok) {
        const tanya = await Swal.fire({
          title: 'NISN & NIK Sudah Terdaftar',
          html: `Siswa <b>${escHtml(cocok.nama)}</b> (${escHtml(cocok.kelas)}) memiliki NISN dan NIK yang sama.<br>Apakah Anda ingin <b>memperbarui</b> data siswa tersebut?`,
          icon: 'question',
          showCancelButton: true,
          confirmButtonText: 'Ya, Perbarui Data',
          cancelButtonText: 'Batal'
        });
        if (!tanya.isConfirmed) return;
        targetDocId = cocok._id;
        isEdit = true;
      }
    }

    const btn = document.getElementById('btn-simpan-siswa-pro');
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Menyimpan...'; }

    try {
      const colRef = db.collection(getColSiswa());
      if (isEdit && targetDocId) {
        await colRef.doc(targetDocId).set(payload, { merge: true });
      } else {
        payload.createdAt = Date.now();
        await colRef.add(payload);
      }

      hideModal('modalSiswaPro');
      await loadDataSiswa();
      Swal.fire({
        icon: 'success',
        title: isEdit ? 'Data Diperbarui' : 'Siswa Ditambahkan',
        text: `Data ${fmtTampil(payload.nama)} berhasil disimpan ke Cloud Firestore.`,
        timer: 1600,
        showConfirmButton: false
      });
    } catch (err) {
      console.error('[simpanSiswaPro]', err);
      Swal.fire('Gagal Menyimpan', err.message || String(err), 'error');
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-save me-1"></i> Simpan Data Siswa'; }
    }
  }

  async function hapusSiswa(docId) {
    if (!isAdmin()) return;
    const s = siswaById[docId];
    if (!s) return;

    const konf = await Swal.fire({
      title: 'Hapus Data Siswa?',
      html: `Anda akan menghapus permanen data <b>${escHtml(fmtTampil(s.nama))}</b> (Kelas ${escHtml(fmtTampil(s.kelas))}).`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Ya, Hapus Permanen',
      cancelButtonText: 'Batal'
    });
    if (!konf.isConfirmed) return;

    try {
      await getDB().collection(getColSiswa()).doc(docId).delete();
      await loadDataSiswa();
      Swal.fire({ icon: 'success', title: 'Terhapus', text: `Data ${fmtTampil(s.nama)} berhasil dihapus.`, timer: 1400, showConfirmButton: false });
    } catch (err) {
      Swal.fire('Gagal Menghapus', err.message || String(err), 'error');
    }
  }

  // ==========================================================================
  // 6. LIHAT PROFIL & CETAK BUKU INDUK F4 (215x330mm) FULL 1 HALAMAN (TANPA BAG. I)
  // ==========================================================================
  function bangunHtmlBukuInduk(d, untukCetak) {
    const f = v => escHtml(fmtTampil(v));
    const ft = v => escHtml(formatTeksMode(v, modeHurufAktif));
    const r = (no, lbl, val) => `
      <tr>
        <td class="bi-no">${no}</td>
        <td class="bi-lbl">${lbl}</td>
        <td class="bi-sep">:</td>
        <td class="bi-val">${val}</td>
      </tr>`;

    const tambahAwalan = (nilai, awalan, regexSudahAda) => {
      const s = str(nilai);
      if (!s) return '';
      return regexSudahAda.test(s) ? s : `${awalan} ${s}`;
    };

    const alamatParts = [
      str(d.alamat),
      tambahAwalan(d.dusun, 'Dusun', /^(dusun|dsn\.?)\b/i),
      (d.rt || d.rw) ? `RT ${d.rt || '-'} / RW ${d.rw || '-'}` : '',
      tambahAwalan(d.kelurahan, 'Desa/Kel.', /^(desa|kel\.?|kelurahan)\b/i),
      tambahAwalan(d.kecamatan, 'Kec.', /^(kec\.?|kecamatan)\b/i),
      str(d.kabupaten),
      d.kodePos ? 'Kode Pos ' + str(d.kodePos) : ''
    ].filter(Boolean).join(', ');

    const fotoHtml = d.foto
      ? `<img src="${d.foto}" alt="Pas Foto 3x4">`
      : `<div><i class="fas fa-user fa-2x d-block mb-1"></i>Pas Foto<br>3 x 4</div>`;

    const jkTeks = d.jk === 'L' ? f('Laki-laki') : (d.jk === 'P' ? f('Perempuan') : '-');
    const ttlTeks = [d.tempatLahir ? fmtTampil(d.tempatLahir, '') : '', d.tanggalLahir ? formatTanggalIndo(d.tanggalLahir) : '']
      .filter(x => x && x !== '-').join(', ') || '-';
    const sdrTeks = ft(`Ke-${d.anakKe || '-'} (Kandung: ${d.jmlSdrKandung || '0'}, Tiri: ${d.jmlSdrTiri || '0'}, Angkat: ${d.jmlSdrAngkat || '0'})`);
    const fisikTeks = ft(`Gol. ${d.golDarah || '-'} | TB: ${d.tinggiBadan || '-'} cm | BB: ${d.beratBadan || '-'} kg | LK: ${d.lingkarKepala || '-'} cm`);
    const lamaBelajarTeks = d.lamaBelajarAsal ? ft(`${d.lamaBelajarAsal} tahun`) : '-';
    const diterimaTeks = `${ft('Kelas')} ${f(d.diterimaDiKelas || d.kelas)} / ${escHtml(formatTanggalIndo(d.tanggalDiterima))}`;
    const jarakTeks = d.jarakSekolah ? ft(`${d.jarakSekolah} km`) : '-';
    const tglCetak = formatTanggalIndo(new Date().toISOString().slice(0, 10));

    const lamp = d.lampiran || {};
    const cek = b => b ? '&#9745;' : '&#9744;';

    const bagianDapodik = untukCetak ? '' : `
      <div class="bi-sec-head">I. Data Pelengkap Dapodik (KPS, KIP, PIP &amp; Rekening Bank)</div>
      <table class="bi-table">
        ${r(39, 'Penerima KPS / No. KPS', `${f(d.penerimaKPS || 'Tidak')} / ${escHtml(d.noKPS || '-')}`)}
        ${r(40, 'Penerima KIP / No. KIP / Nama di KIP', `${f(d.penerimaKIP || 'Tidak')} / ${escHtml(d.noKIP || '-')} / ${f(d.namaKIP)}`)}
        ${r(41, 'No. KKS / Layak PIP / Alasan Layak PIP', `${escHtml(d.noKKS || '-')} / ${f(d.layakPIP || 'Tidak')} / ${f(d.alasanPIP)}`)}
        ${r(42, 'Nama Bank / No. Rekening / Atas Nama', `${f(d.bank)} / ${escHtml(d.noRekening || '-')} / ${f(d.atasNamaRekening)}`)}
      </table>
    `;

    const hurufLampiran = untukCetak ? 'I' : 'J';

    return `
      <div class="bi-sheet">
        <div class="bi-content-main">
          <div class="bi-header">
            <div style="flex:1;">
              <div class="bi-subtitle" style="font-size:0.78rem; font-weight:700; color:#1e3a8a; letter-spacing:1px; text-transform:uppercase;">Lembar Buku Induk Peserta Didik</div>
              <h4 class="bi-nama-judul" style="margin:3px 0 5px; font-weight:800; color:#0f172a; font-size:1.3rem;">${f(d.nama)}</h4>
              <div class="bi-meta-bar" style="font-size:0.84rem; color:#475569;">
                <strong>Kelas:</strong> ${f(d.kelas)} &nbsp;&bull;&nbsp;
                <strong>NIS:</strong> ${escHtml(d.nis || '-')} &nbsp;&bull;&nbsp;
                <strong>NISN:</strong> ${escHtml(d.nisn || '-')} &nbsp;&bull;&nbsp;
                <strong>Status:</strong> ${f(d.status || 'SMP')}
              </div>
            </div>
            <div class="bi-photo-box">${fotoHtml}</div>
          </div>

          <div class="bi-sec-head" style="margin-top:0;">A. Keterangan Tentang Diri Peserta Didik</div>
          <table class="bi-table">
            ${r(1, 'Nama Lengkap / Panggilan', `${f(d.nama)}${d.namaPanggilan ? ' (' + f(d.namaPanggilan) + ')' : ''}`)}
            ${r(2, 'NIS / NISN', `${escHtml(d.nis || '-')} / ${escHtml(d.nisn || '-')}`)}
            ${r(3, 'NIK / Nomor KK', `${escHtml(d.nik || '-')} / ${escHtml(d.noKK || '-')}`)}
            ${r(4, 'Jenis Kelamin', jkTeks)}
            ${r(5, 'Tempat, Tanggal Lahir', escHtml(ttlTeks))}
            ${r(6, 'Agama &amp; Kewarganegaraan', `${f(d.agama)} / ${f(d.kewarganegaraan || 'WNI')}`)}
            ${r(7, 'Anak Ke- / Jumlah Saudara', sdrTeks)}
            ${r(8, 'Status Anak / Bahasa Sehari-hari', `${f(d.statusYatim || 'Orang Tua Lengkap')} / ${f(d.bahasa)}`)}
            ${r(9, 'No. Registrasi Akta Lahir', escHtml(d.noAktaLahir || '-'))}
          </table>

          <div class="bi-sec-head">B. Keterangan Tempat Tinggal</div>
          <table class="bi-table">
            ${r(10, 'Alamat Lengkap', f(alamatParts))}
            ${r(11, 'Jenis Tinggal / Transportasi', `${f(d.jenisTinggal)} / ${f(d.transportasi)}`)}
            ${r(12, 'Jarak ke Sekolah / Koordinat', `${jarakTeks} ${(d.lintang || d.bujur) ? `(${escHtml(d.lintang)}, ${escHtml(d.bujur)})` : ''}`)}
            ${r(13, 'No. Telepon / HP / Email', `${escHtml(d.hp || '-')} ${d.email ? ' / ' + escHtml(d.email) : ''}`)}
          </table>

          <div class="bi-sec-head">C. Keterangan Kesehatan &amp; Fisik</div>
          <table class="bi-table">
            ${r(14, 'Gol. Darah / Tinggi / Berat / Lingkar Kepala', fisikTeks)}
            ${r(15, 'Riwayat Penyakit / Kelainan Jasmani', `${f(d.riwayatPenyakit)} / ${f(d.kelainanJasmani)}`)}
            ${r(16, 'Kebutuhan Khusus (Dapodik)', f(d.kebutuhanKhusus))}
          </table>

          <div class="bi-sec-head">D. Keterangan Pendidikan &amp; Diterima di Sekolah Ini</div>
          <table class="bi-table">
            ${r(17, 'Asal Sekolah (SD / MI) &amp; Lama Belajar', `${f(d.sekolahAsal)} (${lamaBelajarTeks})`)}
            ${r(18, 'No. Ijazah / SKHUN / No. Peserta UN', `${f(d.noIjazahAsal)} / SKHUN: ${escHtml(d.skhun || '-')} / UN: ${escHtml(d.noPesertaUN || '-')}`)}
            ${r(19, 'Diterima di Kelas / Tanggal', diterimaTeks)}
            ${r(20, 'Pindahan Dari / Alasan Pindah', `${f(d.pindahanDari)} / ${f(d.alasanPindah)}`)}
          </table>

          <!-- E & F sejajar 2 kolom -->
          <table style="width:100%; border-collapse:collapse; table-layout:fixed; margin-top:7px;">
            <tr>
              <td style="width:50%; vertical-align:top; padding:0 7px 0 0; border:none;">
                <div class="bi-sec-head" style="margin-top:0;">E. Keterangan Ayah Kandung</div>
                <table class="bi-table bi-table-half">
                  ${r(21, 'Nama Lengkap', f(d.ayahNama))}
                  ${r(22, 'NIK Ayah', escHtml(d.ayahNik || '-'))}
                  ${r(23, 'Tempat / Thn Lahir', `${f(d.ayahTempatLahir)} / ${f(d.ayahTahunLahir)}`)}
                  ${r(24, 'Pendidikan / Pekerjaan', `${f(d.ayahPendidikan)} / ${f(d.ayahPekerjaan)}`)}
                  ${r(25, 'Penghasilan / Status', `${escHtml(formatRupiah(d.ayahPenghasilan))} / ${f(d.ayahStatusHidup)}`)}
                  ${r(26, 'Alamat &amp; HP', `${f(d.ayahAlamat)}${d.ayahHp ? ' (' + escHtml(d.ayahHp) + ')' : ''}`)}
                </table>
              </td>
              <td style="width:50%; vertical-align:top; padding:0 0 0 7px; border:none;">
                <div class="bi-sec-head" style="margin-top:0;">F. Keterangan Ibu Kandung</div>
                <table class="bi-table bi-table-half">
                  ${r(27, 'Nama Lengkap', f(d.ibuNama))}
                  ${r(28, 'NIK Ibu', escHtml(d.ibuNik || '-'))}
                  ${r(29, 'Tempat / Thn Lahir', `${f(d.ibuTempatLahir)} / ${f(d.ibuTahunLahir)}`)}
                  ${r(30, 'Pendidikan / Pekerjaan', `${f(d.ibuPendidikan)} / ${f(d.ibuPekerjaan)}`)}
                  ${r(31, 'Penghasilan / Status', `${escHtml(formatRupiah(d.ibuPenghasilan))} / ${f(d.ibuStatusHidup)}`)}
                  ${r(32, 'Alamat &amp; HP', `${f(d.ibuAlamat)}${d.ibuHp ? ' (' + escHtml(d.ibuHp) + ')' : ''}`)}
                </table>
              </td>
            </tr>
          </table>

          <div class="bi-sec-head">G. Keterangan Tentang Wali</div>
          <table class="bi-table">
            ${r(33, 'Nama Wali / Hubungan / NIK', `${f(d.waliNama)} / ${f(d.waliHubungan)} / NIK: ${escHtml(d.waliNik || '-')}`)}
            ${r(34, 'Tahun Lahir / Pendidikan / Pekerjaan', `${f(d.waliTahunLahir)} / ${f(d.waliPendidikan)} / ${f(d.waliPekerjaan)}`)}
            ${r(35, 'Penghasilan / Alamat &amp; HP Wali', `${escHtml(formatRupiah(d.waliPenghasilan))} / ${f(d.waliAlamat)}${d.waliHp ? ' (' + escHtml(d.waliHp) + ')' : ''}`)}
          </table>

          <div class="bi-sec-head">H. Kegemaran, Hobi &amp; Cita-Cita</div>
          <table class="bi-table">
            ${r(36, 'Hobi / Cita-Cita', `${f(d.hobi)} / ${f(d.citaCita)}`)}
            ${r(37, 'Bidang Kesenian / Olahraga', `${f(d.gemarKesenian)} / ${f(d.gemarOlahraga)}`)}
            ${r(38, 'Organisasi / Kegemaran Lainnya', `${f(d.gemarOrganisasi)} / ${f(d.gemarLain)}`)}
          </table>

          ${bagianDapodik}

          <div class="bi-sec-head">${hurufLampiran}. Kelengkapan Berkas Lampiran</div>
          <div class="bi-lamp-box" style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:10px; font-size:0.8rem; padding:6px 10px; border:1px solid #cbd5e1; border-radius:5px; background:#f8fafc;">
            <span>${cek(lamp.akta)} ${ft('FC Akta Kelahiran')}</span>
            <span>${cek(lamp.kk)} ${ft('FC Kartu Keluarga')}</span>
            <span>${cek(lamp.ijazah)} ${ft('FC Ijazah / SKL SD/MI')}</span>
            <span>${cek(lamp.kip)} ${ft('FC KIP / KKS / PKH')}</span>
            <span>${cek(lamp.foto)} ${ft('Pas Foto 3x4')}</span>
          </div>
        </div>

        <table class="bi-ttd" style="width:100%; border-collapse:collapse; margin-top:20px; text-align:center; font-size:0.82rem;">
          <tr>
            <td style="width:33.3%; vertical-align:top; border:none;">
              <div>${ft('Mengetahui,')}</div>
              <div><strong>${ft('Orang Tua / Wali Siswa')}</strong></div>
              <div class="bi-ttd-space" style="height:56px;"></div>
              <div style="font-weight:700; text-decoration:underline;">${f(d.ayahNama || d.ibuNama || d.waliNama || '..............................')}</div>
            </td>
            <td style="width:33.3%; vertical-align:top; border:none;">
              <div>&nbsp;</div>
              <div><strong>${ft('Peserta Didik')}</strong></div>
              <div class="bi-ttd-space" style="height:56px;"></div>
              <div style="font-weight:700; text-decoration:underline;">${f(d.nama)}</div>
            </td>
            <td style="width:33.3%; vertical-align:top; border:none;">
              <div>${ft('Nguling')}, ${escHtml(tglCetak)}</div>
              <div><strong>${ft('Kepala Sekolah')}</strong></div>
              <div class="bi-ttd-space" style="height:56px;"></div>
              <div style="font-weight:700;">( ........................................ )</div>
            </td>
          </tr>
        </table>
      </div>
    `;
  }

  function lihatProfilSiswa(docId) {
    initSiswaProUI();
    const d = siswaById[docId];
    if (!d) return;

    profilAktifId = docId;
    sinkronSemuaKontrolHuruf();
    document.getElementById('body-profil-siswa-pro').innerHTML = bangunHtmlBukuInduk(d, false);

    const btnEdit = document.getElementById('btn-edit-dari-profil-siswa');
    if (btnEdit) {
      btnEdit.style.display = isAdmin() ? 'inline-block' : 'none';
      btnEdit.onclick = () => {
        hideModal('modalProfilSiswaPro');
        setTimeout(() => bukaModalSiswa(d._id), 250);
      };
    }

    const btnCetak = document.getElementById('btn-cetak-profil-siswa');
    if (btnCetak) {
      btnCetak.onclick = () => cetakBukuIndukSiswa(siswaById[profilAktifId] || d);
    }

    showModal('modalProfilSiswaPro');
  }

  function cetakBukuIndukSiswa(d) {
    const htmlIsi = bangunHtmlBukuInduk(d, true);
    const win = window.open('', '_blank', 'width=920,height=920');
    if (!win) {
      Swal.fire('Popup Diblokir', 'Izinkan popup di browser Anda untuk mencetak Lembar Buku Induk Siswa.', 'warning');
      return;
    }

    win.document.write(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <title>Buku Induk Siswa (F4) - ${escHtml(fmtTampil(d.nama))}</title>
        <style>
          @page { size: 215mm 330mm; margin: 8mm 10mm; }
          * { box-sizing: border-box; }
          html, body {
            margin: 0; padding: 0; font-family: 'Segoe UI', Arial, sans-serif;
            color: #0f172a; background: #fff; font-size: 10.4px; line-height: 1.32;
            -webkit-print-color-adjust: exact; print-color-adjust: exact;
          }
          .bi-sheet {
            border: none; padding: 0; box-shadow: none; width: 100%;
            min-height: 311mm;
            display: flex;
            flex-direction: column;
          }
          .bi-content-main { flex: 1 0 auto; }
          .bi-header {
            display: flex; align-items: center; justify-content: space-between; gap: 14px;
            border-bottom: 2.5px double #1e3a8a; padding-bottom: 8px; margin-bottom: 8px;
          }
          .bi-subtitle { font-size: 9.5px !important; }
          .bi-nama-judul { font-size: 16.5px !important; margin: 2px 0 4px !important; }
          .bi-meta-bar { font-size: 10.2px !important; }
          .bi-photo-box {
            width: 23mm; height: 30.5mm; border: 1.5px solid #1e3a8a; border-radius: 4px;
            overflow: hidden; background: #f8fafc; flex-shrink: 0;
            display: flex; align-items: center; justify-content: center; text-align: center; color: #64748b; font-size: 9px;
          }
          .bi-photo-box img { width: 100%; height: 100%; object-fit: cover; object-position: center top; }
          .bi-sec-head {
            background: #1e3a8a !important; color: #fff !important;
            font-weight: 700; font-size: 9.8px; letter-spacing: .35px;
            text-transform: uppercase; padding: 3.8px 9px; border-radius: 3px;
            margin: 8px 0 3px;
          }
          .bi-table { width: 100%; border-collapse: collapse; font-size: 10.2px; }
          .bi-table td { padding: 2.9px 5.5px; border-bottom: 1px solid #e2e8f0; vertical-align: top; word-wrap: break-word; }
          .bi-table td.bi-no { width: 22px; color: #475569; font-weight: 700; text-align: center; }
          .bi-table td.bi-lbl { width: 34%; color: #334155; font-weight: 600; }
          .bi-table td.bi-sep { width: 10px; text-align: center; }
          .bi-table td.bi-val { color: #0f172a; font-weight: 600; }
          .bi-table-half td.bi-lbl { width: 41%; }
          .bi-lamp-box { font-size: 9.8px !important; padding: 6px 10px !important; margin-top: 2px; }
          .bi-ttd {
            margin-top: auto !important;
            padding-top: 14px;
            font-size: 10.2px !important;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .bi-ttd-space { height: 60px !important; }
        </style>
      </head>
      <body>
        ${htmlIsi}
        <script>
          window.addEventListener('load', function () {
            var sheet = document.querySelector('.bi-sheet');
            if (sheet) {
              sheet.style.minHeight = '0';
              var maxPx = Math.floor(311 * 3.7795);
              var curPx = sheet.scrollHeight;
              if (curPx > maxPx) {
                var ratio = Math.max(0.76, maxPx / curPx);
                sheet.style.zoom = ratio.toFixed(3);
              } else {
                sheet.style.minHeight = '311mm';
              }
            }
            setTimeout(function () { window.print(); }, 280);
          });
        <\/script>
      </body>
      </html>
    `);
    win.document.close();
    win.focus();
  }

  // ==========================================================================
  // 7. TEMPLATE EXCEL (POPUP SWAL) & IMPOR CERDAS (COCOK NISN + NIK)
  // ==========================================================================
  const HEADER_DAPODIK = [
    'Kelas', 'NIS / NIPD', 'NISN', 'NIK', 'No KK', 'Nama Lengkap', 'JK (L/P)',
    'Tempat Lahir', 'Tanggal Lahir (YYYY-MM-DD)', 'Agama', 'Alamat', 'RT', 'RW',
    'Dusun', 'Kelurahan/Desa', 'Kecamatan', 'Kabupaten', 'Kode Pos', 'Jenis Tinggal',
    'Alat Transportasi', 'No HP', 'Email', 'SKHUN', 'Penerima KPS', 'No KPS',
    'Nama Ayah', 'NIK Ayah', 'Thn Lahir Ayah', 'Pendidikan Ayah', 'Pekerjaan Ayah', 'Penghasilan Ayah',
    'Nama Ibu', 'NIK Ibu', 'Thn Lahir Ibu', 'Pendidikan Ibu', 'Pekerjaan Ibu', 'Penghasilan Ibu',
    'Nama Wali', 'NIK Wali', 'Thn Lahir Wali', 'Pendidikan Wali', 'Pekerjaan Wali', 'Penghasilan Wali',
    'No Peserta UN', 'No Ijazah', 'Penerima KIP', 'Nomor KIP', 'Nama di KIP', 'Nomor KKS',
    'No Reg Akta Lahir', 'Bank', 'No Rekening', 'Rekening Atas Nama',
    'Layak PIP', 'Alasan Layak PIP', 'Kebutuhan Khusus', 'Sekolah Asal', 'Anak Ke',
    'Lintang', 'Bujur', 'Berat Badan', 'Tinggi Badan', 'Lingkar Kepala', 'Jml Sdr Kandung', 'Jarak Sekolah (km)', 'Status'
  ];

  const HEADER_BUKU_INDUK = [
    'NISN', 'NIK', 'Nama Lengkap', 'Nama Panggilan', 'Kewarganegaraan', 'Bahasa Sehari-hari',
    'Jml Sdr Tiri', 'Jml Sdr Angkat', 'Status Yatim/Piatu', 'Golongan Darah',
    'Riwayat Penyakit', 'Kelainan Jasmani', 'Lama Belajar Asal', 'Diterima Di Kelas',
    'Tanggal Diterima (YYYY-MM-DD)', 'Pindahan Dari', 'Alasan Pindah',
    'Tempat Lahir Ayah', 'Status Hidup Ayah', 'Alamat Ayah', 'HP Ayah',
    'Tempat Lahir Ibu', 'Status Hidup Ibu', 'Alamat Ibu', 'HP Ibu',
    'Hubungan Wali', 'Alamat Wali', 'HP Wali',
    'Hobi', 'Cita-Cita', 'Kesenian', 'Olahraga', 'Organisasi', 'Kegemaran Lain'
  ];

  async function downloadTemplateSiswa() {
    initSiswaProUI();
    if (typeof XLSX === 'undefined') {
      Swal.fire('Library Tidak Siap', 'SheetJS (XLSX) belum termuat.', 'error');
      return;
    }

    const pilihan = await Swal.fire({
      title: 'Unduh Template Excel Siswa',
      text: 'Pilih jenis file Excel (2 Sheet: Dapodik + Pelengkap Buku Induk):',
      icon: 'question',
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonColor: '#2563eb',
      denyButtonColor: '#059669',
      cancelButtonColor: '#64748b',
      confirmButtonText: '<i class="fas fa-file me-1"></i> Template Kosongan',
      denyButtonText: `<i class="fas fa-database me-1"></i> Terisi Data Siswa (${cacheSiswa.length})`,
      cancelButtonText: 'Batal'
    });

    if (pilihan.isDismissed) return;
    const isiData = pilihan.isDenied;

    const rows1 = [HEADER_DAPODIK];
    const rows2 = [HEADER_BUKU_INDUK];

    if (isiData && cacheSiswa.length) {
      urutkanSiswa([...cacheSiswa]).forEach(d => {
        rows1.push([
          d.kelas, d.nis, d.nisn, d.nik, d.noKK, d.nama, d.jk,
          d.tempatLahir, d.tanggalLahir, d.agama, d.alamat, d.rt, d.rw,
          d.dusun, d.kelurahan, d.kecamatan, d.kabupaten, d.kodePos, d.jenisTinggal,
          d.transportasi, d.hp, d.email, d.skhun, d.penerimaKPS, d.noKPS,
          d.ayahNama, d.ayahNik, d.ayahTahunLahir, d.ayahPendidikan, d.ayahPekerjaan, d.ayahPenghasilan,
          d.ibuNama, d.ibuNik, d.ibuTahunLahir, d.ibuPendidikan, d.ibuPekerjaan, d.ibuPenghasilan,
          d.waliNama, d.waliNik, d.waliTahunLahir, d.waliPendidikan, d.waliPekerjaan, d.waliPenghasilan,
          d.noPesertaUN, d.noIjazahAsal, d.penerimaKIP, d.noKIP, d.namaKIP, d.noKKS,
          d.noAktaLahir, d.bank, d.noRekening, d.atasNamaRekening,
          d.layakPIP, d.alasanPIP, d.kebutuhanKhusus, d.sekolahAsal, d.anakKe,
          d.lintang, d.bujur, d.beratBadan, d.tinggiBadan, d.lingkarKepala, d.jmlSdrKandung, d.jarakSekolah, d.status
        ]);
        rows2.push([
          d.nisn, d.nik, d.nama, d.namaPanggilan, d.kewarganegaraan, d.bahasa,
          d.jmlSdrTiri, d.jmlSdrAngkat, d.statusYatim, d.golDarah,
          d.riwayatPenyakit, d.kelainanJasmani, d.lamaBelajarAsal, d.diterimaDiKelas,
          d.tanggalDiterima, d.pindahanDari, d.alasanPindah,
          d.ayahTempatLahir, d.ayahStatusHidup, d.ayahAlamat, d.ayahHp,
          d.ibuTempatLahir, d.ibuStatusHidup, d.ibuAlamat, d.ibuHp,
          d.waliHubungan, d.waliAlamat, d.waliHp,
          d.hobi, d.citaCita, d.gemarKesenian, d.gemarOlahraga, d.gemarOrganisasi, d.gemarLain
        ]);
      });
    }

    const wb = XLSX.utils.book_new();
    const ws1 = XLSX.utils.aoa_to_sheet(rows1);
    const ws2 = XLSX.utils.aoa_to_sheet(rows2);
    XLSX.utils.book_append_sheet(wb, ws1, 'Data_Siswa_Dapodik');
    XLSX.utils.book_append_sheet(wb, ws2, 'Pelengkap_Buku_Induk');

    const namaFile = isiData
      ? `Data_Siswa_SI_IPIN_${new Date().toISOString().slice(0, 10)}.xlsx`
      : 'Template_Kosong_Siswa_SI_IPIN.xlsx';
    XLSX.writeFile(wb, namaFile);
  }

  function bukaModalImporSiswa() {
    initSiswaProUI();
    if (!isAdmin()) {
      Swal.fire('Akses Ditolak', 'Hanya Admin yang dapat mengimpor data siswa.', 'warning');
      return;
    }
    const form = document.getElementById('formImporSiswaPro');
    if (form) form.reset();
    showModal('modalImporSiswaPro');
  }

  function cariHeaderBaris(aoa) {
    for (let i = 0; i < Math.min(10, aoa.length); i++) {
      const baris = (aoa[i] || []).map(c => str(c).toLowerCase());
      if (baris.some(c => c.includes('nama')) && baris.some(c => c.includes('nisn') || c.includes('nik') || c.includes('nipd'))) {
        return i;
      }
    }
    return 0;
  }

  function ambilKolom(rowObj, kandidat) {
    for (const k of kandidat) {
      for (const key of Object.keys(rowObj)) {
        if (key.toLowerCase().trim() === k.toLowerCase()) {
          const val = str(rowObj[key]);
          if (val) return val;
        }
      }
    }
    return '';
  }

  async function prosesImporExcelSiswa(e) {
    e.preventDefault();
    const db = getDB();
    const file = document.getElementById('sp-file-excel')?.files?.[0];
    if (!db || !file) return;

    const btn = document.getElementById('btn-proses-impor-siswa');
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Memproses...'; }

    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });

      const ws1 = wb.Sheets[wb.SheetNames[0]];
      const aoa1 = XLSX.utils.sheet_to_json(ws1, { header: 1, defval: '' });
      const idxH1 = cariHeaderBaris(aoa1);
      const h1 = (aoa1[idxH1] || []).map(x => str(x));
      const dataUtama = [];

      for (let r = idxH1 + 1; r < aoa1.length; r++) {
        const arr = aoa1[r] || [];
        const obj = {};
        h1.forEach((h, i) => { if (h) obj[h] = arr[i]; });
        const nama = ambilKolom(obj, ['Nama Lengkap', 'Nama', 'Nama Siswa']);
        if (!nama) continue;

        const rawTgl = ambilKolom(obj, ['Tanggal Lahir (YYYY-MM-DD)', 'Tanggal Lahir', 'Tgl Lahir']);
        const item = {
          kelas: ambilKolom(obj, ['Kelas', 'Rombel Saat Ini', 'Rombel']),
          nis: ambilKolom(obj, ['NIS / NIPD', 'NIPD', 'NIS']),
          nisn: ambilKolom(obj, ['NISN']),
          nik: ambilKolom(obj, ['NIK']),
          noKK: ambilKolom(obj, ['No KK', 'Nomor KK']),
          nama: nama,
          jk: ambilKolom(obj, ['JK (L/P)', 'JK', 'Jenis Kelamin']).toUpperCase().startsWith('P') ? 'P' : 'L',
          tempatLahir: ambilKolom(obj, ['Tempat Lahir', 'Tempat']),
          tanggalLahir: parseTanggalKeISO(rawTgl) || rawTgl,
          agama: ambilKolom(obj, ['Agama']) || 'Islam',
          alamat: ambilKolom(obj, ['Alamat']),
          rt: ambilKolom(obj, ['RT']),
          rw: ambilKolom(obj, ['RW']),
          dusun: ambilKolom(obj, ['Dusun']),
          kelurahan: ambilKolom(obj, ['Kelurahan/Desa', 'Kelurahan', 'Desa']),
          kecamatan: ambilKolom(obj, ['Kecamatan']),
          kabupaten: ambilKolom(obj, ['Kabupaten', 'Kabupaten/Kota']),
          kodePos: ambilKolom(obj, ['Kode Pos']),
          jenisTinggal: ambilKolom(obj, ['Jenis Tinggal']),
          transportasi: ambilKolom(obj, ['Alat Transportasi', 'Transportasi']),
          hp: ambilKolom(obj, ['No HP', 'HP', 'Telepon']),
          email: ambilKolom(obj, ['Email', 'E-Mail']),
          skhun: ambilKolom(obj, ['SKHUN']),
          penerimaKPS: ambilKolom(obj, ['Penerima KPS']) || 'Tidak',
          noKPS: ambilKolom(obj, ['No KPS', 'No. KPS']),
          ayahNama: ambilKolom(obj, ['Nama Ayah', 'Ayah']),
          ayahNik: ambilKolom(obj, ['NIK Ayah']),
          ayahTahunLahir: ambilKolom(obj, ['Thn Lahir Ayah', 'Tahun Lahir Ayah']),
          ayahPendidikan: ambilKolom(obj, ['Pendidikan Ayah']),
          ayahPekerjaan: ambilKolom(obj, ['Pekerjaan Ayah']),
          ayahPenghasilan: ambilKolom(obj, ['Penghasilan Ayah']),
          ibuNama: ambilKolom(obj, ['Nama Ibu', 'Ibu']),
          ibuNik: ambilKolom(obj, ['NIK Ibu']),
          ibuTahunLahir: ambilKolom(obj, ['Thn Lahir Ibu', 'Tahun Lahir Ibu']),
          ibuPendidikan: ambilKolom(obj, ['Pendidikan Ibu']),
          ibuPekerjaan: ambilKolom(obj, ['Pekerjaan Ibu']),
          ibuPenghasilan: ambilKolom(obj, ['Penghasilan Ibu']),
          waliNama: ambilKolom(obj, ['Nama Wali']),
          waliNik: ambilKolom(obj, ['NIK Wali']),
          waliTahunLahir: ambilKolom(obj, ['Thn Lahir Wali', 'Tahun Lahir Wali']),
          waliPendidikan: ambilKolom(obj, ['Pendidikan Wali']),
          waliPekerjaan: ambilKolom(obj, ['Pekerjaan Wali']),
          waliPenghasilan: ambilKolom(obj, ['Penghasilan Wali']),
          noPesertaUN: ambilKolom(obj, ['No Peserta UN', 'No Peserta Ujian Nasional']),
          noIjazahAsal: ambilKolom(obj, ['No Ijazah', 'No Seri Ijazah']),
          penerimaKIP: ambilKolom(obj, ['Penerima KIP']) || 'Tidak',
          noKIP: ambilKolom(obj, ['Nomor KIP', 'No KIP']),
          namaKIP: ambilKolom(obj, ['Nama di KIP']),
          noKKS: ambilKolom(obj, ['Nomor KKS', 'No KKS']),
          noAktaLahir: ambilKolom(obj, ['No Reg Akta Lahir', 'No Registrasi Akta Lahir']),
          bank: ambilKolom(obj, ['Bank']),
          noRekening: ambilKolom(obj, ['No Rekening', 'Nomor Rekening Bank']),
          atasNamaRekening: ambilKolom(obj, ['Rekening Atas Nama']),
          layakPIP: ambilKolom(obj, ['Layak PIP', 'Layak PIP (usulan dari sekolah)']) || 'Tidak',
          alasanPIP: ambilKolom(obj, ['Alasan Layak PIP']),
          kebutuhanKhusus: ambilKolom(obj, ['Kebutuhan Khusus']),
          sekolahAsal: ambilKolom(obj, ['Sekolah Asal']),
          anakKe: ambilKolom(obj, ['Anak Ke', 'Anak ke-berapa']),
          lintang: ambilKolom(obj, ['Lintang']),
          bujur: ambilKolom(obj, ['Bujur']),
          beratBadan: ambilKolom(obj, ['Berat Badan']),
          tinggiBadan: ambilKolom(obj, ['Tinggi Badan']),
          lingkarKepala: ambilKolom(obj, ['Lingkar Kepala']),
          jmlSdrKandung: ambilKolom(obj, ['Jml Sdr Kandung', 'Jml. Saudara Kandung']),
          jarakSekolah: ambilKolom(obj, ['Jarak Sekolah (km)', 'Jarak Rumah ke Sekolah (KM)']),
          status: ambilKolom(obj, ['Status']) || 'SMP'
        };
        item.tempat = item.tempatLahir;
        item.tgl = item.tanggalLahir;
        item.ortu = item.ayahNama || item.ibuNama || item.waliNama || '';
        dataUtama.push(item);
      }

      if (wb.SheetNames.length > 1) {
        const ws2 = wb.Sheets[wb.SheetNames[1]];
        const rows2 = XLSX.utils.sheet_to_json(ws2, { defval: '' });
        const map2 = new Map();
        rows2.forEach(r => {
          const k = `${normKey(r['NISN'])}|${normKey(r['NIK'])}`;
          if (k !== '|') map2.set(k, r);
        });
        dataUtama.forEach(item => {
          const r2 = map2.get(`${normKey(item.nisn)}|${normKey(item.nik)}`);
          if (!r2) return;
          Object.assign(item, {
            namaPanggilan: str(r2['Nama Panggilan']),
            kewarganegaraan: str(r2['Kewarganegaraan']) || 'WNI',
            bahasa: str(r2['Bahasa Sehari-hari']),
            jmlSdrTiri: str(r2['Jml Sdr Tiri']),
            jmlSdrAngkat: str(r2['Jml Sdr Angkat']),
            statusYatim: str(r2['Status Yatim/Piatu']),
            golDarah: str(r2['Golongan Darah']),
            riwayatPenyakit: str(r2['Riwayat Penyakit']),
            kelainanJasmani: str(r2['Kelainan Jasmani']),
            lamaBelajarAsal: str(r2['Lama Belajar Asal']),
            diterimaDiKelas: str(r2['Diterima Di Kelas']),
            tanggalDiterima: parseTanggalKeISO(r2['Tanggal Diterima (YYYY-MM-DD)']) || str(r2['Tanggal Diterima (YYYY-MM-DD)']),
            pindahanDari: str(r2['Pindahan Dari']),
            alasanPindah: str(r2['Alasan Pindah']),
            ayahTempatLahir: str(r2['Tempat Lahir Ayah']),
            ayahStatusHidup: str(r2['Status Hidup Ayah']),
            ayahAlamat: str(r2['Alamat Ayah']),
            ayahHp: str(r2['HP Ayah']),
            ibuTempatLahir: str(r2['Tempat Lahir Ibu']),
            ibuStatusHidup: str(r2['Status Hidup Ibu']),
            ibuAlamat: str(r2['Alamat Ibu']),
            ibuHp: str(r2['HP Ibu']),
            waliHubungan: str(r2['Hubungan Wali']),
            waliAlamat: str(r2['Alamat Wali']),
            waliHp: str(r2['HP Wali']),
            hobi: str(r2['Hobi']),
            citaCita: str(r2['Cita-Cita']),
            gemarKesenian: str(r2['Kesenian']),
            gemarOlahraga: str(r2['Olahraga']),
            gemarOrganisasi: str(r2['Organisasi']),
            gemarLain: str(r2['Kegemaran Lain'])
          });
        });
      }

      if (!dataUtama.length) {
        Swal.fire('File Kosong', 'Tidak ditemukan baris data siswa pada file Excel.', 'warning');
        return;
      }

      const colRef = db.collection(getColSiswa());
      let jmlUpdate = 0;
      let jmlBaru = 0;

      for (let i = 0; i < dataUtama.length; i += 400) {
        const batch = db.batch();
        const slice = dataUtama.slice(i, i + 400);
        slice.forEach(item => {
          const cocok = cariSiswaCocokNisnNik(item.nisn, item.nik, '');
          item.updatedAt = Date.now();
          if (cocok) {
            batch.set(colRef.doc(cocok._id), item, { merge: true });
            jmlUpdate++;
          } else {
            item.createdAt = Date.now();
            batch.set(colRef.doc(), item);
            jmlBaru++;
          }
        });
        await batch.commit();
      }

      hideModal('modalImporSiswaPro');
      await loadDataSiswa();
      Swal.fire(
        'Impor Berhasil',
        `Selesai memproses ${dataUtama.length} baris:\n• ${jmlUpdate} data diperbarui (NISN & NIK cocok)\n• ${jmlBaru} data baru ditambahkan (NISN/NIK berbeda).`,
        'success'
      );
    } catch (err) {
      console.error('[prosesImporExcelSiswa]', err);
      Swal.fire('Gagal Impor', err.message || String(err), 'error');
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-upload me-1"></i> Mulai Impor'; }
    }
  }

  // ==========================================================================
  // 8. EKSPOR GLOBAL AGAR TERHUBUNG LANGSUNG KE SIDEBAR & MENU HTML
  // ==========================================================================
  global.loadDataSiswa = loadDataSiswa;
  global.bukaModalSiswa = bukaModalSiswa;
  global.editSiswa = editSiswa;
  global.hapusSiswa = hapusSiswa;
  global.lihatProfilSiswa = lihatProfilSiswa;
  global.downloadTemplateSiswa = downloadTemplateSiswa;
  global.bukaModalImporSiswa = bukaModalImporSiswa;
  global.prosesImporExcelSiswa = prosesImporExcelSiswa;
  global.simpanSiswaPro = simpanSiswaPro;
  global.filterTabelSiswa = filterTabelSiswa;
  global.resetFilterSiswa = resetFilterSiswa;
  global.ubahLimitTabelSiswa = ubahLimitTabelSiswa;
  global.pindahHalamanSiswa = pindahHalamanSiswa;
  global.ubahFormatHurufGlobal = ubahFormatHurufGlobal;
  global.ubahFormatHurufTabel = ubahFormatHurufGlobal;
  global.terapkanFormatForm = ubahFormatHurufGlobal;
  global.hapusFotoFormSiswa = hapusFotoFormSiswa;

// ==========================================================================
  // 9. SINKRON TEMA TERANG (ORIGINAL) & TEMA RAMADHAN (body.siipin-theme-ramadhan)
  //    (Aman: tidak memengaruhi tampilan cetak Buku Induk F4 di jendela baru)
  // ==========================================================================
  function injectTemaSiswa() {
    ['style-siswa-tema-v1', 'style-siswa-tema-v2'].forEach(id => {
      const oldTema = document.getElementById(id);
      if (oldTema) oldTema.remove();
    });

    const R = ':is(body.siipin-theme-ramadhan, html.siipin-theme-ramadhan)';

    const st = document.createElement('style');
    st.id = 'style-siswa-tema-v2';
    st.textContent = `
      /* ========== TEMA TERANG (ORIGINAL SI IPIN - SINKRON MODUL TENDIK) ========== */
      body:not(.siipin-theme-ramadhan) #page-siswa .sp-hero {
        position: relative;
        overflow: hidden;
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #0284c7 100%) !important;
        color: #ffffff !important;
        box-shadow: 0 12px 30px rgba(30, 58, 138, 0.20) !important;
      }
      body:not(.siipin-theme-ramadhan) #page-siswa .sp-hero::before {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background: radial-gradient(circle at calc(100% - 80px) 10%, rgba(56, 189, 248, 0.30), rgba(56, 189, 248, 0) 45%);
        pointer-events: none;
      }
      body:not(.siipin-theme-ramadhan) #page-siswa .sp-hero > * {
        position: relative;
        z-index: 1;
      }
      body:not(.siipin-theme-ramadhan) #page-siswa .sp-hero-icon {
        background: rgba(255, 255, 255, 0.16) !important;
        border: 1px solid rgba(255, 255, 255, 0.22);
        color: #ffffff !important;
      }
      body:not(.siipin-theme-ramadhan) #page-siswa .sp-card {
        background: #ffffff !important;
        border: 1px solid #e2e8f0 !important;
        box-shadow: 0 10px 28px rgba(15, 23, 42, 0.05) !important;
      }
      body:not(.siipin-theme-ramadhan) #tabelSiswa thead th {
        background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%) !important;
        color: #f8fafc !important;
        border-bottom: none !important;
      }
      body:not(.siipin-theme-ramadhan) #tabelSiswa thead th:first-child {
        border-top-left-radius: 10px;
      }
      body:not(.siipin-theme-ramadhan) #tabelSiswa thead th:last-child {
        border-top-right-radius: 10px;
      }
      body:not(.siipin-theme-ramadhan) #tabelSiswa tbody tr:hover > * {
        background-color: #f8fafc !important;
      }

      /* ========== SINKRON TEMA RAMADHAN GLOBAL (EMERALD & GOLD) ========== */
      ${R} #page-siswa .sp-hero {
        position: relative;
        overflow: hidden;
        background: linear-gradient(128deg, #022c22 0%, #065f46 52%, #0f766e 100%) !important;
        color: #ffffff !important;
        border: 1px solid rgba(212, 175, 55, 0.48) !important;
        box-shadow: 0 12px 30px rgba(6, 78, 59, 0.28) !important;
      }
      ${R} #page-siswa .sp-hero::before {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background: radial-gradient(circle at calc(100% - 80px) 10%, rgba(250, 204, 21, 0.28), rgba(250, 204, 21, 0) 45%) !important;
        pointer-events: none;
      }
      ${R} #page-siswa .sp-hero > * {
        position: relative;
        z-index: 1;
      }
      ${R} #page-siswa .sp-hero .small {
        color: #fef3c7 !important;
        opacity: 0.94 !important;
      }
      ${R} #page-siswa .sp-hero-icon {
        background: rgba(212, 175, 55, 0.18) !important;
        border: 1px solid rgba(250, 204, 21, 0.42) !important;
        color: #fef08a !important;
      }
      ${R} #page-siswa .sp-hero .btn-light {
        background: #fffdf5 !important;
        border: 1px solid rgba(250, 204, 21, 0.65) !important;
        color: #065f46 !important;
      }
      ${R} #page-siswa .sp-hero .btn-light:hover {
        background: #fef9c3 !important;
        color: #022c22 !important;
      }
      ${R} #banner-readonly-siswa {
        background: #ecfdf5 !important;
        border: 1px solid rgba(16, 185, 129, 0.35) !important;
        border-left: 4px solid #d4af37 !important;
        color: #065f46 !important;
      }
      ${R} #page-siswa .sp-card {
        background: #ffffff !important;
        border: 1px solid rgba(16, 185, 129, 0.25) !important;
        box-shadow: 0 10px 28px rgba(6, 78, 59, 0.08) !important;
      }
      ${R} #page-siswa .form-control:focus,
      ${R} #page-siswa .form-select:focus,
      ${R} #modalSiswaPro .form-control:focus,
      ${R} #modalSiswaPro .form-select:focus,
      ${R} #modalImporSiswaPro .form-control:focus {
        border-color: #059669 !important;
        box-shadow: 0 0 0 0.2rem rgba(5, 150, 105, 0.18) !important;
      }
      ${R} #tabelSiswa thead th {
        background: linear-gradient(180deg, #064e3b 0%, #022c22 100%) !important;
        color: #fef9c3 !important;
        border-bottom: 2px solid rgba(212, 175, 55, 0.50) !important;
      }
      ${R} #tabelSiswa thead th:first-child {
        border-top-left-radius: 10px;
      }
      ${R} #tabelSiswa thead th:last-child {
        border-top-right-radius: 10px;
      }
      ${R} #tabelSiswa tbody tr:hover > * {
        background-color: #ecfdf5 !important;
      }
      ${R} #page-siswa .btn-outline-primary {
        color: #047857 !important;
        border-color: #059669 !important;
      }
      ${R} #page-siswa .btn-outline-primary:hover {
        background-color: #047857 !important;
        border-color: #047857 !important;
        color: #ffffff !important;
      }
      ${R} #page-siswa .sp-pagination .page-link {
        color: #065f46 !important;
        border-color: #a7f3d0 !important;
      }
      ${R} #page-siswa .sp-pagination .page-item.active .page-link {
        background: linear-gradient(135deg, #065f46, #047857) !important;
        border-color: #065f46 !important;
        color: #fef9c3 !important;
      }

      /* Modal Tambah/Edit, Profil & Impor - Tema Ramadhan */
      ${R} #modalSiswaPro .modal-content,
      ${R} #modalProfilSiswaPro .modal-content,
      ${R} #modalImporSiswaPro .modal-content {
        border: 1px solid rgba(212, 175, 55, 0.45) !important;
      }
      ${R} #modalSiswaPro .modal-header,
      ${R} #modalProfilSiswaPro .modal-header,
      ${R} #modalImporSiswaPro .modal-header {
        background: linear-gradient(128deg, #022c22 0%, #065f46 58%, #0f766e 100%) !important;
        color: #ffffff !important;
        border-bottom: 1px solid rgba(212, 175, 55, 0.45) !important;
      }
      ${R} #modalSiswaPro .modal-header .small {
        color: #fef3c7 !important;
      }
      ${R} #modalSiswaPro .text-primary,
      ${R} #modalProfilSiswaPro .text-primary {
        color: #047857 !important;
      }
      ${R} #sp-form-case-group .btn-outline-primary,
      ${R} #sp-profil-case-group .btn-outline-primary {
        color: #065f46 !important;
        border-color: #059669 !important;
      }
      ${R} #sp-form-case-group .btn-primary,
      ${R} #sp-profil-case-group .btn-primary {
        background: linear-gradient(135deg, #065f46, #047857) !important;
        border-color: #065f46 !important;
        color: #fef9c3 !important;
      }
      ${R} #modalSiswaPro .sp-tabs-bar {
        background: #ffffff !important;
        border-bottom-color: rgba(16, 185, 129, 0.25) !important;
      }
      ${R} #modalSiswaPro .sp-tabs-bar .nav-link {
        background: #f0fdf4 !important;
        color: #065f46 !important;
        border-color: #a7f3d0 !important;
      }
      ${R} #modalSiswaPro .sp-tabs-bar .nav-link.active {
        background: linear-gradient(135deg, #065f46, #047857) !important;
        color: #fef9c3 !important;
        border-color: #065f46 !important;
      }
      ${R} #modalSiswaPro .modal-body,
      ${R} #modalProfilSiswaPro .modal-body {
        background: #f0fdf4 !important;
      }
      ${R} #modalSiswaPro .sp-sec-box {
        background: #ffffff !important;
        border-color: rgba(16, 185, 129, 0.25) !important;
      }
      ${R} #modalSiswaPro .sp-sec-title {
        color: #065f46 !important;
        background: #ecfdf5 !important;
        border-left: 4px solid #047857 !important;
        border-bottom: none !important;
        padding: 7px 11px !important;
        border-radius: 8px;
      }
      ${R} #modalSiswaPro .sp-foto-frame {
        background: #f0fdf4 !important;
        border-color: #6ee7b7 !important;
        color: #065f46 !important;
      }
      ${R} #modalSiswaPro .form-check-input:checked {
        background-color: #047857 !important;
        border-color: #047857 !important;
      }
      ${R} #btn-simpan-siswa-pro,
      ${R} #btn-cetak-profil-siswa,
      ${R} #btn-proses-impor-siswa {
        background: linear-gradient(135deg, #065f46, #047857) !important;
        border-color: #065f46 !important;
        color: #fef9c3 !important;
      }
      ${R} #modalImporSiswaPro .alert-info {
        background: #ecfdf5 !important;
        border: 1px solid #a7f3d0 !important;
        border-left: 4px solid #d4af37 !important;
        color: #065f46 !important;
      }
      ${R} #modalProfilSiswaPro .bi-sheet {
        border-color: rgba(16, 185, 129, 0.32) !important;
      }
      ${R} #modalProfilSiswaPro .bi-header {
        border-bottom-color: #065f46 !important;
      }
      ${R} #modalProfilSiswaPro .bi-subtitle {
        color: #047857 !important;
      }
      ${R} #modalProfilSiswaPro .bi-photo-box {
        border-color: #065f46 !important;
      }
      ${R} #modalProfilSiswaPro .bi-sec-head {
        background: linear-gradient(90deg, #022c22 0%, #065f46 60%, #0f766e 100%) !important;
        color: #fef9c3 !important;
        border-left: 3px solid #d4af37;
      }
      ${R} #modalProfilSiswaPro .bi-lamp-box {
        background: #f0fdf4 !important;
        border-color: #a7f3d0 !important;
      }
    `;
    document.head.appendChild(st);
  }

  if (document.head) {
    injectTemaSiswa();
  } else {
    document.addEventListener('DOMContentLoaded', injectTemaSiswa);
  }
  
})(window);