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

/**
 * ============================================================================
 * SI IPIN - MODUL PROFIL PRO v2.3 (UNIFIED + SINKRON 2 ARAH PENUH + TEMA TERANG & RAMADHAN)
 * 0. SINKRONISASI 2 ARAH PENUH (ADMIN <-> PROFIL):
 *    - Membaca & menulis format key resmi Modul Admin Guru, Tendik, dan Siswa sekaligus
 *    - Sinkron penuh 42 field Siswa (Identitas, Alamat, Kesehatan, Pendidikan, Ayah, Ibu, Wali, Kegemaran, Prestasi)
 *    - Sinkron penuh Pegawai (tmtPangkatTerakhir, tmtSkBerkalaTerakhir, nested pasangan, orangTua.ayah/ibu, anak, 7 array riwayat)
 * 1. SINKRON TEMA GLOBAL:
 *    - Otomatis mengikuti Tema Terang (Original) & Tema Ramadhan dari Beranda Admin
 * 2. PROFIL ADMIN:
 *    - Pengaturan Sekolah, Kepala Sekolah (Definitif/Plt./Plh.), Identitas Admin
 *    - Kontrol 2 Mode Perubahan Data (sinkron real-time Firestore):
 *      (a) Buka Edit Data Keseluruhan (Simpan Langsung — per peran / semua)
 *          * Siswa terkunci: Nama, NIS, NISN, NIK
 *          * Guru/Kepsek terkunci: Kode Guru, Nama, NIP
 *          * Tendik terkunci: Nama, NIP
 *      (b) Persetujuan Admin (Bukti dukung opsional, bisa > 1 foto)
 *          * Setujui -> terapkan ke dokumen asli & hapus otomatis pengajuan + bukti
 *          * Tolak   -> wajib isi keterangan penolakan
 * 3. PROFIL GURU & KEPALA SEKOLAH (10 Tab lengkap + Riwayat Kepangkatan & Riwayat Gaji Berkala + BUP 60 Thn)
 * 4. PROFIL TENDIK (10 Tab lengkap + Riwayat Kepangkatan & Riwayat Gaji Berkala + Tugas Sebagai + BUP 58 Thn)
 * 5. PROFIL SISWA (7 Tab lengkap sesuai Template 2 Sheet — TANPA KPS/KIP/PIP/KKS/Bank)
 * 6. FITUR UI & EKSPOR:
 *    - Kartu persegi cantik Usia Real-time & BUP di dekat foto profil
 *    - 1 Tombol Unduh dropdown (pilih PDF atau Excel)
 *    - Unduh PDF anti halaman kosong (render visible stage + slice A4 presisi)
 *    - Cetak Profil Formal (A4) & Unduh Excel (.xlsx) multi-sheet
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
    nipKepalaSekolah: '-',
    namaAdmin: 'Administrator',
    nipAdmin: '-',
    tanggalLahirAdmin: '',
    fotoAdmin: '',
    modeEditProfil: 'persetujuan', // 'persetujuan' | 'edit_langsung'
    izinEditLangsung: {
      guru: false,
      tendik: false,
      siswa: false
    }
  };

  const NAMA_BULAN = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const TINGKAT_PENDIDIKAN_OPTS = [
    'SD', 'MI', 'SMP', 'MTs', 'SMA', 'SMK', 'MA',
    'D1', 'D2', 'D3', 'D4', 'S1', 'S2', 'S3', 'Profesi', 'Lainnya'
  ];

  const TINGKAT_PRESTASI_OPTS = [
    'Sekolah', 'Kecamatan', 'Kabupaten', 'Provinsi', 'Nasional', 'Internasional', 'Lainnya'
  ];

  const GOLONGAN_PNS = [
    { gol: 'I/a', pangkat: 'Juru Muda' },
    { gol: 'I/b', pangkat: 'Juru Muda Tingkat I' },
    { gol: 'I/c', pangkat: 'Juru' },
    { gol: 'I/d', pangkat: 'Juru Tingkat I' },
    { gol: 'II/a', pangkat: 'Pengatur Muda' },
    { gol: 'II/b', pangkat: 'Pengatur Muda Tingkat I' },
    { gol: 'II/c', pangkat: 'Pengatur' },
    { gol: 'II/d', pangkat: 'Pengatur Tingkat I' },
    { gol: 'III/a', pangkat: 'Penata Muda' },
    { gol: 'III/b', pangkat: 'Penata Muda Tingkat I' },
    { gol: 'III/c', pangkat: 'Penata' },
    { gol: 'III/d', pangkat: 'Penata Tingkat I' },
    { gol: 'IV/a', pangkat: 'Pembina' },
    { gol: 'IV/b', pangkat: 'Pembina Tingkat I' },
    { gol: 'IV/c', pangkat: 'Pembina Utama Muda' },
    { gol: 'IV/d', pangkat: 'Pembina Utama Madya' },
    { gol: 'IV/e', pangkat: 'Pembina Utama' }
  ];

  const GOLONGAN_PPPK = [
    'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII',
    'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII'
  ].map(g => ({ gol: g, pangkat: `Golongan ${g}` }));

  const MAP_PANGKAT_PNS = {};
  GOLONGAN_PNS.forEach(x => { MAP_PANGKAT_PNS[x.gol] = x.pangkat; });

  const MAP_PANGKAT_PPPK = {};
  GOLONGAN_PPPK.forEach(x => { MAP_PANGKAT_PPPK[x.gol] = x.pangkat; });

  const SET_PANGKAT_PNS = new Set(GOLONGAN_PNS.map(x => x.pangkat));

  function deteksiSkemaStatus(statusVal) {
    const s = String(statusVal == null ? '' : statusVal).trim();
    if (!s) return '';
    if (/pppk|p3k/i.test(s)) return 'PPPK';
    if (/pns/i.test(s)) return 'PNS';
    return '';
  }

  function resolveGolruPns(val) {
    const raw = String(val == null ? '' : val).trim();
    if (!raw) return null;
    if (MAP_PANGKAT_PNS[raw]) return { gol: raw, pangkat: MAP_PANGKAT_PNS[raw] };
    // Dukung format lama tanpa garis miring seperti "IIIa" atau "III a"
    const m = raw.match(/^(I{1,3}|IV)\s*\/?\s*([a-eA-E])$/i);
    if (m) {
      const normalized = `${m[1].toUpperCase()}/${m[2].toLowerCase()}`;
      if (MAP_PANGKAT_PNS[normalized]) return { gol: normalized, pangkat: MAP_PANGKAT_PNS[normalized] };
    }
    return null;
  }

  function bangunOpsiGolruHtml(selectedVal, mode, includePangkatLabel) {
    const val = String(selectedVal == null ? '' : selectedVal).trim();
    const pnsOpts = GOLONGAN_PNS.map(g => {
      const lbl = includePangkatLabel ? `${g.gol} — ${g.pangkat}` : g.gol;
      return `<option value="${escHtml(g.gol)}" ${val === g.gol ? 'selected' : ''}>${escHtml(lbl)}</option>`;
    }).join('');
    const pppkOpts = GOLONGAN_PPPK.map(g => {
      const lbl = includePangkatLabel ? `${g.gol} (PPPK)` : g.gol;
      return `<option value="${escHtml(g.gol)}" ${val === g.gol ? 'selected' : ''}>${escHtml(lbl)}</option>`;
    }).join('');

    let exists = false;
    if (mode === 'PNS') exists = Boolean(MAP_PANGKAT_PNS[val]);
    else if (mode === 'PPPK') exists = Boolean(MAP_PANGKAT_PPPK[val]);
    else exists = Boolean(MAP_PANGKAT_PNS[val] || MAP_PANGKAT_PPPK[val]);

    const customOpt = (val && !exists)
      ? `<option value="${escHtml(val)}" selected>${escHtml(val)}</option>`
      : '';

    if (mode === 'PNS') return customOpt + pnsOpts;
    if (mode === 'PPPK') return customOpt + pppkOpts;
    if (mode === 'PPPK_FIRST') {
      return `${customOpt}<optgroup label="Golongan Ruang PPPK (I - XVII)">${pppkOpts}</optgroup><optgroup label="Golongan Ruang PNS (I/a - IV/e)">${pnsOpts}</optgroup>`;
    }
    return `${customOpt}<optgroup label="Golongan Ruang PNS (I/a - IV/e)">${pnsOpts}</optgroup><optgroup label="Golongan Ruang PPPK (I - XVII)">${pppkOpts}</optgroup>`;
  }

  // Daftar pilihan Hobi & Cita-Cita sesuai Lembar Buku Induk Siswa (Pilih Salah Satu)
  const HOBI_SISWA_OPTS = [
    'Belanja', 'Berkemah', 'Berlari', 'Bermain bola', 'Bermain Bola tenis',
    'Bermain boneka', 'Bermain Bulu Tangkis', 'Bermain Gitar', 'Bermain Musik',
    'Bermain Piano', 'Berselancar', 'Fitnes', 'Fotografi', 'Jogging',
    'Kesenian', 'Main Puzzle', 'Makan', 'Memancing', 'Membaca', 'Mendaki',
    'Menggambar', 'Menjahit', 'Menulis', 'Mewarnai', 'Olahraga', 'Traveling',
    'Lainnya'
  ];

  const CITA_CITA_SISWA_OPTS = [
    'Arsitek', 'Astronot', 'Atlet', 'Atlet E Sport Profesional', 'Atlet Olahraga',
    'Bidan', 'Content Creator', "Da'i / Ustadz", 'Designer', 'Dokter',
    'Entertainer/Pekerja seni', 'Guru/Dosen', 'Koki', 'Masinis Kereta Api',
    'PNS', 'Pelaut', 'Pemadam Kebakaran', 'Pembalap',
    'Pembawa Acara / Master Ceremony', 'Pendeta', 'Pengacara', 'Penghafal Alquran',
    'Pengusaha / Bisnismen', 'Penulis', 'Penyiar Radio', 'Perawat', 'Pilot',
    'Polisi', 'Politikus', 'Presiden', 'Seni / Lukis', 'TNI/Polri',
    'Translator', 'Vlogger', 'Wartawan', 'Wiraswasta',
    'Lainnya'
  ];

  // Field Dapodik Siswa yang dilarang ditampilkan/dicetak/diunduh (Poin I: KPS, KIP, PIP, KKS, Bank/Rekening)
  const SISWA_FORBIDDEN_FIELDS = new Set([
    'kps', 'noKps', 'noKPS', 'penerimaKps', 'penerimaKPS', 'no_kps', 'penerima_kps',
    'kip', 'noKip', 'noKIP', 'penerimaKip', 'penerimaKIP', 'namaKip', 'namaKIP', 'namaDiKip', 'no_kip', 'penerima_kip',
    'pip', 'layakPip', 'layakPIP', 'alasanPip', 'alasanPIP', 'alasanLayakPip', 'penerimaPip', 'noPip', 'layak_pip',
    'kks', 'noKks', 'noKKS', 'nomorKks', 'no_kks',
    'bank', 'namaBank', 'noRekening', 'nomorRekening', 'rekeningBank', 'atasNamaRekening', 'rekeningAtasNama', 'rekening'
  ]);

  // Field terkunci saat Mode Edit Langsung aktif
  const LOCKED_DIRECT_FIELDS = {
    siswa: new Set(['nama', 'nis', 'nisn', 'nik']),
    guru: new Set(['kodeGuru', 'nama', 'nip']),
    kepsek: new Set(['kodeGuru', 'nama', 'nip']),
    tendik: new Set(['nama', 'nip'])
  };

  // ==========================================================================
  // SKEMA TAB PROFIL LENGKAP SESUAI TEMPLATE & MODUL GURU, TENDIK, SISWA
  // ==========================================================================
  function buatSchemaPegawai(isTendik) {
    const identitasFields = [];
    if (!isTendik) {
      identitasFields.push({ key: 'kodeGuru', label: 'Kode Guru', type: 'text', col: 3 });
    }
    identitasFields.push(
      { key: 'nama', label: 'Nama Lengkap', type: 'text', col: isTendik ? 6 : 5, required: true },
      { key: 'nip', label: 'NIP', type: 'text', col: isTendik ? 6 : 4 },
      { key: 'nik', label: 'NIK', type: 'text', col: 4 },
      { key: 'npwp', label: 'NPWP', type: 'text', col: 4 },
      { key: 'nuptk', label: 'NUPTK', type: 'text', col: 4 },
      { key: 'noSeriKarpeg', label: 'No. Seri Karpeg', type: 'text', col: 4 },
      { key: 'noKarisKarsu', label: 'No. Karis / Karsu', type: 'text', col: 4 },
      { key: 'jk', label: 'Jenis Kelamin', type: 'select', col: 4, options: ['Laki-laki', 'Perempuan'] },
      { key: 'tempatLahir', label: 'Tempat Lahir', type: 'text', col: 4 },
      { key: 'tanggalLahir', label: 'Tanggal Lahir', type: 'date', col: 4 },
      { key: 'agama', label: 'Agama', type: 'select', col: 4, options: ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'] },
      { key: 'kebangsaan', label: 'Kebangsaan', type: 'text', col: 4 },
      { key: 'email', label: 'Email', type: 'email', col: 4 },
      { key: 'noHp', label: 'No. HP / WhatsApp', type: 'text', col: 4 },
      { key: '_sep_alamat', label: 'Alamat Tempat Tinggal', type: 'section' },
      { key: 'dusun', label: 'Dusun', type: 'text', col: 4 },
      { key: 'rt', label: 'RT', type: 'text', col: 2 },
      { key: 'rw', label: 'RW', type: 'text', col: 2 },
      { key: 'desa', label: 'Desa / Kelurahan', type: 'text', col: 4 },
      { key: 'kecamatan', label: 'Kecamatan', type: 'text', col: 6 },
      { key: 'kabupaten', label: 'Kabupaten / Kota', type: 'text', col: 6 }
    );

    const kepegawaianFields = [
      { key: 'status', label: 'Status Kepegawaian', type: 'select', col: 4, options: ['PNS', 'PPPK', 'THL', 'Lainnya'] },
      { key: 'jabatan', label: 'Jabatan', type: 'text', col: isTendik ? 4 : 8 }
    ];
    if (isTendik) {
      kepegawaianFields.push({ key: 'tugasSebagai', label: 'Tugas Sebagai', type: 'text', col: 4 });
    }
    kepegawaianFields.push(
      { key: 'golru', label: 'Golongan Ruang (Golru)', type: 'golruSelect', col: 4 },
      { key: 'pangkat', label: 'Pangkat', type: 'text', col: 4, autoPnsHint: true },
      { key: 'tmtPangkat', label: 'TMT Pangkat Terakhir', type: 'date', col: 4 },
      { key: 'tmtCapeg', label: 'TMT Capeg', type: 'date', col: 4 },
      { key: 'tmtSkBerkala', label: 'TMT SK Berkala Terakhir', type: 'date', col: 4 },
      { key: 'tahunSertifikasi', label: 'Tahun Sertifikasi', type: 'text', col: 4 },
      { key: '_sep_gaji', label: 'Penggajian & SK Terakhir', type: 'section' },
      { key: 'digajiMenurut', label: 'Digaji Menurut (PP/SK)', type: 'text', col: 4 },
      { key: 'gajiPokok', label: 'Gaji Pokok', type: 'text', col: 4 },
      { key: 'besarPenghasilan', label: 'Besarnya Penghasilan', type: 'text', col: 4 },
      { key: 'tanggunganKeluarga', label: 'Tanggungan Keluarga', type: 'text', col: 4 },
      { key: 'skTerakhir', label: 'SK Terakhir Yang Dimiliki', type: 'text', col: 8 },
      { key: '_sep_mk', label: 'Masa Kerja & Batas Usia Pensiun (BUP)', type: 'section' },
      { key: 'mkGolonganTahun', label: 'MK Golongan (Tahun)', type: 'number', col: 3 },
      { key: 'mkGolonganBulan', label: 'MK Golongan (Bulan)', type: 'number', col: 3 },
      { key: 'mkCpnsTahun', label: 'MK CPNS (Tahun)', type: 'number', col: 3 },
      { key: 'mkCpnsBulan', label: 'MK CPNS (Bulan)', type: 'number', col: 3 },
      { key: 'mkKeseluruhanTahun', label: 'MK Keseluruhan (Tahun)', type: 'number', col: 3, readonlyAuto: true },
      { key: 'mkKeseluruhanBulan', label: 'MK Keseluruhan (Bulan)', type: 'number', col: 3, readonlyAuto: true },
      { key: 'bupBulan', label: 'BUP (Bulan)', type: 'text', col: 3, readonlyAuto: true },
      { key: 'bupTahun', label: 'BUP (Tahun)', type: 'text', col: 3, readonlyAuto: true }
    );

    return [
      {
        id: 'identitas', icon: 'fa-id-card', label: '1. Identitas & Alamat',
        type: 'fields', fields: identitasFields
      },
      {
        id: 'kepegawaian', icon: isTendik ? 'fa-user-cog' : 'fa-user-tie', label: '2. Kepegawaian & Penggajian',
        type: 'fields', fields: kepegawaianFields
      },
      {
        id: 'riwayatPendidikan', icon: 'fa-graduation-cap', label: '3. Riwayat Pendidikan',
        type: 'array', arrayKey: 'riwayatPendidikan', sheetName: 'Riwayat_Pendidikan',
        columns: [
          { key: 'tingkat', label: 'Tingkat Pendidikan', type: 'select', options: TINGKAT_PENDIDIKAN_OPTS },
          { key: 'jurusan', label: 'Jurusan', type: 'text' },
          { key: 'namaSekolah', label: 'Nama Perguruan Tinggi/Sekolah', type: 'text' },
          { key: 'tahunMulai', label: 'Tahun Mulai', type: 'text' },
          { key: 'tahunLulus', label: 'Tahun Lulus', type: 'text' },
          { key: 'noIjazah', label: 'No Ijazah', type: 'text' },
          { key: 'tempat', label: 'Tempat', type: 'text' },
          { key: 'pejabat', label: 'Pejabat Penandatangan', type: 'text' },
          { key: 'gelarDepan', label: 'Gelar Depan', type: 'text' },
          { key: 'gelarBelakang', label: 'Gelar Belakang', type: 'text' }
        ]
      },
      {
        id: 'riwayatPekerjaan', icon: 'fa-briefcase', label: '4. Riwayat Kepangkatan',
        type: 'array', arrayKey: 'riwayatPekerjaan', sheetName: 'Riwayat_Kepangkatan',
        isPekerjaan: true,
        columns: [
          { key: 'skema', label: 'Skema', type: 'select', options: ['PNS', 'PPPK', 'Lainnya'] },
          { key: 'golongan', label: 'Gol', type: 'golruSelect' },
          { key: 'pangkat', label: 'Pangkat', type: 'text' },
          { key: 'tmtMulai', label: 'TMT Gol Mulai', type: 'date' },
          { key: 'tmtSelesai', label: 'TMT Gol Selesai', type: 'date' },
          { key: 'gajiPokok', label: 'Gaji Pokok', type: 'text' },
          { key: 'pejabat', label: 'Pejabat yang Mengangkat', type: 'text' },
          { key: 'noSk', label: 'No SK', type: 'text' },
          { key: 'tglSk', label: 'Tanggal SK', type: 'date' },
          { key: 'unitKerja', label: 'Unit Kerja', type: 'text' },
          { key: 'keterangan', label: 'Keterangan', type: 'text' }
        ]
      },
      {
        id: 'riwayatGajiBerkala', icon: 'fa-money-bill-wave', label: '5. Riwayat Gaji Berkala',
        type: 'array', arrayKey: 'riwayatGajiBerkala', sheetName: 'Riwayat_Gaji_Berkala',
        columns: [
          { key: 'golongan', label: 'Gol', type: 'golruSelect' },
          { key: 'noSk', label: 'No SK', type: 'text' },
          { key: 'tglSk', label: 'Tgl SK', type: 'date' },
          { key: 'tmtSk', label: 'TMT SK', type: 'date' },
          { key: 'gajiPokok', label: 'Gaji Pokok', type: 'text' }
        ]
      },
      {
        id: 'riwayatPrestasi', icon: 'fa-trophy', label: '6. Riwayat Prestasi',
        type: 'array', arrayKey: 'riwayatPrestasi', sheetName: 'Riwayat_Prestasi',
        columns: [
          { key: 'tahun', label: 'Tahun', type: 'text' },
          { key: 'jenis', label: 'Jenis Prestasi', type: 'text' },
          { key: 'nama', label: 'Nama Prestasi', type: 'text' },
          { key: 'tingkat', label: 'Tingkat', type: 'select', options: TINGKAT_PRESTASI_OPTS },
          { key: 'juara', label: 'Juara', type: 'text' },
          { key: 'tglSertifikat', label: 'Tanggal Sertifikat', type: 'date' },
          { key: 'noSertifikat', label: 'No Sertifikat', type: 'text' },
          { key: 'keterangan', label: 'Keterangan', type: 'text' }
        ]
      },
      {
        id: 'riwayatPenghargaan', icon: 'fa-award', label: '7. Riwayat Penghargaan',
        type: 'array', arrayKey: 'riwayatPenghargaan', sheetName: 'Riwayat_Penghargaan',
        columns: [
          { key: 'tahun', label: 'Tahun', type: 'text' },
          { key: 'jenis', label: 'Jenis Penghargaan', type: 'text' },
          { key: 'nama', label: 'Nama Penghargaan', type: 'text' },
          { key: 'tingkat', label: 'Tingkat', type: 'select', options: TINGKAT_PRESTASI_OPTS },
          { key: 'juara', label: 'Juara/Predikat', type: 'text' },
          { key: 'tglSertifikat', label: 'Tanggal Sertifikat', type: 'date' },
          { key: 'noSertifikat', label: 'No Sertifikat', type: 'text' },
          { key: 'keterangan', label: 'Keterangan', type: 'text' }
        ]
      },
      {
        id: 'riwayatHasilKarya', icon: 'fa-book-open', label: '8. Riwayat Hasil Karya',
        type: 'array', arrayKey: 'riwayatHasilKarya', sheetName: 'Riwayat_Hasil_Karya',
        columns: [
          { key: 'nama', label: 'Nama Hasil Karya', type: 'text' },
          { key: 'tahun', label: 'Tahun', type: 'text' },
          { key: 'statusPublikasi', label: 'Status Publikasi', type: 'select', options: ['Sudah Dipublikasikan', 'Belum Dipublikasikan'] },
          { key: 'tglPublikasi', label: 'Tanggal Publikasi', type: 'date' }
        ]
      },
      {
        id: 'riwayatDiklat', icon: 'fa-certificate', label: '9. Riwayat Diklat & Bimtek',
        type: 'array', arrayKey: 'riwayatDiklat', sheetName: 'Riwayat_Diklat',
        columns: [
          { key: 'nama', label: 'Nama Diklat/Seminar/Workshop/Bimtek', type: 'text' },
          { key: 'lamaJp', label: 'Lama (JP)', type: 'text' },
          { key: 'tglPelaksanaan', label: 'Tanggal Pelaksanaan', type: 'date' },
          { key: 'noSertifikat', label: 'No. Sertifikat', type: 'text' },
          { key: 'tglSertifikat', label: 'Tanggal Sertifikat', type: 'date' },
          { key: 'penyelenggara', label: 'Penyelenggara', type: 'text' },
          { key: 'keterangan', label: 'Keterangan', type: 'text' }
        ]
      },
      {
        id: 'keluarga', icon: 'fa-users', label: '10. Data Keluarga',
        type: 'mixed',
        fields: [
          { key: '_sep_pasangan', label: 'Data Suami / Istri', type: 'section' },
          { key: 'namaPasangan', label: 'Nama Suami/Istri', type: 'text', col: 4 },
          { key: 'tempatLahirPasangan', label: 'Tempat Lahir Pasangan', type: 'text', col: 4 },
          { key: 'tglLahirPasangan', label: 'Tgl Lahir Pasangan', type: 'date', col: 4 },
          { key: 'nipNikPasangan', label: 'NIP/NIK Pasangan', type: 'text', col: 4 },
          { key: 'pekerjaanPasangan', label: 'Pekerjaan Pasangan', type: 'text', col: 4 },
          { key: 'tglPerkawinan', label: 'Tgl Perkawinan', type: 'date', col: 4 },
          { key: 'pasanganKe', label: 'Istri/Suami Ke', type: 'text', col: 4 },
          { key: 'penghasilanPasangan', label: 'Penghasilan Pasangan', type: 'text', col: 8 },
          { key: '_sep_ayah', label: 'Data Ayah Pegawai', type: 'section' },
          { key: 'nikAyah', label: 'NIK Ayah', type: 'text', col: 4 },
          { key: 'namaAyah', label: 'Nama Ayah', type: 'text', col: 4 },
          { key: 'tempatLahirAyah', label: 'Tempat Lahir Ayah', type: 'text', col: 4 },
          { key: 'tglLahirAyah', label: 'Tgl Lahir Ayah', type: 'date', col: 6 },
          { key: 'statusAyah', label: 'Status Ayah', type: 'select', col: 6, options: ['Masih Hidup', 'Meninggal'] },
          { key: '_sep_ibu', label: 'Data Ibu Pegawai', type: 'section' },
          { key: 'nikIbu', label: 'NIK Ibu', type: 'text', col: 4 },
          { key: 'namaIbu', label: 'Nama Ibu', type: 'text', col: 4 },
          { key: 'tempatLahirIbu', label: 'Tempat Lahir Ibu', type: 'text', col: 4 },
          { key: 'tglLahirIbu', label: 'Tgl Lahir Ibu', type: 'date', col: 6 },
          { key: 'statusIbu', label: 'Status Ibu', type: 'select', col: 6, options: ['Masih Hidup', 'Meninggal'] }
        ],
        arrayKey: 'dataAnak', arrayTitle: 'Data Anak', sheetName: 'Data_Anak',
        columns: [
          { key: 'nama', label: 'Nama Anak', type: 'text' },
          { key: 'nik', label: 'NIK Anak', type: 'text' },
          { key: 'tempatLahir', label: 'Tempat Lahir Anak', type: 'text' },
          { key: 'tglLahir', label: 'Tgl Lahir Anak', type: 'date' },
          { key: 'statusAnak', label: 'Status Anak', type: 'select', options: ['Anak Kandung (ak)', 'Anak Tiri (at)', 'Anak Angkat (aa)'] },
          { key: 'dariPasanganKe', label: 'Dari Istri/Suami Ke', type: 'text' },
          { key: 'jk', label: 'Jenis Kelamin', type: 'select', options: ['Laki-laki', 'Perempuan'] },
          { key: 'tunjangan', label: 'Tunjangan', type: 'select', options: ['Dapat', 'Tidak'] },
          { key: 'statusKawin', label: 'Status Kawin', type: 'select', options: ['Belum Kawin', 'Sudah Kawin'] },
          { key: 'statusBekerja', label: 'Status Bekerja', type: 'select', options: ['Belum Bekerja', 'Sudah Bekerja'] },
          { key: 'statusSekolah', label: 'Status Sekolah/Kuliah', type: 'select', options: ['Masih Sekolah/Kuliah', 'Tidak Sekolah/Kuliah'] },
          { key: 'petugasPengadilan', label: 'Petugas Pengadilan Khusus (aa)', type: 'text' }
        ]
      }
    ];
  }

  const SCHEMA_GURU = buatSchemaPegawai(false);
  const SCHEMA_TENDIK = buatSchemaPegawai(true);

  // 7 TAB SISWA LENGKAP SESUAI TEMPLATE 2 SHEET (TANPA KPS, KIP, PIP, KKS & REKENING BANK)
  const SCHEMA_SISWA = [
    {
      id: 'identitas', icon: 'fa-user-graduate', label: '1. Identitas & Keterangan Diri',
      type: 'fields',
      fields: [
        { key: 'nama', label: 'Nama Lengkap', type: 'text', col: 6, required: true },
        { key: 'namaPanggilan', label: 'Nama Panggilan', type: 'text', col: 6 },
        { key: 'nis', label: 'NIS / NIPD', type: 'text', col: 4 },
        { key: 'nisn', label: 'NISN', type: 'text', col: 4 },
        { key: 'nik', label: 'NIK Siswa', type: 'text', col: 4 },
        { key: 'noKk', label: 'No. Kartu Keluarga (KK)', type: 'text', col: 6 },
        { key: 'noRegAkta', label: 'No. Reg. Akta Lahir', type: 'text', col: 6 },
        { key: 'jk', label: 'Jenis Kelamin', type: 'select', col: 4, options: ['Laki-laki', 'Perempuan'] },
        { key: 'tempatLahir', label: 'Tempat Lahir', type: 'text', col: 4 },
        { key: 'tanggalLahir', label: 'Tanggal Lahir', type: 'date', col: 4 },
        { key: 'agama', label: 'Agama', type: 'select', col: 4, options: ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'] },
        { key: 'kewarganegaraan', label: 'Kewarganegaraan', type: 'text', col: 4 },
        { key: 'bahasaSehariHari', label: 'Bahasa Sehari-hari', type: 'text', col: 4 },
        { key: 'kelas', label: 'Kelas / Rombel', type: 'text', col: 4 },
        { key: 'status', label: 'Status Siswa', type: 'select', col: 4, options: ['SMP', 'Pondok'] },
        { key: 'kebutuhanKhusus', label: 'Kebutuhan Khusus', type: 'text', col: 4 },
        { key: '_sep_sdr', label: 'Keterangan Saudara & Keluarga', type: 'section' },
        { key: 'anakKe', label: 'Anak Ke-', type: 'number', col: 3 },
        { key: 'jumlahSaudara', label: 'Jml Sdr Kandung', type: 'number', col: 3 },
        { key: 'jmlSdrTiri', label: 'Jml Sdr Tiri', type: 'number', col: 3 },
        { key: 'jmlSdrAngkat', label: 'Jml Sdr Angkat', type: 'number', col: 3 },
        { key: 'statusYatim', label: 'Status Yatim/Piatu', type: 'select', col: 6, options: ['Lengkap', 'Yatim', 'Piatu', 'Yatim Piatu'] }
      ]
    },
    {
      id: 'alamat', icon: 'fa-map-marker-alt', label: '2. Alamat & Kontak',
      type: 'fields',
      fields: [
        { key: 'alamat', label: 'Alamat Jalan', type: 'textarea', col: 12 },
        { key: 'dusun', label: 'Dusun', type: 'text', col: 4 },
        { key: 'rt', label: 'RT', type: 'text', col: 2 },
        { key: 'rw', label: 'RW', type: 'text', col: 2 },
        { key: 'desa', label: 'Kelurahan / Desa', type: 'text', col: 4 },
        { key: 'kecamatan', label: 'Kecamatan', type: 'text', col: 4 },
        { key: 'kabupaten', label: 'Kabupaten / Kota', type: 'text', col: 4 },
        { key: 'kodePos', label: 'Kode Pos', type: 'text', col: 4 },
        { key: 'jenisTinggal', label: 'Jenis Tinggal', type: 'select', col: 4, options: ['Bersama Orang Tua', 'Wali', 'Asrama / Pondok', 'Kos', 'Lainnya'] },
        { key: 'transportasi', label: 'Alat Transportasi', type: 'text', col: 4 },
        { key: 'jarakSekolah', label: 'Jarak ke Sekolah (km)', type: 'text', col: 4 },
        { key: 'lintang', label: 'Lintang', type: 'text', col: 3 },
        { key: 'bujur', label: 'Bujur', type: 'text', col: 3 },
        { key: 'noHp', label: 'No. HP / WhatsApp', type: 'text', col: 3 },
        { key: 'email', label: 'Email Siswa', type: 'email', col: 3 }
      ]
    },
    {
      id: 'kesehatan', icon: 'fa-heartbeat', label: '3. Kesehatan & Periodik',
      type: 'fields',
      fields: [
        { key: 'tinggiBadan', label: 'Tinggi Badan (cm)', type: 'number', col: 4 },
        { key: 'beratBadan', label: 'Berat Badan (kg)', type: 'number', col: 4 },
        { key: 'lingkarKepala', label: 'Lingkar Kepala (cm)', type: 'number', col: 4 },
        { key: 'golonganDarah', label: 'Golongan Darah', type: 'select', col: 4, options: ['A', 'B', 'AB', 'O', 'Belum Tahu'] },
        { key: 'kelainanJasmani', label: 'Kelainan Jasmani', type: 'text', col: 8 },
        { key: 'riwayatPenyakit', label: 'Riwayat Penyakit / Alergi', type: 'textarea', col: 12 }
      ]
    },
    {
      id: 'pendidikan', icon: 'fa-school', label: '4. Pendidikan Sebelumnya',
      type: 'fields',
      fields: [
        { key: 'sekolahAsal', label: 'Sekolah Asal (SD / MI / Paket A)', type: 'text', col: 6 },
        { key: 'lamaBelajarAsal', label: 'Lama Belajar Asal (Tahun)', type: 'text', col: 6 },
        { key: 'noIjazah', label: 'No. Seri Ijazah SD/MI', type: 'text', col: 4 },
        { key: 'skhun', label: 'No. SKHUN', type: 'text', col: 4 },
        { key: 'noPesertaUn', label: 'No. Peserta UN', type: 'text', col: 4 },
        { key: '_sep_terima', label: 'Keterangan Diterima / Pindahan', type: 'section' },
        { key: 'diterimaDiKelas', label: 'Diterima Di Kelas', type: 'text', col: 4 },
        { key: 'tanggalDiterima', label: 'Tanggal Diterima', type: 'date', col: 4 },
        { key: 'pindahanDari', label: 'Pindahan Dari Sekolah', type: 'text', col: 4 },
        { key: 'alasanPindah', label: 'Alasan Pindah', type: 'textarea', col: 12 }
      ]
    },
    {
      id: 'orangTua', icon: 'fa-users', label: '5. Data Ayah & Ibu',
      type: 'fields',
      fields: [
        { key: '_sep_ayah_s', label: 'Data Ayah Kandung', type: 'section' },
        { key: 'namaAyah', label: 'Nama Ayah', type: 'text', col: 6 },
        { key: 'nikAyah', label: 'NIK Ayah', type: 'text', col: 6 },
        { key: 'tempatLahirAyah', label: 'Tempat Lahir Ayah', type: 'text', col: 4 },
        { key: 'tahunLahirAyah', label: 'Thn Lahir Ayah', type: 'text', col: 4 },
        { key: 'statusHidupAyah', label: 'Status Hidup Ayah', type: 'select', col: 4, options: ['Masih Hidup', 'Sudah Meninggal'] },
        { key: 'pendidikanAyah', label: 'Pendidikan Ayah', type: 'text', col: 4 },
        { key: 'pekerjaanAyah', label: 'Pekerjaan Ayah', type: 'text', col: 4 },
        { key: 'penghasilanAyah', label: 'Penghasilan Ayah', type: 'text', col: 4 },
        { key: 'hpAyah', label: 'No. HP / WA Ayah', type: 'text', col: 4 },
        { key: 'alamatAyah', label: 'Alamat Ayah', type: 'text', col: 8 },
        { key: '_sep_ibu_s', label: 'Data Ibu Kandung', type: 'section' },
        { key: 'namaIbu', label: 'Nama Ibu', type: 'text', col: 6 },
        { key: 'nikIbu', label: 'NIK Ibu', type: 'text', col: 6 },
        { key: 'tempatLahirIbu', label: 'Tempat Lahir Ibu', type: 'text', col: 4 },
        { key: 'tahunLahirIbu', label: 'Thn Lahir Ibu', type: 'text', col: 4 },
        { key: 'statusHidupIbu', label: 'Status Hidup Ibu', type: 'select', col: 4, options: ['Masih Hidup', 'Sudah Meninggal'] },
        { key: 'pendidikanIbu', label: 'Pendidikan Ibu', type: 'text', col: 4 },
        { key: 'pekerjaanIbu', label: 'Pekerjaan Ibu', type: 'text', col: 4 },
        { key: 'penghasilanIbu', label: 'Penghasilan Ibu', type: 'text', col: 4 },
        { key: 'hpIbu', label: 'No. HP / WA Ibu', type: 'text', col: 4 },
        { key: 'alamatIbu', label: 'Alamat Ibu', type: 'text', col: 8 }
      ]
    },
    {
      id: 'wali', icon: 'fa-user-shield', label: '6. Data Wali',
      type: 'fields',
      fields: [
        { key: 'namaWali', label: 'Nama Wali', type: 'text', col: 6 },
        { key: 'nikWali', label: 'NIK Wali', type: 'text', col: 6 },
        { key: 'tahunLahirWali', label: 'Thn Lahir Wali', type: 'text', col: 4 },
        { key: 'hubunganWali', label: 'Hubungan Wali', type: 'text', col: 4 },
        { key: 'pendidikanWali', label: 'Pendidikan Wali', type: 'text', col: 4 },
        { key: 'pekerjaanWali', label: 'Pekerjaan Wali', type: 'text', col: 4 },
        { key: 'penghasilanWali', label: 'Penghasilan Wali', type: 'text', col: 4 },
        { key: 'hpWali', label: 'No. HP / WA Wali', type: 'text', col: 4 },
        { key: 'alamatWali', label: 'Alamat Wali', type: 'textarea', col: 12 }
      ]
    },
    {
      id: 'kegemaran', icon: 'fa-trophy', label: '7. Kegemaran & Prestasi',
      type: 'mixed',
      fields: [
        { key: 'hobi', label: 'Hobi', type: 'select', col: 4, options: HOBI_SISWA_OPTS },
        { key: 'citaCita', label: 'Cita-Cita', type: 'select', col: 4, options: CITA_CITA_SISWA_OPTS },
        { key: 'kesenian', label: 'Kesenian', type: 'text', col: 4 },
        { key: 'olahraga', label: 'Olahraga', type: 'text', col: 4 },
        { key: 'organisasi', label: 'Organisasi', type: 'text', col: 4 },
        { key: 'kegemaranLain', label: 'Kegemaran Lain', type: 'text', col: 4 }
      ],
      arrayKey: 'riwayatPrestasi', arrayTitle: 'Daftar Prestasi Akademik & Non-Akademik', sheetName: 'Riwayat_Prestasi',
      columns: [
        { key: 'namaPrestasi', label: 'Nama Lomba / Prestasi', type: 'text' },
        { key: 'tingkat', label: 'Tingkat', type: 'select', options: TINGKAT_PRESTASI_OPTS },
        { key: 'juara', label: 'Peringkat / Juara', type: 'text' },
        { key: 'tahun', label: 'Tahun', type: 'text' },
        { key: 'penyelenggara', label: 'Penyelenggara', type: 'text' }
      ]
    }
  ];

  // ==========================================================================
  // STATE INTERNAL
  // ==========================================================================
  let ageTicker = null;
  let docClickBound = false;
  let state = {
    sekolah: Object.assign({}, DEFAULT_SEKOLAH),
    user: null,
    targetCollection: '',
    targetDocId: '',
    originalDoc: {},
    draftDoc: {},
    activeTabId: '',
    isEditMode: false,
    evidenceList: [],
    catatanPengaju: '',
    activeRequest: null,
    adminRequests: [],
    adminFilterRole: 'all',
    adminActiveTab: 'pengaturan'
  };

  // ==========================================================================
  // 1. HELPER UMUM, TANGGAL, USIA REAL-TIME, MASA KERJA & BUP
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
      AKUN: c.AKUN || 'akun',
      PENGAJUAN: c.PENGAJUAN_PERUBAHAN || 'pengajuan_perubahan'
    };
  }

  function str(v) {
    return (v === undefined || v === null) ? '' : String(v).trim();
  }

  function numInt(v) {
    const n = parseInt(String(v || '').replace(/[^\d-]/g, ''), 10);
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

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj || {}));
  }

  function cobaParseJson(val) {
    if (!val) return null;
    if (typeof val === 'object') return val;
    try { return JSON.parse(val); } catch (_) { return null; }
  }

  function getPageProfilEl() {
    return (
      document.getElementById('page-profil') ||
      document.getElementById('page-profile') ||
      document.getElementById('page-pengaturan-profil')
    );
  }

  function formatLabelKepalaSekolah(statusRaw) {
    const low = str(statusRaw).toLowerCase();
    if (!low || low.includes('definitif')) return 'Kepala Sekolah';
    if (low.includes('plt') || low.includes('pelaksana tugas')) return 'Plt. Kepala Sekolah';
    if (low.includes('plh') || low.includes('pelaksana harian')) return 'Plh. Kepala Sekolah';
    return 'Kepala Sekolah';
  }

  function normalisasiStatusKepsekValue(statusRaw) {
    const low = str(statusRaw).toLowerCase();
    if (low.includes('plt')) return 'Plt';
    if (low.includes('plh')) return 'Plh';
    return 'Definitif';
  }

  function parseTanggal(val) {
    if (!val) return null;
    if (typeof val === 'object' && typeof val.toDate === 'function') {
      const d = val.toDate();
      return isNaN(d.getTime()) ? null : d;
    }
    if (val instanceof Date) return isNaN(val.getTime()) ? null : val;
    const s = str(val);
    if (!s) return null;
    let m = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
    if (m) return new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
    m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (m) return new Date(parseInt(m[3], 10), parseInt(m[2], 10) - 1, parseInt(m[1], 10));
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }

  function toInputDateValue(val) {
    const d = parseTanggal(val);
    if (!d) return '';
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatTglIndo(val) {
    const d = parseTanggal(val);
    if (!d) return str(val) || '-';
    return `${d.getDate()} ${NAMA_BULAN[d.getMonth()]} ${d.getFullYear()}`;
  }

  function formatWaktuLengkap(ts) {
    const d = parseTanggal(ts) || new Date();
    const jam = String(d.getHours()).padStart(2, '0');
    const mnt = String(d.getMinutes()).padStart(2, '0');
    return `${d.getDate()} ${NAMA_BULAN[d.getMonth()]} ${d.getFullYear()}, ${jam}:${mnt} WIB`;
  }

  function getBupUsiaBatas(roleKey) {
    if (roleKey === 'guru' || roleKey === 'kepsek') return 60;
    if (roleKey === 'tendik') return 58;
    return 0;
  }

  function hitungUsiaRealTime(tglRaw) {
    const lahir = parseTanggal(tglRaw);
    if (!lahir) return null;
    const now = new Date();
    if (lahir > now) return null;

    let tahun = now.getFullYear() - lahir.getFullYear();
    let bulan = now.getMonth() - lahir.getMonth();
    let hari = now.getDate() - lahir.getDate();

    if (hari < 0) {
      bulan--;
      hari += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    }
    if (bulan < 0) {
      tahun--;
      bulan += 12;
    }

    const jam = String(now.getHours()).padStart(2, '0');
    const menit = String(now.getMinutes()).padStart(2, '0');
    const detik = String(now.getSeconds()).padStart(2, '0');

    return {
      tahun, bulan, hari,
      jamStr: `${jam}:${menit}:${detik}`,
      singkat: `${tahun} Thn ${bulan} Bln ${hari} Hr`,
      lengkap: `${tahun} Tahun ${bulan} Bulan ${hari} Hari`
    };
  }

  function hitungBUPPegawai(tglRaw, roleKey) {
    const batas = getBupUsiaBatas(roleKey);
    if (!batas) return null;
    const lahir = parseTanggal(tglRaw);
    if (!lahir) return null;

    const bupYear = lahir.getFullYear() + batas;
    const bupMonthIdx = lahir.getMonth();
    const bupMonthName = NAMA_BULAN[bupMonthIdx];

    // TMT Pensiun tanggal 1 bulan berikutnya setelah ulang tahun BUP
    const tmtPensiun = new Date(bupYear, bupMonthIdx + 1, 1);
    const now = new Date();
    let sisaTeks = 'Sudah Mencapai BUP';
    if (tmtPensiun > now) {
      let diffBln = (tmtPensiun.getFullYear() - now.getFullYear()) * 12 + (tmtPensiun.getMonth() - now.getMonth());
      if (now.getDate() > 1) diffBln = Math.max(0, diffBln - 1);
      const sThn = Math.floor(diffBln / 12);
      const sBln = diffBln % 12;
      const parts = [];
      if (sThn > 0) parts.push(`${sThn} Thn`);
      if (sBln > 0) parts.push(`${sBln} Bln`);
      sisaTeks = parts.length ? `${parts.join(' ')} lagi` : 'Kurang dari 1 Bln';
    }

    return {
      batas,
      bulan: bupMonthName,
      tahun: String(bupYear),
      tampil: `${bupMonthName} ${bupYear}`,
      sisaTeks
    };
  }

  function hitungMasaKerjaKeseluruhan(tmtCapeg, mkCpnsThn, mkCpnsBln) {
    let totalBulan = 0;
    const capeg = parseTanggal(tmtCapeg);
    if (capeg) {
      const now = new Date();
      let diffBulan = (now.getFullYear() - capeg.getFullYear()) * 12 + (now.getMonth() - capeg.getMonth());
      if (now.getDate() < capeg.getDate()) diffBulan -= 1;
      if (diffBulan > 0) totalBulan += diffBulan;
    }
    totalBulan += Math.max(0, numInt(mkCpnsThn)) * 12 + Math.max(0, numInt(mkCpnsBln));
    if (totalBulan < 0) totalBulan = 0;
    return { tahun: Math.floor(totalBulan / 12), bulan: totalBulan % 12 };
  }

  function mulaiTickerUsiaRealTime() {
    if (ageTicker) clearInterval(ageTicker);
    const update = () => {
      const isAdm = state.user && state.user.roleKey === 'admin';
      const tglVal = isAdm
        ? state.sekolah.tanggalLahirAdmin
        : (state.isEditMode ? state.draftDoc.tanggalLahir : state.originalDoc.tanggalLahir);
      const usia = hitungUsiaRealTime(tglVal);
      const bup = !isAdm && state.user ? hitungBUPPegawai(tglVal, state.user.roleKey) : null;

      const usiaValEl = document.getElementById('pp-card-usia-val');
      const usiaClockEl = document.getElementById('pp-card-usia-clock');
      const bupValEl = document.getElementById('pp-card-bup-val');
      const bupSubEl = document.getElementById('pp-card-bup-sub');

      if (!usiaValEl && !bupValEl) {
        clearInterval(ageTicker);
        ageTicker = null;
        return;
      }
      if (usiaValEl) usiaValEl.textContent = usia ? usia.singkat : 'Belum diisi';
      if (usiaClockEl) usiaClockEl.textContent = usia ? `Live • ${usia.jamStr} WIB` : 'Lengkapi Tgl Lahir';
      if (bupValEl) bupValEl.textContent = bup ? bup.tampil : 'Belum diisi';
      if (bupSubEl) bupSubEl.textContent = bup ? bup.sisaTeks : 'Otomatis dari Tgl Lahir';
    };
    update();
    ageTicker = setInterval(update, 1000);
  }

  function kompresFoto3x4(file, targetW, targetH, quality) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        return reject(new Error('File harus berupa gambar (JPG, PNG, WebP).'));
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.onload = e => {
        const img = new Image();
        img.onerror = () => reject(new Error('File gambar tidak valid.'));
        img.onload = () => {
          const tw = targetW || 300;
          const th = targetH || 400;
          const targetRatio = tw / th;
          const srcRatio = img.width / img.height;
          let sx = 0, sy = 0, sw = img.width, sh = img.height;
          if (srcRatio > targetRatio) {
            sw = img.height * targetRatio;
            sx = (img.width - sw) / 2;
          } else if (srcRatio < targetRatio) {
            sh = img.width / targetRatio;
            sy = (img.height - sh) * 0.15;
          }
          const canvas = document.createElement('canvas');
          canvas.width = tw;
          canvas.height = th;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, tw, th);
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, tw, th);
          let dataUrl = canvas.toDataURL('image/jpeg', quality || 0.8);
          if (dataUrl.length > 180000) dataUrl = canvas.toDataURL('image/jpeg', 0.65);
          resolve({ dataUrl, ukuranKb: Math.round((dataUrl.length * 3) / 4 / 1024) });
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function kompresGambarBebas(file, maxDim, quality) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        return reject(new Error('File harus berupa gambar (JPG, PNG, WebP).'));
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.onload = e => {
        const img = new Image();
        img.onerror = () => reject(new Error('File gambar tidak valid.'));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          const limit = maxDim || 1000;
          if (w > limit || h > limit) {
            if (w >= h) { h = Math.round((h * limit) / w); w = limit; }
            else { w = Math.round((w * limit) / h); h = limit; }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', quality || 0.74);
          resolve({ dataUrl, ukuranKb: Math.round((dataUrl.length * 3) / 4 / 1024) });
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function notifToast(icon, title, text) {
    if (typeof Swal !== 'undefined') {
      return Swal.fire({ icon, title, text, confirmButtonColor: '#1d4ed8' });
    }
    alert(`${title}${text ? '\n' + text : ''}`);
    return Promise.resolve();
  }

  function loadScriptOnce(url) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${url}"]`);
      if (existing) {
        if (existing.getAttribute('data-loaded') === '1') return resolve();
        existing.addEventListener('load', () => resolve());
        existing.addEventListener('error', () => reject(new Error('Gagal memuat ' + url)));
        return;
      }
      const s = document.createElement('script');
      s.src = url;
      s.async = true;
      s.onload = () => { s.setAttribute('data-loaded', '1'); resolve(); };
      s.onerror = () => reject(new Error('Gagal memuat ' + url));
      document.head.appendChild(s);
    });
  }

  // ==========================================================================
  // 2. NORMALISASI DOKUMEN (KOMPATIBEL PENUH MODUL GURU, TENDIK & SISWA)
  // ==========================================================================
  function pickFirst(obj, keys) {
    if (!obj || typeof obj !== 'object') return '';
    for (let i = 0; i < keys.length; i++) {
      const v = obj[keys[i]];
      if (v !== undefined && v !== null && str(v) !== '') return v;
    }
    return '';
  }

  function parseArrayAman(val) {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string') {
      const p = cobaParseJson(val);
      if (Array.isArray(p)) return p;
    }
    if (val && typeof val === 'object') {
      return Object.values(val).filter(x => x && typeof x === 'object');
    }
    return [];
  }

  function pickFirstArray(obj, keys) {
    if (!obj || typeof obj !== 'object') return [];
    for (let i = 0; i < keys.length; i++) {
      const arr = parseArrayAman(obj[keys[i]]);
      if (arr.length > 0) return arr;
    }
    return [];
  }

  function normStatusHidupSiswa(val) {
    const s = str(val);
    if (!s) return '';
    if (/meninggal/i.test(s)) return 'Sudah Meninggal';
    return s;
  }

  function normalisasiDokumenUntukForm(rawDoc, roleKey) {
    const raw = deepClone(rawDoc || {});
    const d = deepClone(raw);

    // Umum
    d.nama = str(pickFirst(raw, ['nama', 'namaLengkap', 'Nama Lengkap']));
    d.tanggalLahir = toInputDateValue(pickFirst(raw, ['tanggalLahir', 'tglLahir', 'tgl', 'Tanggal Lahir']));
    d.tempatLahir = str(pickFirst(raw, ['tempatLahir', 'tempat', 'Tempat Lahir']));
    d.jk = str(pickFirst(raw, ['jk', 'JK', 'jenisKelamin']));
    if (d.jk.toUpperCase() === 'L') d.jk = 'Laki-laki';
    if (d.jk.toUpperCase() === 'P') d.jk = 'Perempuan';
    d.noHp = str(pickFirst(raw, ['noHp', 'hp', 'telepon', 'noWa', 'wa', 'No HP']));
    d.email = str(pickFirst(raw, ['email', 'Email']));
    d.foto = safeImgSrc(pickFirst(raw, ['foto', 'photoURL', 'avatar']));

    if (roleKey === 'siswa') {
      d.namaPanggilan = str(pickFirst(raw, ['namaPanggilan', 'panggilan']));
      d.nis = str(pickFirst(raw, ['nis', 'nipd', 'NIPD']));
      d.nisn = str(pickFirst(raw, ['nisn', 'NISN']));
      d.nik = str(pickFirst(raw, ['nik', 'NIK']));
      d.noKk = str(pickFirst(raw, ['noKK', 'noKk', 'kk', 'No KK']));
      d.noRegAkta = str(pickFirst(raw, ['noAktaLahir', 'noRegAkta', 'noRegAktaLahir', 'aktaLahir']));
      d.kewarganegaraan = str(pickFirst(raw, ['kewarganegaraan', 'kebangsaan'])) || 'Indonesia';
      d.bahasaSehariHari = str(pickFirst(raw, ['bahasa', 'bahasaSehariHari']));
      d.kelas = str(pickFirst(raw, ['kelas', 'rombel', 'Rombel', 'Rombel Saat Ini']));
      d.status = str(pickFirst(raw, ['status', 'statusSiswa', 'Status']));
      d.kebutuhanKhusus = str(pickFirst(raw, ['kebutuhanKhusus']));
      d.anakKe = str(pickFirst(raw, ['anakKe', 'anakKeBerapa']));
      d.jumlahSaudara = str(pickFirst(raw, ['jmlSdrKandung', 'jumlahSaudara', 'jumlahSaudaraKandung']));
      d.jmlSdrTiri = str(pickFirst(raw, ['jmlSdrTiri', 'jumlahSaudaraTiri']));
      d.jmlSdrAngkat = str(pickFirst(raw, ['jmlSdrAngkat', 'jumlahSaudaraAngkat']));
      d.statusYatim = str(pickFirst(raw, ['statusYatim', 'statusYatimPiatu']));

      // Alamat & Kontak (sinkron kelurahan/desa & hp/noHp)
      d.desa = str(pickFirst(raw, ['kelurahan', 'desa', 'kelurahanDesa']));
      d.noHp = str(pickFirst(raw, ['hp', 'noHp', 'telepon', 'noWa', 'wa', 'No HP']));
      d.transportasi = str(pickFirst(raw, ['transportasi', 'alatTransportasi']));
      d.jarakSekolah = str(pickFirst(raw, ['jarakSekolah', 'jarakKeSekolah']));

      // Kesehatan & Periodik
      d.golonganDarah = str(pickFirst(raw, ['golDarah', 'golonganDarah']));

      // Pendidikan Sebelumnya
      d.sekolahAsal = str(pickFirst(raw, ['sekolahAsal', 'asalSekolah', 'sekolah_asal', 'Sekolah Asal']));
      d.lamaBelajarAsal = str(pickFirst(raw, ['lamaBelajarAsal']));
      d.noIjazah = str(pickFirst(raw, ['noIjazahAsal', 'noIjazah', 'noIjazahSd', 'seriIjazah']));
      d.skhun = str(pickFirst(raw, ['skhun', 'noSkhun']));
      d.noPesertaUn = str(pickFirst(raw, ['noPesertaUN', 'noPesertaUn', 'noUn']));
      d.tanggalDiterima = toInputDateValue(pickFirst(raw, ['tanggalDiterima', 'tglDiterima']));

      // Data Ayah Kandung (support key Admin 'ayah...' & key Profil '...Ayah')
      d.namaAyah = str(pickFirst(raw, ['ayahNama', 'namaAyah']));
      d.nikAyah = str(pickFirst(raw, ['ayahNik', 'nikAyah']));
      d.tempatLahirAyah = str(pickFirst(raw, ['ayahTempatLahir', 'tempatLahirAyah']));
      d.tahunLahirAyah = str(pickFirst(raw, ['ayahTahunLahir', 'tahunLahirAyah']));
      d.statusHidupAyah = normStatusHidupSiswa(pickFirst(raw, ['ayahStatusHidup', 'statusHidupAyah', 'statusAyah']));
      d.pendidikanAyah = str(pickFirst(raw, ['ayahPendidikan', 'pendidikanAyah']));
      d.pekerjaanAyah = str(pickFirst(raw, ['ayahPekerjaan', 'pekerjaanAyah']));
      d.penghasilanAyah = str(pickFirst(raw, ['ayahPenghasilan', 'penghasilanAyah']));
      d.hpAyah = str(pickFirst(raw, ['ayahHp', 'hpAyah', 'noHpAyah']));
      d.alamatAyah = str(pickFirst(raw, ['ayahAlamat', 'alamatAyah']));

      // Data Ibu Kandung (support key Admin 'ibu...' & key Profil '...Ibu')
      d.namaIbu = str(pickFirst(raw, ['ibuNama', 'namaIbu']));
      d.nikIbu = str(pickFirst(raw, ['ibuNik', 'nikIbu']));
      d.tempatLahirIbu = str(pickFirst(raw, ['ibuTempatLahir', 'tempatLahirIbu']));
      d.tahunLahirIbu = str(pickFirst(raw, ['ibuTahunLahir', 'tahunLahirIbu']));
      d.statusHidupIbu = normStatusHidupSiswa(pickFirst(raw, ['ibuStatusHidup', 'statusHidupIbu', 'statusIbu']));
      d.pendidikanIbu = str(pickFirst(raw, ['ibuPendidikan', 'pendidikanIbu']));
      d.pekerjaanIbu = str(pickFirst(raw, ['ibuPekerjaan', 'pekerjaanIbu']));
      d.penghasilanIbu = str(pickFirst(raw, ['ibuPenghasilan', 'penghasilanIbu']));
      d.hpIbu = str(pickFirst(raw, ['ibuHp', 'hpIbu', 'noHpIbu']));
      d.alamatIbu = str(pickFirst(raw, ['ibuAlamat', 'alamatIbu']));

      // Data Wali (support key Admin 'wali...' & key Profil '...Wali')
      d.namaWali = str(pickFirst(raw, ['waliNama', 'namaWali']));
      d.nikWali = str(pickFirst(raw, ['waliNik', 'nikWali']));
      d.tahunLahirWali = str(pickFirst(raw, ['waliTahunLahir', 'tahunLahirWali']));
      d.hubunganWali = str(pickFirst(raw, ['waliHubungan', 'hubunganWali']));
      d.pendidikanWali = str(pickFirst(raw, ['waliPendidikan', 'pendidikanWali']));
      d.pekerjaanWali = str(pickFirst(raw, ['waliPekerjaan', 'pekerjaanWali']));
      d.penghasilanWali = str(pickFirst(raw, ['waliPenghasilan', 'penghasilanWali']));
      d.hpWali = str(pickFirst(raw, ['waliHp', 'hpWali', 'noHpWali']));
      d.alamatWali = str(pickFirst(raw, ['waliAlamat', 'alamatWali']));

      // Kegemaran (support key Admin 'gemar...' & key Profil)
      d.kesenian = str(pickFirst(raw, ['gemarKesenian', 'kesenian']));
      d.olahraga = str(pickFirst(raw, ['gemarOlahraga', 'olahraga']));
      d.organisasi = str(pickFirst(raw, ['gemarOrganisasi', 'organisasi']));
      d.kegemaranLain = str(pickFirst(raw, ['gemarLain', 'kegemaranLain']));

      const prestRaw = pickFirstArray(raw, ['riwayatPrestasi', 'prestasi']);
      d.riwayatPrestasi = prestRaw.map(r => ({
        namaPrestasi: str(pickFirst(r, ['namaPrestasi', 'nama', 'prestasi'])),
        tingkat: str(pickFirst(r, ['tingkat'])),
        juara: str(pickFirst(r, ['juara', 'peringkat'])),
        tahun: str(pickFirst(r, ['tahun'])),
        penyelenggara: str(pickFirst(r, ['penyelenggara']))
      }));

      // Bersihkan field KPS/KIP/PIP/KKS/Rekening Bank
      SISWA_FORBIDDEN_FIELDS.forEach(fk => { delete d[fk]; });
    } else {
      // GURU / KEPSEK / TENDIK
      d.kodeGuru = str(pickFirst(raw, ['kodeGuru', 'kode', 'Kode Guru']));
      d.nip = str(pickFirst(raw, ['nip', 'NIP']));
      d.nik = str(pickFirst(raw, ['nik', 'NIK']));
      d.npwp = str(pickFirst(raw, ['npwp', 'NPWP']));
      d.nuptk = str(pickFirst(raw, ['nuptk', 'NUPTK']));
      d.noSeriKarpeg = str(pickFirst(raw, ['noSeriKarpeg', 'noKarpeg', 'karpeg', 'No. Seri Karpeg']));
      d.noKarisKarsu = str(pickFirst(raw, ['noKarisKarsu', 'noKaris', 'noKarsu', 'karisKarsu', 'karis', 'karsu', 'No. Karis/Karsu', 'No Karis/Karsu']));
      d.kebangsaan = str(pickFirst(raw, ['kebangsaan', 'kewarganegaraan'])) || 'Indonesia';
      d.desa = str(pickFirst(raw, ['desa', 'kelurahan']));

      d.status = str(pickFirst(raw, ['status', 'statusKepegawaian', 'kepegawaian']));
      d.jabatan = str(pickFirst(raw, ['jabatan', 'Jabatan']));
      d.tugasSebagai = str(pickFirst(raw, ['tugasSebagai', 'tugas_sebagai', 'Tugas Sebagai', 'jenisTendik']));
      const rawGolru = str(pickFirst(raw, ['golru', 'golongan', 'gol', 'pangkatGolongan', 'Golru']));
      const pnsGolruMatch = resolveGolruPns(rawGolru);
      d.golru = pnsGolruMatch ? pnsGolruMatch.gol : rawGolru;
      d.pangkat = str(pickFirst(raw, ['pangkat', 'Pangkat'])) || (pnsGolruMatch ? pnsGolruMatch.pangkat : '');
      d.tmtPangkat = toInputDateValue(pickFirst(raw, ['tmtPangkatTerakhir', 'tmtPangkat', 'tmtGolongan', 'tmt_pangkat']));
      d.tmtCapeg = toInputDateValue(pickFirst(raw, ['tmtCapeg', 'tmt_capeg', 'tmtCpns', 'tmtAwal']));
      d.tmtSkBerkala = toInputDateValue(pickFirst(raw, ['tmtSkBerkalaTerakhir', 'tmtSkBerkala', 'tmtBerkala', 'tmtKgb']));
      d.tahunSertifikasi = str(pickFirst(raw, ['tahunSertifikasi', 'thnSertifikasi']));
      d.digajiMenurut = str(pickFirst(raw, ['digajiMenurut', 'dasarGaji']));
      d.gajiPokok = str(pickFirst(raw, ['gajiPokok', 'gapok']));
      d.besarPenghasilan = str(pickFirst(raw, ['besarPenghasilan', 'besarnyaPenghasilan', 'penghasilan']));
      d.tanggunganKeluarga = str(pickFirst(raw, ['tanggunganKeluarga', 'tanggungan']));
      d.skTerakhir = str(pickFirst(raw, ['skTerakhir', 'skTerakhirYangDimiliki', 'noSkPengangkatan']));

      d.mkGolonganTahun = str(pickFirst(raw, ['mkGolonganTahun', 'mkGolTahun']));
      d.mkGolonganBulan = str(pickFirst(raw, ['mkGolonganBulan', 'mkGolBulan']));
      d.mkCpnsTahun = str(pickFirst(raw, ['mkCpnsTahun']));
      d.mkCpnsBulan = str(pickFirst(raw, ['mkCpnsBulan']));

      // Hitung MK Keseluruhan & BUP otomatis
      if (d.tmtCapeg || d.mkCpnsTahun || d.mkCpnsBulan) {
        const mk = hitungMasaKerjaKeseluruhan(d.tmtCapeg, d.mkCpnsTahun, d.mkCpnsBulan);
        d.mkKeseluruhanTahun = String(mk.tahun);
        d.mkKeseluruhanBulan = String(mk.bulan);
      } else {
        d.mkKeseluruhanTahun = str(pickFirst(raw, ['mkKeseluruhanTahun']));
        d.mkKeseluruhanBulan = str(pickFirst(raw, ['mkKeseluruhanBulan']));
      }

      const bup = hitungBUPPegawai(d.tanggalLahir, roleKey);
      d.bupBulan = bup ? bup.bulan : str(pickFirst(raw, ['bupBulan']));
      d.bupTahun = bup ? bup.tahun : str(pickFirst(raw, ['bupTahun']));

      // Pasangan & Orang Tua (support struktur nested Admin orangTua.ayah/ibu maupun flat)
      const pas = (raw.pasangan && typeof raw.pasangan === 'object') ? raw.pasangan : {};
      const ortu = (raw.orangTua && typeof raw.orangTua === 'object') ? raw.orangTua : {};
      const ayahObj = (ortu.ayah && typeof ortu.ayah === 'object')
        ? ortu.ayah
        : ((raw.ayah && typeof raw.ayah === 'object') ? raw.ayah : {});
      const ibuObj = (ortu.ibu && typeof ortu.ibu === 'object')
        ? ortu.ibu
        : ((raw.ibu && typeof raw.ibu === 'object') ? raw.ibu : {});

      d.namaPasangan = str(pickFirst(pas, ['nama', 'namaPasangan']) || pickFirst(raw, ['namaPasangan', 'namaSuamiIstri']));
      d.tempatLahirPasangan = str(pickFirst(pas, ['tempatLahir']) || pickFirst(raw, ['tempatLahirPasangan']));
      d.tglLahirPasangan = toInputDateValue(pickFirst(pas, ['tanggalLahir', 'tglLahir']) || pickFirst(raw, ['tglLahirPasangan', 'tanggalLahirPasangan']));
      d.nipNikPasangan = str(pickFirst(pas, ['nipNik', 'nip', 'nik']) || pickFirst(raw, ['nipNikPasangan', 'nipPasangan', 'nikPasangan']));
      d.pekerjaanPasangan = str(pickFirst(pas, ['pekerjaan']) || pickFirst(raw, ['pekerjaanPasangan']));
      d.tglPerkawinan = toInputDateValue(pickFirst(pas, ['tanggalPerkawinan', 'tglPerkawinan', 'tglNikah']) || pickFirst(raw, ['tglPerkawinan', 'tanggalPerkawinan', 'tglNikah']));
      d.pasanganKe = str(pickFirst(pas, ['pasanganKe', 'ke']) || pickFirst(raw, ['pasanganKe', 'istriSuamiKe']));
      d.penghasilanPasangan = str(pickFirst(pas, ['penghasilan']) || pickFirst(raw, ['penghasilanPasangan']));

      d.nikAyah = str(pickFirst(ayahObj, ['nik']) || pickFirst(ortu, ['nikAyah']) || pickFirst(raw, ['nikAyah']));
      d.namaAyah = str(pickFirst(ayahObj, ['nama']) || pickFirst(ortu, ['namaAyah']) || pickFirst(raw, ['namaAyah']));
      d.tempatLahirAyah = str(pickFirst(ayahObj, ['tempatLahir']) || pickFirst(ortu, ['tempatLahirAyah']) || pickFirst(raw, ['tempatLahirAyah']));
      d.tglLahirAyah = toInputDateValue(pickFirst(ayahObj, ['tanggalLahir', 'tglLahir']) || pickFirst(ortu, ['tglLahirAyah']) || pickFirst(raw, ['tglLahirAyah', 'tanggalLahirAyah']));
      d.statusAyah = str(pickFirst(ayahObj, ['status']) || pickFirst(ortu, ['statusAyah']) || pickFirst(raw, ['statusAyah', 'statusHidupAyah']));

      d.nikIbu = str(pickFirst(ibuObj, ['nik']) || pickFirst(ortu, ['nikIbu']) || pickFirst(raw, ['nikIbu']));
      d.namaIbu = str(pickFirst(ibuObj, ['nama']) || pickFirst(ortu, ['namaIbu']) || pickFirst(raw, ['namaIbu', 'namaIbuKandung']));
      d.tempatLahirIbu = str(pickFirst(ibuObj, ['tempatLahir']) || pickFirst(ortu, ['tempatLahirIbu']) || pickFirst(raw, ['tempatLahirIbu']));
      d.tglLahirIbu = toInputDateValue(pickFirst(ibuObj, ['tanggalLahir', 'tglLahir']) || pickFirst(ortu, ['tglLahirIbu']) || pickFirst(raw, ['tglLahirIbu', 'tanggalLahirIbu']));
      d.statusIbu = str(pickFirst(ibuObj, ['status']) || pickFirst(ortu, ['statusIbu']) || pickFirst(raw, ['statusIbu', 'statusHidupIbu']));

      // 7 Array Riwayat (prioritas key resmi Modul Admin Guru/Tendik + fallback alias)
      d.riwayatPendidikan = pickFirstArray(raw, ['riwayatPendidikan', 'pendidikanRiwayat']).map(r => ({
        tingkat: str(pickFirst(r, ['tingkat', 'jenjang', 'tingkatPendidikan'])),
        jurusan: str(pickFirst(r, ['jurusan', 'prodi'])),
        namaSekolah: str(pickFirst(r, ['namaSekolah', 'sekolah', 'perguruanTinggi', 'institusi', 'namaPT'])),
        tahunMulai: str(pickFirst(r, ['tahunMulai', 'thnMulai'])),
        tahunLulus: str(pickFirst(r, ['tahunLulus', 'thnLulus'])),
        noIjazah: str(pickFirst(r, ['noIjazah', 'nomorIjazah'])),
        tempat: str(pickFirst(r, ['tempat', 'kota'])),
        pejabat: str(pickFirst(r, ['pejabatPenandatangan', 'pejabat'])),
        gelarDepan: str(pickFirst(r, ['gelarDepan'])),
        gelarBelakang: str(pickFirst(r, ['gelarBelakang']))
      }));

      d.riwayatPekerjaan = pickFirstArray(raw, ['riwayatPekerjaan', 'riwayatKepangkatan', 'riwayatPangkat']).map(r => {
        const rawGol = str(pickFirst(r, ['golongan', 'golru', 'gol']));
        const pnsMatch = resolveGolruPns(rawGol);
        const gol = pnsMatch ? pnsMatch.gol : rawGol;
        let skema = str(pickFirst(r, ['kategori', 'skema', 'jenis']));
        if (!skema) {
          if (pnsMatch) skema = 'PNS';
          else if (MAP_PANGKAT_PPPK[gol]) skema = 'PPPK';
          else skema = gol ? 'Lainnya' : '';
        }
        return {
          skema,
          golongan: gol,
          pangkat: str(pickFirst(r, ['pangkat'])) || (skema === 'PNS' && pnsMatch ? pnsMatch.pangkat : ''),
          tmtMulai: toInputDateValue(pickFirst(r, ['tmtMulai', 'tmtGolMulai', 'tmt'])),
          tmtSelesai: toInputDateValue(pickFirst(r, ['tmtSelesai', 'tmtGolSelesai'])),
          gajiPokok: str(pickFirst(r, ['gajiPokok', 'gapok'])),
          pejabat: str(pickFirst(r, ['pejabatMengangkat', 'pejabat', 'pejabatPengangkat'])),
          noSk: str(pickFirst(r, ['noSk', 'nomorSk'])),
          tglSk: toInputDateValue(pickFirst(r, ['tanggalSk', 'tglSk'])),
          unitKerja: str(pickFirst(r, ['unitKerja', 'instansi'])),
          keterangan: str(pickFirst(r, ['keterangan', 'ket']))
        };
      });

      d.riwayatGajiBerkala = pickFirstArray(raw, ['riwayatGajiBerkala', 'riwayatKgb', 'gajiBerkala', 'kgb']).map(r => {
        const rawGol = str(pickFirst(r, ['golongan', 'gol', 'golru']));
        const pnsMatch = resolveGolruPns(rawGol);
        return {
          golongan: pnsMatch ? pnsMatch.gol : rawGol,
          noSk: str(pickFirst(r, ['noSk', 'nomorSk', 'no_sk'])),
          tglSk: toInputDateValue(pickFirst(r, ['tanggalSk', 'tglSk', 'tgl_sk'])),
          tmtSk: toInputDateValue(pickFirst(r, ['tmtSk', 'tmt', 'tmtBerkala', 'tmt_sk'])),
          gajiPokok: str(pickFirst(r, ['gajiPokok', 'gapok', 'gaji_pokok']))
        };
      });

      d.riwayatPrestasi = pickFirstArray(raw, ['riwayatPrestasi', 'prestasi']).map(r => ({
        tahun: str(pickFirst(r, ['tahun'])),
        jenis: str(pickFirst(r, ['jenis', 'jenisPrestasi'])),
        nama: str(pickFirst(r, ['nama', 'namaPrestasi'])),
        tingkat: str(pickFirst(r, ['tingkat'])),
        juara: str(pickFirst(r, ['juara', 'peringkat'])),
        tglSertifikat: toInputDateValue(pickFirst(r, ['tanggalSertifikat', 'tglSertifikat'])),
        noSertifikat: str(pickFirst(r, ['noSertifikat', 'nomorSertifikat'])),
        keterangan: str(pickFirst(r, ['keterangan']))
      }));

      d.riwayatPenghargaan = pickFirstArray(raw, ['riwayatPenghargaan', 'penghargaan']).map(r => ({
        tahun: str(pickFirst(r, ['tahun'])),
        jenis: str(pickFirst(r, ['jenis', 'jenisPenghargaan'])),
        nama: str(pickFirst(r, ['nama', 'namaPenghargaan'])),
        tingkat: str(pickFirst(r, ['tingkat'])),
        juara: str(pickFirst(r, ['juara', 'predikat', 'juaraPredikat'])),
        tglSertifikat: toInputDateValue(pickFirst(r, ['tanggalSertifikat', 'tglSertifikat'])),
        noSertifikat: str(pickFirst(r, ['noSertifikat', 'nomorSertifikat'])),
        keterangan: str(pickFirst(r, ['keterangan']))
      }));

      d.riwayatHasilKarya = pickFirstArray(raw, ['riwayatHasilKarya', 'hasilKarya']).map(r => ({
        nama: str(pickFirst(r, ['nama', 'namaKarya', 'namaHasilKarya', 'judul'])),
        tahun: str(pickFirst(r, ['tahun'])),
        statusPublikasi: str(pickFirst(r, ['statusPublikasi', 'publikasi'])),
        tglPublikasi: toInputDateValue(pickFirst(r, ['tanggalPublikasi', 'tglPublikasi']))
      }));

      d.riwayatDiklat = pickFirstArray(raw, ['riwayatDiklat', 'diklat']).map(r => ({
        nama: str(pickFirst(r, ['nama', 'namaDiklat', 'namaKegiatan'])),
        lamaJp: str(pickFirst(r, ['lamaJp', 'jp', 'lama', 'durasi'])),
        tglPelaksanaan: toInputDateValue(pickFirst(r, ['tanggalPelaksanaan', 'tglPelaksanaan'])),
        noSertifikat: str(pickFirst(r, ['noSertifikat', 'nomorSertifikat'])),
        tglSertifikat: toInputDateValue(pickFirst(r, ['tanggalSertifikat', 'tglSertifikat'])),
        penyelenggara: str(pickFirst(r, ['penyelenggara'])),
        keterangan: str(pickFirst(r, ['keterangan']))
      }));

      d.dataAnak = pickFirstArray(raw, ['anak', 'dataAnak', 'riwayatAnak', 'riwayatKeluarga']).map(r => ({
        nama: str(pickFirst(r, ['nama', 'namaAnak'])),
        nik: str(pickFirst(r, ['nik', 'nikAnak'])),
        tempatLahir: str(pickFirst(r, ['tempatLahir', 'tempatLahirAnak'])),
        tglLahir: toInputDateValue(pickFirst(r, ['tanggalLahir', 'tglLahir', 'tglLahirAnak'])),
        statusAnak: str(pickFirst(r, ['statusAnak', 'status', 'hubungan'])),
        dariPasanganKe: str(pickFirst(r, ['dariPasanganKe', 'pasanganKe', 'istriSuamiKe'])),
        jk: str(pickFirst(r, ['jk', 'jenisKelamin'])),
        tunjangan: str(pickFirst(r, ['tunjangan', 'dapatTunjangan'])),
        statusKawin: str(pickFirst(r, ['statusKawin'])),
        statusBekerja: str(pickFirst(r, ['statusBekerja'])),
        statusSekolah: str(pickFirst(r, ['statusSekolah', 'statusPendidikan', 'pekerjaan'])),
        petugasPengadilan: str(pickFirst(r, ['petugasPengadilan', 'petugasPengadilanKhusus']))
      }));
    }

    return d;
  }

  function getSchemaAktif(roleKey) {
    if (roleKey === 'siswa') return SCHEMA_SISWA;
    if (roleKey === 'tendik') return SCHEMA_TENDIK;
    return SCHEMA_GURU;
  }

  function getMapLabelField(roleKey) {
    const map = { foto: 'Foto Profil' };
    getSchemaAktif(roleKey).forEach(tab => {
      (tab.fields || []).forEach(f => {
        if (f.type !== 'section') map[f.key] = f.label;
      });
      if (tab.arrayKey) map[tab.arrayKey] = tab.arrayTitle || tab.label;
    });
    return map;
  }

  function isDirectEditAllowedForUser() {
    if (!state.user || state.user.roleKey === 'admin') return false;
    const sek = state.sekolah || {};
    if (sek.modeEditProfil !== 'edit_langsung') return false;
    const izin = sek.izinEditLangsung || {};
    if (state.user.roleKey === 'siswa') return Boolean(izin.siswa);
    if (state.user.roleKey === 'tendik') return Boolean(izin.tendik);
    return Boolean(izin.guru);
  }

  function isFieldLockedDirect(fieldKey) {
    if (!isDirectEditAllowedForUser()) return false;
    const set = LOCKED_DIRECT_FIELDS[state.user.roleKey];
    return Boolean(set && set.has(fieldKey));
  }

  function deteksiUserAktif() {
    const candidates = [
      global.currentUser, global.userAktif, global.siipinUser,
      global.SIIPIN_USER, global.activeUser, global.loggedInUser
    ];
    ['siipin_user', 'userAktif', 'currentUser', 'siipinUser', 'siipin_session', 'user', 'authUser', 'loggedInUser'].forEach(k => {
      try { candidates.push(cobaParseJson(sessionStorage.getItem(k))); } catch (_) {}
      try { candidates.push(cobaParseJson(localStorage.getItem(k))); } catch (_) {}
    });

    const found = candidates.find(o => o && typeof o === 'object' && (o.role || o.level || o.nama || o.name || o.username));
    let nama = '', roleRaw = '', nip = '', nisn = '', nis = '', username = '', foto = '', uid = '';

    if (found) {
      nama = str(found.nama || found.namaLengkap || found.displayName || found.name);
      roleRaw = str(found.role || found.level || found.jabatan || found.tipe || found.jenis);
      nip = str(found.nip || found.NIP || found.nuptk);
      nisn = str(found.nisn || found.NISN);
      nis = str(found.nis || found.nipd || found.NIPD);
      username = str(found.username || found.user || found.email);
      foto = safeImgSrc(found.foto || found.photoURL || found.avatar);
      uid = str(found.id || found._id || found.uid || found.docId);
    }

    if (!roleRaw) {
      try {
        roleRaw = str(sessionStorage.getItem('role') || localStorage.getItem('role') || sessionStorage.getItem('siipin_role') || localStorage.getItem('siipin_role'));
      } catch (_) {}
    }
    if (!roleRaw && typeof global.isUserAdminSiipin === 'function' && global.isUserAdminSiipin()) {
      roleRaw = 'Admin';
    }

    const rLow = roleRaw.toLowerCase();
    let roleKey = 'admin';
    let roleLabel = 'Administrator';

    if (rLow.includes('siswa') || rLow.includes('murid') || rLow.includes('peserta')) {
      roleKey = 'siswa'; roleLabel = 'Siswa';
    } else if (rLow.includes('kepala') || rLow.includes('kepsek') || rLow.includes('plt') || rLow.includes('plh') || rLow === 'ks') {
      roleKey = 'kepsek'; roleLabel = 'Kepala Sekolah';
    } else if (rLow.includes('guru') || rLow.includes('pendidik') || rLow.includes('walikelas')) {
      roleKey = 'guru'; roleLabel = 'Guru';
    } else if (rLow.includes('tendik') || rLow.includes('tu') || rLow.includes('staf') || rLow.includes('operator')) {
      roleKey = 'tendik'; roleLabel = 'Tendik';
    }

    return { roleKey, roleLabel, roleRaw, nama, nip, nisn, nis, username, foto, uid };
  }

  async function ambilPengaturanSekolah(db) {
    const hasil = deepClone(DEFAULT_SEKOLAH);
    const terapkan = obj => {
      if (!obj || typeof obj !== 'object') return;
      if (str(obj.namaSekolah || obj.nama_sekolah)) hasil.namaSekolah = str(obj.namaSekolah || obj.nama_sekolah);
      if (str(obj.tahunPelajaran || obj.tapel)) hasil.tahunPelajaran = str(obj.tahunPelajaran || obj.tapel);
      if (str(obj.semester || obj.smt)) hasil.semester = str(obj.semester || obj.smt);
      if (str(obj.namaKepalaSekolah || obj.kepalaSekolah)) hasil.namaKepalaSekolah = str(obj.namaKepalaSekolah || obj.kepalaSekolah);
      if (str(obj.nipKepalaSekolah || obj.nipKepsek)) hasil.nipKepalaSekolah = str(obj.nipKepalaSekolah || obj.nipKepsek);
      const stKs = str(obj.statusKepalaSekolah || obj.statusKepsek || obj.jabatanKepalaSekolah);
      if (stKs) hasil.statusKepalaSekolah = normalisasiStatusKepsekValue(stKs);
      if (str(obj.namaAdmin || obj.adminNama)) hasil.namaAdmin = str(obj.namaAdmin || obj.adminNama);
      if (str(obj.nipAdmin || obj.adminNip)) hasil.nipAdmin = str(obj.nipAdmin || obj.adminNip);
      if (str(obj.tanggalLahirAdmin)) hasil.tanggalLahirAdmin = toInputDateValue(obj.tanggalLahirAdmin);
      if (safeImgSrc(obj.fotoAdmin)) hasil.fotoAdmin = safeImgSrc(obj.fotoAdmin);
      if (obj.modeEditProfil === 'edit_langsung' || obj.modeEditProfil === 'persetujuan') {
        hasil.modeEditProfil = obj.modeEditProfil;
      }
      if (obj.izinEditLangsung && typeof obj.izinEditLangsung === 'object') {
        hasil.izinEditLangsung = {
          guru: Boolean(obj.izinEditLangsung.guru),
          tendik: Boolean(obj.izinEditLangsung.tendik),
          siswa: Boolean(obj.izinEditLangsung.siswa)
        };
      }
    };

    terapkan(global.SIIPIN_PENGATURAN);
    try { terapkan(cobaParseJson(localStorage.getItem('siipin_pengaturan_sekolah'))); } catch (_) {}

    if (db) {
      const kandidat = [['pengaturan', 'sekolah'], ['pengaturan', 'profil'], ['profil', 'admin'], ['config', 'sekolah']];
      for (const [col, id] of kandidat) {
        try {
          const snap = await db.collection(col).doc(id).get();
          if (snap.exists) { terapkan(snap.data()); break; }
        } catch (_) {}
      }
    }
    hasil.labelKepalaSekolah = formatLabelKepalaSekolah(hasil.statusKepalaSekolah);
    return hasil;
  }

  async function cariDokumenProfilUser(db, user, sekolah) {
    const cols = getCols();
    const targetCol = user.roleKey === 'siswa' ? cols.SISWA : (user.roleKey === 'tendik' ? cols.TENDIK : cols.GURU);
    let docs = [];
    try {
      const snap = await db.collection(targetCol).get();
      docs = snap.docs.map(d => Object.assign({ _id: d.id }, d.data() || {}));
    } catch (err) {
      console.warn('[ProfilPro] Gagal membaca koleksi:', targetCol, err);
    }

    const namaLow = user.nama.toLowerCase();
    const userLow = user.username.toLowerCase();
    let match = null;

    if (user.uid) match = docs.find(d => d._id === user.uid);
    if (!match && user.roleKey === 'siswa') {
      match = docs.find(d =>
        (user.nisn && str(d.nisn) === user.nisn) ||
        (user.nis && str(d.nis || d.nipd) === user.nis) ||
        (userLow && (str(d.nisn) === userLow || str(d.nis || d.nipd) === userLow || str(d.email).toLowerCase() === userLow)) ||
        (namaLow && str(d.nama).toLowerCase() === namaLow)
      );
    } else if (!match) {
      match = docs.find(d =>
        (user.nip && str(d.nip) === user.nip) ||
        (userLow && (str(d.nip) === userLow || str(d.username).toLowerCase() === userLow || str(d.email).toLowerCase() === userLow)) ||
        (namaLow && str(d.nama).toLowerCase() === namaLow)
      );
      if (!match && user.roleKey === 'kepsek') {
        match = docs.find(d => {
          const jab = str(d.jabatan || d.tugasTambahan).toLowerCase();
          return jab.includes('kepala sekolah') || jab.includes('plt') || jab.includes('plh') ||
            (sekolah.nipKepalaSekolah !== '-' && str(d.nip) === sekolah.nipKepalaSekolah) ||
            (sekolah.namaKepalaSekolah !== '-' && str(d.nama).toLowerCase() === sekolah.namaKepalaSekolah.toLowerCase());
        });
      }
    }

    let isKepsek = user.roleKey === 'kepsek';
    if (match && (user.roleKey === 'guru' || user.roleKey === 'kepsek')) {
      const jab = str(match.jabatan || match.tugasTambahan).toLowerCase();
      if (
        jab.includes('kepala sekolah') || jab.includes('plt') || jab.includes('plh') ||
        (sekolah.nipKepalaSekolah !== '-' && str(match.nip) === sekolah.nipKepalaSekolah) ||
        (sekolah.namaKepalaSekolah !== '-' && str(match.nama).toLowerCase() === sekolah.namaKepalaSekolah.toLowerCase())
      ) {
        isKepsek = true;
      }
    }

    if (isKepsek) {
      user.isKepsek = true;
      user.roleLabel = sekolah.labelKepalaSekolah || 'Kepala Sekolah';
    }

    return {
      collection: targetCol,
      docId: match ? match._id : '',
      doc: match ? normalisasiDokumenUntukForm(match, user.roleKey) : normalisasiDokumenUntukForm({
        nama: user.nama, nip: user.nip, nisn: user.nisn, nis: user.nis, foto: user.foto
      }, user.roleKey)
    };
  }

  async function ambilPengajuanUser(db, targetCol, docId) {
    if (!docId) return null;
    const cols = getCols();
    try {
      const snap = await db.collection(cols.PENGAJUAN)
        .where('targetCollection', '==', targetCol)
        .where('targetDocId', '==', docId)
        .get();
      if (snap.empty) return null;

      const list = snap.docs.map(d => Object.assign({ _id: d.id }, d.data() || {}));
      list.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
      const latest = list[0];

      const bSnap = await db.collection(cols.PENGAJUAN).doc(latest._id).collection('bukti').get();
      latest.buktiList = bSnap.docs.map(b => Object.assign({ _id: b.id }, b.data() || {}))
        .sort((a, b) => (a.urutan || 0) - (b.urutan || 0));
      return latest;
    } catch (err) {
      console.warn('[ProfilPro] Gagal mengambil pengajuan user:', err);
      return null;
    }
  }

  async function ambilSemuaPengajuanAdmin(db) {
    const cols = getCols();
    try {
      const snap = await db.collection(cols.PENGAJUAN).get();
      const list = snap.docs.map(d => Object.assign({ _id: d.id }, d.data() || {}));
      list.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));

      await Promise.all(list.map(async req => {
        try {
          const bSnap = await db.collection(cols.PENGAJUAN).doc(req._id).collection('bukti').get();
          req.buktiList = bSnap.docs.map(b => Object.assign({ _id: b.id }, b.data() || {}))
            .sort((a, b) => (a.urutan || 0) - (b.urutan || 0));
        } catch (_) {
          req.buktiList = [];
        }
      }));
      return list;
    } catch (err) {
      console.warn('[ProfilPro] Gagal memuat daftar persetujuan:', err);
      return [];
    }
  }

  // ==========================================================================
  // 3. INJEKSI STYLE MODERN (TERANG & SINKRON TEMA RAMADHAN + KARTU PERSEGI)
  // ==========================================================================
  function injectStylesProfil() {
    ['style-profil-pro-v1', 'style-profil-pro-v2'].forEach(id => {
      const old = document.getElementById(id);
      if (old) old.remove();
    });
    if (document.getElementById('style-profil-pro-v21')) return;
    const st = document.createElement('style');
    st.id = 'style-profil-pro-v21';
    st.textContent = `
      .pp-hero {
        position: relative;
        background: linear-gradient(128deg, #0f172a 0%, #1e3a8a 48%, #0284c7 100%);
        color: #ffffff; border-radius: 20px; padding: 20px 24px;
        box-shadow: 0 14px 32px rgba(15, 23, 42, 0.16);
      }
      .pp-hero-bg {
        position: absolute; inset: 0; border-radius: 20px; overflow: hidden; pointer-events: none;
      }
      .pp-hero-bg::before {
        content: ''; position: absolute; top: -70px; right: -40px;
        width: 240px; height: 240px; border-radius: 50%;
        background: radial-gradient(circle, rgba(56,189,248,0.34), rgba(56,189,248,0) 70%);
      }
      body.siipin-theme-ramadhan .pp-hero {
        background: linear-gradient(128deg, #022c22 0%, #065f46 52%, #0f766e 100%) !important;
        border: 1px solid rgba(212, 175, 55, 0.45) !important;
      }
      body.siipin-theme-ramadhan .pp-hero-bg::before {
        background: radial-gradient(circle, rgba(250,204,21,0.28), rgba(250,204,21,0) 70%);
      }

      /* Foto 3x4 */
      .pp-avatar-wrap {
        position: relative; width: 92px; height: 120px; flex-shrink: 0;
      }
      .pp-avatar {
        width: 92px; height: 120px; border-radius: 16px;
        border: 3px solid rgba(255,255,255,0.58);
        background: rgba(255,255,255,0.16);
        overflow: hidden;
        display: flex; align-items: center; justify-content: center;
        font-size: 2rem; font-weight: 800; color: #ffffff;
        box-shadow: 0 10px 24px rgba(0,0,0,0.24);
      }
      .pp-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: center top; }
      .pp-avatar-cam {
        position: absolute; right: -7px; bottom: -7px;
        width: 32px; height: 32px; border-radius: 50%;
        background: #f59e0b; color: #0f172a;
        border: 2px solid #ffffff;
        display: flex; align-items: center; justify-content: center;
        font-size: 0.78rem; cursor: pointer;
        box-shadow: 0 4px 10px rgba(0,0,0,0.25);
        transition: transform .15s ease;
      }
      .pp-avatar-cam:hover { transform: scale(1.08); background: #fbbf24; }

      .pp-chip {
        display: inline-flex; align-items: center; gap: 6px;
        background: rgba(255,255,255,0.15);
        border: 1px solid rgba(255,255,255,0.24);
        backdrop-filter: blur(6px);
        padding: 4px 11px; border-radius: 999px;
        font-size: 0.72rem; font-weight: 700; color: #f0f9ff;
      }
      .pp-chip-gold {
        background: linear-gradient(135deg, rgba(245,158,11,0.34), rgba(251,191,36,0.22));
        border-color: rgba(253,224,71,0.65); color: #fef08a;
      }

      /* KARTU PERSEGI CANTIK USIA & BUP DI DEKAT FOTO */
      .pp-stat-grid {
        display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px;
      }
      .pp-stat-square {
        min-width: 172px;
        flex: 0 1 215px;
        border-radius: 15px;
        padding: 10px 13px;
        background: rgba(255, 255, 255, 0.13);
        border: 1px solid rgba(255, 255, 255, 0.24);
        backdrop-filter: blur(8px);
        box-shadow: 0 6px 16px rgba(15, 23, 42, 0.16);
        display: flex; align-items: center; gap: 10px;
      }
      .pp-stat-square.is-age {
        background: linear-gradient(135deg, rgba(16,185,129,0.28), rgba(6,182,212,0.18));
        border-color: rgba(110,231,183,0.45);
      }
      .pp-stat-square.is-bup {
        background: linear-gradient(135deg, rgba(245,158,11,0.28), rgba(244,63,94,0.20));
        border-color: rgba(253,224,71,0.48);
      }
      .pp-stat-ico {
        width: 38px; height: 38px; border-radius: 11px;
        background: rgba(255,255,255,0.20);
        display: flex; align-items: center; justify-content: center;
        font-size: 1rem; color: #ffffff; flex-shrink: 0;
      }
      .pp-stat-lbl {
        font-size: 0.63rem; font-weight: 800; text-transform: uppercase;
        letter-spacing: 0.55px; color: rgba(255,255,255,0.85); line-height: 1.1;
      }
      .pp-stat-val {
        font-size: 0.88rem; font-weight: 800; color: #ffffff;
        line-height: 1.25; margin-top: 2px;
      }
      .pp-stat-sub {
        font-size: 0.68rem; font-weight: 600; color: rgba(255,255,255,0.9);
        margin-top: 1px;
      }

      /* DROPDOWN 1 TOMBOL UNDUH (PDF / EXCEL) */
      .pp-dl-wrap {
        position: relative; display: inline-block;
      }
      .pp-dl-menu {
        position: absolute; right: 0; top: calc(100% + 6px);
        min-width: 196px; background: #ffffff; color: #0f172a;
        border: 1px solid #e2e8f0; border-radius: 14px;
        box-shadow: 0 14px 32px rgba(15, 23, 42, 0.22);
        padding: 6px; z-index: 1050; display: none;
      }
      .pp-dl-menu.open { display: block; }
      .pp-dl-item {
        width: 100%; border: none; background: transparent;
        text-align: left; padding: 9px 12px; border-radius: 10px;
        font-size: 0.81rem; font-weight: 700; color: #1e293b;
        display: flex; align-items: center; gap: 10px; cursor: pointer;
        transition: background .12s ease;
      }
      .pp-dl-item:hover { background: #f1f5f9; }
      .pp-dl-item i { width: 18px; text-align: center; font-size: 0.95rem; }

      .pp-card {
        background: #ffffff; border: 1px solid #e2e8f0;
        border-radius: 18px;
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05);
        overflow: hidden;
      }
      .pp-card-head {
        padding: 13px 18px; border-bottom: 1px solid #e2e8f0;
        background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
      }

      /* Navigasi Tab */
      .pp-tab-nav {
        display: flex; flex-direction: column; gap: 4px; padding: 12px;
      }
      .pp-tab-btn {
        border: none; background: transparent; color: #475569;
        text-align: left; padding: 10px 13px; border-radius: 12px;
        font-size: 0.79rem; font-weight: 700; cursor: pointer;
        display: flex; align-items: center; gap: 10px;
        transition: all .15s ease;
      }
      .pp-tab-btn:hover { background: #f1f5f9; color: #0f172a; }
      .pp-tab-btn.active {
        background: linear-gradient(135deg, #1d4ed8, #0284c7);
        color: #ffffff;
        box-shadow: 0 6px 14px rgba(29, 78, 216, 0.22);
      }
      body.siipin-theme-ramadhan .pp-tab-btn.active {
        background: linear-gradient(135deg, #065f46, #047857) !important;
        color: #fef9c3 !important;
        box-shadow: 0 6px 14px rgba(6, 78, 59, 0.28) !important;
      }
      .pp-tab-btn i { width: 18px; text-align: center; }

      @media (max-width: 991.98px) {
        .pp-tab-nav {
          flex-direction: row; overflow-x: auto; white-space: nowrap;
          padding: 10px; gap: 6px;
        }
        .pp-tab-btn { padding: 8px 13px; flex-shrink: 0; }
      }

      .pp-section-divider {
        font-size: 0.76rem; font-weight: 800; text-transform: uppercase;
        letter-spacing: 0.4px; color: #1d4ed8;
        padding: 7px 12px; border-radius: 10px;
        background: #eff6ff; border-left: 4px solid #1d4ed8;
        margin-top: 6px;
      }
      body.siipin-theme-ramadhan .pp-section-divider {
        color: #065f46; background: #ecfdf5; border-left-color: #047857;
      }

      /* Field View Box */
      .pp-field-box {
        background: #f8fafc; border: 1px solid #e2e8f0;
        border-radius: 12px; padding: 10px 13px; height: 100%;
      }
      .pp-field-lbl {
        font-size: 0.68rem; font-weight: 700; text-transform: uppercase;
        letter-spacing: .35px; color: #64748b; margin-bottom: 3px;
      }
      .pp-field-val {
        font-size: 0.85rem; font-weight: 700; color: #0f172a; word-break: break-word;
      }
      .pp-field-val.empty { color: #94a3b8; font-weight: 500; font-style: italic; }

      /* Box Upload Bukti Dukung */
      .pp-evidence-box {
        background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
        border: 2px dashed #f59e0b;
        border-radius: 16px; padding: 16px 18px;
      }
      .pp-evidence-thumb {
        position: relative; width: 126px; background: #ffffff;
        border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;
        box-shadow: 0 4px 10px rgba(0,0,0,0.06);
      }
      .pp-evidence-thumb img {
        width: 100%; height: 86px; object-fit: cover; cursor: zoom-in; display: block;
      }
      .pp-evidence-del {
        position: absolute; top: 4px; right: 4px;
        width: 24px; height: 24px; border-radius: 50%;
        border: none; background: rgba(220,38,38,0.9); color: #fff;
        font-size: 0.7rem; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
      }

      /* Diff & Persetujuan Admin */
      .pp-diff-old { background: #fef2f2; color: #991b1b; text-decoration: line-through; padding: 2px 6px; border-radius: 6px; display: inline-block; }
      .pp-diff-new { background: #ecfdf5; color: #065f46; font-weight: 700; padding: 2px 6px; border-radius: 6px; display: inline-block; }
      .pp-req-card {
        border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff;
        overflow: hidden; box-shadow: 0 4px 14px rgba(15,23,42,0.05);
      }
      .pp-req-head {
        padding: 13px 16px; background: #f8fafc; border-bottom: 1px solid #e2e8f0;
      }

      /* Lightbox Zoom Foto */
      .pp-lightbox {
        position: fixed; inset: 0; z-index: 10050;
        background: rgba(15, 23, 42, 0.88); backdrop-filter: blur(4px);
        display: flex; align-items: center; justify-content: center; padding: 18px;
      }
      .pp-lightbox-inner { max-width: 92vw; max-height: 90vh; text-align: center; }
      .pp-lightbox-inner img {
        max-width: 100%; max-height: 80vh; border-radius: 14px;
        box-shadow: 0 20px 50px rgba(0,0,0,0.45);
      }
    `;
    document.head.appendChild(st);
  }

  function bindGlobalCloseDropdown() {
    if (docClickBound) return;
    docClickBound = true;
    document.addEventListener('click', e => {
      if (!e.target.closest('.pp-dl-wrap')) tutupMenuUnduhProfil();
    });
  }

  function toggleMenuUnduhProfil(ev) {
    if (ev) ev.stopPropagation();
    const menu = document.getElementById('pp-dl-menu-aktif');
    if (menu) menu.classList.toggle('open');
  }

  function tutupMenuUnduhProfil() {
    document.querySelectorAll('.pp-dl-menu.open').forEach(m => m.classList.remove('open'));
  }

  function renderTombolUnduhDropdown() {
    return `
      <div class="pp-dl-wrap">
        <button type="button" class="btn btn-success btn-sm rounded-pill px-3 fw-bold shadow-sm" onclick="toggleMenuUnduhProfil(event)">
          <i class="fas fa-download me-1"></i> Unduh <i class="fas fa-chevron-down ms-1" style="font-size:0.65rem;"></i>
        </button>
        <div class="pp-dl-menu" id="pp-dl-menu-aktif">
          <button type="button" class="pp-dl-item" onclick="tutupMenuUnduhProfil(); unduhPdfProfilPro();">
            <i class="fas fa-file-pdf text-danger"></i>
            <span>Unduh PDF (.pdf)</span>
          </button>
          <button type="button" class="pp-dl-item" onclick="tutupMenuUnduhProfil(); unduhExcelProfilPro();">
            <i class="fas fa-file-excel text-success"></i>
            <span>Unduh Excel (.xlsx)</span>
          </button>
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // 4. HITUNG PERBEDAAN (DIFF) DATA LAMA VS DATA BARU
  // ==========================================================================
  function hitungDaftarPerubahan(origDoc, draftDoc, roleKey) {
    const labelMap = getMapLabelField(roleKey);
    const changes = [];
    const schema = getSchemaAktif(roleKey);

    const oldFoto = safeImgSrc(origDoc.foto);
    const newFoto = safeImgSrc(draftDoc.foto);
    if (oldFoto !== newFoto) {
      changes.push({
        key: 'foto', label: 'Foto Profil', isFoto: true, isArray: false,
        oldVal: oldFoto, newVal: newFoto
      });
    }

    schema.forEach(tab => {
      (tab.fields || []).forEach(f => {
        if (f.type === 'section') return;
        const oldV = str(origDoc[f.key]);
        const newV = str(draftDoc[f.key]);
        if (oldV !== newV) {
          changes.push({
            key: f.key, label: labelMap[f.key] || f.label,
            isFoto: false, isArray: false,
            oldVal: oldV || '-', newVal: newV || '-'
          });
        }
      });

      if (tab.arrayKey) {
        const oldArr = Array.isArray(origDoc[tab.arrayKey]) ? origDoc[tab.arrayKey] : [];
        const newArr = Array.isArray(draftDoc[tab.arrayKey]) ? draftDoc[tab.arrayKey] : [];
        if (JSON.stringify(oldArr) !== JSON.stringify(newArr)) {
          changes.push({
            key: tab.arrayKey, label: labelMap[tab.arrayKey] || tab.label,
            isFoto: false, isArray: true,
            oldVal: oldArr, newVal: newArr
          });
        }
      }
    });

    return changes;
  }

  function ringkasArrayUntukTampil(arr) {
    if (!Array.isArray(arr) || !arr.length) return '(Kosong)';
    return arr.map((row, idx) => {
      const vals = Object.values(row || {}).filter(v => str(v)).join(' • ');
      return `${idx + 1}. ${vals || '-'}`;
    }).join('<br>');
  }

  // ==========================================================================
  // 5. RENDER PROFIL USER (KEPSEK/PLT/PLH, GURU, TENDIK, SISWA)
  // ==========================================================================
  function renderBannerStatusPengajuan() {
    if (isDirectEditAllowedForUser()) {
      const lockInfo = state.user.roleKey === 'siswa'
        ? 'Nama Lengkap, NIS, NISN, dan NIK'
        : (state.user.roleKey === 'tendik' ? 'Nama Lengkap dan NIP' : 'Kode Guru, Nama Lengkap, dan NIP');
      return `
        <div class="alert alert-success border-success-subtle rounded-4 shadow-sm mb-3 py-2 px-3 small d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div>
            <i class="fas fa-unlock-alt me-1"></i>
            <strong>Mode Edit Langsung Aktif:</strong> Anda dapat memperbarui dan menyimpan data profil secara langsung.
            <span class="text-muted">(Field ${escHtml(lockInfo)} dikunci — hubungi Admin jika perlu diubah).</span>
          </div>
        </div>
      `;
    }

    const req = state.activeRequest;
    if (!req) return '';

    if (req.status === 'menunggu') {
      const jmlUbah = Array.isArray(req.perubahan) ? req.perubahan.length : 0;
      const buktiHtml = (req.buktiList || []).map(b => `
        <img src="${safeImgSrc(b.dataUrl)}" alt="Bukti"
             onclick="bukaLightboxProfil('${safeImgSrc(b.dataUrl)}', '${escHtml(b.keterangan || b.nama || 'Bukti Dukung')}')"
             style="width:52px; height:52px; object-fit:cover; border-radius:8px; border:2px solid #fff; cursor:zoom-in;" class="shadow-sm">
      `).join('');

      return `
        <div class="alert alert-warning border-warning rounded-4 shadow-sm mb-3 p-3">
          <div class="d-flex flex-wrap justify-content-between align-items-start gap-2">
            <div>
              <div class="fw-bold text-dark d-flex align-items-center gap-2">
                <span class="badge bg-warning text-dark rounded-pill px-3"><i class="fas fa-hourglass-half me-1"></i> MENUNGGU PERSETUJUAN ADMIN</span>
                <span class="small text-muted">${escHtml(formatWaktuLengkap(req.createdAtMs))}</span>
              </div>
              <div class="small text-dark mt-1">
                Anda telah mengajukan perubahan pada <strong>${jmlUbah} item data</strong>${(req.buktiList || []).length ? ` dengan <strong>${req.buktiList.length} foto bukti dukung</strong>` : ''}.
                Data profil resmi akan otomatis terbarui setelah disetujui Admin.
              </div>
              ${req.catatanPengaju ? `<div class="small text-muted mt-1"><em>Catatan Anda: "${escHtml(req.catatanPengaju)}"</em></div>` : ''}
            </div>
            <button type="button" class="btn btn-outline-danger btn-sm rounded-pill fw-bold" onclick="batalkanPengajuanUserProfil()">
              <i class="fas fa-times me-1"></i> Batalkan Pengajuan
            </button>
          </div>
          ${buktiHtml ? `<div class="d-flex flex-wrap align-items-center gap-2 mt-2 pt-2 border-top border-warning-subtle"><span class="small fw-bold text-dark">Bukti Dukung:</span> ${buktiHtml}</div>` : ''}
        </div>
      `;
    }

    if (req.status === 'ditolak') {
      return `
        <div class="alert alert-danger border-danger rounded-4 shadow-sm mb-3 p-3">
          <div class="d-flex flex-wrap justify-content-between align-items-start gap-2">
            <div>
              <div class="fw-bold d-flex align-items-center gap-2">
                <span class="badge bg-danger rounded-pill px-3"><i class="fas fa-times-circle me-1"></i> PENGAJUAN DITOLAK / DIBATALKAN ADMIN</span>
                <span class="small text-muted">${escHtml(formatWaktuLengkap(req.ditolakAtMs || req.createdAtMs))}</span>
              </div>
              <div class="mt-2 p-2 px-3 bg-white rounded-3 border border-danger-subtle text-danger fw-semibold small">
                <i class="fas fa-comment-dots me-1"></i> Alasan Admin: ${escHtml(req.alasanPenolakan || 'Data belum sesuai bukti dukung.')}
              </div>
            </div>
            <div class="d-flex gap-2">
              <button type="button" class="btn btn-danger btn-sm rounded-pill fw-bold" onclick="mulaiEditProfilPro()">
                <i class="fas fa-edit me-1"></i> Perbaiki &amp; Ajukan Ulang
              </button>
              <button type="button" class="btn btn-outline-secondary btn-sm rounded-pill" title="Tutup notifikasi ini" onclick="batalkanPengajuanUserProfil(true)">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    }

    return '';
  }

  function renderKontenTabAktif() {
    const schema = getSchemaAktif(state.user.roleKey);
    const tab = schema.find(t => t.id === state.activeTabId) || schema[0];
    if (!tab) return '';

    const src = state.isEditMode ? state.draftDoc : state.originalDoc;
    let html = `
      <div class="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
        <h6 class="fw-bold text-dark mb-0"><i class="fas ${tab.icon} text-primary me-2"></i>${escHtml(tab.label)}</h6>
        ${state.isEditMode
          ? '<span class="badge bg-warning text-dark rounded-pill px-3"><i class="fas fa-pen me-1"></i>Mode Edit Aktif</span>'
          : '<span class="badge bg-light text-secondary border rounded-pill px-3">Mode Lihat</span>'}
      </div>
    `;

    // Bagian Fields Biasa
    if (tab.fields && tab.fields.length) {
      html += '<div class="row g-3 mb-3">';
      tab.fields.forEach(f => {
        if (f.type === 'section') {
          html += `<div class="col-12"><div class="pp-section-divider">${escHtml(f.label)}</div></div>`;
          return;
        }

        const val = str(src[f.key]);
        const colCls = `col-12 col-md-${f.col || 6}`;
        const locked = isFieldLockedDirect(f.key);

        if (!state.isEditMode) {
          const tampilVal = f.type === 'date' ? (val ? formatTglIndo(val) : '') : val;
          html += `
            <div class="${colCls}">
              <div class="pp-field-box">
                <div class="pp-field-lbl">${escHtml(f.label)}</div>
                <div class="pp-field-val ${tampilVal ? '' : 'empty'}">${escHtml(tampilVal || 'Belum diisi')}</div>
              </div>
            </div>
          `;
        } else {
          const isReadOnly = locked || Boolean(f.readonlyAuto);
          const disAttr = isReadOnly ? 'disabled' : '';
          let inputHtml = '';
          if (f.type === 'golruSelect') {
            const skemaPeg = deteksiSkemaStatus(src.status);
            const golMode = skemaPeg === 'PNS' ? 'PNS' : (skemaPeg === 'PPPK' ? 'PPPK' : 'ALL');
            const pnsNorm = resolveGolruPns(val);
            const valForOpt = pnsNorm ? pnsNorm.gol : val;
            inputHtml = `
              <select id="pp-inp-${f.key}" class="form-select form-select-sm rounded-3" ${disAttr} onchange="ubahDraftFieldProfil('${f.key}', this.value)">
                <option value="">-- Pilih Golongan Ruang --</option>
                ${bangunOpsiGolruHtml(valForOpt, golMode, true)}
              </select>
            `;
          } else if (f.type === 'select') {
            const opts = (f.options || []).slice();
            if (val && !opts.includes(val)) opts.unshift(val);
            inputHtml = `
              <select id="pp-inp-${f.key}" class="form-select form-select-sm rounded-3" ${disAttr} onchange="ubahDraftFieldProfil('${f.key}', this.value)">
                <option value="">-- Pilih ${escHtml(f.label)} --</option>
                ${opts.map(o => `<option value="${escHtml(o)}" ${val === o ? 'selected' : ''}>${escHtml(o)}</option>`).join('')}
              </select>
            `;
          } else if (f.type === 'textarea') {
            inputHtml = `<textarea class="form-control form-control-sm rounded-3" rows="2" ${disAttr} oninput="ubahDraftFieldProfil('${f.key}', this.value)">${escHtml(val)}</textarea>`;
          } else {
            const inpVal = f.type === 'date' ? toInputDateValue(val) : val;
            inputHtml = `<input id="pp-inp-${f.key}" type="${f.type || 'text'}" class="form-control form-control-sm rounded-3 ${isReadOnly ? 'bg-light' : ''}" value="${escHtml(inpVal)}" ${disAttr} oninput="ubahDraftFieldProfil('${f.key}', this.value)">`;
          }
          html += `
            <div class="${colCls}">
              <label class="form-label small fw-bold text-secondary mb-1">
                ${escHtml(f.label)}
                ${locked ? '<span class="badge bg-secondary-subtle text-secondary ms-1" style="font-size:0.62rem;"><i class="fas fa-lock me-1"></i>Terkunci</span>' : ''}
                ${f.readonlyAuto ? '<span class="badge bg-info-subtle text-primary ms-1" style="font-size:0.62rem;">Otomatis</span>' : ''}
                ${f.autoPnsHint && (deteksiSkemaStatus(src.status) === 'PNS' || resolveGolruPns(src.golru)) ? '<span class="badge bg-info-subtle text-primary ms-1" style="font-size:0.62rem;">Otomatis PNS</span>' : ''}
              </label>
              ${inputHtml}
            </div>
          `;
        }
      });
      html += '</div>';
    }

    // Bagian Array / Tabel Dinamis
    if (tab.arrayKey && tab.columns) {
      const list = Array.isArray(src[tab.arrayKey]) ? src[tab.arrayKey] : [];
      html += `
        <div class="mt-2">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
            <div class="fw-bold small text-dark">${escHtml(tab.arrayTitle || tab.label)} <span class="badge bg-primary-subtle text-primary rounded-pill">${list.length} Data</span></div>
            ${state.isEditMode ? `
              <button type="button" class="btn btn-primary btn-sm rounded-pill px-3 fw-bold" onclick="tambahBarisArrayProfil('${tab.arrayKey}')">
                <i class="fas fa-plus me-1"></i> Tambah Baris
              </button>
            ` : ''}
          </div>
          <div class="table-responsive">
            <table class="table table-sm table-bordered align-middle mb-0" style="font-size:0.75rem;">
              <thead class="table-dark text-center">
                <tr>
                  <th style="width:34px;">No</th>
                  ${tab.columns.map(c => `<th style="white-space:nowrap;">${escHtml(c.label)}</th>`).join('')}
                  ${state.isEditMode ? '<th style="width:44px;">Hapus</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${list.length ? list.map((row, rIdx) => `
                  <tr>
                    <td class="text-center text-muted fw-bold">${rIdx + 1}</td>
                    ${tab.columns.map(c => {
                      const cv = str(row[c.key]);
                      if (!state.isEditMode) {
                        const dt = c.type === 'date' ? (cv ? formatTglIndo(cv) : '-') : (cv || '-');
                        return `<td style="min-width:95px;">${escHtml(dt)}</td>`;
                      }

                      // Khusus Riwayat Kepangkatan: Skema PNS/PPPK & Golongan Ruang selalu dropdown + otomatis isi Pangkat PNS
                      if (tab.isPekerjaan && c.key === 'skema') {
                        return `<td style="min-width:105px;">
                          <select class="form-select form-select-sm" onchange="ubahSkemaPekerjaanProfil(${rIdx}, this.value)">
                            <option value="">- Pilih -</option>
                            ${c.options.map(o => `<option value="${escHtml(o)}" ${cv === o ? 'selected' : ''}>${escHtml(o)}</option>`).join('')}
                          </select>
                        </td>`;
                      }
                      if (tab.isPekerjaan && c.key === 'golongan') {
                        const skema = str(row.skema);
                        const golMode = skema === 'PNS' ? 'PNS' : (skema === 'PPPK' ? 'PPPK' : 'ALL');
                        const pnsNorm = resolveGolruPns(cv);
                        const valForOpt = pnsNorm ? pnsNorm.gol : cv;
                        return `<td style="min-width:145px;">
                          <select class="form-select form-select-sm" onchange="ubahGolPekerjaanProfil(${rIdx}, this.value)">
                            <option value="">- Pilih Gol -</option>
                            ${bangunOpsiGolruHtml(valForOpt, golMode, false)}
                          </select>
                        </td>`;
                      }
                      if (c.type === 'golruSelect') {
                        const skemaPeg = deteksiSkemaStatus(src.status);
                        const golMode = skemaPeg === 'PPPK' ? 'PPPK_FIRST' : 'ALL';
                        const pnsNorm = resolveGolruPns(cv);
                        const valForOpt = pnsNorm ? pnsNorm.gol : cv;
                        return `<td style="min-width:145px;">
                          <select class="form-select form-select-sm" onchange="ubahBarisArrayProfil('${tab.arrayKey}', ${rIdx}, '${c.key}', this.value)">
                            <option value="">- Pilih Gol -</option>
                            ${bangunOpsiGolruHtml(valForOpt, golMode, false)}
                          </select>
                        </td>`;
                      }

                      if (c.type === 'select') {
                        const opts = (c.options || []).slice();
                        if (cv && !opts.includes(cv)) opts.unshift(cv);
                        return `<td style="min-width:130px;">
                          <select class="form-select form-select-sm" onchange="ubahBarisArrayProfil('${tab.arrayKey}', ${rIdx}, '${c.key}', this.value)">
                            <option value="">- Pilih -</option>
                            ${opts.map(o => `<option value="${escHtml(o)}" ${cv === o ? 'selected' : ''}>${escHtml(o)}</option>`).join('')}
                          </select>
                        </td>`;
                      }
                      return `<td style="min-width:120px;">
                        <input type="${c.type || 'text'}" class="form-control form-control-sm" value="${escHtml(c.type === 'date' ? toInputDateValue(cv) : cv)}"
                               oninput="ubahBarisArrayProfil('${tab.arrayKey}', ${rIdx}, '${c.key}', this.value)">
                      </td>`;
                    }).join('')}
                    ${state.isEditMode ? `
                      <td class="text-center">
                        <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2" onclick="hapusBarisArrayProfil('${tab.arrayKey}', ${rIdx})">
                          <i class="fas fa-trash"></i>
                        </button>
                      </td>
                    ` : ''}
                  </tr>
                `).join('') : `<tr><td colspan="${tab.columns.length + (state.isEditMode ? 2 : 1)}" class="text-center py-3 text-muted">Belum ada data tercatat.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    return html;
  }

  function renderPanelAksiEdit() {
    if (!state.isEditMode) return '';
    const changes = hitungDaftarPerubahan(state.originalDoc, state.draftDoc, state.user.roleKey);

    // Jika Mode Edit Langsung aktif untuk user ini
    if (isDirectEditAllowedForUser()) {
      return `
        <div class="alert alert-light border rounded-4 mt-3 d-flex flex-wrap justify-content-between align-items-center gap-2 mb-0">
          <div class="small text-dark">
            <i class="fas fa-check-circle text-success me-1"></i>
            Perubahan akan langsung disimpan ke database profil sekolah.
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-light btn-sm rounded-pill border fw-bold px-3" onclick="batalEditProfilPro()">Batal</button>
            <button type="button" class="btn btn-success btn-sm rounded-pill fw-bold px-4 shadow-sm" id="pp-btn-submit-edit" onclick="simpanLangsungProfilPro()">
              <i class="fas fa-save me-1"></i> Simpan Perubahan (${changes.length} Ubah)
            </button>
          </div>
        </div>
      `;
    }

    // Mode Persetujuan Admin (Bukti dukung opsional)
    const thumbs = state.evidenceList.map((ev, idx) => `
      <div class="pp-evidence-thumb">
        <img src="${ev.dataUrl}" alt="Bukti ${idx + 1}" onclick="bukaLightboxProfil('${ev.dataUrl}', '${escHtml(ev.keterangan || ev.nama)}')">
        <button type="button" class="pp-evidence-del" title="Hapus bukti" onclick="hapusBuktiDukungProfil(${idx})"><i class="fas fa-times"></i></button>
        <div class="p-1">
          <input type="text" class="form-control form-control-sm border-0 bg-light" style="font-size:0.68rem;"
                 placeholder="Ket. bukti (SK/KK/Ijazah)" value="${escHtml(ev.keterangan)}"
                 oninput="ubahKetBuktiDukungProfil(${idx}, this.value)">
        </div>
      </div>
    `).join('');

    return `
      <div class="pp-evidence-box mt-3">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <div>
            <div class="fw-bold text-dark"><i class="fas fa-file-image text-warning me-1"></i> Lampiran Bukti Dukung Perubahan Data <span class="badge bg-secondary rounded-pill">OPSIONAL</span></div>
            <div class="small text-muted">Jika diperlukan, lampirkan foto bukti pendukung (SK, Ijazah, KK, KTP, Akta, dll). Bisa lebih dari 1 foto.</div>
          </div>
          <label class="btn btn-warning btn-sm rounded-pill fw-bold text-dark shadow-sm mb-0" style="cursor:pointer;">
            <i class="fas fa-plus-circle me-1"></i> Tambah Foto Bukti
            <input type="file" accept="image/*" multiple class="d-none" onchange="handleUploadBuktiDukungProfil(this)">
          </label>
        </div>

        <div class="d-flex flex-wrap gap-2 my-2" id="pp-evidence-gallery">
          ${thumbs || '<div class="small text-muted py-1"><i class="fas fa-info-circle me-1"></i>Belum ada foto bukti dukung terlampir (opsional).</div>'}
        </div>

        <div class="row g-2 align-items-end mt-2 pt-2 border-top border-warning">
          <div class="col-12 col-md-7">
            <label class="form-label small fw-bold text-dark mb-1">Catatan Tambahan untuk Admin (Opsional)</label>
            <input type="text" class="form-control form-control-sm rounded-3"
                   placeholder="Tulis keterangan perubahan data bila perlu..."
                   value="${escHtml(state.catatanPengaju)}"
                   oninput="ubahCatatanPengajuProfil(this.value)">
          </div>
          <div class="col-12 col-md-5 d-flex flex-wrap justify-content-md-end gap-2">
            <button type="button" class="btn btn-light btn-sm rounded-pill border fw-bold px-3" onclick="batalEditProfilPro()">Batal</button>
            <button type="button" class="btn btn-primary btn-sm rounded-pill fw-bold px-3 shadow-sm" id="pp-btn-submit-edit" onclick="kirimPengajuanPerubahanProfil()">
              <i class="fas fa-paper-plane me-1"></i> Ajukan Perubahan (${changes.length} Ubah)
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderKartuStatHero(tglLahir, roleKey) {
    const isPegawai = roleKey === 'guru' || roleKey === 'kepsek' || roleKey === 'tendik';
    const usia = hitungUsiaRealTime(tglLahir);
    const bup = isPegawai ? hitungBUPPegawai(tglLahir, roleKey) : null;

    let html = `
      <div class="pp-stat-grid">
        <div class="pp-stat-square is-age">
          <div class="pp-stat-ico"><i class="fas fa-stopwatch"></i></div>
          <div>
            <div class="pp-stat-lbl">Usia Saat Ini</div>
            <div class="pp-stat-val" id="pp-card-usia-val">${usia ? escHtml(usia.singkat) : 'Belum diisi'}</div>
            <div class="pp-stat-sub" id="pp-card-usia-clock">${usia ? `Live • ${usia.jamStr} WIB` : 'Lengkapi Tgl Lahir'}</div>
          </div>
        </div>
    `;

    if (isPegawai) {
      const batas = getBupUsiaBatas(roleKey);
      html += `
        <div class="pp-stat-square is-bup">
          <div class="pp-stat-ico"><i class="fas fa-hourglass-half"></i></div>
          <div>
            <div class="pp-stat-lbl">BUP (${batas} Thn)</div>
            <div class="pp-stat-val" id="pp-card-bup-val">${bup ? escHtml(bup.tampil) : 'Belum diisi'}</div>
            <div class="pp-stat-sub" id="pp-card-bup-sub">${bup ? escHtml(bup.sisaTeks) : 'Otomatis dari Tgl Lahir'}</div>
          </div>
        </div>
      `;
    }

    html += '</div>';
    return html;
  }

  function renderHalamanProfilUser(page) {
    const u = state.user;
    const sek = state.sekolah;
    const src = state.isEditMode ? state.draftDoc : state.originalDoc;
    const schema = getSchemaAktif(u.roleKey);
    if (!state.activeTabId || !schema.some(t => t.id === state.activeTabId)) {
      state.activeTabId = schema[0].id;
    }

    const namaTampil = str(src.nama) || u.nama || 'Pengguna';
    const inisial = namaTampil.split(/\s+/).slice(0, 2).map(w => w.charAt(0).toUpperCase()).join('') || 'U';
    const fotoSrc = safeImgSrc(src.foto);
    const avatarHtml = fotoSrc ? `<img src="${fotoSrc}" alt="Foto Profil">` : escHtml(inisial);

    const idBadge = u.roleKey === 'siswa'
      ? `NIS/NISN: ${str(src.nis) || '-'} / ${str(src.nisn) || '-'} &bull; Kelas ${str(src.kelas) || '-'}`
      : `NIP: ${str(src.nip) || '-'}${str(src.golru) ? ` &bull; Gol. ${str(src.golru)}` : ''}${u.roleKey === 'tendik' && str(src.tugasSebagai) ? ` &bull; ${str(src.tugasSebagai)}` : ''}`;

    const isPending = !isDirectEditAllowedForUser() && state.activeRequest && state.activeRequest.status === 'menunggu';

    page.innerHTML = `
      <!-- HERO HEADER PROFIL -->
      <div class="pp-hero mb-3">
        <div class="pp-hero-bg"></div>
        <div class="row align-items-start g-3 position-relative" style="z-index:2;">
          <div class="col-12 col-lg-8 d-flex flex-column flex-sm-row align-items-sm-start gap-3">
            <div class="pp-avatar-wrap">
              <div class="pp-avatar" onclick="${fotoSrc ? `bukaLightboxProfil('${fotoSrc}', '${escHtml(namaTampil)}')` : ''}" style="${fotoSrc ? 'cursor:zoom-in;' : ''}">
                ${avatarHtml}
              </div>
              <label class="pp-avatar-cam" title="Ubah Foto Profil (3x4)">
                <i class="fas fa-camera"></i>
                <input type="file" accept="image/*" class="d-none" onchange="handleEditFotoProfil(this)">
              </label>
            </div>
            <div class="flex-grow-1">
              <div class="d-flex flex-wrap gap-2 mb-1">
                <span class="pp-chip ${u.isKepsek ? 'pp-chip-gold' : ''}">
                  <i class="fas ${u.isKepsek ? 'fa-crown' : (u.roleKey === 'siswa' ? 'fa-user-graduate' : 'fa-id-badge')}"></i>
                  ${escHtml(u.roleLabel)}
                </span>
                ${u.roleKey === 'siswa' && str(src.status) ? `<span class="pp-chip"><i class="fas fa-tag"></i> ${escHtml(src.status)}</span>` : ''}
                ${u.roleKey !== 'siswa' && str(src.status) ? `<span class="pp-chip"><i class="fas fa-briefcase"></i> ${escHtml(src.status)}</span>` : ''}
              </div>
              <h4 class="fw-bold mb-1">${escHtml(namaTampil)}</h4>
              <div class="small" style="opacity:.92;">${idBadge}</div>
              <div class="small mt-1" style="opacity:.82;"><i class="fas fa-school me-1"></i>${escHtml(sek.namaSekolah)} &bull; TP ${escHtml(sek.tahunPelajaran)} (${escHtml(sek.semester)})</div>

              <!-- KARTU PERSEGI CANTIK USIA & BUP DI DEKAT FOTO -->
              ${renderKartuStatHero(src.tanggalLahir, u.roleKey)}
            </div>
          </div>

          <div class="col-12 col-lg-4 d-flex flex-wrap justify-content-lg-end align-items-center gap-2">
            ${!state.isEditMode ? `
              <button type="button" class="btn btn-warning btn-sm rounded-pill px-3 fw-bold text-dark shadow-sm"
                      ${isPending ? 'disabled title="Menunggu persetujuan pengajuan sebelumnya"' : ''}
                      onclick="mulaiEditProfilPro()">
                <i class="fas fa-user-edit me-1"></i> ${isDirectEditAllowedForUser() ? 'Edit Profil' : 'Edit / Ajukan Ubah'}
              </button>
            ` : `
              <button type="button" class="btn btn-light btn-sm rounded-pill px-3 fw-bold text-danger shadow-sm" onclick="batalEditProfilPro()">
                <i class="fas fa-times me-1"></i> Keluar Edit
              </button>
            `}
            <button type="button" class="btn btn-light btn-sm rounded-pill px-3 fw-bold text-primary shadow-sm" onclick="cetakProfilPro()">
              <i class="fas fa-print me-1"></i> Cetak
            </button>
            ${renderTombolUnduhDropdown()}
          </div>
        </div>
      </div>

      ${renderBannerStatusPengajuan()}

      <!-- KONTEN TAB PROFIL -->
      <div class="row g-3">
        <div class="col-12 col-lg-3">
          <div class="pp-card">
            <div class="pp-card-head d-none d-lg-block">
              <div class="fw-bold small text-dark text-uppercase" style="letter-spacing:.4px;">
                <i class="fas fa-layer-group text-primary me-1"></i> Bagian Profil
              </div>
            </div>
            <div class="pp-tab-nav">
              ${schema.map(t => `
                <button type="button" class="pp-tab-btn ${t.id === state.activeTabId ? 'active' : ''}" onclick="pilihTabProfilPro('${t.id}')">
                  <i class="fas ${t.icon}"></i>
                  <span>${escHtml(t.label)}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="col-12 col-lg-9">
          <div class="pp-card p-3 p-md-4" id="pp-tab-panel-body">
            ${renderKontenTabAktif()}
            ${renderPanelAksiEdit()}
          </div>
        </div>
      </div>
    `;

    mulaiTickerUsiaRealTime();
  }

  // ==========================================================================
  // 6. RENDER PROFIL ADMIN + KONTROL 2 MODE EDIT + PANEL PERSETUJUAN
  // ==========================================================================
  function renderDaftarPersetujuanAdmin() {
    const filter = state.adminFilterRole;
    const pendingAll = state.adminRequests.filter(r => r.status === 'menunggu');
    const rejectedAll = state.adminRequests.filter(r => r.status === 'ditolak');

    const filteredPending = filter === 'all'
      ? pendingAll
      : pendingAll.filter(r => {
          if (filter === 'guru') return r.roleKey === 'guru' || r.roleKey === 'kepsek';
          return r.roleKey === filter;
        });

    const cardsHtml = filteredPending.length ? filteredPending.map(req => {
      const changes = Array.isArray(req.perubahan) ? req.perubahan : [];
      const buktiList = Array.isArray(req.buktiList) ? req.buktiList : [];

      const diffRows = changes.map(ch => {
        if (ch.isFoto) {
          return `
            <tr>
              <td class="fw-bold">Foto Profil</td>
              <td class="text-center">${safeImgSrc(ch.oldVal) ? `<img src="${safeImgSrc(ch.oldVal)}" style="width:52px;height:68px;object-fit:cover;border-radius:8px;cursor:zoom-in;" onclick="bukaLightboxProfil('${safeImgSrc(ch.oldVal)}','Foto Lama')">` : '<span class="text-muted small">Kosong</span>'}</td>
              <td class="text-center">${safeImgSrc(ch.newVal) ? `<img src="${safeImgSrc(ch.newVal)}" style="width:52px;height:68px;object-fit:cover;border-radius:8px;border:2px solid #10b981;cursor:zoom-in;" onclick="bukaLightboxProfil('${safeImgSrc(ch.newVal)}','Foto Baru Diajukan')">` : '<span class="text-muted small">Dihapus</span>'}</td>
            </tr>
          `;
        }
        if (ch.isArray) {
          return `
            <tr>
              <td class="fw-bold">${escHtml(ch.label)}</td>
              <td class="small text-muted">${ringkasArrayUntukTampil(ch.oldVal)}</td>
              <td class="small text-success fw-semibold">${ringkasArrayUntukTampil(ch.newVal)}</td>
            </tr>
          `;
        }
        return `
          <tr>
            <td class="fw-bold">${escHtml(ch.label)}</td>
            <td><span class="pp-diff-old">${escHtml(ch.oldVal)}</span></td>
            <td><span class="pp-diff-new">${escHtml(ch.newVal)}</span></td>
          </tr>
        `;
      }).join('');

      const buktiGallery = buktiList.map((b, i) => `
        <div class="text-center" style="width:108px;">
          <img src="${safeImgSrc(b.dataUrl)}" alt="Bukti ${i + 1}"
               onclick="bukaLightboxProfil('${safeImgSrc(b.dataUrl)}', '${escHtml(b.keterangan || b.nama || `Bukti Dukung #${i + 1}`)}')"
               style="width:104px; height:76px; object-fit:cover; border-radius:10px; border:1px solid #cbd5e1; cursor:zoom-in;" class="shadow-sm">
          <div class="text-truncate small text-muted mt-1" style="font-size:0.68rem;" title="${escHtml(b.keterangan || b.nama)}">
            ${escHtml(b.keterangan || b.nama || `Bukti #${i + 1}`)}
          </div>
        </div>
      `).join('');

      const roleBadgeCls = req.roleKey === 'siswa' ? 'bg-info text-dark' : (req.roleKey === 'tendik' ? 'bg-success' : 'bg-primary');

      return `
        <div class="pp-req-card mb-3">
          <div class="pp-req-head d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <div class="d-flex flex-wrap align-items-center gap-2">
                <span class="badge ${roleBadgeCls} rounded-pill">${escHtml(req.roleLabel || req.roleKey)}</span>
                <span class="fw-bold text-dark">${escHtml(req.pemohonNama || '-')}</span>
                ${req.pemohonIdentitas ? `<span class="small text-muted">(${escHtml(req.pemohonIdentitas)})</span>` : ''}
              </div>
              <div class="small text-muted mt-1">
                <i class="far fa-clock me-1"></i> Diajukan: ${escHtml(formatWaktuLengkap(req.createdAtMs))}
                &bull; <strong>${changes.length} perubahan</strong> &bull; <strong>${buktiList.length} bukti dukung</strong>
              </div>
              ${req.catatanPengaju ? `<div class="small text-primary mt-1"><i class="fas fa-sticky-note me-1"></i>Catatan: "${escHtml(req.catatanPengaju)}"</div>` : ''}
            </div>
            <div class="d-flex flex-wrap gap-2">
              <button type="button" class="btn btn-success btn-sm rounded-pill px-3 fw-bold shadow-sm" onclick="setujuiPengajuanAdminProfil('${req._id}')">
                <i class="fas fa-check-circle me-1"></i> Setujui Perubahan
              </button>
              <button type="button" class="btn btn-outline-danger btn-sm rounded-pill px-3 fw-bold" onclick="tolakPengajuanAdminProfil('${req._id}')">
                <i class="fas fa-times-circle me-1"></i> Tolak / Batalkan
              </button>
            </div>
          </div>

          <div class="p-3">
            <div class="fw-bold small text-dark mb-2"><i class="fas fa-exchange-alt text-primary me-1"></i> Rincian Perubahan Data</div>
            <div class="table-responsive mb-3">
              <table class="table table-sm table-bordered align-middle mb-0" style="font-size:0.78rem;">
                <thead class="table-light">
                  <tr>
                    <th style="width:24%;">Bagian / Field</th>
                    <th style="width:38%;">Data Lama</th>
                    <th style="width:38%;">Data Diajukan (Baru)</th>
                  </tr>
                </thead>
                <tbody>${diffRows}</tbody>
              </table>
            </div>

            <div class="fw-bold small text-dark mb-2">
              <i class="fas fa-images text-warning me-1"></i> Bukti Dukung (${buktiList.length} Foto)
            </div>
            <div class="d-flex flex-wrap gap-2">
              ${buktiGallery || '<span class="small text-muted">Tidak ada bukti dukung terlampir.</span>'}
            </div>
          </div>
        </div>
      `;
    }).join('') : `
      <div class="text-center py-5 text-muted">
        <i class="fas fa-check-double fa-2x text-success mb-2"></i>
        <div class="fw-bold text-dark">Tidak ada pengajuan perubahan yang menunggu persetujuan.</div>
        <div class="small">Pengajuan yang disetujui otomatis diterapkan dan dibersihkan beserta file buktinya.</div>
      </div>
    `;

    const rejectedSection = rejectedAll.length ? `
      <div class="mt-4 pt-3 border-top">
        <div class="fw-bold small text-danger mb-2"><i class="fas fa-ban me-1"></i> Riwayat Pengajuan Ditolak (${rejectedAll.length})</div>
        <div class="d-flex flex-column gap-2">
          ${rejectedAll.map(r => `
            <div class="p-2 px-3 rounded-3 bg-light border d-flex flex-wrap justify-content-between align-items-center gap-2 small">
              <div>
                <strong>${escHtml(r.pemohonNama)}</strong> <span class="badge bg-secondary">${escHtml(r.roleLabel)}</span>
                <span class="text-danger ms-2">Alasan: "${escHtml(r.alasanPenolakan || '-')}"</span>
              </div>
              <button type="button" class="btn btn-outline-secondary btn-sm py-0 px-2 rounded-pill" onclick="hapusRiwayatTolakAdminProfil('${r._id}')">
                <i class="fas fa-trash me-1"></i>Hapus
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    return `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2 border-bottom">
        <div class="fw-bold text-dark"><i class="fas fa-clipboard-check text-primary me-1"></i> Persetujuan Perubahan Data Pegawai &amp; Siswa</div>
        <div class="btn-group btn-group-sm">
          ${[['all', `Semua (${pendingAll.length})`], ['guru', 'Guru/Kepsek'], ['tendik', 'Tendik'], ['siswa', 'Siswa']].map(([k, lbl]) => `
            <button type="button" class="btn ${filter === k ? 'btn-primary' : 'btn-outline-secondary'} fw-bold" onclick="filterPersetujuanAdminProfil('${k}')">${lbl}</button>
          `).join('')}
        </div>
      </div>
      ${cardsHtml}
      ${rejectedSection}
    `;
  }

  function renderHalamanProfilAdmin(page) {
    const sek = state.sekolah;
    const pendingCount = state.adminRequests.filter(r => r.status === 'menunggu').length;
    const fotoSrc = safeImgSrc(sek.fotoAdmin);
    const inisial = str(sek.namaAdmin).split(/\s+/).slice(0, 2).map(w => w.charAt(0).toUpperCase()).join('') || 'AD';
    const avatarHtml = fotoSrc ? `<img src="${fotoSrc}" alt="Foto Admin">` : escHtml(inisial);
    const stKs = normalisasiStatusKepsekValue(sek.statusKepalaSekolah);
    const izin = sek.izinEditLangsung || { guru: false, tendik: false, siswa: false };

    page.innerHTML = `
      <!-- HERO PROFIL ADMIN -->
      <div class="pp-hero mb-3">
        <div class="pp-hero-bg"></div>
        <div class="row align-items-start g-3 position-relative" style="z-index:2;">
          <div class="col-12 col-lg-8 d-flex flex-column flex-sm-row align-items-sm-start gap-3">
            <div class="pp-avatar-wrap">
              <div class="pp-avatar" onclick="${fotoSrc ? `bukaLightboxProfil('${fotoSrc}', '${escHtml(sek.namaAdmin)}')` : ''}" style="${fotoSrc ? 'cursor:zoom-in;' : ''}">
                ${avatarHtml}
              </div>
              <label class="pp-avatar-cam" title="Ubah Foto Admin (3x4)">
                <i class="fas fa-camera"></i>
                <input type="file" accept="image/*" class="d-none" onchange="handleEditFotoAdminProfil(this)">
              </label>
            </div>
            <div class="flex-grow-1">
              <div class="d-flex flex-wrap gap-2 mb-1">
                <span class="pp-chip pp-chip-gold"><i class="fas fa-user-shield"></i> Administrator Sekolah</span>
                ${pendingCount > 0 ? `<span class="badge bg-danger rounded-pill px-3 py-1 align-self-center"><i class="fas fa-bell me-1"></i> ${pendingCount} Menunggu Persetujuan</span>` : ''}
              </div>
              <h4 class="fw-bold mb-1">${escHtml(sek.namaAdmin || 'Administrator')}</h4>
              <div class="small" style="opacity:.92;">NIP Admin: <strong>${escHtml(sek.nipAdmin || '-')}</strong> &bull; ${escHtml(sek.namaSekolah)}</div>
              <div class="small mt-1" style="opacity:.85;">
                ${escHtml(formatLabelKepalaSekolah(stKs))}: <strong>${escHtml(sek.namaKepalaSekolah)}</strong> (NIP: ${escHtml(sek.nipKepalaSekolah)})
              </div>
              ${sek.tanggalLahirAdmin ? renderKartuStatHero(sek.tanggalLahirAdmin, 'admin') : ''}
            </div>
          </div>

          <div class="col-12 col-lg-4 d-flex flex-wrap justify-content-lg-end align-items-center gap-2">
            <button type="button" class="btn btn-light btn-sm rounded-pill px-3 fw-bold text-primary shadow-sm" onclick="cetakProfilPro()">
              <i class="fas fa-print me-1"></i> Cetak
            </button>
            ${renderTombolUnduhDropdown()}
            <button type="button" class="btn btn-outline-light btn-sm rounded-pill px-3 fw-bold" onclick="loadProfilPro()">
              <i class="fas fa-sync-alt me-1"></i> Segarkan
            </button>
          </div>
        </div>
      </div>

      <!-- TAB SWITCHER ADMIN -->
      <div class="d-flex flex-wrap gap-2 mb-3">
        <button type="button" class="btn ${state.adminActiveTab === 'pengaturan' ? 'btn-primary' : 'btn-white border'} rounded-pill px-4 fw-bold shadow-sm"
                onclick="pilihTabAdminProfil('pengaturan')">
          <i class="fas fa-school me-1"></i> Profil Sekolah &amp; Admin
        </button>
        <button type="button" class="btn ${state.adminActiveTab === 'persetujuan' ? 'btn-primary' : 'btn-white border'} rounded-pill px-4 fw-bold shadow-sm"
                onclick="pilihTabAdminProfil('persetujuan')">
          <i class="fas fa-clipboard-check me-1"></i> Persetujuan Perubahan Data
          <span class="badge ${pendingCount > 0 ? 'bg-danger' : 'bg-secondary'} rounded-pill ms-1">${pendingCount}</span>
        </button>
      </div>

      <div class="pp-card p-3 p-md-4">
        ${state.adminActiveTab === 'pengaturan' ? `
          <form onsubmit="simpanProfilAdminSekolah(event)">
            <div class="row g-3">
              <div class="col-12">
                <h6 class="fw-bold text-primary border-bottom pb-2 mb-1"><i class="fas fa-building me-1"></i> Identitas Satuan Pendidikan</h6>
              </div>
              <div class="col-12 col-md-6">
                <label class="form-label small fw-bold">Nama Sekolah</label>
                <input type="text" class="form-control rounded-3" id="pp-adm-namaSekolah" value="${escHtml(sek.namaSekolah)}" required>
              </div>
              <div class="col-6 col-md-3">
                <label class="form-label small fw-bold">Tahun Pelajaran</label>
                <input type="text" class="form-control rounded-3" id="pp-adm-tahunPelajaran" value="${escHtml(sek.tahunPelajaran)}" required>
              </div>
              <div class="col-6 col-md-3">
                <label class="form-label small fw-bold">Semester</label>
                <select class="form-select rounded-3" id="pp-adm-semester">
                  <option value="Ganjil" ${sek.semester === 'Ganjil' ? 'selected' : ''}>Ganjil</option>
                  <option value="Genap" ${sek.semester === 'Genap' ? 'selected' : ''}>Genap</option>
                </select>
              </div>

              <div class="col-12 mt-3">
                <h6 class="fw-bold text-primary border-bottom pb-2 mb-1"><i class="fas fa-user-tie me-1"></i> Kepala Sekolah</h6>
              </div>
              <div class="col-12 col-md-4">
                <label class="form-label small fw-bold">Status Jabatan Kepala Sekolah</label>
                <select class="form-select rounded-3" id="pp-adm-statusKepsek">
                  <option value="Definitif" ${stKs === 'Definitif' ? 'selected' : ''}>Definitif (Kepala Sekolah)</option>
                  <option value="Plt" ${stKs === 'Plt' ? 'selected' : ''}>Plt. Kepala Sekolah</option>
                  <option value="Plh" ${stKs === 'Plh' ? 'selected' : ''}>Plh. Kepala Sekolah</option>
                </select>
              </div>
              <div class="col-12 col-md-4">
                <label class="form-label small fw-bold">Nama Kepala Sekolah</label>
                <input type="text" class="form-control rounded-3" id="pp-adm-namaKepsek" value="${escHtml(sek.namaKepalaSekolah === '-' ? '' : sek.namaKepalaSekolah)}" required>
              </div>
              <div class="col-12 col-md-4">
                <label class="form-label small fw-bold">NIP Kepala Sekolah</label>
                <input type="text" class="form-control rounded-3" id="pp-adm-nipKepsek" value="${escHtml(sek.nipKepalaSekolah === '-' ? '' : sek.nipKepalaSekolah)}">
              </div>

              <div class="col-12 mt-3">
                <h6 class="fw-bold text-primary border-bottom pb-2 mb-1"><i class="fas fa-user-shield me-1"></i> Identitas Admin</h6>
              </div>
              <div class="col-12 col-md-4">
                <label class="form-label small fw-bold">Nama Admin</label>
                <input type="text" class="form-control rounded-3" id="pp-adm-namaAdmin" value="${escHtml(sek.namaAdmin)}" required>
              </div>
              <div class="col-12 col-md-4">
                <label class="form-label small fw-bold">NIP Admin</label>
                <input type="text" class="form-control rounded-3" id="pp-adm-nipAdmin" value="${escHtml(sek.nipAdmin === '-' ? '' : sek.nipAdmin)}">
              </div>
              <div class="col-12 col-md-4">
                <label class="form-label small fw-bold">Tanggal Lahir Admin</label>
                <input type="date" class="form-control rounded-3" id="pp-adm-tglAdmin" value="${escHtml(sek.tanggalLahirAdmin)}" onchange="stateTglAdminBerubah(this.value)">
              </div>

              <div class="col-12 mt-3">
                <h6 class="fw-bold text-primary border-bottom pb-2 mb-1"><i class="fas fa-sliders-h me-1"></i> Mode Perubahan Data Profil User</h6>
              </div>
              <div class="col-12 col-md-5">
                <label class="form-label small fw-bold">Mode Aktif</label>
                <select class="form-select rounded-3" id="pp-adm-modeEdit">
                  <option value="persetujuan" ${sek.modeEditProfil !== 'edit_langsung' ? 'selected' : ''}>Persetujuan Admin (Default)</option>
                  <option value="edit_langsung" ${sek.modeEditProfil === 'edit_langsung' ? 'selected' : ''}>Buka Edit Langsung (Tanpa Persetujuan)</option>
                </select>
              </div>
              <div class="col-12 col-md-7">
                <label class="form-label small fw-bold d-block">Izin Edit Langsung Per Peran (jika mode Buka Edit Langsung dipilih)</label>
                <div class="d-flex flex-wrap gap-3 pt-1">
                  <label class="form-check form-check-inline small fw-bold mb-0">
                    <input class="form-check-input" type="checkbox" id="pp-adm-izin-guru" ${izin.guru ? 'checked' : ''}> Guru / Kepala Sekolah
                  </label>
                  <label class="form-check form-check-inline small fw-bold mb-0">
                    <input class="form-check-input" type="checkbox" id="pp-adm-izin-tendik" ${izin.tendik ? 'checked' : ''}> Tendik
                  </label>
                  <label class="form-check form-check-inline small fw-bold mb-0">
                    <input class="form-check-input" type="checkbox" id="pp-adm-izin-siswa" ${izin.siswa ? 'checked' : ''}> Siswa
                  </label>
                </div>
              </div>

              <div class="col-12 text-end pt-3 border-top">
                <button type="submit" class="btn btn-primary rounded-pill px-4 fw-bold shadow-sm">
                  <i class="fas fa-save me-1"></i> Simpan Profil Admin &amp; Pengaturan
                </button>
              </div>
            </div>
          </form>
        ` : renderDaftarPersetujuanAdmin()}
      </div>
    `;

    if (sek.tanggalLahirAdmin) mulaiTickerUsiaRealTime();
  }

  // ==========================================================================
  // 7. INTERAKSI EDIT, FOTO 3x4, BUKTI DUKUNG, SIMPAN LANGSUNG & PENGAJUAN
  // ==========================================================================
  function pilihTabProfilPro(tabId) {
    state.activeTabId = tabId;
    const page = getPageProfilEl();
    if (page) renderHalamanProfilUser(page);
  }

  function mulaiEditProfilPro() {
    if (!isDirectEditAllowedForUser() && state.activeRequest && state.activeRequest.status === 'menunggu') {
      notifToast('info', 'Masih Menunggu Persetujuan', 'Anda masih memiliki pengajuan perubahan yang menunggu persetujuan Admin.');
      return;
    }
    state.isEditMode = true;
    state.draftDoc = deepClone(state.originalDoc);
    state.evidenceList = [];
    state.catatanPengaju = '';
    const page = getPageProfilEl();
    if (page) renderHalamanProfilUser(page);
  }

  function batalEditProfilPro() {
    state.isEditMode = false;
    state.draftDoc = deepClone(state.originalDoc);
    state.evidenceList = [];
    state.catatanPengaju = '';
    const page = getPageProfilEl();
    if (page) renderHalamanProfilUser(page);
  }

  function ubahDraftFieldProfil(key, value) {
    if (isFieldLockedDirect(key)) return;
    state.draftDoc[key] = value;

    // Recalculate otomatis Golongan Ruang -> Pangkat PNS, MK Keseluruhan & BUP
    if (state.user && state.user.roleKey !== 'siswa') {
      if (key === 'status') {
        const curGol = str(state.draftDoc.golru);
        const pnsMatch = resolveGolruPns(curGol);
        const skemaBaru = deteksiSkemaStatus(value);
        if (skemaBaru === 'PNS') {
          if (pnsMatch) {
            state.draftDoc.golru = pnsMatch.gol;
            state.draftDoc.pangkat = pnsMatch.pangkat;
          } else if (MAP_PANGKAT_PPPK[curGol]) {
            state.draftDoc.golru = '';
            state.draftDoc.pangkat = '';
          }
        } else if (skemaBaru === 'PPPK') {
          if (pnsMatch) {
            state.draftDoc.golru = '';
            if (SET_PANGKAT_PNS.has(str(state.draftDoc.pangkat))) state.draftDoc.pangkat = '';
          }
        }
        const page = getPageProfilEl();
        if (page) renderHalamanProfilUser(page);
        return;
      }
      if (key === 'golru') {
        const pnsMatch = resolveGolruPns(value);
        if (pnsMatch) {
          state.draftDoc.golru = pnsMatch.gol;
          state.draftDoc.pangkat = pnsMatch.pangkat;
          const elPangkat = document.getElementById('pp-inp-pangkat');
          if (elPangkat) elPangkat.value = state.draftDoc.pangkat;
        } else if (MAP_PANGKAT_PPPK[value]) {
          if (SET_PANGKAT_PNS.has(str(state.draftDoc.pangkat))) {
            state.draftDoc.pangkat = '';
            const elPangkat = document.getElementById('pp-inp-pangkat');
            if (elPangkat) elPangkat.value = '';
          }
        } else if (!value && deteksiSkemaStatus(state.draftDoc.status) === 'PNS') {
          state.draftDoc.pangkat = '';
          const elPangkat = document.getElementById('pp-inp-pangkat');
          if (elPangkat) elPangkat.value = '';
        }
      }
      if (key === 'tmtCapeg' || key === 'mkCpnsTahun' || key === 'mkCpnsBulan') {
        const mk = hitungMasaKerjaKeseluruhan(state.draftDoc.tmtCapeg, state.draftDoc.mkCpnsTahun, state.draftDoc.mkCpnsBulan);
        state.draftDoc.mkKeseluruhanTahun = String(mk.tahun);
        state.draftDoc.mkKeseluruhanBulan = String(mk.bulan);
        const elThn = document.getElementById('pp-inp-mkKeseluruhanTahun');
        const elBln = document.getElementById('pp-inp-mkKeseluruhanBulan');
        if (elThn) elThn.value = state.draftDoc.mkKeseluruhanTahun;
        if (elBln) elBln.value = state.draftDoc.mkKeseluruhanBulan;
      }
      if (key === 'tanggalLahir') {
        const bup = hitungBUPPegawai(value, state.user.roleKey);
        state.draftDoc.bupBulan = bup ? bup.bulan : '';
        state.draftDoc.bupTahun = bup ? bup.tahun : '';
        const elBupBln = document.getElementById('pp-inp-bupBulan');
        const elBupThn = document.getElementById('pp-inp-bupTahun');
        if (elBupBln) elBupBln.value = state.draftDoc.bupBulan;
        if (elBupThn) elBupThn.value = state.draftDoc.bupTahun;
        mulaiTickerUsiaRealTime();
      }
    } else if (key === 'tanggalLahir') {
      mulaiTickerUsiaRealTime();
    }

    updateTombolHitungPerubahan();
  }

  function tambahBarisArrayProfil(arrayKey) {
    if (!Array.isArray(state.draftDoc[arrayKey])) state.draftDoc[arrayKey] = [];
    const schema = getSchemaAktif(state.user.roleKey);
    const tab = schema.find(t => t.arrayKey === arrayKey);
    const objBaru = {};
    if (tab && tab.columns) tab.columns.forEach(c => { objBaru[c.key] = ''; });
    state.draftDoc[arrayKey].push(objBaru);
    const page = getPageProfilEl();
    if (page) renderHalamanProfilUser(page);
  }

  function ubahBarisArrayProfil(arrayKey, idx, colKey, val) {
    if (!Array.isArray(state.draftDoc[arrayKey]) || !state.draftDoc[arrayKey][idx]) return;
    state.draftDoc[arrayKey][idx][colKey] = val;
    if (arrayKey === 'riwayatHasilKarya' && colKey === 'statusPublikasi' && val !== 'Sudah Dipublikasikan') {
      state.draftDoc[arrayKey][idx].tglPublikasi = '';
      const page = getPageProfilEl();
      if (page) renderHalamanProfilUser(page);
      return;
    }
    updateTombolHitungPerubahan();
  }

  function ubahSkemaPekerjaanProfil(idx, skemaVal) {
    if (!Array.isArray(state.draftDoc.riwayatPekerjaan) || !state.draftDoc.riwayatPekerjaan[idx]) return;
    state.draftDoc.riwayatPekerjaan[idx].skema = skemaVal;
    state.draftDoc.riwayatPekerjaan[idx].golongan = '';
    state.draftDoc.riwayatPekerjaan[idx].pangkat = '';
    const page = getPageProfilEl();
    if (page) renderHalamanProfilUser(page);
  }

  function ubahGolPekerjaanProfil(idx, golVal) {
    if (!Array.isArray(state.draftDoc.riwayatPekerjaan) || !state.draftDoc.riwayatPekerjaan[idx]) return;
    const row = state.draftDoc.riwayatPekerjaan[idx];
    const pnsMatch = resolveGolruPns(golVal);
    if (pnsMatch) {
      row.golongan = pnsMatch.gol;
      if (!row.skema) row.skema = 'PNS';
      row.pangkat = pnsMatch.pangkat;
    } else if (MAP_PANGKAT_PPPK[golVal]) {
      row.golongan = golVal;
      if (!row.skema) row.skema = 'PPPK';
      if (SET_PANGKAT_PNS.has(str(row.pangkat))) row.pangkat = '';
    } else {
      row.golongan = golVal;
      if (!golVal && row.skema === 'PNS') row.pangkat = '';
    }
    const page = getPageProfilEl();
    if (page) renderHalamanProfilUser(page);
  }

  function hapusBarisArrayProfil(arrayKey, idx) {
    if (!Array.isArray(state.draftDoc[arrayKey])) return;
    state.draftDoc[arrayKey].splice(idx, 1);
    const page = getPageProfilEl();
    if (page) renderHalamanProfilUser(page);
  }

  function updateTombolHitungPerubahan() {
    const btn = document.getElementById('pp-btn-submit-edit');
    if (btn) {
      const n = hitungDaftarPerubahan(state.originalDoc, state.draftDoc, state.user.roleKey).length;
      btn.innerHTML = isDirectEditAllowedForUser()
        ? `<i class="fas fa-save me-1"></i> Simpan Perubahan (${n} Ubah)`
        : `<i class="fas fa-paper-plane me-1"></i> Ajukan Perubahan (${n} Ubah)`;
    }
  }

  async function handleEditFotoProfil(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!isDirectEditAllowedForUser() && state.activeRequest && state.activeRequest.status === 'menunggu') {
      input.value = '';
      notifToast('warning', 'Menunggu Persetujuan', 'Tunggu persetujuan Admin atau batalkan pengajuan sebelumnya untuk mengubah foto.');
      return;
    }
    try {
      const res = await kompresFoto3x4(file, 300, 400, 0.8);
      if (!state.isEditMode) {
        state.isEditMode = true;
        state.draftDoc = deepClone(state.originalDoc);
      }
      state.draftDoc.foto = res.dataUrl;
      const page = getPageProfilEl();
      if (page) renderHalamanProfilUser(page);
    } catch (err) {
      notifToast('error', 'Gagal Memuat Foto', err.message || String(err));
    } finally {
      input.value = '';
    }
  }

  async function handleUploadBuktiDukungProfil(input) {
    const files = Array.from(input.files || []);
    if (!files.length) return;
    try {
      for (const f of files) {
        const res = await kompresGambarBebas(f, 1000, 0.72);
        state.evidenceList.push({
          id: `ev_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          nama: f.name,
          keterangan: '',
          dataUrl: res.dataUrl,
          ukuranKb: res.ukuranKb
        });
      }
      const page = getPageProfilEl();
      if (page) renderHalamanProfilUser(page);
    } catch (err) {
      notifToast('error', 'Gagal Mengunggah Bukti', err.message || String(err));
    } finally {
      input.value = '';
    }
  }

  function hapusBuktiDukungProfil(idx) {
    state.evidenceList.splice(idx, 1);
    const page = getPageProfilEl();
    if (page) renderHalamanProfilUser(page);
  }

  function ubahKetBuktiDukungProfil(idx, val) {
    if (state.evidenceList[idx]) state.evidenceList[idx].keterangan = str(val);
  }

  function ubahCatatanPengajuProfil(val) {
    state.catatanPengaju = str(val);
  }

  async function hapusDokumenPengajuanBesertaBukti(db, reqId) {
    const cols = getCols();
    const reqRef = db.collection(cols.PENGAJUAN).doc(reqId);
    const bSnap = await reqRef.collection('bukti').get();
    const batch = db.batch();
    bSnap.docs.forEach(bDoc => batch.delete(bDoc.ref));
    batch.delete(reqRef);
    await batch.commit();
  }

  // Konversi payload perubahan Profil ke format key resmi Modul Admin (Guru, Tendik, Siswa)
  function konversiUpdateKeFormatAdmin(updateObj, roleKey, existingDoc) {
    const out = deepClone(updateObj || {});
    const merged = Object.assign({}, normalisasiDokumenUntukForm(existingDoc || {}, roleKey), out);

    if (roleKey === 'siswa') {
      const MAP_SISWA = {
        noKk: 'noKK',
        noRegAkta: 'noAktaLahir',
        bahasaSehariHari: 'bahasa',
        jumlahSaudara: 'jmlSdrKandung',
        desa: 'kelurahan',
        noHp: 'hp',
        golonganDarah: 'golDarah',
        noIjazah: 'noIjazahAsal',
        noPesertaUn: 'noPesertaUN',
        namaAyah: 'ayahNama',
        nikAyah: 'ayahNik',
        tempatLahirAyah: 'ayahTempatLahir',
        tahunLahirAyah: 'ayahTahunLahir',
        statusHidupAyah: 'ayahStatusHidup',
        pendidikanAyah: 'ayahPendidikan',
        pekerjaanAyah: 'ayahPekerjaan',
        penghasilanAyah: 'ayahPenghasilan',
        hpAyah: 'ayahHp',
        alamatAyah: 'ayahAlamat',
        namaIbu: 'ibuNama',
        nikIbu: 'ibuNik',
        tempatLahirIbu: 'ibuTempatLahir',
        tahunLahirIbu: 'ibuTahunLahir',
        statusHidupIbu: 'ibuStatusHidup',
        pendidikanIbu: 'ibuPendidikan',
        pekerjaanIbu: 'ibuPekerjaan',
        penghasilanIbu: 'ibuPenghasilan',
        hpIbu: 'ibuHp',
        alamatIbu: 'ibuAlamat',
        namaWali: 'waliNama',
        nikWali: 'waliNik',
        tahunLahirWali: 'waliTahunLahir',
        hubunganWali: 'waliHubungan',
        pendidikanWali: 'waliPendidikan',
        pekerjaanWali: 'waliPekerjaan',
        penghasilanWali: 'waliPenghasilan',
        hpWali: 'waliHp',
        alamatWali: 'waliAlamat',
        kesenian: 'gemarKesenian',
        olahraga: 'gemarOlahraga',
        organisasi: 'gemarOrganisasi',
        kegemaranLain: 'gemarLain'
      };
      if ('statusHidupAyah' in out) out.statusHidupAyah = normStatusHidupSiswa(out.statusHidupAyah);
      if ('statusHidupIbu' in out) out.statusHidupIbu = normStatusHidupSiswa(out.statusHidupIbu);
      Object.keys(MAP_SISWA).forEach(kProfil => {
        if (kProfil in out) out[MAP_SISWA[kProfil]] = out[kProfil];
      });
      if ('tempatLahir' in out) out.tempat = out.tempatLahir;
      if ('tanggalLahir' in out) out.tgl = out.tanggalLahir;
      if ('jk' in out) {
        const j = str(out.jk).toUpperCase();
        if (j.startsWith('L')) out.jk = 'L';
        else if (j.startsWith('P')) out.jk = 'P';
      }
      if ('namaAyah' in out || 'namaIbu' in out || 'namaWali' in out) {
        out.ortu = str(merged.namaAyah || merged.namaIbu || merged.namaWali);
      }
      if (Array.isArray(out.riwayatPrestasi)) {
        out.riwayatPrestasi = out.riwayatPrestasi.map(r => ({
          namaPrestasi: str(r.namaPrestasi || r.nama || r.prestasi),
          tingkat: str(r.tingkat),
          juara: str(r.juara || r.peringkat),
          tahun: str(r.tahun),
          penyelenggara: str(r.penyelenggara)
        }));
      }
      SISWA_FORBIDDEN_FIELDS.forEach(fk => { delete out[fk]; });
      return out;
    }

    // GURU / KEPSEK / TENDIK
    if ('tmtPangkat' in out) out.tmtPangkatTerakhir = out.tmtPangkat;
    if ('tmtSkBerkala' in out) out.tmtSkBerkalaTerakhir = out.tmtSkBerkala;
    if ('kodeGuru' in out) out.kode = out.kodeGuru;

    if ('tmtCapeg' in out || 'mkCpnsTahun' in out || 'mkCpnsBulan' in out) {
      const mk = hitungMasaKerjaKeseluruhan(merged.tmtCapeg, merged.mkCpnsTahun, merged.mkCpnsBulan);
      out.mkKeseluruhanTahun = mk.tahun;
      out.mkKeseluruhanBulan = mk.bulan;
    }
    if ('tanggalLahir' in out) {
      const bup = hitungBUPPegawai(merged.tanggalLahir, roleKey);
      if (bup) {
        out.bupBulan = bup.bulan;
        out.bupTahun = bup.tahun;
      }
    }

    if (Array.isArray(out.riwayatPendidikan)) {
      out.riwayatPendidikan = out.riwayatPendidikan.map(r => {
        const pjb = str(r.pejabatPenandatangan || r.pejabat);
        return {
          tingkat: str(r.tingkat),
          jurusan: str(r.jurusan),
          namaSekolah: str(r.namaSekolah),
          tahunMulai: str(r.tahunMulai),
          tahunLulus: str(r.tahunLulus),
          noIjazah: str(r.noIjazah),
          tempat: str(r.tempat),
          pejabatPenandatangan: pjb,
          pejabat: pjb,
          gelarDepan: str(r.gelarDepan),
          gelarBelakang: str(r.gelarBelakang)
        };
      });
    }

    if (Array.isArray(out.riwayatPekerjaan)) {
      out.riwayatPekerjaan = out.riwayatPekerjaan.map(r => {
        const kat = str(r.kategori || r.skema);
        const pjb = str(r.pejabatMengangkat || r.pejabat);
        const tSk = str(r.tanggalSk || r.tglSk);
        return {
          kategori: kat,
          skema: kat,
          golongan: str(r.golongan),
          pangkat: str(r.pangkat),
          tmtMulai: str(r.tmtMulai),
          tmtSelesai: str(r.tmtSelesai),
          gajiPokok: str(r.gajiPokok),
          pejabatMengangkat: pjb,
          pejabat: pjb,
          noSk: str(r.noSk),
          tanggalSk: tSk,
          tglSk: tSk,
          unitKerja: str(r.unitKerja),
          keterangan: str(r.keterangan)
        };
      });
    }

    if (Array.isArray(out.riwayatGajiBerkala)) {
      out.riwayatGajiBerkala = out.riwayatGajiBerkala.map(r => {
        const gol = str(r.golongan || r.gol || r.golru);
        const tSk = str(r.tanggalSk || r.tglSk);
        const tmt = str(r.tmtSk || r.tmt);
        return {
          golongan: gol,
          gol: gol,
          noSk: str(r.noSk),
          tanggalSk: tSk,
          tglSk: tSk,
          tmtSk: tmt,
          gajiPokok: str(r.gajiPokok)
        };
      });
    }

    ['riwayatPrestasi', 'riwayatPenghargaan'].forEach(arrKey => {
      if (Array.isArray(out[arrKey])) {
        out[arrKey] = out[arrKey].map(r => {
          const tSert = str(r.tanggalSertifikat || r.tglSertifikat);
          return {
            tahun: str(r.tahun),
            jenis: str(r.jenis),
            nama: str(r.nama),
            tingkat: str(r.tingkat),
            juara: str(r.juara),
            tanggalSertifikat: tSert,
            tglSertifikat: tSert,
            noSertifikat: str(r.noSertifikat),
            keterangan: str(r.keterangan)
          };
        });
      }
    });

    if (Array.isArray(out.riwayatHasilKarya)) {
      out.riwayatHasilKarya = out.riwayatHasilKarya.map(r => {
        const tPub = r.statusPublikasi === 'Sudah Dipublikasikan'
          ? str(r.tanggalPublikasi || r.tglPublikasi)
          : '';
        return {
          nama: str(r.nama),
          tahun: str(r.tahun),
          statusPublikasi: str(r.statusPublikasi),
          tanggalPublikasi: tPub,
          tglPublikasi: tPub
        };
      });
    }

    if (Array.isArray(out.riwayatDiklat)) {
      out.riwayatDiklat = out.riwayatDiklat.map(r => {
        const tPel = str(r.tanggalPelaksanaan || r.tglPelaksanaan);
        const tSert = str(r.tanggalSertifikat || r.tglSertifikat);
        return {
          nama: str(r.nama),
          lamaJp: str(r.lamaJp),
          tanggalPelaksanaan: tPel,
          tglPelaksanaan: tPel,
          noSertifikat: str(r.noSertifikat),
          tanggalSertifikat: tSert,
          tglSertifikat: tSert,
          penyelenggara: str(r.penyelenggara),
          keterangan: str(r.keterangan)
        };
      });
    }

    const pasKeys = [
      'namaPasangan', 'tempatLahirPasangan', 'tglLahirPasangan', 'nipNikPasangan',
      'pekerjaanPasangan', 'tglPerkawinan', 'pasanganKe', 'penghasilanPasangan'
    ];
    if (pasKeys.some(k => k in out)) {
      out.pasangan = {
        nama: str(merged.namaPasangan),
        tempatLahir: str(merged.tempatLahirPasangan),
        tanggalLahir: str(merged.tglLahirPasangan),
        nipNik: str(merged.nipNikPasangan),
        pekerjaan: str(merged.pekerjaanPasangan),
        tanggalPerkawinan: str(merged.tglPerkawinan),
        pasanganKe: str(merged.pasanganKe),
        penghasilan: str(merged.penghasilanPasangan)
      };
    }

    const ortuKeys = [
      'nikAyah', 'namaAyah', 'tempatLahirAyah', 'tglLahirAyah', 'statusAyah',
      'nikIbu', 'namaIbu', 'tempatLahirIbu', 'tglLahirIbu', 'statusIbu'
    ];
    if (ortuKeys.some(k => k in out)) {
      out.orangTua = {
        ayah: {
          nik: str(merged.nikAyah),
          nama: str(merged.namaAyah),
          tempatLahir: str(merged.tempatLahirAyah),
          tanggalLahir: str(merged.tglLahirAyah),
          status: str(merged.statusAyah)
        },
        ibu: {
          nik: str(merged.nikIbu),
          nama: str(merged.namaIbu),
          tempatLahir: str(merged.tempatLahirIbu),
          tanggalLahir: str(merged.tglLahirIbu),
          status: str(merged.statusIbu)
        }
      };
    }

    if (Array.isArray(out.dataAnak)) {
      const anakNorm = out.dataAnak.map(a => {
        const tL = str(a.tanggalLahir || a.tglLahir);
        return {
          nama: str(a.nama),
          nik: str(a.nik),
          tempatLahir: str(a.tempatLahir),
          tanggalLahir: tL,
          tglLahir: tL,
          statusAnak: str(a.statusAnak),
          dariPasanganKe: str(a.dariPasanganKe),
          jk: str(a.jk),
          tunjangan: str(a.tunjangan),
          statusKawin: str(a.statusKawin),
          statusBekerja: str(a.statusBekerja),
          statusSekolah: str(a.statusSekolah),
          petugasPengadilan: str(a.petugasPengadilan)
        };
      });
      out.anak = anakNorm;
      out.dataAnak = anakNorm;
    }

    return out;
  }

  async function simpanLangsungProfilPro() {
    const db = getDB();
    if (!db || !state.targetDocId) {
      return notifToast('error', 'Data Tidak Ditemukan', 'Dokumen profil Anda belum terdaftar di database sekolah.');
    }
    const changes = hitungDaftarPerubahan(state.originalDoc, state.draftDoc, state.user.roleKey);
    if (!changes.length) {
      return notifToast('info', 'Tidak Ada Perubahan', 'Belum ada data atau foto yang diubah.');
    }

    let rawPatch = {};
    changes.forEach(c => {
      if (!isFieldLockedDirect(c.key)) rawPatch[c.key] = state.draftDoc[c.key];
    });
    const patch = konversiUpdateKeFormatAdmin(rawPatch, state.user.roleKey, state.originalDoc);
    patch.updatedAt = Date.now();
    patch.updatedAtMs = Date.now();

    try {
      if (typeof Swal !== 'undefined') {
        Swal.fire({ title: 'Menyimpan Perubahan...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
      }
      await db.collection(state.targetCollection).doc(state.targetDocId).set(patch, { merge: true });
      state.isEditMode = false;
      await notifToast('success', 'Profil Diperbarui', 'Perubahan data profil Anda telah berhasil disimpan & disinkronkan.');
      await loadProfilPro();
    } catch (err) {
      notifToast('error', 'Gagal Menyimpan', err.message || String(err));
    }
  }

  async function kirimPengajuanPerubahanProfil() {
    const db = getDB();
    if (!db) return;
    if (!state.targetDocId) {
      return notifToast('error', 'Data Profil Tidak Ditemukan', 'Dokumen profil Anda belum terdaftar di database sekolah.');
    }

    const changes = hitungDaftarPerubahan(state.originalDoc, state.draftDoc, state.user.roleKey);
    if (!changes.length) {
      return notifToast('info', 'Tidak Ada Perubahan', 'Belum ada data atau foto yang diubah.');
    }

    const patchBaru = {};
    changes.forEach(c => { patchBaru[c.key] = state.draftDoc[c.key]; });

    try {
      if (typeof Swal !== 'undefined') {
        Swal.fire({ title: 'Mengirim Pengajuan...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
      }

      if (state.activeRequest && state.activeRequest._id) {
        await hapusDokumenPengajuanBesertaBukti(db, state.activeRequest._id);
      }

      const cols = getCols();
      const ident = state.user.roleKey === 'siswa'
        ? `NISN: ${str(state.originalDoc.nisn) || '-'} | Kelas ${str(state.originalDoc.kelas) || '-'}`
        : `NIP: ${str(state.originalDoc.nip) || '-'}`;

      const reqRef = db.collection(cols.PENGAJUAN).doc();
      await reqRef.set({
        targetCollection: state.targetCollection,
        targetDocId: state.targetDocId,
        roleKey: state.user.roleKey,
        roleLabel: state.user.roleLabel,
        pemohonNama: str(state.originalDoc.nama) || state.user.nama,
        pemohonIdentitas: ident,
        status: 'menunggu',
        catatanPengaju: state.catatanPengaju,
        perubahan: changes,
        patchDataBaru: patchBaru,
        jumlahBukti: state.evidenceList.length,
        createdAtMs: Date.now()
      });

      for (let i = 0; i < state.evidenceList.length; i++) {
        const ev = state.evidenceList[i];
        await reqRef.collection('bukti').doc(`bukti_${i + 1}`).set({
          urutan: i + 1,
          nama: ev.nama,
          keterangan: ev.keterangan,
          dataUrl: ev.dataUrl,
          ukuranKb: ev.ukuranKb
        });
      }

      state.isEditMode = false;
      state.evidenceList = [];
      state.catatanPengaju = '';
      await notifToast('success', 'Pengajuan Terkirim', 'Perubahan data Anda berstatus Menunggu Persetujuan Admin.');
      await loadProfilPro();
    } catch (err) {
      console.error('[kirimPengajuanPerubahanProfil]', err);
      notifToast('error', 'Gagal Mengirim Pengajuan', err.message || String(err));
    }
  }

  async function batalkanPengajuanUserProfil(silentConfirm) {
    if (!state.activeRequest || !state.activeRequest._id) return;
    if (!silentConfirm) {
      if (typeof Swal !== 'undefined') {
        const c = await Swal.fire({
          icon: 'question',
          title: 'Batalkan Pengajuan?',
          text: 'Pengajuan perubahan beserta file bukti dukung akan dihapus.',
          showCancelButton: true,
          confirmButtonText: 'Ya, Batalkan',
          cancelButtonText: 'Tidak',
          confirmButtonColor: '#dc2626'
        });
        if (!c.isConfirmed) return;
      } else if (!confirm('Batalkan pengajuan perubahan ini?')) return;
    }

    try {
      await hapusDokumenPengajuanBesertaBukti(getDB(), state.activeRequest._id);
      state.activeRequest = null;
      await loadProfilPro();
    } catch (err) {
      notifToast('error', 'Gagal Membatalkan', err.message || String(err));
    }
  }

  // ==========================================================================
  // 8. AKSI ADMIN (SIMPAN PENGATURAN, SETUJUI & TOLAK PERUBAHAN)
  // ==========================================================================
  function pilihTabAdminProfil(tab) {
    state.adminActiveTab = tab;
    const page = getPageProfilEl();
    if (page) renderHalamanProfilAdmin(page);
  }

  function filterPersetujuanAdminProfil(roleF) {
    state.adminFilterRole = roleF;
    const page = getPageProfilEl();
    if (page) renderHalamanProfilAdmin(page);
  }

  function stateTglAdminBerubah(val) {
    state.sekolah.tanggalLahirAdmin = val;
    const page = getPageProfilEl();
    if (page) renderHalamanProfilAdmin(page);
  }

  async function handleEditFotoAdminProfil(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    try {
      const res = await kompresFoto3x4(file, 300, 400, 0.8);
      state.sekolah.fotoAdmin = res.dataUrl;
      const db = getDB();
      if (db) {
        await db.collection('pengaturan').doc('sekolah').set({ fotoAdmin: res.dataUrl }, { merge: true });
      }
      localStorage.setItem('siipin_pengaturan_sekolah', JSON.stringify(state.sekolah));
      const page = getPageProfilEl();
      if (page) renderHalamanProfilAdmin(page);
    } catch (err) {
      notifToast('error', 'Gagal Mengubah Foto', err.message || String(err));
    } finally {
      input.value = '';
    }
  }

  async function simpanProfilAdminSekolah(ev) {
    if (ev) ev.preventDefault();
    const db = getDB();
    if (!db) return;

    const statusKs = str(document.getElementById('pp-adm-statusKepsek').value) || 'Definitif';
    const modeEdit = str(document.getElementById('pp-adm-modeEdit').value) || 'persetujuan';
    const payload = {
      namaSekolah: str(document.getElementById('pp-adm-namaSekolah').value),
      tahunPelajaran: str(document.getElementById('pp-adm-tahunPelajaran').value),
      semester: str(document.getElementById('pp-adm-semester').value),
      statusKepalaSekolah: statusKs,
      labelKepalaSekolah: formatLabelKepalaSekolah(statusKs),
      namaKepalaSekolah: str(document.getElementById('pp-adm-namaKepsek').value) || '-',
      nipKepalaSekolah: str(document.getElementById('pp-adm-nipKepsek').value) || '-',
      namaAdmin: str(document.getElementById('pp-adm-namaAdmin').value) || 'Administrator',
      nipAdmin: str(document.getElementById('pp-adm-nipAdmin').value) || '-',
      tanggalLahirAdmin: str(document.getElementById('pp-adm-tglAdmin').value),
      fotoAdmin: state.sekolah.fotoAdmin || '',
      modeEditProfil: modeEdit,
      izinEditLangsung: {
        guru: Boolean(document.getElementById('pp-adm-izin-guru') && document.getElementById('pp-adm-izin-guru').checked),
        tendik: Boolean(document.getElementById('pp-adm-izin-tendik') && document.getElementById('pp-adm-izin-tendik').checked),
        siswa: Boolean(document.getElementById('pp-adm-izin-siswa') && document.getElementById('pp-adm-izin-siswa').checked)
      },
      updatedAtMs: Date.now()
    };

    try {
      await db.collection('pengaturan').doc('sekolah').set(payload, { merge: true });
      state.sekolah = Object.assign({}, state.sekolah, payload);
      global.SIIPIN_PENGATURAN = Object.assign({}, state.sekolah);
      try { localStorage.setItem('siipin_pengaturan_sekolah', JSON.stringify(state.sekolah)); } catch (_) {}

      await notifToast('success', 'Profil Disimpan', 'Data Sekolah, Kepala Sekolah, Admin & Mode Edit berhasil diperbarui.');
      const page = getPageProfilEl();
      if (page) renderHalamanProfilAdmin(page);
    } catch (err) {
      notifToast('error', 'Gagal Menyimpan', err.message || String(err));
    }
  }

  async function setujuiPengajuanAdminProfil(reqId) {
    const req = state.adminRequests.find(r => r._id === reqId);
    if (!req) return;

    if (typeof Swal !== 'undefined') {
      const c = await Swal.fire({
        icon: 'question',
        title: 'Setujui Perubahan Data?',
        html: `Perubahan data milik <strong>${escHtml(req.pemohonNama)}</strong> akan langsung diterapkan ke database utama, lalu data pengajuan beserta seluruh foto bukti dukung akan <strong>otomatis dihapus</strong>.`,
        showCancelButton: true,
        confirmButtonText: 'Ya, Setujui & Terapkan',
        cancelButtonText: 'Batal',
        confirmButtonColor: '#059669'
      });
      if (!c.isConfirmed) return;
      Swal.fire({ title: 'Menerapkan Perubahan...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    } else if (!confirm(`Setujui perubahan data ${req.pemohonNama}?`)) return;

    try {
      const db = getDB();
      const targetRef = db.collection(req.targetCollection).doc(req.targetDocId);
      const existingSnap = await targetRef.get();
      const existingDoc = existingSnap.exists ? (existingSnap.data() || {}) : {};

      const patch = konversiUpdateKeFormatAdmin(req.patchDataBaru || {}, req.roleKey, existingDoc);
      patch.updatedAt = Date.now();
      patch.updatedAtMs = Date.now();
      patch.disetujuiOleh = state.sekolah.namaAdmin || 'Admin';

      await targetRef.set(patch, { merge: true });
      await hapusDokumenPengajuanBesertaBukti(db, req._id);

      await notifToast('success', 'Perubahan Disetujui', 'Data berhasil diperbarui dan berkas persetujuan telah dibersihkan otomatis.');
      await loadProfilPro();
    } catch (err) {
      console.error('[setujuiPengajuanAdminProfil]', err);
      notifToast('error', 'Gagal Menyetujui', err.message || String(err));
    }
  }

  async function tolakPengajuanAdminProfil(reqId) {
    const req = state.adminRequests.find(r => r._id === reqId);
    if (!req) return;

    let alasan = '';
    if (typeof Swal !== 'undefined') {
      const res = await Swal.fire({
        icon: 'warning',
        title: 'Tolak / Batalkan Persetujuan',
        input: 'textarea',
        inputLabel: `Keterangan alasan penolakan untuk ${req.pemohonNama}`,
        inputPlaceholder: 'Contoh: Foto SK belum jelas atau data belum sesuai dokumen resmi...',
        showCancelButton: true,
        confirmButtonText: 'Kirim Penolakan',
        cancelButtonText: 'Batal',
        confirmButtonColor: '#dc2626',
        inputValidator: v => (!str(v) ? 'Keterangan / alasan penolakan wajib diisi!' : null)
      });
      if (!res.isConfirmed) return;
      alasan = str(res.value);
    } else {
      alasan = str(prompt('Masukkan alasan penolakan / pembatalan persetujuan:'));
      if (!alasan) return;
    }

    try {
      const db = getDB();
      const cols = getCols();
      await db.collection(cols.PENGAJUAN).doc(req._id).set({
        status: 'ditolak',
        alasanPenolakan: alasan,
        ditolakOleh: state.sekolah.namaAdmin || 'Admin',
        ditolakAtMs: Date.now()
      }, { merge: true });

      await notifToast('info', 'Pengajuan Ditolak', 'Keterangan penolakan telah dikirimkan ke halaman profil pemohon.');
      await loadProfilPro();
    } catch (err) {
      notifToast('error', 'Gagal Menolak', err.message || String(err));
    }
  }

  async function hapusRiwayatTolakAdminProfil(reqId) {
    try {
      await hapusDokumenPengajuanBesertaBukti(getDB(), reqId);
      await loadProfilPro();
    } catch (err) {
      notifToast('error', 'Gagal Menghapus', err.message || String(err));
    }
  }

  // ==========================================================================
  // 9. LIGHTBOX, BUILDER DOKUMEN A4, CETAK, UNDUH PDF (ANTI KOSONG) & EXCEL
  // ==========================================================================
  function tutupLightboxProfil() {
    const el = document.getElementById('pp-lightbox-overlay');
    if (el) el.remove();
  }

  function bukaLightboxProfil(src, caption) {
    if (!safeImgSrc(src)) return;
    tutupLightboxProfil();
    const div = document.createElement('div');
    div.id = 'pp-lightbox-overlay';
    div.className = 'pp-lightbox';
    div.onclick = tutupLightboxProfil;
    div.innerHTML = `
      <div class="pp-lightbox-inner" onclick="event.stopPropagation()">
        <img src="${safeImgSrc(src)}" alt="Preview">
        <div class="text-white fw-semibold small mt-2">${escHtml(caption || 'Preview Gambar')}</div>
        <button type="button" class="btn btn-light btn-sm rounded-pill px-4 mt-2 fw-bold" onclick="tutupLightboxProfil()">Tutup</button>
      </div>
    `;
    document.body.appendChild(div);
  }

  function bangunKontenDokumenProfil() {
    const sek = state.sekolah;
    const labelKs = formatLabelKepalaSekolah(sek.statusKepalaSekolah);
    const isAdmin = state.user.roleKey === 'admin';
    let judul = '';
    let fotoUrl = '';
    let sectionsHtml = '';
    let namaPemilik = '';
    let idPemilik = '';

    if (isAdmin) {
      judul = 'BIODATA PROFIL SEKOLAH & ADMINISTRATOR';
      fotoUrl = safeImgSrc(sek.fotoAdmin);
      namaPemilik = sek.namaAdmin || 'Administrator';
      idPemilik = `NIP. ${sek.nipAdmin || '-'}`;
      const usiaAdm = hitungUsiaRealTime(sek.tanggalLahirAdmin);
      sectionsHtml = `
        <h4>A. Informasi Satuan Pendidikan &amp; Administrator</h4>
        <table class="kv-tbl">
          <tr><td class="lbl">Nama Sekolah</td><td>${escHtml(sek.namaSekolah)}</td></tr>
          <tr><td class="lbl">Tahun Pelajaran / Semester</td><td>${escHtml(sek.tahunPelajaran)} / ${escHtml(sek.semester)}</td></tr>
          <tr><td class="lbl">${escHtml(labelKs)}</td><td>${escHtml(sek.namaKepalaSekolah)} (NIP. ${escHtml(sek.nipKepalaSekolah)})</td></tr>
          <tr><td class="lbl">Nama Administrator</td><td>${escHtml(sek.namaAdmin)}</td></tr>
          <tr><td class="lbl">NIP Administrator</td><td>${escHtml(sek.nipAdmin)}</td></tr>
          ${usiaAdm ? `<tr><td class="lbl">Usia Saat Ini</td><td>${escHtml(usiaAdm.singkat)}</td></tr>` : ''}
        </table>
      `;
    } else {
      const doc = state.originalDoc;
      const schema = getSchemaAktif(state.user.roleKey);
      const isPegawai = state.user.roleKey !== 'siswa';
      judul = `BIODATA PROFIL ${state.user.roleLabel.toUpperCase()}`;
      fotoUrl = safeImgSrc(doc.foto);
      namaPemilik = str(doc.nama) || state.user.nama;
      idPemilik = state.user.roleKey === 'siswa'
        ? `NISN. ${str(doc.nisn) || '-'}`
        : `NIP. ${str(doc.nip) || '-'}`;
      const usia = hitungUsiaRealTime(doc.tanggalLahir);
      const bup = isPegawai ? hitungBUPPegawai(doc.tanggalLahir, state.user.roleKey) : null;

      // Ringkasan singkat Usia & BUP di atas dokumen cetak/PDF
      const ringkasMeta = `
        <div class="meta-bar">
          <span><strong>Usia Saat Ini:</strong> ${usia ? escHtml(usia.singkat) : '-'}</span>
          ${isPegawai ? `<span><strong>BUP (${getBupUsiaBatas(state.user.roleKey)} Thn):</strong> ${bup ? escHtml(`${bup.tampil} (${bup.sisaTeks})`) : '-'}</span>` : ''}
        </div>
      `;

      sectionsHtml = ringkasMeta + schema.map(tab => {
        let part = `<h4>${escHtml(tab.label)}</h4>`;
        if (tab.fields && tab.fields.length) {
          part += '<table class="kv-tbl">';
          tab.fields.forEach(f => {
            if (f.type === 'section') {
              part += `<tr><td colspan="2" class="subsec">${escHtml(f.label)}</td></tr>`;
              return;
            }
            let v = str(doc[f.key]);
            if (f.type === 'date' && v) v = formatTglIndo(v);
            part += `<tr><td class="lbl">${escHtml(f.label)}</td><td>${escHtml(v || '-')}</td></tr>`;
          });
          part += '</table>';
        }
        if (tab.arrayKey && tab.columns) {
          const arr = Array.isArray(doc[tab.arrayKey]) ? doc[tab.arrayKey] : [];
          part += `<table class="arr-tbl"><thead><tr><th style="width:24px;">No</th>${tab.columns.map(c => `<th>${escHtml(c.label)}</th>`).join('')}</tr></thead><tbody>`;
          if (arr.length) {
            arr.forEach((row, i) => {
              part += `<tr><td style="text-align:center;">${i + 1}</td>${tab.columns.map(c => {
                const cv = c.type === 'date' && str(row[c.key]) ? formatTglIndo(row[c.key]) : (str(row[c.key]) || '-');
                return `<td>${escHtml(cv)}</td>`;
              }).join('')}</tr>`;
            });
          } else {
            part += `<tr><td colspan="${tab.columns.length + 1}" style="text-align:center;color:#64748b;">Tidak ada data</td></tr>`;
          }
          part += '</tbody></table>';
        }
        return part;
      }).join('');
    }

    const innerBody = `
      <div class="kop">
        <div class="kop-txt">
          <h2>${escHtml(judul)}</h2>
          <div class="sub"><strong>${escHtml(sek.namaSekolah)}</strong></div>
          <div class="sub">Tahun Pelajaran ${escHtml(sek.tahunPelajaran)} &bull; Semester ${escHtml(sek.semester)} &bull; Dicetak: ${escHtml(formatWaktuLengkap())}</div>
        </div>
        ${fotoUrl ? `<img class="pasfoto" src="${fotoUrl}" alt="Foto" crossorigin="anonymous">` : ''}
      </div>
      ${sectionsHtml}
      <div class="ttd">
        <div class="ttd-col">
          <div>Mengetahui,</div>
          <div style="font-weight:700;">${escHtml(labelKs)}</div>
          <div style="height:52px;"></div>
          <div style="font-weight:700; text-decoration:underline;">${escHtml(sek.namaKepalaSekolah)}</div>
          <div>NIP. ${escHtml(sek.nipKepalaSekolah)}</div>
        </div>
        <div class="ttd-col">
          <div>Pemilik Profil,</div>
          <div style="font-weight:700;">${escHtml(state.user.roleLabel)}</div>
          <div style="height:52px;"></div>
          <div style="font-weight:700; text-decoration:underline;">${escHtml(namaPemilik)}</div>
          <div>${escHtml(idPemilik)}</div>
        </div>
      </div>
    `;

    const cssDokumen = `
      .pp-doc-paper { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; font-size: 10.5px; line-height: 1.35; background: #ffffff; }
      .pp-doc-paper * { box-sizing: border-box; }
      .pp-doc-paper .kop { display: flex; justify-content: space-between; align-items: center; border-bottom: 2.5px solid #0f172a; padding-bottom: 10px; margin-bottom: 12px; gap: 12px; }
      .pp-doc-paper .kop-txt h2 { margin: 0; font-size: 15px; text-transform: uppercase; color: #0f172a; }
      .pp-doc-paper .kop-txt .sub { font-size: 10.5px; color: #475569; margin-top: 3px; }
      .pp-doc-paper .pasfoto { width: 72px; height: 96px; border: 1.5px solid #334155; object-fit: cover; border-radius: 6px; flex-shrink: 0; }
      .pp-doc-paper .meta-bar { display: flex; flex-wrap: wrap; gap: 16px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 10px; margin-bottom: 10px; font-size: 10.5px; }
      .pp-doc-paper h4 { background: #f1f5f9; border-left: 4px solid #1d4ed8; padding: 5px 9px; margin: 11px 0 5px; font-size: 11px; color: #0f172a; }
      .pp-doc-paper table { width: 100%; border-collapse: collapse; margin-bottom: 7px; table-layout: auto; }
      .pp-doc-paper th, .pp-doc-paper td { border: 1px solid #cbd5e1; padding: 4px 6px; vertical-align: top; word-break: break-word; }
      .pp-doc-paper table.kv-tbl td.lbl { width: 32%; background: #f8fafc; font-weight: 700; color: #334155; }
      .pp-doc-paper table.kv-tbl td.subsec { background: #eff6ff; font-weight: 700; color: #1d4ed8; }
      .pp-doc-paper table.arr-tbl { font-size: 9px; }
      .pp-doc-paper table.arr-tbl th { background: #1e293b; color: #ffffff; text-align: center; font-weight: 700; }
      .pp-doc-paper .ttd { margin-top: 22px; display: flex; justify-content: space-between; page-break-inside: avoid; }
      .pp-doc-paper .ttd-col { width: 44%; font-size: 10.5px; }
    `;

    return { judul, namaPemilik, innerBody, cssDokumen };
  }

  function cetakProfilPro() {
    const dok = bangunKontenDokumenProfil();
    const win = window.open('', '_blank', 'width=960,height=760');
    if (!win) return notifToast('warning', 'Popup Diblokir', 'Izinkan popup browser untuk mencetak profil.');

    win.document.write(`
      <!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>${escHtml(dok.judul)}</title>
      <style>
        @page { size: A4 portrait; margin: 12mm; }
        body { margin: 0; padding: 0; background: #ffffff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        ${dok.cssDokumen}
      </style></head><body>
        <div class="pp-doc-paper">${dok.innerBody}</div>
      </body></html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 350);
  }

  // UNDUH PDF ANTI HALAMAN KOSONG (VISIBLE STAGE + SLICE PER HALAMAN A4)
  async function unduhPdfProfilPro() {
    const dok = bangunKontenDokumenProfil();
    const tgl = new Date().toISOString().slice(0, 10);
    const cleanNama = (str(dok.namaPemilik) || 'Profil').replace(/[^a-zA-Z0-9_-]+/g, '_');
    const filename = `Profil_${cleanNama}_${tgl}.pdf`;

    if (typeof Swal !== 'undefined') {
      Swal.fire({
        title: 'Menyiapkan PDF...',
        text: 'Sedang merender seluruh halaman biodata profil.',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });
    }

    let overlay = null;
    try {
      // Pastikan html2canvas & jsPDF tersedia (muat otomatis bila belum ada di halaman)
      if (typeof global.html2canvas === 'undefined') {
        await loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
      }
      if (!((global.jspdf && global.jspdf.jsPDF) || global.jsPDF)) {
        await loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      }

      const h2c = global.html2canvas;
      const JsPdfCtor = (global.jspdf && global.jspdf.jsPDF) || global.jsPDF;
      if (typeof h2c !== 'function' || typeof JsPdfCtor !== 'function') {
        throw new Error('Library PDF tidak tersedia.');
      }

      // Render pada overlay VISIBLE (tidak di luar viewport & tidak opacity:0 -> DIJAMIN tidak kosong!)
      overlay = document.createElement('div');
      overlay.id = 'pp-pdf-render-stage';
      overlay.style.cssText = [
        'position:fixed', 'top:0', 'left:0', 'width:100vw', 'height:100vh',
        'background:rgba(15,23,42,0.55)', 'z-index:9998', 'overflow:auto',
        'padding:16px', 'display:flex', 'justify-content:center', 'align-items:flex-start'
      ].join(';');

      const styleTag = document.createElement('style');
      styleTag.textContent = dok.cssDokumen;
      overlay.appendChild(styleTag);

      const paper = document.createElement('div');
      paper.className = 'pp-doc-paper';
      paper.style.cssText = 'width:794px; padding:28px 32px; background:#ffffff; box-shadow:0 12px 30px rgba(0,0,0,0.25);';
      paper.innerHTML = dok.innerBody;
      overlay.appendChild(paper);
      document.body.appendChild(overlay);

      // Tunggu semua gambar selesai dimuat
      const imgs = Array.from(paper.querySelectorAll('img'));
      await Promise.all(imgs.map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise(res => { img.onload = res; img.onerror = res; });
      }));

      // Tunggu browser selesai paint penuh
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 180))));

      const canvas = await h2c(paper, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        scrollX: 0,
        scrollY: 0,
        x: 0,
        y: 0,
        width: paper.offsetWidth,
        height: paper.scrollHeight,
        windowWidth: paper.offsetWidth + 80
      });

      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        throw new Error('Kanvas PDF kosong.');
      }

      // Slice kanvas per halaman A4 secara presisi (210mm x 297mm, margin 10mm)
      const pdf = new JsPdfCtor({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const marginMm = 10;
      const contentWidthMm = 210 - marginMm * 2;  // 190mm
      const contentHeightMm = 297 - marginMm * 2; // 277mm

      const pxPerMm = canvas.width / contentWidthMm;
      const pageHeightPx = Math.floor(contentHeightMm * pxPerMm);

      let offsetY = 0;
      let pageNum = 0;
      while (offsetY < canvas.height) {
        const sliceH = Math.min(pageHeightPx, canvas.height - offsetY);
        if (sliceH <= 4) break;

        const sliceCanvas = document.createElement('canvas');
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = sliceH;
        const sCtx = sliceCanvas.getContext('2d');
        sCtx.fillStyle = '#ffffff';
        sCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
        sCtx.drawImage(canvas, 0, offsetY, canvas.width, sliceH, 0, 0, canvas.width, sliceH);

        if (pageNum > 0) pdf.addPage();
        const sliceHeightMm = sliceH / pxPerMm;
        pdf.addImage(sliceCanvas.toDataURL('image/jpeg', 0.94), 'JPEG', marginMm, marginMm, contentWidthMm, sliceHeightMm);

        offsetY += sliceH;
        pageNum++;
      }

      pdf.save(filename);
      if (typeof Swal !== 'undefined') Swal.close();
    } catch (err) {
      console.error('[unduhPdfProfilPro]', err);
      if (typeof Swal !== 'undefined') Swal.close();
      await notifToast('warning', 'Beralih ke Mode Cetak PDF', 'Gagal membuat file PDF langsung (' + (err.message || err) + '). Silakan pilih "Save as PDF" pada jendela cetak.');
      cetakProfilPro();
    } finally {
      if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }
  }

  function unduhExcelProfilPro() {
    if (typeof XLSX === 'undefined') {
      return notifToast('error', 'Library Belum Siap', 'SheetJS (XLSX) belum dimuat pada halaman.');
    }
    const wb = XLSX.utils.book_new();
    const sek = state.sekolah;
    const tgl = new Date().toISOString().slice(0, 10);

    if (state.user.roleKey === 'admin') {
      const aoa = [
        ['PROFIL SEKOLAH & ADMINISTRATOR'],
        [`Dicetak: ${formatWaktuLengkap()}`],
        [],
        ['Keterangan', 'Isian'],
        ['Nama Sekolah', sek.namaSekolah],
        ['Tahun Pelajaran', sek.tahunPelajaran],
        ['Semester', sek.semester],
        ['Status Kepala Sekolah', formatLabelKepalaSekolah(sek.statusKepalaSekolah)],
        ['Nama Kepala Sekolah', sek.namaKepalaSekolah],
        ['NIP Kepala Sekolah', sek.nipKepalaSekolah],
        ['Nama Admin', sek.namaAdmin],
        ['NIP Admin', sek.nipAdmin]
      ];
      const ws = XLSX.utils.aoa_to_sheet(aoa);
      ws['!cols'] = [{ wch: 28 }, { wch: 45 }];
      XLSX.utils.book_append_sheet(wb, ws, 'Profil_Admin');
      XLSX.writeFile(wb, `Profil_Admin_Sekolah_${tgl}.xlsx`);
      return;
    }

    const doc = state.originalDoc;
    const schema = getSchemaAktif(state.user.roleKey);
    const usia = hitungUsiaRealTime(doc.tanggalLahir);
    const isPegawai = state.user.roleKey !== 'siswa';
    const bup = isPegawai ? hitungBUPPegawai(doc.tanggalLahir, state.user.roleKey) : null;

    const bioAoa = [
      [`BIODATA PROFIL ${state.user.roleLabel.toUpperCase()}`],
      [`${sek.namaSekolah} | TP ${sek.tahunPelajaran} (${sek.semester})`],
      ['Usia Saat Ini', usia ? usia.singkat : '-']
    ];
    if (isPegawai) {
      bioAoa.push([`BUP (${getBupUsiaBatas(state.user.roleKey)} Thn)`, bup ? `${bup.tampil} (${bup.sisaTeks})` : '-']);
    }
    bioAoa.push([]);

    const extraSheets = [];
    schema.forEach(tab => {
      if (tab.fields && tab.fields.length) {
        bioAoa.push([tab.label.toUpperCase(), '']);
        tab.fields.forEach(f => {
          if (f.type === 'section') {
            bioAoa.push([`--- ${f.label} ---`, '']);
            return;
          }
          let v = str(doc[f.key]);
          if (f.type === 'date' && v) v = formatTglIndo(v);
          bioAoa.push([f.label, v || '-']);
        });
        bioAoa.push([]);
      }
      if (tab.arrayKey && tab.columns) {
        const arr = Array.isArray(doc[tab.arrayKey]) ? doc[tab.arrayKey] : [];
        const arrAoa = [
          [tab.label.toUpperCase()],
          [],
          ['No'].concat(tab.columns.map(c => c.label))
        ];
        arr.forEach((row, idx) => {
          arrAoa.push([idx + 1].concat(tab.columns.map(c => {
            const v = str(row[c.key]);
            return (c.type === 'date' && v) ? formatTglIndo(v) : (v || '-');
          })));
        });
        const wsArr = XLSX.utils.aoa_to_sheet(arrAoa);
        wsArr['!cols'] = [{ wch: 5 }].concat(tab.columns.map(() => ({ wch: 22 })));
        extraSheets.push({ name: (tab.sheetName || tab.id).slice(0, 31), ws: wsArr });
      }
    });

    const wsBio = XLSX.utils.aoa_to_sheet(bioAoa);
    wsBio['!cols'] = [{ wch: 32 }, { wch: 48 }];
    XLSX.utils.book_append_sheet(wb, wsBio, 'Biodata_Utama');
    extraSheets.forEach(sh => XLSX.utils.book_append_sheet(wb, sh.ws, sh.name));

    const cleanNama = (str(doc.nama) || 'Profil').replace(/[^a-zA-Z0-9_-]+/g, '_');
    XLSX.writeFile(wb, `Profil_${cleanNama}_${tgl}.xlsx`);
  }

  // ==========================================================================
  // 10. ENTRY POINT UTAMA (LOAD PROFIL)
  // ==========================================================================
  async function loadProfilPro() {
    injectStylesProfil();
    bindGlobalCloseDropdown();
    if (typeof global.sembunyikanSemuaHalaman === 'function') {
      global.sembunyikanSemuaHalaman();
    }
    const page = getPageProfilEl();
    if (!page) return;
    page.style.display = 'block';

    const titleEl = document.getElementById('page-title');
    if (titleEl) titleEl.innerText = 'Profil';

    page.innerHTML = `<div class="text-center py-5 text-muted"><div class="spinner-border text-primary mb-2"></div><div class="small fw-semibold">Memuat Halaman Profil...</div></div>`;

    const db = getDB();
    if (!db) {
      page.innerHTML = `<div class="alert alert-danger rounded-4">Koneksi Cloud Firestore belum siap.</div>`;
      return;
    }

    try {
      state.user = deteksiUserAktif();
      state.sekolah = await ambilPengaturanSekolah(db);
      state.isEditMode = false;
      state.evidenceList = [];
      state.catatanPengaju = '';

      if (state.user.roleKey === 'admin') {
        state.adminRequests = await ambilSemuaPengajuanAdmin(db);
        renderHalamanProfilAdmin(page);
      } else {
        const found = await cariDokumenProfilUser(db, state.user, state.sekolah);
        state.targetCollection = found.collection;
        state.targetDocId = found.docId;
        state.originalDoc = found.doc;
        state.draftDoc = deepClone(found.doc);
        state.activeRequest = await ambilPengajuanUser(db, found.collection, found.docId);
        renderHalamanProfilUser(page);
      }
    } catch (err) {
      console.error('[loadProfilPro]', err);
      page.innerHTML = `<div class="alert alert-danger rounded-4">Gagal memuat halaman profil: ${escHtml(err.message || err)}</div>`;
    }
  }

  // Expose fungsi global
  global.loadProfil = loadProfilPro;
  global.loadProfile = loadProfilPro;
  global.loadProfilPro = loadProfilPro;
  global.muatProfil = loadProfilPro;
  global.renderProfil = loadProfilPro;
  global.refreshProfilPro = loadProfilPro;

  global.pilihTabProfilPro = pilihTabProfilPro;
  global.mulaiEditProfilPro = mulaiEditProfilPro;
  global.batalEditProfilPro = batalEditProfilPro;
  global.ubahDraftFieldProfil = ubahDraftFieldProfil;
  global.tambahBarisArrayProfil = tambahBarisArrayProfil;
  global.ubahBarisArrayProfil = ubahBarisArrayProfil;
  global.ubahSkemaPekerjaanProfil = ubahSkemaPekerjaanProfil;
  global.ubahGolPekerjaanProfil = ubahGolPekerjaanProfil;
  global.hapusBarisArrayProfil = hapusBarisArrayProfil;
  global.handleEditFotoProfil = handleEditFotoProfil;
  global.handleUploadBuktiDukungProfil = handleUploadBuktiDukungProfil;
  global.hapusBuktiDukungProfil = hapusBuktiDukungProfil;
  global.ubahKetBuktiDukungProfil = ubahKetBuktiDukungProfil;
  global.ubahCatatanPengajuProfil = ubahCatatanPengajuProfil;
  global.simpanLangsungProfilPro = simpanLangsungProfilPro;
  global.kirimPengajuanPerubahanProfil = kirimPengajuanPerubahanProfil;
  global.batalkanPengajuanUserProfil = batalkanPengajuanUserProfil;

  global.pilihTabAdminProfil = pilihTabAdminProfil;
  global.filterPersetujuanAdminProfil = filterPersetujuanAdminProfil;
  global.stateTglAdminBerubah = stateTglAdminBerubah;
  global.handleEditFotoAdminProfil = handleEditFotoAdminProfil;
  global.simpanProfilAdminSekolah = simpanProfilAdminSekolah;
  global.setujuiPengajuanAdminProfil = setujuiPengajuanAdminProfil;
  global.tolakPengajuanAdminProfil = tolakPengajuanAdminProfil;
  global.hapusRiwayatTolakAdminProfil = hapusRiwayatTolakAdminProfil;

  global.bukaLightboxProfil = bukaLightboxProfil;
  global.tutupLightboxProfil = tutupLightboxProfil;
  global.toggleMenuUnduhProfil = toggleMenuUnduhProfil;
  global.tutupMenuUnduhProfil = tutupMenuUnduhProfil;
  global.cetakProfilPro = cetakProfilPro;
  global.unduhPdfProfilPro = unduhPdfProfilPro;
  global.unduhExcelProfilPro = unduhExcelProfilPro;

})(window);



/**
 * ============================================================================
 * SI IPIN - MODUL MANAJEMEN DATA GURU PRO (CLOUD FIRESTORE)
 * Fitur Lengkap:
 * - Tabel Modern (13 Kolom) + Kartu Statistik + Filter/Pencarian DataTables
 * - Modal Form 9 Tab Scrollable (tanpa placeholder contoh):
 *   1. Identitas & Alamat (+ NPWP, NUPTK, No. Seri Karpeg)
 *   2. Kepegawaian & Penggajian (TMT SK Berkala, Tahun Sertifikasi, Masa Kerja Realtime & BUP 60 Thn)
 *   3. Riwayat Pendidikan (Dinamis)
 *   4. Riwayat Pekerjaan (Dinamis + Golongan PNS/PPPK Otomatis & Lainnya)
 *   5. Riwayat Prestasi (Dinamis)
 *   6. Riwayat Penghargaan (Dinamis)
 *   7. Riwayat Hasil Karya (Dinamis + Tanggal Publikasi Kondisional)
 *   8. Riwayat Diklat, Seminar, Workshop atau Bimtek (Dinamis)
 *   9. Data Keluarga (Suami/Istri + Orang Tua Pegawai + Data Anak Dinamis + NIK Anak)
 * - Lihat Profil Lengkap Elegan + Cetak Profil (A4 Landscape)
 * - Template Excel 8 Sheet (Pilihan Kosongan / Terisi Data Guru)
 * - Impor Excel Cerdas (Update otomatis jika Kode Guru, NIP, dan NIK sama)
 * - Hapus Permanen dari Aplikasi & Cloud Firestore (termasuk akun login)
 * ============================================================================
 */
(function (global) {
  'use strict';

  const NAMA_BULAN = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const STATUS_STANDAR = ['PNS', 'PPPK', 'THL'];

  const TINGKAT_PENDIDIKAN_OPTS = [
    'SD', 'MI', 'SMP', 'MTs', 'SMA', 'SMK', 'MA',
    'D1', 'D2', 'D3', 'D4', 'S1', 'S2', 'S3', 'Profesi', 'Lainnya'
  ];

  const TINGKAT_PRESTASI_OPTS = [
    'Sekolah', 'Kecamatan', 'Kabupaten', 'Provinsi', 'Nasional', 'Internasional', 'Lainnya'
  ];

  const GOLONGAN_PNS = [
    { gol: 'I/a', pangkat: 'Juru Muda' },
    { gol: 'I/b', pangkat: 'Juru Muda Tingkat I' },
    { gol: 'I/c', pangkat: 'Juru' },
    { gol: 'I/d', pangkat: 'Juru Tingkat I' },
    { gol: 'II/a', pangkat: 'Pengatur Muda' },
    { gol: 'II/b', pangkat: 'Pengatur Muda Tingkat I' },
    { gol: 'II/c', pangkat: 'Pengatur' },
    { gol: 'II/d', pangkat: 'Pengatur Tingkat I' },
    { gol: 'III/a', pangkat: 'Penata Muda' },
    { gol: 'III/b', pangkat: 'Penata Muda Tingkat I' },
    { gol: 'III/c', pangkat: 'Penata' },
    { gol: 'III/d', pangkat: 'Penata Tingkat I' },
    { gol: 'IV/a', pangkat: 'Pembina' },
    { gol: 'IV/b', pangkat: 'Pembina Tingkat I' },
    { gol: 'IV/c', pangkat: 'Pembina Utama Muda' },
    { gol: 'IV/d', pangkat: 'Pembina Utama Madya' },
    { gol: 'IV/e', pangkat: 'Pembina Utama' }
  ];

  const GOLONGAN_PPPK = [
    { gol: 'I', pangkat: 'Golongan I' },
    { gol: 'II', pangkat: 'Golongan II' },
    { gol: 'III', pangkat: 'Golongan III' },
    { gol: 'IV', pangkat: 'Golongan IV' },
    { gol: 'V', pangkat: 'Golongan V' },
    { gol: 'VI', pangkat: 'Golongan VI' },
    { gol: 'VII', pangkat: 'Golongan VII' },
    { gol: 'VIII', pangkat: 'Golongan VIII' },
    { gol: 'IX', pangkat: 'Golongan IX' },
    { gol: 'X', pangkat: 'Golongan X' },
    { gol: 'XI', pangkat: 'Golongan XI' },
    { gol: 'XII', pangkat: 'Golongan XII' },
    { gol: 'XIII', pangkat: 'Golongan XIII' },
    { gol: 'XIV', pangkat: 'Golongan XIV' },
    { gol: 'XV', pangkat: 'Golongan XV' },
    { gol: 'XVI', pangkat: 'Golongan XVI' },
    { gol: 'XVII', pangkat: 'Golongan XVII' }
  ];

  const MAP_PANGKAT_PNS = {};
  GOLONGAN_PNS.forEach(x => { MAP_PANGKAT_PNS[x.gol] = x.pangkat; });

  const MAP_PANGKAT_PPPK = {};
  GOLONGAN_PPPK.forEach(x => { MAP_PANGKAT_PPPK[x.gol] = x.pangkat; });

  let guruCache = [];
  let guruById = {};
  let importedParsedData = [];
  let importedPresentSheets = {};
  let uiInitialized = false;

  // ==========================================================================
  // 1. HELPER UMUM, FORMATTER & PERHITUNGAN OTOMATIS
  // ==========================================================================
  function getDB() {
    if (global.SIIPIN_DB) return global.SIIPIN_DB;
    if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) {
      return firebase.firestore();
    }
    return null;
  }

  function getCol() {
    return global.SIIPIN_COL || { GURU: 'guru', AKUN: 'akun' };
  }

  function str(v) {
    return (v === undefined || v === null) ? '' : String(v).trim();
  }

  function normId(v) {
    const s = str(v).replace(/\s+/g, '').toLowerCase();
    return (!s || s === '-') ? '' : s;
  }

  function normHeader(v) {
    return str(v).toLowerCase().replace(/\s+/g, ' ');
  }

  function escHtml(text) {
    return str(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function numInt(v) {
    const n = parseInt(String(v || '').replace(/[^\d-]/g, ''), 10);
    return isNaN(n) ? 0 : n;
  }

  function formatTanggalIndo(iso) {
    const s = str(iso);
    if (!s) return '-';
    const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (!m) return s;
    const bln = NAMA_BULAN[parseInt(m[2], 10) - 1];
    return bln ? `${parseInt(m[3], 10)} ${bln} ${m[1]}` : s;
  }

  function formatRupiah(val) {
    const s = str(val);
    if (!s) return '-';
    const angka = parseInt(s.replace(/[^\d]/g, ''), 10);
    if (isNaN(angka)) return s;
    return 'Rp ' + angka.toLocaleString('id-ID');
  }

  function parseExcelDate(val) {
    if (!val && val !== 0) return '';
    if (val instanceof Date && !isNaN(val.getTime())) {
      const y = val.getFullYear();
      const m = String(val.getMonth() + 1).padStart(2, '0');
      const d = String(val.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    if (typeof val === 'number' && val > 20000 && val < 80000) {
      const utcDays = Math.floor(val - 25569);
      const dt = new Date(utcDays * 86400 * 1000);
      const y = dt.getUTCFullYear();
      const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
      const d = String(dt.getUTCDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    const s = str(val);
    if (/^\d{4}-\d{1,2}-\d{1,2}/.test(s)) {
      const p = s.slice(0, 10).split('-');
      return `${p[0]}-${p[1].padStart(2, '0')}-${p[2].padStart(2, '0')}`;
    }
    const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (dmy) {
      return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
    }
    return s;
  }

  // Hitung Masa Kerja Keseluruhan REALTIME: (Hari Ini - TMT Capeg) + Masa Kerja CPNS
  function hitungMasaKerjaKeseluruhan(tmtCapeg, mkCpnsThn, mkCpnsBln) {
    let totalBulan = 0;
    const s = str(tmtCapeg);
    const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) {
      const capeg = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
      const now = new Date();
      let diffBulan = (now.getFullYear() - capeg.getFullYear()) * 12 + (now.getMonth() - capeg.getMonth());
      if (now.getDate() < capeg.getDate()) diffBulan -= 1;
      if (diffBulan > 0) totalBulan += diffBulan;
    }
    totalBulan += Math.max(0, numInt(mkCpnsThn)) * 12 + Math.max(0, numInt(mkCpnsBln));
    if (totalBulan < 0) totalBulan = 0;
    return {
      tahun: Math.floor(totalBulan / 12),
      bulan: totalBulan % 12
    };
  }

  // Hitung Batas Usia Pensiun (BUP) Guru = 60 Tahun (Bulan, Tahun)
  function hitungBUPGuru(tglLahir) {
    const s = str(tglLahir);
    const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (!m) return { bulan: '', tahun: '' };
    const thn = parseInt(m[1], 10);
    const blnIdx = parseInt(m[2], 10) - 1;
    if (blnIdx < 0 || blnIdx > 11) return { bulan: '', tahun: '' };
    return {
      bulan: NAMA_BULAN[blnIdx],
      tahun: String(thn + 60)
    };
  }

  function inferKategoriGolongan(gol, kategori) {
    const k = str(kategori).toUpperCase();
    if (k === 'PNS' || k === 'PPPK') return k;
    if (k === 'LAINNYA') return 'Lainnya';
    const g = str(gol);
    if (!g) return 'PNS';
    if (MAP_PANGKAT_PNS[g]) return 'PNS';
    if (MAP_PANGKAT_PPPK[g]) return 'PPPK';
    return 'Lainnya';
  }

  function showModalById(id) {
    const el = document.getElementById(id);
    if (!el) return;
    if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
      bootstrap.Modal.getOrCreateInstance(el).show();
    } else if (typeof $ !== 'undefined' && $.fn.modal) {
      $(el).modal('show');
    }
  }

  function hideModalById(id) {
    const el = document.getElementById(id);
    if (!el) return;
    if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
      const inst = bootstrap.Modal.getInstance(el);
      if (inst) inst.hide();
    } else if (typeof $ !== 'undefined' && $.fn.modal) {
      $(el).modal('hide');
    }
  }

  function getInitials(nama) {
    const parts = str(nama).split(/\s+/).filter(Boolean);
    if (!parts.length) return 'GR';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function safeImgSrc(v) {
    const s = str(v);
    if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(s)) return s;
    if (/^https?:\/\/[^\s"'<>]+$/i.test(s)) return s;
    return '';
  }

  function renderAvatarContent(foto, nama) {
    const src = safeImgSrc(foto);
    if (src) {
      return `<img src="${escHtml(src)}" alt="${escHtml(nama || 'Foto Profil')}">`;
    }
    return escHtml(getInitials(nama));
  }

  function compressImageTo3x4DataUrl(file, targetW = 300, targetH = 400, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const isImgType = file && file.type && file.type.startsWith('image/');
      const isImgExt = file && /\.(jpe?g|png|webp)$/i.test(file.name || '');
      if (!file || (!isImgType && !isImgExt)) {
        return reject(new Error('File harus berupa gambar (JPG/PNG/WEBP).'));
      }
      if (file.size > 5 * 1024 * 1024) {
        return reject(new Error('Ukuran gambar maksimal 5 MB.'));
      }
      const reader = new FileReader();
      reader.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
          if (!img.width || !img.height) {
            return reject(new Error('Dimensi gambar tidak valid.'));
          }
          const targetRatio = targetW / targetH;
          const srcRatio = img.width / img.height;
          let sx = 0, sy = 0, sw = img.width, sh = img.height;

          if (srcRatio > targetRatio) {
            sw = img.height * targetRatio;
            sx = (img.width - sw) / 2;
          } else if (srcRatio < targetRatio) {
            sh = img.width / targetRatio;
            sy = (img.height - sh) * 0.15;
          }

          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);

          let dataUrl = canvas.toDataURL('image/jpeg', quality);
          if (dataUrl.length > 180000) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.62);
          }
          resolve(dataUrl);
        };
        img.onerror = () => reject(new Error('Gagal membaca file gambar.'));
        img.src = ev.target.result;
      };
      reader.onerror = () => reject(new Error('Gagal memuat file gambar.'));
      reader.readAsDataURL(file);
    });
  }

  function setFotoPreviewGuru(fotoVal) {
    const src = safeImgSrc(fotoVal);
    const hidden = document.getElementById('guru-foto-data');
    const preview = document.getElementById('guru-foto-preview');
    const btnHapus = document.getElementById('btn-guru-hapus-foto');
    const inpFile = document.getElementById('guru-foto-input');

    if (hidden) hidden.value = src;
    if (inpFile && !src) inpFile.value = '';
    if (preview) {
      preview.innerHTML = src
        ? `<img src="${escHtml(src)}" alt="Preview Foto Guru">`
        : '<i class="fas fa-user fa-2x text-secondary opacity-50"></i>';
    }
    if (btnHapus) btnHapus.classList.toggle('d-none', !src);
  }

  function renderStatusBadge(status) {
    const s = str(status) || '-';
    const up = s.toUpperCase();
    let cls = 'guru-badge-other';
    if (up === 'PNS') cls = 'guru-badge-pns';
    else if (up === 'PPPK') cls = 'guru-badge-pppk';
    else if (up === 'THL') cls = 'guru-badge-thl';
    return `<span class="guru-badge ${cls}">${escHtml(s)}</span>`;
  }

  function susunAlamatLengkap(d) {
    const bagian = [];
    if (str(d.dusun)) bagian.push('Dusun ' + str(d.dusun));
    const rtRw = [str(d.rt) ? 'RT ' + str(d.rt) : '', str(d.rw) ? 'RW ' + str(d.rw) : ''].filter(Boolean).join('/');
    if (rtRw) bagian.push(rtRw);
    if (str(d.desa)) bagian.push('Desa ' + str(d.desa));
    if (str(d.kecamatan)) bagian.push('Kec. ' + str(d.kecamatan));
    if (str(d.kabupaten)) bagian.push('Kab. ' + str(d.kabupaten));
    return bagian.length ? bagian.join(', ') : '-';
  }

  function buildSelectOptions(optionsList, selectedVal) {
    const sel = str(selectedVal);
    let found = false;
    let html = '<option value="">-- Pilih --</option>';
    optionsList.forEach(opt => {
      const isSel = opt === sel;
      if (isSel) found = true;
      html += `<option value="${escHtml(opt)}" ${isSel ? 'selected' : ''}>${escHtml(opt)}</option>`;
    });
    if (sel && !found) {
      html += `<option value="${escHtml(sel)}" selected>${escHtml(sel)}</option>`;
    }
    return html;
  }

  function buildGolonganOptions(kategori, selectedGol) {
    const sel = str(selectedGol);
    const list = kategori === 'PPPK' ? GOLONGAN_PPPK : GOLONGAN_PNS;
    let found = false;
    let html = '<option value="">-- Pilih Golongan --</option>';
    list.forEach(item => {
      const isSel = item.gol === sel;
      if (isSel) found = true;
      const label = kategori === 'PPPK' ? `Golongan ${item.gol}` : `${item.gol} - ${item.pangkat}`;
      html += `<option value="${escHtml(item.gol)}" ${isSel ? 'selected' : ''}>${escHtml(label)}</option>`;
    });
    if (sel && !found) {
      html += `<option value="${escHtml(sel)}" selected>${escHtml(sel)}</option>`;
    }
    return html;
  }

  // Pencocokan guru eksisting saat Impor Excel
  function cariGuruEksisting(incoming, existingList) {
    const k = normId(incoming.kodeGuru || incoming.kode);
    const n = normId(incoming.nip);
    const nik = normId(incoming.nik);

    if (!k && !n && !nik) return null;

    // 1. Prioritas utama: Kode Guru, NIP, dan NIK ketiga-tiganya cocok persis
    if (k && n && nik) {
      const exact3 = existingList.find(g =>
        normId(g.kodeGuru || g.kode) === k &&
        normId(g.nip) === n &&
        normId(g.nik) === nik
      );
      if (exact3) return { doc: exact3, alasan: 'Kode Guru, NIP & NIK sama' };
    }

    // 2. NIP & NIK sama (termasuk bila Kode Guru berubah atau kosong)
    if (n && nik) {
      const matchNipNik = existingList.find(g =>
        normId(g.nip) === n && normId(g.nik) === nik
      );
      if (matchNipNik) return { doc: matchNipNik, alasan: 'NIP & NIK sama' };
    }

    // 3. Kode Guru & NIK sama (kasus guru non-ASN / THL tanpa NIP)
    if (k && nik) {
      const matchKodeNik = existingList.find(g =>
        normId(g.kodeGuru || g.kode) === k && normId(g.nik) === nik
      );
      if (matchKodeNik) return { doc: matchKodeNik, alasan: 'Kode Guru & NIK sama' };
    }

    // 4. Kode Guru & NIP sama
    if (k && n) {
      const matchKodeNip = existingList.find(g =>
        normId(g.kodeGuru || g.kode) === k && normId(g.nip) === n
      );
      if (matchKodeNip) return { doc: matchKodeNip, alasan: 'Kode Guru & NIP sama' };
    }

    // 5. NIP unik sama
    if (n) {
      const matchNip = existingList.find(g => normId(g.nip) === n);
      if (matchNip) return { doc: matchNip, alasan: 'NIP sama' };
    }

    // 6. NIK unik sama
    if (nik) {
      const matchNik = existingList.find(g => normId(g.nik) === nik);
      if (matchNik) return { doc: matchNik, alasan: 'NIK sama' };
    }

    // 7. Kode Guru sama (hanya jika NIP/NIK tidak bentrok dengan guru lain)
    if (k) {
      const matchKode = existingList.find(g => {
        if (normId(g.kodeGuru || g.kode) !== k) return false;
        const gNip = normId(g.nip);
        const gNik = normId(g.nik);
        const nipConflict = n && gNip && n !== gNip;
        const nikConflict = nik && gNik && nik !== gNik;
        return !nipConflict && !nikConflict;
      });
      if (matchKode) return { doc: matchKode, alasan: 'Kode Guru sama' };
    }

    return null;
  }

  function buildGuruLookupMaps(rowsList) {
    const byAll = {};
    const byNip = {};
    const byNik = {};
    const byKode = {};
    const byNama = {};

    rowsList.forEach(item => {
      const k = normId(item.kodeGuru || item.kode);
      const n = normId(item.nip);
      const nik = normId(item.nik);
      const nm = str(item.nama).toLowerCase();

      if (k && n && nik) byAll[`${k}|${n}|${nik}`] = item;
      if (n) byNip[n] = item;
      if (nik) byNik[nik] = item;
      if (k) byKode[k] = item;
      if (nm) byNama[nm] = item;
    });

    return { byAll, byNip, byNik, byKode, byNama };
  }

  function pushToMatchedGuru(maps, rowKode, rowNip, rowNik, rowNama, fieldName, objData) {
    const k = normId(rowKode);
    const n = normId(rowNip);
    const nik = normId(rowNik);
    const nm = str(rowNama).toLowerCase();

    let target = null;
    if (k && n && nik && maps.byAll[`${k}|${n}|${nik}`]) {
      target = maps.byAll[`${k}|${n}|${nik}`];
    } else if (n && maps.byNip[n]) {
      target = maps.byNip[n];
    } else if (nik && maps.byNik[nik]) {
      target = maps.byNik[nik];
    } else if (k && maps.byKode[k]) {
      target = maps.byKode[k];
    } else if (nm && maps.byNama[nm]) {
      target = maps.byNama[nm];
    }

    if (target) {
      if (!Array.isArray(target[fieldName])) target[fieldName] = [];
      target[fieldName].push(objData);
    }
  }

  // ==========================================================================
  // 2. INJEKSI CSS MODERN, TAMPILAN HALAMAN & 3 MODAL ELEGAN (SCROLL FIX!)
  // ==========================================================================
  function injectStyles() {
    if (document.getElementById('siipin-guru-pro-style')) return;
    const style = document.createElement('style');
    style.id = 'siipin-guru-pro-style';
    style.textContent = `
      .guru-hero {
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #2563eb 100%);
        color: #fff;
        border-radius: 18px;
        padding: 22px 26px;
        box-shadow: 0 12px 30px rgba(30, 58, 138, 0.22);
      }
      .guru-hero-icon {
        width: 52px; height: 52px; border-radius: 14px;
        background: rgba(255,255,255,0.16);
        backdrop-filter: blur(6px);
        display: flex; align-items: center; justify-content: center;
        font-size: 1.4rem;
      }
      .guru-stat-card {
        background: #fff;
        border: 1px solid #e2e8f0;
        border-radius: 14px;
        padding: 14px 18px;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
        transition: transform .18s ease, box-shadow .18s ease;
      }
      .guru-stat-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
      }
      .guru-stat-label { font-size: .78rem; text-transform: uppercase; letter-spacing: .04em; color: #64748b; font-weight: 600; }
      .guru-stat-value { font-size: 1.55rem; font-weight: 800; color: #0f172a; line-height: 1.2; }
      .guru-table-card {
        background: #fff;
        border: 1px solid #e2e8f0;
        border-radius: 18px;
        padding: 20px;
        box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
      }
      #tabelGuru { border-collapse: separate !important; border-spacing: 0; font-size: 0.875rem; }
      #tabelGuru thead th {
        background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%) !important;
        color: #f8fafc !important;
        font-weight: 600;
        font-size: 0.78rem;
        letter-spacing: .03em;
        text-transform: uppercase;
        padding: 13px 12px !important;
        border: none !important;
        vertical-align: middle;
      }
      #tabelGuru thead th:first-child { border-top-left-radius: 12px; }
      #tabelGuru thead th:last-child { border-top-right-radius: 12px; }
      #tabelGuru tbody td {
        padding: 12px 12px !important;
        vertical-align: middle;
        border-color: #f1f5f9 !important;
        color: #1e293b;
      }
      #tabelGuru tbody tr:hover td { background-color: #f8fafc !important; }
      .kode-guru-pill {
        display: inline-flex; align-items: center; justify-content: center;
        min-width: 34px; height: 30px; padding: 0 10px;
        border-radius: 999px;
        background: #eff6ff; color: #1d4ed8;
        font-weight: 800; font-size: .82rem;
        border: 1px solid #bfdbfe;
      }
      .guru-badge {
        display: inline-block; padding: 4px 10px; border-radius: 999px;
        font-size: .74rem; font-weight: 700; letter-spacing: .02em;
      }
      .guru-badge-pns { background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
      .guru-badge-pppk { background: #dbeafe; color: #1d4ed8; border: 1px solid #bfdbfe; }
      .guru-badge-thl { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }
      .guru-badge-other { background: #f3e8ff; color: #7e22ce; border: 1px solid #e9d5ff; }
      .guru-aksi-btn {
        width: 32px; height: 32px; padding: 0;
        display: inline-flex; align-items: center; justify-content: center;
        border-radius: 9px; border: none; transition: all .15s ease;
      }
      .guru-aksi-btn:hover { transform: translateY(-1px); filter: brightness(0.95); }
      .guru-btn-view { background: #e0f2fe; color: #0369a1; }
      .guru-btn-edit { background: #fef3c7; color: #b45309; }
      .guru-btn-del  { background: #fee2e2; color: #b91c1c; }

      /* Modal Elegan + FIX SCROLL DI DALAM FORM */
      .guru-modal .modal-content {
        border: none; border-radius: 20px; overflow: hidden;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28);
      }
      .guru-modal .modal-dialog-scrollable .modal-content {
        max-height: calc(100vh - 2rem);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .guru-modal .modal-dialog-scrollable form {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-height: 0;
        overflow: hidden;
      }
      .guru-modal .modal-dialog-scrollable .modal-body {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
      }
      .guru-modal .modal-header,
      .guru-modal .modal-footer {
        flex-shrink: 0;
      }
      .guru-modal .modal-header {
        background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%);
        color: #fff; border-bottom: none; padding: 16px 24px;
      }
      .guru-modal .btn-close { filter: invert(1) grayscale(100%) brightness(200%); }

      .guru-nav-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .guru-nav-pills .nav-link {
        border-radius: 10px;
        font-weight: 600;
        font-size: .79rem;
        color: #334155;
        padding: 7px 12px;
        background: #f1f5f9;
        border: 1px solid #e2e8f0;
        transition: all .15s ease;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .guru-nav-pills .nav-link:hover { background: #e2e8f0; }
      .guru-nav-pills .nav-link.active {
        background: linear-gradient(135deg, #1e40af, #2563eb);
        color: #fff;
        border-color: #1e40af;
        box-shadow: 0 5px 14px rgba(37, 99, 235, 0.25);
      }
      .tab-count-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 19px;
        height: 19px;
        padding: 0 5px;
        border-radius: 999px;
        font-size: .68rem;
        font-weight: 800;
        background: rgba(15, 23, 42, 0.12);
        color: inherit;
      }
      .guru-nav-pills .nav-link.active .tab-count-badge {
        background: rgba(255, 255, 255, 0.28);
        color: #fff;
      }

      .guru-section-box {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 14px;
        padding: 16px 18px;
        margin-bottom: 16px;
      }
      .guru-section-title {
        font-size: .82rem; font-weight: 800; text-transform: uppercase;
        letter-spacing: .05em; color: #1e3a8a;
        margin-bottom: 12px; padding-bottom: 8px;
        border-bottom: 1px dashed #cbd5e1;
        display: flex; align-items: center; gap: 8px;
      }
      .guru-sub-divider {
        font-size: .74rem; font-weight: 800; text-transform: uppercase;
        letter-spacing: .05em; color: #475569;
        margin-top: 10px; margin-bottom: 4px;
        padding-top: 8px; border-top: 1px dashed #cbd5e1;
      }
      .guru-form-label {
        font-size: .79rem; font-weight: 600; color: #334155; margin-bottom: 4px;
      }
      .guru-modal .form-control, .guru-modal .form-select {
        border-radius: 10px; border: 1px solid #cbd5e1;
        font-size: .87rem; padding: 7px 11px;
      }
      .guru-modal .form-control-sm, .guru-modal .form-select-sm {
        font-size: .82rem; padding: 6px 10px;
      }
      .guru-modal .form-control:focus, .guru-modal .form-select:focus {
        border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
      }
      .guru-auto-field {
        background: #eff6ff !important;
        border-color: #93c5fd !important;
        color: #1e3a8a !important;
        font-weight: 700;
      }
      .dyn-item-card {
        background: #fff;
        border: 1px solid #cbd5e1;
        border-left: 4px solid #2563eb;
        border-radius: 12px;
        padding: 14px 16px;
        margin-bottom: 12px;
        box-shadow: 0 4px 10px rgba(15, 23, 42, 0.04);
      }
      .dyn-item-card.accent-indigo { border-left-color: #4f46e5; }
      .dyn-item-card.accent-teal   { border-left-color: #0d9488; }
      .dyn-item-card.accent-amber  { border-left-color: #d97706; }
      .dyn-item-card.accent-rose   { border-left-color: #e11d48; }
      .dyn-item-card.accent-violet { border-left-color: #7c3aed; }
      .dyn-item-card.accent-emerald{ border-left-color: #059669; }
      .dyn-empty-info {
        background: #fff;
        border: 1px dashed #cbd5e1;
        border-radius: 10px;
        padding: 18px;
        text-align: center;
        color: #64748b;
        font-size: .85rem;
      }

      /* Profil Elegan */
      .profil-banner {
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #0284c7 100%);
        color: #fff; padding: 22px 24px; border-radius: 16px;
        position: relative; overflow: hidden;
      }
      .profil-avatar {
        width: 75px; height: 100px; aspect-ratio: 3 / 4;
        border-radius: 50%;
        background: rgba(255,255,255,0.18); border: 2px solid rgba(255,255,255,0.6);
        display: flex; align-items: center; justify-content: center;
        font-size: 1.65rem; font-weight: 800; color: #fff;
        flex-shrink: 0; overflow: hidden;
      }
      .profil-avatar img {
        width: 100%; height: 100%;
        object-fit: cover; object-position: center top; display: block;
      }
      .foto-preview-box {
        width: 90px; height: 120px; aspect-ratio: 3 / 4;
        border-radius: 50%;
        background: #e2e8f0; border: 2px dashed #94a3b8;
        display: flex; align-items: center; justify-content: center;
        overflow: hidden; flex-shrink: 0;
      }
      .foto-preview-box img {
        width: 100%; height: 100%;
        object-fit: cover; object-position: center top; display: block;
      }
      .profil-info-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
        gap: 10px;
      }
      .profil-info-item {
        background: #fff; border: 1px solid #e2e8f0; border-radius: 11px;
        padding: 9px 13px;
      }
      .profil-info-item .k { font-size: .71rem; color: #64748b; text-transform: uppercase; font-weight: 700; letter-spacing: .03em; }
      .profil-info-item .v { font-size: .88rem; color: #0f172a; font-weight: 600; margin-top: 2px; word-break: break-word; }
      .profil-sub-table thead th {
        background: #e2e8f0; color: #0f172a; font-size: .74rem;
        text-transform: uppercase; letter-spacing: .02em; font-weight: 700;
        vertical-align: middle; white-space: nowrap;
      }
      .profil-sub-table tbody td { font-size: .8rem; vertical-align: middle; }

      /* Impor Dropzone */
      .impor-dropzone {
        border: 2px dashed #93c5fd; border-radius: 16px;
        background: #f8fafc; padding: 26px 20px; text-align: center;
        transition: all .2s ease; cursor: pointer;
      }
      .impor-dropzone:hover { background: #eff6ff; border-color: #2563eb; }
      .badge-impor-update { background: #dbeafe; color: #1d4ed8; border: 1px solid #93c5fd; font-weight: 700; }
      .badge-impor-baru   { background: #dcfce7; color: #15803d; border: 1px solid #86efac; font-weight: 700; }
    `;
    document.head.appendChild(style);
  }

  function upgradePageGuruUI() {
    const page = document.getElementById('page-guru');
    if (!page || page.dataset.upgraded === 'true') return;
    page.dataset.upgraded = 'true';

    page.innerHTML = `
      <div class="guru-hero mb-3">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div class="d-flex align-items-center gap-3">
            <div class="guru-hero-icon"><i class="fas fa-chalkboard-teacher"></i></div>
            <div>
              <h4 class="fw-bold mb-1">Manajemen Data Guru</h4>
              <div class="small" style="opacity:.88;">Basis data kepegawaian, riwayat karir, prestasi, karya, diklat &amp; keluarga terintegrasi Cloud Firestore</div>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-light btn-sm rounded-pill px-3 fw-semibold text-primary" onclick="downloadTemplateGuru()">
              <i class="fas fa-file-download me-1"></i> Template Excel
            </button>
            <button type="button" class="btn btn-success btn-sm rounded-pill px-3 fw-semibold" onclick="bukaModalImpor()">
              <i class="fas fa-file-excel me-1"></i> Impor Excel
            </button>
            <button type="button" class="btn btn-warning btn-sm rounded-pill px-3 fw-bold text-dark" onclick="bukaModalGuru()">
              <i class="fas fa-user-plus me-1"></i> Tambah Guru
            </button>
          </div>
        </div>
      </div>

      <div class="row g-3 mb-3">
        <div class="col-6 col-md-3">
          <div class="guru-stat-card">
            <div class="guru-stat-label">Total Guru</div>
            <div class="guru-stat-value" id="stat-guru-total">0</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="guru-stat-card">
            <div class="guru-stat-label">Status PNS</div>
            <div class="guru-stat-value text-success" id="stat-guru-pns">0</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="guru-stat-card">
            <div class="guru-stat-label">Status PPPK</div>
            <div class="guru-stat-value text-primary" id="stat-guru-pppk">0</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="guru-stat-card">
            <div class="guru-stat-label">THL / Lainnya</div>
            <div class="guru-stat-value text-warning" id="stat-guru-lain">0</div>
          </div>
        </div>
      </div>

      <div class="guru-table-card">
        <div class="table-responsive">
          <table id="tabelGuru" class="table table-hover align-middle text-nowrap" style="width:100%">
            <thead>
              <tr>
                <th>No</th>
                <th>Kode Guru</th>
                <th>Nama Lengkap</th>
                <th>NIP</th>
                <th>NIK</th>
                <th>Pangkat</th>
                <th>Golru</th>
                <th>TMT Pangkat Terakhir</th>
                <th>Jabatan</th>
                <th>Email</th>
                <th>No HP</th>
                <th>Status</th>
                <th class="text-center">Aksi</th>
              </tr>
            </thead>
            <tbody id="body-tabel-guru"></tbody>
          </table>
        </div>
      </div>
    `;
  }

  function injectModals() {
    if (document.getElementById('modalGuruPro')) return;

    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <!-- 1. MODAL TAMBAH / EDIT DATA GURU (9 TAB) -->
      <div class="modal fade guru-modal" id="modalGuruPro" tabindex="-1" aria-hidden="true" data-bs-backdrop="static">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <div>
                <h5 class="modal-title fw-bold mb-0" id="modalGuruProTitle"><i class="fas fa-user-tie me-2"></i>Tambah Data Guru</h5>
                <small style="opacity:.85;">Lengkapi identitas, kepegawaian, riwayat pendidikan, pekerjaan, prestasi, penghargaan, karya, diklat &amp; keluarga</small>
              </div>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
            </div>

            <form id="formGuruPro" autocomplete="off" novalidate>
              <input type="hidden" id="guru-doc-id">
              <input type="hidden" id="guru-nip-lama">

              <div class="modal-body p-4">
                <ul class="nav nav-pills guru-nav-pills mb-4" id="guruFormTabs" role="tablist">
                  <li class="nav-item" role="presentation">
                    <button class="nav-link active" id="tab-identitas-btn" data-bs-toggle="pill" data-bs-target="#tab-guru-identitas" type="button" role="tab">
                      <i class="fas fa-id-card"></i> 1. Identitas &amp; Alamat
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="tab-kepegawaian-btn" data-bs-toggle="pill" data-bs-target="#tab-guru-kepegawaian" type="button" role="tab">
                      <i class="fas fa-briefcase"></i> 2. Kepegawaian
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="tab-pendidikan-btn" data-bs-toggle="pill" data-bs-target="#tab-guru-pendidikan" type="button" role="tab">
                      <i class="fas fa-graduation-cap"></i> 3. Riwayat Pendidikan <span class="tab-count-badge" id="badge-cnt-pendidikan">0</span>
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="tab-pekerjaan-btn" data-bs-toggle="pill" data-bs-target="#tab-guru-pekerjaan" type="button" role="tab">
                      <i class="fas fa-building"></i> 4. Riwayat Pekerjaan <span class="tab-count-badge" id="badge-cnt-pekerjaan">0</span>
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="tab-prestasi-btn" data-bs-toggle="pill" data-bs-target="#tab-guru-prestasi" type="button" role="tab">
                      <i class="fas fa-trophy"></i> 5. Riwayat Prestasi <span class="tab-count-badge" id="badge-cnt-prestasi">0</span>
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="tab-penghargaan-btn" data-bs-toggle="pill" data-bs-target="#tab-guru-penghargaan" type="button" role="tab">
                      <i class="fas fa-medal"></i> 6. Riwayat Penghargaan <span class="tab-count-badge" id="badge-cnt-penghargaan">0</span>
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="tab-karya-btn" data-bs-toggle="pill" data-bs-target="#tab-guru-karya" type="button" role="tab">
                      <i class="fas fa-book-open"></i> 7. Hasil Karya <span class="tab-count-badge" id="badge-cnt-karya">0</span>
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="tab-diklat-btn" data-bs-toggle="pill" data-bs-target="#tab-guru-diklat" type="button" role="tab">
                      <i class="fas fa-chalkboard"></i> 8. Diklat / Seminar <span class="tab-count-badge" id="badge-cnt-diklat">0</span>
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="tab-keluarga-btn" data-bs-toggle="pill" data-bs-target="#tab-guru-keluarga" type="button" role="tab">
                      <i class="fas fa-users"></i> 9. Data Keluarga <span class="tab-count-badge" id="badge-cnt-anak">0</span>
                    </button>
                  </li>
                </ul>

                <div class="tab-content">
                  <!-- TAB 1: IDENTITAS & ALAMAT -->
                  <div class="tab-pane fade show active" id="tab-guru-identitas" role="tabpanel">
                    <div class="guru-section-box">
                      <div class="guru-section-title"><i class="fas fa-user"></i> Identitas Utama</div>
                      <div class="d-flex flex-wrap align-items-center gap-3 mb-3 pb-3" style="border-bottom:1px dashed #cbd5e1;">
                        <div class="foto-preview-box" id="guru-foto-preview">
                          <i class="fas fa-user fa-2x text-secondary opacity-50"></i>
                        </div>
                        <div>
                          <label class="guru-form-label d-block mb-1">Foto Profil (Rasio 3×4)</label>
                          <input type="hidden" id="guru-foto-data">
                          <input type="file" id="guru-foto-input" accept="image/jpeg,image/png,image/webp" class="d-none">
                          <div class="d-flex flex-wrap gap-2">
                            <button type="button" class="btn btn-outline-primary btn-sm rounded-pill px-3" onclick="document.getElementById('guru-foto-input').click()">
                              <i class="fas fa-camera me-1"></i> Pilih Foto
                            </button>
                            <button type="button" class="btn btn-outline-danger btn-sm rounded-pill px-3 d-none" id="btn-guru-hapus-foto">
                              <i class="fas fa-trash-alt me-1"></i> Hapus Foto
                            </button>
                          </div>
                          <div class="form-text mt-1">Format JPG/PNG/WEBP (maks. 5 MB), otomatis dipotong rasio 3:4.</div>
                        </div>
                      </div>
                      <div class="row g-3">
                        <div class="col-md-2">
                          <label class="guru-form-label">Kode Guru <span class="text-danger">*</span></label>
                          <input type="text" class="form-control" id="guru-kode" required>
                        </div>
                        <div class="col-md-5">
                          <label class="guru-form-label">Nama Lengkap <span class="text-danger">*</span></label>
                          <input type="text" class="form-control" id="guru-nama" required>
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Jenis Kelamin</label>
                          <select class="form-select" id="guru-jk">
                            <option value="">-- Pilih --</option>
                            <option value="L">Laki-laki</option>
                            <option value="P">Perempuan</option>
                          </select>
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Agama</label>
                          <select class="form-select" id="guru-agama">
                            <option value="">-- Pilih --</option>
                            <option value="Islam">Islam</option>
                            <option value="Kristen">Kristen</option>
                            <option value="Katolik">Katolik</option>
                            <option value="Hindu">Hindu</option>
                            <option value="Buddha">Buddha</option>
                            <option value="Konghucu">Konghucu</option>
                          </select>
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">NIP</label>
                          <input type="text" class="form-control" id="guru-nip">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">NIK</label>
                          <input type="text" class="form-control" id="guru-nik">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">NPWP</label>
                          <input type="text" class="form-control" id="guru-npwp">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">NUPTK</label>
                          <input type="text" class="form-control" id="guru-nuptk">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">No. Seri Karpeg</label>
                          <input type="text" class="form-control" id="guru-no-seri-karpeg">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Tempat Lahir</label>
                          <input type="text" class="form-control" id="guru-tempat-lahir">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Tanggal Lahir</label>
                          <input type="date" class="form-control" id="guru-tgl-lahir">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Kebangsaan</label>
                          <input type="text" class="form-control" id="guru-kebangsaan">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">Email</label>
                          <input type="email" class="form-control" id="guru-email">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">No HP</label>
                          <input type="text" class="form-control" id="guru-nohp">
                        </div>
                      </div>
                    </div>

                    <div class="guru-section-box mb-0">
                      <div class="guru-section-title"><i class="fas fa-map-marker-alt"></i> Alamat Tempat Tinggal</div>
                      <div class="row g-3">
                        <div class="col-md-4">
                          <label class="guru-form-label">Dusun</label>
                          <input type="text" class="form-control" id="guru-dusun">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">RT</label>
                          <input type="text" class="form-control" id="guru-rt">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">RW</label>
                          <input type="text" class="form-control" id="guru-rw">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Desa</label>
                          <input type="text" class="form-control" id="guru-desa">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">Kecamatan</label>
                          <input type="text" class="form-control" id="guru-kecamatan">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">Kabupaten</label>
                          <input type="text" class="form-control" id="guru-kabupaten">
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 2: KEPEGAWAIAN & PENGGAJIAN -->
                  <div class="tab-pane fade" id="tab-guru-kepegawaian" role="tabpanel">
                    <div class="guru-section-box">
                      <div class="guru-section-title"><i class="fas fa-award"></i> Pangkat, Jabatan &amp; Status</div>
                      <div class="row g-3">
                        <div class="col-md-3">
                          <label class="guru-form-label">Pangkat</label>
                          <input type="text" class="form-control" id="guru-pangkat">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Golru</label>
                          <input type="text" class="form-control" id="guru-golru">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">TMT Pangkat Terakhir</label>
                          <input type="date" class="form-control" id="guru-tmt-pangkat">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Jabatan</label>
                          <input type="text" class="form-control" id="guru-jabatan">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Status Kepegawaian</label>
                          <select class="form-select" id="guru-status-select">
                            <option value="">-- Pilih --</option>
                            <option value="PNS">PNS</option>
                            <option value="PPPK">PPPK</option>
                            <option value="THL">THL</option>
                            <option value="Lainnya">Lainnya (Tulis Sendiri)</option>
                          </select>
                        </div>
                        <div class="col-md-4 d-none" id="wrap-guru-status-lainnya">
                          <label class="guru-form-label">Tulis Status Lainnya</label>
                          <input type="text" class="form-control" id="guru-status-lainnya">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">TMT Capeg</label>
                          <input type="date" class="form-control" id="guru-tmt-capeg">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">TMT SK Berkala Terakhir</label>
                          <input type="date" class="form-control" id="guru-tmt-berkala">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">Tahun Sertifikasi</label>
                          <input type="number" min="1980" max="2100" class="form-control" id="guru-tahun-sertifikasi">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">SK Terakhir Yang Dimiliki</label>
                          <input type="text" class="form-control" id="guru-sk-terakhir">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">Digaji Menurut (PP/SK)</label>
                          <input type="text" class="form-control" id="guru-digaji-menurut">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Gaji Pokok</label>
                          <input type="number" min="0" class="form-control" id="guru-gaji-pokok">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Besarnya Penghasilan</label>
                          <input type="number" min="0" class="form-control" id="guru-penghasilan">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Tanggungan Keluarga</label>
                          <input type="text" class="form-control" id="guru-tanggungan">
                        </div>
                      </div>
                    </div>

                    <div class="guru-section-box mb-0">
                      <div class="guru-section-title"><i class="fas fa-clock"></i> Masa Kerja &amp; Batas Usia Pensiun (Otomatis)</div>
                      <div class="row g-3">
                        <div class="col-md-3">
                          <label class="guru-form-label">Masa Kerja Golongan (Tahun)</label>
                          <input type="number" min="0" class="form-control" id="guru-mkg-tahun">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Masa Kerja Golongan (Bulan)</label>
                          <input type="number" min="0" max="11" class="form-control" id="guru-mkg-bulan">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Masa Kerja CPNS (Tahun)</label>
                          <input type="number" min="0" class="form-control" id="guru-mkcpns-tahun">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Masa Kerja CPNS (Bulan)</label>
                          <input type="number" min="0" max="11" class="form-control" id="guru-mkcpns-bulan">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Masa Kerja Keseluruhan (Tahun)</label>
                          <input type="text" class="form-control guru-auto-field" id="guru-mktotal-tahun" readonly>
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Masa Kerja Keseluruhan (Bulan)</label>
                          <input type="text" class="form-control guru-auto-field" id="guru-mktotal-bulan" readonly>
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Batas Usia Pensiun (Bulan)</label>
                          <input type="text" class="form-control guru-auto-field" id="guru-bup-bulan" readonly>
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Batas Usia Pensiun (Tahun)</label>
                          <input type="text" class="form-control guru-auto-field" id="guru-bup-tahun" readonly>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 3: RIWAYAT PENDIDIKAN -->
                  <div class="tab-pane fade" id="tab-guru-pendidikan" role="tabpanel">
                    <div class="guru-section-box mb-0">
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2" style="border-bottom:1px dashed #cbd5e1;">
                        <div class="fw-bold text-uppercase small text-primary"><i class="fas fa-graduation-cap me-1"></i> Riwayat Pendidikan</div>
                        <button type="button" class="btn btn-primary btn-sm rounded-pill px-3" id="btn-tambah-pendidikan">
                          <i class="fas fa-plus me-1"></i> Tambah Pendidikan
                        </button>
                      </div>
                      <div id="container-riwayat-pendidikan">
                        <div class="dyn-empty-info" id="empty-pendidikan-info">Belum ada riwayat pendidikan. Klik "Tambah Pendidikan" untuk menambahkan.</div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 4: RIWAYAT PEKERJAAN -->
                  <div class="tab-pane fade" id="tab-guru-pekerjaan" role="tabpanel">
                    <div class="guru-section-box mb-0">
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2" style="border-bottom:1px dashed #cbd5e1;">
                        <div class="fw-bold text-uppercase small text-primary"><i class="fas fa-building me-1"></i> Riwayat Pekerjaan / Kepangkatan</div>
                        <button type="button" class="btn btn-primary btn-sm rounded-pill px-3" id="btn-tambah-pekerjaan">
                          <i class="fas fa-plus me-1"></i> Tambah Pekerjaan
                        </button>
                      </div>
                      <div id="container-riwayat-pekerjaan">
                        <div class="dyn-empty-info" id="empty-pekerjaan-info">Belum ada riwayat pekerjaan. Klik "Tambah Pekerjaan" untuk menambahkan.</div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 5: RIWAYAT PRESTASI -->
                  <div class="tab-pane fade" id="tab-guru-prestasi" role="tabpanel">
                    <div class="guru-section-box mb-0">
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2" style="border-bottom:1px dashed #cbd5e1;">
                        <div class="fw-bold text-uppercase small text-primary"><i class="fas fa-trophy me-1"></i> Riwayat Prestasi</div>
                        <button type="button" class="btn btn-primary btn-sm rounded-pill px-3" id="btn-tambah-prestasi">
                          <i class="fas fa-plus me-1"></i> Tambah Prestasi
                        </button>
                      </div>
                      <div id="container-riwayat-prestasi">
                        <div class="dyn-empty-info" id="empty-prestasi-info">Belum ada riwayat prestasi. Klik "Tambah Prestasi" untuk menambahkan.</div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 6: RIWAYAT PENGHARGAAN -->
                  <div class="tab-pane fade" id="tab-guru-penghargaan" role="tabpanel">
                    <div class="guru-section-box mb-0">
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2" style="border-bottom:1px dashed #cbd5e1;">
                        <div class="fw-bold text-uppercase small text-primary"><i class="fas fa-medal me-1"></i> Riwayat Penghargaan</div>
                        <button type="button" class="btn btn-primary btn-sm rounded-pill px-3" id="btn-tambah-penghargaan">
                          <i class="fas fa-plus me-1"></i> Tambah Penghargaan
                        </button>
                      </div>
                      <div id="container-riwayat-penghargaan">
                        <div class="dyn-empty-info" id="empty-penghargaan-info">Belum ada riwayat penghargaan. Klik "Tambah Penghargaan" untuk menambahkan.</div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 7: RIWAYAT HASIL KARYA -->
                  <div class="tab-pane fade" id="tab-guru-karya" role="tabpanel">
                    <div class="guru-section-box mb-0">
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2" style="border-bottom:1px dashed #cbd5e1;">
                        <div class="fw-bold text-uppercase small text-primary"><i class="fas fa-book-open me-1"></i> Riwayat Hasil Karya</div>
                        <button type="button" class="btn btn-primary btn-sm rounded-pill px-3" id="btn-tambah-karya">
                          <i class="fas fa-plus me-1"></i> Tambah Hasil Karya
                        </button>
                      </div>
                      <div id="container-riwayat-karya">
                        <div class="dyn-empty-info" id="empty-karya-info">Belum ada riwayat hasil karya. Klik "Tambah Hasil Karya" untuk menambahkan.</div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 8: RIWAYAT DIKLAT, SEMINAR, WORKSHOP ATAU BIMTEK -->
                  <div class="tab-pane fade" id="tab-guru-diklat" role="tabpanel">
                    <div class="guru-section-box mb-0">
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2" style="border-bottom:1px dashed #cbd5e1;">
                        <div class="fw-bold text-uppercase small text-primary"><i class="fas fa-chalkboard me-1"></i> Riwayat Diklat, Seminar, Workshop atau Bimtek</div>
                        <button type="button" class="btn btn-primary btn-sm rounded-pill px-3" id="btn-tambah-diklat">
                          <i class="fas fa-plus me-1"></i> Tambah Diklat / Seminar
                        </button>
                      </div>
                      <div id="container-riwayat-diklat">
                        <div class="dyn-empty-info" id="empty-diklat-info">Belum ada riwayat diklat, seminar, workshop atau bimtek. Klik "Tambah Diklat / Seminar" untuk menambahkan.</div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 9: DATA KELUARGA -->
                  <div class="tab-pane fade" id="tab-guru-keluarga" role="tabpanel">
                    <div class="guru-section-box">
                      <div class="guru-section-title"><i class="fas fa-ring"></i> Data Suami / Istri</div>
                      <div class="row g-3">
                        <div class="col-md-4">
                          <label class="guru-form-label">Nama Suami / Istri</label>
                          <input type="text" class="form-control" id="pasangan-nama">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Tempat Lahir</label>
                          <input type="text" class="form-control" id="pasangan-tempat">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Tanggal Lahir</label>
                          <input type="date" class="form-control" id="pasangan-tgl">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">NIP / NIK</label>
                          <input type="text" class="form-control" id="pasangan-nipnik">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Pekerjaan</label>
                          <input type="text" class="form-control" id="pasangan-pekerjaan">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Tanggal Perkawinan</label>
                          <input type="date" class="form-control" id="pasangan-tgl-kawin">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Istri / Suami Ke</label>
                          <input type="number" min="1" class="form-control" id="pasangan-ke">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Penghasilan</label>
                          <input type="number" min="0" class="form-control" id="pasangan-penghasilan">
                        </div>
                      </div>
                    </div>

                    <div class="guru-section-box">
                      <div class="guru-section-title"><i class="fas fa-user-friends"></i> Data Orang Tua Pegawai</div>
                      <div class="guru-sub-divider mt-0 pt-0 border-0"><i class="fas fa-male me-1"></i> Data Ayah</div>
                      <div class="row g-3 mb-3">
                        <div class="col-md-3">
                          <label class="guru-form-label">NIK Ayah</label>
                          <input type="text" class="form-control" id="ortu-ayah-nik">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Nama Orang Tua (Ayah)</label>
                          <input type="text" class="form-control" id="ortu-ayah-nama">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Tempat Lahir</label>
                          <input type="text" class="form-control" id="ortu-ayah-tempat">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Tanggal Lahir</label>
                          <input type="date" class="form-control" id="ortu-ayah-tgl">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Status</label>
                          <select class="form-select" id="ortu-ayah-status">
                            <option value="">-- Pilih --</option>
                            <option value="Masih Hidup">Masih Hidup</option>
                            <option value="Meninggal">Meninggal</option>
                          </select>
                        </div>
                      </div>

                      <div class="guru-sub-divider"><i class="fas fa-female me-1"></i> Data Ibu</div>
                      <div class="row g-3">
                        <div class="col-md-3">
                          <label class="guru-form-label">NIK Ibu</label>
                          <input type="text" class="form-control" id="ortu-ibu-nik">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Nama Orang Tua (Ibu)</label>
                          <input type="text" class="form-control" id="ortu-ibu-nama">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Tempat Lahir</label>
                          <input type="text" class="form-control" id="ortu-ibu-tempat">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Tanggal Lahir</label>
                          <input type="date" class="form-control" id="ortu-ibu-tgl">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Status</label>
                          <select class="form-select" id="ortu-ibu-status">
                            <option value="">-- Pilih --</option>
                            <option value="Masih Hidup">Masih Hidup</option>
                            <option value="Meninggal">Meninggal</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div class="guru-section-box mb-0">
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2" style="border-bottom:1px dashed #cbd5e1;">
                        <div class="fw-bold text-uppercase small text-primary"><i class="fas fa-child me-1"></i> Data Anak</div>
                        <button type="button" class="btn btn-primary btn-sm rounded-pill px-3" id="btn-tambah-anak">
                          <i class="fas fa-plus me-1"></i> Tambah Anak
                        </button>
                      </div>
                      <div id="container-data-anak">
                        <div class="dyn-empty-info" id="empty-anak-info">Belum ada data anak. Klik "Tambah Anak" untuk menambahkan.</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="modal-footer bg-light px-4 py-3">
                <button type="button" class="btn btn-outline-secondary rounded-pill px-4" data-bs-dismiss="modal">Batal</button>
                <button type="submit" class="btn btn-primary rounded-pill px-4 fw-semibold btn-simpan-guru-action" id="btn-simpan-guru">
                  <i class="fas fa-save me-1"></i> Simpan Data Guru
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- 2. MODAL LIHAT PROFIL LENGKAP GURU -->
      <div class="modal fade guru-modal" id="modalProfilGuruPro" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold mb-0"><i class="fas fa-id-badge me-2"></i>Profil Lengkap Guru</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
            </div>
            <div class="modal-body p-4" id="body-profil-guru-pro"></div>
            <div class="modal-footer bg-light px-4 py-3">
              <button type="button" class="btn btn-outline-dark rounded-pill px-3" id="btn-cetak-profil-guru">
                <i class="fas fa-print me-1"></i> Cetak Profil
              </button>
              <button type="button" class="btn btn-warning rounded-pill px-3 fw-semibold" id="btn-edit-dari-profil">
                <i class="fas fa-edit me-1"></i> Edit Data
              </button>
              <button type="button" class="btn btn-secondary rounded-pill px-4" data-bs-dismiss="modal">Tutup</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. MODAL IMPOR EXCEL DATA GURU -->
      <div class="modal fade guru-modal" id="modalImporGuruPro" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold mb-0"><i class="fas fa-file-import me-2"></i>Impor Data Guru dari Excel</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
            </div>
            <div class="modal-body p-4">
              <div class="impor-dropzone mb-3" id="impor-dropzone-area">
                <i class="fas fa-file-excel fa-3x text-success mb-2"></i>
                <h6 class="fw-bold mb-1">Pilih File Excel Template SI IPIN (.xlsx)</h6>
                <p class="text-muted small mb-2">Mendukung 8 sheet lengkap (<strong>Data_Guru</strong>, <strong>Riwayat_Pendidikan</strong>, <strong>Riwayat_Pekerjaan</strong>, <strong>Riwayat_Prestasi</strong>, <strong>Riwayat_Penghargaan</strong>, <strong>Riwayat_Hasil_Karya</strong>, <strong>Riwayat_Diklat</strong>, <strong>Data_Anak</strong>).<br>Jika <strong>Kode Guru, NIP, dan NIK</strong> sama dengan data yang sudah ada, data akan otomatis <strong>diperbarui (UPDATE)</strong> tanpa duplikasi.</p>
                <input type="file" id="input-file-impor-guru" accept=".xlsx,.xls" class="d-none">
                <button type="button" class="btn btn-outline-primary btn-sm rounded-pill px-3" onclick="document.getElementById('input-file-impor-guru').click()">
                  <i class="fas fa-folder-open me-1"></i> Pilih File Excel
                </button>
              </div>
              <div id="impor-preview-box" class="d-none">
                <div class="alert alert-info py-2 px-3 small mb-2" id="impor-summary-text"></div>
                <div class="table-responsive" style="max-height:300px;">
                  <table class="table table-sm table-bordered align-middle mb-0 small">
                    <thead class="table-light">
                      <tr>
                        <th>Aksi</th>
                        <th>Kode</th>
                        <th>Nama Lengkap</th>
                        <th>NIP</th>
                        <th>NIK</th>
                        <th>Status</th>
                        <th>Ringkasan Riwayat &amp; Anak</th>
                      </tr>
                    </thead>
                    <tbody id="impor-preview-tbody"></tbody>
                  </table>
                </div>
              </div>
            </div>
            <div class="modal-footer bg-light px-4 py-3">
              <button type="button" class="btn btn-outline-secondary rounded-pill px-4" data-bs-dismiss="modal">Batal</button>
              <button type="button" class="btn btn-success rounded-pill px-4 fw-semibold" id="btn-proses-impor-guru" disabled>
                <i class="fas fa-cloud-upload-alt me-1"></i> Simpan ke Firestore
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper);
    document.querySelectorAll('#formGuruPro .tab-pane').forEach(pane => {
      const bar = document.createElement('div');
      bar.className = 'd-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 pt-3 border-top';
      bar.innerHTML = `
        <small class="text-muted"><i class="fas fa-info-circle me-1"></i>Menyimpan data tanpa menutup form agar dapat lanjut ke tab lain.</small>
        <button type="submit" class="btn btn-primary btn-sm rounded-pill px-4 fw-semibold btn-simpan-guru-action" data-keep-open="true">
          <i class="fas fa-save me-1"></i> Simpan Tab Ini
        </button>
      `;
      pane.appendChild(bar);
    });
    bindModalEvents();
  }

  // ==========================================================================
  // 3. EVENT FORM, HITUNG REALTIME, BADGE JUMLAH & KARTU DINAMIS
  // ==========================================================================
  function updateAutoFieldsInForm() {
    const tmtCapeg = document.getElementById('guru-tmt-capeg').value;
    const mkCpnsThn = document.getElementById('guru-mkcpns-tahun').value;
    const mkCpnsBln = document.getElementById('guru-mkcpns-bulan').value;
    const mk = hitungMasaKerjaKeseluruhan(tmtCapeg, mkCpnsThn, mkCpnsBln);

    document.getElementById('guru-mktotal-tahun').value = tmtCapeg || mkCpnsThn || mkCpnsBln ? mk.tahun : '';
    document.getElementById('guru-mktotal-bulan').value = tmtCapeg || mkCpnsThn || mkCpnsBln ? mk.bulan : '';

    const tglLahir = document.getElementById('guru-tgl-lahir').value;
    const bup = hitungBUPGuru(tglLahir);
    document.getElementById('guru-bup-bulan').value = bup.bulan;
    document.getElementById('guru-bup-tahun').value = bup.tahun;
  }

  function updateStatusLainnyaVisibility() {
    const sel = document.getElementById('guru-status-select');
    const wrap = document.getElementById('wrap-guru-status-lainnya');
    const inp = document.getElementById('guru-status-lainnya');
    if (sel.value === 'Lainnya') {
      wrap.classList.remove('d-none');
      inp.required = true;
    } else {
      wrap.classList.add('d-none');
      inp.required = false;
      inp.value = '';
    }
  }

  function refreshNomorDanBadge(containerId, emptyId, badgeId, labelPrefix) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const cards = container.querySelectorAll('.dyn-item-card');
    const emptyInfo = document.getElementById(emptyId);
    const badge = document.getElementById(badgeId);
    if (emptyInfo) emptyInfo.style.display = cards.length ? 'none' : 'block';
    if (badge) badge.textContent = String(cards.length);
    cards.forEach((c, idx) => {
      const title = c.querySelector('.dyn-nomor-label');
      if (title) title.textContent = `${labelPrefix} #${idx + 1}`;
    });
  }

  function refreshSemuaBadgeForm() {
    refreshNomorDanBadge('container-riwayat-pendidikan', 'empty-pendidikan-info', 'badge-cnt-pendidikan', 'Pendidikan');
    refreshNomorDanBadge('container-riwayat-pekerjaan', 'empty-pekerjaan-info', 'badge-cnt-pekerjaan', 'Pekerjaan');
    refreshNomorDanBadge('container-riwayat-prestasi', 'empty-prestasi-info', 'badge-cnt-prestasi', 'Prestasi');
    refreshNomorDanBadge('container-riwayat-penghargaan', 'empty-penghargaan-info', 'badge-cnt-penghargaan', 'Penghargaan');
    refreshNomorDanBadge('container-riwayat-karya', 'empty-karya-info', 'badge-cnt-karya', 'Hasil Karya');
    refreshNomorDanBadge('container-riwayat-diklat', 'empty-diklat-info', 'badge-cnt-diklat', 'Diklat / Seminar');
    refreshNomorDanBadge('container-data-anak', 'empty-anak-info', 'badge-cnt-anak', 'Anak ke-');
  }

  // --- KARTU 3: RIWAYAT PENDIDIKAN ---
  function tambahKartuPendidikan(data) {
    const d = data || {};
    const container = document.getElementById('container-riwayat-pendidikan');
    const card = document.createElement('div');
    card.className = 'dyn-item-card accent-indigo';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold text-primary small dyn-nomor-label">Pendidikan</span>
        <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 rounded-pill btn-hapus-dyn">
          <i class="fas fa-trash-alt me-1"></i> Hapus
        </button>
      </div>
      <div class="row g-2">
        <div class="col-md-3">
          <label class="guru-form-label">Tingkat Pendidikan</label>
          <select class="form-select form-select-sm pend-tingkat">
            ${buildSelectOptions(TINGKAT_PENDIDIKAN_OPTS, d.tingkat)}
          </select>
        </div>
        <div class="col-md-4">
          <label class="guru-form-label">Jurusan</label>
          <input type="text" class="form-control form-control-sm pend-jurusan" value="${escHtml(d.jurusan)}">
        </div>
        <div class="col-md-5">
          <label class="guru-form-label">Nama Perguruan Tinggi / Sekolah</label>
          <input type="text" class="form-control form-control-sm pend-instansi" value="${escHtml(d.namaSekolah)}">
        </div>
        <div class="col-md-2">
          <label class="guru-form-label">Tahun Mulai</label>
          <input type="number" class="form-control form-control-sm pend-thn-mulai" value="${escHtml(d.tahunMulai)}">
        </div>
        <div class="col-md-2">
          <label class="guru-form-label">Tahun Lulus</label>
          <input type="number" class="form-control form-control-sm pend-thn-lulus" value="${escHtml(d.tahunLulus)}">
        </div>
        <div class="col-md-4">
          <label class="guru-form-label">No Ijazah</label>
          <input type="text" class="form-control form-control-sm pend-no-ijazah" value="${escHtml(d.noIjazah)}">
        </div>
        <div class="col-md-4">
          <label class="guru-form-label">Tempat</label>
          <input type="text" class="form-control form-control-sm pend-tempat" value="${escHtml(d.tempat)}">
        </div>
        <div class="col-md-6">
          <label class="guru-form-label">Pejabat Penandatangan</label>
          <input type="text" class="form-control form-control-sm pend-pejabat" value="${escHtml(d.pejabatPenandatangan)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Gelar Depan</label>
          <input type="text" class="form-control form-control-sm pend-gelar-depan" value="${escHtml(d.gelarDepan)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Gelar Belakang</label>
          <input type="text" class="form-control form-control-sm pend-gelar-belakang" value="${escHtml(d.gelarBelakang)}">
        </div>
      </div>
    `;
    card.querySelector('.btn-hapus-dyn').addEventListener('click', () => {
      card.remove();
      refreshNomorDanBadge('container-riwayat-pendidikan', 'empty-pendidikan-info', 'badge-cnt-pendidikan', 'Pendidikan');
    });
    container.appendChild(card);
    refreshNomorDanBadge('container-riwayat-pendidikan', 'empty-pendidikan-info', 'badge-cnt-pendidikan', 'Pendidikan');
  }

  function ambilPendidikanDariForm() {
    const hasil = [];
    document.querySelectorAll('#container-riwayat-pendidikan .dyn-item-card').forEach(c => {
      const item = {
        tingkat: str(c.querySelector('.pend-tingkat').value),
        jurusan: str(c.querySelector('.pend-jurusan').value),
        namaSekolah: str(c.querySelector('.pend-instansi').value),
        tahunMulai: str(c.querySelector('.pend-thn-mulai').value),
        tahunLulus: str(c.querySelector('.pend-thn-lulus').value),
        noIjazah: str(c.querySelector('.pend-no-ijazah').value),
        tempat: str(c.querySelector('.pend-tempat').value),
        pejabatPenandatangan: str(c.querySelector('.pend-pejabat').value),
        gelarDepan: str(c.querySelector('.pend-gelar-depan').value),
        gelarBelakang: str(c.querySelector('.pend-gelar-belakang').value)
      };
      if (Object.values(item).some(Boolean)) hasil.push(item);
    });
    return hasil;
  }

  // --- KARTU 4: RIWAYAT PEKERJAAN (PANGKAT & GOL PNS/PPPK/LAINNYA OTOMATIS) ---
  function tambahKartuPekerjaan(data) {
    const d = data || {};
    const katAwal = inferKategoriGolongan(d.golongan, d.kategori);
    const container = document.getElementById('container-riwayat-pekerjaan');
    const card = document.createElement('div');
    card.className = 'dyn-item-card accent-teal';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold text-primary small dyn-nomor-label">Pekerjaan</span>
        <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 rounded-pill btn-hapus-dyn">
          <i class="fas fa-trash-alt me-1"></i> Hapus
        </button>
      </div>
      <div class="row g-2">
        <div class="col-md-3">
          <label class="guru-form-label">Skema Golongan</label>
          <select class="form-select form-select-sm pek-kategori">
            <option value="PNS" ${katAwal === 'PNS' ? 'selected' : ''}>PNS (I/a - IV/e)</option>
            <option value="PPPK" ${katAwal === 'PPPK' ? 'selected' : ''}>PPPK (Gol I - XVII)</option>
            <option value="Lainnya" ${katAwal === 'Lainnya' ? 'selected' : ''}>Lainnya (Isi Sendiri)</option>
          </select>
        </div>
        <div class="col-md-3 pek-gol-select-wrap ${katAwal === 'Lainnya' ? 'd-none' : ''}">
          <label class="guru-form-label">Golongan / Ruang</label>
          <select class="form-select form-select-sm pek-gol-select">
            ${katAwal !== 'Lainnya' ? buildGolonganOptions(katAwal, d.golongan) : ''}
          </select>
        </div>
        <div class="col-md-3 pek-gol-custom-wrap ${katAwal === 'Lainnya' ? '' : 'd-none'}">
          <label class="guru-form-label">Golongan (Isi Sendiri)</label>
          <input type="text" class="form-control form-control-sm pek-gol-custom" value="${katAwal === 'Lainnya' ? escHtml(d.golongan) : ''}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Pangkat</label>
          <input type="text" class="form-control form-control-sm pek-pangkat" value="${escHtml(d.pangkat)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Gaji Pokok</label>
          <input type="number" min="0" class="form-control form-control-sm pek-gaji" value="${escHtml(d.gajiPokok)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">TMT Gol Mulai</label>
          <input type="date" class="form-control form-control-sm pek-tmt-mulai" value="${escHtml(d.tmtMulai)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">TMT Gol Selesai</label>
          <input type="date" class="form-control form-control-sm pek-tmt-selesai" value="${escHtml(d.tmtSelesai)}">
        </div>
        <div class="col-md-6">
          <label class="guru-form-label">Unit Kerja</label>
          <input type="text" class="form-control form-control-sm pek-unit-kerja" value="${escHtml(d.unitKerja)}">
        </div>

        <div class="col-12"><div class="guru-sub-divider"><i class="fas fa-file-signature me-1"></i> Pengangkatan</div></div>
        <div class="col-md-4">
          <label class="guru-form-label">Pejabat yang Mengangkat</label>
          <input type="text" class="form-control form-control-sm pek-pejabat" value="${escHtml(d.pejabatMengangkat)}">
        </div>
        <div class="col-md-4">
          <label class="guru-form-label">No SK</label>
          <input type="text" class="form-control form-control-sm pek-no-sk" value="${escHtml(d.noSk)}">
        </div>
        <div class="col-md-4">
          <label class="guru-form-label">Tanggal SK</label>
          <input type="date" class="form-control form-control-sm pek-tgl-sk" value="${escHtml(d.tanggalSk)}">
        </div>
        <div class="col-12">
          <label class="guru-form-label">Keterangan</label>
          <input type="text" class="form-control form-control-sm pek-keterangan" value="${escHtml(d.keterangan)}">
        </div>
      </div>
    `;

    const selKat = card.querySelector('.pek-kategori');
    const wrapSel = card.querySelector('.pek-gol-select-wrap');
    const selGol = card.querySelector('.pek-gol-select');
    const wrapCust = card.querySelector('.pek-gol-custom-wrap');
    const inpCust = card.querySelector('.pek-gol-custom');
    const inpPangkat = card.querySelector('.pek-pangkat');

    selKat.addEventListener('change', () => {
      const kat = selKat.value;
      if (kat === 'Lainnya') {
        wrapSel.classList.add('d-none');
        wrapCust.classList.remove('d-none');
      } else {
        wrapCust.classList.add('d-none');
        wrapSel.classList.remove('d-none');
        selGol.innerHTML = buildGolonganOptions(kat, '');
        inpPangkat.value = '';
      }
    });

    selGol.addEventListener('change', () => {
      const kat = selKat.value;
      const g = selGol.value;
      if (kat === 'PNS' && MAP_PANGKAT_PNS[g]) {
        inpPangkat.value = MAP_PANGKAT_PNS[g];
      } else if (kat === 'PPPK' && MAP_PANGKAT_PPPK[g]) {
        inpPangkat.value = MAP_PANGKAT_PPPK[g];
      }
    });

    card.querySelector('.btn-hapus-dyn').addEventListener('click', () => {
      card.remove();
      refreshNomorDanBadge('container-riwayat-pekerjaan', 'empty-pekerjaan-info', 'badge-cnt-pekerjaan', 'Pekerjaan');
    });

    container.appendChild(card);
    refreshNomorDanBadge('container-riwayat-pekerjaan', 'empty-pekerjaan-info', 'badge-cnt-pekerjaan', 'Pekerjaan');
  }

  function ambilPekerjaanDariForm() {
    const hasil = [];
    document.querySelectorAll('#container-riwayat-pekerjaan .dyn-item-card').forEach(c => {
      const kat = str(c.querySelector('.pek-kategori').value);
      const gol = kat === 'Lainnya'
        ? str(c.querySelector('.pek-gol-custom').value)
        : str(c.querySelector('.pek-gol-select').value);
      const item = {
        kategori: kat,
        pangkat: str(c.querySelector('.pek-pangkat').value),
        golongan: gol,
        tmtMulai: str(c.querySelector('.pek-tmt-mulai').value),
        tmtSelesai: str(c.querySelector('.pek-tmt-selesai').value),
        gajiPokok: str(c.querySelector('.pek-gaji').value),
        pejabatMengangkat: str(c.querySelector('.pek-pejabat').value),
        noSk: str(c.querySelector('.pek-no-sk').value),
        tanggalSk: str(c.querySelector('.pek-tgl-sk').value),
        unitKerja: str(c.querySelector('.pek-unit-kerja').value),
        keterangan: str(c.querySelector('.pek-keterangan').value)
      };
      if (item.pangkat || item.golongan || item.noSk || item.unitKerja || item.tmtMulai) {
        hasil.push(item);
      }
    });
    return hasil;
  }

  // --- KARTU 5: RIWAYAT PRESTASI ---
  function tambahKartuPrestasi(data) {
    const d = data || {};
    const container = document.getElementById('container-riwayat-prestasi');
    const card = document.createElement('div');
    card.className = 'dyn-item-card accent-amber';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold text-primary small dyn-nomor-label">Prestasi</span>
        <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 rounded-pill btn-hapus-dyn">
          <i class="fas fa-trash-alt me-1"></i> Hapus
        </button>
      </div>
      <div class="row g-2">
        <div class="col-md-2">
          <label class="guru-form-label">Tahun</label>
          <input type="number" class="form-control form-control-sm pres-tahun" value="${escHtml(d.tahun)}">
        </div>
        <div class="col-md-4">
          <label class="guru-form-label">Jenis Prestasi</label>
          <input type="text" class="form-control form-control-sm pres-jenis" value="${escHtml(d.jenis)}">
        </div>
        <div class="col-md-6">
          <label class="guru-form-label">Nama Prestasi</label>
          <input type="text" class="form-control form-control-sm pres-nama" value="${escHtml(d.nama)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Tingkat</label>
          <select class="form-select form-select-sm pres-tingkat">
            ${buildSelectOptions(TINGKAT_PRESTASI_OPTS, d.tingkat)}
          </select>
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Juara</label>
          <input type="text" class="form-control form-control-sm pres-juara" value="${escHtml(d.juara)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Tanggal Sertifikat</label>
          <input type="date" class="form-control form-control-sm pres-tgl-sertifikat" value="${escHtml(d.tanggalSertifikat)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">No Sertifikat</label>
          <input type="text" class="form-control form-control-sm pres-no-sertifikat" value="${escHtml(d.noSertifikat)}">
        </div>
        <div class="col-12">
          <label class="guru-form-label">Keterangan</label>
          <input type="text" class="form-control form-control-sm pres-keterangan" value="${escHtml(d.keterangan)}">
        </div>
      </div>
    `;
    card.querySelector('.btn-hapus-dyn').addEventListener('click', () => {
      card.remove();
      refreshNomorDanBadge('container-riwayat-prestasi', 'empty-prestasi-info', 'badge-cnt-prestasi', 'Prestasi');
    });
    container.appendChild(card);
    refreshNomorDanBadge('container-riwayat-prestasi', 'empty-prestasi-info', 'badge-cnt-prestasi', 'Prestasi');
  }

  function ambilPrestasiDariForm() {
    const hasil = [];
    document.querySelectorAll('#container-riwayat-prestasi .dyn-item-card').forEach(c => {
      const item = {
        tahun: str(c.querySelector('.pres-tahun').value),
        jenis: str(c.querySelector('.pres-jenis').value),
        nama: str(c.querySelector('.pres-nama').value),
        tingkat: str(c.querySelector('.pres-tingkat').value),
        juara: str(c.querySelector('.pres-juara').value),
        tanggalSertifikat: str(c.querySelector('.pres-tgl-sertifikat').value),
        noSertifikat: str(c.querySelector('.pres-no-sertifikat').value),
        keterangan: str(c.querySelector('.pres-keterangan').value)
      };
      if (Object.values(item).some(Boolean)) hasil.push(item);
    });
    return hasil;
  }

  // --- KARTU 6: RIWAYAT PENGHARGAAN (Struktur sama dengan Riwayat Prestasi) ---
  function tambahKartuPenghargaan(data) {
    const d = data || {};
    const container = document.getElementById('container-riwayat-penghargaan');
    const card = document.createElement('div');
    card.className = 'dyn-item-card accent-rose';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold text-primary small dyn-nomor-label">Penghargaan</span>
        <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 rounded-pill btn-hapus-dyn">
          <i class="fas fa-trash-alt me-1"></i> Hapus
        </button>
      </div>
      <div class="row g-2">
        <div class="col-md-2">
          <label class="guru-form-label">Tahun</label>
          <input type="number" class="form-control form-control-sm hrg-tahun" value="${escHtml(d.tahun)}">
        </div>
        <div class="col-md-4">
          <label class="guru-form-label">Jenis Penghargaan</label>
          <input type="text" class="form-control form-control-sm hrg-jenis" value="${escHtml(d.jenis)}">
        </div>
        <div class="col-md-6">
          <label class="guru-form-label">Nama Penghargaan</label>
          <input type="text" class="form-control form-control-sm hrg-nama" value="${escHtml(d.nama)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Tingkat</label>
          <select class="form-select form-select-sm hrg-tingkat">
            ${buildSelectOptions(TINGKAT_PRESTASI_OPTS, d.tingkat)}
          </select>
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Juara / Predikat</label>
          <input type="text" class="form-control form-control-sm hrg-juara" value="${escHtml(d.juara)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Tanggal Sertifikat</label>
          <input type="date" class="form-control form-control-sm hrg-tgl-sertifikat" value="${escHtml(d.tanggalSertifikat)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">No Sertifikat</label>
          <input type="text" class="form-control form-control-sm hrg-no-sertifikat" value="${escHtml(d.noSertifikat)}">
        </div>
        <div class="col-12">
          <label class="guru-form-label">Keterangan</label>
          <input type="text" class="form-control form-control-sm hrg-keterangan" value="${escHtml(d.keterangan)}">
        </div>
      </div>
    `;
    card.querySelector('.btn-hapus-dyn').addEventListener('click', () => {
      card.remove();
      refreshNomorDanBadge('container-riwayat-penghargaan', 'empty-penghargaan-info', 'badge-cnt-penghargaan', 'Penghargaan');
    });
    container.appendChild(card);
    refreshNomorDanBadge('container-riwayat-penghargaan', 'empty-penghargaan-info', 'badge-cnt-penghargaan', 'Penghargaan');
  }

  function ambilPenghargaanDariForm() {
    const hasil = [];
    document.querySelectorAll('#container-riwayat-penghargaan .dyn-item-card').forEach(c => {
      const item = {
        tahun: str(c.querySelector('.hrg-tahun').value),
        jenis: str(c.querySelector('.hrg-jenis').value),
        nama: str(c.querySelector('.hrg-nama').value),
        tingkat: str(c.querySelector('.hrg-tingkat').value),
        juara: str(c.querySelector('.hrg-juara').value),
        tanggalSertifikat: str(c.querySelector('.hrg-tgl-sertifikat').value),
        noSertifikat: str(c.querySelector('.hrg-no-sertifikat').value),
        keterangan: str(c.querySelector('.hrg-keterangan').value)
      };
      if (Object.values(item).some(Boolean)) hasil.push(item);
    });
    return hasil;
  }

  // --- KARTU 7: RIWAYAT HASIL KARYA ---
  function tambahKartuKarya(data) {
    const d = data || {};
    const statusPub = str(d.statusPublikasi);
    const isPub = statusPub === 'Sudah Dipublikasikan';
    const container = document.getElementById('container-riwayat-karya');
    const card = document.createElement('div');
    card.className = 'dyn-item-card accent-violet';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold text-primary small dyn-nomor-label">Hasil Karya</span>
        <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 rounded-pill btn-hapus-dyn">
          <i class="fas fa-trash-alt me-1"></i> Hapus
        </button>
      </div>
      <div class="row g-2">
        <div class="col-md-5">
          <label class="guru-form-label">Nama Hasil Karya</label>
          <input type="text" class="form-control form-control-sm karya-nama" value="${escHtml(d.nama)}">
        </div>
        <div class="col-md-2">
          <label class="guru-form-label">Tahun</label>
          <input type="number" class="form-control form-control-sm karya-tahun" value="${escHtml(d.tahun)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Status Publikasi</label>
          <select class="form-select form-select-sm karya-status">
            <option value="">-- Pilih --</option>
            <option value="Sudah Dipublikasikan" ${statusPub === 'Sudah Dipublikasikan' ? 'selected' : ''}>Sudah Dipublikasikan</option>
            <option value="Belum Dipublikasikan" ${statusPub === 'Belum Dipublikasikan' ? 'selected' : ''}>Belum Dipublikasikan</option>
          </select>
        </div>
        <div class="col-md-2 karya-tgl-wrap ${isPub ? '' : 'd-none'}">
          <label class="guru-form-label">Tanggal Publikasi</label>
          <input type="date" class="form-control form-control-sm karya-tgl-pub" value="${isPub ? escHtml(d.tanggalPublikasi) : ''}">
        </div>
      </div>
    `;
    const selStat = card.querySelector('.karya-status');
    const wrapTgl = card.querySelector('.karya-tgl-wrap');
    const inpTgl = card.querySelector('.karya-tgl-pub');
    selStat.addEventListener('change', () => {
      if (selStat.value === 'Sudah Dipublikasikan') {
        wrapTgl.classList.remove('d-none');
      } else {
        wrapTgl.classList.add('d-none');
        inpTgl.value = '';
      }
    });
    card.querySelector('.btn-hapus-dyn').addEventListener('click', () => {
      card.remove();
      refreshNomorDanBadge('container-riwayat-karya', 'empty-karya-info', 'badge-cnt-karya', 'Hasil Karya');
    });
    container.appendChild(card);
    refreshNomorDanBadge('container-riwayat-karya', 'empty-karya-info', 'badge-cnt-karya', 'Hasil Karya');
  }

  function ambilKaryaDariForm() {
    const hasil = [];
    document.querySelectorAll('#container-riwayat-karya .dyn-item-card').forEach(c => {
      const statusPub = str(c.querySelector('.karya-status').value);
      const item = {
        nama: str(c.querySelector('.karya-nama').value),
        tahun: str(c.querySelector('.karya-tahun').value),
        statusPublikasi: statusPub,
        tanggalPublikasi: statusPub === 'Sudah Dipublikasikan' ? str(c.querySelector('.karya-tgl-pub').value) : ''
      };
      if (Object.values(item).some(Boolean)) hasil.push(item);
    });
    return hasil;
  }

  // --- KARTU 8: RIWAYAT DIKLAT, SEMINAR, WORKSHOP ATAU BIMTEK ---
  function tambahKartuDiklat(data) {
    const d = data || {};
    const container = document.getElementById('container-riwayat-diklat');
    const card = document.createElement('div');
    card.className = 'dyn-item-card accent-emerald';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold text-primary small dyn-nomor-label">Diklat / Seminar</span>
        <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 rounded-pill btn-hapus-dyn">
          <i class="fas fa-trash-alt me-1"></i> Hapus
        </button>
      </div>
      <div class="row g-2">
        <div class="col-md-6">
          <label class="guru-form-label">Nama Diklat / Seminar / Workshop / Bimtek</label>
          <input type="text" class="form-control form-control-sm diklat-nama" value="${escHtml(d.nama)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Lama Bimtek / Sosialisasi / dll (JP)</label>
          <input type="text" class="form-control form-control-sm diklat-jp" value="${escHtml(d.lamaJp)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Tanggal Pelaksanaan</label>
          <input type="date" class="form-control form-control-sm diklat-tgl-pelaksanaan" value="${escHtml(d.tanggalPelaksanaan)}">
        </div>
        <div class="col-md-4">
          <label class="guru-form-label">No. Sertifikat</label>
          <input type="text" class="form-control form-control-sm diklat-no-sertifikat" value="${escHtml(d.noSertifikat)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Tanggal Sertifikat</label>
          <input type="date" class="form-control form-control-sm diklat-tgl-sertifikat" value="${escHtml(d.tanggalSertifikat)}">
        </div>
        <div class="col-md-5">
          <label class="guru-form-label">Penyelenggara</label>
          <input type="text" class="form-control form-control-sm diklat-penyelenggara" value="${escHtml(d.penyelenggara)}">
        </div>
        <div class="col-12">
          <label class="guru-form-label">Keterangan</label>
          <input type="text" class="form-control form-control-sm diklat-keterangan" value="${escHtml(d.keterangan)}">
        </div>
      </div>
    `;
    card.querySelector('.btn-hapus-dyn').addEventListener('click', () => {
      card.remove();
      refreshNomorDanBadge('container-riwayat-diklat', 'empty-diklat-info', 'badge-cnt-diklat', 'Diklat / Seminar');
    });
    container.appendChild(card);
    refreshNomorDanBadge('container-riwayat-diklat', 'empty-diklat-info', 'badge-cnt-diklat', 'Diklat / Seminar');
  }

  function ambilDiklatDariForm() {
    const hasil = [];
    document.querySelectorAll('#container-riwayat-diklat .dyn-item-card').forEach(c => {
      const item = {
        nama: str(c.querySelector('.diklat-nama').value),
        lamaJp: str(c.querySelector('.diklat-jp').value),
        tanggalPelaksanaan: str(c.querySelector('.diklat-tgl-pelaksanaan').value),
        noSertifikat: str(c.querySelector('.diklat-no-sertifikat').value),
        tanggalSertifikat: str(c.querySelector('.diklat-tgl-sertifikat').value),
        penyelenggara: str(c.querySelector('.diklat-penyelenggara').value),
        keterangan: str(c.querySelector('.diklat-keterangan').value)
      };
      if (Object.values(item).some(Boolean)) hasil.push(item);
    });
    return hasil;
  }

  // --- KARTU 9: DATA ANAK (+ NIK ANAK) ---
  function tambahKartuAnak(data) {
    const d = data || {};
    const container = document.getElementById('container-data-anak');
    const card = document.createElement('div');
    card.className = 'dyn-item-card';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold text-primary small dyn-nomor-label">Anak</span>
        <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 rounded-pill btn-hapus-dyn">
          <i class="fas fa-trash-alt me-1"></i> Hapus
        </button>
      </div>
      <div class="row g-2">
        <div class="col-md-4">
          <label class="guru-form-label">Nama Anak</label>
          <input type="text" class="form-control form-control-sm anak-nama" value="${escHtml(d.nama)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">NIK Anak</label>
          <input type="text" class="form-control form-control-sm anak-nik" value="${escHtml(d.nik)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Tempat Lahir</label>
          <input type="text" class="form-control form-control-sm anak-tempat" value="${escHtml(d.tempatLahir)}">
        </div>
        <div class="col-md-2">
          <label class="guru-form-label">Tanggal Lahir</label>
          <input type="date" class="form-control form-control-sm anak-tgl" value="${escHtml(d.tanggalLahir)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Status Anak</label>
          <select class="form-select form-select-sm anak-status">
            <option value="">-- Pilih --</option>
            <option value="Anak Kandung (ak)" ${d.statusAnak === 'Anak Kandung (ak)' ? 'selected' : ''}>Anak Kandung (ak)</option>
            <option value="Anak Tiri (at)" ${d.statusAnak === 'Anak Tiri (at)' ? 'selected' : ''}>Anak Tiri (at)</option>
            <option value="Anak Angkat (aa)" ${d.statusAnak === 'Anak Angkat (aa)' ? 'selected' : ''}>Anak Angkat (aa)</option>
          </select>
        </div>
        <div class="col-md-2">
          <label class="guru-form-label">Dari Istri / Suami Ke</label>
          <input type="number" min="1" class="form-control form-control-sm anak-dari-ke" value="${escHtml(d.dariPasanganKe)}">
        </div>
        <div class="col-md-2">
          <label class="guru-form-label">Jenis Kelamin</label>
          <select class="form-select form-select-sm anak-jk">
            <option value="">-- Pilih --</option>
            <option value="Laki-laki" ${d.jk === 'Laki-laki' ? 'selected' : ''}>Laki-laki</option>
            <option value="Perempuan" ${d.jk === 'Perempuan' ? 'selected' : ''}>Perempuan</option>
          </select>
        </div>
        <div class="col-md-2">
          <label class="guru-form-label">Tunjangan</label>
          <select class="form-select form-select-sm anak-tunjangan">
            <option value="">-- Pilih --</option>
            <option value="Dapat" ${d.tunjangan === 'Dapat' ? 'selected' : ''}>Dapat</option>
            <option value="Tidak" ${d.tunjangan === 'Tidak' ? 'selected' : ''}>Tidak</option>
          </select>
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Status Kawin</label>
          <select class="form-select form-select-sm anak-kawin">
            <option value="">-- Pilih --</option>
            <option value="Belum Kawin" ${d.statusKawin === 'Belum Kawin' ? 'selected' : ''}>Belum Kawin</option>
            <option value="Sudah Kawin" ${d.statusKawin === 'Sudah Kawin' ? 'selected' : ''}>Sudah Kawin</option>
          </select>
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Status Bekerja</label>
          <select class="form-select form-select-sm anak-bekerja">
            <option value="">-- Pilih --</option>
            <option value="Belum Bekerja" ${d.statusBekerja === 'Belum Bekerja' ? 'selected' : ''}>Belum Bekerja</option>
            <option value="Sudah Bekerja" ${d.statusBekerja === 'Sudah Bekerja' ? 'selected' : ''}>Sudah Bekerja</option>
          </select>
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Sekolah / Kuliah</label>
          <select class="form-select form-select-sm anak-sekolah">
            <option value="">-- Pilih --</option>
            <option value="Masih Sekolah/Kuliah" ${d.statusSekolah === 'Masih Sekolah/Kuliah' ? 'selected' : ''}>Masih Sekolah/Kuliah</option>
            <option value="Tidak Sekolah/Kuliah" ${d.statusSekolah === 'Tidak Sekolah/Kuliah' ? 'selected' : ''}>Tidak Sekolah/Kuliah</option>
          </select>
        </div>
        <div class="col-md-6">
          <label class="guru-form-label">Petugas Pengadilan Khusus (aa)</label>
          <input type="text" class="form-control form-control-sm anak-pengadilan" value="${escHtml(d.petugasPengadilan)}">
        </div>
      </div>
    `;
    card.querySelector('.btn-hapus-dyn').addEventListener('click', () => {
      card.remove();
      refreshNomorDanBadge('container-data-anak', 'empty-anak-info', 'badge-cnt-anak', 'Anak ke-');
    });
    container.appendChild(card);
    refreshNomorDanBadge('container-data-anak', 'empty-anak-info', 'badge-cnt-anak', 'Anak ke-');
  }

  function ambilDaftarAnakDariForm() {
    const hasil = [];
    document.querySelectorAll('#container-data-anak .dyn-item-card').forEach(c => {
      const item = {
        nama: str(c.querySelector('.anak-nama').value),
        nik: str(c.querySelector('.anak-nik').value),
        tempatLahir: str(c.querySelector('.anak-tempat').value),
        tanggalLahir: str(c.querySelector('.anak-tgl').value),
        statusAnak: str(c.querySelector('.anak-status').value),
        dariPasanganKe: str(c.querySelector('.anak-dari-ke').value),
        jk: str(c.querySelector('.anak-jk').value),
        tunjangan: str(c.querySelector('.anak-tunjangan').value),
        statusKawin: str(c.querySelector('.anak-kawin').value),
        statusBekerja: str(c.querySelector('.anak-bekerja').value),
        statusSekolah: str(c.querySelector('.anak-sekolah').value),
        petugasPengadilan: str(c.querySelector('.anak-pengadilan').value)
      };
      if (item.nama || item.nik || item.tanggalLahir || item.statusAnak) {
        hasil.push(item);
      }
    });
    return hasil;
  }

  function bindModalEvents() {
    document.getElementById('guru-status-select').addEventListener('change', updateStatusLainnyaVisibility);
    ['guru-tmt-capeg', 'guru-mkcpns-tahun', 'guru-mkcpns-bulan', 'guru-tgl-lahir'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', updateAutoFieldsInForm);
        el.addEventListener('change', updateAutoFieldsInForm);
      }
    });

    document.getElementById('btn-tambah-pendidikan').addEventListener('click', () => tambahKartuPendidikan());
    document.getElementById('btn-tambah-pekerjaan').addEventListener('click', () => tambahKartuPekerjaan());
    document.getElementById('btn-tambah-prestasi').addEventListener('click', () => tambahKartuPrestasi());
    document.getElementById('btn-tambah-penghargaan').addEventListener('click', () => tambahKartuPenghargaan());
    document.getElementById('btn-tambah-karya').addEventListener('click', () => tambahKartuKarya());
    document.getElementById('btn-tambah-diklat').addEventListener('click', () => tambahKartuDiklat());
    document.getElementById('btn-tambah-anak').addEventListener('click', () => tambahKartuAnak());

    document.getElementById('formGuruPro').addEventListener('submit', simpanDataGuruForm);

    document.getElementById('input-file-impor-guru').addEventListener('change', handleFileImporSelected);
    document.getElementById('btn-proses-impor-guru').addEventListener('click', prosesSimpanImporFirestore);
    document.getElementById('guru-foto-input').addEventListener('change', async function (e) {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const dataUrl = await compressImageTo3x4DataUrl(file);
        setFotoPreviewGuru(dataUrl);
      } catch (err) {
        Swal.fire('Gagal Memuat Foto', err.message || String(err), 'warning');
      } finally {
        this.value = '';
      }
    });
    document.getElementById('btn-guru-hapus-foto').addEventListener('click', () => setFotoPreviewGuru(''));
  }

  function initGuruProUI() {
    if (uiInitialized) return;
    injectStyles();
    upgradePageGuruUI();
    injectModals();
    uiInitialized = true;
  }

  // ==========================================================================
  // 4. CRUD FIRESTORE (LOAD, TAMBAH, EDIT, HAPUS TOTAL, SINKRON AKUN)
  // ==========================================================================
  async function sinkronAkunGuru(nipBaru, nama, nipLama) {
    const db = getDB();
    const COL = getCol();
    if (!db) return;

    const uBaru = str(nipBaru);
    const uLama = str(nipLama);

    if (uLama && uLama !== '-' && uBaru && uBaru !== '-' && uLama !== uBaru) {
      const oldSnap = await db.collection(COL.AKUN).where('username', '==', uLama).get();
      if (!oldSnap.empty) {
        await oldSnap.docs[0].ref.set({ username: uBaru, nama: str(nama), role: 'Guru', updatedAt: Date.now() }, { merge: true });
        return;
      }
    }

    if (!uBaru || uBaru === '-') return;
    const snap = await db.collection(COL.AKUN).where('username', '==', uBaru).limit(1).get();
    if (snap.empty) {
      await db.collection(COL.AKUN).add({
        username: uBaru,
        password: str(uBaru) || '123456',
        nama: str(nama),
        role: 'Guru',
        aktif: true,
        updatedAt: Date.now()
      });
    } else {
      await snap.docs[0].ref.set({
        nama: str(nama),
        role: 'Guru',
        updatedAt: Date.now()
      }, { merge: true });
    }
  }

  async function loadDataGuru() {
    initGuruProUI();
    const db = getDB();
    const COL = getCol();
    const tbody = document.getElementById('body-tabel-guru');
    if (!tbody) return;

    if (!db) {
      tbody.innerHTML = '<tr><td colspan="13" class="text-center text-danger py-4">Koneksi Cloud Firestore belum siap.</td></tr>';
      return;
    }

    tbody.innerHTML = '<tr><td colspan="13" class="text-center py-4"><div class="spinner-border spinner-border-sm text-primary me-2"></div>Memuat data guru dari Firestore...</td></tr>';

    try {
      const snap = await db.collection(COL.GURU).get();
      const list = snap.docs.map(doc => Object.assign({ _id: doc.id }, doc.data()));

      list.sort((a, b) => {
        const ka = str(a.kodeGuru || a.kode);
        const kb = str(b.kodeGuru || b.kode);
        if (ka && kb && ka !== kb) return ka.localeCompare(kb, 'id', { numeric: true });
        return str(a.nama).localeCompare(str(b.nama), 'id');
      });

      guruCache = list;
      guruById = {};
      list.forEach(item => { guruById[item._id] = item; });

      const jmlPns = list.filter(x => str(x.status).toUpperCase() === 'PNS').length;
      const jmlPppk = list.filter(x => str(x.status).toUpperCase() === 'PPPK').length;
      const jmlLain = list.length - jmlPns - jmlPppk;
      const setTxt = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
      setTxt('stat-guru-total', list.length);
      setTxt('stat-guru-pns', jmlPns);
      setTxt('stat-guru-pppk', jmlPppk);
      setTxt('stat-guru-lain', jmlLain);

      if ($.fn.DataTable && $.fn.DataTable.isDataTable('#tabelGuru')) {
        $('#tabelGuru').DataTable().destroy();
      }

      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="13" class="text-center text-muted py-5"><i class="fas fa-folder-open fa-2x mb-2 d-block opacity-50"></i>Belum ada data guru. Klik <strong>Tambah Guru</strong> atau <strong>Impor Excel</strong>.</td></tr>';
        return;
      }

      let html = '';
      list.forEach((d, idx) => {
        const id = escHtml(d._id);
        const kode = str(d.kodeGuru || d.kode) || '-';
        html += `
          <tr>
            <td class="text-center fw-semibold text-muted">${idx + 1}</td>
            <td class="text-center"><span class="kode-guru-pill">${escHtml(kode)}</span></td>
            <td class="fw-semibold text-dark">${escHtml(d.nama || '-')}</td>
            <td>${escHtml(d.nip || '-')}</td>
            <td>${escHtml(d.nik || '-')}</td>
            <td>${escHtml(d.pangkat || '-')}</td>
            <td>${escHtml(d.golru || '-')}</td>
            <td>${escHtml(formatTanggalIndo(d.tmtPangkatTerakhir))}</td>
            <td>${escHtml(d.jabatan || '-')}</td>
            <td>${escHtml(d.email || '-')}</td>
            <td>${escHtml(d.noHp || '-')}</td>
            <td>${renderStatusBadge(d.status)}</td>
            <td class="text-center">
              <div class="d-inline-flex gap-1">
                <button type="button" class="guru-aksi-btn guru-btn-view" title="Lihat Profil Lengkap" onclick="lihatProfilGuru('${id}')">
                  <i class="fas fa-eye"></i>
                </button>
                <button type="button" class="guru-aksi-btn guru-btn-edit" title="Edit Data" onclick="editGuru('${id}')">
                  <i class="fas fa-edit"></i>
                </button>
                <button type="button" class="guru-aksi-btn guru-btn-del" title="Hapus Permanen" onclick="hapusGuru('${id}')">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      });

      tbody.innerHTML = html;

      if ($.fn.DataTable) {
        $('#tabelGuru').DataTable({
          pageLength: 10,
          language: {
            search: 'Cari Guru:',
            lengthMenu: 'Tampilkan _MENU_ data',
            info: 'Menampilkan _START_ - _END_ dari _TOTAL_ guru',
            paginate: { previous: 'Sebelumnya', next: 'Berikutnya' },
            zeroRecords: 'Data guru tidak ditemukan'
          }
        });
      }
    } catch (err) {
      console.error('[Data Guru]', err);
      tbody.innerHTML = `<tr><td colspan="13" class="text-center text-danger py-4">Gagal memuat data: ${escHtml(err.message || err)}</td></tr>`;
    }
  }

  function resetFormGuru() {
    const form = document.getElementById('formGuruPro');
    if (form) form.reset();
    document.getElementById('guru-doc-id').value = '';
    document.getElementById('guru-nip-lama').value = '';
    setFotoPreviewGuru('');
    document.getElementById('wrap-guru-status-lainnya').classList.add('d-none');
    document.getElementById('guru-status-lainnya').required = false;
    document.getElementById('guru-mktotal-tahun').value = '';
    document.getElementById('guru-mktotal-bulan').value = '';
    document.getElementById('guru-bup-bulan').value = '';
    document.getElementById('guru-bup-tahun').value = '';

    [
      'container-riwayat-pendidikan',
      'container-riwayat-pekerjaan',
      'container-riwayat-prestasi',
      'container-riwayat-penghargaan',
      'container-riwayat-karya',
      'container-riwayat-diklat',
      'container-data-anak'
    ].forEach(id => {
      const box = document.getElementById(id);
      if (box) box.querySelectorAll('.dyn-item-card').forEach(el => el.remove());
    });
    refreshSemuaBadgeForm();

    const tab1 = document.getElementById('tab-identitas-btn');
    if (tab1 && typeof bootstrap !== 'undefined' && bootstrap.Tab) {
      bootstrap.Tab.getOrCreateInstance(tab1).show();
    }
  }

  function bukaModalGuru(docId) {
    initGuruProUI();
    resetFormGuru();

    const titleEl = document.getElementById('modalGuruProTitle');
    if (docId && guruById[docId]) {
      const d = guruById[docId];
      titleEl.innerHTML = '<i class="fas fa-user-edit me-2"></i>Edit Data Guru';

      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = str(v); };
      setVal('guru-doc-id', d._id);
      setVal('guru-nip-lama', d.nip);
      setFotoPreviewGuru(d.foto);
      setVal('guru-kode', d.kodeGuru || d.kode);
      setVal('guru-nama', d.nama);
      setVal('guru-jk', d.jk);
      setVal('guru-agama', d.agama);
      setVal('guru-nip', d.nip);
      setVal('guru-nik', d.nik);
      setVal('guru-npwp', d.npwp);
      setVal('guru-nuptk', d.nuptk);
      setVal('guru-no-seri-karpeg', d.noSeriKarpeg);
      setVal('guru-tempat-lahir', d.tempatLahir);
      setVal('guru-tgl-lahir', d.tanggalLahir);
      setVal('guru-kebangsaan', d.kebangsaan);
      setVal('guru-email', d.email);
      setVal('guru-nohp', d.noHp);

      setVal('guru-dusun', d.dusun);
      setVal('guru-rt', d.rt);
      setVal('guru-rw', d.rw);
      setVal('guru-desa', d.desa);
      setVal('guru-kecamatan', d.kecamatan);
      setVal('guru-kabupaten', d.kabupaten);

      setVal('guru-pangkat', d.pangkat);
      setVal('guru-golru', d.golru);
      setVal('guru-tmt-pangkat', d.tmtPangkatTerakhir);
      setVal('guru-jabatan', d.jabatan);

      const st = str(d.status);
      if (!st || STATUS_STANDAR.includes(st)) {
        setVal('guru-status-select', st);
        updateStatusLainnyaVisibility();
      } else {
        setVal('guru-status-select', 'Lainnya');
        updateStatusLainnyaVisibility();
        setVal('guru-status-lainnya', st);
      }

      setVal('guru-tmt-capeg', d.tmtCapeg);
      setVal('guru-tmt-berkala', d.tmtSkBerkalaTerakhir);
      setVal('guru-tahun-sertifikasi', d.tahunSertifikasi);
      setVal('guru-sk-terakhir', d.skTerakhir);
      setVal('guru-digaji-menurut', d.digajiMenurut);
      setVal('guru-gaji-pokok', d.gajiPokok);
      setVal('guru-penghasilan', d.besarPenghasilan);
      setVal('guru-tanggungan', d.tanggunganKeluarga);
      setVal('guru-mkg-tahun', d.mkGolonganTahun);
      setVal('guru-mkg-bulan', d.mkGolonganBulan);
      setVal('guru-mkcpns-tahun', d.mkCpnsTahun);
      setVal('guru-mkcpns-bulan', d.mkCpnsBulan);

      if (Array.isArray(d.riwayatPendidikan)) d.riwayatPendidikan.forEach(x => tambahKartuPendidikan(x));
      if (Array.isArray(d.riwayatPekerjaan)) d.riwayatPekerjaan.forEach(x => tambahKartuPekerjaan(x));
      if (Array.isArray(d.riwayatPrestasi)) d.riwayatPrestasi.forEach(x => tambahKartuPrestasi(x));
      if (Array.isArray(d.riwayatPenghargaan)) d.riwayatPenghargaan.forEach(x => tambahKartuPenghargaan(x));
      if (Array.isArray(d.riwayatHasilKarya)) d.riwayatHasilKarya.forEach(x => tambahKartuKarya(x));
      if (Array.isArray(d.riwayatDiklat)) d.riwayatDiklat.forEach(x => tambahKartuDiklat(x));

      const p = d.pasangan || {};
      setVal('pasangan-nama', p.nama);
      setVal('pasangan-tempat', p.tempatLahir);
      setVal('pasangan-tgl', p.tanggalLahir);
      setVal('pasangan-nipnik', p.nipNik);
      setVal('pasangan-pekerjaan', p.pekerjaan);
      setVal('pasangan-tgl-kawin', p.tanggalPerkawinan);
      setVal('pasangan-ke', p.pasanganKe);
      setVal('pasangan-penghasilan', p.penghasilan);

      const ortu = d.orangTua || {};
      const ayah = ortu.ayah || {};
      const ibu = ortu.ibu || {};
      setVal('ortu-ayah-nik', ayah.nik);
      setVal('ortu-ayah-nama', ayah.nama);
      setVal('ortu-ayah-tempat', ayah.tempatLahir);
      setVal('ortu-ayah-tgl', ayah.tanggalLahir);
      setVal('ortu-ayah-status', ayah.status);
      setVal('ortu-ibu-nik', ibu.nik);
      setVal('ortu-ibu-nama', ibu.nama);
      setVal('ortu-ibu-tempat', ibu.tempatLahir);
      setVal('ortu-ibu-tgl', ibu.tanggalLahir);
      setVal('ortu-ibu-status', ibu.status);

      if (Array.isArray(d.anak)) d.anak.forEach(a => tambahKartuAnak(a));

      updateAutoFieldsInForm();
      refreshSemuaBadgeForm();
    } else {
      titleEl.innerHTML = '<i class="fas fa-user-plus me-2"></i>Tambah Data Guru';
    }

    showModalById('modalGuruPro');
  }

  function editGuru(idOrIndex) {
    if (typeof idOrIndex === 'number' && guruCache[idOrIndex]) {
      bukaModalGuru(guruCache[idOrIndex]._id);
    } else {
      bukaModalGuru(idOrIndex);
    }
  }

  async function simpanDataGuruForm(e) {
    e.preventDefault();
    const db = getDB();
    const COL = getCol();
    if (!db) return;

    const submitter = e.submitter || document.getElementById('btn-simpan-guru');
    const keepOpen = !!(submitter && submitter.dataset && submitter.dataset.keepOpen === 'true');

    const getVal = id => str(document.getElementById(id).value);
    const docId = getVal('guru-doc-id');
    const nipLama = getVal('guru-nip-lama');
    const statusSel = getVal('guru-status-select');
    const statusFinal = statusSel === 'Lainnya' ? getVal('guru-status-lainnya') : statusSel;

    if (!getVal('guru-kode') || !getVal('guru-nama')) {
      const tab1 = document.getElementById('tab-identitas-btn');
      if (tab1 && typeof bootstrap !== 'undefined' && bootstrap.Tab) {
        bootstrap.Tab.getOrCreateInstance(tab1).show();
      }
      Swal.fire('Perhatian', 'Kode Guru dan Nama Lengkap pada Tab 1 wajib diisi.', 'warning');
      return;
    }

    if (statusSel === 'Lainnya' && !statusFinal) {
      const tab2 = document.getElementById('tab-kepegawaian-btn');
      if (tab2 && typeof bootstrap !== 'undefined' && bootstrap.Tab) {
        bootstrap.Tab.getOrCreateInstance(tab2).show();
      }
      Swal.fire('Perhatian', 'Status Kepegawaian Lainnya pada Tab 2 wajib diisi.', 'warning');
      return;
    }

    const tmtCapeg = getVal('guru-tmt-capeg');
    const mkCpnsThn = numInt(getVal('guru-mkcpns-tahun'));
    const mkCpnsBln = numInt(getVal('guru-mkcpns-bulan'));
    const mkTotal = hitungMasaKerjaKeseluruhan(tmtCapeg, mkCpnsThn, mkCpnsBln);
    const tglLahir = getVal('guru-tgl-lahir');
    const bup = hitungBUPGuru(tglLahir);

    const payload = {
      foto: safeImgSrc(getVal('guru-foto-data')),
      kodeGuru: getVal('guru-kode'),
      kode: getVal('guru-kode'),
      nama: getVal('guru-nama'),
      jk: getVal('guru-jk'),
      agama: getVal('guru-agama'),
      nip: getVal('guru-nip'),
      nik: getVal('guru-nik'),
      npwp: getVal('guru-npwp'),
      nuptk: getVal('guru-nuptk'),
      noSeriKarpeg: getVal('guru-no-seri-karpeg'),
      tempatLahir: getVal('guru-tempat-lahir'),
      tanggalLahir: tglLahir,
      kebangsaan: getVal('guru-kebangsaan'),
      email: getVal('guru-email'),
      noHp: getVal('guru-nohp'),

      dusun: getVal('guru-dusun'),
      rt: getVal('guru-rt'),
      rw: getVal('guru-rw'),
      desa: getVal('guru-desa'),
      kecamatan: getVal('guru-kecamatan'),
      kabupaten: getVal('guru-kabupaten'),

      pangkat: getVal('guru-pangkat'),
      golru: getVal('guru-golru'),
      tmtPangkatTerakhir: getVal('guru-tmt-pangkat'),
      jabatan: getVal('guru-jabatan'),
      status: statusFinal,
      tmtCapeg: tmtCapeg,
      tmtSkBerkalaTerakhir: getVal('guru-tmt-berkala'),
      tahunSertifikasi: getVal('guru-tahun-sertifikasi'),
      skTerakhir: getVal('guru-sk-terakhir'),
      digajiMenurut: getVal('guru-digaji-menurut'),
      gajiPokok: getVal('guru-gaji-pokok'),
      besarPenghasilan: getVal('guru-penghasilan'),
      tanggunganKeluarga: getVal('guru-tanggungan'),

      mkGolonganTahun: numInt(getVal('guru-mkg-tahun')),
      mkGolonganBulan: numInt(getVal('guru-mkg-bulan')),
      mkCpnsTahun: mkCpnsThn,
      mkCpnsBulan: mkCpnsBln,
      mkKeseluruhanTahun: mkTotal.tahun,
      mkKeseluruhanBulan: mkTotal.bulan,
      bupBulan: bup.bulan,
      bupTahun: bup.tahun,

      riwayatPendidikan: ambilPendidikanDariForm(),
      riwayatPekerjaan: ambilPekerjaanDariForm(),
      riwayatPrestasi: ambilPrestasiDariForm(),
      riwayatPenghargaan: ambilPenghargaanDariForm(),
      riwayatHasilKarya: ambilKaryaDariForm(),
      riwayatDiklat: ambilDiklatDariForm(),

      pasangan: {
        nama: getVal('pasangan-nama'),
        tempatLahir: getVal('pasangan-tempat'),
        tanggalLahir: getVal('pasangan-tgl'),
        nipNik: getVal('pasangan-nipnik'),
        pekerjaan: getVal('pasangan-pekerjaan'),
        tanggalPerkawinan: getVal('pasangan-tgl-kawin'),
        pasanganKe: getVal('pasangan-ke'),
        penghasilan: getVal('pasangan-penghasilan')
      },
      orangTua: {
        ayah: {
          nik: getVal('ortu-ayah-nik'),
          nama: getVal('ortu-ayah-nama'),
          tempatLahir: getVal('ortu-ayah-tempat'),
          tanggalLahir: getVal('ortu-ayah-tgl'),
          status: getVal('ortu-ayah-status')
        },
        ibu: {
          nik: getVal('ortu-ibu-nik'),
          nama: getVal('ortu-ibu-nama'),
          tempatLahir: getVal('ortu-ibu-tempat'),
          tanggalLahir: getVal('ortu-ibu-tgl'),
          status: getVal('ortu-ibu-status')
        }
      },
      anak: ambilDaftarAnakDariForm(),
      updatedAt: Date.now()
    };

    const allBtns = Array.from(document.querySelectorAll('#formGuruPro .btn-simpan-guru-action, #btn-simpan-guru'));
    const oldHtmlMap = allBtns.map(b => b.innerHTML);
    allBtns.forEach(b => {
      b.disabled = true;
      b.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Menyimpan...';
    });

    try {
      if (docId) {
        await db.collection(COL.GURU).doc(docId).set(payload, { merge: true });
      } else {
        payload.createdAt = Date.now();
        const docRef = await db.collection(COL.GURU).add(payload);
        document.getElementById('guru-doc-id').value = docRef.id;
        document.getElementById('modalGuruProTitle').innerHTML = '<i class="fas fa-user-edit me-2"></i>Edit Data Guru';
      }

      await sinkronAkunGuru(payload.nip, payload.nama, nipLama);
      document.getElementById('guru-nip-lama').value = payload.nip;

      if (!keepOpen) {
        hideModalById('modalGuruPro');
      }
      await loadDataGuru();
      Swal.fire({
        icon: 'success',
        title: 'Berhasil Disimpan',
        text: keepOpen
          ? 'Perubahan tersimpan ke Cloud Firestore. Anda dapat melanjutkan ke tab berikutnya.'
          : 'Seluruh data guru dan riwayat berhasil disimpan ke Cloud Firestore.',
        timer: 1600,
        showConfirmButton: false
      });
    } catch (err) {
      console.error('[Simpan Guru]', err);
      Swal.fire('Gagal Menyimpan', err.message || String(err), 'error');
    } finally {
      allBtns.forEach((b, idx) => {
        b.disabled = false;
        b.innerHTML = oldHtmlMap[idx];
      });
    }
  }

  async function hapusGuru(idOrIndex) {
    const d = typeof idOrIndex === 'number' ? guruCache[idOrIndex] : guruById[idOrIndex];
    if (!d) return;

    const konfirm = await Swal.fire({
      title: 'Hapus Data Guru?',
      html: `Seluruh data <strong>${escHtml(d.nama)}</strong> (termasuk seluruh riwayat, data keluarga, dan akun login terkait) akan dihapus permanen dari aplikasi dan Cloud Firestore.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Ya, Hapus Permanen',
      cancelButtonText: 'Batal'
    });

    if (!konfirm.isConfirmed) return;

    const db = getDB();
    const COL = getCol();
    try {
      Swal.fire({ title: 'Menghapus data...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

      await db.collection(COL.GURU).doc(d._id).delete();

      const nip = str(d.nip);
      if (nip && nip !== '-') {
        const akunSnap = await db.collection(COL.AKUN).where('username', '==', nip).get();
        const batch = db.batch();
        akunSnap.forEach(doc => batch.delete(doc.ref));
        if (!akunSnap.empty) await batch.commit();
      }

      delete guruById[d._id];
      guruCache = guruCache.filter(x => x._id !== d._id);
      await loadDataGuru();

      Swal.fire({ icon: 'success', title: 'Terhapus', text: 'Data guru berhasil dihapus dari aplikasi dan database.', timer: 1800, showConfirmButton: false });
    } catch (err) {
      console.error('[Hapus Guru]', err);
      Swal.fire('Gagal Menghapus', err.message || String(err), 'error');
    }
  }

  // ==========================================================================
  // 5. MODAL PROFIL LENGKAP GURU (9 BAGIAN) + CETAK LANDSCAPE
  // ==========================================================================
  function lihatProfilGuru(docId) {
    initGuruProUI();
    const d = typeof docId === 'number' ? guruCache[docId] : guruById[docId];
    if (!d) return;

    const mkLive = hitungMasaKerjaKeseluruhan(d.tmtCapeg, d.mkCpnsTahun, d.mkCpnsBulan);
    const bupLive = hitungBUPGuru(d.tanggalLahir);
    const bupTampil = (bupLive.bulan && bupLive.tahun)
      ? `${bupLive.bulan} ${bupLive.tahun}`
      : (str(d.bupBulan) || str(d.bupTahun) ? `${str(d.bupBulan)} ${str(d.bupTahun)}`.trim() : '-');

    const pendList = Array.isArray(d.riwayatPendidikan) ? d.riwayatPendidikan : [];
    const pekList = Array.isArray(d.riwayatPekerjaan) ? d.riwayatPekerjaan : [];
    const presList = Array.isArray(d.riwayatPrestasi) ? d.riwayatPrestasi : [];
    const hrgList = Array.isArray(d.riwayatPenghargaan) ? d.riwayatPenghargaan : [];
    const karyaList = Array.isArray(d.riwayatHasilKarya) ? d.riwayatHasilKarya : [];
    const diklatList = Array.isArray(d.riwayatDiklat) ? d.riwayatDiklat : [];
    const p = d.pasangan || {};
    const ortu = d.orangTua || {};
    const ayah = ortu.ayah || {};
    const ibu = ortu.ibu || {};
    const anakList = Array.isArray(d.anak) ? d.anak : [];

    const item = (label, val) => `
      <div class="profil-info-item">
        <div class="k">${label}</div>
        <div class="v">${escHtml(str(val) || '-')}</div>
      </div>
    `;

    const buildTable = (list, emptyText, headers, rowFn) => {
      if (!list.length) return `<div class="text-muted small py-2">${emptyText}</div>`;
      return `
        <div class="table-responsive">
          <table class="table table-sm table-bordered table-hover align-middle mb-0 profil-sub-table">
            <thead>
              <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${list.map((r, i) => rowFn(r, i)).join('')}
            </tbody>
          </table>
        </div>
      `;
    };

    const tabelPend = buildTable(
      pendList,
      'Tidak ada riwayat pendidikan tercatat.',
      ['No', 'Tingkat', 'Jurusan', 'PT / Sekolah', 'Thn Mulai', 'Thn Lulus', 'No Ijazah', 'Tempat', 'Pejabat Penandatangan', 'Gelar Depan', 'Gelar Belakang'],
      (r, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td><span class="badge bg-primary-subtle text-primary">${escHtml(r.tingkat || '-')}</span></td>
          <td>${escHtml(r.jurusan || '-')}</td>
          <td class="fw-semibold">${escHtml(r.namaSekolah || '-')}</td>
          <td class="text-center">${escHtml(r.tahunMulai || '-')}</td>
          <td class="text-center">${escHtml(r.tahunLulus || '-')}</td>
          <td>${escHtml(r.noIjazah || '-')}</td>
          <td>${escHtml(r.tempat || '-')}</td>
          <td>${escHtml(r.pejabatPenandatangan || '-')}</td>
          <td>${escHtml(r.gelarDepan || '-')}</td>
          <td>${escHtml(r.gelarBelakang || '-')}</td>
        </tr>
      `
    );

    const tabelPek = buildTable(
      pekList,
      'Tidak ada riwayat pekerjaan tercatat.',
      ['No', 'Skema', 'Pangkat', 'Golongan', 'TMT Mulai', 'TMT Selesai', 'Gaji Pokok', 'Pejabat Mengangkat', 'No SK', 'Tanggal SK', 'Unit Kerja', 'Keterangan'],
      (r, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td>${escHtml(r.kategori || inferKategoriGolongan(r.golongan, ''))}</td>
          <td class="fw-semibold">${escHtml(r.pangkat || '-')}</td>
          <td class="text-center"><span class="badge bg-info-subtle text-dark">${escHtml(r.golongan || '-')}</span></td>
          <td>${escHtml(formatTanggalIndo(r.tmtMulai))}</td>
          <td>${escHtml(formatTanggalIndo(r.tmtSelesai))}</td>
          <td>${escHtml(formatRupiah(r.gajiPokok))}</td>
          <td>${escHtml(r.pejabatMengangkat || '-')}</td>
          <td>${escHtml(r.noSk || '-')}</td>
          <td>${escHtml(formatTanggalIndo(r.tanggalSk))}</td>
          <td>${escHtml(r.unitKerja || '-')}</td>
          <td>${escHtml(r.keterangan || '-')}</td>
        </tr>
      `
    );

    const tabelPres = buildTable(
      presList,
      'Tidak ada riwayat prestasi tercatat.',
      ['No', 'Tahun', 'Jenis Prestasi', 'Nama Prestasi', 'Tingkat', 'Juara', 'Tgl Sertifikat', 'No Sertifikat', 'Keterangan'],
      (r, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td class="text-center">${escHtml(r.tahun || '-')}</td>
          <td>${escHtml(r.jenis || '-')}</td>
          <td class="fw-semibold">${escHtml(r.nama || '-')}</td>
          <td>${escHtml(r.tingkat || '-')}</td>
          <td>${escHtml(r.juara || '-')}</td>
          <td>${escHtml(formatTanggalIndo(r.tanggalSertifikat))}</td>
          <td>${escHtml(r.noSertifikat || '-')}</td>
          <td>${escHtml(r.keterangan || '-')}</td>
        </tr>
      `
    );

    const tabelHrg = buildTable(
      hrgList,
      'Tidak ada riwayat penghargaan tercatat.',
      ['No', 'Tahun', 'Jenis Penghargaan', 'Nama Penghargaan', 'Tingkat', 'Juara / Predikat', 'Tgl Sertifikat', 'No Sertifikat', 'Keterangan'],
      (r, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td class="text-center">${escHtml(r.tahun || '-')}</td>
          <td>${escHtml(r.jenis || '-')}</td>
          <td class="fw-semibold">${escHtml(r.nama || '-')}</td>
          <td>${escHtml(r.tingkat || '-')}</td>
          <td>${escHtml(r.juara || '-')}</td>
          <td>${escHtml(formatTanggalIndo(r.tanggalSertifikat))}</td>
          <td>${escHtml(r.noSertifikat || '-')}</td>
          <td>${escHtml(r.keterangan || '-')}</td>
        </tr>
      `
    );

    const tabelKarya = buildTable(
      karyaList,
      'Tidak ada riwayat hasil karya tercatat.',
      ['No', 'Nama Hasil Karya', 'Tahun', 'Status Publikasi', 'Tanggal Publikasi'],
      (r, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td class="fw-semibold">${escHtml(r.nama || '-')}</td>
          <td class="text-center">${escHtml(r.tahun || '-')}</td>
          <td>${r.statusPublikasi === 'Sudah Dipublikasikan'
            ? '<span class="badge bg-success-subtle text-success">Sudah Dipublikasikan</span>'
            : '<span class="badge bg-secondary-subtle text-secondary">' + escHtml(r.statusPublikasi || '-') + '</span>'}</td>
          <td>${r.statusPublikasi === 'Sudah Dipublikasikan' ? escHtml(formatTanggalIndo(r.tanggalPublikasi)) : '-'}</td>
        </tr>
      `
    );

    const tabelDiklat = buildTable(
      diklatList,
      'Tidak ada riwayat diklat, seminar, workshop atau bimtek tercatat.',
      ['No', 'Nama Diklat / Seminar / Workshop / Bimtek', 'Lama (JP)', 'Tgl Pelaksanaan', 'No. Sertifikat', 'Tgl Sertifikat', 'Penyelenggara', 'Keterangan'],
      (r, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td class="fw-semibold">${escHtml(r.nama || '-')}</td>
          <td class="text-center">${escHtml(r.lamaJp || '-')}</td>
          <td>${escHtml(formatTanggalIndo(r.tanggalPelaksanaan))}</td>
          <td>${escHtml(r.noSertifikat || '-')}</td>
          <td>${escHtml(formatTanggalIndo(r.tanggalSertifikat))}</td>
          <td>${escHtml(r.penyelenggara || '-')}</td>
          <td>${escHtml(r.keterangan || '-')}</td>
        </tr>
      `
    );

    const tabelAnakHtml = buildTable(
      anakList,
      'Tidak ada data anak tercatat.',
      ['No', 'Nama Anak', 'NIK Anak', 'Tempat, Tgl Lahir', 'Status Anak', 'Istri/Suami Ke', 'L/P', 'Tunjangan', 'Kawin', 'Bekerja', 'Sekolah/Kuliah', 'Petugas Pengadilan (aa)'],
      (a, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td class="fw-semibold">${escHtml(a.nama || '-')}</td>
          <td>${escHtml(a.nik || '-')}</td>
          <td>${escHtml(a.tempatLahir || '-')}, ${escHtml(formatTanggalIndo(a.tanggalLahir))}</td>
          <td>${escHtml(a.statusAnak || '-')}</td>
          <td class="text-center">${escHtml(a.dariPasanganKe || '-')}</td>
          <td>${escHtml(a.jk || '-')}</td>
          <td>${escHtml(a.tunjangan || '-')}</td>
          <td>${escHtml(a.statusKawin || '-')}</td>
          <td>${escHtml(a.statusBekerja || '-')}</td>
          <td>${escHtml(a.statusSekolah || '-')}</td>
          <td>${escHtml(a.petugasPengadilan || '-')}</td>
        </tr>
      `
    );

    const htmlProfil = `
      <div class="profil-banner mb-4">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div class="d-flex align-items-center gap-3">
            <div class="profil-avatar">${renderAvatarContent(d.foto, d.nama)}</div>
            <div>
              <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                <span class="badge bg-warning text-dark fw-bold px-2 py-1">Kode: ${escHtml(d.kodeGuru || d.kode || '-')}</span>
                ${renderStatusBadge(d.status)}
              </div>
              <h4 class="fw-bold mb-1">${escHtml(d.nama || '-')}</h4>
              <div class="small" style="opacity:.9;">
                <i class="fas fa-briefcase me-1"></i> ${escHtml(d.jabatan || '-')}
                &nbsp;|&nbsp;
                <i class="fas fa-envelope me-1"></i> ${escHtml(d.email || '-')}
                &nbsp;|&nbsp;
                <i class="fas fa-phone me-1"></i> ${escHtml(d.noHp || '-')}
              </div>
            </div>
          </div>
          <div class="d-flex gap-2 flex-wrap">
            <div class="px-3 py-2 rounded-3" style="background:rgba(255,255,255,0.14);">
              <div style="font-size:.7rem;opacity:.85;text-transform:uppercase;">Masa Kerja Keseluruhan</div>
              <div class="fw-bold">${mkLive.tahun} Tahun ${mkLive.bulan} Bulan</div>
            </div>
            <div class="px-3 py-2 rounded-3" style="background:rgba(255,255,255,0.14);">
              <div style="font-size:.7rem;opacity:.85;text-transform:uppercase;">Batas Usia Pensiun (60 Thn)</div>
              <div class="fw-bold">${escHtml(bupTampil)}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-id-card"></i> Identitas Pribadi &amp; Alamat</div>
        <div class="profil-info-grid">
          ${item('NIP', d.nip)}
          ${item('NIK', d.nik)}
          ${item('NPWP', d.npwp)}
          ${item('NUPTK', d.nuptk)}
          ${item('No. Seri Karpeg', d.noSeriKarpeg)}
          ${item('Jenis Kelamin', d.jk === 'L' ? 'Laki-laki' : (d.jk === 'P' ? 'Perempuan' : d.jk))}
          ${item('Tempat, Tanggal Lahir', `${str(d.tempatLahir) || '-'}, ${formatTanggalIndo(d.tanggalLahir)}`)}
          ${item('Agama', d.agama)}
          ${item('Kebangsaan', d.kebangsaan)}
          ${item('Email', d.email)}
          ${item('No HP', d.noHp)}
        </div>
        <div class="profil-info-item mt-2">
          <div class="k">Alamat Lengkap</div>
          <div class="v">${escHtml(susunAlamatLengkap(d))}</div>
        </div>
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-briefcase"></i> Data Kepegawaian &amp; Penggajian</div>
        <div class="profil-info-grid">
          ${item('Pangkat', d.pangkat)}
          ${item('Golongan Ruang (Golru)', d.golru)}
          ${item('TMT Pangkat Terakhir', formatTanggalIndo(d.tmtPangkatTerakhir))}
          ${item('Jabatan', d.jabatan)}
          ${item('Status Kepegawaian', d.status)}
          ${item('TMT Capeg', formatTanggalIndo(d.tmtCapeg))}
          ${item('TMT SK Berkala Terakhir', formatTanggalIndo(d.tmtSkBerkalaTerakhir))}
          ${item('Tahun Sertifikasi', d.tahunSertifikasi)}
          ${item('SK Terakhir Yang Dimiliki', d.skTerakhir)}
          ${item('Digaji Menurut (PP/SK)', d.digajiMenurut)}
          ${item('Gaji Pokok', formatRupiah(d.gajiPokok))}
          ${item('Besarnya Penghasilan', formatRupiah(d.besarPenghasilan))}
          ${item('Tanggungan Keluarga', d.tanggunganKeluarga)}
          ${item('Masa Kerja Golongan', `${numInt(d.mkGolonganTahun)} Tahun ${numInt(d.mkGolonganBulan)} Bulan`)}
          ${item('Masa Kerja CPNS', `${numInt(d.mkCpnsTahun)} Tahun ${numInt(d.mkCpnsBulan)} Bulan`)}
          ${item('Masa Kerja Keseluruhan (Realtime)', `${mkLive.tahun} Tahun ${mkLive.bulan} Bulan`)}
          ${item('Batas Usia Pensiun (60 Tahun)', bupTampil)}
        </div>
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-graduation-cap"></i> Riwayat Pendidikan (${pendList.length})</div>
        ${tabelPend}
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-building"></i> Riwayat Pekerjaan (${pekList.length})</div>
        ${tabelPek}
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-trophy"></i> Riwayat Prestasi (${presList.length})</div>
        ${tabelPres}
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-medal"></i> Riwayat Penghargaan (${hrgList.length})</div>
        ${tabelHrg}
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-book-open"></i> Riwayat Hasil Karya (${karyaList.length})</div>
        ${tabelKarya}
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-chalkboard"></i> Riwayat Diklat, Seminar, Workshop atau Bimtek (${diklatList.length})</div>
        ${tabelDiklat}
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-ring"></i> Data Suami / Istri</div>
        <div class="profil-info-grid">
          ${item('Nama Suami / Istri', p.nama)}
          ${item('Tempat, Tanggal Lahir', `${str(p.tempatLahir) || '-'}, ${formatTanggalIndo(p.tanggalLahir)}`)}
          ${item('NIP / NIK', p.nipNik)}
          ${item('Pekerjaan', p.pekerjaan)}
          ${item('Tanggal Perkawinan', formatTanggalIndo(p.tanggalPerkawinan))}
          ${item('Istri / Suami Ke', p.pasanganKe)}
          ${item('Penghasilan', formatRupiah(p.penghasilan))}
        </div>
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-user-friends"></i> Data Orang Tua Pegawai</div>
        <div class="table-responsive">
          <table class="table table-sm table-bordered align-middle mb-0 profil-sub-table">
            <thead>
              <tr>
                <th>Hubungan</th>
                <th>NIK</th>
                <th>Nama Orang Tua</th>
                <th>Tempat Lahir</th>
                <th>Tanggal Lahir</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="fw-semibold">Ayah</td>
                <td>${escHtml(ayah.nik || '-')}</td>
                <td class="fw-semibold">${escHtml(ayah.nama || '-')}</td>
                <td>${escHtml(ayah.tempatLahir || '-')}</td>
                <td>${escHtml(formatTanggalIndo(ayah.tanggalLahir))}</td>
                <td>${escHtml(ayah.status || '-')}</td>
              </tr>
              <tr>
                <td class="fw-semibold">Ibu</td>
                <td>${escHtml(ibu.nik || '-')}</td>
                <td class="fw-semibold">${escHtml(ibu.nama || '-')}</td>
                <td>${escHtml(ibu.tempatLahir || '-')}</td>
                <td>${escHtml(formatTanggalIndo(ibu.tanggalLahir))}</td>
                <td>${escHtml(ibu.status || '-')}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="guru-section-box mb-0">
        <div class="guru-section-title"><i class="fas fa-child"></i> Data Anak (${anakList.length})</div>
        ${tabelAnakHtml}
      </div>
    `;

    document.getElementById('body-profil-guru-pro').innerHTML = htmlProfil;

    document.getElementById('btn-edit-dari-profil').onclick = () => {
      hideModalById('modalProfilGuruPro');
      setTimeout(() => bukaModalGuru(d._id), 250);
    };

    document.getElementById('btn-cetak-profil-guru').onclick = () => {
      const win = window.open('', '_blank', 'width=1120,height=740');
      win.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Profil Guru - ${escHtml(d.nama)}</title>
          <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css">
          <style>
            @page { size: A4 landscape; margin: 10mm; }
            body { padding: 14px; font-family: Arial, sans-serif; color: #0f172a; font-size: 11px; }
            .profil-banner { background: #1e3a8a !important; color: #fff !important; padding: 14px 18px; border-radius: 10px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .profil-avatar { width: 24mm; height: 32mm; aspect-ratio: 3 / 4; border-radius: 0 !important; border: 2px solid rgba(255,255,255,0.85); background: rgba(255,255,255,0.18); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.2rem; overflow: hidden; flex-shrink: 0; }
            .profil-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: center top; display: block; }
            .guru-section-box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; margin-bottom: 10px; page-break-inside: avoid; }
            .guru-section-title { font-weight: 800; font-size: 0.78rem; text-transform: uppercase; color: #1e3a8a; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 8px; }
            .profil-info-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
            .profil-info-item { border: 1px solid #e2e8f0; border-radius: 5px; padding: 5px 8px; }
            .profil-info-item .k { font-size: 0.65rem; color: #64748b; text-transform: uppercase; font-weight: 700; }
            .profil-info-item .v { font-size: 0.78rem; font-weight: 600; }
            .profil-sub-table { font-size: 0.68rem !important; }
            .profil-sub-table th, .profil-sub-table td { padding: 3px 5px !important; }
            .guru-badge { padding: 2px 7px; border-radius: 99px; font-size: 0.68rem; font-weight: 700; background: #fff; color: #1e3a8a; }
          </style>
        </head>
        <body>${htmlProfil}</body>
        </html>
      `);
      win.document.close();
      setTimeout(() => win.print(), 450);
    };

    showModalById('modalProfilGuruPro');
  }

  // ==========================================================================
  // 6. DOWNLOAD TEMPLATE EXCEL 8 SHEET (KOSONGAN / TERISI DATA GURU)
  // ==========================================================================
  const HEADER_SHEET_GURU = [
    'Kode Guru', 'Nama Lengkap', 'NIP', 'NIK', 'NPWP', 'NUPTK', 'No. Seri Karpeg', 'Jenis Kelamin (L/P)',
    'Tempat Lahir', 'Tanggal Lahir (YYYY-MM-DD)', 'Agama', 'Kebangsaan',
    'Pangkat', 'Golru', 'TMT Pangkat Terakhir (YYYY-MM-DD)', 'Jabatan',
    'Email', 'No HP', 'Status (PNS/PPPK/THL/Lainnya)',
    'Dusun', 'RT', 'RW', 'Desa', 'Kecamatan', 'Kabupaten',
    'TMT Capeg (YYYY-MM-DD)', 'TMT SK Berkala Terakhir (YYYY-MM-DD)', 'Tahun Sertifikasi',
    'Digaji Menurut (PP/SK)', 'Gaji Pokok',
    'Besarnya Penghasilan', 'Tanggungan Keluarga', 'SK Terakhir Yang Dimiliki',
    'MK Golongan (Tahun)', 'MK Golongan (Bulan)',
    'MK CPNS (Tahun)', 'MK CPNS (Bulan)',
    'MK Keseluruhan (Tahun)', 'MK Keseluruhan (Bulan)',
    'BUP (Bulan)', 'BUP (Tahun)',
    'Nama Suami/Istri', 'Tempat Lahir Pasangan', 'Tgl Lahir Pasangan (YYYY-MM-DD)',
    'NIP/NIK Pasangan', 'Pekerjaan Pasangan', 'Tgl Perkawinan (YYYY-MM-DD)',
    'Istri/Suami Ke', 'Penghasilan Pasangan',
    'NIK Ayah', 'Nama Ayah', 'Tempat Lahir Ayah', 'Tgl Lahir Ayah (YYYY-MM-DD)', 'Status Ayah (Masih Hidup/Meninggal)',
    'NIK Ibu', 'Nama Ibu', 'Tempat Lahir Ibu', 'Tgl Lahir Ibu (YYYY-MM-DD)', 'Status Ibu (Masih Hidup/Meninggal)'
  ];

  const HEADER_SHEET_PENDIDIKAN = [
    'Kode Guru', 'NIP Guru', 'NIK Guru', 'Nama Guru',
    'Tingkat Pendidikan', 'Jurusan', 'Nama Perguruan Tinggi/Sekolah',
    'Tahun Mulai', 'Tahun Lulus', 'No Ijazah', 'Tempat',
    'Pejabat Penandatangan', 'Gelar Depan', 'Gelar Belakang'
  ];

  const HEADER_SHEET_PEKERJAAN = [
    'Kode Guru', 'NIP Guru', 'NIK Guru', 'Nama Guru',
    'Skema (PNS/PPPK/Lainnya)', 'Pangkat', 'Golongan',
    'TMT Gol Mulai (YYYY-MM-DD)', 'TMT Gol Selesai (YYYY-MM-DD)',
    'Gaji Pokok', 'Pejabat yang Mengangkat', 'No SK',
    'Tanggal SK (YYYY-MM-DD)', 'Unit Kerja', 'Keterangan'
  ];

  const HEADER_SHEET_PRESTASI = [
    'Kode Guru', 'NIP Guru', 'NIK Guru', 'Nama Guru',
    'Tahun', 'Jenis Prestasi', 'Nama Prestasi', 'Tingkat', 'Juara',
    'Tanggal Sertifikat (YYYY-MM-DD)', 'No Sertifikat', 'Keterangan'
  ];

  const HEADER_SHEET_PENGHARGAAN = [
    'Kode Guru', 'NIP Guru', 'NIK Guru', 'Nama Guru',
    'Tahun', 'Jenis Penghargaan', 'Nama Penghargaan', 'Tingkat', 'Juara/Predikat',
    'Tanggal Sertifikat (YYYY-MM-DD)', 'No Sertifikat', 'Keterangan'
  ];

  const HEADER_SHEET_KARYA = [
    'Kode Guru', 'NIP Guru', 'NIK Guru', 'Nama Guru',
    'Nama Hasil Karya', 'Tahun',
    'Status Publikasi (Sudah Dipublikasikan/Belum Dipublikasikan)',
    'Tanggal Publikasi (YYYY-MM-DD)'
  ];

  const HEADER_SHEET_DIKLAT = [
    'Kode Guru', 'NIP Guru', 'NIK Guru', 'Nama Guru',
    'Nama Diklat/Seminar/Workshop/Bimtek',
    'Lama Bimtek/Sosialisasi/dll (JP)',
    'Tanggal Pelaksanaan (YYYY-MM-DD)',
    'No. Sertifikat', 'Tanggal Sertifikat (YYYY-MM-DD)',
    'Penyelenggara', 'Keterangan'
  ];

  const HEADER_SHEET_ANAK = [
    'Kode Guru', 'NIP Guru', 'NIK Guru', 'Nama Guru',
    'Nama Anak', 'NIK Anak', 'Tempat Lahir Anak', 'Tgl Lahir Anak (YYYY-MM-DD)',
    'Status Anak (Anak Kandung (ak)/Anak Tiri (at)/Anak Angkat (aa))',
    'Dari Istri/Suami Ke', 'Jenis Kelamin (Laki-laki/Perempuan)',
    'Dapat/Tidak Tunjangan (Dapat/Tidak)',
    'Status Kawin (Belum Kawin/Sudah Kawin)',
    'Status Bekerja (Belum Bekerja/Sudah Bekerja)',
    'Status Sekolah/Kuliah (Masih Sekolah/Kuliah/Tidak Sekolah/Kuliah)',
    'Petugas Pengadilan Khusus (aa)'
  ];

  function setupExcelSheet(wb, name, headers, fillArgb, textColsIdx1Based) {
    const sheet = wb.addWorksheet(name);
    const row = sheet.addRow(headers);
    row.height = 30;
    row.eachCell(cell => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb } };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
      };
    });
    headers.forEach((h, i) => {
      const col = sheet.getColumn(i + 1);
      col.width = Math.max(16, Math.min(34, h.length + 4));
      if (textColsIdx1Based && textColsIdx1Based.includes(i + 1)) {
        col.numFmt = '@';
      }
    });
    sheet.views = [{ state: 'frozen', ySplit: 1 }];
    return sheet;
  }

  async function downloadTemplateGuru() {
    initGuruProUI();
    const pilihan = await Swal.fire({
      title: 'Unduh Template Excel Guru (8 Sheet)',
      text: 'Pilih jenis template Excel yang ingin diunduh:',
      icon: 'question',
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonColor: '#2563eb',
      denyButtonColor: '#059669',
      cancelButtonColor: '#64748b',
      confirmButtonText: '<i class="fas fa-file me-1"></i> Template Kosongan',
      denyButtonText: `<i class="fas fa-database me-1"></i> Terisi Data Guru (${guruCache.length})`,
      cancelButtonText: 'Batal'
    });

    if (pilihan.isDismissed) return;
    const isiData = pilihan.isDenied;

    try {
      const wb = new ExcelJS.Workbook();
      const wsGuru = setupExcelSheet(wb, 'Data_Guru', HEADER_SHEET_GURU, 'FF1E3A8A', [1, 3, 4, 5, 6, 7, 18, 21, 22, 45, 50, 55]);
      const wsPend = setupExcelSheet(wb, 'Riwayat_Pendidikan', HEADER_SHEET_PENDIDIKAN, 'FF4338CA', [1, 2, 3, 10]);
      const wsPek  = setupExcelSheet(wb, 'Riwayat_Pekerjaan', HEADER_SHEET_PEKERJAAN, 'FF0F766E', [1, 2, 3, 12]);
      const wsPres = setupExcelSheet(wb, 'Riwayat_Prestasi', HEADER_SHEET_PRESTASI, 'FFB45309', [1, 2, 3, 11]);
      const wsHrg  = setupExcelSheet(wb, 'Riwayat_Penghargaan', HEADER_SHEET_PENGHARGAAN, 'FFBE123C', [1, 2, 3, 11]);
      const wsKarya = setupExcelSheet(wb, 'Riwayat_Hasil_Karya', HEADER_SHEET_KARYA, 'FF6D28D9', [1, 2, 3]);
      const wsDiklat = setupExcelSheet(wb, 'Riwayat_Diklat', HEADER_SHEET_DIKLAT, 'FF047857', [1, 2, 3, 8]);
      const wsAnak = setupExcelSheet(wb, 'Data_Anak', HEADER_SHEET_ANAK, 'FF0369A1', [1, 2, 3, 6]);

      if (isiData && guruCache.length) {
        guruCache.forEach(d => {
          const mk = hitungMasaKerjaKeseluruhan(d.tmtCapeg, d.mkCpnsTahun, d.mkCpnsBulan);
          const bup = hitungBUPGuru(d.tanggalLahir);
          const p = d.pasangan || {};
          const ortu = d.orangTua || {};
          const ayah = ortu.ayah || {};
          const ibu = ortu.ibu || {};
          const k = str(d.kodeGuru || d.kode);
          const nip = str(d.nip);
          const nik = str(d.nik);
          const nama = str(d.nama);

          wsGuru.addRow([
            k, nama, nip, nik, str(d.npwp), str(d.nuptk), str(d.noSeriKarpeg), str(d.jk),
            str(d.tempatLahir), str(d.tanggalLahir), str(d.agama), str(d.kebangsaan),
            str(d.pangkat), str(d.golru), str(d.tmtPangkatTerakhir), str(d.jabatan),
            str(d.email), str(d.noHp), str(d.status),
            str(d.dusun), str(d.rt), str(d.rw), str(d.desa), str(d.kecamatan), str(d.kabupaten),
            str(d.tmtCapeg), str(d.tmtSkBerkalaTerakhir), str(d.tahunSertifikasi),
            str(d.digajiMenurut), str(d.gajiPokok),
            str(d.besarPenghasilan), str(d.tanggunganKeluarga), str(d.skTerakhir),
            numInt(d.mkGolonganTahun), numInt(d.mkGolonganBulan),
            numInt(d.mkCpnsTahun), numInt(d.mkCpnsBulan),
            mk.tahun, mk.bulan,
            bup.bulan || str(d.bupBulan), bup.tahun || str(d.bupTahun),
            str(p.nama), str(p.tempatLahir), str(p.tanggalLahir),
            str(p.nipNik), str(p.pekerjaan), str(p.tanggalPerkawinan),
            str(p.pasanganKe), str(p.penghasilan),
            str(ayah.nik), str(ayah.nama), str(ayah.tempatLahir), str(ayah.tanggalLahir), str(ayah.status),
            str(ibu.nik), str(ibu.nama), str(ibu.tempatLahir), str(ibu.tanggalLahir), str(ibu.status)
          ]);

          (Array.isArray(d.riwayatPendidikan) ? d.riwayatPendidikan : []).forEach(r => {
            wsPend.addRow([
              k, nip, nik, nama,
              str(r.tingkat), str(r.jurusan), str(r.namaSekolah),
              str(r.tahunMulai), str(r.tahunLulus), str(r.noIjazah), str(r.tempat),
              str(r.pejabatPenandatangan), str(r.gelarDepan), str(r.gelarBelakang)
            ]);
          });

          (Array.isArray(d.riwayatPekerjaan) ? d.riwayatPekerjaan : []).forEach(r => {
            wsPek.addRow([
              k, nip, nik, nama,
              str(r.kategori || inferKategoriGolongan(r.golongan, '')),
              str(r.pangkat), str(r.golongan),
              str(r.tmtMulai), str(r.tmtSelesai), str(r.gajiPokok),
              str(r.pejabatMengangkat), str(r.noSk), str(r.tanggalSk),
              str(r.unitKerja), str(r.keterangan)
            ]);
          });

          (Array.isArray(d.riwayatPrestasi) ? d.riwayatPrestasi : []).forEach(r => {
            wsPres.addRow([
              k, nip, nik, nama,
              str(r.tahun), str(r.jenis), str(r.nama), str(r.tingkat), str(r.juara),
              str(r.tanggalSertifikat), str(r.noSertifikat), str(r.keterangan)
            ]);
          });

          (Array.isArray(d.riwayatPenghargaan) ? d.riwayatPenghargaan : []).forEach(r => {
            wsHrg.addRow([
              k, nip, nik, nama,
              str(r.tahun), str(r.jenis), str(r.nama), str(r.tingkat), str(r.juara),
              str(r.tanggalSertifikat), str(r.noSertifikat), str(r.keterangan)
            ]);
          });

          (Array.isArray(d.riwayatHasilKarya) ? d.riwayatHasilKarya : []).forEach(r => {
            wsKarya.addRow([
              k, nip, nik, nama,
              str(r.nama), str(r.tahun), str(r.statusPublikasi), str(r.tanggalPublikasi)
            ]);
          });

          (Array.isArray(d.riwayatDiklat) ? d.riwayatDiklat : []).forEach(r => {
            wsDiklat.addRow([
              k, nip, nik, nama,
              str(r.nama), str(r.lamaJp), str(r.tanggalPelaksanaan),
              str(r.noSertifikat), str(r.tanggalSertifikat),
              str(r.penyelenggara), str(r.keterangan)
            ]);
          });

          (Array.isArray(d.anak) ? d.anak : []).forEach(a => {
            wsAnak.addRow([
              k, nip, nik, nama,
              str(a.nama), str(a.nik), str(a.tempatLahir), str(a.tanggalLahir),
              str(a.statusAnak), str(a.dariPasanganKe), str(a.jk),
              str(a.tunjangan), str(a.statusKawin), str(a.statusBekerja),
              str(a.statusSekolah), str(a.petugasPengadilan)
            ]);
          });
        });
      }

      const buf = await wb.xlsx.writeBuffer();
      const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = isiData ? 'Data_Guru_SI_IPIN_Lengkap_8Sheet.xlsx' : 'Template_Kosong_Data_Guru_SI_IPIN_8Sheet.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('[Template Guru]', err);
      Swal.fire('Gagal Membuat Template', err.message || String(err), 'error');
    }
  }

  // ==========================================================================
  // 7. IMPOR EXCEL CERDAS (DETEKSI HEADER, 8 SHEET, UPDATE OTOMATIS JIKA SAMA)
  // ==========================================================================
  function createHeaderGetter(headerRow) {
    const map = {};
    (headerRow || []).forEach((h, i) => {
      const k = normHeader(h);
      if (k && map[k] === undefined) map[k] = i;
    });
    return {
      has(name) {
        return map[normHeader(name)] !== undefined;
      },
      get(row, name, fallbackIdx) {
        const key = normHeader(name);
        if (map[key] !== undefined) return row[map[key]];
        if (fallbackIdx !== undefined) return row[fallbackIdx];
        return '';
      }
    };
  }

  function bukaModalImpor() {
    initGuruProUI();
    importedParsedData = [];
    importedPresentSheets = {};
    document.getElementById('input-file-impor-guru').value = '';
    document.getElementById('impor-preview-box').classList.add('d-none');
    document.getElementById('impor-preview-tbody').innerHTML = '';
    document.getElementById('btn-proses-impor-guru').disabled = true;
    showModalById('modalImporGuruPro');
  }

  async function handleFileImporSelected(e) {
    const file = e.target.files[0];
    if (!file) return;

    const db = getDB();
    const COL = getCol();
    let existingList = guruCache.slice();
    if (db) {
      try {
        const freshSnap = await db.collection(COL.GURU).get();
        existingList = freshSnap.docs.map(doc => Object.assign({ _id: doc.id }, doc.data()));
        guruCache = existingList;
        guruById = {};
        existingList.forEach(item => { guruById[item._id] = item; });
      } catch (_) {}
    }

    const reader = new FileReader();
    reader.onload = function (evt) {
      try {
        const data = new Uint8Array(evt.target.result);
        const wb = XLSX.read(data, { type: 'array' });

        const sheetGuruName = wb.SheetNames.includes('Data_Guru') ? 'Data_Guru' : wb.SheetNames[0];
        const rowsGuru = XLSX.utils.sheet_to_json(wb.Sheets[sheetGuruName], { header: 1, defval: '' });
        if (!rowsGuru.length) {
          Swal.fire('File Kosong', 'Sheet Data_Guru tidak memiliki baris header.', 'warning');
          return;
        }

        const hg = createHeaderGetter(rowsGuru[0]);
        const hasNpwpCol = hg.has('NPWP');

        const parsed = [];
        for (let i = 1; i < rowsGuru.length; i++) {
          const r = rowsGuru[i];
          if (!r) continue;
          const kodeGuru = str(hg.get(r, 'Kode Guru', 0));
          const nama = str(hg.get(r, 'Nama Lengkap', 1));
          if (!kodeGuru && !nama) continue;

          const nip = str(hg.get(r, 'NIP', 2));
          const nik = str(hg.get(r, 'NIK', 3));
          const tglLahir = parseExcelDate(hg.get(r, 'Tanggal Lahir (YYYY-MM-DD)'));
          const tmtCapeg = parseExcelDate(hg.get(r, 'TMT Capeg (YYYY-MM-DD)'));
          const mkCpnsThn = numInt(hg.get(r, 'MK CPNS (Tahun)'));
          const mkCpnsBln = numInt(hg.get(r, 'MK CPNS (Bulan)'));
          const mkTotal = hitungMasaKerjaKeseluruhan(tmtCapeg, mkCpnsThn, mkCpnsBln);
          const bup = hitungBUPGuru(tglLahir);

          const item = {
            kodeGuru: kodeGuru,
            kode: kodeGuru,
            nama: nama,
            nip: nip,
            nik: nik,
            jk: str(hg.get(r, 'Jenis Kelamin (L/P)')),
            tempatLahir: str(hg.get(r, 'Tempat Lahir')),
            tanggalLahir: tglLahir,
            agama: str(hg.get(r, 'Agama')),
            kebangsaan: str(hg.get(r, 'Kebangsaan')),
            pangkat: str(hg.get(r, 'Pangkat')),
            golru: str(hg.get(r, 'Golru')),
            tmtPangkatTerakhir: parseExcelDate(hg.get(r, 'TMT Pangkat Terakhir (YYYY-MM-DD)')),
            jabatan: str(hg.get(r, 'Jabatan')),
            email: str(hg.get(r, 'Email')),
            noHp: str(hg.get(r, 'No HP')),
            status: str(hg.get(r, 'Status (PNS/PPPK/THL/Lainnya)')),
            dusun: str(hg.get(r, 'Dusun')),
            rt: str(hg.get(r, 'RT')),
            rw: str(hg.get(r, 'RW')),
            desa: str(hg.get(r, 'Desa')),
            kecamatan: str(hg.get(r, 'Kecamatan')),
            kabupaten: str(hg.get(r, 'Kabupaten')),
            tmtCapeg: tmtCapeg,
            digajiMenurut: str(hg.get(r, 'Digaji Menurut (PP/SK)')),
            gajiPokok: str(hg.get(r, 'Gaji Pokok')),
            besarPenghasilan: str(hg.get(r, 'Besarnya Penghasilan')),
            tanggunganKeluarga: str(hg.get(r, 'Tanggungan Keluarga')),
            skTerakhir: str(hg.get(r, 'SK Terakhir Yang Dimiliki')),
            mkGolonganTahun: numInt(hg.get(r, 'MK Golongan (Tahun)')),
            mkGolonganBulan: numInt(hg.get(r, 'MK Golongan (Bulan)')),
            mkCpnsTahun: mkCpnsThn,
            mkCpnsBulan: mkCpnsBln,
            mkKeseluruhanTahun: mkTotal.tahun,
            mkKeseluruhanBulan: mkTotal.bulan,
            bupBulan: bup.bulan || str(hg.get(r, 'BUP (Bulan)')),
            bupTahun: bup.tahun || str(hg.get(r, 'BUP (Tahun)')),
            pasangan: {
              nama: str(hg.get(r, 'Nama Suami/Istri')),
              tempatLahir: str(hg.get(r, 'Tempat Lahir Pasangan')),
              tanggalLahir: parseExcelDate(hg.get(r, 'Tgl Lahir Pasangan (YYYY-MM-DD)')),
              nipNik: str(hg.get(r, 'NIP/NIK Pasangan')),
              pekerjaan: str(hg.get(r, 'Pekerjaan Pasangan')),
              tanggalPerkawinan: parseExcelDate(hg.get(r, 'Tgl Perkawinan (YYYY-MM-DD)')),
              pasanganKe: str(hg.get(r, 'Istri/Suami Ke')),
              penghasilan: str(hg.get(r, 'Penghasilan Pasangan'))
            },
            updatedAt: Date.now()
          };

          if (hasNpwpCol) item.npwp = str(hg.get(r, 'NPWP'));
          if (hg.has('NUPTK')) item.nuptk = str(hg.get(r, 'NUPTK'));
          if (hg.has('No. Seri Karpeg')) item.noSeriKarpeg = str(hg.get(r, 'No. Seri Karpeg'));
          if (hg.has('TMT SK Berkala Terakhir (YYYY-MM-DD)')) {
            item.tmtSkBerkalaTerakhir = parseExcelDate(hg.get(r, 'TMT SK Berkala Terakhir (YYYY-MM-DD)'));
          }
          if (hg.has('Tahun Sertifikasi')) item.tahunSertifikasi = str(hg.get(r, 'Tahun Sertifikasi'));
          if (hg.has('NIK Ayah') || hg.has('Nama Ayah') || hg.has('NIK Ibu') || hg.has('Nama Ibu')) {
            item.orangTua = {
              ayah: {
                nik: str(hg.get(r, 'NIK Ayah')),
                nama: str(hg.get(r, 'Nama Ayah')),
                tempatLahir: str(hg.get(r, 'Tempat Lahir Ayah')),
                tanggalLahir: parseExcelDate(hg.get(r, 'Tgl Lahir Ayah (YYYY-MM-DD)')),
                status: str(hg.get(r, 'Status Ayah (Masih Hidup/Meninggal)'))
              },
              ibu: {
                nik: str(hg.get(r, 'NIK Ibu')),
                nama: str(hg.get(r, 'Nama Ibu')),
                tempatLahir: str(hg.get(r, 'Tempat Lahir Ibu')),
                tanggalLahir: parseExcelDate(hg.get(r, 'Tgl Lahir Ibu (YYYY-MM-DD)')),
                status: str(hg.get(r, 'Status Ibu (Masih Hidup/Meninggal)'))
              }
            };
          }

          // Cek kecocokan guru eksisting (Kode Guru, NIP, NIK)
          const match = cariGuruEksisting(item, existingList);
          item._matchId = match ? match.doc._id : null;
          item._matchAlasan = match ? match.alasan : '';
          item._oldNip = match ? str(match.doc.nip) : '';

          parsed.push(item);
        }

        const maps = buildGuruLookupMaps(parsed);
        const present = {
          riwayatPendidikan: wb.SheetNames.includes('Riwayat_Pendidikan'),
          riwayatPekerjaan: wb.SheetNames.includes('Riwayat_Pekerjaan'),
          riwayatPrestasi: wb.SheetNames.includes('Riwayat_Prestasi'),
          riwayatPenghargaan: wb.SheetNames.includes('Riwayat_Penghargaan'),
          riwayatHasilKarya: wb.SheetNames.includes('Riwayat_Hasil_Karya'),
          riwayatDiklat: wb.SheetNames.includes('Riwayat_Diklat'),
          anak: wb.SheetNames.includes('Data_Anak')
        };

        // Inisialisasi array kosong HANYA untuk sheet yang hadir di workbook (agar sheet yang tidak ada tidak menghapus data lama di Firestore)
        parsed.forEach(item => {
          Object.keys(present).forEach(field => {
            if (present[field]) item[field] = [];
          });
        });

        // Parse Sheet 2: Riwayat_Pendidikan
        if (present.riwayatPendidikan) {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets['Riwayat_Pendidikan'], { header: 1, defval: '' });
          const h = createHeaderGetter(rows[0]);
          for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r) continue;
            const obj = {
              tingkat: str(h.get(r, 'Tingkat Pendidikan')),
              jurusan: str(h.get(r, 'Jurusan')),
              namaSekolah: str(h.get(r, 'Nama Perguruan Tinggi/Sekolah')),
              tahunMulai: str(h.get(r, 'Tahun Mulai')),
              tahunLulus: str(h.get(r, 'Tahun Lulus')),
              noIjazah: str(h.get(r, 'No Ijazah')),
              tempat: str(h.get(r, 'Tempat')),
              pejabatPenandatangan: str(h.get(r, 'Pejabat Penandatangan')),
              gelarDepan: str(h.get(r, 'Gelar Depan')),
              gelarBelakang: str(h.get(r, 'Gelar Belakang'))
            };
            if (!Object.values(obj).some(Boolean)) continue;
            pushToMatchedGuru(maps, h.get(r, 'Kode Guru'), h.get(r, 'NIP Guru'), h.get(r, 'NIK Guru'), h.get(r, 'Nama Guru'), 'riwayatPendidikan', obj);
          }
        }

        // Parse Sheet 3: Riwayat_Pekerjaan
        if (present.riwayatPekerjaan) {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets['Riwayat_Pekerjaan'], { header: 1, defval: '' });
          const h = createHeaderGetter(rows[0]);
          for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r) continue;
            const gol = str(h.get(r, 'Golongan'));
            const kat = inferKategoriGolongan(gol, str(h.get(r, 'Skema (PNS/PPPK/Lainnya)')));
            const pangkatRaw = str(h.get(r, 'Pangkat'));
            const pangkatAuto = pangkatRaw || (kat === 'PNS' ? (MAP_PANGKAT_PNS[gol] || '') : (kat === 'PPPK' ? (MAP_PANGKAT_PPPK[gol] || '') : ''));
            const obj = {
              kategori: kat,
              pangkat: pangkatAuto,
              golongan: gol,
              tmtMulai: parseExcelDate(h.get(r, 'TMT Gol Mulai (YYYY-MM-DD)')),
              tmtSelesai: parseExcelDate(h.get(r, 'TMT Gol Selesai (YYYY-MM-DD)')),
              gajiPokok: str(h.get(r, 'Gaji Pokok')),
              pejabatMengangkat: str(h.get(r, 'Pejabat yang Mengangkat')),
              noSk: str(h.get(r, 'No SK')),
              tanggalSk: parseExcelDate(h.get(r, 'Tanggal SK (YYYY-MM-DD)')),
              unitKerja: str(h.get(r, 'Unit Kerja')),
              keterangan: str(h.get(r, 'Keterangan'))
            };
            if (!obj.pangkat && !obj.golongan && !obj.noSk && !obj.unitKerja && !obj.tmtMulai) continue;
            pushToMatchedGuru(maps, h.get(r, 'Kode Guru'), h.get(r, 'NIP Guru'), h.get(r, 'NIK Guru'), h.get(r, 'Nama Guru'), 'riwayatPekerjaan', obj);
          }
        }

        // Parse Sheet 4: Riwayat_Prestasi
        if (present.riwayatPrestasi) {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets['Riwayat_Prestasi'], { header: 1, defval: '' });
          const h = createHeaderGetter(rows[0]);
          for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r) continue;
            const obj = {
              tahun: str(h.get(r, 'Tahun')),
              jenis: str(h.get(r, 'Jenis Prestasi')),
              nama: str(h.get(r, 'Nama Prestasi')),
              tingkat: str(h.get(r, 'Tingkat')),
              juara: str(h.get(r, 'Juara')),
              tanggalSertifikat: parseExcelDate(h.get(r, 'Tanggal Sertifikat (YYYY-MM-DD)')),
              noSertifikat: str(h.get(r, 'No Sertifikat')),
              keterangan: str(h.get(r, 'Keterangan'))
            };
            if (!Object.values(obj).some(Boolean)) continue;
            pushToMatchedGuru(maps, h.get(r, 'Kode Guru'), h.get(r, 'NIP Guru'), h.get(r, 'NIK Guru'), h.get(r, 'Nama Guru'), 'riwayatPrestasi', obj);
          }
        }

        // Parse Sheet 5: Riwayat_Penghargaan
        if (present.riwayatPenghargaan) {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets['Riwayat_Penghargaan'], { header: 1, defval: '' });
          const h = createHeaderGetter(rows[0]);
          for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r) continue;
            const obj = {
              tahun: str(h.get(r, 'Tahun')),
              jenis: str(h.get(r, 'Jenis Penghargaan')),
              nama: str(h.get(r, 'Nama Penghargaan')),
              tingkat: str(h.get(r, 'Tingkat')),
              juara: str(h.get(r, 'Juara/Predikat')),
              tanggalSertifikat: parseExcelDate(h.get(r, 'Tanggal Sertifikat (YYYY-MM-DD)')),
              noSertifikat: str(h.get(r, 'No Sertifikat')),
              keterangan: str(h.get(r, 'Keterangan'))
            };
            if (!Object.values(obj).some(Boolean)) continue;
            pushToMatchedGuru(maps, h.get(r, 'Kode Guru'), h.get(r, 'NIP Guru'), h.get(r, 'NIK Guru'), h.get(r, 'Nama Guru'), 'riwayatPenghargaan', obj);
          }
        }

        // Parse Sheet 6: Riwayat_Hasil_Karya
        if (present.riwayatHasilKarya) {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets['Riwayat_Hasil_Karya'], { header: 1, defval: '' });
          const h = createHeaderGetter(rows[0]);
          for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r) continue;
            const statusPub = str(h.get(r, 'Status Publikasi (Sudah Dipublikasikan/Belum Dipublikasikan)'));
            const obj = {
              nama: str(h.get(r, 'Nama Hasil Karya')),
              tahun: str(h.get(r, 'Tahun')),
              statusPublikasi: statusPub,
              tanggalPublikasi: statusPub === 'Sudah Dipublikasikan' ? parseExcelDate(h.get(r, 'Tanggal Publikasi (YYYY-MM-DD)')) : ''
            };
            if (!Object.values(obj).some(Boolean)) continue;
            pushToMatchedGuru(maps, h.get(r, 'Kode Guru'), h.get(r, 'NIP Guru'), h.get(r, 'NIK Guru'), h.get(r, 'Nama Guru'), 'riwayatHasilKarya', obj);
          }
        }

        // Parse Sheet 7: Riwayat_Diklat
        if (present.riwayatDiklat) {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets['Riwayat_Diklat'], { header: 1, defval: '' });
          const h = createHeaderGetter(rows[0]);
          for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r) continue;
            const obj = {
              nama: str(h.get(r, 'Nama Diklat/Seminar/Workshop/Bimtek')),
              lamaJp: str(h.get(r, 'Lama Bimtek/Sosialisasi/dll (JP)')),
              tanggalPelaksanaan: parseExcelDate(h.get(r, 'Tanggal Pelaksanaan (YYYY-MM-DD)')),
              noSertifikat: str(h.get(r, 'No. Sertifikat')),
              tanggalSertifikat: parseExcelDate(h.get(r, 'Tanggal Sertifikat (YYYY-MM-DD)')),
              penyelenggara: str(h.get(r, 'Penyelenggara')),
              keterangan: str(h.get(r, 'Keterangan'))
            };
            if (!Object.values(obj).some(Boolean)) continue;
            pushToMatchedGuru(maps, h.get(r, 'Kode Guru'), h.get(r, 'NIP Guru'), h.get(r, 'NIK Guru'), h.get(r, 'Nama Guru'), 'riwayatDiklat', obj);
          }
        }

        // Parse Sheet 8: Data_Anak (+ NIK Anak)
        if (present.anak) {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets['Data_Anak'], { header: 1, defval: '' });
          const h = createHeaderGetter(rows[0]);
          for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r) continue;
            const obj = {
              nama: str(h.get(r, 'Nama Anak')),
              nik: h.has('NIK Anak') ? str(h.get(r, 'NIK Anak')) : '',
              tempatLahir: str(h.get(r, 'Tempat Lahir Anak')),
              tanggalLahir: parseExcelDate(h.get(r, 'Tgl Lahir Anak (YYYY-MM-DD)')),
              statusAnak: str(h.get(r, 'Status Anak (Anak Kandung (ak)/Anak Tiri (at)/Anak Angkat (aa))')),
              dariPasanganKe: str(h.get(r, 'Dari Istri/Suami Ke')),
              jk: str(h.get(r, 'Jenis Kelamin (Laki-laki/Perempuan)')),
              tunjangan: str(h.get(r, 'Dapat/Tidak Tunjangan (Dapat/Tidak)')),
              statusKawin: str(h.get(r, 'Status Kawin (Belum Kawin/Sudah Kawin)')),
              statusBekerja: str(h.get(r, 'Status Bekerja (Belum Bekerja/Sudah Bekerja)')),
              statusSekolah: str(h.get(r, 'Status Sekolah/Kuliah (Masih Sekolah/Kuliah/Tidak Sekolah/Kuliah)')),
              petugasPengadilan: str(h.get(r, 'Petugas Pengadilan Khusus (aa)'))
            };
            if (!obj.nama && !obj.nik && !obj.tanggalLahir) continue;
            pushToMatchedGuru(maps, h.get(r, 'Kode Guru'), h.get(r, 'NIP Guru'), h.get(r, 'NIK Guru'), h.get(r, 'Nama Guru'), 'anak', obj);
          }
        }

        importedParsedData = parsed;
        importedPresentSheets = present;

        const previewBox = document.getElementById('impor-preview-box');
        const tbody = document.getElementById('impor-preview-tbody');
        const summary = document.getElementById('impor-summary-text');
        const btn = document.getElementById('btn-proses-impor-guru');

        if (!parsed.length) {
          Swal.fire('File Kosong', 'Tidak ditemukan baris data guru pada file Excel tersebut.', 'warning');
          previewBox.classList.add('d-none');
          btn.disabled = true;
          return;
        }

        const jmlUpdate = parsed.filter(x => !!x._matchId).length;
        const jmlBaru = parsed.length - jmlUpdate;
        summary.innerHTML = `<i class="fas fa-check-circle me-1"></i> Berhasil membaca <strong>${parsed.length} guru</strong> (<strong class="text-primary">${jmlUpdate} UPDATE</strong> data lama, <strong class="text-success">${jmlBaru} BARU</strong>). Siap disimpan ke Cloud Firestore.`;

        tbody.innerHTML = parsed.slice(0, 100).map(item => {
          const aksiBadge = item._matchId
            ? `<span class="badge badge-impor-update" title="${escHtml(item._matchAlasan)}">UPDATE</span>`
            : `<span class="badge badge-impor-baru">BARU</span>`;
          const infoArr = [];
          if (present.riwayatPendidikan) infoArr.push(`Pend:${item.riwayatPendidikan.length}`);
          if (present.riwayatPekerjaan) infoArr.push(`Pek:${item.riwayatPekerjaan.length}`);
          if (present.riwayatPrestasi) infoArr.push(`Pres:${item.riwayatPrestasi.length}`);
          if (present.riwayatPenghargaan) infoArr.push(`Hrg:${item.riwayatPenghargaan.length}`);
          if (present.riwayatHasilKarya) infoArr.push(`Karya:${item.riwayatHasilKarya.length}`);
          if (present.riwayatDiklat) infoArr.push(`Diklat:${item.riwayatDiklat.length}`);
          if (present.anak) infoArr.push(`Anak:${item.anak.length}`);
          return `
            <tr>
              <td class="text-center">${aksiBadge}</td>
              <td>${escHtml(item.kodeGuru || '-')}</td>
              <td class="fw-semibold">${escHtml(item.nama)}</td>
              <td>${escHtml(item.nip || '-')}</td>
              <td>${escHtml(item.nik || '-')}</td>
              <td>${escHtml(item.status || '-')}</td>
              <td class="small text-muted">${escHtml(infoArr.join(' · ') || 'Hanya Data_Guru')}</td>
            </tr>
          `;
        }).join('');

        previewBox.classList.remove('d-none');
        btn.disabled = false;
      } catch (err) {
        console.error('[Baca Excel]', err);
        Swal.fire('Format File Tidak Valid', err.message || String(err), 'error');
      }
    };
    reader.readAsArrayBuffer(file);
  }

  async function prosesSimpanImporFirestore() {
    if (!importedParsedData.length) return;
    const db = getDB();
    const COL = getCol();
    if (!db) return;

    const btn = document.getElementById('btn-proses-impor-guru');
    btn.disabled = true;
    Swal.fire({ title: 'Menyimpan ke Firestore...', html: 'Mohon tunggu hingga proses pembaruan selesai.', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
      let jmlBaru = 0;
      let jmlUpdate = 0;
      const CHUNK = 350;

      for (let i = 0; i < importedParsedData.length; i += CHUNK) {
        const batch = db.batch();
        const slice = importedParsedData.slice(i, i + CHUNK);
        slice.forEach(rawItem => {
          const existId = rawItem._matchId;
          const payload = Object.assign({}, rawItem);
          delete payload._matchId;
          delete payload._matchAlasan;
          delete payload._oldNip;

          const ref = existId ? db.collection(COL.GURU).doc(existId) : db.collection(COL.GURU).doc();
          if (existId) {
            jmlUpdate++;
          } else {
            payload.createdAt = Date.now();
            jmlBaru++;
          }
          batch.set(ref, payload, { merge: true });
        });
        await batch.commit();
      }

      for (const rawItem of importedParsedData) {
        if (rawItem.nip && rawItem.nip !== '-') {
          await sinkronAkunGuru(rawItem.nip, rawItem.nama, rawItem._oldNip || '');
        }
      }

      hideModalById('modalImporGuruPro');
      await loadDataGuru();
      Swal.fire('Impor Selesai', `Berhasil memperbarui ${jmlUpdate} data guru dan menambahkan ${jmlBaru} data guru baru ke Cloud Firestore.`, 'success');
    } catch (err) {
      console.error('[Impor Firestore]', err);
      Swal.fire('Gagal Impor', err.message || String(err), 'error');
    } finally {
      btn.disabled = false;
    }
  }

  // ==========================================================================
  // 8. EKSPOR FUNGSI GLOBAL AGAR LANGSUNG TERHUBUNG KE TOMBOL HTML
  // ==========================================================================
  global.loadDataGuru = loadDataGuru;
  global.bukaModalGuru = bukaModalGuru;
  global.editGuru = editGuru;
  global.hapusGuru = hapusGuru;
  global.lihatProfilGuru = lihatProfilGuru;
  global.downloadTemplateGuru = downloadTemplateGuru;
  global.bukaModalImpor = bukaModalImpor;

})(window);

/**
 * ============================================================================
 * SI IPIN - MODUL MANAJEMEN DATA TENDIK PRO (CLOUD FIRESTORE)
 * Fitur Lengkap (Sama Persis dengan Data Guru Pro):
 * - Tanpa Kode Guru + Kolom "Tugas Sebagai" tepat di sebelah kanan Jabatan
 * - Tabel Modern (13 Kolom) + Kartu Statistik + Filter/Pencarian DataTables
 * - Modal Form 9 Tab Scrollable:
 *   1. Identitas & Alamat (+ NPWP, NUPTK, No. Seri Karpeg)
 *   2. Kepegawaian & Penggajian (+ Tugas Sebagai, Masa Kerja Realtime & BUP Otomatis)
 *   3. Riwayat Pendidikan (Dinamis)
 *   4. Riwayat Pekerjaan (Dinamis + Golongan PNS/PPPK Otomatis & Lainnya)
 *   5. Riwayat Prestasi (Dinamis)
 *   6. Riwayat Penghargaan (Dinamis)
 *   7. Riwayat Hasil Karya (Dinamis + Tanggal Publikasi Kondisional)
 *   8. Riwayat Diklat, Seminar, Workshop atau Bimtek (Dinamis)
 *   9. Data Keluarga (Suami/Istri + Orang Tua Pegawai + Data Anak Dinamis + NIK Anak)
 * - Lihat Profil Lengkap Elegan + Cetak Profil (A4 Landscape)
 * - Template Excel 8 Sheet (Pilihan Kosongan / Terisi Data Tendik)
 * - Impor Excel Cerdas (Update otomatis jika NIP/NIK cocok)
 * - Hapus Permanen dari Aplikasi & Cloud Firestore (termasuk akun login)
 * ============================================================================
 */
(function (global) {
  'use strict';

  // Ubah ke 58 jika BUP Tendik ingin diset 58 tahun (default 60 agar sama persis dengan Data Guru)
  const BUP_USIA_TENDIK = 60;

  const NAMA_BULAN = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const STATUS_STANDAR = ['PNS', 'PPPK', 'THL'];

  const TINGKAT_PENDIDIKAN_OPTS = [
    'SD', 'MI', 'SMP', 'MTs', 'SMA', 'SMK', 'MA',
    'D1', 'D2', 'D3', 'D4', 'S1', 'S2', 'S3', 'Profesi', 'Lainnya'
  ];

  const TINGKAT_PRESTASI_OPTS = [
    'Sekolah', 'Kecamatan', 'Kabupaten', 'Provinsi', 'Nasional', 'Internasional', 'Lainnya'
  ];

  const GOLONGAN_PNS = [
    { gol: 'I/a', pangkat: 'Juru Muda' },
    { gol: 'I/b', pangkat: 'Juru Muda Tingkat I' },
    { gol: 'I/c', pangkat: 'Juru' },
    { gol: 'I/d', pangkat: 'Juru Tingkat I' },
    { gol: 'II/a', pangkat: 'Pengatur Muda' },
    { gol: 'II/b', pangkat: 'Pengatur Muda Tingkat I' },
    { gol: 'II/c', pangkat: 'Pengatur' },
    { gol: 'II/d', pangkat: 'Pengatur Tingkat I' },
    { gol: 'III/a', pangkat: 'Penata Muda' },
    { gol: 'III/b', pangkat: 'Penata Muda Tingkat I' },
    { gol: 'III/c', pangkat: 'Penata' },
    { gol: 'III/d', pangkat: 'Penata Tingkat I' },
    { gol: 'IV/a', pangkat: 'Pembina' },
    { gol: 'IV/b', pangkat: 'Pembina Tingkat I' },
    { gol: 'IV/c', pangkat: 'Pembina Utama Muda' },
    { gol: 'IV/d', pangkat: 'Pembina Utama Madya' },
    { gol: 'IV/e', pangkat: 'Pembina Utama' }
  ];

  const GOLONGAN_PPPK = [
    { gol: 'I', pangkat: 'Golongan I' },
    { gol: 'II', pangkat: 'Golongan II' },
    { gol: 'III', pangkat: 'Golongan III' },
    { gol: 'IV', pangkat: 'Golongan IV' },
    { gol: 'V', pangkat: 'Golongan V' },
    { gol: 'VI', pangkat: 'Golongan VI' },
    { gol: 'VII', pangkat: 'Golongan VII' },
    { gol: 'VIII', pangkat: 'Golongan VIII' },
    { gol: 'IX', pangkat: 'Golongan IX' },
    { gol: 'X', pangkat: 'Golongan X' },
    { gol: 'XI', pangkat: 'Golongan XI' },
    { gol: 'XII', pangkat: 'Golongan XII' },
    { gol: 'XIII', pangkat: 'Golongan XIII' },
    { gol: 'XIV', pangkat: 'Golongan XIV' },
    { gol: 'XV', pangkat: 'Golongan XV' },
    { gol: 'XVI', pangkat: 'Golongan XVI' },
    { gol: 'XVII', pangkat: 'Golongan XVII' }
  ];

  const MAP_PANGKAT_PNS = {};
  GOLONGAN_PNS.forEach(x => { MAP_PANGKAT_PNS[x.gol] = x.pangkat; });

  const MAP_PANGKAT_PPPK = {};
  GOLONGAN_PPPK.forEach(x => { MAP_PANGKAT_PPPK[x.gol] = x.pangkat; });

  let tendikCache = [];
  let tendikById = {};
  let importedTendikData = [];
  let importedTendikSheets = {};
  let tendikUiInitialized = false;

  // ==========================================================================
  // 1. HELPER UMUM, FORMATTER & PERHITUNGAN OTOMATIS
  // ==========================================================================
  function getDB() {
    if (global.SIIPIN_DB) return global.SIIPIN_DB;
    if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) {
      return firebase.firestore();
    }
    return null;
  }

  function getCol() {
    const base = global.SIIPIN_COL || {};
    return {
      TENDIK: base.TENDIK || 'tendik',
      AKUN: base.AKUN || 'akun'
    };
  }

  function str(v) {
    return (v === undefined || v === null) ? '' : String(v).trim();
  }

  function normId(v) {
    const s = str(v).replace(/\s+/g, '').toLowerCase();
    return (!s || s === '-') ? '' : s;
  }

  function normHeader(v) {
    return str(v).toLowerCase().replace(/\s+/g, ' ');
  }

  function escHtml(text) {
    return str(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function numInt(v) {
    const n = parseInt(String(v || '').replace(/[^\d-]/g, ''), 10);
    return isNaN(n) ? 0 : n;
  }

  function formatTanggalIndo(iso) {
    const s = str(iso);
    if (!s) return '-';
    const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (!m) return s;
    const bln = NAMA_BULAN[parseInt(m[2], 10) - 1];
    return bln ? `${parseInt(m[3], 10)} ${bln} ${m[1]}` : s;
  }

  function formatRupiah(val) {
    const s = str(val);
    if (!s) return '-';
    const angka = parseInt(s.replace(/[^\d]/g, ''), 10);
    if (isNaN(angka)) return s;
    return 'Rp ' + angka.toLocaleString('id-ID');
  }

  function parseExcelDate(val) {
    if (!val && val !== 0) return '';
    if (val instanceof Date && !isNaN(val.getTime())) {
      const y = val.getFullYear();
      const m = String(val.getMonth() + 1).padStart(2, '0');
      const d = String(val.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    if (typeof val === 'number' && val > 20000 && val < 80000) {
      const utcDays = Math.floor(val - 25569);
      const dt = new Date(utcDays * 86400 * 1000);
      const y = dt.getUTCFullYear();
      const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
      const d = String(dt.getUTCDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    const s = str(val);
    if (/^\d{4}-\d{1,2}-\d{1,2}/.test(s)) {
      const p = s.slice(0, 10).split('-');
      return `${p[0]}-${p[1].padStart(2, '0')}-${p[2].padStart(2, '0')}`;
    }
    const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (dmy) {
      return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
    }
    return s;
  }

  // Hitung Masa Kerja Keseluruhan REALTIME: (Hari Ini - TMT Capeg) + Masa Kerja CPNS
  function hitungMasaKerjaKeseluruhan(tmtCapeg, mkCpnsThn, mkCpnsBln) {
    let totalBulan = 0;
    const s = str(tmtCapeg);
    const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) {
      const capeg = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
      const now = new Date();
      let diffBulan = (now.getFullYear() - capeg.getFullYear()) * 12 + (now.getMonth() - capeg.getMonth());
      if (now.getDate() < capeg.getDate()) diffBulan -= 1;
      if (diffBulan > 0) totalBulan += diffBulan;
    }
    totalBulan += Math.max(0, numInt(mkCpnsThn)) * 12 + Math.max(0, numInt(mkCpnsBln));
    if (totalBulan < 0) totalBulan = 0;
    return {
      tahun: Math.floor(totalBulan / 12),
      bulan: totalBulan % 12
    };
  }

  // Hitung Batas Usia Pensiun (BUP) Tendik
  function hitungBUPTendik(tglLahir) {
    const s = str(tglLahir);
    const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (!m) return { bulan: '', tahun: '' };
    const thn = parseInt(m[1], 10);
    const blnIdx = parseInt(m[2], 10) - 1;
    if (blnIdx < 0 || blnIdx > 11) return { bulan: '', tahun: '' };
    return {
      bulan: NAMA_BULAN[blnIdx],
      tahun: String(thn + BUP_USIA_TENDIK)
    };
  }

  function inferKategoriGolongan(gol, kategori) {
    const k = str(kategori).toUpperCase();
    if (k === 'PNS' || k === 'PPPK') return k;
    if (k === 'LAINNYA') return 'Lainnya';
    const g = str(gol);
    if (!g) return 'PNS';
    if (MAP_PANGKAT_PNS[g]) return 'PNS';
    if (MAP_PANGKAT_PPPK[g]) return 'PPPK';
    return 'Lainnya';
  }

  function showModalById(id) {
    const el = document.getElementById(id);
    if (!el) return;
    if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
      bootstrap.Modal.getOrCreateInstance(el).show();
    } else if (typeof $ !== 'undefined' && $.fn.modal) {
      $(el).modal('show');
    }
  }

  function hideModalById(id) {
    const el = document.getElementById(id);
    if (!el) return;
    if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
      const inst = bootstrap.Modal.getInstance(el);
      if (inst) inst.hide();
    } else if (typeof $ !== 'undefined' && $.fn.modal) {
      $(el).modal('hide');
    }
  }

  function getInitials(nama) {
    const parts = str(nama).split(/\s+/).filter(Boolean);
    if (!parts.length) return 'TD';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function safeImgSrc(v) {
    const s = str(v);
    if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(s)) return s;
    if (/^https?:\/\/[^\s"'<>]+$/i.test(s)) return s;
    return '';
  }

  function renderAvatarContent(foto, nama) {
    const src = safeImgSrc(foto);
    if (src) {
      return `<img src="${escHtml(src)}" alt="${escHtml(nama || 'Foto Profil')}">`;
    }
    return escHtml(getInitials(nama));
  }

  function compressImageTo3x4DataUrl(file, targetW = 300, targetH = 400, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const isImgType = file && file.type && file.type.startsWith('image/');
      const isImgExt = file && /\.(jpe?g|png|webp)$/i.test(file.name || '');
      if (!file || (!isImgType && !isImgExt)) {
        return reject(new Error('File harus berupa gambar (JPG/PNG/WEBP).'));
      }
      if (file.size > 5 * 1024 * 1024) {
        return reject(new Error('Ukuran gambar maksimal 5 MB.'));
      }
      const reader = new FileReader();
      reader.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
          if (!img.width || !img.height) {
            return reject(new Error('Dimensi gambar tidak valid.'));
          }
          const targetRatio = targetW / targetH;
          const srcRatio = img.width / img.height;
          let sx = 0, sy = 0, sw = img.width, sh = img.height;

          if (srcRatio > targetRatio) {
            sw = img.height * targetRatio;
            sx = (img.width - sw) / 2;
          } else if (srcRatio < targetRatio) {
            sh = img.width / targetRatio;
            sy = (img.height - sh) * 0.15;
          }

          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);

          let dataUrl = canvas.toDataURL('image/jpeg', quality);
          if (dataUrl.length > 180000) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.62);
          }
          resolve(dataUrl);
        };
        img.onerror = () => reject(new Error('Gagal membaca file gambar.'));
        img.src = ev.target.result;
      };
      reader.onerror = () => reject(new Error('Gagal memuat file gambar.'));
      reader.readAsDataURL(file);
    });
  }

  function setFotoPreviewTendik(fotoVal) {
    const src = safeImgSrc(fotoVal);
    const hidden = document.getElementById('tendik-foto-data');
    const preview = document.getElementById('tendik-foto-preview');
    const btnHapus = document.getElementById('btn-tendik-hapus-foto');
    const inpFile = document.getElementById('tendik-foto-input');

    if (hidden) hidden.value = src;
    if (inpFile && !src) inpFile.value = '';
    if (preview) {
      preview.innerHTML = src
        ? `<img src="${escHtml(src)}" alt="Preview Foto Tendik">`
        : '<i class="fas fa-user fa-2x text-secondary opacity-50"></i>';
    }
    if (btnHapus) btnHapus.classList.toggle('d-none', !src);
  }

  function renderStatusBadge(status) {
    const s = str(status) || '-';
    const up = s.toUpperCase();
    let cls = 'guru-badge-other';
    if (up === 'PNS') cls = 'guru-badge-pns';
    else if (up === 'PPPK') cls = 'guru-badge-pppk';
    else if (up === 'THL') cls = 'guru-badge-thl';
    return `<span class="guru-badge ${cls}">${escHtml(s)}</span>`;
  }

  function susunAlamatLengkap(d) {
    const bagian = [];
    if (str(d.dusun)) bagian.push('Dusun ' + str(d.dusun));
    const rtRw = [str(d.rt) ? 'RT ' + str(d.rt) : '', str(d.rw) ? 'RW ' + str(d.rw) : ''].filter(Boolean).join('/');
    if (rtRw) bagian.push(rtRw);
    if (str(d.desa)) bagian.push('Desa ' + str(d.desa));
    if (str(d.kecamatan)) bagian.push('Kec. ' + str(d.kecamatan));
    if (str(d.kabupaten)) bagian.push('Kab. ' + str(d.kabupaten));
    return bagian.length ? bagian.join(', ') : '-';
  }

  function buildSelectOptions(optionsList, selectedVal) {
    const sel = str(selectedVal);
    let found = false;
    let html = '<option value="">-- Pilih --</option>';
    optionsList.forEach(opt => {
      const isSel = opt === sel;
      if (isSel) found = true;
      html += `<option value="${escHtml(opt)}" ${isSel ? 'selected' : ''}>${escHtml(opt)}</option>`;
    });
    if (sel && !found) {
      html += `<option value="${escHtml(sel)}" selected>${escHtml(sel)}</option>`;
    }
    return html;
  }

  function buildGolonganOptions(kategori, selectedGol) {
    const sel = str(selectedGol);
    const list = kategori === 'PPPK' ? GOLONGAN_PPPK : GOLONGAN_PNS;
    let found = false;
    let html = '<option value="">-- Pilih Golongan --</option>';
    list.forEach(item => {
      const isSel = item.gol === sel;
      if (isSel) found = true;
      const label = kategori === 'PPPK' ? `Golongan ${item.gol}` : `${item.gol} - ${item.pangkat}`;
      html += `<option value="${escHtml(item.gol)}" ${isSel ? 'selected' : ''}>${escHtml(label)}</option>`;
    });
    if (sel && !found) {
      html += `<option value="${escHtml(sel)}" selected>${escHtml(sel)}</option>`;
    }
    return html;
  }

  // Pencocokan tendik eksisting saat Impor Excel (tanpa Kode Guru)
  function cariTendikEksisting(incoming, existingList) {
    const n = normId(incoming.nip);
    const nik = normId(incoming.nik);
    const nm = str(incoming.nama).toLowerCase();

    if (n && nik) {
      const matchNipNik = existingList.find(t =>
        normId(t.nip) === n && normId(t.nik) === nik
      );
      if (matchNipNik) return { doc: matchNipNik, alasan: 'NIP & NIK sama' };
    }

    if (n) {
      const matchNip = existingList.find(t => normId(t.nip) === n);
      if (matchNip) return { doc: matchNip, alasan: 'NIP sama' };
    }

    if (nik) {
      const matchNik = existingList.find(t => normId(t.nik) === nik);
      if (matchNik) return { doc: matchNik, alasan: 'NIK sama' };
    }

    // Jika keduanya tanpa NIP & NIK (misal THL/honorer), cocokkan berdasarkan Nama Lengkap
    if (!n && !nik && nm) {
      const matchNama = existingList.find(t => {
        if (str(t.nama).toLowerCase() !== nm) return false;
        return !normId(t.nip) && !normId(t.nik);
      });
      if (matchNama) return { doc: matchNama, alasan: 'Nama sama (tanpa NIP/NIK)' };
    }

    return null;
  }

  function buildTendikLookupMaps(rowsList) {
    const byNipNik = {};
    const byNip = {};
    const byNik = {};
    const byNama = {};

    rowsList.forEach(item => {
      const n = normId(item.nip);
      const nik = normId(item.nik);
      const nm = str(item.nama).toLowerCase();

      if (n && nik) byNipNik[`${n}|${nik}`] = item;
      if (n) byNip[n] = item;
      if (nik) byNik[nik] = item;
      if (nm) byNama[nm] = item;
    });

    return { byNipNik, byNip, byNik, byNama };
  }

  function pushToMatchedTendik(maps, rowNip, rowNik, rowNama, fieldName, objData) {
    const n = normId(rowNip);
    const nik = normId(rowNik);
    const nm = str(rowNama).toLowerCase();

    let target = null;
    if (n && nik && maps.byNipNik[`${n}|${nik}`]) {
      target = maps.byNipNik[`${n}|${nik}`];
    } else if (n && maps.byNip[n]) {
      target = maps.byNip[n];
    } else if (nik && maps.byNik[nik]) {
      target = maps.byNik[nik];
    } else if (nm && maps.byNama[nm]) {
      target = maps.byNama[nm];
    }

    if (target) {
      if (!Array.isArray(target[fieldName])) target[fieldName] = [];
      target[fieldName].push(objData);
    }
  }

  // ==========================================================================
  // 2. INJEKSI CSS MANDIRI, TAMPILAN HALAMAN & 3 MODAL ELEGAN
  // ==========================================================================
  function injectStylesTendik() {
    if (document.getElementById('siipin-tendik-pro-style')) return;
    const style = document.createElement('style');
    style.id = 'siipin-tendik-pro-style';
    style.textContent = `
      /* Pastikan gaya dasar tersedia walau Data Tendik dibuka sebelum Data Guru */
      .guru-hero {
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #2563eb 100%);
        color: #fff;
        border-radius: 18px;
        padding: 22px 26px;
        box-shadow: 0 12px 30px rgba(30, 58, 138, 0.22);
      }
      .guru-hero-icon {
        width: 52px; height: 52px; border-radius: 14px;
        background: rgba(255,255,255,0.16);
        backdrop-filter: blur(6px);
        display: flex; align-items: center; justify-content: center;
        font-size: 1.4rem;
      }
      .guru-stat-card {
        background: #fff;
        border: 1px solid #e2e8f0;
        border-radius: 14px;
        padding: 14px 18px;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
        transition: transform .18s ease, box-shadow .18s ease;
      }
      .guru-stat-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
      }
      .guru-stat-label { font-size: .78rem; text-transform: uppercase; letter-spacing: .04em; color: #64748b; font-weight: 600; }
      .guru-stat-value { font-size: 1.55rem; font-weight: 800; color: #0f172a; line-height: 1.2; }
      .guru-table-card {
        background: #fff;
        border: 1px solid #e2e8f0;
        border-radius: 18px;
        padding: 20px;
        box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
      }
      #tabelTendik { border-collapse: separate !important; border-spacing: 0; font-size: 0.875rem; }
      #tabelTendik thead th {
        background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%) !important;
        color: #f8fafc !important;
        font-weight: 600;
        font-size: 0.78rem;
        letter-spacing: .03em;
        text-transform: uppercase;
        padding: 13px 12px !important;
        border: none !important;
        vertical-align: middle;
      }
      #tabelTendik thead th:first-child { border-top-left-radius: 12px; }
      #tabelTendik thead th:last-child { border-top-right-radius: 12px; }
      #tabelTendik tbody td {
        padding: 12px 12px !important;
        vertical-align: middle;
        border-color: #f1f5f9 !important;
        color: #1e293b;
      }
      #tabelTendik tbody tr:hover td { background-color: #f8fafc !important; }
      .tendik-tugas-pill {
        display: inline-flex; align-items: center;
        padding: 4px 10px; border-radius: 999px;
        background: #f0f9ff; color: #0369a1;
        font-weight: 600; font-size: .77rem;
        border: 1px solid #bae6fd;
      }
      .guru-badge {
        display: inline-block; padding: 4px 10px; border-radius: 999px;
        font-size: .74rem; font-weight: 700; letter-spacing: .02em;
      }
      .guru-badge-pns { background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
      .guru-badge-pppk { background: #dbeafe; color: #1d4ed8; border: 1px solid #bfdbfe; }
      .guru-badge-thl { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }
      .guru-badge-other { background: #f3e8ff; color: #7e22ce; border: 1px solid #e9d5ff; }
      .guru-aksi-btn {
        width: 32px; height: 32px; padding: 0;
        display: inline-flex; align-items: center; justify-content: center;
        border-radius: 9px; border: none; transition: all .15s ease;
      }
      .guru-aksi-btn:hover { transform: translateY(-1px); filter: brightness(0.95); }
      .guru-btn-view { background: #e0f2fe; color: #0369a1; }
      .guru-btn-edit { background: #fef3c7; color: #b45309; }
      .guru-btn-del  { background: #fee2e2; color: #b91c1c; }

      .guru-modal .modal-content {
        border: none; border-radius: 20px; overflow: hidden;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28);
      }
      .guru-modal .modal-dialog-scrollable .modal-content {
        max-height: calc(100vh - 2rem);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .guru-modal .modal-dialog-scrollable form {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-height: 0;
        overflow: hidden;
      }
      .guru-modal .modal-dialog-scrollable .modal-body {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
      }
      .guru-modal .modal-header,
      .guru-modal .modal-footer { flex-shrink: 0; }
      .guru-modal .modal-header {
        background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%);
        color: #fff; border-bottom: none; padding: 16px 24px;
      }
      .guru-modal .btn-close { filter: invert(1) grayscale(100%) brightness(200%); }
      .guru-nav-pills { display: flex; flex-wrap: wrap; gap: 6px; }
      .guru-nav-pills .nav-link {
        border-radius: 10px; font-weight: 600; font-size: .79rem;
        color: #334155; padding: 7px 12px; background: #f1f5f9;
        border: 1px solid #e2e8f0; transition: all .15s ease;
        display: inline-flex; align-items: center; gap: 5px;
      }
      .guru-nav-pills .nav-link:hover { background: #e2e8f0; }
      .guru-nav-pills .nav-link.active {
        background: linear-gradient(135deg, #1e40af, #2563eb);
        color: #fff; border-color: #1e40af;
        box-shadow: 0 5px 14px rgba(37, 99, 235, 0.25);
      }
      .tab-count-badge {
        display: inline-flex; align-items: center; justify-content: center;
        min-width: 19px; height: 19px; padding: 0 5px; border-radius: 999px;
        font-size: .68rem; font-weight: 800; background: rgba(15, 23, 42, 0.12); color: inherit;
      }
      .guru-nav-pills .nav-link.active .tab-count-badge { background: rgba(255, 255, 255, 0.28); color: #fff; }
      .guru-section-box {
        background: #f8fafc; border: 1px solid #e2e8f0;
        border-radius: 14px; padding: 16px 18px; margin-bottom: 16px;
      }
      .guru-section-title {
        font-size: .82rem; font-weight: 800; text-transform: uppercase;
        letter-spacing: .05em; color: #1e3a8a;
        margin-bottom: 12px; padding-bottom: 8px;
        border-bottom: 1px dashed #cbd5e1;
        display: flex; align-items: center; gap: 8px;
      }
      .guru-sub-divider {
        font-size: .74rem; font-weight: 800; text-transform: uppercase;
        letter-spacing: .05em; color: #475569;
        margin-top: 10px; margin-bottom: 4px;
        padding-top: 8px; border-top: 1px dashed #cbd5e1;
      }
      .guru-form-label { font-size: .79rem; font-weight: 600; color: #334155; margin-bottom: 4px; }
      .guru-modal .form-control, .guru-modal .form-select {
        border-radius: 10px; border: 1px solid #cbd5e1; font-size: .87rem; padding: 7px 11px;
      }
      .guru-modal .form-control-sm, .guru-modal .form-select-sm { font-size: .82rem; padding: 6px 10px; }
      .guru-modal .form-control:focus, .guru-modal .form-select:focus {
        border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
      }
      .guru-auto-field {
        background: #eff6ff !important; border-color: #93c5fd !important;
        color: #1e3a8a !important; font-weight: 700;
      }
      .dyn-item-card {
        background: #fff; border: 1px solid #cbd5e1; border-left: 4px solid #2563eb;
        border-radius: 12px; padding: 14px 16px; margin-bottom: 12px;
        box-shadow: 0 4px 10px rgba(15, 23, 42, 0.04);
      }
      .dyn-item-card.accent-indigo { border-left-color: #4f46e5; }
      .dyn-item-card.accent-teal   { border-left-color: #0d9488; }
      .dyn-item-card.accent-amber  { border-left-color: #d97706; }
      .dyn-item-card.accent-rose   { border-left-color: #e11d48; }
      .dyn-item-card.accent-violet { border-left-color: #7c3aed; }
      .dyn-item-card.accent-emerald{ border-left-color: #059669; }
      .dyn-empty-info {
        background: #fff; border: 1px dashed #cbd5e1; border-radius: 10px;
        padding: 18px; text-align: center; color: #64748b; font-size: .85rem;
      }
      .profil-banner {
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #0284c7 100%);
        color: #fff; padding: 22px 24px; border-radius: 16px; position: relative; overflow: hidden;
      }
      .profil-avatar {
        width: 75px; height: 100px; aspect-ratio: 3 / 4;
        border-radius: 50%;
        background: rgba(255,255,255,0.18); border: 2px solid rgba(255,255,255,0.6);
        display: flex; align-items: center; justify-content: center;
        font-size: 1.65rem; font-weight: 800; color: #fff;
        flex-shrink: 0; overflow: hidden;
      }
      .profil-avatar img {
        width: 100%; height: 100%;
        object-fit: cover; object-position: center top; display: block;
      }
      .foto-preview-box {
        width: 90px; height: 120px; aspect-ratio: 3 / 4;
        border-radius: 50%;
        background: #e2e8f0; border: 2px dashed #94a3b8;
        display: flex; align-items: center; justify-content: center;
        overflow: hidden; flex-shrink: 0;
      }
      .foto-preview-box img {
        width: 100%; height: 100%;
        object-fit: cover; object-position: center top; display: block;
      }
      .profil-info-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 10px; }
      .profil-info-item { background: #fff; border: 1px solid #e2e8f0; border-radius: 11px; padding: 9px 13px; }
      .profil-info-item .k { font-size: .71rem; color: #64748b; text-transform: uppercase; font-weight: 700; letter-spacing: .03em; }
      .profil-info-item .v { font-size: .88rem; color: #0f172a; font-weight: 600; margin-top: 2px; word-break: break-word; }
      .profil-sub-table thead th {
        background: #e2e8f0; color: #0f172a; font-size: .74rem;
        text-transform: uppercase; letter-spacing: .02em; font-weight: 700;
        vertical-align: middle; white-space: nowrap;
      }
      .profil-sub-table tbody td { font-size: .8rem; vertical-align: middle; }
      .impor-dropzone {
        border: 2px dashed #93c5fd; border-radius: 16px;
        background: #f8fafc; padding: 26px 20px; text-align: center;
        transition: all .2s ease; cursor: pointer;
      }
      .impor-dropzone:hover { background: #eff6ff; border-color: #2563eb; }
      .badge-impor-update { background: #dbeafe; color: #1d4ed8; border: 1px solid #93c5fd; font-weight: 700; }
      .badge-impor-baru   { background: #dcfce7; color: #15803d; border: 1px solid #86efac; font-weight: 700; }
    `;
    document.head.appendChild(style);
  }

  function upgradePageTendikUI() {
    const page = document.getElementById('page-tendik');
    if (!page || page.dataset.upgraded === 'true') return;
    page.dataset.upgraded = 'true';

    page.innerHTML = `
      <div class="guru-hero mb-3">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div class="d-flex align-items-center gap-3">
            <div class="guru-hero-icon"><i class="fas fa-users-cog"></i></div>
            <div>
              <h4 class="fw-bold mb-1">Manajemen Data Tendik</h4>
              <div class="small" style="opacity:.88;">Basis data tenaga kependidikan, tugas, riwayat karir, prestasi, karya, diklat &amp; keluarga terintegrasi Cloud Firestore</div>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-light btn-sm rounded-pill px-3 fw-semibold text-primary" onclick="downloadTemplateTendik()">
              <i class="fas fa-file-download me-1"></i> Template Excel
            </button>
            <button type="button" class="btn btn-success btn-sm rounded-pill px-3 fw-semibold" onclick="bukaModalImporTendik()">
              <i class="fas fa-file-excel me-1"></i> Impor Excel
            </button>
            <button type="button" class="btn btn-warning btn-sm rounded-pill px-3 fw-bold text-dark" onclick="bukaModalTendik()">
              <i class="fas fa-user-plus me-1"></i> Tambah Tendik
            </button>
          </div>
        </div>
      </div>

      <div class="row g-3 mb-3">
        <div class="col-6 col-md-3">
          <div class="guru-stat-card">
            <div class="guru-stat-label">Total Tendik</div>
            <div class="guru-stat-value" id="stat-tendik-total">0</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="guru-stat-card">
            <div class="guru-stat-label">Status PNS</div>
            <div class="guru-stat-value text-success" id="stat-tendik-pns">0</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="guru-stat-card">
            <div class="guru-stat-label">Status PPPK</div>
            <div class="guru-stat-value text-primary" id="stat-tendik-pppk">0</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="guru-stat-card">
            <div class="guru-stat-label">THL / Lainnya</div>
            <div class="guru-stat-value text-warning" id="stat-tendik-lain">0</div>
          </div>
        </div>
      </div>

      <div class="guru-table-card">
        <div class="table-responsive">
          <table id="tabelTendik" class="table table-hover align-middle text-nowrap" style="width:100%">
            <thead>
              <tr>
                <th>No</th>
                <th>Nama Lengkap</th>
                <th>NIP</th>
                <th>NIK</th>
                <th>Pangkat</th>
                <th>Golru</th>
                <th>TMT Pangkat Terakhir</th>
                <th>Jabatan</th>
                <th>Tugas Sebagai</th>
                <th>Email</th>
                <th>No HP</th>
                <th>Status</th>
                <th class="text-center">Aksi</th>
              </tr>
            </thead>
            <tbody id="body-tabel-tendik"></tbody>
          </table>
        </div>
      </div>
    `;
  }

  function injectModalsTendik() {
    if (document.getElementById('modalTendikPro')) return;

    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <!-- 1. MODAL TAMBAH / EDIT DATA TENDIK (9 TAB) -->
      <div class="modal fade guru-modal" id="modalTendikPro" tabindex="-1" aria-hidden="true" data-bs-backdrop="static">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <div>
                <h5 class="modal-title fw-bold mb-0" id="modalTendikProTitle"><i class="fas fa-user-cog me-2"></i>Tambah Data Tendik</h5>
                <small style="opacity:.85;">Lengkapi identitas, kepegawaian, tugas, riwayat pendidikan, pekerjaan, prestasi, penghargaan, karya, diklat &amp; keluarga</small>
              </div>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
            </div>

            <form id="formTendikPro" autocomplete="off" novalidate>
              <input type="hidden" id="tendik-doc-id">
              <input type="hidden" id="tendik-nip-lama">

              <div class="modal-body p-4">
                <ul class="nav nav-pills guru-nav-pills mb-4" id="tendikFormTabs" role="tablist">
                  <li class="nav-item" role="presentation">
                    <button class="nav-link active" id="tab-td-identitas-btn" data-bs-toggle="pill" data-bs-target="#tab-tendik-identitas" type="button" role="tab">
                      <i class="fas fa-id-card"></i> 1. Identitas &amp; Alamat
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="tab-td-kepegawaian-btn" data-bs-toggle="pill" data-bs-target="#tab-tendik-kepegawaian" type="button" role="tab">
                      <i class="fas fa-briefcase"></i> 2. Kepegawaian
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="tab-td-pendidikan-btn" data-bs-toggle="pill" data-bs-target="#tab-tendik-pendidikan" type="button" role="tab">
                      <i class="fas fa-graduation-cap"></i> 3. Riwayat Pendidikan <span class="tab-count-badge" id="badge-td-cnt-pendidikan">0</span>
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="tab-td-pekerjaan-btn" data-bs-toggle="pill" data-bs-target="#tab-tendik-pekerjaan" type="button" role="tab">
                      <i class="fas fa-building"></i> 4. Riwayat Pekerjaan <span class="tab-count-badge" id="badge-td-cnt-pekerjaan">0</span>
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="tab-td-prestasi-btn" data-bs-toggle="pill" data-bs-target="#tab-tendik-prestasi" type="button" role="tab">
                      <i class="fas fa-trophy"></i> 5. Riwayat Prestasi <span class="tab-count-badge" id="badge-td-cnt-prestasi">0</span>
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="tab-td-penghargaan-btn" data-bs-toggle="pill" data-bs-target="#tab-tendik-penghargaan" type="button" role="tab">
                      <i class="fas fa-medal"></i> 6. Riwayat Penghargaan <span class="tab-count-badge" id="badge-td-cnt-penghargaan">0</span>
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="tab-td-karya-btn" data-bs-toggle="pill" data-bs-target="#tab-tendik-karya" type="button" role="tab">
                      <i class="fas fa-book-open"></i> 7. Hasil Karya <span class="tab-count-badge" id="badge-td-cnt-karya">0</span>
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="tab-td-diklat-btn" data-bs-toggle="pill" data-bs-target="#tab-tendik-diklat" type="button" role="tab">
                      <i class="fas fa-chalkboard"></i> 8. Diklat / Seminar <span class="tab-count-badge" id="badge-td-cnt-diklat">0</span>
                    </button>
                  </li>
                  <li class="nav-item" role="presentation">
                    <button class="nav-link" id="tab-td-keluarga-btn" data-bs-toggle="pill" data-bs-target="#tab-tendik-keluarga" type="button" role="tab">
                      <i class="fas fa-users"></i> 9. Data Keluarga <span class="tab-count-badge" id="badge-td-cnt-anak">0</span>
                    </button>
                  </li>
                </ul>

                <div class="tab-content">
                  <!-- TAB 1: IDENTITAS & ALAMAT (TANPA KODE GURU) -->
                  <div class="tab-pane fade show active" id="tab-tendik-identitas" role="tabpanel">
                    <div class="guru-section-box">
                      <div class="guru-section-title"><i class="fas fa-user"></i> Identitas Utama</div>
                      <div class="d-flex flex-wrap align-items-center gap-3 mb-3 pb-3" style="border-bottom:1px dashed #cbd5e1;">
                        <div class="foto-preview-box" id="tendik-foto-preview">
                          <i class="fas fa-user fa-2x text-secondary opacity-50"></i>
                        </div>
                        <div>
                          <label class="guru-form-label d-block mb-1">Foto Profil (Rasio 3×4)</label>
                          <input type="hidden" id="tendik-foto-data">
                          <input type="file" id="tendik-foto-input" accept="image/jpeg,image/png,image/webp" class="d-none">
                          <div class="d-flex flex-wrap gap-2">
                            <button type="button" class="btn btn-outline-primary btn-sm rounded-pill px-3" onclick="document.getElementById('tendik-foto-input').click()">
                              <i class="fas fa-camera me-1"></i> Pilih Foto
                            </button>
                            <button type="button" class="btn btn-outline-danger btn-sm rounded-pill px-3 d-none" id="btn-tendik-hapus-foto">
                              <i class="fas fa-trash-alt me-1"></i> Hapus Foto
                            </button>
                          </div>
                          <div class="form-text mt-1">Format JPG/PNG/WEBP (maks. 5 MB), otomatis dipotong rasio 3:4.</div>
                        </div>
                      </div>
                      <div class="row g-3">
                        <div class="col-md-7">
                          <label class="guru-form-label">Nama Lengkap <span class="text-danger">*</span></label>
                          <input type="text" class="form-control" id="tendik-nama" required>
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Jenis Kelamin</label>
                          <select class="form-select" id="tendik-jk">
                            <option value="">-- Pilih --</option>
                            <option value="L">Laki-laki</option>
                            <option value="P">Perempuan</option>
                          </select>
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Agama</label>
                          <select class="form-select" id="tendik-agama">
                            <option value="">-- Pilih --</option>
                            <option value="Islam">Islam</option>
                            <option value="Kristen">Kristen</option>
                            <option value="Katolik">Katolik</option>
                            <option value="Hindu">Hindu</option>
                            <option value="Buddha">Buddha</option>
                            <option value="Konghucu">Konghucu</option>
                          </select>
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">NIP</label>
                          <input type="text" class="form-control" id="tendik-nip">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">NIK</label>
                          <input type="text" class="form-control" id="tendik-nik">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">NPWP</label>
                          <input type="text" class="form-control" id="tendik-npwp">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">NUPTK</label>
                          <input type="text" class="form-control" id="tendik-nuptk">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">No. Seri Karpeg</label>
                          <input type="text" class="form-control" id="tendik-no-seri-karpeg">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Tempat Lahir</label>
                          <input type="text" class="form-control" id="tendik-tempat-lahir">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Tanggal Lahir</label>
                          <input type="date" class="form-control" id="tendik-tgl-lahir">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Kebangsaan</label>
                          <input type="text" class="form-control" id="tendik-kebangsaan">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">Email</label>
                          <input type="email" class="form-control" id="tendik-email">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">No HP</label>
                          <input type="text" class="form-control" id="tendik-nohp">
                        </div>
                      </div>
                    </div>

                    <div class="guru-section-box mb-0">
                      <div class="guru-section-title"><i class="fas fa-map-marker-alt"></i> Alamat Tempat Tinggal</div>
                      <div class="row g-3">
                        <div class="col-md-4">
                          <label class="guru-form-label">Dusun</label>
                          <input type="text" class="form-control" id="tendik-dusun">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">RT</label>
                          <input type="text" class="form-control" id="tendik-rt">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">RW</label>
                          <input type="text" class="form-control" id="tendik-rw">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Desa</label>
                          <input type="text" class="form-control" id="tendik-desa">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">Kecamatan</label>
                          <input type="text" class="form-control" id="tendik-kecamatan">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">Kabupaten</label>
                          <input type="text" class="form-control" id="tendik-kabupaten">
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 2: KEPEGAWAIAN & PENGGAJIAN (+ TUGAS SEBAGAI DI KANAN JABATAN) -->
                  <div class="tab-pane fade" id="tab-tendik-kepegawaian" role="tabpanel">
                    <div class="guru-section-box">
                      <div class="guru-section-title"><i class="fas fa-award"></i> Pangkat, Jabatan, Tugas &amp; Status</div>
                      <div class="row g-3">
                        <div class="col-md-4">
                          <label class="guru-form-label">Pangkat</label>
                          <input type="text" class="form-control" id="tendik-pangkat">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Golru</label>
                          <input type="text" class="form-control" id="tendik-golru">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">TMT Pangkat Terakhir</label>
                          <input type="date" class="form-control" id="tendik-tmt-pangkat">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">Jabatan</label>
                          <input type="text" class="form-control" id="tendik-jabatan">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">Tugas Sebagai</label>
                          <input type="text" class="form-control" id="tendik-tugas-sebagai">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Status Kepegawaian</label>
                          <select class="form-select" id="tendik-status-select">
                            <option value="">-- Pilih --</option>
                            <option value="PNS">PNS</option>
                            <option value="PPPK">PPPK</option>
                            <option value="THL">THL</option>
                            <option value="Lainnya">Lainnya (Tulis Sendiri)</option>
                          </select>
                        </div>
                        <div class="col-md-4 d-none" id="wrap-tendik-status-lainnya">
                          <label class="guru-form-label">Tulis Status Lainnya</label>
                          <input type="text" class="form-control" id="tendik-status-lainnya">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">TMT Capeg</label>
                          <input type="date" class="form-control" id="tendik-tmt-capeg">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">TMT SK Berkala Terakhir</label>
                          <input type="date" class="form-control" id="tendik-tmt-berkala">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">Tahun Sertifikasi</label>
                          <input type="number" min="1980" max="2100" class="form-control" id="tendik-tahun-sertifikasi">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">SK Terakhir Yang Dimiliki</label>
                          <input type="text" class="form-control" id="tendik-sk-terakhir">
                        </div>
                        <div class="col-md-6">
                          <label class="guru-form-label">Digaji Menurut (PP/SK)</label>
                          <input type="text" class="form-control" id="tendik-digaji-menurut">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Gaji Pokok</label>
                          <input type="number" min="0" class="form-control" id="tendik-gaji-pokok">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Besarnya Penghasilan</label>
                          <input type="number" min="0" class="form-control" id="tendik-penghasilan">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Tanggungan Keluarga</label>
                          <input type="text" class="form-control" id="tendik-tanggungan">
                        </div>
                      </div>
                    </div>

                    <div class="guru-section-box mb-0">
                      <div class="guru-section-title"><i class="fas fa-clock"></i> Masa Kerja &amp; Batas Usia Pensiun (Otomatis)</div>
                      <div class="row g-3">
                        <div class="col-md-3">
                          <label class="guru-form-label">Masa Kerja Golongan (Tahun)</label>
                          <input type="number" min="0" class="form-control" id="tendik-mkg-tahun">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Masa Kerja Golongan (Bulan)</label>
                          <input type="number" min="0" max="11" class="form-control" id="tendik-mkg-bulan">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Masa Kerja CPNS (Tahun)</label>
                          <input type="number" min="0" class="form-control" id="tendik-mkcpns-tahun">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Masa Kerja CPNS (Bulan)</label>
                          <input type="number" min="0" max="11" class="form-control" id="tendik-mkcpns-bulan">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Masa Kerja Keseluruhan (Tahun)</label>
                          <input type="text" class="form-control guru-auto-field" id="tendik-mktotal-tahun" readonly>
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Masa Kerja Keseluruhan (Bulan)</label>
                          <input type="text" class="form-control guru-auto-field" id="tendik-mktotal-bulan" readonly>
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Batas Usia Pensiun (Bulan)</label>
                          <input type="text" class="form-control guru-auto-field" id="tendik-bup-bulan" readonly>
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Batas Usia Pensiun (Tahun)</label>
                          <input type="text" class="form-control guru-auto-field" id="tendik-bup-tahun" readonly>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 3: RIWAYAT PENDIDIKAN -->
                  <div class="tab-pane fade" id="tab-tendik-pendidikan" role="tabpanel">
                    <div class="guru-section-box mb-0">
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2" style="border-bottom:1px dashed #cbd5e1;">
                        <div class="fw-bold text-uppercase small text-primary"><i class="fas fa-graduation-cap me-1"></i> Riwayat Pendidikan</div>
                        <button type="button" class="btn btn-primary btn-sm rounded-pill px-3" id="btn-td-tambah-pendidikan">
                          <i class="fas fa-plus me-1"></i> Tambah Pendidikan
                        </button>
                      </div>
                      <div id="container-td-riwayat-pendidikan">
                        <div class="dyn-empty-info" id="empty-td-pendidikan-info">Belum ada riwayat pendidikan. Klik "Tambah Pendidikan" untuk menambahkan.</div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 4: RIWAYAT PEKERJAAN -->
                  <div class="tab-pane fade" id="tab-tendik-pekerjaan" role="tabpanel">
                    <div class="guru-section-box mb-0">
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2" style="border-bottom:1px dashed #cbd5e1;">
                        <div class="fw-bold text-uppercase small text-primary"><i class="fas fa-building me-1"></i> Riwayat Pekerjaan / Kepangkatan</div>
                        <button type="button" class="btn btn-primary btn-sm rounded-pill px-3" id="btn-td-tambah-pekerjaan">
                          <i class="fas fa-plus me-1"></i> Tambah Pekerjaan
                        </button>
                      </div>
                      <div id="container-td-riwayat-pekerjaan">
                        <div class="dyn-empty-info" id="empty-td-pekerjaan-info">Belum ada riwayat pekerjaan. Klik "Tambah Pekerjaan" untuk menambahkan.</div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 5: RIWAYAT PRESTASI -->
                  <div class="tab-pane fade" id="tab-tendik-prestasi" role="tabpanel">
                    <div class="guru-section-box mb-0">
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2" style="border-bottom:1px dashed #cbd5e1;">
                        <div class="fw-bold text-uppercase small text-primary"><i class="fas fa-trophy me-1"></i> Riwayat Prestasi</div>
                        <button type="button" class="btn btn-primary btn-sm rounded-pill px-3" id="btn-td-tambah-prestasi">
                          <i class="fas fa-plus me-1"></i> Tambah Prestasi
                        </button>
                      </div>
                      <div id="container-td-riwayat-prestasi">
                        <div class="dyn-empty-info" id="empty-td-prestasi-info">Belum ada riwayat prestasi. Klik "Tambah Prestasi" untuk menambahkan.</div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 6: RIWAYAT PENGHARGAAN -->
                  <div class="tab-pane fade" id="tab-tendik-penghargaan" role="tabpanel">
                    <div class="guru-section-box mb-0">
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2" style="border-bottom:1px dashed #cbd5e1;">
                        <div class="fw-bold text-uppercase small text-primary"><i class="fas fa-medal me-1"></i> Riwayat Penghargaan</div>
                        <button type="button" class="btn btn-primary btn-sm rounded-pill px-3" id="btn-td-tambah-penghargaan">
                          <i class="fas fa-plus me-1"></i> Tambah Penghargaan
                        </button>
                      </div>
                      <div id="container-td-riwayat-penghargaan">
                        <div class="dyn-empty-info" id="empty-td-penghargaan-info">Belum ada riwayat penghargaan. Klik "Tambah Penghargaan" untuk menambahkan.</div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 7: RIWAYAT HASIL KARYA -->
                  <div class="tab-pane fade" id="tab-tendik-karya" role="tabpanel">
                    <div class="guru-section-box mb-0">
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2" style="border-bottom:1px dashed #cbd5e1;">
                        <div class="fw-bold text-uppercase small text-primary"><i class="fas fa-book-open me-1"></i> Riwayat Hasil Karya</div>
                        <button type="button" class="btn btn-primary btn-sm rounded-pill px-3" id="btn-td-tambah-karya">
                          <i class="fas fa-plus me-1"></i> Tambah Hasil Karya
                        </button>
                      </div>
                      <div id="container-td-riwayat-karya">
                        <div class="dyn-empty-info" id="empty-td-karya-info">Belum ada riwayat hasil karya. Klik "Tambah Hasil Karya" untuk menambahkan.</div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 8: RIWAYAT DIKLAT, SEMINAR, WORKSHOP ATAU BIMTEK -->
                  <div class="tab-pane fade" id="tab-tendik-diklat" role="tabpanel">
                    <div class="guru-section-box mb-0">
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2" style="border-bottom:1px dashed #cbd5e1;">
                        <div class="fw-bold text-uppercase small text-primary"><i class="fas fa-chalkboard me-1"></i> Riwayat Diklat, Seminar, Workshop atau Bimtek</div>
                        <button type="button" class="btn btn-primary btn-sm rounded-pill px-3" id="btn-td-tambah-diklat">
                          <i class="fas fa-plus me-1"></i> Tambah Diklat / Seminar
                        </button>
                      </div>
                      <div id="container-td-riwayat-diklat">
                        <div class="dyn-empty-info" id="empty-td-diklat-info">Belum ada riwayat diklat, seminar, workshop atau bimtek. Klik "Tambah Diklat / Seminar" untuk menambahkan.</div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 9: DATA KELUARGA -->
                  <div class="tab-pane fade" id="tab-tendik-keluarga" role="tabpanel">
                    <div class="guru-section-box">
                      <div class="guru-section-title"><i class="fas fa-ring"></i> Data Suami / Istri</div>
                      <div class="row g-3">
                        <div class="col-md-4">
                          <label class="guru-form-label">Nama Suami / Istri</label>
                          <input type="text" class="form-control" id="td-pasangan-nama">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Tempat Lahir</label>
                          <input type="text" class="form-control" id="td-pasangan-tempat">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Tanggal Lahir</label>
                          <input type="date" class="form-control" id="td-pasangan-tgl">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">NIP / NIK</label>
                          <input type="text" class="form-control" id="td-pasangan-nipnik">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Pekerjaan</label>
                          <input type="text" class="form-control" id="td-pasangan-pekerjaan">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Tanggal Perkawinan</label>
                          <input type="date" class="form-control" id="td-pasangan-tgl-kawin">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Istri / Suami Ke</label>
                          <input type="number" min="1" class="form-control" id="td-pasangan-ke">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Penghasilan</label>
                          <input type="number" min="0" class="form-control" id="td-pasangan-penghasilan">
                        </div>
                      </div>
                    </div>

                    <div class="guru-section-box">
                      <div class="guru-section-title"><i class="fas fa-user-friends"></i> Data Orang Tua Pegawai</div>
                      <div class="guru-sub-divider mt-0 pt-0 border-0"><i class="fas fa-male me-1"></i> Data Ayah</div>
                      <div class="row g-3 mb-3">
                        <div class="col-md-3">
                          <label class="guru-form-label">NIK Ayah</label>
                          <input type="text" class="form-control" id="td-ortu-ayah-nik">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Nama Orang Tua (Ayah)</label>
                          <input type="text" class="form-control" id="td-ortu-ayah-nama">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Tempat Lahir</label>
                          <input type="text" class="form-control" id="td-ortu-ayah-tempat">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Tanggal Lahir</label>
                          <input type="date" class="form-control" id="td-ortu-ayah-tgl">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Status</label>
                          <select class="form-select" id="td-ortu-ayah-status">
                            <option value="">-- Pilih --</option>
                            <option value="Masih Hidup">Masih Hidup</option>
                            <option value="Meninggal">Meninggal</option>
                          </select>
                        </div>
                      </div>

                      <div class="guru-sub-divider"><i class="fas fa-female me-1"></i> Data Ibu</div>
                      <div class="row g-3">
                        <div class="col-md-3">
                          <label class="guru-form-label">NIK Ibu</label>
                          <input type="text" class="form-control" id="td-ortu-ibu-nik">
                        </div>
                        <div class="col-md-3">
                          <label class="guru-form-label">Nama Orang Tua (Ibu)</label>
                          <input type="text" class="form-control" id="td-ortu-ibu-nama">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Tempat Lahir</label>
                          <input type="text" class="form-control" id="td-ortu-ibu-tempat">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Tanggal Lahir</label>
                          <input type="date" class="form-control" id="td-ortu-ibu-tgl">
                        </div>
                        <div class="col-md-2">
                          <label class="guru-form-label">Status</label>
                          <select class="form-select" id="td-ortu-ibu-status">
                            <option value="">-- Pilih --</option>
                            <option value="Masih Hidup">Masih Hidup</option>
                            <option value="Meninggal">Meninggal</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div class="guru-section-box mb-0">
                      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pb-2" style="border-bottom:1px dashed #cbd5e1;">
                        <div class="fw-bold text-uppercase small text-primary"><i class="fas fa-child me-1"></i> Data Anak</div>
                        <button type="button" class="btn btn-primary btn-sm rounded-pill px-3" id="btn-td-tambah-anak">
                          <i class="fas fa-plus me-1"></i> Tambah Anak
                        </button>
                      </div>
                      <div id="container-td-data-anak">
                        <div class="dyn-empty-info" id="empty-td-anak-info">Belum ada data anak. Klik "Tambah Anak" untuk menambahkan.</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="modal-footer bg-light px-4 py-3">
                <button type="button" class="btn btn-outline-secondary rounded-pill px-4" data-bs-dismiss="modal">Batal</button>
                <button type="submit" class="btn btn-primary rounded-pill px-4 fw-semibold btn-simpan-tendik-action" id="btn-simpan-tendik">
                  <i class="fas fa-save me-1"></i> Simpan Data Tendik
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- 2. MODAL LIHAT PROFIL LENGKAP TENDIK -->
      <div class="modal fade guru-modal" id="modalProfilTendikPro" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold mb-0"><i class="fas fa-id-badge me-2"></i>Profil Lengkap Tendik</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
            </div>
            <div class="modal-body p-4" id="body-profil-tendik-pro"></div>
            <div class="modal-footer bg-light px-4 py-3">
              <button type="button" class="btn btn-outline-dark rounded-pill px-3" id="btn-cetak-profil-tendik">
                <i class="fas fa-print me-1"></i> Cetak Profil
              </button>
              <button type="button" class="btn btn-warning rounded-pill px-3 fw-semibold" id="btn-edit-tendik-dari-profil">
                <i class="fas fa-edit me-1"></i> Edit Data
              </button>
              <button type="button" class="btn btn-secondary rounded-pill px-4" data-bs-dismiss="modal">Tutup</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. MODAL IMPOR EXCEL DATA TENDIK -->
      <div class="modal fade guru-modal" id="modalImporTendikPro" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold mb-0"><i class="fas fa-file-import me-2"></i>Impor Data Tendik dari Excel</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
            </div>
            <div class="modal-body p-4">
              <div class="impor-dropzone mb-3" id="impor-td-dropzone-area">
                <i class="fas fa-file-excel fa-3x text-success mb-2"></i>
                <h6 class="fw-bold mb-1">Pilih File Excel Template Tendik SI IPIN (.xlsx)</h6>
                <p class="text-muted small mb-2">Mendukung 8 sheet lengkap (<strong>Data_Tendik</strong>, <strong>Riwayat_Pendidikan</strong>, <strong>Riwayat_Pekerjaan</strong>, <strong>Riwayat_Prestasi</strong>, <strong>Riwayat_Penghargaan</strong>, <strong>Riwayat_Hasil_Karya</strong>, <strong>Riwayat_Diklat</strong>, <strong>Data_Anak</strong>).<br>Jika <strong>NIP atau NIK</strong> sama dengan data yang sudah ada, data akan otomatis <strong>diperbarui (UPDATE)</strong> tanpa duplikasi.</p>
                <input type="file" id="input-file-impor-tendik" accept=".xlsx,.xls" class="d-none">
                <button type="button" class="btn btn-outline-primary btn-sm rounded-pill px-3" onclick="document.getElementById('input-file-impor-tendik').click()">
                  <i class="fas fa-folder-open me-1"></i> Pilih File Excel
                </button>
              </div>
              <div id="impor-td-preview-box" class="d-none">
                <div class="alert alert-info py-2 px-3 small mb-2" id="impor-td-summary-text"></div>
                <div class="table-responsive" style="max-height:300px;">
                  <table class="table table-sm table-bordered align-middle mb-0 small">
                    <thead class="table-light">
                      <tr>
                        <th>Aksi</th>
                        <th>Nama Lengkap</th>
                        <th>NIP</th>
                        <th>NIK</th>
                        <th>Jabatan</th>
                        <th>Tugas Sebagai</th>
                        <th>Status</th>
                        <th>Ringkasan Riwayat &amp; Anak</th>
                      </tr>
                    </thead>
                    <tbody id="impor-td-preview-tbody"></tbody>
                  </table>
                </div>
              </div>
            </div>
            <div class="modal-footer bg-light px-4 py-3">
              <button type="button" class="btn btn-outline-secondary rounded-pill px-4" data-bs-dismiss="modal">Batal</button>
              <button type="button" class="btn btn-success rounded-pill px-4 fw-semibold" id="btn-proses-impor-tendik" disabled>
                <i class="fas fa-cloud-upload-alt me-1"></i> Simpan ke Firestore
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper);
    document.querySelectorAll('#formTendikPro .tab-pane').forEach(pane => {
      const bar = document.createElement('div');
      bar.className = 'd-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 pt-3 border-top';
      bar.innerHTML = `
        <small class="text-muted"><i class="fas fa-info-circle me-1"></i>Menyimpan data tanpa menutup form agar dapat lanjut ke tab lain.</small>
        <button type="submit" class="btn btn-primary btn-sm rounded-pill px-4 fw-semibold btn-simpan-tendik-action" data-keep-open="true">
          <i class="fas fa-save me-1"></i> Simpan Tab Ini
        </button>
      `;
      pane.appendChild(bar);
    });
    bindModalTendikEvents();
  }

  // ==========================================================================
  // 3. EVENT FORM, HITUNG REALTIME, BADGE JUMLAH & KARTU DINAMIS
  // ==========================================================================
  function updateAutoFieldsTendik() {
    const tmtCapeg = document.getElementById('tendik-tmt-capeg').value;
    const mkCpnsThn = document.getElementById('tendik-mkcpns-tahun').value;
    const mkCpnsBln = document.getElementById('tendik-mkcpns-bulan').value;
    const mk = hitungMasaKerjaKeseluruhan(tmtCapeg, mkCpnsThn, mkCpnsBln);

    document.getElementById('tendik-mktotal-tahun').value = tmtCapeg || mkCpnsThn || mkCpnsBln ? mk.tahun : '';
    document.getElementById('tendik-mktotal-bulan').value = tmtCapeg || mkCpnsThn || mkCpnsBln ? mk.bulan : '';

    const tglLahir = document.getElementById('tendik-tgl-lahir').value;
    const bup = hitungBUPTendik(tglLahir);
    document.getElementById('tendik-bup-bulan').value = bup.bulan;
    document.getElementById('tendik-bup-tahun').value = bup.tahun;
  }

  function updateStatusLainnyaTendik() {
    const sel = document.getElementById('tendik-status-select');
    const wrap = document.getElementById('wrap-tendik-status-lainnya');
    const inp = document.getElementById('tendik-status-lainnya');
    if (sel.value === 'Lainnya') {
      wrap.classList.remove('d-none');
      inp.required = true;
    } else {
      wrap.classList.add('d-none');
      inp.required = false;
      inp.value = '';
    }
  }

  function refreshNomorDanBadgeTendik(containerId, emptyId, badgeId, labelPrefix) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const cards = container.querySelectorAll('.dyn-item-card');
    const emptyInfo = document.getElementById(emptyId);
    const badge = document.getElementById(badgeId);
    if (emptyInfo) emptyInfo.style.display = cards.length ? 'none' : 'block';
    if (badge) badge.textContent = String(cards.length);
    cards.forEach((c, idx) => {
      const title = c.querySelector('.dyn-nomor-label');
      if (title) title.textContent = `${labelPrefix} #${idx + 1}`;
    });
  }

  function refreshSemuaBadgeTendik() {
    refreshNomorDanBadgeTendik('container-td-riwayat-pendidikan', 'empty-td-pendidikan-info', 'badge-td-cnt-pendidikan', 'Pendidikan');
    refreshNomorDanBadgeTendik('container-td-riwayat-pekerjaan', 'empty-td-pekerjaan-info', 'badge-td-cnt-pekerjaan', 'Pekerjaan');
    refreshNomorDanBadgeTendik('container-td-riwayat-prestasi', 'empty-td-prestasi-info', 'badge-td-cnt-prestasi', 'Prestasi');
    refreshNomorDanBadgeTendik('container-td-riwayat-penghargaan', 'empty-td-penghargaan-info', 'badge-td-cnt-penghargaan', 'Penghargaan');
    refreshNomorDanBadgeTendik('container-td-riwayat-karya', 'empty-td-karya-info', 'badge-td-cnt-karya', 'Hasil Karya');
    refreshNomorDanBadgeTendik('container-td-riwayat-diklat', 'empty-td-diklat-info', 'badge-td-cnt-diklat', 'Diklat / Seminar');
    refreshNomorDanBadgeTendik('container-td-data-anak', 'empty-td-anak-info', 'badge-td-cnt-anak', 'Anak ke-');
  }

  // --- KARTU 3: RIWAYAT PENDIDIKAN ---
  function tambahKartuPendidikanTendik(data) {
    const d = data || {};
    const container = document.getElementById('container-td-riwayat-pendidikan');
    const card = document.createElement('div');
    card.className = 'dyn-item-card accent-indigo';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold text-primary small dyn-nomor-label">Pendidikan</span>
        <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 rounded-pill btn-hapus-dyn">
          <i class="fas fa-trash-alt me-1"></i> Hapus
        </button>
      </div>
      <div class="row g-2">
        <div class="col-md-3">
          <label class="guru-form-label">Tingkat Pendidikan</label>
          <select class="form-select form-select-sm pend-tingkat">
            ${buildSelectOptions(TINGKAT_PENDIDIKAN_OPTS, d.tingkat)}
          </select>
        </div>
        <div class="col-md-4">
          <label class="guru-form-label">Jurusan</label>
          <input type="text" class="form-control form-control-sm pend-jurusan" value="${escHtml(d.jurusan)}">
        </div>
        <div class="col-md-5">
          <label class="guru-form-label">Nama Perguruan Tinggi / Sekolah</label>
          <input type="text" class="form-control form-control-sm pend-instansi" value="${escHtml(d.namaSekolah)}">
        </div>
        <div class="col-md-2">
          <label class="guru-form-label">Tahun Mulai</label>
          <input type="number" class="form-control form-control-sm pend-thn-mulai" value="${escHtml(d.tahunMulai)}">
        </div>
        <div class="col-md-2">
          <label class="guru-form-label">Tahun Lulus</label>
          <input type="number" class="form-control form-control-sm pend-thn-lulus" value="${escHtml(d.tahunLulus)}">
        </div>
        <div class="col-md-4">
          <label class="guru-form-label">No Ijazah</label>
          <input type="text" class="form-control form-control-sm pend-no-ijazah" value="${escHtml(d.noIjazah)}">
        </div>
        <div class="col-md-4">
          <label class="guru-form-label">Tempat</label>
          <input type="text" class="form-control form-control-sm pend-tempat" value="${escHtml(d.tempat)}">
        </div>
        <div class="col-md-6">
          <label class="guru-form-label">Pejabat Penandatangan</label>
          <input type="text" class="form-control form-control-sm pend-pejabat" value="${escHtml(d.pejabatPenandatangan)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Gelar Depan</label>
          <input type="text" class="form-control form-control-sm pend-gelar-depan" value="${escHtml(d.gelarDepan)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Gelar Belakang</label>
          <input type="text" class="form-control form-control-sm pend-gelar-belakang" value="${escHtml(d.gelarBelakang)}">
        </div>
      </div>
    `;
    card.querySelector('.btn-hapus-dyn').addEventListener('click', () => {
      card.remove();
      refreshNomorDanBadgeTendik('container-td-riwayat-pendidikan', 'empty-td-pendidikan-info', 'badge-td-cnt-pendidikan', 'Pendidikan');
    });
    container.appendChild(card);
    refreshNomorDanBadgeTendik('container-td-riwayat-pendidikan', 'empty-td-pendidikan-info', 'badge-td-cnt-pendidikan', 'Pendidikan');
  }

  function ambilPendidikanTendik() {
    const hasil = [];
    document.querySelectorAll('#container-td-riwayat-pendidikan .dyn-item-card').forEach(c => {
      const item = {
        tingkat: str(c.querySelector('.pend-tingkat').value),
        jurusan: str(c.querySelector('.pend-jurusan').value),
        namaSekolah: str(c.querySelector('.pend-instansi').value),
        tahunMulai: str(c.querySelector('.pend-thn-mulai').value),
        tahunLulus: str(c.querySelector('.pend-thn-lulus').value),
        noIjazah: str(c.querySelector('.pend-no-ijazah').value),
        tempat: str(c.querySelector('.pend-tempat').value),
        pejabatPenandatangan: str(c.querySelector('.pend-pejabat').value),
        gelarDepan: str(c.querySelector('.pend-gelar-depan').value),
        gelarBelakang: str(c.querySelector('.pend-gelar-belakang').value)
      };
      if (Object.values(item).some(Boolean)) hasil.push(item);
    });
    return hasil;
  }

  // --- KARTU 4: RIWAYAT PEKERJAAN ---
  function tambahKartuPekerjaanTendik(data) {
    const d = data || {};
    const katAwal = inferKategoriGolongan(d.golongan, d.kategori);
    const container = document.getElementById('container-td-riwayat-pekerjaan');
    const card = document.createElement('div');
    card.className = 'dyn-item-card accent-teal';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold text-primary small dyn-nomor-label">Pekerjaan</span>
        <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 rounded-pill btn-hapus-dyn">
          <i class="fas fa-trash-alt me-1"></i> Hapus
        </button>
      </div>
      <div class="row g-2">
        <div class="col-md-3">
          <label class="guru-form-label">Skema Golongan</label>
          <select class="form-select form-select-sm pek-kategori">
            <option value="PNS" ${katAwal === 'PNS' ? 'selected' : ''}>PNS (I/a - IV/e)</option>
            <option value="PPPK" ${katAwal === 'PPPK' ? 'selected' : ''}>PPPK (Gol I - XVII)</option>
            <option value="Lainnya" ${katAwal === 'Lainnya' ? 'selected' : ''}>Lainnya (Isi Sendiri)</option>
          </select>
        </div>
        <div class="col-md-3 pek-gol-select-wrap ${katAwal === 'Lainnya' ? 'd-none' : ''}">
          <label class="guru-form-label">Golongan / Ruang</label>
          <select class="form-select form-select-sm pek-gol-select">
            ${katAwal !== 'Lainnya' ? buildGolonganOptions(katAwal, d.golongan) : ''}
          </select>
        </div>
        <div class="col-md-3 pek-gol-custom-wrap ${katAwal === 'Lainnya' ? '' : 'd-none'}">
          <label class="guru-form-label">Golongan (Isi Sendiri)</label>
          <input type="text" class="form-control form-control-sm pek-gol-custom" value="${katAwal === 'Lainnya' ? escHtml(d.golongan) : ''}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Pangkat</label>
          <input type="text" class="form-control form-control-sm pek-pangkat" value="${escHtml(d.pangkat)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Gaji Pokok</label>
          <input type="number" min="0" class="form-control form-control-sm pek-gaji" value="${escHtml(d.gajiPokok)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">TMT Gol Mulai</label>
          <input type="date" class="form-control form-control-sm pek-tmt-mulai" value="${escHtml(d.tmtMulai)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">TMT Gol Selesai</label>
          <input type="date" class="form-control form-control-sm pek-tmt-selesai" value="${escHtml(d.tmtSelesai)}">
        </div>
        <div class="col-md-6">
          <label class="guru-form-label">Unit Kerja</label>
          <input type="text" class="form-control form-control-sm pek-unit-kerja" value="${escHtml(d.unitKerja)}">
        </div>

        <div class="col-12"><div class="guru-sub-divider"><i class="fas fa-file-signature me-1"></i> Pengangkatan</div></div>
        <div class="col-md-4">
          <label class="guru-form-label">Pejabat yang Mengangkat</label>
          <input type="text" class="form-control form-control-sm pek-pejabat" value="${escHtml(d.pejabatMengangkat)}">
        </div>
        <div class="col-md-4">
          <label class="guru-form-label">No SK</label>
          <input type="text" class="form-control form-control-sm pek-no-sk" value="${escHtml(d.noSk)}">
        </div>
        <div class="col-md-4">
          <label class="guru-form-label">Tanggal SK</label>
          <input type="date" class="form-control form-control-sm pek-tgl-sk" value="${escHtml(d.tanggalSk)}">
        </div>
        <div class="col-12">
          <label class="guru-form-label">Keterangan</label>
          <input type="text" class="form-control form-control-sm pek-keterangan" value="${escHtml(d.keterangan)}">
        </div>
      </div>
    `;

    const selKat = card.querySelector('.pek-kategori');
    const wrapSel = card.querySelector('.pek-gol-select-wrap');
    const selGol = card.querySelector('.pek-gol-select');
    const wrapCust = card.querySelector('.pek-gol-custom-wrap');
    const inpPangkat = card.querySelector('.pek-pangkat');

    selKat.addEventListener('change', () => {
      const kat = selKat.value;
      if (kat === 'Lainnya') {
        wrapSel.classList.add('d-none');
        wrapCust.classList.remove('d-none');
      } else {
        wrapCust.classList.add('d-none');
        wrapSel.classList.remove('d-none');
        selGol.innerHTML = buildGolonganOptions(kat, '');
        inpPangkat.value = '';
      }
    });

    selGol.addEventListener('change', () => {
      const kat = selKat.value;
      const g = selGol.value;
      if (kat === 'PNS' && MAP_PANGKAT_PNS[g]) {
        inpPangkat.value = MAP_PANGKAT_PNS[g];
      } else if (kat === 'PPPK' && MAP_PANGKAT_PPPK[g]) {
        inpPangkat.value = MAP_PANGKAT_PPPK[g];
      }
    });

    card.querySelector('.btn-hapus-dyn').addEventListener('click', () => {
      card.remove();
      refreshNomorDanBadgeTendik('container-td-riwayat-pekerjaan', 'empty-td-pekerjaan-info', 'badge-td-cnt-pekerjaan', 'Pekerjaan');
    });

    container.appendChild(card);
    refreshNomorDanBadgeTendik('container-td-riwayat-pekerjaan', 'empty-td-pekerjaan-info', 'badge-td-cnt-pekerjaan', 'Pekerjaan');
  }

  function ambilPekerjaanTendik() {
    const hasil = [];
    document.querySelectorAll('#container-td-riwayat-pekerjaan .dyn-item-card').forEach(c => {
      const kat = str(c.querySelector('.pek-kategori').value);
      const gol = kat === 'Lainnya'
        ? str(c.querySelector('.pek-gol-custom').value)
        : str(c.querySelector('.pek-gol-select').value);
      const item = {
        kategori: kat,
        pangkat: str(c.querySelector('.pek-pangkat').value),
        golongan: gol,
        tmtMulai: str(c.querySelector('.pek-tmt-mulai').value),
        tmtSelesai: str(c.querySelector('.pek-tmt-selesai').value),
        gajiPokok: str(c.querySelector('.pek-gaji').value),
        pejabatMengangkat: str(c.querySelector('.pek-pejabat').value),
        noSk: str(c.querySelector('.pek-no-sk').value),
        tanggalSk: str(c.querySelector('.pek-tgl-sk').value),
        unitKerja: str(c.querySelector('.pek-unit-kerja').value),
        keterangan: str(c.querySelector('.pek-keterangan').value)
      };
      if (item.pangkat || item.golongan || item.noSk || item.unitKerja || item.tmtMulai) {
        hasil.push(item);
      }
    });
    return hasil;
  }

  // --- KARTU 5: RIWAYAT PRESTASI ---
  function tambahKartuPrestasiTendik(data) {
    const d = data || {};
    const container = document.getElementById('container-td-riwayat-prestasi');
    const card = document.createElement('div');
    card.className = 'dyn-item-card accent-amber';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold text-primary small dyn-nomor-label">Prestasi</span>
        <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 rounded-pill btn-hapus-dyn">
          <i class="fas fa-trash-alt me-1"></i> Hapus
        </button>
      </div>
      <div class="row g-2">
        <div class="col-md-2">
          <label class="guru-form-label">Tahun</label>
          <input type="number" class="form-control form-control-sm pres-tahun" value="${escHtml(d.tahun)}">
        </div>
        <div class="col-md-4">
          <label class="guru-form-label">Jenis Prestasi</label>
          <input type="text" class="form-control form-control-sm pres-jenis" value="${escHtml(d.jenis)}">
        </div>
        <div class="col-md-6">
          <label class="guru-form-label">Nama Prestasi</label>
          <input type="text" class="form-control form-control-sm pres-nama" value="${escHtml(d.nama)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Tingkat</label>
          <select class="form-select form-select-sm pres-tingkat">
            ${buildSelectOptions(TINGKAT_PRESTASI_OPTS, d.tingkat)}
          </select>
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Juara</label>
          <input type="text" class="form-control form-control-sm pres-juara" value="${escHtml(d.juara)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Tanggal Sertifikat</label>
          <input type="date" class="form-control form-control-sm pres-tgl-sertifikat" value="${escHtml(d.tanggalSertifikat)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">No Sertifikat</label>
          <input type="text" class="form-control form-control-sm pres-no-sertifikat" value="${escHtml(d.noSertifikat)}">
        </div>
        <div class="col-12">
          <label class="guru-form-label">Keterangan</label>
          <input type="text" class="form-control form-control-sm pres-keterangan" value="${escHtml(d.keterangan)}">
        </div>
      </div>
    `;
    card.querySelector('.btn-hapus-dyn').addEventListener('click', () => {
      card.remove();
      refreshNomorDanBadgeTendik('container-td-riwayat-prestasi', 'empty-td-prestasi-info', 'badge-td-cnt-prestasi', 'Prestasi');
    });
    container.appendChild(card);
    refreshNomorDanBadgeTendik('container-td-riwayat-prestasi', 'empty-td-prestasi-info', 'badge-td-cnt-prestasi', 'Prestasi');
  }

  function ambilPrestasiTendik() {
    const hasil = [];
    document.querySelectorAll('#container-td-riwayat-prestasi .dyn-item-card').forEach(c => {
      const item = {
        tahun: str(c.querySelector('.pres-tahun').value),
        jenis: str(c.querySelector('.pres-jenis').value),
        nama: str(c.querySelector('.pres-nama').value),
        tingkat: str(c.querySelector('.pres-tingkat').value),
        juara: str(c.querySelector('.pres-juara').value),
        tanggalSertifikat: str(c.querySelector('.pres-tgl-sertifikat').value),
        noSertifikat: str(c.querySelector('.pres-no-sertifikat').value),
        keterangan: str(c.querySelector('.pres-keterangan').value)
      };
      if (Object.values(item).some(Boolean)) hasil.push(item);
    });
    return hasil;
  }

  // --- KARTU 6: RIWAYAT PENGHARGAAN ---
  function tambahKartuPenghargaanTendik(data) {
    const d = data || {};
    const container = document.getElementById('container-td-riwayat-penghargaan');
    const card = document.createElement('div');
    card.className = 'dyn-item-card accent-rose';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold text-primary small dyn-nomor-label">Penghargaan</span>
        <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 rounded-pill btn-hapus-dyn">
          <i class="fas fa-trash-alt me-1"></i> Hapus
        </button>
      </div>
      <div class="row g-2">
        <div class="col-md-2">
          <label class="guru-form-label">Tahun</label>
          <input type="number" class="form-control form-control-sm hrg-tahun" value="${escHtml(d.tahun)}">
        </div>
        <div class="col-md-4">
          <label class="guru-form-label">Jenis Penghargaan</label>
          <input type="text" class="form-control form-control-sm hrg-jenis" value="${escHtml(d.jenis)}">
        </div>
        <div class="col-md-6">
          <label class="guru-form-label">Nama Penghargaan</label>
          <input type="text" class="form-control form-control-sm hrg-nama" value="${escHtml(d.nama)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Tingkat</label>
          <select class="form-select form-select-sm hrg-tingkat">
            ${buildSelectOptions(TINGKAT_PRESTASI_OPTS, d.tingkat)}
          </select>
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Juara / Predikat</label>
          <input type="text" class="form-control form-control-sm hrg-juara" value="${escHtml(d.juara)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Tanggal Sertifikat</label>
          <input type="date" class="form-control form-control-sm hrg-tgl-sertifikat" value="${escHtml(d.tanggalSertifikat)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">No Sertifikat</label>
          <input type="text" class="form-control form-control-sm hrg-no-sertifikat" value="${escHtml(d.noSertifikat)}">
        </div>
        <div class="col-12">
          <label class="guru-form-label">Keterangan</label>
          <input type="text" class="form-control form-control-sm hrg-keterangan" value="${escHtml(d.keterangan)}">
        </div>
      </div>
    `;
    card.querySelector('.btn-hapus-dyn').addEventListener('click', () => {
      card.remove();
      refreshNomorDanBadgeTendik('container-td-riwayat-penghargaan', 'empty-td-penghargaan-info', 'badge-td-cnt-penghargaan', 'Penghargaan');
    });
    container.appendChild(card);
    refreshNomorDanBadgeTendik('container-td-riwayat-penghargaan', 'empty-td-penghargaan-info', 'badge-td-cnt-penghargaan', 'Penghargaan');
  }

  function ambilPenghargaanTendik() {
    const hasil = [];
    document.querySelectorAll('#container-td-riwayat-penghargaan .dyn-item-card').forEach(c => {
      const item = {
        tahun: str(c.querySelector('.hrg-tahun').value),
        jenis: str(c.querySelector('.hrg-jenis').value),
        nama: str(c.querySelector('.hrg-nama').value),
        tingkat: str(c.querySelector('.hrg-tingkat').value),
        juara: str(c.querySelector('.hrg-juara').value),
        tanggalSertifikat: str(c.querySelector('.hrg-tgl-sertifikat').value),
        noSertifikat: str(c.querySelector('.hrg-no-sertifikat').value),
        keterangan: str(c.querySelector('.hrg-keterangan').value)
      };
      if (Object.values(item).some(Boolean)) hasil.push(item);
    });
    return hasil;
  }

  // --- KARTU 7: RIWAYAT HASIL KARYA ---
  function tambahKartuKaryaTendik(data) {
    const d = data || {};
    const statusPub = str(d.statusPublikasi);
    const isPub = statusPub === 'Sudah Dipublikasikan';
    const container = document.getElementById('container-td-riwayat-karya');
    const card = document.createElement('div');
    card.className = 'dyn-item-card accent-violet';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold text-primary small dyn-nomor-label">Hasil Karya</span>
        <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 rounded-pill btn-hapus-dyn">
          <i class="fas fa-trash-alt me-1"></i> Hapus
        </button>
      </div>
      <div class="row g-2">
        <div class="col-md-5">
          <label class="guru-form-label">Nama Hasil Karya</label>
          <input type="text" class="form-control form-control-sm karya-nama" value="${escHtml(d.nama)}">
        </div>
        <div class="col-md-2">
          <label class="guru-form-label">Tahun</label>
          <input type="number" class="form-control form-control-sm karya-tahun" value="${escHtml(d.tahun)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Status Publikasi</label>
          <select class="form-select form-select-sm karya-status">
            <option value="">-- Pilih --</option>
            <option value="Sudah Dipublikasikan" ${statusPub === 'Sudah Dipublikasikan' ? 'selected' : ''}>Sudah Dipublikasikan</option>
            <option value="Belum Dipublikasikan" ${statusPub === 'Belum Dipublikasikan' ? 'selected' : ''}>Belum Dipublikasikan</option>
          </select>
        </div>
        <div class="col-md-2 karya-tgl-wrap ${isPub ? '' : 'd-none'}">
          <label class="guru-form-label">Tanggal Publikasi</label>
          <input type="date" class="form-control form-control-sm karya-tgl-pub" value="${isPub ? escHtml(d.tanggalPublikasi) : ''}">
        </div>
      </div>
    `;
    const selStat = card.querySelector('.karya-status');
    const wrapTgl = card.querySelector('.karya-tgl-wrap');
    const inpTgl = card.querySelector('.karya-tgl-pub');
    selStat.addEventListener('change', () => {
      if (selStat.value === 'Sudah Dipublikasikan') {
        wrapTgl.classList.remove('d-none');
      } else {
        wrapTgl.classList.add('d-none');
        inpTgl.value = '';
      }
    });
    card.querySelector('.btn-hapus-dyn').addEventListener('click', () => {
      card.remove();
      refreshNomorDanBadgeTendik('container-td-riwayat-karya', 'empty-td-karya-info', 'badge-td-cnt-karya', 'Hasil Karya');
    });
    container.appendChild(card);
    refreshNomorDanBadgeTendik('container-td-riwayat-karya', 'empty-td-karya-info', 'badge-td-cnt-karya', 'Hasil Karya');
  }

  function ambilKaryaTendik() {
    const hasil = [];
    document.querySelectorAll('#container-td-riwayat-karya .dyn-item-card').forEach(c => {
      const statusPub = str(c.querySelector('.karya-status').value);
      const item = {
        nama: str(c.querySelector('.karya-nama').value),
        tahun: str(c.querySelector('.karya-tahun').value),
        statusPublikasi: statusPub,
        tanggalPublikasi: statusPub === 'Sudah Dipublikasikan' ? str(c.querySelector('.karya-tgl-pub').value) : ''
      };
      if (Object.values(item).some(Boolean)) hasil.push(item);
    });
    return hasil;
  }

  // --- KARTU 8: RIWAYAT DIKLAT, SEMINAR, WORKSHOP ATAU BIMTEK ---
  function tambahKartuDiklatTendik(data) {
    const d = data || {};
    const container = document.getElementById('container-td-riwayat-diklat');
    const card = document.createElement('div');
    card.className = 'dyn-item-card accent-emerald';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold text-primary small dyn-nomor-label">Diklat / Seminar</span>
        <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 rounded-pill btn-hapus-dyn">
          <i class="fas fa-trash-alt me-1"></i> Hapus
        </button>
      </div>
      <div class="row g-2">
        <div class="col-md-6">
          <label class="guru-form-label">Nama Diklat / Seminar / Workshop / Bimtek</label>
          <input type="text" class="form-control form-control-sm diklat-nama" value="${escHtml(d.nama)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Lama Bimtek / Sosialisasi / dll (JP)</label>
          <input type="text" class="form-control form-control-sm diklat-jp" value="${escHtml(d.lamaJp)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Tanggal Pelaksanaan</label>
          <input type="date" class="form-control form-control-sm diklat-tgl-pelaksanaan" value="${escHtml(d.tanggalPelaksanaan)}">
        </div>
        <div class="col-md-4">
          <label class="guru-form-label">No. Sertifikat</label>
          <input type="text" class="form-control form-control-sm diklat-no-sertifikat" value="${escHtml(d.noSertifikat)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Tanggal Sertifikat</label>
          <input type="date" class="form-control form-control-sm diklat-tgl-sertifikat" value="${escHtml(d.tanggalSertifikat)}">
        </div>
        <div class="col-md-5">
          <label class="guru-form-label">Penyelenggara</label>
          <input type="text" class="form-control form-control-sm diklat-penyelenggara" value="${escHtml(d.penyelenggara)}">
        </div>
        <div class="col-12">
          <label class="guru-form-label">Keterangan</label>
          <input type="text" class="form-control form-control-sm diklat-keterangan" value="${escHtml(d.keterangan)}">
        </div>
      </div>
    `;
    card.querySelector('.btn-hapus-dyn').addEventListener('click', () => {
      card.remove();
      refreshNomorDanBadgeTendik('container-td-riwayat-diklat', 'empty-td-diklat-info', 'badge-td-cnt-diklat', 'Diklat / Seminar');
    });
    container.appendChild(card);
    refreshNomorDanBadgeTendik('container-td-riwayat-diklat', 'empty-td-diklat-info', 'badge-td-cnt-diklat', 'Diklat / Seminar');
  }

  function ambilDiklatTendik() {
    const hasil = [];
    document.querySelectorAll('#container-td-riwayat-diklat .dyn-item-card').forEach(c => {
      const item = {
        nama: str(c.querySelector('.diklat-nama').value),
        lamaJp: str(c.querySelector('.diklat-jp').value),
        tanggalPelaksanaan: str(c.querySelector('.diklat-tgl-pelaksanaan').value),
        noSertifikat: str(c.querySelector('.diklat-no-sertifikat').value),
        tanggalSertifikat: str(c.querySelector('.diklat-tgl-sertifikat').value),
        penyelenggara: str(c.querySelector('.diklat-penyelenggara').value),
        keterangan: str(c.querySelector('.diklat-keterangan').value)
      };
      if (Object.values(item).some(Boolean)) hasil.push(item);
    });
    return hasil;
  }

  // --- KARTU 9: DATA ANAK ---
  function tambahKartuAnakTendik(data) {
    const d = data || {};
    const container = document.getElementById('container-td-data-anak');
    const card = document.createElement('div');
    card.className = 'dyn-item-card';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold text-primary small dyn-nomor-label">Anak</span>
        <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 rounded-pill btn-hapus-dyn">
          <i class="fas fa-trash-alt me-1"></i> Hapus
        </button>
      </div>
      <div class="row g-2">
        <div class="col-md-4">
          <label class="guru-form-label">Nama Anak</label>
          <input type="text" class="form-control form-control-sm anak-nama" value="${escHtml(d.nama)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">NIK Anak</label>
          <input type="text" class="form-control form-control-sm anak-nik" value="${escHtml(d.nik)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Tempat Lahir</label>
          <input type="text" class="form-control form-control-sm anak-tempat" value="${escHtml(d.tempatLahir)}">
        </div>
        <div class="col-md-2">
          <label class="guru-form-label">Tanggal Lahir</label>
          <input type="date" class="form-control form-control-sm anak-tgl" value="${escHtml(d.tanggalLahir)}">
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Status Anak</label>
          <select class="form-select form-select-sm anak-status">
            <option value="">-- Pilih --</option>
            <option value="Anak Kandung (ak)" ${d.statusAnak === 'Anak Kandung (ak)' ? 'selected' : ''}>Anak Kandung (ak)</option>
            <option value="Anak Tiri (at)" ${d.statusAnak === 'Anak Tiri (at)' ? 'selected' : ''}>Anak Tiri (at)</option>
            <option value="Anak Angkat (aa)" ${d.statusAnak === 'Anak Angkat (aa)' ? 'selected' : ''}>Anak Angkat (aa)</option>
          </select>
        </div>
        <div class="col-md-2">
          <label class="guru-form-label">Dari Istri / Suami Ke</label>
          <input type="number" min="1" class="form-control form-control-sm anak-dari-ke" value="${escHtml(d.dariPasanganKe)}">
        </div>
        <div class="col-md-2">
          <label class="guru-form-label">Jenis Kelamin</label>
          <select class="form-select form-select-sm anak-jk">
            <option value="">-- Pilih --</option>
            <option value="Laki-laki" ${d.jk === 'Laki-laki' ? 'selected' : ''}>Laki-laki</option>
            <option value="Perempuan" ${d.jk === 'Perempuan' ? 'selected' : ''}>Perempuan</option>
          </select>
        </div>
        <div class="col-md-2">
          <label class="guru-form-label">Tunjangan</label>
          <select class="form-select form-select-sm anak-tunjangan">
            <option value="">-- Pilih --</option>
            <option value="Dapat" ${d.tunjangan === 'Dapat' ? 'selected' : ''}>Dapat</option>
            <option value="Tidak" ${d.tunjangan === 'Tidak' ? 'selected' : ''}>Tidak</option>
          </select>
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Status Kawin</label>
          <select class="form-select form-select-sm anak-kawin">
            <option value="">-- Pilih --</option>
            <option value="Belum Kawin" ${d.statusKawin === 'Belum Kawin' ? 'selected' : ''}>Belum Kawin</option>
            <option value="Sudah Kawin" ${d.statusKawin === 'Sudah Kawin' ? 'selected' : ''}>Sudah Kawin</option>
          </select>
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Status Bekerja</label>
          <select class="form-select form-select-sm anak-bekerja">
            <option value="">-- Pilih --</option>
            <option value="Belum Bekerja" ${d.statusBekerja === 'Belum Bekerja' ? 'selected' : ''}>Belum Bekerja</option>
            <option value="Sudah Bekerja" ${d.statusBekerja === 'Sudah Bekerja' ? 'selected' : ''}>Sudah Bekerja</option>
          </select>
        </div>
        <div class="col-md-3">
          <label class="guru-form-label">Sekolah / Kuliah</label>
          <select class="form-select form-select-sm anak-sekolah">
            <option value="">-- Pilih --</option>
            <option value="Masih Sekolah/Kuliah" ${d.statusSekolah === 'Masih Sekolah/Kuliah' ? 'selected' : ''}>Masih Sekolah/Kuliah</option>
            <option value="Tidak Sekolah/Kuliah" ${d.statusSekolah === 'Tidak Sekolah/Kuliah' ? 'selected' : ''}>Tidak Sekolah/Kuliah</option>
          </select>
        </div>
        <div class="col-md-6">
          <label class="guru-form-label">Petugas Pengadilan Khusus (aa)</label>
          <input type="text" class="form-control form-control-sm anak-pengadilan" value="${escHtml(d.petugasPengadilan)}">
        </div>
      </div>
    `;
    card.querySelector('.btn-hapus-dyn').addEventListener('click', () => {
      card.remove();
      refreshNomorDanBadgeTendik('container-td-data-anak', 'empty-td-anak-info', 'badge-td-cnt-anak', 'Anak ke-');
    });
    container.appendChild(card);
    refreshNomorDanBadgeTendik('container-td-data-anak', 'empty-td-anak-info', 'badge-td-cnt-anak', 'Anak ke-');
  }

  function ambilDaftarAnakTendik() {
    const hasil = [];
    document.querySelectorAll('#container-td-data-anak .dyn-item-card').forEach(c => {
      const item = {
        nama: str(c.querySelector('.anak-nama').value),
        nik: str(c.querySelector('.anak-nik').value),
        tempatLahir: str(c.querySelector('.anak-tempat').value),
        tanggalLahir: str(c.querySelector('.anak-tgl').value),
        statusAnak: str(c.querySelector('.anak-status').value),
        dariPasanganKe: str(c.querySelector('.anak-dari-ke').value),
        jk: str(c.querySelector('.anak-jk').value),
        tunjangan: str(c.querySelector('.anak-tunjangan').value),
        statusKawin: str(c.querySelector('.anak-kawin').value),
        statusBekerja: str(c.querySelector('.anak-bekerja').value),
        statusSekolah: str(c.querySelector('.anak-sekolah').value),
        petugasPengadilan: str(c.querySelector('.anak-pengadilan').value)
      };
      if (item.nama || item.nik || item.tanggalLahir || item.statusAnak) {
        hasil.push(item);
      }
    });
    return hasil;
  }

  function bindModalTendikEvents() {
    document.getElementById('tendik-status-select').addEventListener('change', updateStatusLainnyaTendik);
    ['tendik-tmt-capeg', 'tendik-mkcpns-tahun', 'tendik-mkcpns-bulan', 'tendik-tgl-lahir'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', updateAutoFieldsTendik);
        el.addEventListener('change', updateAutoFieldsTendik);
      }
    });

    document.getElementById('btn-td-tambah-pendidikan').addEventListener('click', () => tambahKartuPendidikanTendik());
    document.getElementById('btn-td-tambah-pekerjaan').addEventListener('click', () => tambahKartuPekerjaanTendik());
    document.getElementById('btn-td-tambah-prestasi').addEventListener('click', () => tambahKartuPrestasiTendik());
    document.getElementById('btn-td-tambah-penghargaan').addEventListener('click', () => tambahKartuPenghargaanTendik());
    document.getElementById('btn-td-tambah-karya').addEventListener('click', () => tambahKartuKaryaTendik());
    document.getElementById('btn-td-tambah-diklat').addEventListener('click', () => tambahKartuDiklatTendik());
    document.getElementById('btn-td-tambah-anak').addEventListener('click', () => tambahKartuAnakTendik());

    document.getElementById('formTendikPro').addEventListener('submit', simpanDataTendikForm);

    document.getElementById('input-file-impor-tendik').addEventListener('change', handleFileImporTendikSelected);
    document.getElementById('btn-proses-impor-tendik').addEventListener('click', prosesSimpanImporTendikFirestore);
    document.getElementById('tendik-foto-input').addEventListener('change', async function (e) {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const dataUrl = await compressImageTo3x4DataUrl(file);
        setFotoPreviewTendik(dataUrl);
      } catch (err) {
        Swal.fire('Gagal Memuat Foto', err.message || String(err), 'warning');
      } finally {
        this.value = '';
      }
    });
    document.getElementById('btn-tendik-hapus-foto').addEventListener('click', () => setFotoPreviewTendik(''));
  }

  function initTendikProUI() {
    if (tendikUiInitialized) return;
    injectStylesTendik();
    upgradePageTendikUI();
    injectModalsTendik();
    tendikUiInitialized = true;
  }

  // ==========================================================================
  // 4. CRUD FIRESTORE (TAMPILKAN HALAMAN, LOAD, TAMBAH, EDIT, HAPUS, SINKRON AKUN)
  // ==========================================================================
  async function sinkronAkunTendik(nipBaru, nama, nipLama) {
    const db = getDB();
    const COL = getCol();
    if (!db) return;

    const uBaru = str(nipBaru);
    const uLama = str(nipLama);

    if (uLama && uLama !== '-' && uBaru && uBaru !== '-' && uLama !== uBaru) {
      const oldSnap = await db.collection(COL.AKUN).where('username', '==', uLama).get();
      if (!oldSnap.empty) {
        await oldSnap.docs[0].ref.set({ username: uBaru, nama: str(nama), role: 'Tendik', updatedAt: Date.now() }, { merge: true });
        return;
      }
    }

    if (!uBaru || uBaru === '-') return;
    const snap = await db.collection(COL.AKUN).where('username', '==', uBaru).limit(1).get();
    if (snap.empty) {
      await db.collection(COL.AKUN).add({
        username: uBaru,
        password: str(uBaru) || '123456',
        nama: str(nama),
        role: 'Tendik',
        aktif: true,
        updatedAt: Date.now()
      });
    } else {
      await snap.docs[0].ref.set({
        nama: str(nama),
        role: 'Tendik',
        updatedAt: Date.now()
      }, { merge: true });
    }
  }

  async function loadDataTendik() {
    // Pastikan halaman lain disembunyikan dan #page-tendik ditampilkan
    if (typeof global.sembunyikanSemuaHalaman === 'function') {
      global.sembunyikanSemuaHalaman();
    }
    const pageEl = document.getElementById('page-tendik');
    if (pageEl) {
      pageEl.style.display = 'block';
    }

    initTendikProUI();
    const db = getDB();
    const COL = getCol();
    const tbody = document.getElementById('body-tabel-tendik');
    if (!tbody) return;

    if (!db) {
      tbody.innerHTML = '<tr><td colspan="13" class="text-center text-danger py-4">Koneksi Cloud Firestore belum siap.</td></tr>';
      return;
    }

    tbody.innerHTML = '<tr><td colspan="13" class="text-center py-4"><div class="spinner-border spinner-border-sm text-primary me-2"></div>Memuat data tendik dari Firestore...</td></tr>';

    try {
      const snap = await db.collection(COL.TENDIK).get();
      const list = snap.docs.map(doc => Object.assign({ _id: doc.id }, doc.data()));

      list.sort((a, b) => str(a.nama).localeCompare(str(b.nama), 'id'));

      tendikCache = list;
      tendikById = {};
      list.forEach(item => { tendikById[item._id] = item; });

      const jmlPns = list.filter(x => str(x.status).toUpperCase() === 'PNS').length;
      const jmlPppk = list.filter(x => str(x.status).toUpperCase() === 'PPPK').length;
      const jmlLain = list.length - jmlPns - jmlPppk;
      const setTxt = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
      setTxt('stat-tendik-total', list.length);
      setTxt('stat-tendik-pns', jmlPns);
      setTxt('stat-tendik-pppk', jmlPppk);
      setTxt('stat-tendik-lain', jmlLain);

      if (typeof $ !== 'undefined' && $.fn.DataTable && $.fn.DataTable.isDataTable('#tabelTendik')) {
        $('#tabelTendik').DataTable().destroy();
      }

      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="13" class="text-center text-muted py-5"><i class="fas fa-folder-open fa-2x mb-2 d-block opacity-50"></i>Belum ada data tendik. Klik <strong>Tambah Tendik</strong> atau <strong>Impor Excel</strong>.</td></tr>';
        return;
      }

      let html = '';
      list.forEach((d, idx) => {
        const id = escHtml(d._id);
        const tugasTxt = str(d.tugasSebagai);
        const tugasHtml = tugasTxt
          ? `<span class="tendik-tugas-pill">${escHtml(tugasTxt)}</span>`
          : '-';
        html += `
          <tr>
            <td class="text-center fw-semibold text-muted">${idx + 1}</td>
            <td class="fw-semibold text-dark">${escHtml(d.nama || '-')}</td>
            <td>${escHtml(d.nip || '-')}</td>
            <td>${escHtml(d.nik || '-')}</td>
            <td>${escHtml(d.pangkat || '-')}</td>
            <td>${escHtml(d.golru || '-')}</td>
            <td>${escHtml(formatTanggalIndo(d.tmtPangkatTerakhir))}</td>
            <td>${escHtml(d.jabatan || '-')}</td>
            <td>${tugasHtml}</td>
            <td>${escHtml(d.email || '-')}</td>
            <td>${escHtml(d.noHp || '-')}</td>
            <td>${renderStatusBadge(d.status)}</td>
            <td class="text-center">
              <div class="d-inline-flex gap-1">
                <button type="button" class="guru-aksi-btn guru-btn-view" title="Lihat Profil Lengkap" onclick="lihatProfilTendik('${id}')">
                  <i class="fas fa-eye"></i>
                </button>
                <button type="button" class="guru-aksi-btn guru-btn-edit" title="Edit Data" onclick="editTendik('${id}')">
                  <i class="fas fa-edit"></i>
                </button>
                <button type="button" class="guru-aksi-btn guru-btn-del" title="Hapus Permanen" onclick="hapusTendik('${id}')">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      });

      tbody.innerHTML = html;

      if (typeof $ !== 'undefined' && $.fn.DataTable) {
        $('#tabelTendik').DataTable({
          pageLength: 10,
          language: {
            search: 'Cari Tendik:',
            lengthMenu: 'Tampilkan _MENU_ data',
            info: 'Menampilkan _START_ - _END_ dari _TOTAL_ tendik',
            paginate: { previous: 'Sebelumnya', next: 'Berikutnya' },
            zeroRecords: 'Data tendik tidak ditemukan'
          }
        });
      }
    } catch (err) {
      console.error('[Data Tendik]', err);
      tbody.innerHTML = `<tr><td colspan="13" class="text-center text-danger py-4">Gagal memuat data: ${escHtml(err.message || err)}</td></tr>`;
    }
  }

  function resetFormTendik() {
    const form = document.getElementById('formTendikPro');
    if (form) form.reset();
    document.getElementById('tendik-doc-id').value = '';
    document.getElementById('tendik-nip-lama').value = '';
    setFotoPreviewTendik('');
    document.getElementById('wrap-tendik-status-lainnya').classList.add('d-none');
    document.getElementById('tendik-status-lainnya').required = false;
    document.getElementById('tendik-mktotal-tahun').value = '';
    document.getElementById('tendik-mktotal-bulan').value = '';
    document.getElementById('tendik-bup-bulan').value = '';
    document.getElementById('tendik-bup-tahun').value = '';

    [
      'container-td-riwayat-pendidikan',
      'container-td-riwayat-pekerjaan',
      'container-td-riwayat-prestasi',
      'container-td-riwayat-penghargaan',
      'container-td-riwayat-karya',
      'container-td-riwayat-diklat',
      'container-td-data-anak'
    ].forEach(id => {
      const box = document.getElementById(id);
      if (box) box.querySelectorAll('.dyn-item-card').forEach(el => el.remove());
    });
    refreshSemuaBadgeTendik();

    const tab1 = document.getElementById('tab-td-identitas-btn');
    if (tab1 && typeof bootstrap !== 'undefined' && bootstrap.Tab) {
      bootstrap.Tab.getOrCreateInstance(tab1).show();
    }
  }

  function bukaModalTendik(docId) {
    initTendikProUI();
    resetFormTendik();

    const titleEl = document.getElementById('modalTendikProTitle');
    if (docId && tendikById[docId]) {
      const d = tendikById[docId];
      titleEl.innerHTML = '<i class="fas fa-user-edit me-2"></i>Edit Data Tendik';

      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = str(v); };
      setVal('tendik-doc-id', d._id);
      setVal('tendik-nip-lama', d.nip);
      setFotoPreviewTendik(d.foto);
      setVal('tendik-nama', d.nama);
      setVal('tendik-jk', d.jk);
      setVal('tendik-agama', d.agama);
      setVal('tendik-nip', d.nip);
      setVal('tendik-nik', d.nik);
      setVal('tendik-npwp', d.npwp);
      setVal('tendik-nuptk', d.nuptk);
      setVal('tendik-no-seri-karpeg', d.noSeriKarpeg);
      setVal('tendik-tempat-lahir', d.tempatLahir);
      setVal('tendik-tgl-lahir', d.tanggalLahir);
      setVal('tendik-kebangsaan', d.kebangsaan);
      setVal('tendik-email', d.email);
      setVal('tendik-nohp', d.noHp);

      setVal('tendik-dusun', d.dusun);
      setVal('tendik-rt', d.rt);
      setVal('tendik-rw', d.rw);
      setVal('tendik-desa', d.desa);
      setVal('tendik-kecamatan', d.kecamatan);
      setVal('tendik-kabupaten', d.kabupaten);

      setVal('tendik-pangkat', d.pangkat);
      setVal('tendik-golru', d.golru);
      setVal('tendik-tmt-pangkat', d.tmtPangkatTerakhir);
      setVal('tendik-jabatan', d.jabatan);
      setVal('tendik-tugas-sebagai', d.tugasSebagai);

      const st = str(d.status);
      if (!st || STATUS_STANDAR.includes(st)) {
        setVal('tendik-status-select', st);
        updateStatusLainnyaTendik();
      } else {
        setVal('tendik-status-select', 'Lainnya');
        updateStatusLainnyaTendik();
        setVal('tendik-status-lainnya', st);
      }

      setVal('tendik-tmt-capeg', d.tmtCapeg);
      setVal('tendik-tmt-berkala', d.tmtSkBerkalaTerakhir);
      setVal('tendik-tahun-sertifikasi', d.tahunSertifikasi);
      setVal('tendik-sk-terakhir', d.skTerakhir);
      setVal('tendik-digaji-menurut', d.digajiMenurut);
      setVal('tendik-gaji-pokok', d.gajiPokok);
      setVal('tendik-penghasilan', d.besarPenghasilan);
      setVal('tendik-tanggungan', d.tanggunganKeluarga);
      setVal('tendik-mkg-tahun', d.mkGolonganTahun);
      setVal('tendik-mkg-bulan', d.mkGolonganBulan);
      setVal('tendik-mkcpns-tahun', d.mkCpnsTahun);
      setVal('tendik-mkcpns-bulan', d.mkCpnsBulan);

      if (Array.isArray(d.riwayatPendidikan)) d.riwayatPendidikan.forEach(x => tambahKartuPendidikanTendik(x));
      if (Array.isArray(d.riwayatPekerjaan)) d.riwayatPekerjaan.forEach(x => tambahKartuPekerjaanTendik(x));
      if (Array.isArray(d.riwayatPrestasi)) d.riwayatPrestasi.forEach(x => tambahKartuPrestasiTendik(x));
      if (Array.isArray(d.riwayatPenghargaan)) d.riwayatPenghargaan.forEach(x => tambahKartuPenghargaanTendik(x));
      if (Array.isArray(d.riwayatHasilKarya)) d.riwayatHasilKarya.forEach(x => tambahKartuKaryaTendik(x));
      if (Array.isArray(d.riwayatDiklat)) d.riwayatDiklat.forEach(x => tambahKartuDiklatTendik(x));

      const p = d.pasangan || {};
      setVal('td-pasangan-nama', p.nama);
      setVal('td-pasangan-tempat', p.tempatLahir);
      setVal('td-pasangan-tgl', p.tanggalLahir);
      setVal('td-pasangan-nipnik', p.nipNik);
      setVal('td-pasangan-pekerjaan', p.pekerjaan);
      setVal('td-pasangan-tgl-kawin', p.tanggalPerkawinan);
      setVal('td-pasangan-ke', p.pasanganKe);
      setVal('td-pasangan-penghasilan', p.penghasilan);

      const ortu = d.orangTua || {};
      const ayah = ortu.ayah || {};
      const ibu = ortu.ibu || {};
      setVal('td-ortu-ayah-nik', ayah.nik);
      setVal('td-ortu-ayah-nama', ayah.nama);
      setVal('td-ortu-ayah-tempat', ayah.tempatLahir);
      setVal('td-ortu-ayah-tgl', ayah.tanggalLahir);
      setVal('td-ortu-ayah-status', ayah.status);
      setVal('td-ortu-ibu-nik', ibu.nik);
      setVal('td-ortu-ibu-nama', ibu.nama);
      setVal('td-ortu-ibu-tempat', ibu.tempatLahir);
      setVal('td-ortu-ibu-tgl', ibu.tanggalLahir);
      setVal('td-ortu-ibu-status', ibu.status);

      if (Array.isArray(d.anak)) d.anak.forEach(a => tambahKartuAnakTendik(a));

      updateAutoFieldsTendik();
      refreshSemuaBadgeTendik();
    } else {
      titleEl.innerHTML = '<i class="fas fa-user-plus me-2"></i>Tambah Data Tendik';
    }

    showModalById('modalTendikPro');
  }

  function editTendik(idOrIndex) {
    if (typeof idOrIndex === 'number' && tendikCache[idOrIndex]) {
      bukaModalTendik(tendikCache[idOrIndex]._id);
    } else {
      bukaModalTendik(idOrIndex);
    }
  }

  async function simpanDataTendikForm(e) {
    e.preventDefault();
    const db = getDB();
    const COL = getCol();
    if (!db) return;

    const submitter = e.submitter || document.getElementById('btn-simpan-tendik');
    const keepOpen = !!(submitter && submitter.dataset && submitter.dataset.keepOpen === 'true');

    const getVal = id => str(document.getElementById(id).value);
    const docId = getVal('tendik-doc-id');
    const nipLama = getVal('tendik-nip-lama');
    const statusSel = getVal('tendik-status-select');
    const statusFinal = statusSel === 'Lainnya' ? getVal('tendik-status-lainnya') : statusSel;

    if (!getVal('tendik-nama')) {
      const tab1 = document.getElementById('tab-td-identitas-btn');
      if (tab1 && typeof bootstrap !== 'undefined' && bootstrap.Tab) {
        bootstrap.Tab.getOrCreateInstance(tab1).show();
      }
      Swal.fire('Perhatian', 'Nama Lengkap pada Tab 1 wajib diisi.', 'warning');
      return;
    }

    if (statusSel === 'Lainnya' && !statusFinal) {
      const tab2 = document.getElementById('tab-td-kepegawaian-btn');
      if (tab2 && typeof bootstrap !== 'undefined' && bootstrap.Tab) {
        bootstrap.Tab.getOrCreateInstance(tab2).show();
      }
      Swal.fire('Perhatian', 'Status Kepegawaian Lainnya pada Tab 2 wajib diisi.', 'warning');
      return;
    }

    const tmtCapeg = getVal('tendik-tmt-capeg');
    const mkCpnsThn = numInt(getVal('tendik-mkcpns-tahun'));
    const mkCpnsBln = numInt(getVal('tendik-mkcpns-bulan'));
    const mkTotal = hitungMasaKerjaKeseluruhan(tmtCapeg, mkCpnsThn, mkCpnsBln);
    const tglLahir = getVal('tendik-tgl-lahir');
    const bup = hitungBUPTendik(tglLahir);

    const payload = {
      foto: safeImgSrc(getVal('tendik-foto-data')),
      nama: getVal('tendik-nama'),
      jk: getVal('tendik-jk'),
      agama: getVal('tendik-agama'),
      nip: getVal('tendik-nip'),
      nik: getVal('tendik-nik'),
      npwp: getVal('tendik-npwp'),
      nuptk: getVal('tendik-nuptk'),
      noSeriKarpeg: getVal('tendik-no-seri-karpeg'),
      tempatLahir: getVal('tendik-tempat-lahir'),
      tanggalLahir: tglLahir,
      kebangsaan: getVal('tendik-kebangsaan'),
      email: getVal('tendik-email'),
      noHp: getVal('tendik-nohp'),

      dusun: getVal('tendik-dusun'),
      rt: getVal('tendik-rt'),
      rw: getVal('tendik-rw'),
      desa: getVal('tendik-desa'),
      kecamatan: getVal('tendik-kecamatan'),
      kabupaten: getVal('tendik-kabupaten'),

      pangkat: getVal('tendik-pangkat'),
      golru: getVal('tendik-golru'),
      tmtPangkatTerakhir: getVal('tendik-tmt-pangkat'),
      jabatan: getVal('tendik-jabatan'),
      tugasSebagai: getVal('tendik-tugas-sebagai'),
      status: statusFinal,
      tmtCapeg: tmtCapeg,
      tmtSkBerkalaTerakhir: getVal('tendik-tmt-berkala'),
      tahunSertifikasi: getVal('tendik-tahun-sertifikasi'),
      skTerakhir: getVal('tendik-sk-terakhir'),
      digajiMenurut: getVal('tendik-digaji-menurut'),
      gajiPokok: getVal('tendik-gaji-pokok'),
      besarPenghasilan: getVal('tendik-penghasilan'),
      tanggunganKeluarga: getVal('tendik-tanggungan'),

      mkGolonganTahun: numInt(getVal('tendik-mkg-tahun')),
      mkGolonganBulan: numInt(getVal('tendik-mkg-bulan')),
      mkCpnsTahun: mkCpnsThn,
      mkCpnsBulan: mkCpnsBln,
      mkKeseluruhanTahun: mkTotal.tahun,
      mkKeseluruhanBulan: mkTotal.bulan,
      bupBulan: bup.bulan,
      bupTahun: bup.tahun,

      riwayatPendidikan: ambilPendidikanTendik(),
      riwayatPekerjaan: ambilPekerjaanTendik(),
      riwayatPrestasi: ambilPrestasiTendik(),
      riwayatPenghargaan: ambilPenghargaanTendik(),
      riwayatHasilKarya: ambilKaryaTendik(),
      riwayatDiklat: ambilDiklatTendik(),

      pasangan: {
        nama: getVal('td-pasangan-nama'),
        tempatLahir: getVal('td-pasangan-tempat'),
        tanggalLahir: getVal('td-pasangan-tgl'),
        nipNik: getVal('td-pasangan-nipnik'),
        pekerjaan: getVal('td-pasangan-pekerjaan'),
        tanggalPerkawinan: getVal('td-pasangan-tgl-kawin'),
        pasanganKe: getVal('td-pasangan-ke'),
        penghasilan: getVal('td-pasangan-penghasilan')
      },
      orangTua: {
        ayah: {
          nik: getVal('td-ortu-ayah-nik'),
          nama: getVal('td-ortu-ayah-nama'),
          tempatLahir: getVal('td-ortu-ayah-tempat'),
          tanggalLahir: getVal('td-ortu-ayah-tgl'),
          status: getVal('td-ortu-ayah-status')
        },
        ibu: {
          nik: getVal('td-ortu-ibu-nik'),
          nama: getVal('td-ortu-ibu-nama'),
          tempatLahir: getVal('td-ortu-ibu-tempat'),
          tanggalLahir: getVal('td-ortu-ibu-tgl'),
          status: getVal('td-ortu-ibu-status')
        }
      },
      anak: ambilDaftarAnakTendik(),
      updatedAt: Date.now()
    };

    const allBtns = Array.from(document.querySelectorAll('#formTendikPro .btn-simpan-tendik-action, #btn-simpan-tendik'));
    const oldHtmlMap = allBtns.map(b => b.innerHTML);
    allBtns.forEach(b => {
      b.disabled = true;
      b.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Menyimpan...';
    });

    try {
      if (docId) {
        await db.collection(COL.TENDIK).doc(docId).set(payload, { merge: true });
      } else {
        payload.createdAt = Date.now();
        const docRef = await db.collection(COL.TENDIK).add(payload);
        document.getElementById('tendik-doc-id').value = docRef.id;
        document.getElementById('modalTendikProTitle').innerHTML = '<i class="fas fa-user-edit me-2"></i>Edit Data Tendik';
      }

      await sinkronAkunTendik(payload.nip, payload.nama, nipLama);
      document.getElementById('tendik-nip-lama').value = payload.nip;

      if (!keepOpen) {
        hideModalById('modalTendikPro');
      }
      await loadDataTendik();
      Swal.fire({
        icon: 'success',
        title: 'Berhasil Disimpan',
        text: keepOpen
          ? 'Perubahan tersimpan ke Cloud Firestore. Anda dapat melanjutkan ke tab berikutnya.'
          : 'Seluruh data tendik dan riwayat berhasil disimpan ke Cloud Firestore.',
        timer: 1600,
        showConfirmButton: false
      });
    } catch (err) {
      console.error('[Simpan Tendik]', err);
      Swal.fire('Gagal Menyimpan', err.message || String(err), 'error');
    } finally {
      allBtns.forEach((b, idx) => {
        b.disabled = false;
        b.innerHTML = oldHtmlMap[idx];
      });
    }
  }

  async function hapusTendik(idOrIndex) {
    const d = typeof idOrIndex === 'number' ? tendikCache[idOrIndex] : tendikById[idOrIndex];
    if (!d) return;

    const konfirm = await Swal.fire({
      title: 'Hapus Data Tendik?',
      html: `Seluruh data <strong>${escHtml(d.nama)}</strong> (termasuk seluruh riwayat, data keluarga, dan akun login terkait) akan dihapus permanen dari aplikasi dan Cloud Firestore.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Ya, Hapus Permanen',
      cancelButtonText: 'Batal'
    });

    if (!konfirm.isConfirmed) return;

    const db = getDB();
    const COL = getCol();
    try {
      Swal.fire({ title: 'Menghapus data...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

      await db.collection(COL.TENDIK).doc(d._id).delete();

      const nip = str(d.nip);
      if (nip && nip !== '-') {
        const akunSnap = await db.collection(COL.AKUN).where('username', '==', nip).get();
        const batch = db.batch();
        akunSnap.forEach(doc => batch.delete(doc.ref));
        if (!akunSnap.empty) await batch.commit();
      }

      delete tendikById[d._id];
      tendikCache = tendikCache.filter(x => x._id !== d._id);
      await loadDataTendik();

      Swal.fire({ icon: 'success', title: 'Terhapus', text: 'Data tendik berhasil dihapus dari aplikasi dan database.', timer: 1800, showConfirmButton: false });
    } catch (err) {
      console.error('[Hapus Tendik]', err);
      Swal.fire('Gagal Menghapus', err.message || String(err), 'error');
    }
  }

  // ==========================================================================
  // 5. MODAL PROFIL LENGKAP TENDIK (9 BAGIAN) + CETAK LANDSCAPE
  // ==========================================================================
  function lihatProfilTendik(docId) {
    initTendikProUI();
    const d = typeof docId === 'number' ? tendikCache[docId] : tendikById[docId];
    if (!d) return;

    const mkLive = hitungMasaKerjaKeseluruhan(d.tmtCapeg, d.mkCpnsTahun, d.mkCpnsBulan);
    const bupLive = hitungBUPTendik(d.tanggalLahir);
    const bupTampil = (bupLive.bulan && bupLive.tahun)
      ? `${bupLive.bulan} ${bupLive.tahun}`
      : (str(d.bupBulan) || str(d.bupTahun) ? `${str(d.bupBulan)} ${str(d.bupTahun)}`.trim() : '-');

    const pendList = Array.isArray(d.riwayatPendidikan) ? d.riwayatPendidikan : [];
    const pekList = Array.isArray(d.riwayatPekerjaan) ? d.riwayatPekerjaan : [];
    const presList = Array.isArray(d.riwayatPrestasi) ? d.riwayatPrestasi : [];
    const hrgList = Array.isArray(d.riwayatPenghargaan) ? d.riwayatPenghargaan : [];
    const karyaList = Array.isArray(d.riwayatHasilKarya) ? d.riwayatHasilKarya : [];
    const diklatList = Array.isArray(d.riwayatDiklat) ? d.riwayatDiklat : [];
    const p = d.pasangan || {};
    const ortu = d.orangTua || {};
    const ayah = ortu.ayah || {};
    const ibu = ortu.ibu || {};
    const anakList = Array.isArray(d.anak) ? d.anak : [];

    const item = (label, val) => `
      <div class="profil-info-item">
        <div class="k">${label}</div>
        <div class="v">${escHtml(str(val) || '-')}</div>
      </div>
    `;

    const buildTable = (list, emptyText, headers, rowFn) => {
      if (!list.length) return `<div class="text-muted small py-2">${emptyText}</div>`;
      return `
        <div class="table-responsive">
          <table class="table table-sm table-bordered table-hover align-middle mb-0 profil-sub-table">
            <thead>
              <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${list.map((r, i) => rowFn(r, i)).join('')}
            </tbody>
          </table>
        </div>
      `;
    };

    const tabelPend = buildTable(
      pendList,
      'Tidak ada riwayat pendidikan tercatat.',
      ['No', 'Tingkat', 'Jurusan', 'PT / Sekolah', 'Thn Mulai', 'Thn Lulus', 'No Ijazah', 'Tempat', 'Pejabat Penandatangan', 'Gelar Depan', 'Gelar Belakang'],
      (r, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td><span class="badge bg-primary-subtle text-primary">${escHtml(r.tingkat || '-')}</span></td>
          <td>${escHtml(r.jurusan || '-')}</td>
          <td class="fw-semibold">${escHtml(r.namaSekolah || '-')}</td>
          <td class="text-center">${escHtml(r.tahunMulai || '-')}</td>
          <td class="text-center">${escHtml(r.tahunLulus || '-')}</td>
          <td>${escHtml(r.noIjazah || '-')}</td>
          <td>${escHtml(r.tempat || '-')}</td>
          <td>${escHtml(r.pejabatPenandatangan || '-')}</td>
          <td>${escHtml(r.gelarDepan || '-')}</td>
          <td>${escHtml(r.gelarBelakang || '-')}</td>
        </tr>
      `
    );

    const tabelPek = buildTable(
      pekList,
      'Tidak ada riwayat pekerjaan tercatat.',
      ['No', 'Skema', 'Pangkat', 'Golongan', 'TMT Mulai', 'TMT Selesai', 'Gaji Pokok', 'Pejabat Mengangkat', 'No SK', 'Tanggal SK', 'Unit Kerja', 'Keterangan'],
      (r, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td>${escHtml(r.kategori || inferKategoriGolongan(r.golongan, ''))}</td>
          <td class="fw-semibold">${escHtml(r.pangkat || '-')}</td>
          <td class="text-center"><span class="badge bg-info-subtle text-dark">${escHtml(r.golongan || '-')}</span></td>
          <td>${escHtml(formatTanggalIndo(r.tmtMulai))}</td>
          <td>${escHtml(formatTanggalIndo(r.tmtSelesai))}</td>
          <td>${escHtml(formatRupiah(r.gajiPokok))}</td>
          <td>${escHtml(r.pejabatMengangkat || '-')}</td>
          <td>${escHtml(r.noSk || '-')}</td>
          <td>${escHtml(formatTanggalIndo(r.tanggalSk))}</td>
          <td>${escHtml(r.unitKerja || '-')}</td>
          <td>${escHtml(r.keterangan || '-')}</td>
        </tr>
      `
    );

    const tabelPres = buildTable(
      presList,
      'Tidak ada riwayat prestasi tercatat.',
      ['No', 'Tahun', 'Jenis Prestasi', 'Nama Prestasi', 'Tingkat', 'Juara', 'Tgl Sertifikat', 'No Sertifikat', 'Keterangan'],
      (r, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td class="text-center">${escHtml(r.tahun || '-')}</td>
          <td>${escHtml(r.jenis || '-')}</td>
          <td class="fw-semibold">${escHtml(r.nama || '-')}</td>
          <td>${escHtml(r.tingkat || '-')}</td>
          <td>${escHtml(r.juara || '-')}</td>
          <td>${escHtml(formatTanggalIndo(r.tanggalSertifikat))}</td>
          <td>${escHtml(r.noSertifikat || '-')}</td>
          <td>${escHtml(r.keterangan || '-')}</td>
        </tr>
      `
    );

    const tabelHrg = buildTable(
      hrgList,
      'Tidak ada riwayat penghargaan tercatat.',
      ['No', 'Tahun', 'Jenis Penghargaan', 'Nama Penghargaan', 'Tingkat', 'Juara / Predikat', 'Tgl Sertifikat', 'No Sertifikat', 'Keterangan'],
      (r, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td class="text-center">${escHtml(r.tahun || '-')}</td>
          <td>${escHtml(r.jenis || '-')}</td>
          <td class="fw-semibold">${escHtml(r.nama || '-')}</td>
          <td>${escHtml(r.tingkat || '-')}</td>
          <td>${escHtml(r.juara || '-')}</td>
          <td>${escHtml(formatTanggalIndo(r.tanggalSertifikat))}</td>
          <td>${escHtml(r.noSertifikat || '-')}</td>
          <td>${escHtml(r.keterangan || '-')}</td>
        </tr>
      `
    );

    const tabelKarya = buildTable(
      karyaList,
      'Tidak ada riwayat hasil karya tercatat.',
      ['No', 'Nama Hasil Karya', 'Tahun', 'Status Publikasi', 'Tanggal Publikasi'],
      (r, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td class="fw-semibold">${escHtml(r.nama || '-')}</td>
          <td class="text-center">${escHtml(r.tahun || '-')}</td>
          <td>${r.statusPublikasi === 'Sudah Dipublikasikan'
            ? '<span class="badge bg-success-subtle text-success">Sudah Dipublikasikan</span>'
            : '<span class="badge bg-secondary-subtle text-secondary">' + escHtml(r.statusPublikasi || '-') + '</span>'}</td>
          <td>${r.statusPublikasi === 'Sudah Dipublikasikan' ? escHtml(formatTanggalIndo(r.tanggalPublikasi)) : '-'}</td>
        </tr>
      `
    );

    const tabelDiklat = buildTable(
      diklatList,
      'Tidak ada riwayat diklat, seminar, workshop atau bimtek tercatat.',
      ['No', 'Nama Diklat / Seminar / Workshop / Bimtek', 'Lama (JP)', 'Tgl Pelaksanaan', 'No. Sertifikat', 'Tgl Sertifikat', 'Penyelenggara', 'Keterangan'],
      (r, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td class="fw-semibold">${escHtml(r.nama || '-')}</td>
          <td class="text-center">${escHtml(r.lamaJp || '-')}</td>
          <td>${escHtml(formatTanggalIndo(r.tanggalPelaksanaan))}</td>
          <td>${escHtml(r.noSertifikat || '-')}</td>
          <td>${escHtml(formatTanggalIndo(r.tanggalSertifikat))}</td>
          <td>${escHtml(r.penyelenggara || '-')}</td>
          <td>${escHtml(r.keterangan || '-')}</td>
        </tr>
      `
    );

    const tabelAnakHtml = buildTable(
      anakList,
      'Tidak ada data anak tercatat.',
      ['No', 'Nama Anak', 'NIK Anak', 'Tempat, Tgl Lahir', 'Status Anak', 'Istri/Suami Ke', 'L/P', 'Tunjangan', 'Kawin', 'Bekerja', 'Sekolah/Kuliah', 'Petugas Pengadilan (aa)'],
      (a, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td class="fw-semibold">${escHtml(a.nama || '-')}</td>
          <td>${escHtml(a.nik || '-')}</td>
          <td>${escHtml(a.tempatLahir || '-')}, ${escHtml(formatTanggalIndo(a.tanggalLahir))}</td>
          <td>${escHtml(a.statusAnak || '-')}</td>
          <td class="text-center">${escHtml(a.dariPasanganKe || '-')}</td>
          <td>${escHtml(a.jk || '-')}</td>
          <td>${escHtml(a.tunjangan || '-')}</td>
          <td>${escHtml(a.statusKawin || '-')}</td>
          <td>${escHtml(a.statusBekerja || '-')}</td>
          <td>${escHtml(a.statusSekolah || '-')}</td>
          <td>${escHtml(a.petugasPengadilan || '-')}</td>
        </tr>
      `
    );

    const tugasBadge = str(d.tugasSebagai)
      ? `<span class="badge bg-warning text-dark fw-bold px-2 py-1">Tugas: ${escHtml(d.tugasSebagai)}</span>`
      : '';

    const htmlProfil = `
      <div class="profil-banner mb-4">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div class="d-flex align-items-center gap-3">
            <div class="profil-avatar">${renderAvatarContent(d.foto, d.nama)}</div>
            <div>
              <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                ${tugasBadge}
                ${renderStatusBadge(d.status)}
              </div>
              <h4 class="fw-bold mb-1">${escHtml(d.nama || '-')}</h4>
              <div class="small" style="opacity:.9;">
                <i class="fas fa-briefcase me-1"></i> ${escHtml(d.jabatan || '-')}
                ${str(d.tugasSebagai) ? `&nbsp;|&nbsp;<i class="fas fa-tasks me-1"></i> ${escHtml(d.tugasSebagai)}` : ''}
                &nbsp;|&nbsp;
                <i class="fas fa-envelope me-1"></i> ${escHtml(d.email || '-')}
                &nbsp;|&nbsp;
                <i class="fas fa-phone me-1"></i> ${escHtml(d.noHp || '-')}
              </div>
            </div>
          </div>
          <div class="d-flex gap-2 flex-wrap">
            <div class="px-3 py-2 rounded-3" style="background:rgba(255,255,255,0.14);">
              <div style="font-size:.7rem;opacity:.85;text-transform:uppercase;">Masa Kerja Keseluruhan</div>
              <div class="fw-bold">${mkLive.tahun} Tahun ${mkLive.bulan} Bulan</div>
            </div>
            <div class="px-3 py-2 rounded-3" style="background:rgba(255,255,255,0.14);">
              <div style="font-size:.7rem;opacity:.85;text-transform:uppercase;">Batas Usia Pensiun (${BUP_USIA_TENDIK} Thn)</div>
              <div class="fw-bold">${escHtml(bupTampil)}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-id-card"></i> Identitas Pribadi &amp; Alamat</div>
        <div class="profil-info-grid">
          ${item('NIP', d.nip)}
          ${item('NIK', d.nik)}
          ${item('NPWP', d.npwp)}
          ${item('NUPTK', d.nuptk)}
          ${item('No. Seri Karpeg', d.noSeriKarpeg)}
          ${item('Jenis Kelamin', d.jk === 'L' ? 'Laki-laki' : (d.jk === 'P' ? 'Perempuan' : d.jk))}
          ${item('Tempat, Tanggal Lahir', `${str(d.tempatLahir) || '-'}, ${formatTanggalIndo(d.tanggalLahir)}`)}
          ${item('Agama', d.agama)}
          ${item('Kebangsaan', d.kebangsaan)}
          ${item('Email', d.email)}
          ${item('No HP', d.noHp)}
        </div>
        <div class="profil-info-item mt-2">
          <div class="k">Alamat Lengkap</div>
          <div class="v">${escHtml(susunAlamatLengkap(d))}</div>
        </div>
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-briefcase"></i> Data Kepegawaian &amp; Penggajian</div>
        <div class="profil-info-grid">
          ${item('Pangkat', d.pangkat)}
          ${item('Golongan Ruang (Golru)', d.golru)}
          ${item('TMT Pangkat Terakhir', formatTanggalIndo(d.tmtPangkatTerakhir))}
          ${item('Jabatan', d.jabatan)}
          ${item('Tugas Sebagai', d.tugasSebagai)}
          ${item('Status Kepegawaian', d.status)}
          ${item('TMT Capeg', formatTanggalIndo(d.tmtCapeg))}
          ${item('TMT SK Berkala Terakhir', formatTanggalIndo(d.tmtSkBerkalaTerakhir))}
          ${item('Tahun Sertifikasi', d.tahunSertifikasi)}
          ${item('SK Terakhir Yang Dimiliki', d.skTerakhir)}
          ${item('Digaji Menurut (PP/SK)', d.digajiMenurut)}
          ${item('Gaji Pokok', formatRupiah(d.gajiPokok))}
          ${item('Besarnya Penghasilan', formatRupiah(d.besarPenghasilan))}
          ${item('Tanggungan Keluarga', d.tanggunganKeluarga)}
          ${item('Masa Kerja Golongan', `${numInt(d.mkGolonganTahun)} Tahun ${numInt(d.mkGolonganBulan)} Bulan`)}
          ${item('Masa Kerja CPNS', `${numInt(d.mkCpnsTahun)} Tahun ${numInt(d.mkCpnsBulan)} Bulan`)}
          ${item('Masa Kerja Keseluruhan (Realtime)', `${mkLive.tahun} Tahun ${mkLive.bulan} Bulan`)}
          ${item(`Batas Usia Pensiun (${BUP_USIA_TENDIK} Tahun)`, bupTampil)}
        </div>
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-graduation-cap"></i> Riwayat Pendidikan (${pendList.length})</div>
        ${tabelPend}
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-building"></i> Riwayat Pekerjaan (${pekList.length})</div>
        ${tabelPek}
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-trophy"></i> Riwayat Prestasi (${presList.length})</div>
        ${tabelPres}
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-medal"></i> Riwayat Penghargaan (${hrgList.length})</div>
        ${tabelHrg}
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-book-open"></i> Riwayat Hasil Karya (${karyaList.length})</div>
        ${tabelKarya}
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-chalkboard"></i> Riwayat Diklat, Seminar, Workshop atau Bimtek (${diklatList.length})</div>
        ${tabelDiklat}
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-ring"></i> Data Suami / Istri</div>
        <div class="profil-info-grid">
          ${item('Nama Suami / Istri', p.nama)}
          ${item('Tempat, Tanggal Lahir', `${str(p.tempatLahir) || '-'}, ${formatTanggalIndo(p.tanggalLahir)}`)}
          ${item('NIP / NIK', p.nipNik)}
          ${item('Pekerjaan', p.pekerjaan)}
          ${item('Tanggal Perkawinan', formatTanggalIndo(p.tanggalPerkawinan))}
          ${item('Istri / Suami Ke', p.pasanganKe)}
          ${item('Penghasilan', formatRupiah(p.penghasilan))}
        </div>
      </div>

      <div class="guru-section-box">
        <div class="guru-section-title"><i class="fas fa-user-friends"></i> Data Orang Tua Pegawai</div>
        <div class="table-responsive">
          <table class="table table-sm table-bordered align-middle mb-0 profil-sub-table">
            <thead>
              <tr>
                <th>Hubungan</th>
                <th>NIK</th>
                <th>Nama Orang Tua</th>
                <th>Tempat Lahir</th>
                <th>Tanggal Lahir</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="fw-semibold">Ayah</td>
                <td>${escHtml(ayah.nik || '-')}</td>
                <td class="fw-semibold">${escHtml(ayah.nama || '-')}</td>
                <td>${escHtml(ayah.tempatLahir || '-')}</td>
                <td>${escHtml(formatTanggalIndo(ayah.tanggalLahir))}</td>
                <td>${escHtml(ayah.status || '-')}</td>
              </tr>
              <tr>
                <td class="fw-semibold">Ibu</td>
                <td>${escHtml(ibu.nik || '-')}</td>
                <td class="fw-semibold">${escHtml(ibu.nama || '-')}</td>
                <td>${escHtml(ibu.tempatLahir || '-')}</td>
                <td>${escHtml(formatTanggalIndo(ibu.tanggalLahir))}</td>
                <td>${escHtml(ibu.status || '-')}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="guru-section-box mb-0">
        <div class="guru-section-title"><i class="fas fa-child"></i> Data Anak (${anakList.length})</div>
        ${tabelAnakHtml}
      </div>
    `;

    document.getElementById('body-profil-tendik-pro').innerHTML = htmlProfil;

    document.getElementById('btn-edit-tendik-dari-profil').onclick = () => {
      hideModalById('modalProfilTendikPro');
      setTimeout(() => bukaModalTendik(d._id), 250);
    };

    document.getElementById('btn-cetak-profil-tendik').onclick = () => {
      const win = window.open('', '_blank', 'width=1120,height=740');
      win.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Profil Tendik - ${escHtml(d.nama)}</title>
          <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css">
          <style>
            @page { size: A4 landscape; margin: 10mm; }
            body { padding: 14px; font-family: Arial, sans-serif; color: #0f172a; font-size: 11px; }
            .profil-banner { background: #1e3a8a !important; color: #fff !important; padding: 14px 18px; border-radius: 10px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .profil-avatar { width: 24mm; height: 32mm; aspect-ratio: 3 / 4; border-radius: 0 !important; border: 2px solid rgba(255,255,255,0.85); background: rgba(255,255,255,0.18); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.2rem; overflow: hidden; flex-shrink: 0; }
            .profil-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: center top; display: block; }
            .guru-section-box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; margin-bottom: 10px; page-break-inside: avoid; }
            .guru-section-title { font-weight: 800; font-size: 0.78rem; text-transform: uppercase; color: #1e3a8a; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 8px; }
            .profil-info-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
            .profil-info-item { border: 1px solid #e2e8f0; border-radius: 5px; padding: 5px 8px; }
            .profil-info-item .k { font-size: 0.65rem; color: #64748b; text-transform: uppercase; font-weight: 700; }
            .profil-info-item .v { font-size: 0.78rem; font-weight: 600; }
            .profil-sub-table { font-size: 0.68rem !important; }
            .profil-sub-table th, .profil-sub-table td { padding: 3px 5px !important; }
            .guru-badge { padding: 2px 7px; border-radius: 99px; font-size: 0.68rem; font-weight: 700; background: #fff; color: #1e3a8a; }
          </style>
        </head>
        <body>${htmlProfil}</body>
        </html>
      `);
      win.document.close();
      setTimeout(() => win.print(), 450);
    };

    showModalById('modalProfilTendikPro');
  }

  // ==========================================================================
  // 6. DOWNLOAD TEMPLATE EXCEL 8 SHEET (KOSONGAN / TERISI DATA TENDIK)
  // ==========================================================================
  const HEADER_SHEET_TENDIK = [
    'Nama Lengkap', 'NIP', 'NIK', 'NPWP', 'NUPTK', 'No. Seri Karpeg', 'Jenis Kelamin (L/P)',
    'Tempat Lahir', 'Tanggal Lahir (YYYY-MM-DD)', 'Agama', 'Kebangsaan',
    'Pangkat', 'Golru', 'TMT Pangkat Terakhir (YYYY-MM-DD)', 'Jabatan', 'Tugas Sebagai',
    'Email', 'No HP', 'Status (PNS/PPPK/THL/Lainnya)',
    'Dusun', 'RT', 'RW', 'Desa', 'Kecamatan', 'Kabupaten',
    'TMT Capeg (YYYY-MM-DD)', 'TMT SK Berkala Terakhir (YYYY-MM-DD)', 'Tahun Sertifikasi',
    'Digaji Menurut (PP/SK)', 'Gaji Pokok',
    'Besarnya Penghasilan', 'Tanggungan Keluarga', 'SK Terakhir Yang Dimiliki',
    'MK Golongan (Tahun)', 'MK Golongan (Bulan)',
    'MK CPNS (Tahun)', 'MK CPNS (Bulan)',
    'MK Keseluruhan (Tahun)', 'MK Keseluruhan (Bulan)',
    'BUP (Bulan)', 'BUP (Tahun)',
    'Nama Suami/Istri', 'Tempat Lahir Pasangan', 'Tgl Lahir Pasangan (YYYY-MM-DD)',
    'NIP/NIK Pasangan', 'Pekerjaan Pasangan', 'Tgl Perkawinan (YYYY-MM-DD)',
    'Istri/Suami Ke', 'Penghasilan Pasangan',
    'NIK Ayah', 'Nama Ayah', 'Tempat Lahir Ayah', 'Tgl Lahir Ayah (YYYY-MM-DD)', 'Status Ayah (Masih Hidup/Meninggal)',
    'NIK Ibu', 'Nama Ibu', 'Tempat Lahir Ibu', 'Tgl Lahir Ibu (YYYY-MM-DD)', 'Status Ibu (Masih Hidup/Meninggal)'
  ];

  const HEADER_TD_PENDIDIKAN = [
    'NIP Tendik', 'NIK Tendik', 'Nama Tendik',
    'Tingkat Pendidikan', 'Jurusan', 'Nama Perguruan Tinggi/Sekolah',
    'Tahun Mulai', 'Tahun Lulus', 'No Ijazah', 'Tempat',
    'Pejabat Penandatangan', 'Gelar Depan', 'Gelar Belakang'
  ];

  const HEADER_TD_PEKERJAAN = [
    'NIP Tendik', 'NIK Tendik', 'Nama Tendik',
    'Skema (PNS/PPPK/Lainnya)', 'Pangkat', 'Golongan',
    'TMT Gol Mulai (YYYY-MM-DD)', 'TMT Gol Selesai (YYYY-MM-DD)',
    'Gaji Pokok', 'Pejabat yang Mengangkat', 'No SK',
    'Tanggal SK (YYYY-MM-DD)', 'Unit Kerja', 'Keterangan'
  ];

  const HEADER_TD_PRESTASI = [
    'NIP Tendik', 'NIK Tendik', 'Nama Tendik',
    'Tahun', 'Jenis Prestasi', 'Nama Prestasi', 'Tingkat', 'Juara',
    'Tanggal Sertifikat (YYYY-MM-DD)', 'No Sertifikat', 'Keterangan'
  ];

  const HEADER_TD_PENGHARGAAN = [
    'NIP Tendik', 'NIK Tendik', 'Nama Tendik',
    'Tahun', 'Jenis Penghargaan', 'Nama Penghargaan', 'Tingkat', 'Juara/Predikat',
    'Tanggal Sertifikat (YYYY-MM-DD)', 'No Sertifikat', 'Keterangan'
  ];

  const HEADER_TD_KARYA = [
    'NIP Tendik', 'NIK Tendik', 'Nama Tendik',
    'Nama Hasil Karya', 'Tahun',
    'Status Publikasi (Sudah Dipublikasikan/Belum Dipublikasikan)',
    'Tanggal Publikasi (YYYY-MM-DD)'
  ];

  const HEADER_TD_DIKLAT = [
    'NIP Tendik', 'NIK Tendik', 'Nama Tendik',
    'Nama Diklat/Seminar/Workshop/Bimtek',
    'Lama Bimtek/Sosialisasi/dll (JP)',
    'Tanggal Pelaksanaan (YYYY-MM-DD)',
    'No. Sertifikat', 'Tanggal Sertifikat (YYYY-MM-DD)',
    'Penyelenggara', 'Keterangan'
  ];

  const HEADER_TD_ANAK = [
    'NIP Tendik', 'NIK Tendik', 'Nama Tendik',
    'Nama Anak', 'NIK Anak', 'Tempat Lahir Anak', 'Tgl Lahir Anak (YYYY-MM-DD)',
    'Status Anak (Anak Kandung (ak)/Anak Tiri (at)/Anak Angkat (aa))',
    'Dari Istri/Suami Ke', 'Jenis Kelamin (Laki-laki/Perempuan)',
    'Dapat/Tidak Tunjangan (Dapat/Tidak)',
    'Status Kawin (Belum Kawin/Sudah Kawin)',
    'Status Bekerja (Belum Bekerja/Sudah Bekerja)',
    'Status Sekolah/Kuliah (Masih Sekolah/Kuliah/Tidak Sekolah/Kuliah)',
    'Petugas Pengadilan Khusus (aa)'
  ];

  function setupExcelSheet(wb, name, headers, fillArgb, textColsIdx1Based) {
    const sheet = wb.addWorksheet(name);
    const row = sheet.addRow(headers);
    row.height = 30;
    row.eachCell(cell => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb } };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
      };
    });
    headers.forEach((h, i) => {
      const col = sheet.getColumn(i + 1);
      col.width = Math.max(16, Math.min(34, h.length + 4));
      if (textColsIdx1Based && textColsIdx1Based.includes(i + 1)) {
        col.numFmt = '@';
      }
    });
    sheet.views = [{ state: 'frozen', ySplit: 1 }];
    return sheet;
  }

  async function downloadTemplateTendik() {
    initTendikProUI();
    const pilihan = await Swal.fire({
      title: 'Unduh Template Excel Tendik (8 Sheet)',
      text: 'Pilih jenis template Excel yang ingin diunduh:',
      icon: 'question',
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonColor: '#2563eb',
      denyButtonColor: '#059669',
      cancelButtonColor: '#64748b',
      confirmButtonText: '<i class="fas fa-file me-1"></i> Template Kosongan',
      denyButtonText: `<i class="fas fa-database me-1"></i> Terisi Data Tendik (${tendikCache.length})`,
      cancelButtonText: 'Batal'
    });

    if (pilihan.isDismissed) return;
    const isiData = pilihan.isDenied;

    try {
      const wb = new ExcelJS.Workbook();
      const wsTendik = setupExcelSheet(wb, 'Data_Tendik', HEADER_SHEET_TENDIK, 'FF1E3A8A', [2, 3, 4, 5, 6, 18, 21, 22, 45, 50, 55]);
      const wsPend   = setupExcelSheet(wb, 'Riwayat_Pendidikan', HEADER_TD_PENDIDIKAN, 'FF4338CA', [1, 2, 9]);
      const wsPek    = setupExcelSheet(wb, 'Riwayat_Pekerjaan', HEADER_TD_PEKERJAAN, 'FF0F766E', [1, 2, 11]);
      const wsPres   = setupExcelSheet(wb, 'Riwayat_Prestasi', HEADER_TD_PRESTASI, 'FFB45309', [1, 2, 10]);
      const wsHrg    = setupExcelSheet(wb, 'Riwayat_Penghargaan', HEADER_TD_PENGHARGAAN, 'FFBE123C', [1, 2, 10]);
      const wsKarya  = setupExcelSheet(wb, 'Riwayat_Hasil_Karya', HEADER_TD_KARYA, 'FF6D28D9', [1, 2]);
      const wsDiklat = setupExcelSheet(wb, 'Riwayat_Diklat', HEADER_TD_DIKLAT, 'FF047857', [1, 2, 7]);
      const wsAnak   = setupExcelSheet(wb, 'Data_Anak', HEADER_TD_ANAK, 'FF0369A1', [1, 2, 5]);

      if (isiData && tendikCache.length) {
        tendikCache.forEach(d => {
          const mk = hitungMasaKerjaKeseluruhan(d.tmtCapeg, d.mkCpnsTahun, d.mkCpnsBulan);
          const bup = hitungBUPTendik(d.tanggalLahir);
          const p = d.pasangan || {};
          const ortu = d.orangTua || {};
          const ayah = ortu.ayah || {};
          const ibu = ortu.ibu || {};
          const nip = str(d.nip);
          const nik = str(d.nik);
          const nama = str(d.nama);

          wsTendik.addRow([
            nama, nip, nik, str(d.npwp), str(d.nuptk), str(d.noSeriKarpeg), str(d.jk),
            str(d.tempatLahir), str(d.tanggalLahir), str(d.agama), str(d.kebangsaan),
            str(d.pangkat), str(d.golru), str(d.tmtPangkatTerakhir), str(d.jabatan), str(d.tugasSebagai),
            str(d.email), str(d.noHp), str(d.status),
            str(d.dusun), str(d.rt), str(d.rw), str(d.desa), str(d.kecamatan), str(d.kabupaten),
            str(d.tmtCapeg), str(d.tmtSkBerkalaTerakhir), str(d.tahunSertifikasi),
            str(d.digajiMenurut), str(d.gajiPokok),
            str(d.besarPenghasilan), str(d.tanggunganKeluarga), str(d.skTerakhir),
            numInt(d.mkGolonganTahun), numInt(d.mkGolonganBulan),
            numInt(d.mkCpnsTahun), numInt(d.mkCpnsBulan),
            mk.tahun, mk.bulan,
            bup.bulan || str(d.bupBulan), bup.tahun || str(d.bupTahun),
            str(p.nama), str(p.tempatLahir), str(p.tanggalLahir),
            str(p.nipNik), str(p.pekerjaan), str(p.tanggalPerkawinan),
            str(p.pasanganKe), str(p.penghasilan),
            str(ayah.nik), str(ayah.nama), str(ayah.tempatLahir), str(ayah.tanggalLahir), str(ayah.status),
            str(ibu.nik), str(ibu.nama), str(ibu.tempatLahir), str(ibu.tanggalLahir), str(ibu.status)
          ]);

          (Array.isArray(d.riwayatPendidikan) ? d.riwayatPendidikan : []).forEach(r => {
            wsPend.addRow([
              nip, nik, nama,
              str(r.tingkat), str(r.jurusan), str(r.namaSekolah),
              str(r.tahunMulai), str(r.tahunLulus), str(r.noIjazah), str(r.tempat),
              str(r.pejabatPenandatangan), str(r.gelarDepan), str(r.gelarBelakang)
            ]);
          });

          (Array.isArray(d.riwayatPekerjaan) ? d.riwayatPekerjaan : []).forEach(r => {
            wsPek.addRow([
              nip, nik, nama,
              str(r.kategori || inferKategoriGolongan(r.golongan, '')),
              str(r.pangkat), str(r.golongan),
              str(r.tmtMulai), str(r.tmtSelesai), str(r.gajiPokok),
              str(r.pejabatMengangkat), str(r.noSk), str(r.tanggalSk),
              str(r.unitKerja), str(r.keterangan)
            ]);
          });

          (Array.isArray(d.riwayatPrestasi) ? d.riwayatPrestasi : []).forEach(r => {
            wsPres.addRow([
              nip, nik, nama,
              str(r.tahun), str(r.jenis), str(r.nama), str(r.tingkat), str(r.juara),
              str(r.tanggalSertifikat), str(r.noSertifikat), str(r.keterangan)
            ]);
          });

          (Array.isArray(d.riwayatPenghargaan) ? d.riwayatPenghargaan : []).forEach(r => {
            wsHrg.addRow([
              nip, nik, nama,
              str(r.tahun), str(r.jenis), str(r.nama), str(r.tingkat), str(r.juara),
              str(r.tanggalSertifikat), str(r.noSertifikat), str(r.keterangan)
            ]);
          });

          (Array.isArray(d.riwayatHasilKarya) ? d.riwayatHasilKarya : []).forEach(r => {
            wsKarya.addRow([
              nip, nik, nama,
              str(r.nama), str(r.tahun), str(r.statusPublikasi), str(r.tanggalPublikasi)
            ]);
          });

          (Array.isArray(d.riwayatDiklat) ? d.riwayatDiklat : []).forEach(r => {
            wsDiklat.addRow([
              nip, nik, nama,
              str(r.nama), str(r.lamaJp), str(r.tanggalPelaksanaan),
              str(r.noSertifikat), str(r.tanggalSertifikat),
              str(r.penyelenggara), str(r.keterangan)
            ]);
          });

          (Array.isArray(d.anak) ? d.anak : []).forEach(a => {
            wsAnak.addRow([
              nip, nik, nama,
              str(a.nama), str(a.nik), str(a.tempatLahir), str(a.tanggalLahir),
              str(a.statusAnak), str(a.dariPasanganKe), str(a.jk),
              str(a.tunjangan), str(a.statusKawin), str(a.statusBekerja),
              str(a.statusSekolah), str(a.petugasPengadilan)
            ]);
          });
        });
      }

      const buf = await wb.xlsx.writeBuffer();
      const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = isiData ? 'Data_Tendik_SI_IPIN_Lengkap_8Sheet.xlsx' : 'Template_Kosong_Data_Tendik_SI_IPIN_8Sheet.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('[Template Tendik]', err);
      Swal.fire('Gagal Membuat Template', err.message || String(err), 'error');
    }
  }

  // ==========================================================================
  // 7. IMPOR EXCEL CERDAS (8 SHEET, UPDATE OTOMATIS JIKA NIP/NIK SAMA)
  // ==========================================================================
  function createHeaderGetter(headerRow) {
    const map = {};
    (headerRow || []).forEach((h, i) => {
      const k = normHeader(h);
      if (k && map[k] === undefined) map[k] = i;
    });
    return {
      has(name) {
        return map[normHeader(name)] !== undefined;
      },
      get(row, name, fallbackIdx) {
        const key = normHeader(name);
        if (map[key] !== undefined) return row[map[key]];
        if (fallbackIdx !== undefined) return row[fallbackIdx];
        return '';
      },
      getAny(row, names) {
        for (let i = 0; i < names.length; i++) {
          const key = normHeader(names[i]);
          if (map[key] !== undefined) return row[map[key]];
        }
        return '';
      }
    };
  }

  function bukaModalImporTendik() {
    initTendikProUI();
    importedTendikData = [];
    importedTendikSheets = {};
    document.getElementById('input-file-impor-tendik').value = '';
    document.getElementById('impor-td-preview-box').classList.add('d-none');
    document.getElementById('impor-td-preview-tbody').innerHTML = '';
    document.getElementById('btn-proses-impor-tendik').disabled = true;
    showModalById('modalImporTendikPro');
  }

  async function handleFileImporTendikSelected(e) {
    const file = e.target.files[0];
    if (!file) return;

    const db = getDB();
    const COL = getCol();
    let existingList = tendikCache.slice();
    if (db) {
      try {
        const freshSnap = await db.collection(COL.TENDIK).get();
        existingList = freshSnap.docs.map(doc => Object.assign({ _id: doc.id }, doc.data()));
        tendikCache = existingList;
        tendikById = {};
        existingList.forEach(item => { tendikById[item._id] = item; });
      } catch (_) {}
    }

    const reader = new FileReader();
    reader.onload = function (evt) {
      try {
        const data = new Uint8Array(evt.target.result);
        const wb = XLSX.read(data, { type: 'array' });

        const sheetTendikName = wb.SheetNames.includes('Data_Tendik') ? 'Data_Tendik' : wb.SheetNames[0];
        const rowsTendik = XLSX.utils.sheet_to_json(wb.Sheets[sheetTendikName], { header: 1, defval: '' });
        if (!rowsTendik.length) {
          Swal.fire('File Kosong', 'Sheet Data_Tendik tidak memiliki baris header.', 'warning');
          return;
        }

        const ht = createHeaderGetter(rowsTendik[0]);
        const hasNpwpCol = ht.has('NPWP');

        const parsed = [];
        for (let i = 1; i < rowsTendik.length; i++) {
          const r = rowsTendik[i];
          if (!r) continue;
          const nama = str(ht.get(r, 'Nama Lengkap', 0));
          if (!nama) continue;

          const nip = str(ht.getAny(r, ['NIP', 'NIP / NUPTK']));
          const nik = str(ht.get(r, 'NIK'));
          const tglLahir = parseExcelDate(ht.get(r, 'Tanggal Lahir (YYYY-MM-DD)'));
          const tmtCapeg = parseExcelDate(ht.get(r, 'TMT Capeg (YYYY-MM-DD)'));
          const mkCpnsThn = numInt(ht.get(r, 'MK CPNS (Tahun)'));
          const mkCpnsBln = numInt(ht.get(r, 'MK CPNS (Bulan)'));
          const mkTotal = hitungMasaKerjaKeseluruhan(tmtCapeg, mkCpnsThn, mkCpnsBln);
          const bup = hitungBUPTendik(tglLahir);

          const item = {
            nama: nama,
            nip: nip,
            nik: nik,
            jk: str(ht.get(r, 'Jenis Kelamin (L/P)')),
            tempatLahir: str(ht.get(r, 'Tempat Lahir')),
            tanggalLahir: tglLahir,
            agama: str(ht.get(r, 'Agama')),
            kebangsaan: str(ht.get(r, 'Kebangsaan')),
            pangkat: str(ht.get(r, 'Pangkat')),
            golru: str(ht.getAny(r, ['Golru', 'Golongan Ruang'])),
            tmtPangkatTerakhir: parseExcelDate(ht.get(r, 'TMT Pangkat Terakhir (YYYY-MM-DD)')),
            jabatan: str(ht.get(r, 'Jabatan')),
            tugasSebagai: str(ht.get(r, 'Tugas Sebagai')),
            email: str(ht.get(r, 'Email')),
            noHp: str(ht.get(r, 'No HP')),
            status: str(ht.get(r, 'Status (PNS/PPPK/THL/Lainnya)')),
            dusun: str(ht.get(r, 'Dusun')),
            rt: str(ht.get(r, 'RT')),
            rw: str(ht.get(r, 'RW')),
            desa: str(ht.get(r, 'Desa')),
            kecamatan: str(ht.get(r, 'Kecamatan')),
            kabupaten: str(ht.get(r, 'Kabupaten')),
            tmtCapeg: tmtCapeg,
            digajiMenurut: str(ht.get(r, 'Digaji Menurut (PP/SK)')),
            gajiPokok: str(ht.get(r, 'Gaji Pokok')),
            besarPenghasilan: str(ht.get(r, 'Besarnya Penghasilan')),
            tanggunganKeluarga: str(ht.get(r, 'Tanggungan Keluarga')),
            skTerakhir: str(ht.get(r, 'SK Terakhir Yang Dimiliki')),
            mkGolonganTahun: numInt(ht.get(r, 'MK Golongan (Tahun)')),
            mkGolonganBulan: numInt(ht.get(r, 'MK Golongan (Bulan)')),
            mkCpnsTahun: mkCpnsThn,
            mkCpnsBulan: mkCpnsBln,
            mkKeseluruhanTahun: mkTotal.tahun,
            mkKeseluruhanBulan: mkTotal.bulan,
            bupBulan: bup.bulan || str(ht.get(r, 'BUP (Bulan)')),
            bupTahun: bup.tahun || str(ht.get(r, 'BUP (Tahun)')),
            pasangan: {
              nama: str(ht.get(r, 'Nama Suami/Istri')),
              tempatLahir: str(ht.get(r, 'Tempat Lahir Pasangan')),
              tanggalLahir: parseExcelDate(ht.get(r, 'Tgl Lahir Pasangan (YYYY-MM-DD)')),
              nipNik: str(ht.get(r, 'NIP/NIK Pasangan')),
              pekerjaan: str(ht.get(r, 'Pekerjaan Pasangan')),
              tanggalPerkawinan: parseExcelDate(ht.get(r, 'Tgl Perkawinan (YYYY-MM-DD)')),
              pasanganKe: str(ht.get(r, 'Istri/Suami Ke')),
              penghasilan: str(ht.get(r, 'Penghasilan Pasangan'))
            },
            updatedAt: Date.now()
          };

          if (hasNpwpCol) item.npwp = str(ht.get(r, 'NPWP'));
          if (ht.has('NUPTK')) item.nuptk = str(ht.get(r, 'NUPTK'));
          if (ht.has('No. Seri Karpeg')) item.noSeriKarpeg = str(ht.get(r, 'No. Seri Karpeg'));
          if (ht.has('TMT SK Berkala Terakhir (YYYY-MM-DD)')) {
            item.tmtSkBerkalaTerakhir = parseExcelDate(ht.get(r, 'TMT SK Berkala Terakhir (YYYY-MM-DD)'));
          }
          if (ht.has('Tahun Sertifikasi')) item.tahunSertifikasi = str(ht.get(r, 'Tahun Sertifikasi'));
          if (ht.has('NIK Ayah') || ht.has('Nama Ayah') || ht.has('NIK Ibu') || ht.has('Nama Ibu')) {
            item.orangTua = {
              ayah: {
                nik: str(ht.get(r, 'NIK Ayah')),
                nama: str(ht.get(r, 'Nama Ayah')),
                tempatLahir: str(ht.get(r, 'Tempat Lahir Ayah')),
                tanggalLahir: parseExcelDate(ht.get(r, 'Tgl Lahir Ayah (YYYY-MM-DD)')),
                status: str(ht.get(r, 'Status Ayah (Masih Hidup/Meninggal)'))
              },
              ibu: {
                nik: str(ht.get(r, 'NIK Ibu')),
                nama: str(ht.get(r, 'Nama Ibu')),
                tempatLahir: str(ht.get(r, 'Tempat Lahir Ibu')),
                tanggalLahir: parseExcelDate(ht.get(r, 'Tgl Lahir Ibu (YYYY-MM-DD)')),
                status: str(ht.get(r, 'Status Ibu (Masih Hidup/Meninggal)'))
              }
            };
          }

          const match = cariTendikEksisting(item, existingList);
          item._matchId = match ? match.doc._id : null;
          item._matchAlasan = match ? match.alasan : '';
          item._oldNip = match ? str(match.doc.nip) : '';

          parsed.push(item);
        }

        const maps = buildTendikLookupMaps(parsed);
        const present = {
          riwayatPendidikan: wb.SheetNames.includes('Riwayat_Pendidikan'),
          riwayatPekerjaan: wb.SheetNames.includes('Riwayat_Pekerjaan'),
          riwayatPrestasi: wb.SheetNames.includes('Riwayat_Prestasi'),
          riwayatPenghargaan: wb.SheetNames.includes('Riwayat_Penghargaan'),
          riwayatHasilKarya: wb.SheetNames.includes('Riwayat_Hasil_Karya'),
          riwayatDiklat: wb.SheetNames.includes('Riwayat_Diklat'),
          anak: wb.SheetNames.includes('Data_Anak')
        };

        parsed.forEach(item => {
          Object.keys(present).forEach(field => {
            if (present[field]) item[field] = [];
          });
        });

        const getRefIds = (h, r) => [
          h.getAny(r, ['NIP Tendik', 'NIP']),
          h.getAny(r, ['NIK Tendik', 'NIK']),
          h.getAny(r, ['Nama Tendik', 'Nama Lengkap'])
        ];

        // Sheet 2: Riwayat_Pendidikan
        if (present.riwayatPendidikan) {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets['Riwayat_Pendidikan'], { header: 1, defval: '' });
          const h = createHeaderGetter(rows[0]);
          for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r) continue;
            const obj = {
              tingkat: str(h.get(r, 'Tingkat Pendidikan')),
              jurusan: str(h.get(r, 'Jurusan')),
              namaSekolah: str(h.get(r, 'Nama Perguruan Tinggi/Sekolah')),
              tahunMulai: str(h.get(r, 'Tahun Mulai')),
              tahunLulus: str(h.get(r, 'Tahun Lulus')),
              noIjazah: str(h.get(r, 'No Ijazah')),
              tempat: str(h.get(r, 'Tempat')),
              pejabatPenandatangan: str(h.get(r, 'Pejabat Penandatangan')),
              gelarDepan: str(h.get(r, 'Gelar Depan')),
              gelarBelakang: str(h.get(r, 'Gelar Belakang'))
            };
            if (!Object.values(obj).some(Boolean)) continue;
            const [rnip, rnik, rnama] = getRefIds(h, r);
            pushToMatchedTendik(maps, rnip, rnik, rnama, 'riwayatPendidikan', obj);
          }
        }

        // Sheet 3: Riwayat_Pekerjaan
        if (present.riwayatPekerjaan) {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets['Riwayat_Pekerjaan'], { header: 1, defval: '' });
          const h = createHeaderGetter(rows[0]);
          for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r) continue;
            const gol = str(h.get(r, 'Golongan'));
            const kat = inferKategoriGolongan(gol, str(h.get(r, 'Skema (PNS/PPPK/Lainnya)')));
            const pangkatRaw = str(h.get(r, 'Pangkat'));
            const pangkatAuto = pangkatRaw || (kat === 'PNS' ? (MAP_PANGKAT_PNS[gol] || '') : (kat === 'PPPK' ? (MAP_PANGKAT_PPPK[gol] || '') : ''));
            const obj = {
              kategori: kat,
              pangkat: pangkatAuto,
              golongan: gol,
              tmtMulai: parseExcelDate(h.get(r, 'TMT Gol Mulai (YYYY-MM-DD)')),
              tmtSelesai: parseExcelDate(h.get(r, 'TMT Gol Selesai (YYYY-MM-DD)')),
              gajiPokok: str(h.get(r, 'Gaji Pokok')),
              pejabatMengangkat: str(h.get(r, 'Pejabat yang Mengangkat')),
              noSk: str(h.get(r, 'No SK')),
              tanggalSk: parseExcelDate(h.get(r, 'Tanggal SK (YYYY-MM-DD)')),
              unitKerja: str(h.get(r, 'Unit Kerja')),
              keterangan: str(h.get(r, 'Keterangan'))
            };
            if (!obj.pangkat && !obj.golongan && !obj.noSk && !obj.unitKerja && !obj.tmtMulai) continue;
            const [rnip, rnik, rnama] = getRefIds(h, r);
            pushToMatchedTendik(maps, rnip, rnik, rnama, 'riwayatPekerjaan', obj);
          }
        }

        // Sheet 4: Riwayat_Prestasi
        if (present.riwayatPrestasi) {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets['Riwayat_Prestasi'], { header: 1, defval: '' });
          const h = createHeaderGetter(rows[0]);
          for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r) continue;
            const obj = {
              tahun: str(h.get(r, 'Tahun')),
              jenis: str(h.get(r, 'Jenis Prestasi')),
              nama: str(h.get(r, 'Nama Prestasi')),
              tingkat: str(h.get(r, 'Tingkat')),
              juara: str(h.get(r, 'Juara')),
              tanggalSertifikat: parseExcelDate(h.get(r, 'Tanggal Sertifikat (YYYY-MM-DD)')),
              noSertifikat: str(h.get(r, 'No Sertifikat')),
              keterangan: str(h.get(r, 'Keterangan'))
            };
            if (!Object.values(obj).some(Boolean)) continue;
            const [rnip, rnik, rnama] = getRefIds(h, r);
            pushToMatchedTendik(maps, rnip, rnik, rnama, 'riwayatPrestasi', obj);
          }
        }

        // Sheet 5: Riwayat_Penghargaan
        if (present.riwayatPenghargaan) {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets['Riwayat_Penghargaan'], { header: 1, defval: '' });
          const h = createHeaderGetter(rows[0]);
          for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r) continue;
            const obj = {
              tahun: str(h.get(r, 'Tahun')),
              jenis: str(h.get(r, 'Jenis Penghargaan')),
              nama: str(h.get(r, 'Nama Penghargaan')),
              tingkat: str(h.get(r, 'Tingkat')),
              juara: str(h.get(r, 'Juara/Predikat')),
              tanggalSertifikat: parseExcelDate(h.get(r, 'Tanggal Sertifikat (YYYY-MM-DD)')),
              noSertifikat: str(h.get(r, 'No Sertifikat')),
              keterangan: str(h.get(r, 'Keterangan'))
            };
            if (!Object.values(obj).some(Boolean)) continue;
            const [rnip, rnik, rnama] = getRefIds(h, r);
            pushToMatchedTendik(maps, rnip, rnik, rnama, 'riwayatPenghargaan', obj);
          }
        }

        // Sheet 6: Riwayat_Hasil_Karya
        if (present.riwayatHasilKarya) {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets['Riwayat_Hasil_Karya'], { header: 1, defval: '' });
          const h = createHeaderGetter(rows[0]);
          for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r) continue;
            const statusPub = str(h.get(r, 'Status Publikasi (Sudah Dipublikasikan/Belum Dipublikasikan)'));
            const obj = {
              nama: str(h.get(r, 'Nama Hasil Karya')),
              tahun: str(h.get(r, 'Tahun')),
              statusPublikasi: statusPub,
              tanggalPublikasi: statusPub === 'Sudah Dipublikasikan' ? parseExcelDate(h.get(r, 'Tanggal Publikasi (YYYY-MM-DD)')) : ''
            };
            if (!Object.values(obj).some(Boolean)) continue;
            const [rnip, rnik, rnama] = getRefIds(h, r);
            pushToMatchedTendik(maps, rnip, rnik, rnama, 'riwayatHasilKarya', obj);
          }
        }

        // Sheet 7: Riwayat_Diklat
        if (present.riwayatDiklat) {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets['Riwayat_Diklat'], { header: 1, defval: '' });
          const h = createHeaderGetter(rows[0]);
          for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r) continue;
            const obj = {
              nama: str(h.get(r, 'Nama Diklat/Seminar/Workshop/Bimtek')),
              lamaJp: str(h.get(r, 'Lama Bimtek/Sosialisasi/dll (JP)')),
              tanggalPelaksanaan: parseExcelDate(h.get(r, 'Tanggal Pelaksanaan (YYYY-MM-DD)')),
              noSertifikat: str(h.get(r, 'No. Sertifikat')),
              tanggalSertifikat: parseExcelDate(h.get(r, 'Tanggal Sertifikat (YYYY-MM-DD)')),
              penyelenggara: str(h.get(r, 'Penyelenggara')),
              keterangan: str(h.get(r, 'Keterangan'))
            };
            if (!Object.values(obj).some(Boolean)) continue;
            const [rnip, rnik, rnama] = getRefIds(h, r);
            pushToMatchedTendik(maps, rnip, rnik, rnama, 'riwayatDiklat', obj);
          }
        }

        // Sheet 8: Data_Anak
        if (present.anak) {
          const rows = XLSX.utils.sheet_to_json(wb.Sheets['Data_Anak'], { header: 1, defval: '' });
          const h = createHeaderGetter(rows[0]);
          for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r) continue;
            const obj = {
              nama: str(h.get(r, 'Nama Anak')),
              nik: h.has('NIK Anak') ? str(h.get(r, 'NIK Anak')) : '',
              tempatLahir: str(h.get(r, 'Tempat Lahir Anak')),
              tanggalLahir: parseExcelDate(h.get(r, 'Tgl Lahir Anak (YYYY-MM-DD)')),
              statusAnak: str(h.get(r, 'Status Anak (Anak Kandung (ak)/Anak Tiri (at)/Anak Angkat (aa))')),
              dariPasanganKe: str(h.get(r, 'Dari Istri/Suami Ke')),
              jk: str(h.get(r, 'Jenis Kelamin (Laki-laki/Perempuan)')),
              tunjangan: str(h.get(r, 'Dapat/Tidak Tunjangan (Dapat/Tidak)')),
              statusKawin: str(h.get(r, 'Status Kawin (Belum Kawin/Sudah Kawin)')),
              statusBekerja: str(h.get(r, 'Status Bekerja (Belum Bekerja/Sudah Bekerja)')),
              statusSekolah: str(h.get(r, 'Status Sekolah/Kuliah (Masih Sekolah/Kuliah/Tidak Sekolah/Kuliah)')),
              petugasPengadilan: str(h.get(r, 'Petugas Pengadilan Khusus (aa)'))
            };
            if (!obj.nama && !obj.nik && !obj.tanggalLahir) continue;
            const [rnip, rnik, rnama] = getRefIds(h, r);
            pushToMatchedTendik(maps, rnip, rnik, rnama, 'anak', obj);
          }
        }

        importedTendikData = parsed;
        importedTendikSheets = present;

        const previewBox = document.getElementById('impor-td-preview-box');
        const tbody = document.getElementById('impor-td-preview-tbody');
        const summary = document.getElementById('impor-td-summary-text');
        const btn = document.getElementById('btn-proses-impor-tendik');

        if (!parsed.length) {
          Swal.fire('File Kosong', 'Tidak ditemukan baris data tendik pada file Excel tersebut.', 'warning');
          previewBox.classList.add('d-none');
          btn.disabled = true;
          return;
        }

        const jmlUpdate = parsed.filter(x => !!x._matchId).length;
        const jmlBaru = parsed.length - jmlUpdate;
        summary.innerHTML = `<i class="fas fa-check-circle me-1"></i> Berhasil membaca <strong>${parsed.length} tendik</strong> (<strong class="text-primary">${jmlUpdate} UPDATE</strong> data lama, <strong class="text-success">${jmlBaru} BARU</strong>). Siap disimpan ke Cloud Firestore.`;

        tbody.innerHTML = parsed.slice(0, 100).map(item => {
          const aksiBadge = item._matchId
            ? `<span class="badge badge-impor-update" title="${escHtml(item._matchAlasan)}">UPDATE</span>`
            : `<span class="badge badge-impor-baru">BARU</span>`;
          const infoArr = [];
          if (present.riwayatPendidikan) infoArr.push(`Pend:${item.riwayatPendidikan.length}`);
          if (present.riwayatPekerjaan) infoArr.push(`Pek:${item.riwayatPekerjaan.length}`);
          if (present.riwayatPrestasi) infoArr.push(`Pres:${item.riwayatPrestasi.length}`);
          if (present.riwayatPenghargaan) infoArr.push(`Hrg:${item.riwayatPenghargaan.length}`);
          if (present.riwayatHasilKarya) infoArr.push(`Karya:${item.riwayatHasilKarya.length}`);
          if (present.riwayatDiklat) infoArr.push(`Diklat:${item.riwayatDiklat.length}`);
          if (present.anak) infoArr.push(`Anak:${item.anak.length}`);
          return `
            <tr>
              <td class="text-center">${aksiBadge}</td>
              <td class="fw-semibold">${escHtml(item.nama)}</td>
              <td>${escHtml(item.nip || '-')}</td>
              <td>${escHtml(item.nik || '-')}</td>
              <td>${escHtml(item.jabatan || '-')}</td>
              <td>${escHtml(item.tugasSebagai || '-')}</td>
              <td>${escHtml(item.status || '-')}</td>
              <td class="small text-muted">${escHtml(infoArr.join(' · ') || 'Hanya Data_Tendik')}</td>
            </tr>
          `;
        }).join('');

        previewBox.classList.remove('d-none');
        btn.disabled = false;
      } catch (err) {
        console.error('[Baca Excel Tendik]', err);
        Swal.fire('Format File Tidak Valid', err.message || String(err), 'error');
      }
    };
    reader.readAsArrayBuffer(file);
  }

  async function prosesSimpanImporTendikFirestore() {
    if (!importedTendikData.length) return;
    const db = getDB();
    const COL = getCol();
    if (!db) return;

    const btn = document.getElementById('btn-proses-impor-tendik');
    btn.disabled = true;
    Swal.fire({ title: 'Menyimpan ke Firestore...', html: 'Mohon tunggu hingga proses pembaruan selesai.', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
      let jmlBaru = 0;
      let jmlUpdate = 0;
      const CHUNK = 350;

      for (let i = 0; i < importedTendikData.length; i += CHUNK) {
        const batch = db.batch();
        const slice = importedTendikData.slice(i, i + CHUNK);
        slice.forEach(rawItem => {
          const existId = rawItem._matchId;
          const payload = Object.assign({}, rawItem);
          delete payload._matchId;
          delete payload._matchAlasan;
          delete payload._oldNip;

          const ref = existId ? db.collection(COL.TENDIK).doc(existId) : db.collection(COL.TENDIK).doc();
          if (existId) {
            jmlUpdate++;
          } else {
            payload.createdAt = Date.now();
            jmlBaru++;
          }
          batch.set(ref, payload, { merge: true });
        });
        await batch.commit();
      }

      for (const rawItem of importedTendikData) {
        if (rawItem.nip && rawItem.nip !== '-') {
          await sinkronAkunTendik(rawItem.nip, rawItem.nama, rawItem._oldNip || '');
        }
      }

      hideModalById('modalImporTendikPro');
      await loadDataTendik();
      Swal.fire('Impor Selesai', `Berhasil memperbarui ${jmlUpdate} data tendik dan menambahkan ${jmlBaru} data tendik baru ke Cloud Firestore.`, 'success');
    } catch (err) {
      console.error('[Impor Tendik Firestore]', err);
      Swal.fire('Gagal Impor', err.message || String(err), 'error');
    } finally {
      btn.disabled = false;
    }
  }

  // ==========================================================================
  // 8. EKSPOR FUNGSI GLOBAL AGAR LANGSUNG TERHUBUNG KE MENU & TOMBOL HTML
  // ==========================================================================
  global.loadDataTendik = loadDataTendik;
  global.bukaModalTendik = bukaModalTendik;
  global.editTendik = editTendik;
  global.hapusTendik = hapusTendik;
  global.lihatProfilTendik = lihatProfilTendik;
  global.downloadTemplateTendik = downloadTemplateTendik;
  global.bukaModalImporTendik = bukaModalImporTendik;

})(window);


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

})(window);

