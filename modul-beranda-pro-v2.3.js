/**
 * ============================================================================
 * SI IPIN - MODUL BERANDA PRO v3.4 (Desktop Unified)
 * + SISTEM TEMA GLOBAL (Terang Original & Tema Ramadhan Elegan)
 *   - Pengaturan tema khusus Admin di Beranda Admin
 *   - Sinkron otomatis real-time ke semua user via Firestore
 *   - Otomatis berlaku di semua halaman aplikasi tanpa mengubah isi halaman
 * ============================================================================
 */
(function (global) {
  'use strict';

  const DEFAULT_SEKOLAH = {
    namaSekolah: 'UPT SATUAN PENDIDIKAN SMPN 3 NGULING',
    tahunPelajaran: '2026/2027',
    semester: 'Ganjil',
    statusKepalaSekolah: 'Definitif',
    labelKepalaSekolah: 'Kepala Sekolah',
    namaKepalaSekolah: '-',
    nipKepalaSekolah: '-'
  };

  const NAMA_BULAN = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  const MOTIVASI_HARIAN = [
    { teks: 'Pendidikan adalah senjata paling ampuh yang dapat kamu gunakan untuk mengubah dunia.', tokoh: 'Nelson Mandela' },
    { teks: 'Langkah kecil yang konsisten setiap hari akan membawamu pada pencapaian besar.', tokoh: 'SI IPIN' },
    { teks: 'Ilmu yang diamalkan adalah cahaya bagi diri sendiri dan manfaat bagi sesama.', tokoh: 'Pepatah Pendidikan' },
    { teks: 'Jangan takut salah saat belajar, karena dari sanalah pemahaman sejati bertumbuh.', tokoh: 'SI IPIN' },
    { teks: 'Disiplin hari ini adalah kunci kebebasan dan kesuksesan di masa depan.', tokoh: 'SI IPIN' },
    { teks: 'Keberhasilan bukan milik orang yang pintar semata, melainkan milik mereka yang tekun berusaha.', tokoh: 'B.J. Habibie' },
    { teks: 'Hormati gurumu, sayangi temanmu, dan jaga selalu semangat belajarmu.', tokoh: 'SI IPIN' }
  ];

  const AGE_BUCKETS_SISWA = [
    { key: 'u11', label: '11 Th ke bawah' },
    { key: 'u12', label: '12 Tahun' },
    { key: 'u13', label: '13 Tahun' },
    { key: 'u14', label: '14 Tahun' },
    { key: 'u15', label: '15 Tahun' },
    { key: 'u16', label: '16 Tahun' },
    { key: 'u17', label: '17 Tahun' },
    { key: 'u18', label: '18 Th ke atas' }
  ];

  const URUTAN_GOL_PNS = [
    'I/a', 'I/b', 'I/c', 'I/d',
    'II/a', 'II/b', 'II/c', 'II/d',
    'III/a', 'III/b', 'III/c', 'III/d',
    'IV/a', 'IV/b', 'IV/c', 'IV/d', 'IV/e'
  ];

  const URUTAN_GOL_PPPK = [
    'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII',
    'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII'
  ];

  const JENJANG_PENDIDIKAN = [
    { key: 'sd',   short: 'SD',   label: 'SD / Sederajat',   rank: 1 },
    { key: 'smp',  short: 'SMP',  label: 'SMP / Sederajat',  rank: 2 },
    { key: 'slta', short: 'SLTA', label: 'SLTA / Sederajat', rank: 3 },
    { key: 'd1',   short: 'D1',   label: 'D1',               rank: 4 },
    { key: 'd2',   short: 'D2',   label: 'D2',               rank: 5 },
    { key: 'd3',   short: 'D3',   label: 'D3',               rank: 6 },
    { key: 'd4',   short: 'D4',   label: 'D4',               rank: 7 },
    { key: 's1',   short: 'S1',   label: 'S1',               rank: 8 },
    { key: 's2',   short: 'S2',   label: 'S2',               rank: 9 },
    { key: 's3',   short: 'S3',   label: 'S3',               rank: 10 }
  ];

  const STORAGE_KEY_USIA_PEG = 'siipin_beranda_interval_usia_peg_v1';
  const STORAGE_KEY_MK_PEG = 'siipin_beranda_interval_mk_peg_v1';
  const STORAGE_KEY_TEMA = 'siipin_global_theme_v1';

  const DEFAULT_INTERVAL_USIA_PEG = [
    { id: 'u1', label: '< 20', min: null, max: 19 },
    { id: 'u2', label: '20 - 29', min: 20, max: 29 },
    { id: 'u3', label: '30 - 39', min: 30, max: 39 },
    { id: 'u4', label: '40 - 49', min: 40, max: 49 },
    { id: 'u5', label: '50 - 59', min: 50, max: 59 },
    { id: 'u6', label: '> 59', min: 60, max: null }
  ];

  const DEFAULT_INTERVAL_MK_PEG = [
    { id: 'm1', label: '< 5', min: null, max: 4 },
    { id: 'm2', label: '5 - 9', min: 5, max: 9 },
    { id: 'm3', label: '10 - 14', min: 10, max: 14 },
    { id: 'm4', label: '15 - 19', min: 15, max: 19 },
    { id: 'm5', label: '20 - 24', min: 20, max: 24 },
    { id: 'm6', label: '> 24', min: 25, max: null }
  ];

  let chartInstances = {};
  let clockTimer = null;
  let temaUnsubscribe = null;
  let temaSyncStarted = false;

  let state = {
    sekolah: Object.assign({}, DEFAULT_SEKOLAH),
    user: null,
    siswaList: [],
    guruList: [],
    tendikList: [],
    rekap: null,
    rekapPegawai: null,
    tabSiswa: 'jumlah',            // 'jumlah' | 'usia' | 'asal'
    tabPegawai: 'golongan',        // 'golongan' | 'usia_peg' | 'mk_peg' | 'pendidikan'
    subTabPendidikan: 'guru',      // 'guru' | 'tendik'
    filterTingkat: 'all',
    filterUsiaStatus: 'all',
    filterAsalTingkat: 'all',
    filterGolStatus: 'all',
    intervalUsiaPeg: [],
    intervalMkPeg: [],
    modalIntervalMode: null,
    modalIntervalDraft: [],
    tema: 'terang'                 // 'terang' | 'ramadhan'
  };

  // ==========================================================================
  // 1. HELPER UMUM, STATUS, KELAS, SEKOLAH ASAL, USIA, MASA KERJA & PENDIDIKAN
  // ==========================================================================
  function getDB() {
    if (global.SIIPIN_DB) return global.SIIPIN_DB;
    if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) {
      return firebase.firestore();
    }
    return null;
  }

  function getCols() {
    const c = global.SIIPIN_COL || {};
    return {
      SISWA: c.SISWA || 'siswa',
      GURU: c.GURU || 'guru',
      TENDIK: c.TENDIK || 'tendik',
      AKUN: c.AKUN || 'akun'
    };
  }

  function str(v) {
    return (v === undefined || v === null) ? '' : String(v).trim();
  }

  function numInt(v) {
    const n = parseInt(v, 10);
    return isNaN(n) ? 0 : n;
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

  function cloneArray(arr) {
    return JSON.parse(JSON.stringify(arr));
  }

  function isElemenTampak(el) {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    if (el.classList.contains('d-none') || el.hidden) return false;
    return true;
  }

  function getPageBerandaEl() {
    return (
      document.getElementById('page-beranda') ||
      document.getElementById('page-dashboard') ||
      document.getElementById('page-home')
    );
  }

  // Wadah khusus Beranda Pro (sembunyikan blok beranda lama & blok mobile jika masih ada di HTML)
  function getBerandaProRoot() {
    const pageBeranda = getPageBerandaEl();
    if (!pageBeranda) return null;

    ['beranda-desktop', 'beranda-mobile', 'collapseStats'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.setProperty('display', 'none', 'important');
    });
    pageBeranda.querySelectorAll('.toggle-statistik-mobile').forEach(el => {
      el.style.setProperty('display', 'none', 'important');
    });

    let root = document.getElementById('beranda-pro-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'beranda-pro-root';
      pageBeranda.appendChild(root);
    }
    return root;
  }

  function getSapaanWaktu() {
    const jam = new Date().getHours();
    if (jam >= 4 && jam < 11) return 'Selamat Pagi';
    if (jam >= 11 && jam < 15) return 'Selamat Siang';
    if (jam >= 15 && jam < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  }

  function formatTanggalLengkap(dObj) {
    const d = dObj || new Date();
    return `${NAMA_HARI[d.getDay()]}, ${d.getDate()} ${NAMA_BULAN[d.getMonth()]} ${d.getFullYear()}`;
  }

  function formatTglIndo(val) {
    const dt = parseTanggal(val);
    if (!dt) return str(val) || '-';
    return `${dt.getDate()} ${NAMA_BULAN[dt.getMonth()]} ${dt.getFullYear()}`;
  }

  function persen(bagian, total) {
    if (!total) return '0%';
    return ((bagian / total) * 100).toFixed(1).replace(/\.0$/, '') + '%';
  }

  function fmtNum(n) {
    return n > 0 ? String(n) : '<span class="bp2-num-zero">0</span>';
  }

  function isPerempuan(val) {
    const s = str(val).toUpperCase();
    return s === 'P' || s.startsWith('PEREMPUAN') || s.startsWith('WANITA') || s.startsWith('P');
  }

  function formatLabelKepalaSekolah(statusRaw) {
    const s = str(statusRaw);
    const low = s.toLowerCase();
    if (!low || low.includes('definitif')) return 'Kepala Sekolah';
    if (low.includes('plt') || low.includes('pelaksana tugas')) return 'Plt. Kepala Sekolah';
    if (low.includes('plh') || low.includes('pelaksana harian')) return 'Plh. Kepala Sekolah';
    if (/\bpj\.?\b/.test(low) || low.includes('penjabat')) return 'Pj. Kepala Sekolah';
    if (low.includes('kepala sekolah')) return s;
    return 'Kepala Sekolah';
  }

  function ambilFieldStatus(siswa) {
    if (!siswa || typeof siswa !== 'object') return str(siswa);
    const prioritas = [
      'status', 'Status', 'STATUS',
      'statusSiswa', 'StatusSiswa', 'status_siswa',
      'Status siswa (SMP/Pondok)', 'statusPesertaDidik',
      'jenisSiswa', 'jenis_siswa', 'kategori', 'kategoriSiswa'
    ];
    for (let i = 0; i < prioritas.length; i++) {
      const val = str(siswa[prioritas[i]]);
      if (val) return val;
    }
    const keys = Object.keys(siswa);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const kl = k.toLowerCase();
      if (
        kl.includes('status') &&
        !/(keluarga|anak|ayah|ibu|wali|nikah|kawin|pegawai|keaktifan|aktif|pip|kip|kps|kks)/.test(kl)
      ) {
        const val = str(siswa[k]);
        if (val) return val;
      }
    }
    return '';
  }

  function cekTeksPondok(val) {
    if (val === true || val === 1) return true;
    const s = str(val).toLowerCase();
    if (!s) return false;
    if (/(non|bukan|tidak)[\s_-]*(pondok|santri|pesantren|mondok)/.test(s)) return false;
    return /(pondok|santri|pesantren|mondok|asrama|boarding|\bpdk\b)/.test(s);
  }

  function cekTeksSmpEksplisit(val) {
    const s = str(val).toLowerCase();
    if (!s) return false;
    if (cekTeksPondok(s)) return false;
    return /(smp|reguler|umum|pulang\s*pergi|\bpp\b)/.test(s) ||
           /(non|bukan|tidak)[\s_-]*(pondok|santri|pesantren|mondok)/.test(s);
  }

  function isStatusPondok(siswa) {
    if (!siswa) return false;
    if (typeof siswa !== 'object') return cekTeksPondok(siswa);

    const stUtama = ambilFieldStatus(siswa);
    if (stUtama) {
      if (cekTeksPondok(stUtama)) return true;
      if (cekTeksSmpEksplisit(stUtama)) return false;
    }

    const flagKeys = ['isPondok', 'pondok', 'statusPondok', 'status_pondok', 'mondok'];
    for (let i = 0; i < flagKeys.length; i++) {
      const fv = siswa[flagKeys[i]];
      if (fv === true || fv === 1) return true;
      const fs = str(fv).toLowerCase();
      if (['ya', 'yes', 'true', '1', 'y', 'mondok', 'pondok'].includes(fs)) return true;
      if (cekTeksPondok(fs)) return true;
    }

    const tinggalVals = [siswa.jenisTinggal, siswa.jenis_tinggal, siswa.tempatTinggal, siswa.asrama];
    for (let i = 0; i < tinggalVals.length; i++) {
      if (cekTeksPondok(tinggalVals[i])) return true;
    }
    return false;
  }

  function isStatusNonAktif(siswa) {
    if (!siswa) return false;
    const cekTeks = raw => {
      const s = str(raw).toLowerCase();
      if (!s) return false;
      if (cekTeksPondok(s)) return false;
      return /\b(lulus|pindah|keluar|mutasi|alumni|non[\s_-]*aktif|drop\s*out|do)\b/.test(s);
    };

    if (typeof siswa !== 'object') return cekTeks(siswa);
    if (cekTeks(siswa.statusAktif) || cekTeks(siswa.keaktifan) || cekTeks(siswa.statusKeaktifan)) {
      return true;
    }
    return cekTeks(ambilFieldStatus(siswa));
  }

  function ambilFieldSekolahAsal(siswa) {
    if (!siswa || typeof siswa !== 'object') return '';
    const keys = [
      'sekolahAsal', 'asalSekolah', 'sekolah_asal', 'asal_sekolah',
      'Sekolah Asal', 'sdAsal', 'namaSekolahAsal', 'asalSd', 'asal_sd',
      'jenjangAsal', 'asalPendidikan'
    ];
    for (let i = 0; i < keys.length; i++) {
      const v = str(siswa[keys[i]]);
      if (v) return v;
    }
    return '';
  }

  function klasifikasiSekolahAsal(raw) {
    const s = str(raw);
    if (!s || s === '-' || s === '--') return 'belum';
    if (/paket\s*a|pkbm|kejar\s*paket|kesetaraan/i.test(s)) return 'paket_a';
    if (/(^|[\s\W])(mi|min|mis|minu)($|[\s\W])|madrasah\s*ibtidaiyah/i.test(s)) return 'mi';
    if (/(^|[\s\W])(sd|sdn|sds|sdi|sdit|sdk|sdm)($|[\s\W])|sekolah\s*dasar/i.test(s)) return 'sd';
    return 'lainnya';
  }

  function parseKelasInfo(kelasRaw) {
    const clean = str(kelasRaw).toUpperCase().replace(/^KELAS\s+/i, '').trim();
    if (!clean) return { tingkatNum: 999, tingkatLabel: 'LAINNYA', rombel: 'ZZZ', namaKelas: 'BELUM DIATUR' };

    const romanToNum = {
      'I': 1, 'II': 2, 'III': 3, 'IV': 4, 'V': 5, 'VI': 6,
      'VII': 7, 'VIII': 8, 'IX': 9, 'X': 10, 'XI': 11, 'XII': 12
    };
    const numToRoman = {
      1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI',
      7: 'VII', 8: 'VIII', 9: 'IX', 10: 'X', 11: 'XI', 12: 'XII'
    };

    const mRom = clean.match(/^(XII|XI|X|IX|VIII|VII|VI|V|IV|III|II|I)[\s\-_.]*(.*)$/);
    if (mRom && romanToNum[mRom[1]]) {
      const rbl = str(mRom[2]);
      return {
        tingkatNum: romanToNum[mRom[1]],
        tingkatLabel: mRom[1],
        rombel: rbl,
        namaKelas: rbl ? `${mRom[1]} ${rbl}` : mRom[1]
      };
    }

    const mNum = clean.match(/^(\d+)[\s\-_.]*(.*)$/);
    if (mNum) {
      const t = parseInt(mNum[1], 10);
      const tRom = numToRoman[t] || String(t);
      const rbl = str(mNum[2]);
      return {
        tingkatNum: t,
        tingkatLabel: tRom,
        rombel: rbl,
        namaKelas: rbl ? `${tRom} ${rbl}` : tRom
      };
    }

    return { tingkatNum: 500, tingkatLabel: 'LAINNYA', rombel: clean, namaKelas: clean };
  }

  function bandingKelas(a, b) {
    const ka = parseKelasInfo(a);
    const kb = parseKelasInfo(b);
    if (ka.tingkatNum !== kb.tingkatNum) return ka.tingkatNum - kb.tingkatNum;
    return ka.rombel.localeCompare(kb.rombel, 'id', { numeric: true, sensitivity: 'base' });
  }

  function parseTanggal(val) {
    if (!val) return null;
    if (typeof val === 'object' && typeof val.toDate === 'function') {
      const d = val.toDate();
      return isNaN(d.getTime()) ? null : d;
    }
    if (val instanceof Date) return isNaN(val.getTime()) ? null : val;
    if (typeof val === 'number' && val > 10000 && val < 80000) {
      const d = new Date(Date.UTC(1899, 11, 30) + val * 86400000);
      return isNaN(d.getTime()) ? null : d;
    }
    const s = str(val);
    if (!s) return null;

    let m = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
    if (m) {
      const d = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
      return isNaN(d.getTime()) ? null : d;
    }
    m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (m) {
      const d = new Date(parseInt(m[3], 10), parseInt(m[2], 10) - 1, parseInt(m[1], 10));
      return isNaN(d.getTime()) ? null : d;
    }
    const parts = s.split(/\s+/);
    if (parts.length === 3) {
      const blnIdx = NAMA_BULAN.findIndex(b => b.toLowerCase() === parts[1].toLowerCase());
      if (blnIdx !== -1) {
        const d = new Date(parseInt(parts[2], 10), blnIdx, parseInt(parts[0], 10));
        return isNaN(d.getTime()) ? null : d;
      }
    }
    const fallback = new Date(s);
    return isNaN(fallback.getTime()) ? null : fallback;
  }

  function hitungUsiaTahun(birthDate, refDate) {
    if (!birthDate) return null;
    const ref = refDate || new Date();
    let age = ref.getFullYear() - birthDate.getFullYear();
    const mDiff = ref.getMonth() - birthDate.getMonth();
    if (mDiff < 0 || (mDiff === 0 && ref.getDate() < birthDate.getDate())) {
      age--;
    }
    return age >= 0 ? age : null;
  }

  function getAgeBucketKeySiswa(age) {
    if (age === null || age === undefined || isNaN(age) || age < 0) return 'unknown';
    if (age <= 11) return 'u11';
    if (age === 12) return 'u12';
    if (age === 13) return 'u13';
    if (age === 14) return 'u14';
    if (age === 15) return 'u15';
    if (age === 16) return 'u16';
    if (age === 17) return 'u17';
    return 'u18';
  }

  function normalisasiStatusPegawai(peg) {
    const raw = str(peg.status || peg.statusKepegawaian || peg.status_kepegawaian || peg.kepegawaian).toUpperCase();
    if (!raw) return 'LAINNYA';
    if (/\b(PPPK|P3K)\b/.test(raw) || raw.includes('PPPK') || raw.includes('P3K')) return 'PPPK';
    if (/\b(PNS|CPNS)\b/.test(raw) || raw.includes('PNS')) return 'PNS';
    if (/\b(THL|HONOR|HONORER|GTT|PTT|NON[\s-]*ASN|KONTRAK)\b/.test(raw) || raw.includes('THL')) return 'THL';
    return 'LAINNYA';
  }

  function normalisasiGolonganPegawai(peg, statusKat) {
    const raw = str(peg.golru || peg.golongan || peg.gol || peg.pangkatGolongan || peg.golonganRuang);
    if (statusKat === 'THL') return 'THL';
    if (!raw || raw === '-' || raw === '--') return '';

    const up = raw.toUpperCase().replace(/\s+/g, '');
    if (statusKat === 'PNS') {
      const mPns = up.match(/(IV|III|II|I)\/?([A-E])/);
      if (mPns) return `${mPns[1]}/${mPns[2].toLowerCase()}`;
      return raw;
    }
    if (statusKat === 'PPPK') {
      const cleaned = raw.toUpperCase().replace(/^GOLONGAN\s*/i, '').replace(/^GOL\.?\s*/i, '').trim();
      const mRom = cleaned.match(/\b(XVII|XVI|XV|XIV|XIII|XII|XI|X|IX|VIII|VII|VI|V|IV|III|II|I)\b/);
      if (mRom) return mRom[1];
      return cleaned || raw;
    }
    return raw;
  }

  function hitungMasaKerjaPegawaiTahun(peg, refDate) {
    const ref = refDate || new Date();
    const tmtCapegRaw = peg.tmtCapeg || peg.tmt_capeg || peg.tmtCpns || peg.tmtAwal || '';
    const capeg = parseTanggal(tmtCapegRaw);
    const hasCpnsMk =
      (peg.mkCpnsTahun !== undefined && peg.mkCpnsTahun !== null && str(peg.mkCpnsTahun) !== '') ||
      (peg.mkCpnsBulan !== undefined && peg.mkCpnsBulan !== null && str(peg.mkCpnsBulan) !== '');

    if (capeg) {
      let totalBulan = 0;
      let diffBulan = (ref.getFullYear() - capeg.getFullYear()) * 12 + (ref.getMonth() - capeg.getMonth());
      if (ref.getDate() < capeg.getDate()) diffBulan -= 1;
      if (diffBulan > 0) totalBulan += diffBulan;
      totalBulan += Math.max(0, numInt(peg.mkCpnsTahun)) * 12 + Math.max(0, numInt(peg.mkCpnsBulan));
      if (totalBulan < 0) totalBulan = 0;
      return Math.floor(totalBulan / 12);
    }

    if (peg.mkKeseluruhanTahun !== undefined && peg.mkKeseluruhanTahun !== null && str(peg.mkKeseluruhanTahun) !== '') {
      const thn = numInt(peg.mkKeseluruhanTahun);
      const bln = numInt(peg.mkKeseluruhanBulan);
      if (thn > 0 || bln > 0 || hasCpnsMk) {
        return Math.max(0, thn + Math.floor(Math.max(0, bln) / 12));
      }
    }

    if (hasCpnsMk) {
      const totalBulan = Math.max(0, numInt(peg.mkCpnsTahun)) * 12 + Math.max(0, numInt(peg.mkCpnsBulan));
      return Math.floor(totalBulan / 12);
    }

    return null;
  }

  function klasifikasiJenjangPendidikan(raw) {
    const s = str(raw).toUpperCase();
    if (!s || s === '-' || s === '--') return null;

    if (/(^|[\s\W])(S[\s.\-]*3|STRATA[\s.\-]*3|DOKTOR|DOKTORAL|PH\.?\s*D)($|[\s\W])/.test(s)) return JENJANG_PENDIDIKAN[9];
    if (/(^|[\s\W])(S[\s.\-]*2|STRATA[\s.\-]*2|MAGISTER|PASCA[\s\-]*SARJANA)($|[\s\W])/.test(s)) return JENJANG_PENDIDIKAN[8];
    if (/SARJANA\s+MUDA/.test(s)) return JENJANG_PENDIDIKAN[5];
    if (/(^|[\s\W])(D[\s.\-]*4|D[\s.\-]*IV|DIPLOMA[\s.\-]*(4|IV))($|[\s\W])/.test(s)) return JENJANG_PENDIDIKAN[6];
    if (/(^|[\s\W])(S[\s.\-]*1|STRATA[\s.\-]*1|SARJANA|PROFESI|PPG)($|[\s\W])/.test(s)) return JENJANG_PENDIDIKAN[7];
    if (/(^|[\s\W])(D[\s.\-]*3|D[\s.\-]*III|DIPLOMA[\s.\-]*(3|III))($|[\s\W])/.test(s)) return JENJANG_PENDIDIKAN[5];
    if (/(^|[\s\W])(D[\s.\-]*2|D[\s.\-]*II|DIPLOMA[\s.\-]*(2|II))($|[\s\W])/.test(s)) return JENJANG_PENDIDIKAN[4];
    if (/(^|[\s\W])(D[\s.\-]*1|D[\s.\-]*I|DIPLOMA[\s.\-]*(1|I))($|[\s\W])/.test(s)) return JENJANG_PENDIDIKAN[3];
    if (/(^|[\s\W])(SLTA|SMA|SMAN|SMAS|SMK|SMKN|SMKS|MA|MAN|MAS|SMEA|STM|SPG|PGA|PAKET[\s\-]*C|ALIYAH)($|[\s\W])|SEKOLAH\s+MENENGAH\s+(ATAS|KEJURUAN)/.test(s)) return JENJANG_PENDIDIKAN[2];
    if (/(^|[\s\W])(SMP|SMPN|SMPS|SLTP|MTS|MTSN|MTSS|PAKET[\s\-]*B|TSANAWIYAH)($|[\s\W])|SEKOLAH\s+MENENGAH\s+PERTAMA/.test(s)) return JENJANG_PENDIDIKAN[1];
    if (/(^|[\s\W])(SD|SDN|SDS|SDI|SDIT|MI|MIN|MIS|PAKET[\s\-]*A|IBTIDAIYAH)($|[\s\W])|SEKOLAH\s+DASAR/.test(s)) return JENJANG_PENDIDIKAN[0];
    return null;
  }

  function ekstrakArrayRiwayatPendidikan(peg) {
    if (!peg || typeof peg !== 'object') return [];
    const kandidatKeys = [
      'riwayatPendidikan', 'riwayat_pendidikan', 'riwayatPend',
      'pendidikanRiwayat', 'pendidikanList', 'daftarPendidikan',
      'riwayatSekolah', 'pendidikan_riwayat'
    ];
    for (let i = 0; i < kandidatKeys.length; i++) {
      let val = peg[kandidatKeys[i]];
      if (!val) continue;
      if (typeof val === 'string') {
        try { val = JSON.parse(val); } catch (_) { continue; }
      }
      if (Array.isArray(val) && val.length > 0) return val;
      if (typeof val === 'object') {
        const vals = Object.values(val).filter(v => v !== null && v !== undefined);
        if (vals.length > 0) return vals;
      }
    }
    return [];
  }

  function deteksiPendidikanTertinggiPegawai(peg) {
    let terbaik = null;
    const bandingkan = kandidat => {
      if (!kandidat) return;
      if (!terbaik || kandidat.rank > terbaik.rank) terbaik = kandidat;
    };

    const riwayat = ekstrakArrayRiwayatPendidikan(peg);
    if (riwayat.length > 0) {
      riwayat.forEach(item => {
        if (!item) return;
        if (typeof item === 'string') {
          bandingkan(klasifikasiJenjangPendidikan(item));
          return;
        }
        if (typeof item === 'object') {
          const fieldUtama = [
            item.jenjang, item.tingkat, item.tingkatPendidikan, item.jenjangPendidikan,
            item.strata, item.pendidikan, item.level, item.ijazah, item.namaJenjang,
            item.Jenjang, item.Tingkat
          ];
          let ketemu = null;
          for (let i = 0; i < fieldUtama.length; i++) {
            ketemu = klasifikasiJenjangPendidikan(fieldUtama[i]);
            if (ketemu) break;
          }
          if (!ketemu) {
            const fieldFallback = [item.namaSekolah, item.sekolah, item.institusi, item.lembaga, item.jurusan, item.gelar];
            for (let i = 0; i < fieldFallback.length; i++) {
              ketemu = klasifikasiJenjangPendidikan(fieldFallback[i]);
              if (ketemu) break;
            }
          }
          bandingkan(ketemu);
        }
      });
    }

    if (!terbaik && peg && typeof peg === 'object') {
      const fieldPeg = [
        peg.pendidikanTerakhir, peg.pendidikan_terakhir, peg.pendidikan,
        peg.Pendidikan, peg.jenjangTerakhir, peg.jenjangPendidikan,
        peg.tingkatPendidikan, peg.ijazahTerakhir, peg.strata
      ];
      for (let i = 0; i < fieldPeg.length; i++) {
        bandingkan(klasifikasiJenjangPendidikan(fieldPeg[i]));
      }
    }

    return terbaik ? terbaik.key : 'belum';
  }

  function ambilTugasSebagaiTendik(tendik) {
    if (!tendik || typeof tendik !== 'object') return 'Belum Diisi';
    const keys = [
      'tugasSebagai', 'tugas_sebagai', 'Tugas Sebagai', 'tugas',
      'jabatan', 'jenisTugas', 'jenisTendik', 'jenis_tendik',
      'jabatanTugas', 'posisi', 'uraianTugas', 'bidangTugas', 'bagian'
    ];
    for (let i = 0; i < keys.length; i++) {
      const v = str(tendik[keys[i]]);
      if (v && v !== '-' && v !== '--') return v;
    }
    return 'Belum Diisi';
  }

  function muatIntervalDariStorage(storageKey, defaultList) {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((it, idx) => ({
            id: str(it.id) || `int_${idx + 1}`,
            label: str(it.label) || buatLabelIntervalOtomatis(it.min, it.max),
            min: (it.min === null || it.min === '' || it.min === undefined) ? null : Number(it.min),
            max: (it.max === null || it.max === '' || it.max === undefined) ? null : Number(it.max)
          }));
        }
      }
    } catch (_) {}
    return cloneArray(defaultList);
  }

  function simpanIntervalKeStorage(storageKey, list) {
    try { localStorage.setItem(storageKey, JSON.stringify(list)); } catch (_) {}
  }

  function buatLabelIntervalOtomatis(minVal, maxVal) {
    const hasMin = minVal !== null && minVal !== '' && !isNaN(Number(minVal));
    const hasMax = maxVal !== null && maxVal !== '' && !isNaN(Number(maxVal));
    if (!hasMin && hasMax) return `< ${Number(maxVal) + 1}`;
    if (hasMin && !hasMax) return `> ${Number(minVal) - 1}`;
    if (hasMin && hasMax) {
      return Number(minVal) === Number(maxVal) ? `${Number(minVal)}` : `${Number(minVal)} - ${Number(maxVal)}`;
    }
    return 'Semua';
  }

  function cocokInterval(val, item) {
    if (val === null || val === undefined || isNaN(val)) return false;
    const minOk = (item.min === null || item.min === '' || item.min === undefined) ? true : (val >= Number(item.min));
    const maxOk = (item.max === null || item.max === '' || item.max === undefined) ? true : (val <= Number(item.max));
    return minOk && maxOk;
  }

  // ==========================================================================
  // 2. DETEKSI USER LOGIN & PENGATURAN PROFIL ADMIN (TERMASUK STATUS KEPSEK)
  // ==========================================================================
  function cobaParseJson(val) {
    if (!val) return null;
    if (typeof val === 'object') return val;
    try { return JSON.parse(val); } catch (_) { return null; }
  }

  function isUserAdminAktif(userObj) {
    const u = userObj || state.user || deteksiUserAktif();
    if (!u) return false;
    if (u.roleKey !== 'admin') return false;
    if (typeof global.isUserAdminSiipin === 'function' && !u.roleRaw) {
      return Boolean(global.isUserAdminSiipin());
    }
    return true;
  }

  function deteksiUserAktif() {
    const candidates = [
      global.currentUser,
      global.userAktif,
      global.siipinUser,
      global.SIIPIN_USER,
      global.activeUser,
      global.loggedInUser
    ];

    const storageKeys = [
      'siipin_user', 'userAktif', 'currentUser', 'siipinUser',
      'siipin_session', 'user', 'authUser', 'loggedInUser'
    ];
    storageKeys.forEach(k => {
      try { candidates.push(cobaParseJson(sessionStorage.getItem(k))); } catch (_) {}
      try { candidates.push(cobaParseJson(localStorage.getItem(k))); } catch (_) {}
    });

    const found = candidates.find(o => o && typeof o === 'object' && (o.role || o.level || o.nama || o.name || o.username));
    let nama = '', roleRaw = '', nip = '', nisn = '', nis = '', kelas = '', username = '', foto = '';

    if (found) {
      nama = str(found.nama || found.namaLengkap || found.displayName || found.name || found.fullName);
      roleRaw = str(found.role || found.level || found.jabatan || found.tipe || found.jenis);
      nip = str(found.nip || found.NIP || found.nuptk);
      nisn = str(found.nisn || found.NISN);
      nis = str(found.nis || found.NIPD || found.nipd);
      kelas = str(found.kelas || found.rombel || found.kelasSaatIni);
      username = str(found.username || found.user || found.email);
      foto = safeImgSrc(found.foto || found.photoURL || found.avatar);
    }

    if (!nama) {
      const domNama = document.querySelector('#nama-user, #user-name, #topbar-user-name, #user-display-name, .user-profile-name');
      if (domNama) nama = str(domNama.textContent);
    }
    if (!roleRaw) {
      try {
        roleRaw = str(
          sessionStorage.getItem('role') || localStorage.getItem('role') ||
          sessionStorage.getItem('siipin_role') || localStorage.getItem('siipin_role')
        );
      } catch (_) {}
    }
    if (!roleRaw && typeof global.isUserAdminSiipin === 'function' && global.isUserAdminSiipin()) {
      roleRaw = 'Admin';
    }

    const rLow = roleRaw.toLowerCase();
    let roleKey = 'admin';
    let roleLabel = 'Administrator';

    if (rLow.includes('siswa') || rLow.includes('murid') || rLow.includes('peserta') || rLow.includes('student')) {
      roleKey = 'siswa';
      roleLabel = 'Siswa';
    } else if (rLow.includes('kepala') || rLow.includes('kepsek') || rLow === 'ks') {
      roleKey = 'kepsek';
      roleLabel = 'Kepala Sekolah';
    } else if (rLow.includes('guru') || rLow.includes('pendidik') || rLow.includes('walikelas') || rLow.includes('wali kelas')) {
      roleKey = 'guru';
      roleLabel = 'Guru';
    } else if (rLow.includes('tendik') || rLow.includes('tu') || rLow.includes('staf') || rLow.includes('staff') || rLow.includes('operator')) {
      roleKey = 'tendik';
      roleLabel = 'Tendik';
    } else if (rLow.includes('admin') || !rLow) {
      roleKey = 'admin';
      roleLabel = 'Administrator';
    } else {
      roleKey = 'guru';
      roleLabel = roleRaw;
    }

    if (!nama) {
      if (roleKey === 'admin') nama = 'Administrator SI IPIN';
      else if (roleKey === 'kepsek') nama = 'Kepala Sekolah';
      else if (roleKey === 'guru') nama = 'Bapak/Ibu Guru';
      else if (roleKey === 'tendik') nama = 'Tenaga Kependidikan';
      else nama = 'Peserta Didik';
    }

    return { roleKey, roleLabel, roleRaw, nama, nip, nisn, nis, kelas, username, foto, raw: found || null };
  }

  async function ambilPengaturanSekolah(db) {
    const hasil = Object.assign({}, DEFAULT_SEKOLAH);
    let foundStatusKs = false;

    const terapkan = obj => {
      if (!obj || typeof obj !== 'object') return;
      const nSek = str(obj.namaSekolah || obj.nama_sekolah || obj.sekolah || obj.instansi);
      const tapel = str(obj.tahunPelajaran || obj.tahun_pelajaran || obj.tapel || obj.tahunAjaran || obj.ta);
      const smt = str(obj.semester || obj.smt);
      const ksNama = str(obj.namaKepalaSekolah || obj.nama_kepala_sekolah || obj.kepalaSekolah || obj.namaKepsek || obj.kepsek || obj.ksNama);
      const ksNip = str(obj.nipKepalaSekolah || obj.nip_kepala_sekolah || obj.nipKepsek || obj.kepalaSekolahNip || obj.ksNip);
      const ksStatus = str(
        obj.statusKepalaSekolah || obj.status_kepala_sekolah ||
        obj.statusKepsek || obj.status_kepsek ||
        obj.jabatanKepalaSekolah || obj.jabatan_kepala_sekolah ||
        obj.jabatanKepsek || obj.statusJabatanKepalaSekolah ||
        obj.statusJabatanKepsek || obj.jenisKepalaSekolah ||
        obj.ksStatus || obj.statusKs || obj.statusPlt || obj.pltKepalaSekolah
      );

      if (nSek) hasil.namaSekolah = nSek;
      if (tapel) hasil.tahunPelajaran = tapel;
      if (smt) hasil.semester = smt;
      if (ksNama) hasil.namaKepalaSekolah = ksNama;
      if (ksNip) hasil.nipKepalaSekolah = ksNip;
      if (ksStatus) {
        hasil.statusKepalaSekolah = ksStatus;
        hasil.labelKepalaSekolah = formatLabelKepalaSekolah(ksStatus);
        foundStatusKs = true;
      }
      if (obj.temaAplikasi === 'ramadhan' || obj.temaAplikasi === 'terang') {
        hasil.temaFallback = obj.temaAplikasi;
      }
    };

    terapkan(global.SIIPIN_PENGATURAN);
    terapkan(global.SIIPIN_PROFIL_SEKOLAH);
    terapkan(global.SIIPIN_CONFIG);
    try { terapkan(cobaParseJson(localStorage.getItem('siipin_pengaturan_sekolah'))); } catch (_) {}
    try { terapkan(cobaParseJson(localStorage.getItem('pengaturan_sekolah'))); } catch (_) {}
    try { terapkan(cobaParseJson(localStorage.getItem('siipin_profil_sekolah'))); } catch (_) {}

    if (db) {
      const kandidatDok = [
        ['pengaturan', 'sekolah'],
        ['pengaturan', 'profil'],
        ['pengaturan', 'umum'],
        ['pengaturan', 'app'],
        ['profil', 'admin'],
        ['profil', 'sekolah'],
        ['config', 'sekolah'],
        ['settings', 'sekolah']
      ];
      for (const [col, docId] of kandidatDok) {
        try {
          const snap = await db.collection(col).doc(docId).get();
          if (snap.exists) {
            terapkan(snap.data());
            if (hasil.namaKepalaSekolah !== '-' && hasil.nipKepalaSekolah !== '-' && foundStatusKs) break;
          }
        } catch (_) {}
      }
    }

    hasil.labelKepalaSekolah = formatLabelKepalaSekolah(hasil.statusKepalaSekolah);
    return hasil;
  }

  function lengkapiProfilUserDariKoleksi(user, guruList, tendikList, siswaList, sekolah) {
    const u = Object.assign({}, user);
    const namaLow = u.nama.toLowerCase();
    const userLow = u.username.toLowerCase();

    if (u.roleKey === 'kepsek') {
      u.roleLabel = sekolah.labelKepalaSekolah || 'Kepala Sekolah';
      const matchGuru = guruList.find(g => {
        const j = str(g.jabatan || g.tugasTambahan || g.role).toLowerCase();
        const gn = str(g.nama).toLowerCase();
        return (namaLow && gn === namaLow) || j.includes('kepala sekolah') || j.includes('kepsek');
      });
      if (matchGuru) {
        if (!u.nama || u.nama === 'Kepala Sekolah') u.nama = str(matchGuru.nama);
        if (!u.nip) u.nip = str(matchGuru.nip);
        if (!u.foto) u.foto = safeImgSrc(matchGuru.foto);
      }
      if ((!u.nama || u.nama === 'Kepala Sekolah') && sekolah.namaKepalaSekolah && sekolah.namaKepalaSekolah !== '-') {
        u.nama = sekolah.namaKepalaSekolah;
      }
      if (!u.nip && sekolah.nipKepalaSekolah && sekolah.nipKepalaSekolah !== '-') {
        u.nip = sekolah.nipKepalaSekolah;
      }
    } else if (u.roleKey === 'guru' || u.roleKey === 'tendik') {
      const pool = u.roleKey === 'guru' ? guruList : tendikList;
      const match = pool.find(p =>
        (u.nip && str(p.nip) === u.nip) ||
        (namaLow && str(p.nama).toLowerCase() === namaLow) ||
        (userLow && str(p.username || p.email).toLowerCase() === userLow)
      );
      if (match) {
        if (!u.nip) u.nip = str(match.nip);
        if (!u.foto) u.foto = safeImgSrc(match.foto);
        if (str(match.nama)) u.nama = str(match.nama);
      }
    } else if (u.roleKey === 'siswa') {
      const matchSiswa = siswaList.find(s =>
        (u.nisn && str(s.nisn) === u.nisn) ||
        (u.nis && str(s.nis || s.nipd) === u.nis) ||
        (userLow && (str(s.nisn) === userLow || str(s.nis || s.nipd) === userLow || str(s.email).toLowerCase() === userLow)) ||
        (namaLow && str(s.nama).toLowerCase() === namaLow)
      );
      if (matchSiswa) {
        u.siswaDoc = matchSiswa;
        u.nama = str(matchSiswa.nama) || u.nama;
        u.nisn = str(matchSiswa.nisn) || u.nisn;
        u.nis = str(matchSiswa.nis || matchSiswa.nipd) || u.nis;
        u.kelas = str(matchSiswa.kelas || matchSiswa.rombel) || u.kelas;
        u.foto = safeImgSrc(matchSiswa.foto) || u.foto;
      }
    }

    if (sekolah.namaKepalaSekolah === '-' && guruList.length) {
      const ks = guruList.find(g => str(g.jabatan || g.tugasTambahan).toLowerCase().includes('kepala sekolah'));
      if (ks) {
        sekolah.namaKepalaSekolah = str(ks.nama) || '-';
        if (sekolah.nipKepalaSekolah === '-') sekolah.nipKepalaSekolah = str(ks.nip) || '-';
      }
    }

    return u;
  }

  // ==========================================================================
  // 3. SISTEM TEMA GLOBAL (TERANG ORIGINAL vs TEMA RAMADHAN ELEGAN)
  //    - Berlaku di SEMUA halaman aplikasi
  //    - Hanya Admin yang melihat tombol pengatur tema di Beranda Admin
  //    - Disimpan ke Cloud Firestore & sinkron real-time ke seluruh user
  // ==========================================================================
  function injectStylesTemaRamadhan() {
    if (document.getElementById('siipin-theme-ramadhan-css')) return;

    const svgPatternLight = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cg fill='none' stroke='%23b48e3a' stroke-width='0.75' opacity='0.14'%3E%3Cpath d='M32 4 L40 24 L60 32 L40 40 L32 60 L24 40 L4 32 L24 24 Z'/%3E%3Crect x='20' y='20' width='24' height='24' transform='rotate(45 32 32)'/%3E%3Ccircle cx='32' cy='32' r='4'/%3E%3C/g%3E%3C/svg%3E\")";
    const svgPatternGoldDark = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='72' viewBox='0 0 72 72'%3E%3Cg fill='none' stroke='%23fde68a' stroke-width='0.8' opacity='0.16'%3E%3Cpath d='M36 6 L44 28 L66 36 L44 44 L36 66 L28 44 L6 36 L28 28 Z'/%3E%3Crect x='22' y='22' width='28' height='28' transform='rotate(45 36 36)'/%3E%3Ccircle cx='36' cy='36' r='3.5'/%3E%3C/g%3E%3C/svg%3E\")";
    const svgLanternCrescent = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='120' viewBox='0 0 180 120'%3E%3Cg fill='none' stroke='%23fde68a' stroke-width='1.3' opacity='0.34'%3E%3Cline x1='46' y1='0' x2='46' y2='28'/%3E%3Cpath d='M38 34 L46 26 L54 34 L52 54 L46 60 L40 54 Z' fill='%23fbbf24' fill-opacity='0.16'/%3E%3Ccircle cx='46' cy='43' r='3' fill='%23fef3c7' fill-opacity='0.45'/%3E%3Cline x1='92' y1='0' x2='92' y2='18'/%3E%3Cpath d='M86 23 L92 17 L98 23 L96 38 L92 43 L88 38 Z' fill='%23fbbf24' fill-opacity='0.14'/%3E%3Cpath d='M145 22 A24 24 0 1 0 165 56 A18 18 0 1 1 145 22 Z' fill='%23fde68a' fill-opacity='0.28' stroke='%23fde68a'/%3E%3Cpolygon points='124,24 126,29 131,29 127,32 128,37 124,34 120,37 121,32 117,29 122,29' fill='%23fef3c7' fill-opacity='0.42' stroke='none'/%3E%3Cpolygon points='156,14 157.5,18 161.5,18 158.2,20.3 159.3,24 156,21.8 152.7,24 153.8,20.3 150.5,18 154.5,18' fill='%23fef3c7' fill-opacity='0.38' stroke='none'/%3E%3C/g%3E%3C/svg%3E\")";

    const st = document.createElement('style');
    st.id = 'siipin-theme-ramadhan-css';
    st.textContent = `
      /* ===== WIDGET SWITCHER TEMA KHUSUS ADMIN ===== */
      .bp2-theme-switcher {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        background: rgba(255, 255, 255, 0.14);
        border: 1px solid rgba(255, 255, 255, 0.28);
        backdrop-filter: blur(8px);
        padding: 3px;
        border-radius: 999px;
      }
      .bp2-theme-btn {
        border: none;
        background: transparent;
        color: rgba(255, 255, 255, 0.88);
        font-size: 0.71rem;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 999px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        transition: all .2s ease;
        white-space: nowrap;
      }
      .bp2-theme-btn:hover {
        color: #ffffff;
        background: rgba(255, 255, 255, 0.14);
      }
      .bp2-theme-btn.is-active-terang {
        background: #ffffff;
        color: #1d4ed8;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.18);
      }
      .bp2-theme-btn.is-active-ramadhan {
        background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
        color: #1c1917;
        box-shadow: 0 2px 10px rgba(245, 158, 11, 0.42);
      }
      .bp2-ramadhan-chip {
        display: none;
      }

      /* =====================================================================
         TEMA RAMADHAN ELEGAN & PROFESIONAL (ROYAL EMERALD & CHAMPAGNE GOLD)
         Berlaku Global di Seluruh Halaman
         ===================================================================== */
      body.siipin-theme-ramadhan {
        --rmd-emerald-deep: #022c22;
        --rmd-emerald-dark: #064e3b;
        --rmd-emerald: #047857;
        --rmd-emerald-mid: #0f766e;
        --rmd-emerald-soft: #ecfdf5;
        --rmd-gold: #d4af37;
        --rmd-gold-bright: #f59e0b;
        --rmd-gold-soft: #fef3c7;
        --rmd-ivory: #f7f5ee;
        --rmd-border-gold: rgba(180, 142, 58, 0.28);

        background-color: var(--rmd-ivory) !important;
        background-image: ${svgPatternLight} !important;
        background-attachment: fixed;
      }

      /* Tampilkan lencana Ramadhan Kareem halus di Hero */
      body.siipin-theme-ramadhan .bp2-ramadhan-chip {
        display: inline-flex !important;
        background: linear-gradient(135deg, rgba(250, 204, 21, 0.24), rgba(217, 119, 6, 0.28)) !important;
        border: 1px solid rgba(253, 224, 71, 0.55) !important;
        color: #fef08a !important;
      }

      /* ---- 1. SIDEBAR ---- */
      body.siipin-theme-ramadhan #sidebarMenu,
      body.siipin-theme-ramadhan .sidebar,
      body.siipin-theme-ramadhan aside.sidebar {
        background: linear-gradient(180deg, #022c22 0%, #064e3b 55%, #065f46 100%) !important;
        border-right: 1px solid rgba(212, 175, 55, 0.35) !important;
        box-shadow: 4px 0 24px rgba(2, 44, 34, 0.22) !important;
      }
      body.siipin-theme-ramadhan #sidebarMenu::before,
      body.siipin-theme-ramadhan .sidebar::before {
        background-image: ${svgPatternGoldDark};
      }
      body.siipin-theme-ramadhan #sidebarMenu .sidebar-section-title,
      body.siipin-theme-ramadhan .sidebar .sidebar-section-title {
        color: #fcd34d !important;
        opacity: 0.85;
        letter-spacing: 0.8px;
      }
      body.siipin-theme-ramadhan #sidebarMenu a,
      body.siipin-theme-ramadhan .sidebar a {
        color: rgba(236, 253, 245, 0.9) !important;
      }
      body.siipin-theme-ramadhan #sidebarMenu a:hover,
      body.siipin-theme-ramadhan .sidebar a:hover {
        background: rgba(212, 175, 55, 0.16) !important;
        color: #fef3c7 !important;
      }
      body.siipin-theme-ramadhan #sidebarMenu a.active,
      body.siipin-theme-ramadhan .sidebar a.active {
        background: linear-gradient(90deg, rgba(212, 175, 55, 0.28) 0%, rgba(16, 185, 129, 0.18) 100%) !important;
        color: #fef08a !important;
        border-left: 3px solid #f59e0b !important;
      }
      body.siipin-theme-ramadhan #sidebarMenu .submenu-box,
      body.siipin-theme-ramadhan .sidebar .submenu-box {
        background: rgba(2, 44, 34, 0.38) !important;
        border-left: 1px dashed rgba(253, 224, 71, 0.35) !important;
      }

      /* ---- 2. TOPBAR / HEADER UTAMA ---- */
      body.siipin-theme-ramadhan .topbar,
      body.siipin-theme-ramadhan .main-header,
      body.siipin-theme-ramadhan nav.navbar {
        background: linear-gradient(90deg, #ffffff 0%, #fffdf7 100%) !important;
        border-bottom: 2px solid rgba(212, 175, 55, 0.42) !important;
        box-shadow: 0 4px 16px rgba(6, 78, 59, 0.06) !important;
      }
      body.siipin-theme-ramadhan #page-title {
        color: #064e3b !important;
      }
      body.siipin-theme-ramadhan #main-content,
      body.siipin-theme-ramadhan .main-content,
      body.siipin-theme-ramadhan .content-wrapper {
        background-color: transparent !important;
      }

      /* ---- 3. HERO BERANDA (STAF & SISWA) ---- */
      body.siipin-theme-ramadhan .bp2-hero,
      body.siipin-theme-ramadhan .bps-hero {
        background-color: #044e3b !important;
        background-image:
          ${svgLanternCrescent},
          ${svgPatternGoldDark},
          linear-gradient(128deg, #022c22 0%, #065f46 52%, #0f766e 100%) !important;
        background-position: right 14px top 0, center, center !important;
        background-repeat: no-repeat, repeat, no-repeat !important;
        border: 1px solid rgba(212, 175, 55, 0.45) !important;
        box-shadow: 0 14px 32px rgba(2, 44, 34, 0.22) !important;
      }
      body.siipin-theme-ramadhan .bp2-hero::before,
      body.siipin-theme-ramadhan .bps-hero::before {
        background: radial-gradient(circle, rgba(250, 204, 21, 0.25) 0%, rgba(250, 204, 21, 0) 70%) !important;
      }
      body.siipin-theme-ramadhan .bp2-chip {
        background: rgba(255, 255, 255, 0.13) !important;
        border-color: rgba(253, 224, 71, 0.32) !important;
        color: #fef9c3 !important;
      }
      body.siipin-theme-ramadhan .bp2-dot-live {
        background: #fbbf24 !important;
        box-shadow: 0 0 0 3px rgba(251, 191, 36, 0.32) !important;
      }
      body.siipin-theme-ramadhan .bp2-meta-strip {
        border-top-color: rgba(253, 224, 71, 0.24) !important;
        color: #d1fae5 !important;
      }
      body.siipin-theme-ramadhan .bps-idcard {
        background-image:
          ${svgPatternGoldDark},
          linear-gradient(135deg, #022c22 0%, #064e3b 58%, #0f766e 100%) !important;
        border: 1px solid rgba(212, 175, 55, 0.48) !important;
      }
      body.siipin-theme-ramadhan .bps-id-lbl {
        color: #fcd34d !important;
      }

      /* ---- 4. KARTU KPI BERANDA (JEWEL-TONE RAMADHAN) ---- */
      body.siipin-theme-ramadhan .bp2-kpi-solid {
        border: 1px solid rgba(253, 224, 71, 0.30) !important;
        box-shadow: 0 10px 22px rgba(2, 44, 34, 0.14) !important;
      }
      body.siipin-theme-ramadhan .bp2-kpi-blue {
        background: linear-gradient(135deg, #065f46 0%, #047857 60%, #10b981 100%) !important;
      }
      body.siipin-theme-ramadhan .bp2-kpi-green {
        background: linear-gradient(135deg, #0f766e 0%, #0d9488 100%) !important;
      }
      body.siipin-theme-ramadhan .bp2-kpi-amber {
        background: linear-gradient(135deg, #92400e 0%, #b45309 55%, #d97706 100%) !important;
      }
      body.siipin-theme-ramadhan .bp2-kpi-red {
        background: linear-gradient(135deg, #881337 0%, #be123c 100%) !important;
      }
      body.siipin-theme-ramadhan .bp2-kpi-pink {
        background: linear-gradient(135deg, #831843 0%, #be185d 100%) !important;
      }
      body.siipin-theme-ramadhan .bp2-kpi-icon {
        background: rgba(253, 224, 71, 0.22) !important;
        color: #fef9c3 !important;
      }

      /* ---- 5. KARTU, PANEL & TABEL GLOBAL DI SEMUA HALAMAN ---- */
      body.siipin-theme-ramadhan .bp2-card,
      body.siipin-theme-ramadhan .card,
      body.siipin-theme-ramadhan .siipin-themed-card {
        background-color: #ffffff !important;
        border-color: rgba(180, 142, 58, 0.26) !important;
        box-shadow: 0 6px 20px rgba(6, 78, 59, 0.055) !important;
      }
      body.siipin-theme-ramadhan .bp2-card-head,
      body.siipin-theme-ramadhan .card-header:not(.bg-danger):not(.bg-warning):not(.bg-dark):not(.bg-info) {
        background: linear-gradient(180deg, #ffffff 0%, #f8faf7 100%) !important;
        border-bottom: 1px solid rgba(180, 142, 58, 0.24) !important;
      }
      body.siipin-theme-ramadhan .bp2-card-title,
      body.siipin-theme-ramadhan .card-header h5,
      body.siipin-theme-ramadhan .card-header h6 {
        color: #064e3b !important;
      }
      body.siipin-theme-ramadhan .card-header.bg-primary,
      body.siipin-theme-ramadhan .bg-primary,
      body.siipin-theme-ramadhan .siipin-themed-header {
        background: linear-gradient(130deg, #022c22 0%, #065f46 58%, #047857 100%) !important;
        border-color: rgba(212, 175, 55, 0.4) !important;
        color: #ffffff !important;
      }
      body.siipin-theme-ramadhan .card-header.bg-primary h5,
      body.siipin-theme-ramadhan .card-header.bg-primary h6,
      body.siipin-theme-ramadhan .siipin-themed-header h5,
      body.siipin-theme-ramadhan .siipin-themed-header h6 {
        color: #fef9c3 !important;
      }
      body.siipin-theme-ramadhan .bp2-rekap-toolbar,
      body.siipin-theme-ramadhan .bp2-card-foot {
        background: #faf9f4 !important;
        border-color: rgba(180, 142, 58, 0.22) !important;
      }
      body.siipin-theme-ramadhan .bp2-seg-wrap {
        background: #ebe7d8 !important;
      }
      body.siipin-theme-ramadhan .bp2-seg-btn.active-blue,
      body.siipin-theme-ramadhan .bp2-seg-btn.active-green {
        color: #065f46 !important;
        border: 1px solid rgba(212, 175, 55, 0.45);
      }
      body.siipin-theme-ramadhan .bp2-th-dark {
        background: #022c22 !important;
        color: #fef9c3 !important;
      }
      body.siipin-theme-ramadhan .bp2-th-all {
        background: #065f46 !important;
      }
      body.siipin-theme-ramadhan .bp2-th-smp {
        background: #047857 !important;
      }
      body.siipin-theme-ramadhan .bp2-th-pdk {
        background: #b45309 !important;
      }
      body.siipin-theme-ramadhan .bp2-grand td {
        background: linear-gradient(90deg, #022c22 0%, #065f46 70%, #92400e 100%) !important;
        color: #fef9c3 !important;
      }
      body.siipin-theme-ramadhan .table-primary,
      body.siipin-theme-ramadhan .table thead.table-dark th {
        background-color: #064e3b !important;
        color: #fef9c3 !important;
        border-color: rgba(212, 175, 55, 0.3) !important;
      }
      body.siipin-theme-ramadhan .table-hover tbody tr:hover td,
      body.siipin-theme-ramadhan .bp2-tbl tbody tr.bp2-row:hover td {
        background-color: #f0fdf4 !important;
      }

      /* ---- 6. TOMBOL, TAB, MODAL & FORM GLOBAL DI SEMUA HALAMAN ---- */
      body.siipin-theme-ramadhan .btn-primary {
        background: linear-gradient(135deg, #047857 0%, #065f46 100%) !important;
        border-color: #047857 !important;
        color: #ffffff !important;
      }
      body.siipin-theme-ramadhan .btn-primary:hover,
      body.siipin-theme-ramadhan .btn-primary:focus {
        background: linear-gradient(135deg, #065f46 0%, #022c22 100%) !important;
        border-color: #d4af37 !important;
        box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.25) !important;
      }
      body.siipin-theme-ramadhan .btn-outline-primary {
        color: #047857 !important;
        border-color: #047857 !important;
      }
      body.siipin-theme-ramadhan .btn-outline-primary:hover {
        background-color: #047857 !important;
        color: #ffffff !important;
      }
      body.siipin-theme-ramadhan .text-primary {
        color: #047857 !important;
      }
      body.siipin-theme-ramadhan .nav-pills .nav-link.active,
      body.siipin-theme-ramadhan .nav-tabs .nav-link.active {
        background-color: #047857 !important;
        color: #fef9c3 !important;
        border-color: #047857 !important;
      }
      body.siipin-theme-ramadhan .bp2-modal-head,
      body.siipin-theme-ramadhan .modal-header.bg-primary {
        background: linear-gradient(125deg, #022c22 0%, #065f46 100%) !important;
        border-bottom: 2px solid rgba(212, 175, 55, 0.5) !important;
      }
      body.siipin-theme-ramadhan .form-control:focus,
      body.siipin-theme-ramadhan .form-select:focus {
        border-color: #059669 !important;
        box-shadow: 0 0 0 0.2rem rgba(16, 185, 129, 0.18) !important;
      }
      body.siipin-theme-ramadhan .bps-cal-day.is-today {
        background: linear-gradient(135deg, #047857, #d97706) !important;
        box-shadow: 0 4px 10px rgba(4, 120, 87, 0.35) !important;
      }
      body.siipin-theme-ramadhan .bp2-pct-fill {
        background: linear-gradient(90deg, #047857, #d97706) !important;
      }

      /* Pastikan cetak kertas tetap bersih */
      @media print {
        body.siipin-theme-ramadhan {
          background: #ffffff !important;
          background-image: none !important;
        }
      }
    `;
    document.head.appendChild(st);
  }

  function perbaruiTombolSwitcherTema() {
    const btnTerang = document.getElementById('bp2-btn-tema-terang');
    const btnRamadhan = document.getElementById('bp2-btn-tema-ramadhan');
    if (btnTerang) btnTerang.classList.toggle('is-active-terang', state.tema !== 'ramadhan');
    if (btnRamadhan) btnRamadhan.classList.toggle('is-active-ramadhan', state.tema === 'ramadhan');
  }

  function terapkanTemaAplikasi(mode, simpanLokal) {
    injectStylesTemaRamadhan();
    const temaFinal = (str(mode).toLowerCase() === 'ramadhan') ? 'ramadhan' : 'terang';
    state.tema = temaFinal;

    const isRmd = temaFinal === 'ramadhan';
    document.documentElement.setAttribute('data-siipin-theme', temaFinal);
    if (document.body) {
      document.body.classList.toggle('siipin-theme-ramadhan', isRmd);
      document.body.setAttribute('data-siipin-theme', temaFinal);
    }

    if (simpanLokal !== false) {
      try { localStorage.setItem(STORAGE_KEY_TEMA, temaFinal); } catch (_) {}
    }

    perbaruiTombolSwitcherTema();

    try {
      window.dispatchEvent(new CustomEvent('siipin:theme-changed', { detail: { tema: temaFinal } }));
    } catch (_) {}
  }

  function muatTemaAwalDariCache() {
    let cached = 'terang';
    try {
      const v = localStorage.getItem(STORAGE_KEY_TEMA);
      if (v === 'ramadhan' || v === 'terang') cached = v;
    } catch (_) {}
    terapkanTemaAplikasi(cached, false);
  }

  function sinkronkanTemaDariFirestore(dbParam) {
    if (temaSyncStarted) return;
    const db = dbParam || getDB();
    if (!db) return;

    temaSyncStarted = true;
    const docRef = db.collection('pengaturan').doc('tampilan');

    try {
      temaUnsubscribe = docRef.onSnapshot(
        snap => {
          if (snap && snap.exists) {
            const d = snap.data() || {};
            const t = d.tema === 'ramadhan' ? 'ramadhan' : 'terang';
            terapkanTemaAplikasi(t, true);
          } else if (state.sekolah && state.sekolah.temaFallback) {
            terapkanTemaAplikasi(state.sekolah.temaFallback, true);
          }
        },
        err => {
          console.warn('[TemaGlobal] Listener onSnapshot fallback ke get():', err && err.message ? err.message : err);
          docRef.get().then(snap => {
            if (snap && snap.exists) {
              const d = snap.data() || {};
              terapkanTemaAplikasi(d.tema === 'ramadhan' ? 'ramadhan' : 'terang', true);
            }
          }).catch(() => {});
        }
      );
    } catch (e) {
      temaSyncStarted = false;
    }
  }

  async function ubahTemaAplikasiBeranda(modeBaru) {
    if (!isUserAdminAktif()) {
      if (typeof Swal !== 'undefined') {
        Swal.fire('Akses Dibatasi', 'Hanya Admin yang dapat mengubah tema aplikasi.', 'warning');
      }
      return;
    }

    const temaFinal = (str(modeBaru).toLowerCase() === 'ramadhan') ? 'ramadhan' : 'terang';
    terapkanTemaAplikasi(temaFinal, true);

    const db = getDB();
    if (!db) return;

    const payload = {
      tema: temaFinal,
      updatedAt: new Date().toISOString(),
      updatedBy: (state.user && state.user.nama) ? state.user.nama : 'Admin'
    };

    try {
      await db.collection('pengaturan').doc('tampilan').set(payload, { merge: true });
      if (typeof Swal !== 'undefined') {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: temaFinal === 'ramadhan'
            ? 'Tema Ramadhan aktif untuk semua user'
            : 'Tema Terang (Original) aktif untuk semua user',
          showConfirmButton: false,
          timer: 2600,
          timerProgressBar: true
        });
      }
    } catch (err) {
      try {
        await db.collection('pengaturan').doc('sekolah').set({ temaAplikasi: temaFinal }, { merge: true });
      } catch (_) {}
      console.error('[ubahTemaAplikasiBeranda]', err);
      if (typeof Swal !== 'undefined') {
        Swal.fire('Gagal Menyimpan ke Server', 'Tema diterapkan di perangkat ini, namun gagal disimpan ke Cloud Firestore: ' + (err.message || err), 'error');
      }
    }
  }

  // ==========================================================================
  // 4. INJEKSI STYLE BERANDA PRO
  // ==========================================================================
  function injectStylesBeranda() {
    ['style-beranda-pro-v1', 'style-beranda-pro-v2', 'style-beranda-pro-v3', 'style-beranda-pro-v31', 'style-beranda-pro-v32', 'style-beranda-pro-v33'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
    if (document.getElementById('style-beranda-pro-v34')) return;

    const st = document.createElement('style');
    st.id = 'style-beranda-pro-v34';
    st.textContent = `
      #beranda-pro-root {
        width: 100%;
      }

      /* ===== HERO BANNER STAF ===== */
      .bp2-hero {
        position: relative;
        overflow: hidden;
        background: linear-gradient(125deg, #0f172a 0%, #1d4ed8 55%, #0284c7 100%);
        color: #ffffff;
        border-radius: 18px;
        padding: 18px 22px;
        box-shadow: 0 10px 28px rgba(15, 23, 42, 0.14);
      }
      .bp2-hero::before {
        content: '';
        position: absolute; top: -60px; right: -40px;
        width: 230px; height: 230px; border-radius: 50%;
        background: radial-gradient(circle, rgba(56,189,248,0.34) 0%, rgba(56,189,248,0) 70%);
        pointer-events: none;
      }
      .bp2-chip {
        display: inline-flex; align-items: center; gap: 5px;
        background: rgba(255,255,255,0.14);
        border: 1px solid rgba(255,255,255,0.22);
        backdrop-filter: blur(6px);
        padding: 3px 10px; border-radius: 999px;
        font-size: 0.72rem; font-weight: 600; color: #f0f9ff;
      }
      .bp2-dot-live {
        width: 7px; height: 7px; border-radius: 50%;
        background: #4ade80;
        box-shadow: 0 0 0 3px rgba(74,222,128,0.28);
      }
      .bp2-meta-strip {
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px solid rgba(255,255,255,0.18);
        display: flex; flex-wrap: wrap; gap: 8px 18px;
        font-size: 0.77rem; color: #e0f2fe;
      }
      .bp2-meta-strip strong { color: #ffffff; }

      /* ===== 4 KARTU KPI WARNA SOLID MODERN ===== */
      .bp2-kpi-solid {
        position: relative;
        overflow: hidden;
        border-radius: 16px;
        padding: 15px 17px;
        color: #ffffff;
        display: flex; align-items: center; justify-content: space-between;
        gap: 10px;
        box-shadow: 0 8px 20px rgba(15, 23, 42, 0.12);
        transition: transform .18s ease, box-shadow .18s ease;
        height: 100%;
      }
      .bp2-kpi-solid:hover {
        transform: translateY(-3px);
        box-shadow: 0 12px 26px rgba(15, 23, 42, 0.18);
      }
      .bp2-kpi-solid::after {
        content: ''; position: absolute; right: -22px; bottom: -26px;
        width: 105px; height: 105px; border-radius: 50%;
        background: rgba(255,255,255,0.10);
        pointer-events: none;
      }
      .bp2-kpi-blue { background: linear-gradient(135deg, #2563eb 0%, #0284c7 100%); }
      .bp2-kpi-green { background: linear-gradient(135deg, #059669 0%, #10b981 100%); }
      .bp2-kpi-amber { background: linear-gradient(135deg, #d97706 0%, #f59e0b 100%); }
      .bp2-kpi-red { background: linear-gradient(135deg, #dc2626 0%, #f43f5e 100%); }
      .bp2-kpi-pink { background: linear-gradient(135deg, #db2777 0%, #ec4899 100%); }
      .bp2-kpi-solid .kpi-lbl {
        font-size: 0.73rem; font-weight: 700; letter-spacing: .3px;
        text-transform: uppercase; opacity: .94;
      }
      .bp2-kpi-solid .kpi-num {
        font-size: 1.9rem; font-weight: 800; line-height: 1.1; margin: 2px 0;
      }
      .bp2-kpi-solid .kpi-sub {
        font-size: 0.69rem; opacity: .95; font-weight: 600; line-height: 1.3;
      }
      .bp2-kpi-icon {
        width: 46px; height: 46px; border-radius: 13px;
        background: rgba(255,255,255,0.22);
        display: flex; align-items: center; justify-content: center;
        font-size: 1.3rem; flex-shrink: 0; position: relative; z-index: 1;
      }

      /* ===== KARTU DIAGRAM & TABEL ===== */
      .bp2-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 16px;
        box-shadow: 0 6px 20px rgba(15, 23, 42, 0.045);
        overflow: hidden;
      }
      .bp2-card-head {
        padding: 11px 15px;
        border-bottom: 1px solid #e2e8f0;
        background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
      }
      .bp2-card-title {
        font-size: 0.84rem; font-weight: 800; color: #0f172a; margin: 0;
      }
      .bp2-chart-wrap-sm { position: relative; height: 210px; width: 100%; }
      .bp2-chart-wrap-lg { position: relative; height: 250px; width: 100%; }

      /* ===== BAR PILIHAN TAB REKAP ===== */
      .bp2-rekap-toolbar {
        padding: 8px 12px;
        background: #f8fafc;
        border-bottom: 1px solid #e2e8f0;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .bp2-seg-wrap {
        display: inline-flex;
        flex-wrap: wrap;
        background: #e2e8f0;
        padding: 3px;
        border-radius: 10px;
        gap: 2px;
      }
      .bp2-seg-btn {
        border: none;
        background: transparent;
        color: #475569;
        font-size: 0.7rem;
        font-weight: 700;
        padding: 5px 9px;
        border-radius: 7px;
        cursor: pointer;
        transition: all .15s ease;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .bp2-seg-btn:hover { color: #0f172a; }
      .bp2-seg-btn.active-blue {
        background: #ffffff;
        color: #1d4ed8;
        box-shadow: 0 2px 6px rgba(15, 23, 42, 0.10);
      }
      .bp2-seg-btn.active-green {
        background: #ffffff;
        color: #047857;
        box-shadow: 0 2px 6px rgba(15, 23, 42, 0.10);
      }
      .bp2-card-foot {
        padding: 8px 14px;
        background: #f8fafc;
        border-top: 1px solid #e2e8f0;
        font-size: 0.71rem;
        color: #64748b;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .bp2-subtbl-title {
        font-size: 0.74rem;
        font-weight: 800;
        color: #0f172a;
        background: #f1f5f9;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        padding: 6px 10px;
        margin-bottom: 6px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      /* ===== TABEL KOMPAK REKAP ===== */
      .bp2-tbl {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.71rem;
        line-height: 1.26;
      }
      .bp2-tbl thead th {
        vertical-align: middle;
        text-align: center;
        font-size: 0.65rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: .2px;
        padding: 6px 4px;
        border: 1px solid rgba(255,255,255,0.22);
        white-space: nowrap;
      }
      .bp2-th-dark { background: #0f172a; color: #fff; }
      .bp2-th-all { background: #334155; color: #fff; }
      .bp2-th-smp { background: #1d4ed8; color: #fff; }
      .bp2-th-pdk { background: #15803d; color: #fff; }
      .bp2-th-amber { background: #b45309; color: #fff; }
      .bp2-th-teal { background: #0f766e; color: #fff; }
      .bp2-th-purple { background: #6d28d9; color: #fff; }
      .bp2-th-pink { background: #be185d; color: #fff; }
      .bp2-th-sub-all { background: #e2e8f0 !important; color: #0f172a !important; border-color: #cbd5e1 !important; }
      .bp2-th-sub-smp { background: #dbeafe !important; color: #1e40af !important; border-color: #bfdbfe !important; }
      .bp2-th-sub-pdk { background: #dcfce7 !important; color: #166534 !important; border-color: #bbf7d0 !important; }
      .bp2-th-sub-amber { background: #fef3c7 !important; color: #92400e !important; border-color: #fde68a !important; }

      .bp2-tbl tbody td {
        padding: 5px 4px;
        text-align: center;
        border: 1px solid #e2e8f0;
        vertical-align: middle;
        font-variant-numeric: tabular-nums;
      }
      .bp2-tbl tbody tr.bp2-row:hover td { background: #f8fafc; }
      .bp2-td-jml-all { background: #f1f5f9; font-weight: 800; color: #0f172a; }
      .bp2-td-jml-smp { background: #eff6ff; font-weight: 700; color: #1d4ed8; }
      .bp2-td-jml-pdk { background: #f0fdf4; font-weight: 700; color: #15803d; }
      .bp2-td-jml-amber { background: #fffbeb; font-weight: 700; color: #b45309; }
      .bp2-num-zero { color: #cbd5e1; }

      .bp2-sub-7 td { background: #dcfce7 !important; color: #14532d !important; font-weight: 800; border-color: #86efac !important; }
      .bp2-sub-8 td { background: #fef9c3 !important; color: #713f12 !important; font-weight: 800; border-color: #fde047 !important; }
      .bp2-sub-9 td { background: #fae8ff !important; color: #701a75 !important; font-weight: 800; border-color: #f0abfc !important; }
      .bp2-sub-other td { background: #e0f2fe !important; color: #0c4a6e !important; font-weight: 800; border-color: #7dd3fc !important; }
      .bp2-sub-pns td { background: #dbeafe !important; color: #1e3a8a !important; font-weight: 800; border-color: #93c5fd !important; }
      .bp2-sub-pppk td { background: #d1fae5 !important; color: #065f46 !important; font-weight: 800; border-color: #6ee7b7 !important; }
      .bp2-sub-thl td { background: #fef3c7 !important; color: #78350f !important; font-weight: 800; border-color: #fcd34d !important; }
      .bp2-sub-totlp td { background: #f1f5f9 !important; color: #0f172a !important; font-weight: 700; }

      .bp2-grand td {
        background: linear-gradient(90deg, #0f172a, #1e3a8a) !important;
        color: #ffffff !important; font-weight: 800;
        padding: 6px 4px !important; border-color: rgba(255,255,255,0.18) !important;
      }

      .bp2-kb {
        display: inline-block; padding: 1px 7px; border-radius: 999px;
        font-size: 0.66rem; font-weight: 800; white-space: nowrap;
      }
      .bp2-kb-7 { background: #dcfce7; color: #166534; border: 1px solid #4ade80; }
      .bp2-kb-8 { background: #fef9c3; color: #854d0e; border: 1px solid #facc15; }
      .bp2-kb-9 { background: #fae8ff; color: #a21caf; border: 1px solid #e879f9; }
      .bp2-kb-0 { background: #eff6ff; color: #1d4ed8; border: 1px solid #93c5fd; }
      .bp2-kb-pns { background: #dbeafe; color: #1d4ed8; border: 1px solid #93c5fd; }
      .bp2-kb-pppk { background: #dcfce7; color: #15803d; border: 1px solid #86efac; }
      .bp2-kb-thl { background: #fef3c7; color: #b45309; border: 1px solid #fcd34d; }
      .bp2-kb-sd { background: #fee2e2; color: #b91c1c; border: 1px solid #fca5a5; }
      .bp2-kb-mi { background: #dcfce7; color: #15803d; border: 1px solid #86efac; }
      .bp2-kb-pa { background: #e0e7ff; color: #4338ca; border: 1px solid #a5b4fc; }
      .bp2-kb-edu { background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; }

      .bp2-btn-xs {
        font-size: 0.69rem !important;
        padding: 3px 9px !important;
        border-radius: 999px !important;
        font-weight: 700 !important;
      }
      .bp2-pill-tab {
        font-size: 0.66rem !important;
        padding: 2px 8px !important;
        font-weight: 700 !important;
      }
      .bp2-pct-bar {
        height: 5px; border-radius: 999px; background: #e2e8f0; overflow: hidden; margin-top: 2px;
      }
      .bp2-pct-fill {
        height: 100%; border-radius: 999px;
        background: linear-gradient(90deg, #2563eb, #06b6d4);
      }

      /* ===== MODAL MANDIRI PENGATURAN INTERVAL ===== */
      .bp2-modal-backdrop {
        position: fixed; inset: 0; z-index: 9999;
        background: rgba(15, 23, 42, 0.58);
        backdrop-filter: blur(3px);
        display: flex; align-items: center; justify-content: center;
        padding: 14px;
      }
      .bp2-modal-box {
        background: #ffffff;
        border-radius: 18px;
        width: 100%; max-width: 650px;
        max-height: 90vh;
        display: flex; flex-direction: column;
        box-shadow: 0 24px 55px rgba(15, 23, 42, 0.3);
        overflow: hidden;
      }
      .bp2-modal-head {
        background: linear-gradient(125deg, #0f172a 0%, #1d4ed8 100%);
        color: #fff;
        padding: 14px 18px;
        display: flex; align-items: center; justify-content: space-between;
      }
      .bp2-modal-body {
        padding: 16px 18px;
        overflow-y: auto;
        flex: 1;
      }
      .bp2-modal-foot {
        padding: 12px 18px;
        background: #f8fafc;
        border-top: 1px solid #e2e8f0;
        display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px;
      }

      /* ===== BERANDA KHUSUS SISWA ===== */
      .bps-hero {
        position: relative; overflow: hidden;
        background: linear-gradient(130deg, #0f172a 0%, #312e81 42%, #0284c7 100%);
        color: #fff; border-radius: 22px; padding: 26px 28px;
        box-shadow: 0 16px 36px rgba(15, 23, 42, 0.18);
      }
      .bps-hero::before {
        content: ''; position: absolute; top: -70px; right: -50px;
        width: 260px; height: 260px; border-radius: 50%;
        background: radial-gradient(circle, rgba(56,189,248,0.34), rgba(56,189,248,0) 70%);
      }
      .bps-hero::after {
        content: ''; position: absolute; bottom: -85px; left: 22%;
        width: 220px; height: 220px; border-radius: 50%;
        background: radial-gradient(circle, rgba(167,139,250,0.28), rgba(167,139,250,0) 70%);
      }
      .bps-avatar {
        width: 78px; height: 78px; border-radius: 20px;
        border: 3px solid rgba(255,255,255,0.45);
        background: rgba(255,255,255,0.16);
        overflow: hidden; flex-shrink: 0;
        display: flex; align-items: center; justify-content: center;
        font-size: 1.8rem; font-weight: 800; color: #fff;
        box-shadow: 0 10px 24px rgba(0,0,0,0.2);
      }
      .bps-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: center top; }
      .bps-clock-box {
        background: rgba(255,255,255,0.12);
        border: 1px solid rgba(255,255,255,0.22);
        backdrop-filter: blur(8px);
        border-radius: 16px;
        padding: 12px 18px;
        text-align: center;
        min-width: 168px;
      }
      .bps-clock-time {
        font-size: 1.55rem; font-weight: 800; letter-spacing: 1px; line-height: 1.1;
      }
      .bps-idcard {
        position: relative; overflow: hidden;
        border-radius: 20px;
        background: linear-gradient(135deg, #1e293b 0%, #0f172a 58%, #1e3a8a 100%);
        color: #ffffff;
        padding: 22px 24px;
        box-shadow: 0 14px 30px rgba(15, 23, 42, 0.2);
      }
      .bps-idcard::before {
        content: ''; position: absolute; right: -40px; top: -40px;
        width: 180px; height: 180px; border-radius: 50%;
        background: radial-gradient(circle, rgba(250,204,21,0.20), transparent 70%);
      }
      .bps-id-photo {
        width: 74px; height: 98px; border-radius: 10px;
        border: 2px solid rgba(255,255,255,0.5);
        background: rgba(255,255,255,0.12);
        overflow: hidden; flex-shrink: 0;
        display: flex; align-items: center; justify-content: center;
        font-size: 1.3rem; font-weight: 800;
      }
      .bps-id-photo img { width: 100%; height: 100%; object-fit: cover; object-position: center top; }
      .bps-id-grid {
        display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 16px;
        font-size: 0.8rem;
      }
      .bps-id-lbl { font-size: 0.65rem; text-transform: uppercase; letter-spacing: .5px; color: #93c5fd; font-weight: 700; }
      .bps-id-val { font-weight: 700; color: #f8fafc; word-break: break-word; }
      .bps-quote {
        border-radius: 18px;
        background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
        border: 1px solid #fde68a;
        padding: 18px 20px;
        color: #78350f;
      }
      .bps-cal-grid {
        display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px;
        text-align: center; font-size: 0.78rem;
      }
      .bps-cal-hdr {
        font-weight: 800; font-size: 0.7rem; color: #64748b; padding-bottom: 4px;
      }
      .bps-cal-day {
        padding: 6px 2px; border-radius: 8px; font-weight: 600; color: #334155;
      }
      .bps-cal-day.is-today {
        background: linear-gradient(135deg, #1d4ed8, #0284c7);
        color: #ffffff; font-weight: 800;
        box-shadow: 0 4px 10px rgba(29, 78, 216, 0.3);
      }
      .bps-cal-day.is-sun { color: #dc2626; }
      .bps-cal-day.is-today.is-sun { color: #ffffff; }
    `;
    document.head.appendChild(st);
  }

  // ==========================================================================
  // 5. OLAH DATA FIRESTORE (SISWA & PEGAWAI)
  // ==========================================================================
  async function ambilKoleksiAman(db, namaCol) {
    try {
      const snap = await db.collection(namaCol).get();
      return snap.docs.map(d => Object.assign({ _id: d.id }, d.data() || {}));
    } catch (err) {
      console.warn(`[BerandaPro] Koleksi ${namaCol} gagal:`, err.message || err);
      return [];
    }
  }

  function buatBucketUsiaSiswaKosong() {
    const obj = {};
    AGE_BUCKETS_SISWA.forEach(b => { obj[b.key] = { key: b.key, label: b.label, L: 0, P: 0, jml: 0 }; });
    obj.unknown = { key: 'unknown', label: 'Belum Terisi', L: 0, P: 0, jml: 0 };
    return obj;
  }

  function buatBucketAsalKosong() {
    return {
      sd: { key: 'sd', label: 'SD', badge: 'bp2-kb-sd', L: 0, P: 0, jml: 0 },
      mi: { key: 'mi', label: 'MI', badge: 'bp2-kb-mi', L: 0, P: 0, jml: 0 },
      paket_a: { key: 'paket_a', label: 'Paket A', badge: 'bp2-kb-pa', L: 0, P: 0, jml: 0 },
      lainnya: { key: 'lainnya', label: 'Lainnya', badge: 'bp2-kb-0', L: 0, P: 0, jml: 0 },
      belum: { key: 'belum', label: 'Belum Diisi', badge: 'bp2-kb-0', L: 0, P: 0, jml: 0 }
    };
  }

  function bangunRekapLengkap(siswaList) {
    const mapKelas = new Map();
    const refDate = new Date();

    const usiaAll = buatBucketUsiaSiswaKosong();
    const usiaSmp = buatBucketUsiaSiswaKosong();
    const usiaPdk = buatBucketUsiaSiswaKosong();

    const asalByTingkat = {
      all: buatBucketAsalKosong(),
      '7': buatBucketAsalKosong(),
      '8': buatBucketAsalKosong(),
      '9': buatBucketAsalKosong()
    };

    let totalAktif = 0, totalL = 0, totalP = 0, totalSMP = 0, totalPondok = 0;

    const perTingkat = {
      7: { L: 0, P: 0, pdkL: 0, pdkP: 0, smpL: 0, smpP: 0, jml: 0 },
      8: { L: 0, P: 0, pdkL: 0, pdkP: 0, smpL: 0, smpP: 0, jml: 0 },
      9: { L: 0, P: 0, pdkL: 0, pdkP: 0, smpL: 0, smpP: 0, jml: 0 }
    };

    siswaList.forEach(s => {
      if (isStatusNonAktif(s)) return;

      const info = parseKelasInfo(s.kelas || s.rombel || s.Rombel || s['Rombel Saat Ini']);
      if (!mapKelas.has(info.namaKelas)) {
        mapKelas.set(info.namaKelas, {
          kelas: info.namaKelas,
          tingkatNum: info.tingkatNum,
          tingkatLabel: info.tingkatLabel,
          rombel: info.rombel,
          totL: 0, totP: 0, totJml: 0,
          smpL: 0, smpP: 0, smpJml: 0,
          pdkL: 0, pdkP: 0, pdkJml: 0
        });
      }

      const row = mapKelas.get(info.namaKelas);
      const isP = isPerempuan(s.jk || s.JK || s.jenisKelamin);
      const isPdk = isStatusPondok(s);

      if (isP) { row.totP++; totalP++; } else { row.totL++; totalL++; }
      row.totJml++;
      totalAktif++;

      if (isPdk) {
        if (isP) row.pdkP++; else row.pdkL++;
        row.pdkJml++;
        totalPondok++;
      } else {
        if (isP) row.smpP++; else row.smpL++;
        row.smpJml++;
        totalSMP++;
      }

      if (perTingkat[info.tingkatNum]) {
        const pt = perTingkat[info.tingkatNum];
        pt.jml++;
        if (isP) pt.P++; else pt.L++;
        if (isPdk) { if (isP) pt.pdkP++; else pt.pdkL++; }
        else { if (isP) pt.smpP++; else pt.smpL++; }
      }

      const dt = parseTanggal(s.tanggalLahir || s.tgl || s.tglLahir || s['Tanggal Lahir']);
      const age = hitungUsiaTahun(dt, refDate);
      const bKey = getAgeBucketKeySiswa(age);
      const incBucket = bucketObj => {
        if (isP) bucketObj[bKey].P++; else bucketObj[bKey].L++;
        bucketObj[bKey].jml++;
      };
      incBucket(usiaAll);
      if (isPdk) incBucket(usiaPdk); else incBucket(usiaSmp);

      const asalKey = klasifikasiSekolahAsal(ambilFieldSekolahAsal(s));
      const incAsal = bObj => {
        if (isP) bObj[asalKey].P++; else bObj[asalKey].L++;
        bObj[asalKey].jml++;
      };
      incAsal(asalByTingkat.all);
      const tStr = String(info.tingkatNum);
      if (asalByTingkat[tStr]) incAsal(asalByTingkat[tStr]);
    });

    const rows = Array.from(mapKelas.values()).sort((a, b) => bandingKelas(a.kelas, b.kelas));
    return {
      rows,
      totalAktif,
      totalL,
      totalP,
      totalSMP,
      totalPondok,
      perTingkat,
      usia: { all: usiaAll, smp: usiaSmp, pondok: usiaPdk },
      sekolahAsal: asalByTingkat
    };
  }

  function hitungRingkasStatusPegawai(list) {
    const res = { total: list.length, PNS: 0, PPPK: 0, THL: 0, LAINNYA: 0, L: 0, P: 0 };
    list.forEach(p => {
      const kat = normalisasiStatusPegawai(p);
      res[kat] = (res[kat] || 0) + 1;
      if (isPerempuan(p.jk || p.JK || p.jenisKelamin)) res.P++;
      else res.L++;
    });
    return res;
  }

  function bangunRekapGolonganPegawai(guruList, tendikList) {
    const mapPns = new Map();
    const mapPppk = new Map();
    const rowThl = { key: 'THL', label: 'THL', kat: 'THL', gL: 0, gP: 0, gJ: 0, tL: 0, tP: 0, tJ: 0, aL: 0, aP: 0, aJ: 0 };
    const rowLain = { key: 'LAINNYA', label: 'Status Lainnya', kat: 'LAINNYA', gL: 0, gP: 0, gJ: 0, tL: 0, tP: 0, tJ: 0, aL: 0, aP: 0, aJ: 0 };

    const getOrCreate = (m, key, label, kat) => {
      if (!m.has(key)) {
        m.set(key, { key, label, kat, gL: 0, gP: 0, gJ: 0, tL: 0, tP: 0, tJ: 0, aL: 0, aP: 0, aJ: 0 });
      }
      return m.get(key);
    };

    const proses = (list, isGuru) => {
      list.forEach(p => {
        const kat = normalisasiStatusPegawai(p);
        const isP = isPerempuan(p.jk || p.JK || p.jenisKelamin);
        const gol = normalisasiGolonganPegawai(p, kat);

        let target = null;
        if (kat === 'PNS') {
          const gKey = gol || 'BELUM_DIISI';
          const gLbl = gol ? `PNS Gol. ${gol}` : 'PNS (Gol. Belum Diisi)';
          target = getOrCreate(mapPns, gKey, gLbl, 'PNS');
        } else if (kat === 'PPPK') {
          const gKey = gol || 'BELUM_DIISI';
          const gLbl = gol ? `PPPK Gol. ${gol}` : 'PPPK (Gol. Belum Diisi)';
          target = getOrCreate(mapPppk, gKey, gLbl, 'PPPK');
        } else if (kat === 'THL') {
          target = rowThl;
        } else {
          target = rowLain;
        }

        if (isGuru) {
          if (isP) target.gP++; else target.gL++;
          target.gJ++;
        } else {
          if (isP) target.tP++; else target.tL++;
          target.tJ++;
        }
        if (isP) target.aP++; else target.aL++;
        target.aJ++;
      });
    };

    proses(guruList, true);
    proses(tendikList, false);

    const sortPns = Array.from(mapPns.values()).sort((a, b) => {
      if (a.key === 'BELUM_DIISI') return 1;
      if (b.key === 'BELUM_DIISI') return -1;
      const ia = URUTAN_GOL_PNS.indexOf(a.key);
      const ib = URUTAN_GOL_PNS.indexOf(b.key);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.key.localeCompare(b.key, 'id', { numeric: true });
    });

    const sortPppk = Array.from(mapPppk.values()).sort((a, b) => {
      if (a.key === 'BELUM_DIISI') return 1;
      if (b.key === 'BELUM_DIISI') return -1;
      const ia = URUTAN_GOL_PPPK.indexOf(a.key);
      const ib = URUTAN_GOL_PPPK.indexOf(b.key);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.key.localeCompare(b.key, 'id', { numeric: true });
    });

    return { pnsRows: sortPns, pppkRows: sortPppk, thlRow: rowThl, lainRow: rowLain };
  }

  function bangunMatriksIntervalPegawai(guruList, tendikList, intervals, getValFn) {
    const cols = intervals.map(iv => ({ id: iv.id, label: iv.label, min: iv.min, max: iv.max, isExtra: false }));
    const colOut = { id: '__out__', label: 'Di Luar Interval', isExtra: true };
    const colUnk = { id: '__unk__', label: 'Belum Diisi', isExtra: true };

    const initRow = () => {
      const m = {};
      cols.forEach(c => { m[c.id] = 0; });
      m.__out__ = 0;
      m.__unk__ = 0;
      m.__total__ = 0;
      return m;
    };

    const gL = initRow(), gP = initRow(), gSub = initRow();
    const tL = initRow(), tP = initRow(), tSub = initRow();
    const totL = initRow(), totP = initRow(), grand = initRow();

    const refDate = new Date();
    let hasOut = false, hasUnk = false;

    const proses = (list, isGuru) => {
      list.forEach(p => {
        const isP = isPerempuan(p.jk || p.JK || p.jenisKelamin);
        const val = getValFn(p, refDate);
        let colKey = '__unk__';
        if (val !== null && val !== undefined && !isNaN(val)) {
          const matched = cols.find(c => cocokInterval(val, c));
          if (matched) colKey = matched.id;
          else { colKey = '__out__'; hasOut = true; }
        } else {
          hasUnk = true;
        }

        const addTo = row => { row[colKey]++; row.__total__++; };
        if (isGuru) {
          addTo(isP ? gP : gL);
          addTo(gSub);
        } else {
          addTo(isP ? tP : tL);
          addTo(tSub);
        }
        addTo(isP ? totP : totL);
        addTo(grand);
      });
    };

    proses(guruList, true);
    proses(tendikList, false);

    const activeCols = cols.slice();
    if (hasOut) activeCols.push(colOut);
    if (hasUnk) activeCols.push(colUnk);

    return {
      cols: activeCols,
      rows: { gL, gP, gSub, tL, tP, tSub, totL, totP, grand }
    };
  }

  function bangunRekapPendidikanPerStatus(list) {
    const rowsMap = new Map();
    JENJANG_PENDIDIKAN.forEach(j => {
      rowsMap.set(j.key, {
        key: j.key,
        short: j.short,
        label: j.label,
        pnsL: 0, pnsP: 0, pnsJ: 0,
        pppkL: 0, pppkP: 0, pppkJ: 0,
        thlL: 0, thlP: 0, thlJ: 0,
        lainL: 0, lainP: 0, lainJ: 0,
        totL: 0, totP: 0, totJ: 0
      });
    });
    rowsMap.set('belum', {
      key: 'belum',
      short: 'Belum',
      label: 'Belum Diisi',
      pnsL: 0, pnsP: 0, pnsJ: 0,
      pppkL: 0, pppkP: 0, pppkJ: 0,
      thlL: 0, thlP: 0, thlJ: 0,
      lainL: 0, lainP: 0, lainJ: 0,
      totL: 0, totP: 0, totJ: 0
    });

    const grand = {
      pnsL: 0, pnsP: 0, pnsJ: 0,
      pppkL: 0, pppkP: 0, pppkJ: 0,
      thlL: 0, thlP: 0, thlJ: 0,
      lainL: 0, lainP: 0, lainJ: 0,
      totL: 0, totP: 0, totJ: 0
    };

    list.forEach(p => {
      const eduKey = deteksiPendidikanTertinggiPegawai(p);
      const row = rowsMap.get(eduKey) || rowsMap.get('belum');
      const kat = normalisasiStatusPegawai(p);
      const isP = isPerempuan(p.jk || p.JK || p.jenisKelamin);

      if (kat === 'PNS') {
        if (isP) { row.pnsP++; grand.pnsP++; } else { row.pnsL++; grand.pnsL++; }
        row.pnsJ++; grand.pnsJ++;
      } else if (kat === 'PPPK') {
        if (isP) { row.pppkP++; grand.pppkP++; } else { row.pppkL++; grand.pppkL++; }
        row.pppkJ++; grand.pppkJ++;
      } else if (kat === 'THL') {
        if (isP) { row.thlP++; grand.thlP++; } else { row.thlL++; grand.thlL++; }
        row.thlJ++; grand.thlJ++;
      } else {
        if (isP) { row.lainP++; grand.lainP++; } else { row.lainL++; grand.lainL++; }
        row.lainJ++; grand.lainJ++;
      }

      if (isP) { row.totP++; grand.totP++; } else { row.totL++; grand.totL++; }
      row.totJ++; grand.totJ++;
    });

    const rows = JENJANG_PENDIDIKAN.map(j => rowsMap.get(j.key));
    const belumRow = rowsMap.get('belum');
    if (belumRow.totJ > 0) rows.push(belumRow);

    return { rows, grand };
  }

  function bangunRekapPendidikanTugasTendik(tendikList) {
    const mapTugas = new Map();
    let hasBelumEdu = false;

    const buatObjKosong = label => {
      const counts = {};
      JENJANG_PENDIDIKAN.forEach(j => { counts[j.key] = 0; });
      counts.belum = 0;
      return { tugas: label, counts, L: 0, P: 0, jml: 0 };
    };

    const grand = buatObjKosong('TOTAL KESELURUHAN');

    tendikList.forEach(t => {
      const tugasLabel = ambilTugasSebagaiTendik(t);
      const tugasKey = tugasLabel.toLowerCase();
      if (!mapTugas.has(tugasKey)) {
        mapTugas.set(tugasKey, buatObjKosong(tugasLabel));
      }
      const row = mapTugas.get(tugasKey);
      const eduKey = deteksiPendidikanTertinggiPegawai(t);
      const isP = isPerempuan(t.jk || t.JK || t.jenisKelamin);

      if (eduKey === 'belum') hasBelumEdu = true;

      row.counts[eduKey] = (row.counts[eduKey] || 0) + 1;
      grand.counts[eduKey] = (grand.counts[eduKey] || 0) + 1;

      if (isP) { row.P++; grand.P++; } else { row.L++; grand.L++; }
      row.jml++;
      grand.jml++;
    });

    const rows = Array.from(mapTugas.values()).sort((a, b) => {
      if (a.tugas === 'Belum Diisi') return 1;
      if (b.tugas === 'Belum Diisi') return -1;
      return a.tugas.localeCompare(b.tugas, 'id', { sensitivity: 'base' });
    });

    const eduCols = JENJANG_PENDIDIKAN.map(j => ({ key: j.key, short: j.short, label: j.label }));
    if (hasBelumEdu) eduCols.push({ key: 'belum', short: 'Blm', label: 'Belum Diisi' });

    return { eduCols, rows, grand };
  }

  function bangunRekapPegawaiLengkap(guruList, tendikList) {
    const statGuru = hitungRingkasStatusPegawai(guruList);
    const statTendik = hitungRingkasStatusPegawai(tendikList);
    const golongan = bangunRekapGolonganPegawai(guruList, tendikList);

    const matriksUsia = bangunMatriksIntervalPegawai(
      guruList,
      tendikList,
      state.intervalUsiaPeg,
      (p, ref) => hitungUsiaTahun(parseTanggal(p.tanggalLahir || p.tglLahir || p.tgl || p['Tanggal Lahir']), ref)
    );

    const matriksMk = bangunMatriksIntervalPegawai(
      guruList,
      tendikList,
      state.intervalMkPeg,
      (p, ref) => hitungMasaKerjaPegawaiTahun(p, ref)
    );

    const pendidikanGuru = bangunRekapPendidikanPerStatus(guruList);
    const pendidikanTendik = bangunRekapPendidikanPerStatus(tendikList);
    const pendidikanTugasTendik = bangunRekapPendidikanTugasTendik(tendikList);

    return {
      statGuru,
      statTendik,
      golongan,
      matriksUsia,
      matriksMk,
      pendidikanGuru,
      pendidikanTendik,
      pendidikanTugasTendik
    };
  }

  // ==========================================================================
  // 6. CHART.JS (KOMPATIBEL v2, v3 & v4)
  // ==========================================================================
  function destroyCharts() {
    Object.keys(chartInstances).forEach(k => {
      try { if (chartInstances[k] && typeof chartInstances[k].destroy === 'function') chartInstances[k].destroy(); } catch (_) {}
      delete chartInstances[k];
    });
  }

  function buatOpsiChart(tipe, extra) {
    const isV2 = (typeof Chart !== 'undefined' && Chart.version && String(Chart.version).startsWith('2.'));
    const isPieOrDonut = tipe === 'doughnut' || tipe === 'pie';

    if (isV2) {
      const opt = {
        responsive: true,
        maintainAspectRatio: false,
        legend: { display: true, position: 'bottom', labels: { boxWidth: 11, fontSize: 11, padding: 10 } }
      };
      if (tipe === 'doughnut') opt.cutoutPercentage = 60;
      if (!isPieOrDonut) {
        opt.scales = {
          yAxes: [{ ticks: { beginAtZero: true, precision: 0, fontSize: 10 }, gridLines: { color: '#eef2f7' } }],
          xAxes: [{ ticks: { fontSize: 10 }, gridLines: { display: false } }]
        };
      }
      return Object.assign(opt, extra || {});
    }

    const opt = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true, position: 'bottom', labels: { boxWidth: 11, font: { size: 11, weight: '600' }, padding: 10 } },
        tooltip: { backgroundColor: 'rgba(15,23,42,0.92)', padding: 9, cornerRadius: 8 }
      }
    };
    if (tipe === 'doughnut') opt.cutout = '62%';
    if (!isPieOrDonut) {
      opt.scales = {
        y: { beginAtZero: true, ticks: { precision: 0, font: { size: 10 } }, grid: { color: '#eef2f7' } },
        x: { ticks: { font: { size: 10, weight: '600' } }, grid: { display: false } }
      };
    }
    return Object.assign(opt, extra || {});
  }

  function renderSemuaDiagram(rekap) {
    destroyCharts();
    if (!rekap) return;
    if (typeof Chart === 'undefined') {
      ['bp2-ch-gender', 'bp2-ch-tingkat', 'bp2-ch-status', 'bp2-ch-bar-tingkat', 'bp2-ch-bar-status'].forEach(id => {
        const cv = document.getElementById(id);
        if (cv && cv.parentElement) {
          cv.parentElement.innerHTML = '<div class="text-center text-muted small py-5">Library Chart.js belum dimuat di index.html.</div>';
        }
      });
      return;
    }

    const pt = rekap.perTingkat;
    const isV2 = (Chart.version && String(Chart.version).startsWith('2.'));
    const barStyle = isV2 ? {} : { borderRadius: 6, maxBarThickness: 34 };

    const c1 = document.getElementById('bp2-ch-gender');
    if (c1) {
      chartInstances.gender = new Chart(c1, {
        type: 'doughnut',
        data: {
          labels: [`Laki-laki (${rekap.totalL})`, `Perempuan (${rekap.totalP})`],
          datasets: [{ data: [rekap.totalL, rekap.totalP], backgroundColor: ['#3b82f6', '#ec4899'], borderWidth: 2, borderColor: '#ffffff' }]
        },
        options: buatOpsiChart('doughnut')
      });
    }

    const c2 = document.getElementById('bp2-ch-tingkat');
    if (c2) {
      chartInstances.tingkat = new Chart(c2, {
        type: 'pie',
        data: {
          labels: [`Kelas VII (${pt[7].jml})`, `Kelas VIII (${pt[8].jml})`, `Kelas IX (${pt[9].jml})`],
          datasets: [{ data: [pt[7].jml, pt[8].jml, pt[9].jml], backgroundColor: ['#10b981', '#f59e0b', '#ef4444'], borderWidth: 2, borderColor: '#ffffff' }]
        },
        options: buatOpsiChart('pie')
      });
    }

    const c3 = document.getElementById('bp2-ch-status');
    if (c3) {
      chartInstances.status = new Chart(c3, {
        type: 'doughnut',
        data: {
          labels: [`Siswa Pondok (${rekap.totalPondok})`, `Siswa SMP (${rekap.totalSMP})`],
          datasets: [{ data: [rekap.totalPondok, rekap.totalSMP], backgroundColor: ['#10b981', '#4f46e5'], borderWidth: 2, borderColor: '#ffffff' }]
        },
        options: buatOpsiChart('doughnut')
      });
    }

    const c4 = document.getElementById('bp2-ch-bar-tingkat');
    if (c4) {
      chartInstances.barTingkat = new Chart(c4, {
        type: 'bar',
        data: {
          labels: ['Kelas VII', 'Kelas VIII', 'Kelas IX'],
          datasets: [
            Object.assign({ label: 'Laki-laki', data: [pt[7].L, pt[8].L, pt[9].L], backgroundColor: '#3b82f6' }, barStyle),
            Object.assign({ label: 'Perempuan', data: [pt[7].P, pt[8].P, pt[9].P], backgroundColor: '#ec4899' }, barStyle)
          ]
        },
        options: buatOpsiChart('bar')
      });
    }

    const c5 = document.getElementById('bp2-ch-bar-status');
    if (c5) {
      chartInstances.barStatus = new Chart(c5, {
        type: 'bar',
        data: {
          labels: ['Pondok VII', 'Pondok VIII', 'Pondok IX', 'SMP VII', 'SMP VIII', 'SMP IX'],
          datasets: [
            Object.assign({ label: 'Laki-laki', data: [pt[7].pdkL, pt[8].pdkL, pt[9].pdkL, pt[7].smpL, pt[8].smpL, pt[9].smpL], backgroundColor: '#3b82f6' }, barStyle),
            Object.assign({ label: 'Perempuan', data: [pt[7].pdkP, pt[8].pdkP, pt[9].pdkP, pt[7].smpP, pt[8].smpP, pt[9].smpP], backgroundColor: '#ec4899' }, barStyle)
          ]
        },
        options: buatOpsiChart('bar')
      });
    }
  }

  // ==========================================================================
  // 7. RENDER KARTU REKAP KIRI (SISWA) & KANAN (PEGAWAI) SESUAI PILIHAN TAB
  // ==========================================================================
  function bangunHtmlTabelJumlahSiswa() {
    const rows = state.filterTingkat === 'all'
      ? state.rekap.rows
      : state.rekap.rows.filter(r => String(r.tingkatNum) === String(state.filterTingkat));

    const thead = `
      <thead>
        <tr>
          <th rowspan="2" class="bp2-th-dark" style="width:28px;">No</th>
          <th rowspan="2" class="bp2-th-dark" style="min-width:68px;">Rombel / Kelas</th>
          <th colspan="2" class="bp2-th-all">Seluruh Siswa</th>
          <th rowspan="2" class="bp2-th-all">Jml</th>
          <th colspan="2" class="bp2-th-smp">Siswa SMP</th>
          <th rowspan="2" class="bp2-th-smp">Jml</th>
          <th colspan="2" class="bp2-th-pdk">Siswa Pondok</th>
          <th rowspan="2" class="bp2-th-pdk">Jml</th>
        </tr>
        <tr>
          <th class="bp2-th-sub-all">L</th><th class="bp2-th-sub-all">P</th>
          <th class="bp2-th-sub-smp">L</th><th class="bp2-th-sub-smp">P</th>
          <th class="bp2-th-sub-pdk">L</th><th class="bp2-th-sub-pdk">P</th>
        </tr>
      </thead>
    `;

    if (!rows.length) {
      return thead + '<tbody><tr><td colspan="11" class="text-center py-3 text-muted">Belum ada data siswa aktif.</td></tr></tbody>';
    }

    const grupMap = new Map();
    rows.forEach(r => {
      if (!grupMap.has(r.tingkatLabel)) grupMap.set(r.tingkatLabel, { num: r.tingkatNum, label: r.tingkatLabel, items: [] });
      grupMap.get(r.tingkatLabel).items.push(r);
    });

    const grand = { totL: 0, totP: 0, totJml: 0, smpL: 0, smpP: 0, smpJml: 0, pdkL: 0, pdkP: 0, pdkJml: 0 };
    let no = 1;
    let body = '';

    grupMap.forEach(g => {
      const sub = { totL: 0, totP: 0, totJml: 0, smpL: 0, smpP: 0, smpJml: 0, pdkL: 0, pdkP: 0, pdkJml: 0 };
      const kbCls = g.num === 7 ? 'bp2-kb-7' : (g.num === 8 ? 'bp2-kb-8' : (g.num === 9 ? 'bp2-kb-9' : 'bp2-kb-0'));
      const subCls = g.num === 7 ? 'bp2-sub-7' : (g.num === 8 ? 'bp2-sub-8' : (g.num === 9 ? 'bp2-sub-9' : 'bp2-sub-other'));

      g.items.forEach(r => {
        sub.totL += r.totL; sub.totP += r.totP; sub.totJml += r.totJml;
        sub.smpL += r.smpL; sub.smpP += r.smpP; sub.smpJml += r.smpJml;
        sub.pdkL += r.pdkL; sub.pdkP += r.pdkP; sub.pdkJml += r.pdkJml;

        body += `
          <tr class="bp2-row">
            <td class="text-muted">${no++}</td>
            <td class="text-start"><span class="bp2-kb ${kbCls}">${escHtml(r.kelas)}</span></td>
            <td>${fmtNum(r.totL)}</td><td>${fmtNum(r.totP)}</td><td class="bp2-td-jml-all">${r.totJml}</td>
            <td>${fmtNum(r.smpL)}</td><td>${fmtNum(r.smpP)}</td><td class="bp2-td-jml-smp">${r.smpJml}</td>
            <td>${fmtNum(r.pdkL)}</td><td>${fmtNum(r.pdkP)}</td><td class="bp2-td-jml-pdk">${r.pdkJml}</td>
          </tr>
        `;
      });

      grand.totL += sub.totL; grand.totP += sub.totP; grand.totJml += sub.totJml;
      grand.smpL += sub.smpL; grand.smpP += sub.smpP; grand.smpJml += sub.smpJml;
      grand.pdkL += sub.pdkL; grand.pdkP += sub.pdkP; grand.pdkJml += sub.pdkJml;

      body += `
        <tr class="${subCls}">
          <td colspan="2" class="text-start ps-2">JML KELAS ${escHtml(g.label)}</td>
          <td>${sub.totL}</td><td>${sub.totP}</td><td>${sub.totJml}</td>
          <td>${sub.smpL}</td><td>${sub.smpP}</td><td>${sub.smpJml}</td>
          <td>${sub.pdkL}</td><td>${sub.pdkP}</td><td>${sub.pdkJml}</td>
        </tr>
      `;
    });

    body += `
      <tr class="bp2-grand">
        <td colspan="2" class="text-start ps-2">TOTAL KESELURUHAN</td>
        <td>${grand.totL}</td><td>${grand.totP}</td><td>${grand.totJml}</td>
        <td>${grand.smpL}</td><td>${grand.smpP}</td><td>${grand.smpJml}</td>
        <td>${grand.pdkL}</td><td>${grand.pdkP}</td><td>${grand.pdkJml}</td>
      </tr>
    `;

    return thead + '<tbody>' + body + '</tbody>';
  }

  function bangunHtmlTabelUsiaSiswa() {
    const src = state.rekap.usia[state.filterUsiaStatus] || state.rekap.usia.all;
    const keys = AGE_BUCKETS_SISWA.map(b => b.key);
    if (src.unknown && src.unknown.jml > 0) keys.push('unknown');

    let totL = 0, totP = 0, totJml = 0;
    keys.forEach(k => { totL += src[k].L; totP += src[k].P; totJml += src[k].jml; });

    const thead = `
      <thead>
        <tr>
          <th class="bp2-th-dark" style="width:30px;">No</th>
          <th class="bp2-th-dark text-start ps-2">Rentang Usia Siswa</th>
          <th class="bp2-th-smp">L</th>
          <th class="bp2-th-pink">P</th>
          <th class="bp2-th-all">Jumlah</th>
          <th class="bp2-th-dark" style="min-width:92px;">Persentase</th>
        </tr>
      </thead>
    `;

    let body = keys.map((k, idx) => {
      const b = src[k];
      const pctNum = totJml ? ((b.jml / totJml) * 100) : 0;
      const pctTxt = totJml ? pctNum.toFixed(1).replace(/\.0$/, '') + '%' : '0%';
      return `
        <tr class="bp2-row">
          <td class="text-muted">${idx + 1}</td>
          <td class="text-start fw-bold text-dark ps-2">${escHtml(b.label)}</td>
          <td style="color:#1d4ed8; font-weight:${b.L ? '700' : '400'};">${fmtNum(b.L)}</td>
          <td style="color:#be185d; font-weight:${b.P ? '700' : '400'};">${fmtNum(b.P)}</td>
          <td class="bp2-td-jml-all">${b.jml}</td>
          <td>
            <div class="d-flex justify-content-between align-items-center" style="font-size:0.66rem;">
              <span class="fw-bold text-secondary">${pctTxt}</span>
            </div>
            <div class="bp2-pct-bar"><div class="bp2-pct-fill" style="width:${Math.min(100, pctNum)}%;"></div></div>
          </td>
        </tr>
      `;
    }).join('');

    body += `
      <tr class="bp2-grand">
        <td colspan="2" class="text-start ps-2">TOTAL KESELURUHAN</td>
        <td>${totL}</td><td>${totP}</td><td>${totJml}</td><td>100%</td>
      </tr>
    `;

    return thead + '<tbody>' + body + '</tbody>';
  }

  function bangunHtmlTabelSekolahAsal() {
    const src = state.rekap.sekolahAsal[state.filterAsalTingkat] || state.rekap.sekolahAsal.all;
    const keys = ['sd', 'mi', 'paket_a'];
    if (src.lainnya.jml > 0) keys.push('lainnya');
    if (src.belum.jml > 0) keys.push('belum');

    let totL = 0, totP = 0, totJml = 0;
    keys.forEach(k => { totL += src[k].L; totP += src[k].P; totJml += src[k].jml; });

    const thead = `
      <thead>
        <tr>
          <th class="bp2-th-dark" style="width:30px;">No</th>
          <th class="bp2-th-dark text-start ps-2">Sekolah Asal (SD / MI / Paket A)</th>
          <th class="bp2-th-smp">L</th>
          <th class="bp2-th-pink">P</th>
          <th class="bp2-th-all">Jumlah</th>
          <th class="bp2-th-dark" style="min-width:92px;">Persentase</th>
        </tr>
      </thead>
    `;

    let body = keys.map((k, idx) => {
      const b = src[k];
      const pctNum = totJml ? ((b.jml / totJml) * 100) : 0;
      const pctTxt = totJml ? pctNum.toFixed(1).replace(/\.0$/, '') + '%' : '0%';
      return `
        <tr class="bp2-row">
          <td class="text-muted">${idx + 1}</td>
          <td class="text-start ps-2"><span class="bp2-kb ${b.badge}">${escHtml(b.label)}</span></td>
          <td style="color:#1d4ed8; font-weight:${b.L ? '700' : '400'};">${fmtNum(b.L)}</td>
          <td style="color:#be185d; font-weight:${b.P ? '700' : '400'};">${fmtNum(b.P)}</td>
          <td class="bp2-td-jml-all">${b.jml}</td>
          <td>
            <div class="d-flex justify-content-between align-items-center" style="font-size:0.66rem;">
              <span class="fw-bold text-secondary">${pctTxt}</span>
            </div>
            <div class="bp2-pct-bar"><div class="bp2-pct-fill" style="width:${Math.min(100, pctNum)}%;"></div></div>
          </td>
        </tr>
      `;
    }).join('');

    body += `
      <tr class="bp2-grand">
        <td colspan="2" class="text-start ps-2">TOTAL KESELURUHAN</td>
        <td>${totL}</td><td>${totP}</td><td>${totJml}</td><td>100%</td>
      </tr>
    `;

    return thead + '<tbody>' + body + '</tbody>';
  }

  function renderKartuRekapSiswa() {
    if (!state.rekap) return;

    document.querySelectorAll('#bp2-seg-siswa button').forEach(btn => {
      btn.classList.toggle('active-blue', btn.getAttribute('data-tab') === state.tabSiswa);
    });

    const subCtrl = document.getElementById('bp2-subctrl-siswa');
    const tbl = document.getElementById('bp2-tbl-siswa-aktif');
    const foot = document.getElementById('bp2-foot-siswa');

    if (state.tabSiswa === 'jumlah') {
      if (subCtrl) {
        subCtrl.innerHTML = `
          <div class="btn-group btn-group-sm">
            ${['all', '7', '8', '9'].map(v => `
              <button type="button" class="btn ${state.filterTingkat === v ? 'btn-primary' : 'btn-outline-secondary'} bp2-pill-tab"
                      onclick="filterRekapTingkatBeranda('${v}')">${v === 'all' ? 'Semua' : (v === '7' ? 'VII' : (v === '8' ? 'VIII' : 'IX'))}</button>
            `).join('')}
          </div>
        `;
      }
      if (tbl) tbl.innerHTML = bangunHtmlTabelJumlahSiswa();
      if (foot) foot.innerHTML = `<span><i class="fas fa-table text-primary me-1"></i> Rekap Jumlah Siswa per Rombel (SMP &amp; Pondok)</span><span>Total: <strong>${state.rekap.totalAktif}</strong> siswa</span>`;
    } else if (state.tabSiswa === 'usia') {
      if (subCtrl) {
        subCtrl.innerHTML = `
          <div class="btn-group btn-group-sm">
            ${[['all', 'Semua'], ['smp', 'SMP'], ['pondok', 'Pondok']].map(([v, lbl]) => `
              <button type="button" class="btn ${state.filterUsiaStatus === v ? 'btn-primary' : 'btn-outline-secondary'} bp2-pill-tab"
                      onclick="ubahFilterUsiaBeranda('${v}')">${lbl}</button>
            `).join('')}
          </div>
        `;
      }
      if (tbl) tbl.innerHTML = bangunHtmlTabelUsiaSiswa();
      const lblF = state.filterUsiaStatus === 'smp' ? 'Siswa SMP' : (state.filterUsiaStatus === 'pondok' ? 'Siswa Pondok' : 'Seluruh Siswa Aktif');
      if (foot) foot.innerHTML = `<span><i class="fas fa-birthday-cake text-danger me-1"></i> Kategori: <strong>${lblF}</strong></span><span>Per ${formatTanggalLengkap()}</span>`;
    } else {
      if (subCtrl) {
        subCtrl.innerHTML = `
          <div class="btn-group btn-group-sm">
            ${['all', '7', '8', '9'].map(v => `
              <button type="button" class="btn ${state.filterAsalTingkat === v ? 'btn-primary' : 'btn-outline-secondary'} bp2-pill-tab"
                      onclick="filterSekolahAsalBeranda('${v}')">${v === 'all' ? 'Semua' : (v === '7' ? 'VII' : (v === '8' ? 'VIII' : 'IX'))}</button>
            `).join('')}
          </div>
        `;
      }
      if (tbl) tbl.innerHTML = bangunHtmlTabelSekolahAsal();
      const lblT = state.filterAsalTingkat === 'all' ? 'Semua Tingkat (VII–IX)' : `Kelas ${state.filterAsalTingkat === '7' ? 'VII' : (state.filterAsalTingkat === '8' ? 'VIII' : 'IX')}`;
      if (foot) foot.innerHTML = `<span><i class="fas fa-school text-success me-1"></i> Cakupan: <strong>${lblT}</strong></span><span>Deteksi SD, MI &amp; Paket A</span>`;
    }
  }

  function bangunHtmlTabelGolonganPegawai() {
    const gData = state.rekapPegawai.golongan;
    const f = state.filterGolStatus;
    const grand = { gL: 0, gP: 0, gJ: 0, tL: 0, tP: 0, tJ: 0, aL: 0, aP: 0, aJ: 0 };
    let no = 1;
    let body = '';

    const thead = `
      <thead>
        <tr>
          <th rowspan="2" class="bp2-th-dark" style="width:28px;">No</th>
          <th rowspan="2" class="bp2-th-dark text-start ps-2" style="min-width:116px;">Status / Golongan</th>
          <th colspan="2" class="bp2-th-smp">Guru</th>
          <th rowspan="2" class="bp2-th-smp">Jml</th>
          <th colspan="2" class="bp2-th-pdk">Tendik</th>
          <th rowspan="2" class="bp2-th-pdk">Jml</th>
          <th colspan="2" class="bp2-th-all">Total</th>
          <th rowspan="2" class="bp2-th-all">Jml</th>
        </tr>
        <tr>
          <th class="bp2-th-sub-smp">L</th><th class="bp2-th-sub-smp">P</th>
          <th class="bp2-th-sub-pdk">L</th><th class="bp2-th-sub-pdk">P</th>
          <th class="bp2-th-sub-all">L</th><th class="bp2-th-sub-all">P</th>
        </tr>
      </thead>
    `;

    const tambahGrand = r => {
      grand.gL += r.gL; grand.gP += r.gP; grand.gJ += r.gJ;
      grand.tL += r.tL; grand.tP += r.tP; grand.tJ += r.tJ;
      grand.aL += r.aL; grand.aP += r.aP; grand.aJ += r.aJ;
    };

    const renderGroup = (rows, subLabel, badgeCls, subCls) => {
      if (!rows.length) return;
      const sub = { gL: 0, gP: 0, gJ: 0, tL: 0, tP: 0, tJ: 0, aL: 0, aP: 0, aJ: 0 };
      rows.forEach(r => {
        sub.gL += r.gL; sub.gP += r.gP; sub.gJ += r.gJ;
        sub.tL += r.tL; sub.tP += r.tP; sub.tJ += r.tJ;
        sub.aL += r.aL; sub.aP += r.aP; sub.aJ += r.aJ;
        body += `
          <tr class="bp2-row">
            <td class="text-muted">${no++}</td>
            <td class="text-start ps-2"><span class="bp2-kb ${badgeCls}">${escHtml(r.label)}</span></td>
            <td>${fmtNum(r.gL)}</td><td>${fmtNum(r.gP)}</td><td class="bp2-td-jml-smp">${r.gJ}</td>
            <td>${fmtNum(r.tL)}</td><td>${fmtNum(r.tP)}</td><td class="bp2-td-jml-pdk">${r.tJ}</td>
            <td>${fmtNum(r.aL)}</td><td>${fmtNum(r.aP)}</td><td class="bp2-td-jml-all">${r.aJ}</td>
          </tr>
        `;
      });
      tambahGrand(sub);
      body += `
        <tr class="${subCls}">
          <td colspan="2" class="text-start ps-2">${escHtml(subLabel)}</td>
          <td>${sub.gL}</td><td>${sub.gP}</td><td>${sub.gJ}</td>
          <td>${sub.tL}</td><td>${sub.tP}</td><td>${sub.tJ}</td>
          <td>${sub.aL}</td><td>${sub.aP}</td><td>${sub.aJ}</td>
        </tr>
      `;
    };

    if (f === 'all' || f === 'PNS') renderGroup(gData.pnsRows, 'JUMLAH PNS', 'bp2-kb-pns', 'bp2-sub-pns');
    if (f === 'all' || f === 'PPPK') renderGroup(gData.pppkRows, 'JUMLAH PPPK', 'bp2-kb-pppk', 'bp2-sub-pppk');
    if (f === 'all' || f === 'THL') {
      const r = gData.thlRow;
      if (r.aJ > 0 || f === 'THL') {
        tambahGrand(r);
        body += `
          <tr class="bp2-sub-thl">
            <td class="text-muted">${no++}</td>
            <td class="text-start ps-2"><span class="bp2-kb bp2-kb-thl">THL</span></td>
            <td>${r.gL}</td><td>${r.gP}</td><td>${r.gJ}</td>
            <td>${r.tL}</td><td>${r.tP}</td><td>${r.tJ}</td>
            <td>${r.aL}</td><td>${r.aP}</td><td>${r.aJ}</td>
          </tr>
        `;
      }
    }
    if (f === 'all' && gData.lainRow.aJ > 0) {
      const r = gData.lainRow;
      tambahGrand(r);
      body += `
        <tr class="bp2-row">
          <td class="text-muted">${no++}</td>
          <td class="text-start ps-2"><span class="bp2-kb bp2-kb-0">${escHtml(r.label)}</span></td>
          <td>${fmtNum(r.gL)}</td><td>${fmtNum(r.gP)}</td><td class="bp2-td-jml-smp">${r.gJ}</td>
          <td>${fmtNum(r.tL)}</td><td>${fmtNum(r.tP)}</td><td class="bp2-td-jml-pdk">${r.tJ}</td>
          <td>${fmtNum(r.aL)}</td><td>${fmtNum(r.aP)}</td><td class="bp2-td-jml-all">${r.aJ}</td>
        </tr>
      `;
    }

    if (!body) {
      return thead + '<tbody><tr><td colspan="11" class="text-center py-3 text-muted">Belum ada data pegawai pada kategori ini.</td></tr></tbody>';
    }

    body += `
      <tr class="bp2-grand">
        <td colspan="2" class="text-start ps-2">TOTAL KESELURUHAN</td>
        <td>${grand.gL}</td><td>${grand.gP}</td><td>${grand.gJ}</td>
        <td>${grand.tL}</td><td>${grand.tP}</td><td>${grand.tJ}</td>
        <td>${grand.aL}</td><td>${grand.aP}</td><td>${grand.aJ}</td>
      </tr>
    `;

    return thead + '<tbody>' + body + '</tbody>';
  }

  function bangunHtmlTabelMatriksPegawai(matriks, headerThemeCls) {
    const cols = matriks.cols;
    const r = matriks.rows;

    const thead = `
      <thead>
        <tr>
          <th class="bp2-th-dark text-start ps-2" style="min-width:128px;">Kategori Pegawai</th>
          ${cols.map(c => `<th class="${c.isExtra ? 'bp2-th-all' : headerThemeCls}">${escHtml(c.label)}</th>`).join('')}
          <th class="bp2-th-dark">Jml</th>
        </tr>
      </thead>
    `;

    const buildRow = (labelHtml, rowObj, trCls, isBoldVal) => `
      <tr class="${trCls}">
        <td class="text-start ps-2" style="white-space:nowrap;">${labelHtml}</td>
        ${cols.map(c => `<td>${isBoldVal ? rowObj[c.id] : fmtNum(rowObj[c.id])}</td>`).join('')}
        <td class="${trCls.includes('grand') ? '' : 'bp2-td-jml-all'}">${rowObj.__total__}</td>
      </tr>
    `;

    const body = `
      <tbody>
        ${buildRow('<i class="fas fa-mars text-primary me-1"></i> Guru — Laki-laki', r.gL, 'bp2-row', false)}
        ${buildRow('<i class="fas fa-venus text-danger me-1"></i> Guru — Perempuan', r.gP, 'bp2-row', false)}
        ${buildRow('Subtotal Guru', r.gSub, 'bp2-sub-pns', true)}
        ${buildRow('<i class="fas fa-mars text-primary me-1"></i> Tendik — Laki-laki', r.tL, 'bp2-row', false)}
        ${buildRow('<i class="fas fa-venus text-danger me-1"></i> Tendik — Perempuan', r.tP, 'bp2-row', false)}
        ${buildRow('Subtotal Tendik', r.tSub, 'bp2-sub-pppk', true)}
        ${buildRow('Total Laki-laki (L)', r.totL, 'bp2-sub-totlp', true)}
        ${buildRow('Total Perempuan (P)', r.totP, 'bp2-sub-totlp', true)}
        ${buildRow('TOTAL KESELURUHAN', r.grand, 'bp2-grand', true)}
      </tbody>
    `;

    return thead + body;
  }

  function bangunHtmlTabelPendidikanStatus(dataEdu) {
    const rows = dataEdu.rows;
    const g = dataEdu.grand;

    const thead = `
      <thead>
        <tr>
          <th rowspan="2" class="bp2-th-dark" style="width:26px;">No</th>
          <th rowspan="2" class="bp2-th-dark text-start ps-2" style="min-width:108px;">Pendidikan Terakhir</th>
          <th colspan="3" class="bp2-th-smp">PNS</th>
          <th colspan="3" class="bp2-th-pdk">PPPK</th>
          <th colspan="3" class="bp2-th-amber">THL</th>
          <th colspan="3" class="bp2-th-all">Total</th>
        </tr>
        <tr>
          <th class="bp2-th-sub-smp">L</th><th class="bp2-th-sub-smp">P</th><th class="bp2-th-sub-smp">Jml</th>
          <th class="bp2-th-sub-pdk">L</th><th class="bp2-th-sub-pdk">P</th><th class="bp2-th-sub-pdk">Jml</th>
          <th class="bp2-th-sub-amber">L</th><th class="bp2-th-sub-amber">P</th><th class="bp2-th-sub-amber">Jml</th>
          <th class="bp2-th-sub-all">L</th><th class="bp2-th-sub-all">P</th><th class="bp2-th-sub-all">Jml</th>
        </tr>
      </thead>
    `;

    let body = rows.map((r, idx) => `
      <tr class="bp2-row">
        <td class="text-muted">${idx + 1}</td>
        <td class="text-start ps-2"><span class="bp2-kb bp2-kb-edu">${escHtml(r.label)}</span></td>
        <td>${fmtNum(r.pnsL)}</td><td>${fmtNum(r.pnsP)}</td><td class="bp2-td-jml-smp">${fmtNum(r.pnsJ)}</td>
        <td>${fmtNum(r.pppkL)}</td><td>${fmtNum(r.pppkP)}</td><td class="bp2-td-jml-pdk">${fmtNum(r.pppkJ)}</td>
        <td>${fmtNum(r.thlL)}</td><td>${fmtNum(r.thlP)}</td><td class="bp2-td-jml-amber">${fmtNum(r.thlJ)}</td>
        <td>${fmtNum(r.totL)}</td><td>${fmtNum(r.totP)}</td><td class="bp2-td-jml-all">${r.totJ}</td>
      </tr>
    `).join('');

    body += `
      <tr class="bp2-grand">
        <td colspan="2" class="text-start ps-2">TOTAL KESELURUHAN</td>
        <td>${g.pnsL}</td><td>${g.pnsP}</td><td>${g.pnsJ}</td>
        <td>${g.pppkL}</td><td>${g.pppkP}</td><td>${g.pppkJ}</td>
        <td>${g.thlL}</td><td>${g.thlP}</td><td>${g.thlJ}</td>
        <td>${g.totL}</td><td>${g.totP}</td><td>${g.totJ}</td>
      </tr>
    `;

    return thead + '<tbody>' + body + '</tbody>';
  }

  function bangunHtmlTabelPendidikanTugasTendik(dataTugas) {
    const eduCols = dataTugas.eduCols;
    const rows = dataTugas.rows;
    const g = dataTugas.grand;

    const thead = `
      <thead>
        <tr>
          <th rowspan="2" class="bp2-th-dark" style="width:26px;">No</th>
          <th rowspan="2" class="bp2-th-dark text-start ps-2" style="min-width:120px;">Tugas Sebagai</th>
          <th colspan="${eduCols.length}" class="bp2-th-teal">Pendidikan Terakhir</th>
          <th colspan="2" class="bp2-th-all">JK</th>
          <th rowspan="2" class="bp2-th-dark">Jml</th>
        </tr>
        <tr>
          ${eduCols.map(c => `<th class="bp2-th-sub-all" title="${escHtml(c.label)}">${escHtml(c.short)}</th>`).join('')}
          <th class="bp2-th-sub-smp">L</th>
          <th class="bp2-th-sub-pdk">P</th>
        </tr>
      </thead>
    `;

    if (!rows.length) {
      return thead + `<tbody><tr><td colspan="${eduCols.length + 5}" class="text-center py-3 text-muted">Belum ada data tendik.</td></tr></tbody>`;
    }

    let body = rows.map((r, idx) => `
      <tr class="bp2-row">
        <td class="text-muted">${idx + 1}</td>
        <td class="text-start ps-2 fw-bold text-dark" style="white-space:nowrap;">${escHtml(r.tugas)}</td>
        ${eduCols.map(c => `<td>${fmtNum(r.counts[c.key] || 0)}</td>`).join('')}
        <td style="color:#1d4ed8; font-weight:${r.L ? '700' : '400'};">${fmtNum(r.L)}</td>
        <td style="color:#be185d; font-weight:${r.P ? '700' : '400'};">${fmtNum(r.P)}</td>
        <td class="bp2-td-jml-all">${r.jml}</td>
      </tr>
    `).join('');

    body += `
      <tr class="bp2-grand">
        <td colspan="2" class="text-start ps-2">TOTAL KESELURUHAN</td>
        ${eduCols.map(c => `<td>${g.counts[c.key] || 0}</td>`).join('')}
        <td>${g.L}</td>
        <td>${g.P}</td>
        <td>${g.jml}</td>
      </tr>
    `;

    return thead + '<tbody>' + body + '</tbody>';
  }

  function renderKartuRekapPegawai() {
    if (!state.rekapPegawai) return;

    document.querySelectorAll('#bp2-seg-pegawai button').forEach(btn => {
      btn.classList.toggle('active-green', btn.getAttribute('data-tab') === state.tabPegawai);
    });

    const subCtrl = document.getElementById('bp2-subctrl-pegawai');
    const content = document.getElementById('bp2-pegawai-content');
    const foot = document.getElementById('bp2-foot-pegawai');
    const totalPeg = state.guruList.length + state.tendikList.length;

    if (state.tabPegawai === 'golongan') {
      if (subCtrl) {
        subCtrl.innerHTML = `
          <div class="btn-group btn-group-sm">
            ${[['all', 'Semua'], ['PNS', 'PNS'], ['PPPK', 'PPPK'], ['THL', 'THL']].map(([v, lbl]) => `
              <button type="button" class="btn ${state.filterGolStatus === v ? 'btn-success' : 'btn-outline-secondary'} bp2-pill-tab"
                      onclick="filterGolonganPegawaiBeranda('${v}')">${lbl}</button>
            `).join('')}
          </div>
        `;
      }
      if (content) {
        content.innerHTML = `<div class="table-responsive"><table class="bp2-tbl">${bangunHtmlTabelGolonganPegawai()}</table></div>`;
      }
      if (foot) foot.innerHTML = `<span><i class="fas fa-award text-warning me-1"></i> Rincian Golongan PNS, PPPK &amp; THL</span><span>Total: <strong>${totalPeg}</strong> pegawai</span>`;
    } else if (state.tabPegawai === 'usia_peg') {
      if (subCtrl) {
        subCtrl.innerHTML = `
          <button type="button" class="btn btn-outline-dark bp2-btn-xs" onclick="bukaModalIntervalBeranda('usia')">
            <i class="fas fa-sliders-h me-1"></i>Atur / + Kolom
          </button>
        `;
      }
      if (content) {
        content.innerHTML = `<div class="table-responsive"><table class="bp2-tbl">${bangunHtmlTabelMatriksPegawai(state.rekapPegawai.matriksUsia, 'bp2-th-teal')}</table></div>`;
      }
      if (foot) foot.innerHTML = `<span><i class="fas fa-user-clock text-info me-1"></i> Satuan: <strong>Tahun (Usia Pegawai)</strong></span><span>Interval dapat diubah manual</span>`;
    } else if (state.tabPegawai === 'mk_peg') {
      if (subCtrl) {
        subCtrl.innerHTML = `
          <button type="button" class="btn btn-outline-dark bp2-btn-xs" onclick="bukaModalIntervalBeranda('mk')">
            <i class="fas fa-sliders-h me-1"></i>Atur / + Kolom
          </button>
        `;
      }
      if (content) {
        content.innerHTML = `<div class="table-responsive"><table class="bp2-tbl">${bangunHtmlTabelMatriksPegawai(state.rekapPegawai.matriksMk, 'bp2-th-purple')}</table></div>`;
      }
      if (foot) foot.innerHTML = `<span><i class="fas fa-briefcase text-primary me-1"></i> Satuan: <strong>Tahun (Masa Kerja Keseluruhan)</strong></span><span>Interval dapat diubah manual</span>`;
    } else {
      if (subCtrl) {
        subCtrl.innerHTML = `
          <div class="btn-group btn-group-sm">
            <button type="button" class="btn ${state.subTabPendidikan === 'guru' ? 'btn-success' : 'btn-outline-secondary'} bp2-pill-tab"
                    onclick="pilihSubTabPendidikanBeranda('guru')">Guru (${state.guruList.length})</button>
            <button type="button" class="btn ${state.subTabPendidikan === 'tendik' ? 'btn-success' : 'btn-outline-secondary'} bp2-pill-tab"
                    onclick="pilihSubTabPendidikanBeranda('tendik')">Tendik (${state.tendikList.length})</button>
          </div>
        `;
      }

      if (state.subTabPendidikan === 'guru') {
        if (content) {
          content.innerHTML = `
            <div class="bp2-subtbl-title">
              <span><i class="fas fa-chalkboard-teacher text-primary me-1"></i> Pendidikan Terakhir Guru (PNS, PPPK &amp; THL)</span>
              <span class="badge bg-primary-subtle text-primary rounded-pill">${state.guruList.length} Guru</span>
            </div>
            <div class="table-responsive">
              <table class="bp2-tbl">${bangunHtmlTabelPendidikanStatus(state.rekapPegawai.pendidikanGuru)}</table>
            </div>
          `;
        }
        if (foot) foot.innerHTML = `<span><i class="fas fa-graduation-cap text-primary me-1"></i> Otomatis mengambil jenjang tertinggi dari Riwayat Pendidikan Guru</span><span>Total: <strong>${state.guruList.length}</strong> guru</span>`;
      } else {
        if (content) {
          content.innerHTML = `
            <div class="bp2-subtbl-title">
              <span><i class="fas fa-users text-success me-1"></i> 1. Pendidikan Terakhir Tendik (PNS, PPPK &amp; THL)</span>
              <span class="badge bg-success-subtle text-success rounded-pill">${state.tendikList.length} Tendik</span>
            </div>
            <div class="table-responsive mb-3">
              <table class="bp2-tbl">${bangunHtmlTabelPendidikanStatus(state.rekapPegawai.pendidikanTendik)}</table>
            </div>

            <div class="bp2-subtbl-title">
              <span><i class="fas fa-id-card-alt text-info me-1"></i> 2. Pendidikan Terakhir Tendik Berdasarkan Tugas Sebagai</span>
              <span class="badge bg-info-subtle text-dark rounded-pill">${state.rekapPegawai.pendidikanTugasTendik.rows.length} Jenis Tugas</span>
            </div>
            <div class="table-responsive">
              <table class="bp2-tbl">${bangunHtmlTabelPendidikanTugasTendik(state.rekapPegawai.pendidikanTugasTendik)}</table>
            </div>
          `;
        }
        if (foot) foot.innerHTML = `<span><i class="fas fa-graduation-cap text-success me-1"></i> Jenjang tertinggi dari Riwayat Pendidikan + Tugas Sebagai Tendik</span><span>Total: <strong>${state.tendikList.length}</strong> tendik</span>`;
      }
    }
  }

  // ==========================================================================
  // 8. RENDER BERANDA STAF (LAYOUT SEJAJAR LURUS 2 KOLOM + PENGATUR TEMA ADMIN)
  // ==========================================================================
  function formatSubKpiPegawai(statObj) {
    let txt = `PNS: ${statObj.PNS} &bull; PPPK: ${statObj.PPPK} &bull; THL: ${statObj.THL}`;
    if (statObj.LAINNYA > 0) txt += ` &bull; Lain: ${statObj.LAINNYA}`;
    return txt;
  }

  function renderBerandaStaf(root) {
    const u = state.user;
    const sek = state.sekolah;
    const rekap = state.rekap;
    const peg = state.rekapPegawai;
    const isAdmin = isUserAdminAktif(u);

    const infoNipUser = (u.nip && ['kepsek', 'guru', 'tendik'].includes(u.roleKey))
      ? `<span class="bp2-chip"><i class="fas fa-id-badge"></i> NIP: ${escHtml(u.nip)}</span>`
      : '';

    const labelKs = sek.labelKepalaSekolah || 'Kepala Sekolah';
    const namaKsTampil = sek.namaKepalaSekolah || '-';
    const nipKsTampil = (sek.nipKepalaSekolah && sek.nipKepalaSekolah !== '-') ? ` (NIP: ${sek.nipKepalaSekolah})` : '';

    // Pengaturan tema HANYA tampil di Beranda Admin
    const htmlPengaturTemaAdmin = isAdmin ? `
      <div class="bp2-theme-switcher" title="Pengaturan Tema Global (Berlaku untuk semua user)">
        <button type="button" id="bp2-btn-tema-terang"
                class="bp2-theme-btn ${state.tema !== 'ramadhan' ? 'is-active-terang' : ''}"
                onclick="ubahTemaAplikasiBeranda('terang')">
          <i class="fas fa-sun"></i> Terang
        </button>
        <button type="button" id="bp2-btn-tema-ramadhan"
                class="bp2-theme-btn ${state.tema === 'ramadhan' ? 'is-active-ramadhan' : ''}"
                onclick="ubahTemaAplikasiBeranda('ramadhan')">
          <i class="fas fa-moon"></i> Ramadhan
        </button>
      </div>
    ` : '';

    root.innerHTML = `
      <!-- HERO BANNER MODERN -->
      <div class="bp2-hero mb-3">
        <div class="row align-items-center g-2 position-relative" style="z-index:2;">
          <div class="col-12 col-lg-7">
            <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
              <span class="bp2-chip"><span class="bp2-dot-live"></span> ${escHtml(u.roleLabel)}</span>
              <span class="bp2-chip"><i class="far fa-calendar-alt"></i> ${escHtml(formatTanggalLengkap())}</span>
              <span class="bp2-chip bp2-ramadhan-chip"><i class="fas fa-moon"></i> Ramadhan Kareem</span>
              ${infoNipUser}
            </div>
            <h4 class="fw-bold mb-1">${escHtml(getSapaanWaktu())}, ${escHtml(u.nama)}!</h4>
            <div class="small" style="opacity:.92;">
              Anda login sebagai <strong>${escHtml(u.roleLabel)}</strong> di <strong>${escHtml(sek.namaSekolah)}</strong>.
            </div>
          </div>
          <div class="col-12 col-lg-5 d-flex flex-wrap align-items-center justify-content-lg-end gap-2">
            ${htmlPengaturTemaAdmin}
            <button type="button" class="btn btn-light btn-sm rounded-pill px-3 fw-bold text-primary shadow-sm" onclick="refreshBerandaPro()">
              <i class="fas fa-sync-alt me-1" id="bp2-icon-refresh"></i> Segarkan
            </button>
          </div>
        </div>

        <div class="bp2-meta-strip position-relative" style="z-index:2;">
          <span><i class="fas fa-calendar-check me-1"></i>Tahun Pelajaran: <strong>${escHtml(sek.tahunPelajaran)}</strong></span>
          <span><i class="fas fa-clock me-1"></i>Semester: <strong>${escHtml(sek.semester)}</strong></span>
          <span><i class="fas fa-user-tie me-1"></i>${escHtml(labelKs)}: <strong>${escHtml(namaKsTampil)}</strong>${escHtml(nipKsTampil)}</span>
        </div>
      </div>

      <!-- 4 KARTU KPI WARNA SOLID -->
      <div class="row g-3 mb-3">
        <div class="col-6 col-xl-3">
          <div class="bp2-kpi-solid bp2-kpi-blue">
            <div>
              <div class="kpi-lbl">Jumlah Siswa</div>
              <div class="kpi-num">${rekap.totalAktif.toLocaleString('id-ID')}</div>
              <div class="kpi-sub">SMP: ${rekap.totalSMP} &bull; Pondok: ${rekap.totalPondok}</div>
            </div>
            <div class="bp2-kpi-icon"><i class="fas fa-user-graduate"></i></div>
          </div>
        </div>
        <div class="col-6 col-xl-3">
          <div class="bp2-kpi-solid bp2-kpi-green">
            <div>
              <div class="kpi-lbl">Total Kelas</div>
              <div class="kpi-num">${rekap.rows.length}</div>
              <div class="kpi-sub">L: ${rekap.totalL} &bull; P: ${rekap.totalP}</div>
            </div>
            <div class="bp2-kpi-icon"><i class="fas fa-chalkboard"></i></div>
          </div>
        </div>
        <div class="col-6 col-xl-3">
          <div class="bp2-kpi-solid bp2-kpi-amber">
            <div>
              <div class="kpi-lbl">Jumlah Guru</div>
              <div class="kpi-num">${peg.statGuru.total.toLocaleString('id-ID')}</div>
              <div class="kpi-sub">${formatSubKpiPegawai(peg.statGuru)}</div>
            </div>
            <div class="bp2-kpi-icon"><i class="fas fa-chalkboard-teacher"></i></div>
          </div>
        </div>
        <div class="col-6 col-xl-3">
          <div class="bp2-kpi-solid bp2-kpi-red">
            <div>
              <div class="kpi-lbl">Jumlah Tendik</div>
              <div class="kpi-num">${peg.statTendik.total.toLocaleString('id-ID')}</div>
              <div class="kpi-sub">${formatSubKpiPegawai(peg.statTendik)}</div>
            </div>
            <div class="bp2-kpi-icon"><i class="fas fa-users"></i></div>
          </div>
        </div>
      </div>

      <!-- WADAH STATISTIK & REKAP -->
      <div class="bp2-stats-wrapper" id="bp2-stats-wrapper">

        <!-- BARIS 1: 3 DIAGRAM DONAT / LINGKARAN -->
        <div class="row g-3 mb-3">
          <div class="col-12 col-lg-4">
            <div class="bp2-card h-100">
              <div class="bp2-card-head">
                <h6 class="bp2-card-title"><i class="fas fa-venus-mars text-primary me-1"></i> Siswa (Laki-laki / Perempuan)</h6>
              </div>
              <div class="p-3"><div class="bp2-chart-wrap-sm"><canvas id="bp2-ch-gender"></canvas></div></div>
            </div>
          </div>
          <div class="col-12 col-lg-4">
            <div class="bp2-card h-100">
              <div class="bp2-card-head">
                <h6 class="bp2-card-title"><i class="fas fa-layer-group text-success me-1"></i> Siswa Berdasarkan Tingkat</h6>
              </div>
              <div class="p-3"><div class="bp2-chart-wrap-sm"><canvas id="bp2-ch-tingkat"></canvas></div></div>
            </div>
          </div>
          <div class="col-12 col-lg-4">
            <div class="bp2-card h-100">
              <div class="bp2-card-head">
                <h6 class="bp2-card-title"><i class="fas fa-school text-warning me-1"></i> Status Siswa (Pondok / SMP)</h6>
              </div>
              <div class="p-3"><div class="bp2-chart-wrap-sm"><canvas id="bp2-ch-status"></canvas></div></div>
            </div>
          </div>
        </div>

        <!-- BARIS 2: 2 DIAGRAM BATANG SEJAJAR (col-xl-6 + col-xl-6) -->
        <div class="row g-3 mb-3">
          <div class="col-12 col-xl-6">
            <div class="bp2-card h-100">
              <div class="bp2-card-head">
                <h6 class="bp2-card-title"><i class="fas fa-chart-bar text-primary me-1"></i> Rincian Tingkat (L/P)</h6>
              </div>
              <div class="p-3"><div class="bp2-chart-wrap-lg"><canvas id="bp2-ch-bar-tingkat"></canvas></div></div>
            </div>
          </div>
          <div class="col-12 col-xl-6">
            <div class="bp2-card h-100">
              <div class="bp2-card-head">
                <h6 class="bp2-card-title"><i class="fas fa-chart-column text-success me-1"></i> Rincian Status (Pondok &amp; Reguler L/P)</h6>
              </div>
              <div class="p-3"><div class="bp2-chart-wrap-lg"><canvas id="bp2-ch-bar-status"></canvas></div></div>
            </div>
          </div>
        </div>

        <!-- BARIS 3: 2 KARTU REKAP SEJAJAR LURUS PAS DI BAWAH 2 DIAGRAM BATANG -->
        <div class="row g-3 align-items-stretch">
          <!-- KIRI: REKAP DATA SISWA -->
          <div class="col-12 col-xl-6">
            <div class="bp2-card h-100 d-flex flex-column">
              <div class="bp2-card-head d-flex flex-wrap justify-content-between align-items-center gap-2">
                <h6 class="bp2-card-title"><i class="fas fa-user-graduate text-primary me-1"></i> Rekap Data Siswa</h6>
                <div class="d-flex align-items-center gap-1">
                  <button type="button" class="btn btn-outline-primary bp2-btn-xs" title="Cetak Rekap Siswa Aktif" onclick="cetakAktifSiswaBeranda()">
                    <i class="fas fa-print me-1"></i>Cetak
                  </button>
                  <button type="button" class="btn btn-success bp2-btn-xs" title="Unduh Excel Rekap Siswa Aktif" onclick="unduhExcelAktifSiswaBeranda()">
                    <i class="fas fa-file-excel me-1"></i>Excel
                  </button>
                </div>
              </div>

              <div class="bp2-rekap-toolbar">
                <div class="bp2-seg-wrap" id="bp2-seg-siswa">
                  <button type="button" class="bp2-seg-btn" data-tab="jumlah" onclick="pilihTabRekapSiswaBeranda('jumlah')">
                    <i class="fas fa-table"></i> Jumlah Siswa
                  </button>
                  <button type="button" class="bp2-seg-btn" data-tab="usia" onclick="pilihTabRekapSiswaBeranda('usia')">
                    <i class="fas fa-birthday-cake"></i> Usia
                  </button>
                  <button type="button" class="bp2-seg-btn" data-tab="asal" onclick="pilihTabRekapSiswaBeranda('asal')">
                    <i class="fas fa-school"></i> Sekolah Asal
                  </button>
                </div>
                <div id="bp2-subctrl-siswa"></div>
              </div>

              <div class="table-responsive flex-grow-1 p-2">
                <table class="bp2-tbl" id="bp2-tbl-siswa-aktif"></table>
              </div>

              <div class="bp2-card-foot" id="bp2-foot-siswa"></div>
            </div>
          </div>

          <!-- KANAN: REKAP DATA PEGAWAI GURU & TENDIK -->
          <div class="col-12 col-xl-6">
            <div class="bp2-card h-100 d-flex flex-column">
              <div class="bp2-card-head d-flex flex-wrap justify-content-between align-items-center gap-2">
                <h6 class="bp2-card-title"><i class="fas fa-user-tie text-success me-1"></i> Rekap Data Pegawai (Guru &amp; Tendik)</h6>
                <div class="d-flex align-items-center gap-1">
                  <button type="button" class="btn btn-outline-primary bp2-btn-xs" title="Cetak Rekap Pegawai Aktif" onclick="cetakAktifPegawaiBeranda()">
                    <i class="fas fa-print me-1"></i>Cetak
                  </button>
                  <button type="button" class="btn btn-success bp2-btn-xs" title="Unduh Excel Rekap Pegawai Aktif" onclick="unduhExcelAktifPegawaiBeranda()">
                    <i class="fas fa-file-excel me-1"></i>Excel
                  </button>
                </div>
              </div>

              <div class="bp2-rekap-toolbar">
                <div class="bp2-seg-wrap" id="bp2-seg-pegawai">
                  <button type="button" class="bp2-seg-btn" data-tab="golongan" onclick="pilihTabRekapPegawaiBeranda('golongan')">
                    <i class="fas fa-award"></i> Golongan
                  </button>
                  <button type="button" class="bp2-seg-btn" data-tab="usia_peg" onclick="pilihTabRekapPegawaiBeranda('usia_peg')">
                    <i class="fas fa-user-clock"></i> Usia
                  </button>
                  <button type="button" class="bp2-seg-btn" data-tab="mk_peg" onclick="pilihTabRekapPegawaiBeranda('mk_peg')">
                    <i class="fas fa-briefcase"></i> Masa Kerja
                  </button>
                  <button type="button" class="bp2-seg-btn" data-tab="pendidikan" onclick="pilihTabRekapPegawaiBeranda('pendidikan')">
                    <i class="fas fa-graduation-cap"></i> Pendidikan
                  </button>
                </div>
                <div id="bp2-subctrl-pegawai"></div>
              </div>

              <div class="flex-grow-1 p-2" id="bp2-pegawai-content"></div>

              <div class="bp2-card-foot" id="bp2-foot-pegawai"></div>
            </div>
          </div>
        </div>

      </div>
    `;

    renderKartuRekapSiswa();
    renderKartuRekapPegawai();
    perbaruiTombolSwitcherTema();
    renderSemuaDiagram(rekap);
  }

  // ==========================================================================
  // 9. MODAL PENGATURAN INTERVAL MANUAL & TAMBAH KOLOM (USIA & MASA KERJA)
  // ==========================================================================
  function tutupModalIntervalBeranda() {
    const old = document.getElementById('bp2-modal-interval');
    if (old) old.remove();
    state.modalIntervalMode = null;
  }

  function renderIsiModalInterval() {
    const bodyList = document.getElementById('bp2-interval-rows');
    if (!bodyList) return;

    if (!state.modalIntervalDraft.length) {
      bodyList.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">Belum ada kolom interval. Klik Tambah Kolom.</td></tr>';
      return;
    }

    bodyList.innerHTML = state.modalIntervalDraft.map((item, idx) => `
      <tr>
        <td class="text-center fw-bold text-muted" style="width:32px;">${idx + 1}</td>
        <td>
          <input type="text" class="form-control form-control-sm" value="${escHtml(item.label)}"
                 placeholder="Otomatis"
                 onchange="ubahFieldDraftIntervalBeranda(${idx}, 'label', this.value)">
        </td>
        <td style="width:105px;">
          <input type="number" class="form-control form-control-sm text-center"
                 value="${item.min !== null && item.min !== undefined ? item.min : ''}"
                 placeholder="Tanpa min"
                 onchange="ubahFieldDraftIntervalBeranda(${idx}, 'min', this.value)">
        </td>
        <td style="width:105px;">
          <input type="number" class="form-control form-control-sm text-center"
                 value="${item.max !== null && item.max !== undefined ? item.max : ''}"
                 placeholder="Tanpa max"
                 onchange="ubahFieldDraftIntervalBeranda(${idx}, 'max', this.value)">
        </td>
        <td class="text-center" style="width:94px; white-space:nowrap;">
          <button type="button" class="btn btn-outline-secondary btn-sm py-0 px-1" title="Geser ke kiri" ${idx === 0 ? 'disabled' : ''} onclick="geserDraftIntervalBeranda(${idx}, -1)">
            <i class="fas fa-arrow-up"></i>
          </button>
          <button type="button" class="btn btn-outline-secondary btn-sm py-0 px-1" title="Geser ke kanan" ${idx === state.modalIntervalDraft.length - 1 ? 'disabled' : ''} onclick="geserDraftIntervalBeranda(${idx}, 1)">
            <i class="fas fa-arrow-down"></i>
          </button>
          <button type="button" class="btn btn-outline-danger btn-sm py-0 px-1" title="Hapus kolom" onclick="hapusDraftIntervalBeranda(${idx})">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>
    `).join('');
  }

  function bukaModalIntervalBeranda(mode) {
    tutupModalIntervalBeranda();
    state.modalIntervalMode = mode;
    state.modalIntervalDraft = cloneArray(mode === 'usia' ? state.intervalUsiaPeg : state.intervalMkPeg);

    const judul = mode === 'usia'
      ? 'Atur Interval Usia Pegawai (Tahun)'
      : 'Atur Interval Masa Kerja Keseluruhan (Tahun)';
    const contoh = mode === 'usia'
      ? 'Contoh: untuk "< 20" isi Min kosong & Max = 19; untuk "20 - 29" isi Min = 20 & Max = 29; untuk "> 59" isi Min = 60 & Max kosong.'
      : 'Contoh: untuk "< 5" isi Min kosong & Max = 4; untuk "5 - 9" isi Min = 5 & Max = 9; untuk "> 24" isi Min = 25 & Max kosong.';

    const wrap = document.createElement('div');
    wrap.id = 'bp2-modal-interval';
    wrap.className = 'bp2-modal-backdrop';
    wrap.innerHTML = `
      <div class="bp2-modal-box" onclick="event.stopPropagation()">
        <div class="bp2-modal-head">
          <div class="fw-bold" style="font-size:0.92rem;">
            <i class="fas fa-sliders-h me-2"></i>${escHtml(judul)}
          </div>
          <button type="button" class="btn-close btn-close-white" aria-label="Tutup" onclick="tutupModalIntervalBeranda()"></button>
        </div>
        <div class="bp2-modal-body">
          <div class="alert alert-info py-2 px-3 small mb-3 rounded-3">
            <i class="fas fa-info-circle me-1"></i> ${escHtml(contoh)}
          </div>
          <div class="table-responsive">
            <table class="table table-sm table-bordered align-middle mb-2" style="font-size:0.78rem;">
              <thead class="table-light text-center">
                <tr>
                  <th>#</th>
                  <th>Label Kolom</th>
                  <th>Batas Min (Th)</th>
                  <th>Batas Max (Th)</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody id="bp2-interval-rows"></tbody>
            </table>
          </div>
          <button type="button" class="btn btn-outline-primary btn-sm rounded-pill fw-bold" onclick="tambahDraftIntervalBeranda()">
            <i class="fas fa-plus me-1"></i> Tambah Kolom Interval Baru
          </button>
        </div>
        <div class="bp2-modal-foot">
          <button type="button" class="btn btn-outline-secondary btn-sm rounded-pill fw-bold" onclick="resetDraftIntervalBeranda()">
            <i class="fas fa-undo me-1"></i> Reset Default
          </button>
          <div class="d-flex gap-2">
            <button type="button" class="btn btn-light btn-sm rounded-pill border fw-bold" onclick="tutupModalIntervalBeranda()">Batal</button>
            <button type="button" class="btn btn-primary btn-sm rounded-pill px-3 fw-bold" onclick="simpanDraftIntervalBeranda()">
              <i class="fas fa-save me-1"></i> Simpan &amp; Terapkan
            </button>
          </div>
        </div>
      </div>
    `;
    wrap.addEventListener('click', tutupModalIntervalBeranda);
    document.body.appendChild(wrap);
    renderIsiModalInterval();
  }

  function ubahFieldDraftIntervalBeranda(idx, field, val) {
    if (!state.modalIntervalDraft[idx]) return;
    if (field === 'label') {
      state.modalIntervalDraft[idx].label = str(val);
    } else {
      const cleaned = str(val);
      state.modalIntervalDraft[idx][field] = cleaned === '' ? null : Number(cleaned);
    }
  }

  function tambahDraftIntervalBeranda() {
    const last = state.modalIntervalDraft[state.modalIntervalDraft.length - 1];
    let nextMin = 0;
    if (last) {
      if (last.max !== null && last.max !== undefined) nextMin = Number(last.max) + 1;
      else if (last.min !== null && last.min !== undefined) nextMin = Number(last.min) + 5;
    }
    const nextMax = nextMin + 4;
    state.modalIntervalDraft.push({
      id: `iv_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      label: `${nextMin} - ${nextMax}`,
      min: nextMin,
      max: nextMax
    });
    renderIsiModalInterval();
  }

  function hapusDraftIntervalBeranda(idx) {
    if (state.modalIntervalDraft.length <= 1) {
      if (typeof Swal !== 'undefined') Swal.fire('Minimal 1 Kolom', 'Minimal harus tersisa 1 kolom interval.', 'warning');
      return;
    }
    state.modalIntervalDraft.splice(idx, 1);
    renderIsiModalInterval();
  }

  function geserDraftIntervalBeranda(idx, delta) {
    const target = idx + delta;
    if (target < 0 || target >= state.modalIntervalDraft.length) return;
    const tmp = state.modalIntervalDraft[idx];
    state.modalIntervalDraft[idx] = state.modalIntervalDraft[target];
    state.modalIntervalDraft[target] = tmp;
    renderIsiModalInterval();
  }

  function resetDraftIntervalBeranda() {
    state.modalIntervalDraft = cloneArray(
      state.modalIntervalMode === 'usia' ? DEFAULT_INTERVAL_USIA_PEG : DEFAULT_INTERVAL_MK_PEG
    );
    renderIsiModalInterval();
  }

  function simpanDraftIntervalBeranda() {
    if (!state.modalIntervalDraft.length) return;
    const hasil = state.modalIntervalDraft.map((it, idx) => {
      const minV = (it.min === null || it.min === '' || it.min === undefined || isNaN(Number(it.min))) ? null : Number(it.min);
      const maxV = (it.max === null || it.max === '' || it.max === undefined || isNaN(Number(it.max))) ? null : Number(it.max);
      return {
        id: str(it.id) || `col_${idx + 1}`,
        label: str(it.label) || buatLabelIntervalOtomatis(minV, maxV),
        min: minV,
        max: maxV
      };
    });

    if (state.modalIntervalMode === 'usia') {
      state.intervalUsiaPeg = hasil;
      simpanIntervalKeStorage(STORAGE_KEY_USIA_PEG, hasil);
    } else {
      state.intervalMkPeg = hasil;
      simpanIntervalKeStorage(STORAGE_KEY_MK_PEG, hasil);
    }

    state.rekapPegawai = bangunRekapPegawaiLengkap(state.guruList, state.tendikList);
    renderKartuRekapPegawai();
    tutupModalIntervalBeranda();
  }

  // ==========================================================================
  // 10. RENDER BERANDA KHUSUS SISWA
  // ==========================================================================
  function bangunKalenderMiniHtml() {
    const now = new Date();
    const yr = now.getFullYear();
    const mo = now.getMonth();
    const today = now.getDate();

    const firstDay = new Date(yr, mo, 1).getDay();
    const startOffset = (firstDay + 6) % 7;
    const daysInMonth = new Date(yr, mo + 1, 0).getDate();

    const headers = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
    let html = `<div class="d-flex justify-content-between align-items-center mb-2">
      <span class="fw-bold text-dark small"><i class="far fa-calendar-alt text-primary me-1"></i> ${NAMA_BULAN[mo]} ${yr}</span>
      <span class="badge bg-primary-subtle text-primary rounded-pill" style="font-size:0.68rem;">Hari Ini: ${today}</span>
    </div>`;
    html += '<div class="bps-cal-grid">';
    headers.forEach((h, i) => {
      html += `<div class="bps-cal-hdr ${i === 6 ? 'text-danger' : ''}">${h}</div>`;
    });
    for (let i = 0; i < startOffset; i++) html += '<div></div>';
    for (let d = 1; d <= daysInMonth; d++) {
      const dow = (startOffset + d - 1) % 7;
      const isToday = d === today;
      const cls = `bps-cal-day ${isToday ? 'is-today' : ''} ${dow === 6 ? 'is-sun' : ''}`;
      html += `<div class="${cls}">${d}</div>`;
    }
    html += '</div>';
    return html;
  }

  function mulaiJamDigitalSiswa() {
    if (clockTimer) clearInterval(clockTimer);
    const update = () => {
      const el = document.getElementById('bps-jam-wib');
      if (!el) { clearInterval(clockTimer); clockTimer = null; return; }
      const d = new Date();
      el.textContent = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\./g, ':');
    };
    update();
    clockTimer = setInterval(update, 1000);
  }

  function renderBerandaSiswa(root) {
    destroyCharts();
    const u = state.user;
    const sek = state.sekolah;
    const sd = u.siswaDoc || {};

    const kelasInfo = parseKelasInfo(u.kelas || sd.kelas || '');
    const namaKelasTampil = kelasInfo.namaKelas === 'BELUM DIATUR' ? '-' : kelasInfo.namaKelas;

    const temanKelas = state.siswaList.filter(s => {
      if (isStatusNonAktif(s)) return false;
      const k = parseKelasInfo(s.kelas || s.rombel || s.Rombel || s['Rombel Saat Ini']).namaKelas;
      return namaKelasTampil !== '-' && k === namaKelasTampil;
    });

    const jmlKelas = temanKelas.length;
    const jmlL = temanKelas.filter(s => !isPerempuan(s.jk || s.JK)).length;
    const jmlP = temanKelas.filter(s => isPerempuan(s.jk || s.JK)).length;

    const inisial = str(u.nama).split(/\s+/).slice(0, 2).map(w => w.charAt(0).toUpperCase()).join('') || 'S';
    const avatarHtml = u.foto ? `<img src="${u.foto}" alt="Foto Siswa">` : escHtml(inisial);

    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    const quote = MOTIVASI_HARIAN[dayOfYear % MOTIVASI_HARIAN.length];

    const ttlTeks = [str(sd.tempatLahir || sd.tempat), formatTglIndo(sd.tanggalLahir || sd.tgl)]
      .filter(x => x && x !== '-').join(', ') || '-';
    const statusSiswa = ambilFieldStatus(sd) || 'Aktif';
    const labelKs = sek.labelKepalaSekolah || 'Kepala Sekolah';
    const namaKsTampil = sek.namaKepalaSekolah || '-';
    const nipKsTampil = (sek.nipKepalaSekolah && sek.nipKepalaSekolah !== '-') ? sek.nipKepalaSekolah : '-';

    root.innerHTML = `
      <div class="bps-hero mb-4">
        <div class="row align-items-center g-3 position-relative" style="z-index:2;">
          <div class="col-12 col-lg-8 d-flex align-items-center gap-3">
            <div class="bps-avatar">${avatarHtml}</div>
            <div>
              <div class="d-flex flex-wrap gap-2 mb-1">
                <span class="bp2-chip"><span class="bp2-dot-live"></span> Portal Siswa</span>
                <span class="bp2-chip"><i class="fas fa-graduation-cap"></i> Kelas ${escHtml(namaKelasTampil)}</span>
                <span class="bp2-chip"><i class="fas fa-check-circle"></i> ${escHtml(statusSiswa)}</span>
                <span class="bp2-chip bp2-ramadhan-chip"><i class="fas fa-moon"></i> Ramadhan Kareem</span>
              </div>
              <h3 class="fw-bold mb-1">${escHtml(getSapaanWaktu())}, ${escHtml(u.nama)}!</h3>
              <div class="small" style="opacity:.9;">
                ${escHtml(sek.namaSekolah)} &bull; Tahun Pelajaran <strong>${escHtml(sek.tahunPelajaran)}</strong> &bull; Semester <strong>${escHtml(sek.semester)}</strong>
              </div>
            </div>
          </div>
          <div class="col-12 col-lg-4 d-flex justify-content-lg-end">
            <div class="bps-clock-box">
              <div class="bps-clock-time" id="bps-jam-wib">--:--:--</div>
              <div class="small mt-1" style="opacity:.85; font-size:0.72rem;">${escHtml(formatTanggalLengkap())}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-12 col-md-4">
          <div class="bp2-kpi-solid bp2-kpi-blue">
            <div>
              <div class="kpi-lbl">Jumlah Siswa Kelas ${escHtml(namaKelasTampil)}</div>
              <div class="kpi-num">${jmlKelas}</div>
              <div class="kpi-sub">Total Teman Sekelas Aktif</div>
            </div>
            <div class="bp2-kpi-icon"><i class="fas fa-users"></i></div>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="bp2-kpi-solid bp2-kpi-green">
            <div>
              <div class="kpi-lbl">Jumlah Laki-laki</div>
              <div class="kpi-num">${jmlL}</div>
              <div class="kpi-sub">${persen(jmlL, jmlKelas)} dari Kelas ${escHtml(namaKelasTampil)}</div>
            </div>
            <div class="bp2-kpi-icon"><i class="fas fa-male"></i></div>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="bp2-kpi-solid bp2-kpi-pink">
            <div>
              <div class="kpi-lbl">Jumlah Perempuan</div>
              <div class="kpi-num">${jmlP}</div>
              <div class="kpi-sub">${persen(jmlP, jmlKelas)} dari Kelas ${escHtml(namaKelasTampil)}</div>
            </div>
            <div class="bp2-kpi-icon"><i class="fas fa-female"></i></div>
          </div>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-12 col-lg-7 d-flex flex-column gap-3">
          <div class="bps-idcard">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-3 position-relative" style="z-index:2;">
              <div>
                <div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:1.2px; color:#93c5fd; font-weight:700;">Kartu Pelajar Digital</div>
                <div class="fw-bold" style="font-size:1.02rem;">${escHtml(sek.namaSekolah)}</div>
              </div>
              <span class="badge bg-warning text-dark rounded-pill px-3 py-1 fw-bold" style="font-size:0.7rem;">
                Kelas ${escHtml(namaKelasTampil)}
              </span>
            </div>

            <div class="d-flex flex-column flex-sm-row align-items-sm-center gap-3 position-relative" style="z-index:2;">
              <div class="bps-id-photo">${avatarHtml}</div>
              <div class="flex-grow-1 bps-id-grid">
                <div>
                  <div class="bps-id-lbl">Nama Lengkap</div>
                  <div class="bps-id-val">${escHtml(u.nama)}</div>
                </div>
                <div>
                  <div class="bps-id-lbl">NIS / NISN</div>
                  <div class="bps-id-val">${escHtml(u.nis || '-')} / ${escHtml(u.nisn || '-')}</div>
                </div>
                <div>
                  <div class="bps-id-lbl">Tempat, Tanggal Lahir</div>
                  <div class="bps-id-val">${escHtml(ttlTeks)}</div>
                </div>
                <div>
                  <div class="bps-id-lbl">Status / Jenis Kelamin</div>
                  <div class="bps-id-val">${escHtml(statusSiswa)} &bull; ${isPerempuan(sd.jk || sd.JK) ? 'Perempuan' : (str(sd.jk || sd.JK).toUpperCase().startsWith('L') ? 'Laki-laki' : '-')}</div>
                </div>
              </div>
            </div>

            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 pt-2 border-top border-light border-opacity-25 position-relative" style="z-index:2; font-size:0.72rem; color:#cbd5e1;">
              <span><i class="fas fa-shield-alt text-info me-1"></i> Terverifikasi Sistem SI IPIN</span>
              <span>TP ${escHtml(sek.tahunPelajaran)} &bull; Semester ${escHtml(sek.semester)}</span>
            </div>
          </div>

          <div class="bps-quote shadow-sm">
            <div class="d-flex align-items-start gap-3">
              <div class="fs-2 lh-1 opacity-50"><i class="fas fa-quote-left"></i></div>
              <div>
                <div class="fw-bold small text-uppercase mb-1" style="letter-spacing:.6px; color:#b45309;">Motivasi Belajar Hari Ini</div>
                <div class="fw-semibold" style="font-size:0.96rem;">"${escHtml(quote.teks)}"</div>
                <div class="small mt-1 fw-bold" style="color:#92400e;">— ${escHtml(quote.tokoh)}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-lg-5 d-flex flex-column gap-3">
          <div class="bp2-card p-3">
            ${bangunKalenderMiniHtml()}
          </div>

          <div class="bp2-card p-3 flex-grow-1">
            <h6 class="bp2-card-title mb-2"><i class="fas fa-school text-primary me-1"></i> Informasi Sekolah</h6>
            <div class="d-flex flex-column gap-2 small">
              <div class="p-2 px-3 rounded-3 bg-light border d-flex justify-content-between gap-2">
                <span class="text-muted">Sekolah</span>
                <span class="fw-bold text-dark text-end">${escHtml(sek.namaSekolah)}</span>
              </div>
              <div class="p-2 px-3 rounded-3 bg-light border d-flex justify-content-between gap-2">
                <span class="text-muted">Tahun Pelajaran</span>
                <span class="fw-bold text-dark">${escHtml(sek.tahunPelajaran)} (${escHtml(sek.semester)})</span>
              </div>
              <div class="p-2 px-3 rounded-3 bg-light border d-flex justify-content-between gap-2">
                <span class="text-muted">${escHtml(labelKs)}</span>
                <span class="fw-bold text-dark text-end">${escHtml(namaKsTampil)}</span>
              </div>
              <div class="p-2 px-3 rounded-3 bg-light border d-flex justify-content-between gap-2">
                <span class="text-muted">NIP ${escHtml(labelKs)}</span>
                <span class="fw-bold text-dark">${escHtml(nipKsTampil)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    mulaiJamDigitalSiswa();
  }

  // ==========================================================================
  // 11. SWITCHER TAB & FILTER INTERAKTIF
  // ==========================================================================
  function pilihTabRekapSiswaBeranda(tab) {
    if (!['jumlah', 'usia', 'asal'].includes(tab)) return;
    state.tabSiswa = tab;
    renderKartuRekapSiswa();
  }

  function pilihTabRekapPegawaiBeranda(tab) {
    if (!['golongan', 'usia_peg', 'mk_peg', 'pendidikan'].includes(tab)) return;
    state.tabPegawai = tab;
    renderKartuRekapPegawai();
  }

  function pilihSubTabPendidikanBeranda(sub) {
    if (!['guru', 'tendik'].includes(sub)) return;
    state.subTabPendidikan = sub;
    renderKartuRekapPegawai();
  }

  function filterRekapTingkatBeranda(t) {
    state.filterTingkat = String(t || 'all');
    renderKartuRekapSiswa();
  }

  function ubahFilterUsiaBeranda(statusKey) {
    state.filterUsiaStatus = ['all', 'smp', 'pondok'].includes(statusKey) ? statusKey : 'all';
    renderKartuRekapSiswa();
  }

  function filterSekolahAsalBeranda(t) {
    state.filterAsalTingkat = String(t || 'all');
    renderKartuRekapSiswa();
  }

  function filterGolonganPegawaiBeranda(g) {
    state.filterGolStatus = ['all', 'PNS', 'PPPK', 'THL'].includes(g) ? g : 'all';
    renderKartuRekapPegawai();
  }

  // ==========================================================================
  // 12. BUILDER EXCEL PER PILIHAN AKTIF & CETAK ELEGAN
  // ==========================================================================
  function cekXlsxSiap() {
    if (typeof XLSX === 'undefined') {
      if (typeof Swal !== 'undefined') Swal.fire('Library Belum Siap', 'SheetJS (XLSX) belum dimuat.', 'error');
      return false;
    }
    return true;
  }

  function buatSheetRekapJumlahSiswa() {
    const sek = state.sekolah;
    const rows = state.filterTingkat === 'all'
      ? state.rekap.rows
      : state.rekap.rows.filter(r => String(r.tingkatNum) === String(state.filterTingkat));

    const aoa = [
      ['REKAP DATA JUMLAH SISWA'],
      [`${sek.namaSekolah} | TP ${sek.tahunPelajaran} | Semester ${sek.semester}`],
      [],
      ['No', 'Rombel / Kelas', 'Seluruh Siswa', '', 'Jumlah', 'Siswa SMP', '', 'Jumlah', 'Siswa Pondok', '', 'Jumlah'],
      ['', '', 'L', 'P', '', 'L', 'P', '', 'L', 'P', '']
    ];

    const merges = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 10 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 10 } },
      { s: { r: 3, c: 0 }, e: { r: 4, c: 0 } },
      { s: { r: 3, c: 1 }, e: { r: 4, c: 1 } },
      { s: { r: 3, c: 2 }, e: { r: 3, c: 3 } },
      { s: { r: 3, c: 4 }, e: { r: 4, c: 4 } },
      { s: { r: 3, c: 5 }, e: { r: 3, c: 6 } },
      { s: { r: 3, c: 7 }, e: { r: 4, c: 7 } },
      { s: { r: 3, c: 8 }, e: { r: 3, c: 9 } },
      { s: { r: 3, c: 10 }, e: { r: 4, c: 10 } }
    ];

    const grupMap = new Map();
    rows.forEach(r => {
      if (!grupMap.has(r.tingkatLabel)) grupMap.set(r.tingkatLabel, []);
      grupMap.get(r.tingkatLabel).push(r);
    });

    const grand = { totL: 0, totP: 0, totJml: 0, smpL: 0, smpP: 0, smpJml: 0, pdkL: 0, pdkP: 0, pdkJml: 0 };
    let no = 1;

    grupMap.forEach((items, label) => {
      const sub = { totL: 0, totP: 0, totJml: 0, smpL: 0, smpP: 0, smpJml: 0, pdkL: 0, pdkP: 0, pdkJml: 0 };
      items.forEach(r => {
        aoa.push([no++, r.kelas, r.totL, r.totP, r.totJml, r.smpL, r.smpP, r.smpJml, r.pdkL, r.pdkP, r.pdkJml]);
        sub.totL += r.totL; sub.totP += r.totP; sub.totJml += r.totJml;
        sub.smpL += r.smpL; sub.smpP += r.smpP; sub.smpJml += r.smpJml;
        sub.pdkL += r.pdkL; sub.pdkP += r.pdkP; sub.pdkJml += r.pdkJml;
      });
      const subIdx = aoa.length;
      aoa.push([
        `JML KELAS ${label}`, '',
        sub.totL, sub.totP, sub.totJml,
        sub.smpL, sub.smpP, sub.smpJml,
        sub.pdkL, sub.pdkP, sub.pdkJml
      ]);
      merges.push({ s: { r: subIdx, c: 0 }, e: { r: subIdx, c: 1 } });

      grand.totL += sub.totL; grand.totP += sub.totP; grand.totJml += sub.totJml;
      grand.smpL += sub.smpL; grand.smpP += sub.smpP; grand.smpJml += sub.smpJml;
      grand.pdkL += sub.pdkL; grand.pdkP += sub.pdkP; grand.pdkJml += sub.pdkJml;
    });

    const grandIdx = aoa.length;
    aoa.push([
      'TOTAL KESELURUHAN', '',
      grand.totL, grand.totP, grand.totJml,
      grand.smpL, grand.smpP, grand.smpJml,
      grand.pdkL, grand.pdkP, grand.pdkJml
    ]);
    merges.push({ s: { r: grandIdx, c: 0 }, e: { r: grandIdx, c: 1 } });

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!merges'] = merges;
    ws['!cols'] = [
      { wch: 5 }, { wch: 18 },
      { wch: 7 }, { wch: 7 }, { wch: 9 },
      { wch: 7 }, { wch: 7 }, { wch: 9 },
      { wch: 7 }, { wch: 7 }, { wch: 9 }
    ];
    return { name: 'Jumlah Siswa', ws };
  }

  function buatSheetRekapUsiaSiswa() {
    const sek = state.sekolah;
    const src = state.rekap.usia[state.filterUsiaStatus] || state.rekap.usia.all;
    const lblKat = state.filterUsiaStatus === 'smp'
      ? 'Siswa SMP'
      : (state.filterUsiaStatus === 'pondok' ? 'Siswa Pondok' : 'Seluruh Siswa Aktif');

    const keys = AGE_BUCKETS_SISWA.map(b => b.key);
    if (src.unknown && src.unknown.jml > 0) keys.push('unknown');

    let totL = 0, totP = 0, totJml = 0;
    keys.forEach(k => { totL += src[k].L; totP += src[k].P; totJml += src[k].jml; });

    const aoa = [
      [`REKAP USIA SISWA (${lblKat.toUpperCase()})`],
      [`${sek.namaSekolah} | TP ${sek.tahunPelajaran} | Semester ${sek.semester} | Per ${formatTanggalLengkap()}`],
      [],
      ['No', 'Rentang Usia Siswa', 'Laki-laki (L)', 'Perempuan (P)', 'Jumlah', 'Persentase']
    ];

    keys.forEach((k, idx) => {
      const b = src[k];
      aoa.push([idx + 1, b.label, b.L, b.P, b.jml, persen(b.jml, totJml)]);
    });

    const grandIdx = aoa.length;
    aoa.push(['TOTAL KESELURUHAN', '', totL, totP, totJml, '100%']);

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 5 } },
      { s: { r: grandIdx, c: 0 }, e: { r: grandIdx, c: 1 } }
    ];
    ws['!cols'] = [{ wch: 5 }, { wch: 24 }, { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 13 }];
    return { name: 'Usia Siswa', ws };
  }

  function buatSheetRekapSekolahAsal() {
    const sek = state.sekolah;
    const src = state.rekap.sekolahAsal[state.filterAsalTingkat] || state.rekap.sekolahAsal.all;
    const lblT = state.filterAsalTingkat === 'all'
      ? 'Semua Tingkat (VII-IX)'
      : `Kelas ${state.filterAsalTingkat === '7' ? 'VII' : (state.filterAsalTingkat === '8' ? 'VIII' : 'IX')}`;

    const keys = ['sd', 'mi', 'paket_a'];
    if (src.lainnya.jml > 0) keys.push('lainnya');
    if (src.belum.jml > 0) keys.push('belum');

    let totL = 0, totP = 0, totJml = 0;
    keys.forEach(k => { totL += src[k].L; totP += src[k].P; totJml += src[k].jml; });

    const aoa = [
      [`REKAP SEKOLAH ASAL SISWA (${lblT.toUpperCase()})`],
      [`${sek.namaSekolah} | TP ${sek.tahunPelajaran} | Semester ${sek.semester}`],
      [],
      ['No', 'Sekolah Asal', 'Laki-laki (L)', 'Perempuan (P)', 'Jumlah', 'Persentase']
    ];

    keys.forEach((k, idx) => {
      const b = src[k];
      aoa.push([idx + 1, b.label, b.L, b.P, b.jml, persen(b.jml, totJml)]);
    });

    const grandIdx = aoa.length;
    aoa.push(['TOTAL KESELURUHAN', '', totL, totP, totJml, '100%']);

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 5 } },
      { s: { r: grandIdx, c: 0 }, e: { r: grandIdx, c: 1 } }
    ];
    ws['!cols'] = [{ wch: 5 }, { wch: 24 }, { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 13 }];
    return { name: 'Sekolah Asal', ws };
  }

  function buatSheetRekapGolonganPegawai() {
    const sek = state.sekolah;
    const gData = state.rekapPegawai.golongan;
    const f = state.filterGolStatus;
    const grand = { gL: 0, gP: 0, gJ: 0, tL: 0, tP: 0, tJ: 0, aL: 0, aP: 0, aJ: 0 };

    const aoa = [
      ['REKAP DATA PEGAWAI BERDASARKAN STATUS & GOLONGAN'],
      [`${sek.namaSekolah} | TP ${sek.tahunPelajaran} | Semester ${sek.semester}`],
      [],
      ['No', 'Status / Golongan', 'Guru', '', 'Jml', 'Tendik', '', 'Jml', 'Total', '', 'Jml'],
      ['', '', 'L', 'P', '', 'L', 'P', '', 'L', 'P', '']
    ];

    const merges = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 10 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 10 } },
      { s: { r: 3, c: 0 }, e: { r: 4, c: 0 } },
      { s: { r: 3, c: 1 }, e: { r: 4, c: 1 } },
      { s: { r: 3, c: 2 }, e: { r: 3, c: 3 } },
      { s: { r: 3, c: 4 }, e: { r: 4, c: 4 } },
      { s: { r: 3, c: 5 }, e: { r: 3, c: 6 } },
      { s: { r: 3, c: 7 }, e: { r: 4, c: 7 } },
      { s: { r: 3, c: 8 }, e: { r: 3, c: 9 } },
      { s: { r: 3, c: 10 }, e: { r: 4, c: 10 } }
    ];

    let no = 1;
    const tambahGrand = r => {
      grand.gL += r.gL; grand.gP += r.gP; grand.gJ += r.gJ;
      grand.tL += r.tL; grand.tP += r.tP; grand.tJ += r.tJ;
      grand.aL += r.aL; grand.aP += r.aP; grand.aJ += r.aJ;
    };

    const pushGroup = (rows, subLabel) => {
      if (!rows.length) return;
      const sub = { gL: 0, gP: 0, gJ: 0, tL: 0, tP: 0, tJ: 0, aL: 0, aP: 0, aJ: 0 };
      rows.forEach(r => {
        aoa.push([no++, r.label, r.gL, r.gP, r.gJ, r.tL, r.tP, r.tJ, r.aL, r.aP, r.aJ]);
        sub.gL += r.gL; sub.gP += r.gP; sub.gJ += r.gJ;
        sub.tL += r.tL; sub.tP += r.tP; sub.tJ += r.tJ;
        sub.aL += r.aL; sub.aP += r.aP; sub.aJ += r.aJ;
      });
      const subIdx = aoa.length;
      aoa.push([subLabel, '', sub.gL, sub.gP, sub.gJ, sub.tL, sub.tP, sub.tJ, sub.aL, sub.aP, sub.aJ]);
      merges.push({ s: { r: subIdx, c: 0 }, e: { r: subIdx, c: 1 } });
      tambahGrand(sub);
    };

    if (f === 'all' || f === 'PNS') pushGroup(gData.pnsRows, 'JUMLAH PNS');
    if (f === 'all' || f === 'PPPK') pushGroup(gData.pppkRows, 'JUMLAH PPPK');
    if (f === 'all' || f === 'THL') {
      const r = gData.thlRow;
      if (r.aJ > 0 || f === 'THL') {
        aoa.push([no++, 'THL', r.gL, r.gP, r.gJ, r.tL, r.tP, r.tJ, r.aL, r.aP, r.aJ]);
        tambahGrand(r);
      }
    }
    if (f === 'all' && gData.lainRow.aJ > 0) {
      const r = gData.lainRow;
      aoa.push([no++, r.label, r.gL, r.gP, r.gJ, r.tL, r.tP, r.tJ, r.aL, r.aP, r.aJ]);
      tambahGrand(r);
    }

    const grandIdx = aoa.length;
    aoa.push([
      'TOTAL KESELURUHAN', '',
      grand.gL, grand.gP, grand.gJ,
      grand.tL, grand.tP, grand.tJ,
      grand.aL, grand.aP, grand.aJ
    ]);
    merges.push({ s: { r: grandIdx, c: 0 }, e: { r: grandIdx, c: 1 } });

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!merges'] = merges;
    ws['!cols'] = [
      { wch: 5 }, { wch: 26 },
      { wch: 7 }, { wch: 7 }, { wch: 8 },
      { wch: 7 }, { wch: 7 }, { wch: 8 },
      { wch: 7 }, { wch: 7 }, { wch: 8 }
    ];
    return { name: 'Golongan Pegawai', ws };
  }

  function buatSheetRekapMatriksPegawai(matriks, judul, sheetName) {
    const sek = state.sekolah;
    const cols = matriks.cols;
    const r = matriks.rows;
    const lastCol = cols.length + 1;

    const aoa = [
      [judul],
      [`${sek.namaSekolah} | TP ${sek.tahunPelajaran} | Semester ${sek.semester} | Per ${formatTanggalLengkap()}`],
      [],
      ['Kategori Pegawai'].concat(cols.map(c => c.label)).concat(['Jumlah'])
    ];

    const pushRow = (lbl, rowObj) => {
      aoa.push([lbl].concat(cols.map(c => rowObj[c.id] || 0)).concat([rowObj.__total__ || 0]));
    };

    pushRow('Guru - Laki-laki', r.gL);
    pushRow('Guru - Perempuan', r.gP);
    pushRow('Subtotal Guru', r.gSub);
    pushRow('Tendik - Laki-laki', r.tL);
    pushRow('Tendik - Perempuan', r.tP);
    pushRow('Subtotal Tendik', r.tSub);
    pushRow('Total Laki-laki (L)', r.totL);
    pushRow('Total Perempuan (P)', r.totP);
    pushRow('TOTAL KESELURUHAN', r.grand);

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: lastCol } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: lastCol } }
    ];
    ws['!cols'] = [{ wch: 24 }].concat(cols.map(() => ({ wch: 12 }))).concat([{ wch: 10 }]);
    return { name: sheetName, ws };
  }

  function buatSheetRekapPendidikanStatus(dataEdu, jenisLabel, sheetName) {
    const sek = state.sekolah;
    const g = dataEdu.grand;

    const aoa = [
      [`REKAP PENDIDIKAN TERAKHIR ${jenisLabel.toUpperCase()} (PNS, PPPK & THL)`],
      [`${sek.namaSekolah} | TP ${sek.tahunPelajaran} | Semester ${sek.semester}`],
      [],
      ['No', 'Pendidikan Terakhir', 'PNS', '', '', 'PPPK', '', '', 'THL', '', '', 'Total', '', ''],
      ['', '', 'L', 'P', 'Jml', 'L', 'P', 'Jml', 'L', 'P', 'Jml', 'L', 'P', 'Jml']
    ];

    dataEdu.rows.forEach((r, idx) => {
      aoa.push([
        idx + 1, r.label,
        r.pnsL, r.pnsP, r.pnsJ,
        r.pppkL, r.pppkP, r.pppkJ,
        r.thlL, r.thlP, r.thlJ,
        r.totL, r.totP, r.totJ
      ]);
    });

    const grandIdx = aoa.length;
    aoa.push([
      'TOTAL KESELURUHAN', '',
      g.pnsL, g.pnsP, g.pnsJ,
      g.pppkL, g.pppkP, g.pppkJ,
      g.thlL, g.thlP, g.thlJ,
      g.totL, g.totP, g.totJ
    ]);

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 13 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 13 } },
      { s: { r: 3, c: 0 }, e: { r: 4, c: 0 } },
      { s: { r: 3, c: 1 }, e: { r: 4, c: 1 } },
      { s: { r: 3, c: 2 }, e: { r: 3, c: 4 } },
      { s: { r: 3, c: 5 }, e: { r: 3, c: 7 } },
      { s: { r: 3, c: 8 }, e: { r: 3, c: 10 } },
      { s: { r: 3, c: 11 }, e: { r: 3, c: 13 } },
      { s: { r: grandIdx, c: 0 }, e: { r: grandIdx, c: 1 } }
    ];
    ws['!cols'] = [{ wch: 5 }, { wch: 22 }].concat(Array(12).fill({ wch: 7 }));
    return { name: sheetName, ws };
  }

  function buatSheetRekapPendidikanTugasTendik(dataTugas) {
    const sek = state.sekolah;
    const eduCols = dataTugas.eduCols;
    const g = dataTugas.grand;
    const lastCol = eduCols.length + 4;

    const aoa = [
      ['REKAP PENDIDIKAN TERAKHIR TENDIK BERDASARKAN TUGAS SEBAGAI'],
      [`${sek.namaSekolah} | TP ${sek.tahunPelajaran} | Semester ${sek.semester}`],
      [],
      ['No', 'Tugas Sebagai', 'Pendidikan Terakhir'].concat(Array(Math.max(0, eduCols.length - 1)).fill('')).concat(['JK', '', 'Jumlah']),
      ['', ''].concat(eduCols.map(c => c.short)).concat(['L', 'P', ''])
    ];

    dataTugas.rows.forEach((r, idx) => {
      aoa.push(
        [idx + 1, r.tugas]
          .concat(eduCols.map(c => r.counts[c.key] || 0))
          .concat([r.L, r.P, r.jml])
      );
    });

    const grandIdx = aoa.length;
    aoa.push(
      ['TOTAL KESELURUHAN', '']
        .concat(eduCols.map(c => g.counts[c.key] || 0))
        .concat([g.L, g.P, g.jml])
    );

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: lastCol } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: lastCol } },
      { s: { r: 3, c: 0 }, e: { r: 4, c: 0 } },
      { s: { r: 3, c: 1 }, e: { r: 4, c: 1 } },
      { s: { r: 3, c: 2 }, e: { r: 3, c: 1 + eduCols.length } },
      { s: { r: 3, c: 2 + eduCols.length }, e: { r: 3, c: 3 + eduCols.length } },
      { s: { r: 3, c: lastCol }, e: { r: 4, c: lastCol } },
      { s: { r: grandIdx, c: 0 }, e: { r: grandIdx, c: 1 } }
    ];
    ws['!cols'] = [{ wch: 5 }, { wch: 28 }]
      .concat(eduCols.map(() => ({ wch: 7 })))
      .concat([{ wch: 7 }, { wch: 7 }, { wch: 9 }]);
    return { name: 'Tugas Tendik', ws };
  }

  function eksporWorkbookExcel(sheetList, namaFileDasar) {
    if (!cekXlsxSiap()) return;
    const wb = XLSX.utils.book_new();
    sheetList.forEach(sh => {
      const safeName = str(sh.name).replace(/[\\/?*[\]:]/g, '').slice(0, 31) || 'Rekap';
      XLSX.utils.book_append_sheet(wb, sh.ws, safeName);
    });
    const d = new Date();
    const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    XLSX.writeFile(wb, `${namaFileDasar}_${stamp}.xlsx`);
  }

  function unduhExcelAktifSiswaBeranda() {
    if (!state.rekap) return;
    if (state.tabSiswa === 'jumlah') {
      eksporWorkbookExcel([buatSheetRekapJumlahSiswa()], 'Rekap_Jumlah_Siswa');
    } else if (state.tabSiswa === 'usia') {
      eksporWorkbookExcel([buatSheetRekapUsiaSiswa()], 'Rekap_Usia_Siswa');
    } else {
      eksporWorkbookExcel([buatSheetRekapSekolahAsal()], 'Rekap_Sekolah_Asal_Siswa');
    }
  }

  function unduhExcelAktifPegawaiBeranda() {
    if (!state.rekapPegawai) return;
    if (state.tabPegawai === 'golongan') {
      eksporWorkbookExcel([buatSheetRekapGolonganPegawai()], 'Rekap_Golongan_Pegawai');
    } else if (state.tabPegawai === 'usia_peg') {
      eksporWorkbookExcel([
        buatSheetRekapMatriksPegawai(state.rekapPegawai.matriksUsia, 'REKAP USIA PEGAWAI (TAHUN)', 'Usia Pegawai')
      ], 'Rekap_Usia_Pegawai');
    } else if (state.tabPegawai === 'mk_peg') {
      eksporWorkbookExcel([
        buatSheetRekapMatriksPegawai(state.rekapPegawai.matriksMk, 'REKAP MASA KERJA PEGAWAI (TAHUN)', 'Masa Kerja')
      ], 'Rekap_Masa_Kerja_Pegawai');
    } else if (state.subTabPendidikan === 'guru') {
      eksporWorkbookExcel([
        buatSheetRekapPendidikanStatus(state.rekapPegawai.pendidikanGuru, 'Guru', 'Pendidikan Guru')
      ], 'Rekap_Pendidikan_Guru');
    } else {
      eksporWorkbookExcel([
        buatSheetRekapPendidikanStatus(state.rekapPegawai.pendidikanTendik, 'Tendik', 'Pendidikan Tendik'),
        buatSheetRekapPendidikanTugasTendik(state.rekapPegawai.pendidikanTugasTendik)
      ], 'Rekap_Pendidikan_Tendik');
    }
    }
    

  function bukaJendelaCetakBeranda(judul, subJudul, kontenHtml, isLandscape) {
    const sek = state.sekolah;
    const win = window.open('', '_blank', 'width=1050,height=740');
    if (!win) {
      if (typeof Swal !== 'undefined') {
        Swal.fire('Pop-up Diblokir', 'Izinkan pop-up pada browser untuk mencetak laporan.', 'warning');
      } else {
        alert('Izinkan pop-up pada browser untuk mencetak laporan.');
      }
      return;
    }

    const labelKs = sek.labelKepalaSekolah || 'Kepala Sekolah';
    const namaKs = sek.namaKepalaSekolah && sek.namaKepalaSekolah !== '-' ? sek.namaKepalaSekolah : '........................................';
    const nipKs = sek.nipKepalaSekolah && sek.nipKepalaSekolah !== '-' ? `NIP. ${sek.nipKepalaSekolah}` : 'NIP. -';

    win.document.open();
    win.document.write(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>${escHtml(judul)} - ${escHtml(sek.namaSekolah)}</title>
  <style>
    @page {
      size: A4 ${isLandscape ? 'landscape' : 'portrait'};
      margin: 12mm;
    }
    * { box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Arial, Helvetica, sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 0;
      font-size: 11px;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .print-header {
      text-align: center;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 8px;
      margin-bottom: 12px;
    }
    .print-school {
      font-size: 14px;
      font-weight: 800;
      letter-spacing: .3px;
      text-transform: uppercase;
    }
    .print-title {
      font-size: 13px;
      font-weight: 800;
      margin-top: 4px;
      text-transform: uppercase;
      color: #1e3a8a;
    }
    .print-sub {
      font-size: 10px;
      color: #475569;
      margin-top: 3px;
    }
    .bp2-subtbl-title {
      font-size: 11px;
      font-weight: 800;
      color: #0f172a;
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 5px 9px;
      margin: 10px 0 6px;
    }
    .bp2-tbl {
      width: 100%;
      border-collapse: collapse;
      font-size: 10px;
      line-height: 1.3;
      margin-bottom: 10px;
    }
    .bp2-tbl thead th {
      text-align: center;
      vertical-align: middle;
      font-size: 9.5px;
      font-weight: 800;
      text-transform: uppercase;
      padding: 6px 4px;
      border: 1px solid #94a3b8;
    }
    .bp2-tbl tbody td {
      padding: 5px 5px;
      text-align: center;
      vertical-align: middle;
      border: 1px solid #cbd5e1;
    }
    .text-start { text-align: left !important; }
    .ps-2 { padding-left: 8px !important; }
    .fw-bold { font-weight: 700 !important; }
    .text-muted { color: #64748b !important; }
    .text-secondary { color: #475569 !important; }
    .text-dark { color: #0f172a !important; }
    .bp2-th-dark { background: #0f172a; color: #fff; }
    .bp2-th-all { background: #334155; color: #fff; }
    .bp2-th-smp { background: #1d4ed8; color: #fff; }
    .bp2-th-pdk { background: #15803d; color: #fff; }
    .bp2-th-amber { background: #b45309; color: #fff; }
    .bp2-th-teal { background: #0f766e; color: #fff; }
    .bp2-th-purple { background: #6d28d9; color: #fff; }
    .bp2-th-pink { background: #be185d; color: #fff; }
    .bp2-th-sub-all { background: #e2e8f0; color: #0f172a; }
    .bp2-th-sub-smp { background: #dbeafe; color: #1e40af; }
    .bp2-th-sub-pdk { background: #dcfce7; color: #166534; }
    .bp2-th-sub-amber { background: #fef3c7; color: #92400e; }
    .bp2-td-jml-all { background: #f1f5f9; font-weight: 800; }
    .bp2-td-jml-smp { background: #eff6ff; font-weight: 700; color: #1d4ed8; }
    .bp2-td-jml-pdk { background: #f0fdf4; font-weight: 700; color: #15803d; }
    .bp2-td-jml-amber { background: #fffbeb; font-weight: 700; color: #b45309; }
    .bp2-num-zero { color: #94a3b8; }
    .bp2-sub-7 td { background: #dcfce7; color: #14532d; font-weight: 800; }
    .bp2-sub-8 td { background: #fef9c3; color: #713f12; font-weight: 800; }
    .bp2-sub-9 td { background: #fae8ff; color: #701a75; font-weight: 800; }
    .bp2-sub-other td { background: #e0f2fe; color: #0c4a6e; font-weight: 800; }
    .bp2-sub-pns td { background: #dbeafe; color: #1e3a8a; font-weight: 800; }
    .bp2-sub-pppk td { background: #d1fae5; color: #065f46; font-weight: 800; }
    .bp2-sub-thl td { background: #fef3c7; color: #78350f; font-weight: 800; }
    .bp2-sub-totlp td { background: #f1f5f9; color: #0f172a; font-weight: 700; }
    .bp2-grand td { background: #0f172a; color: #ffffff; font-weight: 800; }
    .bp2-kb {
      display: inline-block;
      padding: 1px 6px;
      border-radius: 999px;
      font-size: 9.5px;
      font-weight: 800;
    }
    .bp2-kb-7 { background: #dcfce7; color: #166534; }
    .bp2-kb-8 { background: #fef9c3; color: #854d0e; }
    .bp2-kb-9 { background: #fae8ff; color: #a21caf; }
    .bp2-kb-0 { background: #eff6ff; color: #1d4ed8; }
    .bp2-kb-pns { background: #dbeafe; color: #1d4ed8; }
    .bp2-kb-pppk { background: #dcfce7; color: #15803d; }
    .bp2-kb-thl { background: #fef3c7; color: #b45309; }
    .bp2-kb-sd { background: #fee2e2; color: #b91c1c; }
    .bp2-kb-mi { background: #dcfce7; color: #15803d; }
    .bp2-kb-pa { background: #e0e7ff; color: #4338ca; }
    .bp2-kb-edu { background: #f1f5f9; color: #0f172a; }
    .bp2-pct-bar {
      height: 5px;
      border-radius: 999px;
      background: #e2e8f0;
      overflow: hidden;
      margin-top: 2px;
    }
    .bp2-pct-fill {
      height: 100%;
      background: #2563eb;
    }
    .print-sign-wrap {
      margin-top: 22px;
      display: flex;
      justify-content: flex-end;
      page-break-inside: avoid;
    }
    .print-sign-box {
      width: 240px;
      text-align: left;
      font-size: 11px;
      line-height: 1.45;
    }
    .print-sign-space { height: 58px; }
    .print-sign-name {
      font-weight: 800;
      text-decoration: underline;
    }
    .no-print-bar {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-bottom: 10px;
    }
    .no-print-btn {
      padding: 6px 14px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 700;
      font-size: 12px;
    }
    .btn-cetak { background: #1d4ed8; color: #fff; }
    .btn-tutup { background: #e2e8f0; color: #0f172a; }
    @media print {
      .no-print-bar { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="no-print-bar">
    <button class="no-print-btn btn-cetak" onclick="window.print()">Cetak Sekarang</button>
    <button class="no-print-btn btn-tutup" onclick="window.close()">Tutup</button>
  </div>

  <div class="print-header">
    <div class="print-school">${escHtml(sek.namaSekolah)}</div>
    <div class="print-title">${escHtml(judul)}</div>
    <div class="print-sub">
      Tahun Pelajaran ${escHtml(sek.tahunPelajaran)} &bull; Semester ${escHtml(sek.semester)}
      ${subJudul ? ` &bull; ${escHtml(subJudul)}` : ''}
    </div>
  </div>

  ${kontenHtml}

  <div class="print-sign-wrap">
    <div class="print-sign-box">
      <div>${escHtml(formatTanggalLengkap())}</div>
      <div>${escHtml(labelKs)},</div>
      <div class="print-sign-space"></div>
      <div class="print-sign-name">${escHtml(namaKs)}</div>
      <div>${escHtml(nipKs)}</div>
    </div>
  </div>

  <script>
    window.onload = function () {
      setTimeout(function () { window.print(); }, 250);
    };
  </script>
</body>
</html>`);
    win.document.close();
  }

  function cetakAktifSiswaBeranda() {
    if (!state.rekap) return;

    if (state.tabSiswa === 'jumlah') {
      const lblF = state.filterTingkat === 'all'
        ? 'Semua Tingkat (VII–IX)'
        : `Tingkat Kelas ${state.filterTingkat === '7' ? 'VII' : (state.filterTingkat === '8' ? 'VIII' : 'IX')}`;
      bukaJendelaCetakBeranda(
        'Rekap Data Jumlah Siswa',
        lblF,
        `<table class="bp2-tbl">${bangunHtmlTabelJumlahSiswa()}</table>`,
        true
      );
    } else if (state.tabSiswa === 'usia') {
      const lblF = state.filterUsiaStatus === 'smp'
        ? 'Siswa SMP'
        : (state.filterUsiaStatus === 'pondok' ? 'Siswa Pondok' : 'Seluruh Siswa Aktif');
      bukaJendelaCetakBeranda(
        'Rekap Usia Siswa',
        `Kategori: ${lblF}`,
        `<table class="bp2-tbl">${bangunHtmlTabelUsiaSiswa()}</table>`,
        false
      );
    } else {
      const lblT = state.filterAsalTingkat === 'all'
        ? 'Semua Tingkat (VII–IX)'
        : `Kelas ${state.filterAsalTingkat === '7' ? 'VII' : (state.filterAsalTingkat === '8' ? 'VIII' : 'IX')}`;
      bukaJendelaCetakBeranda(
        'Rekap Sekolah Asal Siswa',
        `Cakupan: ${lblT}`,
        `<table class="bp2-tbl">${bangunHtmlTabelSekolahAsal()}</table>`,
        false
      );
    }
  }

  function cetakAktifPegawaiBeranda() {
    if (!state.rekapPegawai) return;

    if (state.tabPegawai === 'golongan') {
      const lblF = state.filterGolStatus === 'all' ? 'Semua Status (PNS, PPPK & THL)' : `Status: ${state.filterGolStatus}`;
      bukaJendelaCetakBeranda(
        'Rekap Data Pegawai Berdasarkan Golongan',
        lblF,
        `<table class="bp2-tbl">${bangunHtmlTabelGolonganPegawai()}</table>`,
        true
      );
    } else if (state.tabPegawai === 'usia_peg') {
      bukaJendelaCetakBeranda(
        'Rekap Usia Pegawai (Guru & Tendik)',
        'Satuan: Tahun',
        `<table class="bp2-tbl">${bangunHtmlTabelMatriksPegawai(state.rekapPegawai.matriksUsia, 'bp2-th-teal')}</table>`,
        true
      );
    } else if (state.tabPegawai === 'mk_peg') {
      bukaJendelaCetakBeranda(
        'Rekap Masa Kerja Pegawai (Guru & Tendik)',
        'Satuan: Tahun (Masa Kerja Keseluruhan)',
        `<table class="bp2-tbl">${bangunHtmlTabelMatriksPegawai(state.rekapPegawai.matriksMk, 'bp2-th-purple')}</table>`,
        true
      );
    } else if (state.subTabPendidikan === 'guru') {
      bukaJendelaCetakBeranda(
        'Rekap Pendidikan Terakhir Guru',
        `Total: ${state.guruList.length} Guru`,
        `<table class="bp2-tbl">${bangunHtmlTabelPendidikanStatus(state.rekapPegawai.pendidikanGuru)}</table>`,
        true
      );
    } else {
      const htmlGabungan = `
        <div class="bp2-subtbl-title">1. Pendidikan Terakhir Tendik (PNS, PPPK &amp; THL)</div>
        <table class="bp2-tbl">${bangunHtmlTabelPendidikanStatus(state.rekapPegawai.pendidikanTendik)}</table>
        <div class="bp2-subtbl-title">2. Pendidikan Terakhir Tendik Berdasarkan Tugas Sebagai</div>
        <table class="bp2-tbl">${bangunHtmlTabelPendidikanTugasTendik(state.rekapPegawai.pendidikanTugasTendik)}</table>
      `;
      bukaJendelaCetakBeranda(
        'Rekap Pendidikan Terakhir Tendik',
        `Total: ${state.tendikList.length} Tendik`,
        htmlGabungan,
        true
      );
    }
  }

  // ==========================================================================
  // 13. MUAT DATA, RENDER, REFRESH & AUTO-INIT + SINKRONISASI TEMA GLOBAL
  // ==========================================================================
  let isLoadingBeranda = false;
  let lastUserSignature = '';
  let berandaObserver = null;

  function renderLoadingBeranda(root) {
    if (!root) return;
    root.innerHTML = `
      <div class="bp2-card p-5 text-center my-2">
        <div class="spinner-border text-primary mb-3" role="status"></div>
        <div class="fw-bold text-dark">Memuat Data Beranda SI IPIN...</div>
        <div class="small text-muted mt-1">Menghubungkan data siswa, guru, tendik, dan pengaturan sekolah.</div>
      </div>
    `;
  }

  function buatUserSignature(u) {
    if (!u) return '';
    return `${u.roleKey}|${u.nama}|${u.username}|${u.nisn}|${u.nip}`;
  }

  async function muatBerandaPro(forceReload) {
    injectStylesTemaRamadhan();
    injectStylesBeranda();

    if (!state.intervalUsiaPeg.length) {
      state.intervalUsiaPeg = muatIntervalDariStorage(STORAGE_KEY_USIA_PEG, DEFAULT_INTERVAL_USIA_PEG);
    }
    if (!state.intervalMkPeg.length) {
      state.intervalMkPeg = muatIntervalDariStorage(STORAGE_KEY_MK_PEG, DEFAULT_INTERVAL_MK_PEG);
    }

    const db = getDB();
    if (db) sinkronkanTemaDariFirestore(db);

    const root = getBerandaProRoot();
    if (!root) return;

    const detectedUser = deteksiUserAktif();
    const curSig = buatUserSignature(detectedUser);

    if (!forceReload && state.rekap && state.rekapPegawai && curSig === lastUserSignature && root.children.length > 0) {
      if (state.user && state.user.roleKey !== 'siswa') {
        Object.keys(chartInstances).forEach(k => {
          try { if (chartInstances[k] && typeof chartInstances[k].resize === 'function') chartInstances[k].resize(); } catch (_) {}
        });
      }
      return;
    }

    if (isLoadingBeranda) return;
    isLoadingBeranda = true;

    if (!state.rekap || root.children.length === 0) {
      renderLoadingBeranda(root);
    }

    try {
      const cols = getCols();
      let sekolah = Object.assign({}, DEFAULT_SEKOLAH);
      let siswaList = [];
      let guruList = [];
      let tendikList = [];

      if (db) {
        const [sekRes, sisRes, gurRes, tenRes] = await Promise.all([
          ambilPengaturanSekolah(db),
          ambilKoleksiAman(db, cols.SISWA),
          ambilKoleksiAman(db, cols.GURU),
          ambilKoleksiAman(db, cols.TENDIK)
        ]);
        sekolah = sekRes;
        siswaList = sisRes;
        guruList = gurRes;
        tendikList = tenRes;
      } else {
        sekolah = await ambilPengaturanSekolah(null);
      }

      const userLengkap = lengkapiProfilUserDariKoleksi(detectedUser, guruList, tendikList, siswaList, sekolah);

      state.sekolah = sekolah;
      state.siswaList = siswaList;
      state.guruList = guruList;
      state.tendikList = tendikList;
      state.user = userLengkap;
      state.rekap = bangunRekapLengkap(siswaList);
      state.rekapPegawai = bangunRekapPegawaiLengkap(guruList, tendikList);
      lastUserSignature = curSig;

      if (userLengkap.roleKey === 'siswa') {
        renderBerandaSiswa(root);
      } else {
        if (clockTimer) {
          clearInterval(clockTimer);
          clockTimer = null;
        }
        renderBerandaStaf(root);
      }
    } catch (err) {
      console.error('[BerandaPro] Gagal memuat beranda:', err);
      root.innerHTML = `
        <div class="bp2-card p-4 text-center my-2">
          <div class="text-danger fs-2 mb-2"><i class="fas fa-exclamation-triangle"></i></div>
          <div class="fw-bold text-dark mb-1">Gagal Memuat Data Beranda</div>
          <div class="small text-muted mb-3">${escHtml(err && err.message ? err.message : String(err))}</div>
          <button type="button" class="btn btn-primary btn-sm rounded-pill px-3 fw-bold" onclick="refreshBerandaPro()">
            <i class="fas fa-sync-alt me-1"></i> Coba Lagi
          </button>
        </div>
      `;
    } finally {
      isLoadingBeranda = false;
    }
  }

  async function refreshBerandaPro() {
    const icon = document.getElementById('bp2-icon-refresh');
    if (icon) icon.classList.add('fa-spin');

    await muatBerandaPro(true);

    const iconBaru = document.getElementById('bp2-icon-refresh');
    if (iconBaru) iconBaru.classList.remove('fa-spin');

    if (typeof Swal !== 'undefined') {
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: 'Data Beranda diperbarui',
        showConfirmButton: false,
        timer: 1800
      });
    }
  }

  function pasangObserverBeranda() {
    if (berandaObserver) return;
    const pageEl = getPageBerandaEl();
    if (!pageEl || typeof MutationObserver === 'undefined') return;

    berandaObserver = new MutationObserver(() => {
      if (isElemenTampak(pageEl)) {
        const curSig = buatUserSignature(deteksiUserAktif());
        const perluReload = !state.rekap || curSig !== lastUserSignature;
        muatBerandaPro(perluReload);
      }
    });

    berandaObserver.observe(pageEl, {
      attributes: true,
      attributeFilter: ['class', 'style', 'hidden']
    });
  }

  function mulaiSinkronTemaDenganRetry(sisaCoba) {
    const db = getDB();
    if (db) {
      sinkronkanTemaDariFirestore(db);
      return;
    }
    if (sisaCoba > 0) {
      setTimeout(() => mulaiSinkronTemaDenganRetry(sisaCoba - 1), 500);
    }
  }

  function bootBerandaPro() {
    muatTemaAwalDariCache();
    mulaiSinkronTemaDenganRetry(20);
    pasangObserverBeranda();

    const pageEl = getPageBerandaEl();
    if (pageEl && isElemenTampak(pageEl)) {
      const cobaMuat = sisa => {
        if (getDB() || sisa <= 0) {
          muatBerandaPro(false);
        } else {
          setTimeout(() => cobaMuat(sisa - 1), 350);
        }
      };
      cobaMuat(15);
    }
  }

  // Terapkan tema dari cache seawal mungkin agar tidak berkedip saat muat halaman
  muatTemaAwalDariCache();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootBerandaPro);
  } else {
    bootBerandaPro();
  }

  // ==========================================================================
  // 14. EKSPOR FUNGSI KE GLOBAL WINDOW
  // ==========================================================================
  global.initBerandaPro = muatBerandaPro;
  global.muatBerandaPro = muatBerandaPro;
  global.loadBerandaPro = muatBerandaPro;
  global.renderBerandaPro = muatBerandaPro;
  global.refreshBerandaPro = refreshBerandaPro;

  global.ubahTemaAplikasiBeranda = ubahTemaAplikasiBeranda;
  global.terapkanTemaAplikasi = terapkanTemaAplikasi;
  global.sinkronkanTemaDariFirestore = sinkronkanTemaDariFirestore;

  global.pilihTabRekapSiswaBeranda = pilihTabRekapSiswaBeranda;
  global.pilihTabRekapPegawaiBeranda = pilihTabRekapPegawaiBeranda;
  global.pilihSubTabPendidikanBeranda = pilihSubTabPendidikanBeranda;

  global.filterRekapTingkatBeranda = filterRekapTingkatBeranda;
  global.ubahFilterUsiaBeranda = ubahFilterUsiaBeranda;
  global.filterSekolahAsalBeranda = filterSekolahAsalBeranda;
  global.filterGolonganPegawaiBeranda = filterGolonganPegawaiBeranda;

  global.bukaModalIntervalBeranda = bukaModalIntervalBeranda;
  global.tutupModalIntervalBeranda = tutupModalIntervalBeranda;
  global.ubahFieldDraftIntervalBeranda = ubahFieldDraftIntervalBeranda;
  global.tambahDraftIntervalBeranda = tambahDraftIntervalBeranda;
  global.hapusDraftIntervalBeranda = hapusDraftIntervalBeranda;
  global.geserDraftIntervalBeranda = geserDraftIntervalBeranda;
  global.resetDraftIntervalBeranda = resetDraftIntervalBeranda;
  global.simpanDraftIntervalBeranda = simpanDraftIntervalBeranda;

  global.unduhExcelAktifSiswaBeranda = unduhExcelAktifSiswaBeranda;
  global.unduhExcelAktifPegawaiBeranda = unduhExcelAktifPegawaiBeranda;
  global.cetakAktifSiswaBeranda = cetakAktifSiswaBeranda;
  global.cetakAktifPegawaiBeranda = cetakAktifPegawaiBeranda;

  global.SIIPIN_BERANDA_PRO = {
    init: muatBerandaPro,
    refresh: refreshBerandaPro,
    setTheme: ubahTemaAplikasiBeranda,
    applyTheme: terapkanTemaAplikasi,
    getState: function () { return state; }
  };
})(window);