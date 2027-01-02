/**
 * ============================================================================
 * SI IPIN - MODUL DATA GURU SINKRON PRO v3.5
 * ----------------------------------------------------------------------------
 * PEMBARUAN v3.5 (PERBAIKAN ANTI-BENTROK MODAL, FORM EDIT & TOMBOL SIMPAN):
 *    - Seluruh ID elemen di dalam #modalGuruPro menggunakan prefiks unik 'gp-'
 *      dan dibaca/ditulis secara scoped (qGuru / qaGuru / getValGuru / setValGuru)
 *      sehingga 100% bebas bentrok dengan modal lama di halaman utama.
 *    - Form #formGuruPro menggunakan 'novalidate' + validasi JavaScript terarah
 *      agar tombol 'Simpan Semua & Tutup' & 'Simpan Tab Ini' selalu aktif dari
 *      tab mana pun (Tab 1 s.d. Tab 13) dengan proteksi anti klik-ganda (isSavingGuru).
 *    - Saat Edit Data Guru, dokumen terbaru diambil langsung dari Cloud Firestore
 *      (dengan fallback cache lokal) dan nilai dropdown/angka/tanggal dinormalisasi
 *      otomatis agar seluruh kolom tampil lengkap sesuai Modul Profil Pro v2.3.
 *
 * PEMBARUAN v3.4 (SELARAS 100% DENGAN modul-profil-pro-v2.3.js):
 *    - Penyelarasan penuh 13 Tab Form, Lihat Profil, Cetak A4, PDF, & Excel:
 *      * Tab 13 Data Anak diselaraskan ke 12 kolom resmi Profil
 *        (Nama, NIK, Tempat Lahir, Tgl Lahir, Status Anak, Dari Istri/Suami Ke,
 *         Jenis Kelamin, Tunjangan [Dapat/Tidak], Status Kawin, Status Bekerja,
 *         Status Sekolah/Kuliah, Petugas Pengadilan Khusus (aa))
 *      * Perhitungan BUP 60 Thn identik Modul Profil (bulan lahir + 60 thn +
 *        sisa waktu hingga TMT Pensiun tgl 1 bulan berikutnya)
 *      * Perhitungan MK Jabatan (Tab 6) identik Modul Profil + Panel Ringkasan
 *        MK Jabatan (Jabatan Terakhir, MK Aktif s.d. Hari Ini, Total MK Jabatan)
 *        tampil live di Form Edit, Modal Lihat Profil, & Cetak/PDF
 *      * MK Keseluruhan selalu dihitung real-time saat TMT Capeg / MK CPNS ada
 *      * Usia Real-time menampilkan Tahun, Bulan, & Hari (Thn Bln Hr)
 *      * Tab 4 (Kepangkatan) & Tab 5 (Gaji Berkala) adaptif untuk THL/Lainnya
 *        (input golongan bebas, tidak memaksa dropdown PNS)
 *      * Tab 11 (Hasil Karya): Tanggal Publikasi otomatis kosong/nonaktif saat
 *        status "Belum Dipublikasikan"
 *    - Full Dual-Read & Dual-Write Firestore (Flat + Root Nested pasangan /
 *      orangTua / anak + Wrapper keluarga + semua alias tanggal & pejabat)
 *    - Template Excel 12 Sheet (Kosongan & Terisi) + Impor Pintar v3.4:
 *      * Seluruh 12 sheet & header 100% selaras Modul Profil (60 kolom Utama,
 *        MK Jabatan, Jabatan/Nilai PAK, 16 kolom Data Anak) + backward-compatible
 *        membaca file Excel versi lama (v3.3)
 *      * Kolom ID/Nomor otomatis diformat teks '@' agar NIP/NIK tidak rusak
 *    - Modal Lihat Profil, Cetak A4, Unduh PDF (Anti Halaman Kosong), & Unduh
 *      Excel 12 Sheet Per Guru menampilkan seluruh kolom 13 tab tanpa terpotong
 * ============================================================================
 */
(function (global) {
  'use strict';

  // ==========================================================================
  // 1. KONSTANTA & REFERENSI RESMI (IDENTIK DENGAN MODUL PROFIL PRO v2.3)
  // ==========================================================================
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

  const STATUS_KEPEGAWAIAN_OPTS = ['PNS', 'PPPK', 'THL', 'Lainnya'];
  const AGAMA_OPTS = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'];
  const JK_OPTS = ['Laki-laki', 'Perempuan'];
  const STATUS_ANAK_OPTS = ['Anak Kandung (ak)', 'Anak Tiri (at)', 'Anak Angkat (aa)'];
  const TUNJANGAN_ANAK_OPTS = ['Dapat', 'Tidak'];
  const STATUS_KAWIN_ANAK_OPTS = ['Belum Kawin', 'Sudah Kawin'];
  const STATUS_BEKERJA_ANAK_OPTS = ['Belum Bekerja', 'Sudah Bekerja'];
  const STATUS_SEKOLAH_ANAK_OPTS = ['Masih Sekolah/Kuliah', 'Tidak Sekolah/Kuliah'];
  const STATUS_PUBLIKASI_OPTS = ['Sudah Dipublikasikan', 'Belum Dipublikasikan'];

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

  const GOLONGAN_PNS_OPTS = GOLONGAN_PNS.map(x => x.gol);

  // Referensi Resmi BKN — PermenPANRB No. 1/2023 & PerBKN No. 3/2023 (Angka Kredit Guru)
  const PERIODE_PAK_OPTS = ['TB1', 'TB2', 'TB3', 'TB4', 'Tahunan'];
  const PREDIKAT_PAK_OPTS = ['Sangat Baik', 'Baik', 'Cukup', 'Kurang', 'Sangat Kurang'];
  const PAK_PREDIKAT_FAKTOR = {
    'Sangat Baik': 1.50,
    'Baik': 1.00,
    'Cukup': 0.75,
    'Kurang': 0.50,
    'Sangat Kurang': 0.25
  };
  const PAK_PERIODE_FAKTOR = {
    'TB1': 0.25, 'TB2': 0.25, 'TB3': 0.25, 'TB4': 0.25, 'Tahunan': 1.0
  };
  const PAK_PERIODE_URUTAN = { TB1: 1, TB2: 2, TB3: 3, TB4: 4, Tahunan: 5 };
  const PAK_GURU_GOL_MAP = {
    'III/a': { jabatan: 'Guru Ahli Pertama', koef: 12.5, kpTargetGol: 'III/b', kpTargetKum: 50, kpTargetInt: 50, kjTargetJab: 'Guru Ahli Muda (III/c)', kjTargetKum: 100, kjTargetInt: 100 },
    'III/b': { jabatan: 'Guru Ahli Pertama', koef: 12.5, kpTargetGol: 'III/c', kpTargetKum: 100, kpTargetInt: 50, kjTargetJab: 'Guru Ahli Muda (III/c)', kjTargetKum: 100, kjTargetInt: 50 },
    'III/c': { jabatan: 'Guru Ahli Muda', koef: 25, kpTargetGol: 'III/d', kpTargetKum: 100, kpTargetInt: 100, kjTargetJab: 'Guru Ahli Madya (IV/a)', kjTargetKum: 200, kjTargetInt: 200 },
    'III/d': { jabatan: 'Guru Ahli Muda', koef: 25, kpTargetGol: 'IV/a', kpTargetKum: 200, kpTargetInt: 100, kjTargetJab: 'Guru Ahli Madya (IV/a)', kjTargetKum: 200, kjTargetInt: 100 },
    'IV/a':  { jabatan: 'Guru Ahli Madya', koef: 37.5, kpTargetGol: 'IV/b', kpTargetKum: 150, kpTargetInt: 150, kjTargetJab: 'Guru Ahli Utama (IV/d)', kjTargetKum: 450, kjTargetInt: 450 },
    'IV/b':  { jabatan: 'Guru Ahli Madya', koef: 37.5, kpTargetGol: 'IV/c', kpTargetKum: 300, kpTargetInt: 150, kjTargetJab: 'Guru Ahli Utama (IV/d)', kjTargetKum: 450, kjTargetInt: 300 },
    'IV/c':  { jabatan: 'Guru Ahli Madya', koef: 37.5, kpTargetGol: 'IV/d', kpTargetKum: 450, kpTargetInt: 150, kjTargetJab: 'Guru Ahli Utama (IV/d)', kjTargetKum: 450, kjTargetInt: 150 },
    'IV/d':  { jabatan: 'Guru Ahli Utama', koef: 50, kpTargetGol: 'IV/e', kpTargetKum: 200, kpTargetInt: 200, kjTargetJab: '', kjTargetKum: 0, kjTargetInt: 0 },
    'IV/e':  { jabatan: 'Guru Ahli Utama', koef: 50, kpTargetGol: '', kpTargetKum: 0, kpTargetInt: 0, kjTargetJab: '', kjTargetKum: 0, kjTargetInt: 0 }
  };

  let dataGuruList = [];
  let dtGuru = null;
  let imporPreviewList = [];
  let currentProfilDocId = '';
  let profilPakSimMode = 'kumulatif';

  // ==========================================================================
  // 2. UTILITAS DASAR & HELPER KALKULASI (IDENTIK MODUL PROFIL PRO v2.3)
  // ==========================================================================
  function getDB() {
    if (global.db) return global.db;
    if (global.SIIPIN_DB) return global.SIIPIN_DB;
    if (global.firebase && typeof global.firebase.firestore === 'function') {
      return global.firebase.firestore();
    }
    throw new Error('Koneksi Firebase Firestore belum tersedia.');
  }

  function getCol() {
    const colName = (global.SIIPIN_COL && global.SIIPIN_COL.GURU) || 'guru';
    return getDB().collection(colName);
  }

  function str(v) {
    if (v === null || v === undefined) return '';
    return String(v).trim();
  }


  let isSavingGuru = false;

  function getModalGuruEl() {
    return document.getElementById('modalGuruPro');
  }

  function qGuru(selector) {
    const modal = getModalGuruEl();
    return modal ? modal.querySelector(selector) : null;
  }

  function qaGuru(selector) {
    const modal = getModalGuruEl();
    return modal ? Array.from(modal.querySelectorAll(selector)) : [];
  }

  function getValGuru(id) {
    const el = qGuru(`#${id}`);
    return el ? str(el.value) : '';
  }

  function cleanDigitStr(v) {
    const s = str(v);
    if (!s) return '';
    const m = s.match(/\d+/);
    return m ? m[0] : '';
  }

  function setValGuru(id, val) {
    const el = qGuru(`#${id}`);
    if (!el) return;
    const v = str(val);

    if (el.tagName === 'SELECT') {
      // Hapus opsi custom sementara dari edit sebelumnya
      Array.from(el.options).forEach(o => {
        if (o.dataset && o.dataset.customOpt === '1') o.remove();
      });

      if (!v) {
        el.value = '';
        return;
      }

      // Normalisasi alias umum untuk status hidup orang tua & agama
      const low = v.toLowerCase();
      let candidate = v;
      if (id === 'gp-statusAyah' || id === 'gp-statusIbu') {
        if (low.includes('meninggal') || low.includes('almarhum') || low.includes('wafat')) candidate = 'Meninggal';
        else if (low.includes('hidup')) candidate = 'Masih Hidup';
      } else if (id === 'gp-agama' && low === 'budha') {
        candidate = 'Buddha';
      }

      const opts = Array.from(el.options);
      const exact = opts.find(o => o.value === candidate);
      if (exact) {
        el.value = exact.value;
        return;
      }
      const ci = opts.find(o => o.value.toLowerCase() === candidate.toLowerCase() || o.text.toLowerCase() === candidate.toLowerCase());
      if (ci) {
        el.value = ci.value;
        return;
      }
      // Fallback: sisipkan opsi agar data Firestore tetap tampil & tidak kosong
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      opt.dataset.customOpt = '1';
      el.appendChild(opt);
      el.value = v;
      return;
    }

    if (el.type === 'number') {
      el.value = cleanDigitStr(v);
      return;
    }

    if (el.type === 'date') {
      el.value = toInputDateValue(v);
      return;
    }

    el.value = v;
  }

  function normId(v) {
    return str(v).replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  }

  function normHeader(v) {
    return str(v).toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function normJk(v) {
    const s = str(v).toUpperCase();
    if (!s) return '';
    if (s === 'L' || s.startsWith('LAKI')) return 'Laki-laki';
    if (s === 'P' || s.startsWith('PEREM')) return 'Perempuan';
    return str(v);
  }

  function normTunjanganAnak(v) {
    const s = str(v).toLowerCase();
    if (!s) return '';
    if (s === 'dapat' || s.includes('mendapat') || s === 'ya' || s === 'true') {
      if (s.includes('tidak')) return 'Tidak';
      return 'Dapat';
    }
    if (s === 'tidak' || s.includes('tidak') || s === 'no' || s === 'false') return 'Tidak';
    return str(v);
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
    const n = parseInt(String(v ?? '').replace(/[^0-9-]/g, ''), 10);
    return isNaN(n) ? 0 : n;
  }

  function pickFirst(obj, keys) {
    if (!obj || typeof obj !== 'object') return '';
    for (const k of keys) {
      if (obj[k] !== undefined && obj[k] !== null && str(obj[k]) !== '') {
        return obj[k];
      }
    }
    return '';
  }

  function parseArrayAman(val) {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string' && val.trim().startsWith('[')) {
      try {
        const parsed = JSON.parse(val);
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    }
    return [];
  }

  function pickFirstArray(obj, keys) {
    if (!obj || typeof obj !== 'object') return [];
    for (const k of keys) {
      const arr = parseArrayAman(obj[k]);
      if (arr.length > 0) return arr;
    }
    for (const k of keys) {
      if (Array.isArray(obj[k])) return obj[k];
    }
    return [];
  }

  const BULAN_MAP_ID = {
    januari: 0, jan: 0, februari: 1, pebruari: 1, feb: 1, maret: 2, mar: 2,
    april: 3, apr: 3, mei: 4, may: 4, juni: 5, jun: 5, juli: 6, jul: 6,
    agustus: 7, agu: 7, agt: 7, aug: 7, september: 8, sep: 8, sept: 8,
    oktober: 9, okt: 9, oct: 9, november: 10, nopember: 10, nov: 10,
    desember: 11, des: 11, dec: 11
  };

  function parseTanggal(val) {
    if (!val) return null;
    if (typeof val === 'object' && typeof val.toDate === 'function') {
      const d = val.toDate();
      return isNaN(d.getTime()) ? null : d;
    }
    if (val instanceof Date) return isNaN(val.getTime()) ? null : val;
    if (typeof val === 'number' && val > 20000 && val < 90000) {
      const utcDays = Math.floor(val - 25569);
      const dt = new Date(utcDays * 86400 * 1000);
      return isNaN(dt.getTime()) ? null : new Date(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
    }
    const s = str(val);
    if (!s) return null;
    let m = s.match(/^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})/);
    if (m) return new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
    m = s.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
    if (m) return new Date(parseInt(m[3], 10), parseInt(m[2], 10) - 1, parseInt(m[1], 10));
    m = s.match(/^(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})$/);
    if (m && BULAN_MAP_ID[m[2].toLowerCase()] !== undefined) {
      return new Date(parseInt(m[3], 10), BULAN_MAP_ID[m[2].toLowerCase()], parseInt(m[1], 10));
    }
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }
  
  function toInputDateValue(val) {
    const d = parseTanggal(val);
    if (!d) return '';
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function parseExcelDate(val) {
    if (val === null || val === undefined || val === '') return '';
    const iso = toInputDateValue(val);
    return iso || str(val);
  }

  function formatTanggalIndo(val) {
    const d = parseTanggal(val);
    if (!d) return str(val) || '-';
    return `${d.getDate()} ${NAMA_BULAN[d.getMonth()]} ${d.getFullYear()}`;
  }

  function formatRupiah(val) {
    const s = str(val);
    if (!s) return '-';
    const angka = parseInt(s.replace(/[^0-9]/g, ''), 10);
    if (isNaN(angka) || angka <= 0) return s;
    return 'Rp ' + angka.toLocaleString('id-ID');
  }

  function hitungUsiaRealtime(tglLahir) {
    const lahir = parseTanggal(tglLahir);
    if (!lahir) return { tahun: 0, bulan: 0, hari: 0, teks: '-' };
    const now = new Date();
    if (lahir > now) return { tahun: 0, bulan: 0, hari: 0, teks: '-' };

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
    return {
      tahun, bulan, hari,
      teks: `${tahun} Thn ${bulan} Bln ${hari} Hr`,
      lengkap: `${tahun} Tahun ${bulan} Bulan ${hari} Hari`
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

  // Identik 100% dengan hitungBUPPegawai(tglRaw, 'guru') di modul-profil-pro-v2.3.js
  function hitungBUPGuru(tglLahir) {
    const lahir = parseTanggal(tglLahir);
    if (!lahir) return { bulan: '', tahun: '', tampil: '-', sisaTeks: '' };

    const bupYear = lahir.getFullYear() + 60;
    const bupMonthIdx = lahir.getMonth();
    const bupMonthName = NAMA_BULAN[bupMonthIdx] || '';

    // TMT Pensiun tanggal 1 bulan berikutnya setelah ulang tahun BUP 60 tahun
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
      batas: 60,
      bulan: bupMonthName,
      tahun: String(bupYear),
      tampil: `${bupMonthName} ${bupYear}`,
      sisaTeks
    };
  }

  function hitungSelisihTahunBulan(tglAwal, tglAkhir) {
    const d1 = parseTanggal(tglAwal);
    const d2 = (tglAkhir instanceof Date) ? tglAkhir : parseTanggal(tglAkhir);
    if (!d1 || !d2) return null;
    let totalBulan = (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
    if (d2.getDate() < d1.getDate()) totalBulan -= 1;
    if (totalBulan < 0) totalBulan = 0;
    return {
      tahun: Math.floor(totalBulan / 12),
      bulan: totalBulan % 12,
      totalBulan
    };
  }

  // Identik 100% dengan hitungUlangMkRiwayatJabatan di modul-profil-pro-v2.3.js
  function hitungUlangMkRiwayatJabatan(list) {
    if (!Array.isArray(list)) return [];
    let prevTmt = null;
    list.forEach((row, idx) => {
      if (!row || typeof row !== 'object') return;
      const curTmt = parseTanggal(row.tmtJabatan);
      if (!curTmt) {
        row.mkTahun = '';
        row.mkBulan = '';
        return;
      }
      if (idx === 0 || !prevTmt) {
        row.mkTahun = '0';
        row.mkBulan = '0';
      } else {
        const diff = hitungSelisihTahunBulan(prevTmt, curTmt);
        row.mkTahun = diff ? String(diff.tahun) : '0';
        row.mkBulan = diff ? String(diff.bulan) : '0';
      }
      prevTmt = curTmt;
    });
    return list;
  }

  // Identik 100% dengan hitungRingkasanMkJabatan di modul-profil-pro-v2.3.js
  function hitungRingkasanMkJabatan(list) {
    const valid = (Array.isArray(list) ? list : [])
      .map(r => ({ jabatan: str(r && r.jabatan), tmt: parseTanggal(r && r.tmtJabatan), tmtRaw: str(r && r.tmtJabatan) }))
      .filter(x => x.tmt);
    if (!valid.length) return null;
    const now = new Date();
    const first = valid[0];
    const last = valid[valid.length - 1];
    return {
      jabatanTerakhir: last.jabatan || '-',
      tmtTerakhir: formatTanggalIndo(last.tmtRaw),
      tmtPertama: formatTanggalIndo(first.tmtRaw),
      mkAktif: hitungSelisihTahunBulan(last.tmt, now),
      mkTotal: hitungSelisihTahunBulan(first.tmt, now)
    };
  }

  function renderPanelRingkasanJabatanGuru(list, containerId) {
    const cid = containerId || 'guru-ringkasan-mk-jabatan';
    const ring = hitungRingkasanMkJabatan(list);
    if (!ring) {
      return `
        <div id="${cid}" class="guru-jab-summary-box">
          <div class="small text-muted">
            <i class="fas fa-info-circle text-primary me-1"></i>
            Isi <strong>TMT Jabatan</strong> secara berurutan (jabatan pertama hingga terbaru). MK Jabatan baris pertama bernilai <strong>0 Thn 0 Bln</strong>, baris berikutnya dihitung otomatis dari selisih TMT sebelumnya, dan <strong>MK Jabatan Aktif</strong> dihitung otomatis sampai hari ini.
          </div>
        </div>
      `;
    }
    const aktifTxt = ring.mkAktif ? `${ring.mkAktif.tahun} Thn ${ring.mkAktif.bulan} Bln` : '-';
    const totalTxt = ring.mkTotal ? `${ring.mkTotal.tahun} Thn ${ring.mkTotal.bulan} Bln` : '-';
    return `
      <div id="${cid}" class="guru-jab-summary-box">
        <div class="row g-2 align-items-center">
          <div class="col-12 col-md-4">
            <div class="small text-muted text-uppercase fw-bold" style="font-size:0.68rem;">Jabatan Terakhir</div>
            <div class="fw-bold text-dark">${escHtml(ring.jabatanTerakhir)}</div>
            <div class="small text-muted">TMT: ${escHtml(ring.tmtTerakhir)}</div>
          </div>
          <div class="col-6 col-md-4">
            <div class="small text-muted text-uppercase fw-bold" style="font-size:0.68rem;">MK Jabatan Aktif (s.d. Hari Ini)</div>
            <div class="fw-bold text-primary fs-6">${escHtml(aktifTxt)}</div>
          </div>
          <div class="col-6 col-md-4">
            <div class="small text-muted text-uppercase fw-bold" style="font-size:0.68rem;">Total MK Jabatan (Sejak ${escHtml(ring.tmtPertama)})</div>
            <div class="fw-bold text-success fs-6">${escHtml(totalTxt)}</div>
          </div>
        </div>
      </div>
    `;
  }

  function parseAngkaPak(val) {
    const s = str(val).replace(/\s+/g, '').replace(',', '.');
    if (!s) return NaN;
    const n = Number(s);
    return Number.isFinite(n) ? n : NaN;
  }

  function formatAngkaPak(num) {
    if (!Number.isFinite(num)) return '';
    const rounded = Math.round(num * 1000) / 1000;
    return String(rounded);
  }

  function getInfoPakGolongan(gol) {
    return PAK_GURU_GOL_MAP[str(gol)] || null;
  }

  function formatDurasiBulan(totalBulan) {
    const b = Math.max(0, Math.ceil(totalBulan));
    if (b === 0) return 'Memenuhi syarat';
    const thn = Math.floor(b / 12);
    const bln = b % 12;
    if (thn > 0 && bln > 0) return `${thn} Thn ${bln} Bln`;
    if (thn > 0) return `${thn} Tahun`;
    return `${bln} Bulan`;
  }

  function hitungNilaiPakBaris(golongan, periodePak, predikat) {
    const info = getInfoPakGolongan(golongan);
    if (!info) return { jabatan: '', nilai: '' };
    const fPred = PAK_PREDIKAT_FAKTOR[str(predikat)] || 0;
    const fPer = PAK_PERIODE_FAKTOR[str(periodePak)] || 0;
    if (!fPred || !fPer) return { jabatan: info.jabatan, nilai: '' };
    return { jabatan: info.jabatan, nilai: formatAngkaPak(info.koef * fPred * fPer) };
  }

  function ambilBarisPakTerakhir(riwayatPak) {
    const list = Array.isArray(riwayatPak) ? riwayatPak : [];
    if (!list.length) return null;
    const kandidat = list.map((row, idx) => {
      const thn = parseInt(str(row.tahunPak), 10);
      const perOrd = PAK_PERIODE_URUTAN[str(row.periodePak)] || 0;
      const kum = parseAngkaPak(row.totalKumulatif);
      const hasGol = Boolean(getInfoPakGolongan(row.golongan));
      return {
        row, idx,
        thn: Number.isFinite(thn) ? thn : 0,
        perOrd,
        kum: Number.isFinite(kum) ? kum : NaN,
        hasGol
      };
    }).filter(x => x.hasGol || Number.isFinite(x.kum) || x.thn > 0);
    if (!kandidat.length) return null;
    kandidat.sort((a, b) => {
      if (a.hasGol !== b.hasGol) return a.hasGol ? -1 : 1;
      if (b.thn !== a.thn) return b.thn - a.thn;
      if (b.perOrd !== a.perOrd) return b.perOrd - a.perOrd;
      return b.idx - a.idx;
    });
    return kandidat[0];
  }

  function hitungSimulasiPakBkn(riwayatPak, mode) {
    const picked = ambilBarisPakTerakhir(riwayatPak);
    if (!picked) return null;
    const gol = str(picked.row.golongan);
    const info = getInfoPakGolongan(gol);
    if (!info) {
      return { error: `Golongan "${gol || '-'}" belum masuk jenjang Fungsional Guru PNS (III/a s.d. IV/e).` };
    }

    const isIntegrasi = mode === 'integrasi';
    const kumulatif = Number.isFinite(picked.kum) ? picked.kum : 0;
    const tahunDasar = picked.thn > 1990 ? picked.thn : new Date().getFullYear();
    const targetKp = isIntegrasi ? info.kpTargetInt : info.kpTargetKum;
    const targetKj = isIntegrasi ? info.kjTargetInt : info.kjTargetKum;

    const buatSkenario = (targetAk) => {
      if (!targetAk || targetAk <= 0) return null;
      const kurang = Math.max(0, Math.round((targetAk - kumulatif) * 1000) / 1000);
      const persen = Math.min(100, Math.max(0, Math.round((kumulatif / targetAk) * 100)));
      const daftarPred = ['Sangat Baik', 'Baik', 'Cukup'].map(pred => {
        const akPerTahun = info.koef * PAK_PREDIKAT_FAKTOR[pred];
        const butuhTahun = kurang <= 0 ? 0 : (kurang / akPerTahun);
        const butuhBulan = kurang <= 0 ? 0 : Math.ceil(butuhTahun * 12);
        const estimasiTahun = kurang <= 0 ? tahunDasar : (tahunDasar + Math.ceil(butuhTahun));
        return {
          predikat: pred,
          persenKoef: Math.round(PAK_PREDIKAT_FAKTOR[pred] * 100),
          akPerTahun: formatAngkaPak(akPerTahun),
          butuhBulan,
          durasiTeks: formatDurasiBulan(butuhBulan),
          estimasiTahun: kurang <= 0 ? `Siap (${tahunDasar})` : String(estimasiTahun)
        };
      });
      return { targetAk, kurang, persen, memenuhi: kurang <= 0, skenario: daftarPred };
    };

    const simKp = buatSkenario(targetKp);
    const simKj = buatSkenario(targetKj);

    const maxTarget = Math.max(targetKp || 0, targetKj || 0);
    let jumlahTahun = 5;
    if (maxTarget > kumulatif && info.koef > 0) {
      const estBaik = Math.ceil((maxTarget - kumulatif) / info.koef);
      jumlahTahun = Math.min(8, Math.max(5, estBaik));
    }
    const proyeksi = [];
    for (let y = 1; y <= jumlahTahun; y++) {
      const thn = tahunDasar + y;
      const sb = Math.round((kumulatif + info.koef * 1.5 * y) * 1000) / 1000;
      const bk = Math.round((kumulatif + info.koef * 1.0 * y) * 1000) / 1000;
      const ck = Math.round((kumulatif + info.koef * 0.75 * y) * 1000) / 1000;
      proyeksi.push({ tahun: thn, sangatBaik: sb, baik: bk, cukup: ck });
    }

    return {
      golongan: gol,
      jabatan: info.jabatan,
      koef: info.koef,
      tahunDasar,
      periodeDasar: str(picked.row.periodePak) || 'Tahunan',
      kumulatif,
      mode: isIntegrasi ? 'integrasi' : 'kumulatif',
      kpTargetGol: info.kpTargetGol,
      kjTargetJab: info.kjTargetJab,
      simKp,
      simKj,
      proyeksi
    };
  }

  function inferKategoriGolongan(gol, kategori, fallbackStatus) {
    const k = str(kategori).toUpperCase();
    if (k === 'PNS' || k === 'PPPK' || k === 'THL') return k;
    if (k === 'LAINNYA') return 'Lainnya';
    const g = str(gol);
    if (MAP_PANGKAT_PNS[g]) return 'PNS';
    if (MAP_PANGKAT_PPPK[g]) return 'PPPK';
    if (g) return 'THL';
    const st = str(fallbackStatus).toUpperCase();
    if (['PNS', 'PPPK', 'THL'].includes(st)) return st;
    return 'PNS';
  }

  function getPangkatDariGol(skema, gol) {
    const g = str(gol);
    if (skema === 'PNS' && MAP_PANGKAT_PNS[g]) return MAP_PANGKAT_PNS[g];
    if (skema === 'PPPK' && MAP_PANGKAT_PPPK[g]) return MAP_PANGKAT_PPPK[g];
    if (skema !== 'THL' && skema !== 'Lainnya') {
      if (MAP_PANGKAT_PNS[g]) return MAP_PANGKAT_PNS[g];
      if (MAP_PANGKAT_PPPK[g]) return MAP_PANGKAT_PPPK[g];
    }
    return '';
  }

  function showModalById(id) {
    const el = document.getElementById(id);
    if (!el || !global.bootstrap) return;
    global.bootstrap.Modal.getOrCreateInstance(el).show();
  }

  function hideModalById(id) {
    const el = document.getElementById(id);
    if (!el || !global.bootstrap) return;
    const inst = global.bootstrap.Modal.getInstance(el);
    if (inst) inst.hide();
  }

  function getInitials(nama) {
    const parts = str(nama).split(/\s+/).filter(Boolean);
    if (!parts.length) return 'GR';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function safeImgSrc(v) {
    const s = str(v);
    if (!s) return '';
    if (s.startsWith('data:image/') || s.startsWith('https://') || s.startsWith('http://')) return s;
    return '';
  }

  function renderAvatarContent(foto, nama) {
    const src = safeImgSrc(foto);
    if (src) {
      return `<img src="${escHtml(src)}" alt="${escHtml(nama || 'Foto Guru')}">`;
    }
    return `<span>${escHtml(getInitials(nama))}</span>`;
  }

  function compressImageTo3x4DataUrl(file, targetW = 300, targetH = 400, quality = 0.78) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith('image/')) {
        return reject(new Error('File harus berupa gambar (JPG/PNG/WebP).'));
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file foto.'));
      reader.onload = ev => {
        const img = new Image();
        img.onerror = () => reject(new Error('Gambar tidak valid atau rusak.'));
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, targetW, targetH);

          const srcRatio = img.width / img.height;
          const dstRatio = targetW / targetH;
          let sx = 0, sy = 0, sw = img.width, sh = img.height;
          if (srcRatio > dstRatio) {
            sw = img.height * dstRatio;
            sx = (img.width - sw) / 2;
          } else {
            sh = img.width / dstRatio;
            sy = Math.max(0, (img.height - sh) * 0.18);
          }
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function setFotoPreviewGuru(fotoVal) {
    const hid = qGuru('#gp-foto-data');
    const box = qGuru('#gp-foto-preview');
    const info = qGuru('#gp-foto-info');
    const src = safeImgSrc(fotoVal);
    if (hid) hid.value = src;
    if (box) {
      if (src) {
        box.innerHTML = `<img src="${escHtml(src)}" alt="Preview Foto 3x4">`;
        if (info) info.textContent = 'Foto 3x4 siap disimpan.';
      } else {
        box.innerHTML = `<div class="text-center text-muted small px-2"><i class="fas fa-user fa-2x mb-1 d-block opacity-50"></i>3x4</div>`;
        if (info) info.textContent = 'Belum ada foto. Pilih JPG/PNG, otomatis crop 3x4 & kompres.';
      }
    }
  }

  function renderStatusBadge(status) {
    const s = str(status);
    const up = s.toUpperCase();
    if (!s) return '<span class="guru-badge guru-badge-other">-</span>';
    if (up.includes('PNS') && !up.includes('CPNS')) return `<span class="guru-badge guru-badge-pns">${escHtml(s)}</span>`;
    if (up.includes('PPPK') || up.includes('P3K')) return `<span class="guru-badge guru-badge-pppk">${escHtml(s)}</span>`;
    if (up.includes('THL') || up.includes('HONOR') || up.includes('GTT')) return `<span class="guru-badge guru-badge-thl">${escHtml(s)}</span>`;
    return `<span class="guru-badge guru-badge-other">${escHtml(s)}</span>`;
  }

  function susunAlamatLengkap(d) {
    const parts = [];
    if (str(d.dusun)) parts.push(`Dsn. ${str(d.dusun)}`);
    if (str(d.rt) || str(d.rw)) parts.push(`RT ${str(d.rt) || '-'} / RW ${str(d.rw) || '-'}`);
    if (str(d.desa)) parts.push(`Desa/Kel. ${str(d.desa)}`);
    if (str(d.kecamatan)) parts.push(`Kec. ${str(d.kecamatan)}`);
    if (str(d.kabupaten)) parts.push(str(d.kabupaten));
    return parts.length ? parts.join(', ') : (str(d.alamat) || '-');
  }

  function buildSelectOptions(optionsList, selectedVal, placeholder = '-- Pilih --') {
    const sel = str(selectedVal);
    let html = `<option value="">${escHtml(placeholder)}</option>`;
    let found = false;
    optionsList.forEach(opt => {
      const val = typeof opt === 'string' ? opt : opt.value;
      const lbl = typeof opt === 'string' ? opt : opt.label;
      const isSel = val === sel;
      if (isSel) found = true;
      html += `<option value="${escHtml(val)}" ${isSel ? 'selected' : ''}>${escHtml(lbl)}</option>`;
    });
    if (sel && !found) {
      html += `<option value="${escHtml(sel)}" selected>${escHtml(sel)}</option>`;
    }
    return html;
  }

  function renderGolonganControlHtml(skema, selectedGol) {
    if (skema === 'PNS') {
      const list = GOLONGAN_PNS.map(x => ({ value: x.gol, label: `${x.gol} - ${x.pangkat}` }));
      return `<select class="form-select form-select-sm f-golongan">${buildSelectOptions(list, selectedGol, '-- Pilih Gol/Ruang --')}</select>`;
    }
    if (skema === 'PPPK') {
      const list = GOLONGAN_PPPK.map(x => ({ value: x.gol, label: `${x.gol} (${x.pangkat})` }));
      return `<select class="form-select form-select-sm f-golongan">${buildSelectOptions(list, selectedGol, '-- Pilih Golongan PPPK --')}</select>`;
    }
    return `<input type="text" class="form-control form-control-sm f-golongan" value="${escHtml(selectedGol)}" placeholder="Gol/Ruang (opsional)">`;
  }

  // ==========================================================================
  // 3. NORMALISASI DATA 2 ARAH (100% SINKRON DENGAN MODUL PROFIL PRO v2.3)
  // ==========================================================================
  function normalisasiDocGuru(rawDoc, docId) {
    const raw = rawDoc || {};
    const kel = (raw.keluarga && typeof raw.keluarga === 'object') ? raw.keluarga : {};
    const pasRoot = (raw.pasangan && typeof raw.pasangan === 'object') ? raw.pasangan : {};
    const pasKel = (kel.pasangan && typeof kel.pasangan === 'object') ? kel.pasangan : {};
    const ortuRoot = (raw.orangTua && typeof raw.orangTua === 'object') ? raw.orangTua : {};
    const ortuKel = (kel.orangTua && typeof kel.orangTua === 'object') ? kel.orangTua : {};
    const ayahRoot = (ortuRoot.ayah && typeof ortuRoot.ayah === 'object')
      ? ortuRoot.ayah
      : ((raw.ayah && typeof raw.ayah === 'object') ? raw.ayah : {});
    const ayahKel = (ortuKel.ayah && typeof ortuKel.ayah === 'object') ? ortuKel.ayah : {};
    const ibuRoot = (ortuRoot.ibu && typeof ortuRoot.ibu === 'object')
      ? ortuRoot.ibu
      : ((raw.ibu && typeof raw.ibu === 'object') ? raw.ibu : {});
    const ibuKel = (ortuKel.ibu && typeof ortuKel.ibu === 'object') ? ortuKel.ibu : {};

    const status = str(pickFirst(raw, ['status', 'statusKepegawaian', 'kepegawaian']));
    const tmtPangkat = toInputDateValue(pickFirst(raw, ['tmtPangkatTerakhir', 'tmtPangkat', 'tmtGolongan', 'tmt_pangkat']));
    const tmtSkBerkala = toInputDateValue(pickFirst(raw, ['tmtSkBerkalaTerakhir', 'tmtSkBerkala', 'tmtBerkala', 'tmtKgb']));
    const tanggalLahir = toInputDateValue(pickFirst(raw, ['tanggalLahir', 'tglLahir']));
    const tmtCapeg = toInputDateValue(pickFirst(raw, ['tmtCapeg', 'tmt_capeg', 'tmtCpns', 'tmtAwal']));
    const mkCpnsTahun = str(pickFirst(raw, ['mkCpnsTahun']));
    const mkCpnsBulan = str(pickFirst(raw, ['mkCpnsBulan']));

    // Identik Modul Profil: selalu hitung ulang real-time jika tmtCapeg / mkCpns terisi
    let mkKeseluruhanTahun = str(pickFirst(raw, ['mkKeseluruhanTahun']));
    let mkKeseluruhanBulan = str(pickFirst(raw, ['mkKeseluruhanBulan']));
    if (tmtCapeg || mkCpnsTahun || mkCpnsBulan) {
      const mkAuto = hitungMasaKerjaKeseluruhan(tmtCapeg, mkCpnsTahun, mkCpnsBulan);
      mkKeseluruhanTahun = String(mkAuto.tahun);
      mkKeseluruhanBulan = String(mkAuto.bulan);
    }

    const bupAuto = hitungBUPGuru(tanggalLahir);

    const riwayatPendidikan = pickFirstArray(raw, ['riwayatPendidikan', 'pendidikanRiwayat', 'pendidikan']).map(r => ({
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

    const riwayatPekerjaan = pickFirstArray(raw, ['riwayatPekerjaan', 'riwayatKepangkatan', 'riwayatPangkat']).map(r => {
      const gol = str(pickFirst(r, ['golongan', 'golru', 'gol']));
      const skema = inferKategoriGolongan(gol, pickFirst(r, ['kategori', 'skema', 'jenis']), status);
      return {
        skema,
        kategori: skema,
        golongan: gol,
        pangkat: str(pickFirst(r, ['pangkat'])) || getPangkatDariGol(skema, gol),
        tmtMulai: toInputDateValue(pickFirst(r, ['tmtMulai', 'tmtGolMulai', 'tmt'])),
        tmtSelesai: toInputDateValue(pickFirst(r, ['tmtSelesai', 'tmtGolSelesai'])),
        gajiPokok: str(pickFirst(r, ['gajiPokok', 'gapok'])),
        mkTahun: str(pickFirst(r, ['mkTahun', 'masaKerjaTahun', 'mkThn'])),
        mkBulan: str(pickFirst(r, ['mkBulan', 'masaKerjaBulan', 'mkBln'])),
        pejabat: str(pickFirst(r, ['pejabatMengangkat', 'pejabat', 'pejabatPengangkat'])),
        noSk: str(pickFirst(r, ['noSk', 'nomorSk'])),
        tglSk: toInputDateValue(pickFirst(r, ['tanggalSk', 'tglSk'])),
        unitKerja: str(pickFirst(r, ['unitKerja', 'instansi'])),
        keterangan: str(pickFirst(r, ['keterangan', 'ket']))
      };
    });

    const riwayatGajiBerkala = pickFirstArray(raw, ['riwayatGajiBerkala', 'riwayatKgb', 'gajiBerkala', 'kgb']).map(r => {
      const gol = str(pickFirst(r, ['golongan', 'gol', 'golru']));
      const skema = inferKategoriGolongan(gol, pickFirst(r, ['skema', 'kategori', 'status']), status);
      return {
        skema,
        golongan: gol,
        noSk: str(pickFirst(r, ['noSk', 'nomorSk', 'no_sk'])),
        tglSk: toInputDateValue(pickFirst(r, ['tanggalSk', 'tglSk', 'tgl_sk'])),
        tmtSk: toInputDateValue(pickFirst(r, ['tmtSk', 'tmt', 'tmtBerkala', 'tmt_sk'])),
        gajiPokok: str(pickFirst(r, ['gajiPokok', 'gapok', 'gaji_pokok'])),
        mkTahun: str(pickFirst(r, ['mkTahun', 'masaKerjaTahun', 'mkThn'])),
        mkBulan: str(pickFirst(r, ['mkBulan', 'masaKerjaBulan', 'mkBln']))
      };
    });

    const riwayatJabatan = hitungUlangMkRiwayatJabatan(
      pickFirstArray(raw, ['riwayatJabatan', 'jabatanRiwayat']).map(r => ({
        jabatan: str(pickFirst(r, ['jabatan', 'namaJabatan'])),
        tmtJabatan: toInputDateValue(pickFirst(r, ['tmtJabatan', 'tmt'])),
        tglSk: toInputDateValue(pickFirst(r, ['tanggalSk', 'tglSk'])),
        noSk: str(pickFirst(r, ['noSk', 'nomorSk'])),
        mkTahun: str(pickFirst(r, ['mkTahun', 'mkJabatanTahun'])),
        mkBulan: str(pickFirst(r, ['mkBulan', 'mkJabatanBulan']))
      }))
    );

    const riwayatMutasi = pickFirstArray(raw, ['riwayatMutasi', 'mutasiRiwayat', 'mutasi']).map(r => ({
      unitKerjaAsal: str(pickFirst(r, ['unitKerjaAsal', 'unitAsal', 'asal'])),
      unitKerjaBaru: str(pickFirst(r, ['unitKerjaBaru', 'unitBaru', 'tujuan'])),
      tmtMutasi: toInputDateValue(pickFirst(r, ['tmtMutasi', 'tmt'])),
      tglSk: toInputDateValue(pickFirst(r, ['tanggalSk', 'tglSk'])),
      noSk: str(pickFirst(r, ['noSk', 'nomorSk'])),
      pejabat: str(pickFirst(r, ['pejabat', 'pejabatPenandatangan', 'pejabatSk'])),
      keterangan: str(pickFirst(r, ['keterangan', 'ket']))
    }));

    const riwayatPak = pickFirstArray(raw, ['riwayatPak', 'riwayatAngkaKredit', 'pak']).map(r => {
      const gol = str(pickFirst(r, ['golongan', 'golru', 'gol']));
      const per = str(pickFirst(r, ['periodePak', 'periode']));
      const pred = str(pickFirst(r, ['predikat', 'predikatKinerja']));
      const calc = hitungNilaiPakBaris(gol, per, pred);
      return {
        golongan: gol,
        jabatan: calc.jabatan || str(pickFirst(r, ['jabatan', 'jabatanGuru'])),
        tahunPak: str(pickFirst(r, ['tahunPak', 'tahun'])),
        periodePak: per,
        predikat: pred,
        nilaiPak: calc.nilai || str(pickFirst(r, ['nilaiPak', 'angkaKredit', 'nilai'])),
        totalKumulatif: str(pickFirst(r, ['totalKumulatif', 'kumulatifPak', 'totalKumulatifPak', 'nilaiTotal'])),
        tglPak: toInputDateValue(pickFirst(r, ['tglPak', 'tanggalPak'])),
        noSkPak: str(pickFirst(r, ['noSkPak', 'noSk', 'nomorSkPak', 'noPak'])),
        keterangan: str(pickFirst(r, ['keterangan', 'ket']))
      };
    });

    const riwayatPrestasi = pickFirstArray(raw, ['riwayatPrestasi', 'prestasi']).map(r => ({
      tahun: str(pickFirst(r, ['tahun'])),
      jenis: str(pickFirst(r, ['jenis', 'jenisPrestasi'])),
      nama: str(pickFirst(r, ['nama', 'namaPrestasi'])),
      tingkat: str(pickFirst(r, ['tingkat'])),
      juara: str(pickFirst(r, ['juara', 'peringkat'])),
      tglSertifikat: toInputDateValue(pickFirst(r, ['tanggalSertifikat', 'tglSertifikat'])),
      noSertifikat: str(pickFirst(r, ['noSertifikat', 'nomorSertifikat'])),
      keterangan: str(pickFirst(r, ['keterangan']))
    }));

    const riwayatPenghargaan = pickFirstArray(raw, ['riwayatPenghargaan', 'penghargaan']).map(r => ({
      tahun: str(pickFirst(r, ['tahun'])),
      jenis: str(pickFirst(r, ['jenis', 'jenisPenghargaan'])),
      nama: str(pickFirst(r, ['nama', 'namaPenghargaan'])),
      tingkat: str(pickFirst(r, ['tingkat'])),
      juara: str(pickFirst(r, ['juara', 'predikat', 'juaraPredikat'])),
      tglSertifikat: toInputDateValue(pickFirst(r, ['tanggalSertifikat', 'tglSertifikat'])),
      noSertifikat: str(pickFirst(r, ['noSertifikat', 'nomorSertifikat'])),
      keterangan: str(pickFirst(r, ['keterangan']))
    }));

    const riwayatHasilKarya = pickFirstArray(raw, ['riwayatHasilKarya', 'hasilKarya', 'karya']).map(r => {
      const stPub = str(pickFirst(r, ['statusPublikasi', 'publikasi']));
      return {
        nama: str(pickFirst(r, ['nama', 'namaKarya', 'namaHasilKarya', 'judul'])),
        tahun: str(pickFirst(r, ['tahun'])),
        statusPublikasi: stPub,
        tglPublikasi: stPub === 'Belum Dipublikasikan'
          ? ''
          : toInputDateValue(pickFirst(r, ['tanggalPublikasi', 'tglPublikasi']))
      };
    });

    const riwayatDiklat = pickFirstArray(raw, ['riwayatDiklat', 'diklat']).map(r => ({
      nama: str(pickFirst(r, ['nama', 'namaDiklat', 'namaKegiatan'])),
      lamaJp: str(pickFirst(r, ['lamaJp', 'jp', 'lama', 'durasi'])),
      tglPelaksanaan: toInputDateValue(pickFirst(r, ['tanggalPelaksanaan', 'tglPelaksanaan'])),
      noSertifikat: str(pickFirst(r, ['noSertifikat', 'nomorSertifikat'])),
      tglSertifikat: toInputDateValue(pickFirst(r, ['tanggalSertifikat', 'tglSertifikat'])),
      penyelenggara: str(pickFirst(r, ['penyelenggara'])),
      keterangan: str(pickFirst(r, ['keterangan']))
    }));

    const rawAnak = pickFirstArray(raw, ['anak', 'dataAnak', 'riwayatAnak', 'riwayatKeluarga']).length
      ? pickFirstArray(raw, ['anak', 'dataAnak', 'riwayatAnak', 'riwayatKeluarga'])
      : parseArrayAman(kel.anak);

    const dataAnak = rawAnak.map(a => ({
      nama: str(pickFirst(a, ['nama', 'namaAnak'])),
      nik: str(pickFirst(a, ['nik', 'nikAnak'])),
      tempatLahir: str(pickFirst(a, ['tempatLahir', 'tempatLahirAnak'])),
      tglLahir: toInputDateValue(pickFirst(a, ['tanggalLahir', 'tglLahir', 'tglLahirAnak'])),
      statusAnak: str(pickFirst(a, ['statusAnak', 'status', 'hubungan'])),
      dariPasanganKe: str(pickFirst(a, ['dariPasanganKe', 'dariIstriSuamiKe', 'pasanganKe', 'istriSuamiKe'])),
      jk: normJk(pickFirst(a, ['jk', 'jenisKelamin'])),
      tunjangan: normTunjanganAnak(pickFirst(a, ['tunjangan', 'dapatTunjangan'])),
      statusKawin: str(pickFirst(a, ['statusKawin'])),
      statusBekerja: str(pickFirst(a, ['statusBekerja'])),
      statusSekolah: str(pickFirst(a, ['statusSekolah', 'statusPendidikan', 'pendidikan'])),
      petugasPengadilan: str(pickFirst(a, ['petugasPengadilan', 'petugasPengadilanKhusus']))
    }));

    const normalized = {
      id: docId || raw.id || '',
      kodeGuru: str(pickFirst(raw, ['kodeGuru', 'kode', 'Kode Guru'])),
      nama: str(pickFirst(raw, ['nama', 'namaLengkap'])),
      nip: str(pickFirst(raw, ['nip', 'NIP'])),
      nik: str(pickFirst(raw, ['nik', 'NIK'])),
      npwp: str(pickFirst(raw, ['npwp', 'NPWP'])),
      nuptk: str(pickFirst(raw, ['nuptk', 'NUPTK'])),
      noSeriKarpeg: str(pickFirst(raw, ['noSeriKarpeg', 'noKarpeg', 'karpeg', 'No. Seri Karpeg'])),
      noKarisKarsu: str(pickFirst(raw, ['noKarisKarsu', 'noKaris', 'noKarsu', 'karisKarsu', 'karis', 'karsu'])),
      jk: normJk(pickFirst(raw, ['jk', 'jenisKelamin'])),
      tempatLahir: str(raw.tempatLahir),
      tanggalLahir,
      agama: str(raw.agama),
      kebangsaan: str(pickFirst(raw, ['kebangsaan', 'kewarganegaraan'])) || 'Indonesia',
      email: str(raw.email),
      noHp: str(pickFirst(raw, ['noHp', 'hp', 'noWa'])),
      dusun: str(raw.dusun),
      rt: str(raw.rt),
      rw: str(raw.rw),
      desa: str(pickFirst(raw, ['desa', 'kelurahan'])),
      kecamatan: str(raw.kecamatan),
      kabupaten: str(raw.kabupaten),
      alamat: str(raw.alamat),
      foto: safeImgSrc(raw.foto),

      status,
      statusKepegawaian: status,
      jabatan: str(raw.jabatan),
      pangkat: str(raw.pangkat),
      golru: str(pickFirst(raw, ['golru', 'golongan', 'gol', 'pangkatGolongan'])),
      tmtPangkat,
      tmtPangkatTerakhir: tmtPangkat,
      tmtCapeg,
      tmtSkBerkala,
      tmtSkBerkalaTerakhir: tmtSkBerkala,
      tahunSertifikasi: str(pickFirst(raw, ['tahunSertifikasi', 'thnSertifikasi'])),
      digajiMenurut: str(pickFirst(raw, ['digajiMenurut', 'dasarGaji'])),
      gajiPokok: str(pickFirst(raw, ['gajiPokok', 'gapok'])),
      besarPenghasilan: str(pickFirst(raw, ['besarPenghasilan', 'besarnyaPenghasilan', 'penghasilan'])),
      tanggunganKeluarga: str(pickFirst(raw, ['tanggunganKeluarga', 'tanggungan'])),
      skTerakhir: str(pickFirst(raw, ['skTerakhir', 'skTerakhirYangDimiliki', 'noSkPengangkatan'])),
      mkGolonganTahun: str(pickFirst(raw, ['mkGolonganTahun', 'mkGolTahun'])),
      mkGolonganBulan: str(pickFirst(raw, ['mkGolonganBulan', 'mkGolBulan'])),
      mkCpnsTahun,
      mkCpnsBulan,
      mkKeseluruhanTahun,
      mkKeseluruhanBulan,
      bupBulan: bupAuto.bulan || str(raw.bupBulan),
      bupTahun: bupAuto.tahun || str(raw.bupTahun),

      riwayatPendidikan,
      riwayatPekerjaan,
      riwayatGajiBerkala,
      riwayatJabatan,
      riwayatMutasi,
      riwayatPak,
      riwayatPrestasi,
      riwayatPenghargaan,
      riwayatHasilKarya,
      riwayatDiklat,

      // Keluarga (Dual-Read: root nested -> flat -> wrapper keluarga lama)
      namaPasangan: str(pickFirst(pasRoot, ['nama', 'namaPasangan']) || pickFirst(raw, ['namaPasangan', 'namaSuamiIstri']) || pickFirst(pasKel, ['nama', 'namaPasangan'])),
      tempatLahirPasangan: str(pickFirst(pasRoot, ['tempatLahir']) || pickFirst(raw, ['tempatLahirPasangan']) || pickFirst(pasKel, ['tempatLahir'])),
      tglLahirPasangan: toInputDateValue(pickFirst(pasRoot, ['tanggalLahir', 'tglLahir']) || pickFirst(raw, ['tglLahirPasangan', 'tanggalLahirPasangan']) || pickFirst(pasKel, ['tanggalLahir', 'tglLahir'])),
      nipNikPasangan: str(pickFirst(pasRoot, ['nipNik', 'nip', 'nik']) || pickFirst(raw, ['nipNikPasangan', 'nipPasangan', 'nikPasangan']) || pickFirst(pasKel, ['nipNik', 'nip', 'nik'])),
      pekerjaanPasangan: str(pickFirst(pasRoot, ['pekerjaan']) || pickFirst(raw, ['pekerjaanPasangan']) || pickFirst(pasKel, ['pekerjaan'])),
      tglPerkawinan: toInputDateValue(pickFirst(pasRoot, ['tanggalPerkawinan', 'tglPerkawinan', 'tglNikah']) || pickFirst(raw, ['tglPerkawinan', 'tanggalPerkawinan', 'tglNikah']) || pickFirst(pasKel, ['tanggalPerkawinan', 'tglPerkawinan'])),
      pasanganKe: str(pickFirst(pasRoot, ['pasanganKe', 'ke']) || pickFirst(raw, ['pasanganKe', 'istriSuamiKe']) || pickFirst(pasKel, ['pasanganKe', 'istriSuamiKe'])),
      penghasilanPasangan: str(pickFirst(pasRoot, ['penghasilan']) || pickFirst(raw, ['penghasilanPasangan']) || pickFirst(pasKel, ['penghasilan'])),

      nikAyah: str(pickFirst(ayahRoot, ['nik']) || pickFirst(ortuRoot, ['nikAyah']) || pickFirst(raw, ['nikAyah']) || pickFirst(ayahKel, ['nik'])),
      namaAyah: str(pickFirst(ayahRoot, ['nama']) || pickFirst(ortuRoot, ['namaAyah']) || pickFirst(raw, ['namaAyah']) || pickFirst(ayahKel, ['nama'])),
      tempatLahirAyah: str(pickFirst(ayahRoot, ['tempatLahir']) || pickFirst(ortuRoot, ['tempatLahirAyah']) || pickFirst(raw, ['tempatLahirAyah']) || pickFirst(ayahKel, ['tempatLahir'])),
      tglLahirAyah: toInputDateValue(pickFirst(ayahRoot, ['tanggalLahir', 'tglLahir']) || pickFirst(ortuRoot, ['tglLahirAyah']) || pickFirst(raw, ['tglLahirAyah', 'tanggalLahirAyah']) || pickFirst(ayahKel, ['tanggalLahir', 'tglLahir'])),
      statusAyah: str(pickFirst(ayahRoot, ['status']) || pickFirst(ortuRoot, ['statusAyah']) || pickFirst(raw, ['statusAyah', 'statusHidupAyah']) || pickFirst(ayahKel, ['status'])),

      nikIbu: str(pickFirst(ibuRoot, ['nik']) || pickFirst(ortuRoot, ['nikIbu']) || pickFirst(raw, ['nikIbu']) || pickFirst(ibuKel, ['nik'])),
      namaIbu: str(pickFirst(ibuRoot, ['nama']) || pickFirst(ortuRoot, ['namaIbu']) || pickFirst(raw, ['namaIbu', 'namaIbuKandung']) || pickFirst(ibuKel, ['nama'])),
      tempatLahirIbu: str(pickFirst(ibuRoot, ['tempatLahir']) || pickFirst(ortuRoot, ['tempatLahirIbu']) || pickFirst(raw, ['tempatLahirIbu']) || pickFirst(ibuKel, ['tempatLahir'])),
      tglLahirIbu: toInputDateValue(pickFirst(ibuRoot, ['tanggalLahir', 'tglLahir']) || pickFirst(ortuRoot, ['tglLahirIbu']) || pickFirst(raw, ['tglLahirIbu', 'tanggalLahirIbu']) || pickFirst(ibuKel, ['tanggalLahir', 'tglLahir'])),
      statusIbu: str(pickFirst(ibuRoot, ['status']) || pickFirst(ortuRoot, ['statusIbu']) || pickFirst(raw, ['statusIbu', 'statusHidupIbu']) || pickFirst(ibuKel, ['status'])),

      dataAnak
    };

    if (!normalized.alamat) {
      const sAlamat = susunAlamatLengkap(normalized);
      normalized.alamat = sAlamat === '-' ? '' : sAlamat;
    }

    return normalized;
  }

  function bangunPayloadFirestoreGuru(d) {
    const mkAuto = (str(d.tmtCapeg) || str(d.mkCpnsTahun) || str(d.mkCpnsBulan))
      ? hitungMasaKerjaKeseluruhan(d.tmtCapeg, d.mkCpnsTahun, d.mkCpnsBulan)
      : { tahun: str(d.mkKeseluruhanTahun), bulan: str(d.mkKeseluruhanBulan) };
    const bupAuto = hitungBUPGuru(d.tanggalLahir);
    const alamatGabung = susunAlamatLengkap(d);
    const alamatFinal = alamatGabung !== '-' ? alamatGabung : str(d.alamat);

    const riwayatPendidikan = (d.riwayatPendidikan || []).map(r => {
      const pjb = str(r.pejabat || r.pejabatPenandatangan);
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

    const riwayatPekerjaan = (d.riwayatPekerjaan || []).map(r => {
      const kat = str(r.skema || r.kategori);
      const pjb = str(r.pejabat || r.pejabatMengangkat);
      const tSk = str(r.tglSk || r.tanggalSk);
      const gol = str(r.golongan);
      const pkt = str(r.pangkat) || getPangkatDariGol(kat, gol);
      return {
        kategori: kat,
        skema: kat,
        golongan: gol,
        pangkat: pkt,
        tmtMulai: str(r.tmtMulai),
        tmtSelesai: str(r.tmtSelesai),
        gajiPokok: str(r.gajiPokok),
        mkTahun: str(r.mkTahun),
        mkBulan: str(r.mkBulan),
        pejabatMengangkat: pjb,
        pejabat: pjb,
        noSk: str(r.noSk),
        tanggalSk: tSk,
        tglSk: tSk,
        unitKerja: str(r.unitKerja),
        keterangan: str(r.keterangan)
      };
    });

    const riwayatGajiBerkala = (d.riwayatGajiBerkala || []).map(r => {
      const gol = str(r.golongan);
      const tSk = str(r.tglSk || r.tanggalSk);
      return {
        skema: str(r.skema),
        golongan: gol,
        gol: gol,
        noSk: str(r.noSk),
        tanggalSk: tSk,
        tglSk: tSk,
        tmtSk: str(r.tmtSk),
        gajiPokok: str(r.gajiPokok),
        mkTahun: str(r.mkTahun),
        mkBulan: str(r.mkBulan)
      };
    });

    const riwayatJabatan = hitungUlangMkRiwayatJabatan(
      (d.riwayatJabatan || []).map(r => {
        const tSk = str(r.tglSk || r.tanggalSk);
        return {
          jabatan: str(r.jabatan),
          tmtJabatan: str(r.tmtJabatan),
          tanggalSk: tSk,
          tglSk: tSk,
          noSk: str(r.noSk),
          mkTahun: str(r.mkTahun),
          mkBulan: str(r.mkBulan)
        };
      })
    );

    const riwayatMutasi = (d.riwayatMutasi || []).map(r => {
      const tSk = str(r.tglSk || r.tanggalSk);
      return {
        unitKerjaAsal: str(r.unitKerjaAsal),
        unitKerjaBaru: str(r.unitKerjaBaru),
        tmtMutasi: str(r.tmtMutasi),
        tanggalSk: tSk,
        tglSk: tSk,
        noSk: str(r.noSk),
        pejabat: str(r.pejabat),
        keterangan: str(r.keterangan)
      };
    });

    const riwayatPak = (d.riwayatPak || []).map(r => {
      const gol = str(r.golongan);
      const per = str(r.periodePak);
      const pred = str(r.predikat);
      const calc = hitungNilaiPakBaris(gol, per, pred);
      const tPak = str(r.tglPak || r.tanggalPak);
      return {
        golongan: gol,
        jabatan: calc.jabatan || str(r.jabatan),
        tahunPak: str(r.tahunPak),
        periodePak: per,
        predikat: pred,
        nilaiPak: calc.nilai || str(r.nilaiPak),
        totalKumulatif: str(r.totalKumulatif),
        tanggalPak: tPak,
        tglPak: tPak,
        noSkPak: str(r.noSkPak),
        keterangan: str(r.keterangan)
      };
    });

    const mapSertList = (arr) => (arr || []).map(r => {
      const tSert = str(r.tglSertifikat || r.tanggalSertifikat);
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

    const riwayatPrestasi = mapSertList(d.riwayatPrestasi);
    const riwayatPenghargaan = mapSertList(d.riwayatPenghargaan);

    const riwayatHasilKarya = (d.riwayatHasilKarya || []).map(r => {
      const stPub = str(r.statusPublikasi);
      const tPub = stPub === 'Belum Dipublikasikan' ? '' : str(r.tglPublikasi || r.tanggalPublikasi);
      return {
        nama: str(r.nama),
        tahun: str(r.tahun),
        statusPublikasi: stPub,
        tanggalPublikasi: tPub,
        tglPublikasi: tPub
      };
    });

    const riwayatDiklat = (d.riwayatDiklat || []).map(r => {
      const tPel = str(r.tglPelaksanaan || r.tanggalPelaksanaan);
      const tSert = str(r.tglSertifikat || r.tanggalSertifikat);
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

    const dataAnak = (d.dataAnak || []).map(a => {
      const tL = str(a.tglLahir || a.tanggalLahir);
      return {
        nama: str(a.nama),
        nik: str(a.nik),
        tempatLahir: str(a.tempatLahir),
        tanggalLahir: tL,
        tglLahir: tL,
        statusAnak: str(a.statusAnak),
        dariPasanganKe: str(a.dariPasanganKe),
        jk: normJk(a.jk),
        tunjangan: normTunjanganAnak(a.tunjangan),
        statusKawin: str(a.statusKawin),
        statusBekerja: str(a.statusBekerja),
        statusSekolah: str(a.statusSekolah),
        petugasPengadilan: str(a.petugasPengadilan)
      };
    });

    const pasanganObj = {
      nama: str(d.namaPasangan),
      tempatLahir: str(d.tempatLahirPasangan),
      tanggalLahir: str(d.tglLahirPasangan),
      tglLahir: str(d.tglLahirPasangan),
      nipNik: str(d.nipNikPasangan),
      pekerjaan: str(d.pekerjaanPasangan),
      tanggalPerkawinan: str(d.tglPerkawinan),
      tglPerkawinan: str(d.tglPerkawinan),
      pasanganKe: str(d.pasanganKe),
      penghasilan: str(d.penghasilanPasangan)
    };

    const orangTuaObj = {
      ayah: {
        nik: str(d.nikAyah),
        nama: str(d.namaAyah),
        tempatLahir: str(d.tempatLahirAyah),
        tanggalLahir: str(d.tglLahirAyah),
        tglLahir: str(d.tglLahirAyah),
        status: str(d.statusAyah)
      },
      ibu: {
        nik: str(d.nikIbu),
        nama: str(d.namaIbu),
        tempatLahir: str(d.tempatLahirIbu),
        tanggalLahir: str(d.tglLahirIbu),
        tglLahir: str(d.tglLahirIbu),
        status: str(d.statusIbu)
      }
    };

    return {
      // Identitas & Alamat
      kodeGuru: str(d.kodeGuru),
      kode: str(d.kodeGuru),
      nama: str(d.nama),
      nip: str(d.nip),
      nik: str(d.nik),
      npwp: str(d.npwp),
      nuptk: str(d.nuptk),
      noSeriKarpeg: str(d.noSeriKarpeg),
      noKarisKarsu: str(d.noKarisKarsu),
      karisKarsu: str(d.noKarisKarsu),
      jk: normJk(d.jk),
      tempatLahir: str(d.tempatLahir),
      tanggalLahir: str(d.tanggalLahir),
      agama: str(d.agama),
      kebangsaan: str(d.kebangsaan || 'Indonesia'),
      email: str(d.email),
      noHp: str(d.noHp),
      dusun: str(d.dusun),
      rt: str(d.rt),
      rw: str(d.rw),
      desa: str(d.desa),
      kecamatan: str(d.kecamatan),
      kabupaten: str(d.kabupaten),
      alamat: alamatFinal,
      foto: safeImgSrc(d.foto),

      // Kepegawaian (Dual-write key Profil Pro v2.3 & key legacy Admin)
      status: str(d.status),
      statusKepegawaian: str(d.status),
      jabatan: str(d.jabatan),
      pangkat: str(d.pangkat),
      golru: str(d.golru),
      tmtPangkat: str(d.tmtPangkat),
      tmtPangkatTerakhir: str(d.tmtPangkat),
      tmtCapeg: str(d.tmtCapeg),
      tmtSkBerkala: str(d.tmtSkBerkala),
      tmtSkBerkalaTerakhir: str(d.tmtSkBerkala),
      tahunSertifikasi: str(d.tahunSertifikasi),
      digajiMenurut: str(d.digajiMenurut),
      gajiPokok: str(d.gajiPokok),
      besarPenghasilan: str(d.besarPenghasilan),
      tanggunganKeluarga: str(d.tanggunganKeluarga),
      skTerakhir: str(d.skTerakhir),
      mkGolonganTahun: str(d.mkGolonganTahun),
      mkGolonganBulan: str(d.mkGolonganBulan),
      mkCpnsTahun: str(d.mkCpnsTahun),
      mkCpnsBulan: str(d.mkCpnsBulan),
      mkKeseluruhanTahun: String(mkAuto.tahun ?? ''),
      mkKeseluruhanBulan: String(mkAuto.bulan ?? ''),
      bupBulan: bupAuto.bulan || str(d.bupBulan),
      bupTahun: bupAuto.tahun || str(d.bupTahun),

      // 10 Array Riwayat (Dual-write key internal)
      riwayatPendidikan,
      riwayatPekerjaan,
      riwayatGajiBerkala,
      riwayatJabatan,
      riwayatMutasi,
      riwayatPak,
      riwayatPrestasi,
      riwayatPenghargaan,
      riwayatHasilKarya,
      riwayatDiklat,

      // Keluarga Flat
      namaPasangan: str(d.namaPasangan),
      tempatLahirPasangan: str(d.tempatLahirPasangan),
      tglLahirPasangan: str(d.tglLahirPasangan),
      nipNikPasangan: str(d.nipNikPasangan),
      pekerjaanPasangan: str(d.pekerjaanPasangan),
      tglPerkawinan: str(d.tglPerkawinan),
      pasanganKe: str(d.pasanganKe),
      penghasilanPasangan: str(d.penghasilanPasangan),
      nikAyah: str(d.nikAyah),
      namaAyah: str(d.namaAyah),
      tempatLahirAyah: str(d.tempatLahirAyah),
      tglLahirAyah: str(d.tglLahirAyah),
      statusAyah: str(d.statusAyah),
      nikIbu: str(d.nikIbu),
      namaIbu: str(d.namaIbu),
      tempatLahirIbu: str(d.tempatLahirIbu),
      tglLahirIbu: str(d.tglLahirIbu),
      statusIbu: str(d.statusIbu),

      // Keluarga Root Nested (Format resmi konversiUpdateKeFormatAdmin Profil Pro v2.3)
      pasangan: pasanganObj,
      orangTua: orangTuaObj,
      anak: dataAnak,
      dataAnak: dataAnak,

      // Keluarga Wrapper Nested (Kompatibilitas Modul Lama)
      keluarga: {
        pasangan: pasanganObj,
        orangTua: orangTuaObj,
        anak: dataAnak
      },

      updatedAt: new Date().toISOString()
    };
  }

  function bangunPayloadPerTabGuru(paneId, fullPayload) {
    const nowIso = fullPayload.updatedAt || new Date().toISOString();
    const keyTab = str(paneId).replace(/^gp-tab-/, 'tab-g-');
    switch (keyTab) {
      case 'tab-g-identitas':
        return {
          kodeGuru: fullPayload.kodeGuru,
          kode: fullPayload.kode,
          nama: fullPayload.nama,
          nip: fullPayload.nip,
          nik: fullPayload.nik,
          npwp: fullPayload.npwp,
          nuptk: fullPayload.nuptk,
          noSeriKarpeg: fullPayload.noSeriKarpeg,
          noKarisKarsu: fullPayload.noKarisKarsu,
          karisKarsu: fullPayload.karisKarsu,
          jk: fullPayload.jk,
          tempatLahir: fullPayload.tempatLahir,
          tanggalLahir: fullPayload.tanggalLahir,
          agama: fullPayload.agama,
          kebangsaan: fullPayload.kebangsaan,
          email: fullPayload.email,
          noHp: fullPayload.noHp,
          dusun: fullPayload.dusun,
          rt: fullPayload.rt,
          rw: fullPayload.rw,
          desa: fullPayload.desa,
          kecamatan: fullPayload.kecamatan,
          kabupaten: fullPayload.kabupaten,
          alamat: fullPayload.alamat,
          foto: fullPayload.foto,
          bupBulan: fullPayload.bupBulan,
          bupTahun: fullPayload.bupTahun,
          updatedAt: nowIso
        };
      case 'tab-g-kepegawaian':
        return {
          status: fullPayload.status,
          statusKepegawaian: fullPayload.statusKepegawaian,
          jabatan: fullPayload.jabatan,
          pangkat: fullPayload.pangkat,
          golru: fullPayload.golru,
          tmtPangkat: fullPayload.tmtPangkat,
          tmtPangkatTerakhir: fullPayload.tmtPangkatTerakhir,
          tmtCapeg: fullPayload.tmtCapeg,
          tmtSkBerkala: fullPayload.tmtSkBerkala,
          tmtSkBerkalaTerakhir: fullPayload.tmtSkBerkalaTerakhir,
          tahunSertifikasi: fullPayload.tahunSertifikasi,
          digajiMenurut: fullPayload.digajiMenurut,
          gajiPokok: fullPayload.gajiPokok,
          besarPenghasilan: fullPayload.besarPenghasilan,
          tanggunganKeluarga: fullPayload.tanggunganKeluarga,
          skTerakhir: fullPayload.skTerakhir,
          mkGolonganTahun: fullPayload.mkGolonganTahun,
          mkGolonganBulan: fullPayload.mkGolonganBulan,
          mkCpnsTahun: fullPayload.mkCpnsTahun,
          mkCpnsBulan: fullPayload.mkCpnsBulan,
          mkKeseluruhanTahun: fullPayload.mkKeseluruhanTahun,
          mkKeseluruhanBulan: fullPayload.mkKeseluruhanBulan,
          updatedAt: nowIso
        };
      case 'tab-g-pendidikan':
        return { riwayatPendidikan: fullPayload.riwayatPendidikan, updatedAt: nowIso };
      case 'tab-g-pekerjaan':
        return { riwayatPekerjaan: fullPayload.riwayatPekerjaan, updatedAt: nowIso };
      case 'tab-g-kgb':
        return { riwayatGajiBerkala: fullPayload.riwayatGajiBerkala, updatedAt: nowIso };
      case 'tab-g-jabatan':
        return { riwayatJabatan: fullPayload.riwayatJabatan, updatedAt: nowIso };
      case 'tab-g-mutasi':
        return { riwayatMutasi: fullPayload.riwayatMutasi, updatedAt: nowIso };
      case 'tab-g-pak':
        return { riwayatPak: fullPayload.riwayatPak, updatedAt: nowIso };
      case 'tab-g-prestasi':
        return { riwayatPrestasi: fullPayload.riwayatPrestasi, updatedAt: nowIso };
      case 'tab-g-penghargaan':
        return { riwayatPenghargaan: fullPayload.riwayatPenghargaan, updatedAt: nowIso };
      case 'tab-g-karya':
        return { riwayatHasilKarya: fullPayload.riwayatHasilKarya, updatedAt: nowIso };
      case 'tab-g-diklat':
        return { riwayatDiklat: fullPayload.riwayatDiklat, updatedAt: nowIso };
      case 'tab-g-keluarga':
        return {
          namaPasangan: fullPayload.namaPasangan,
          tempatLahirPasangan: fullPayload.tempatLahirPasangan,
          tglLahirPasangan: fullPayload.tglLahirPasangan,
          nipNikPasangan: fullPayload.nipNikPasangan,
          pekerjaanPasangan: fullPayload.pekerjaanPasangan,
          tglPerkawinan: fullPayload.tglPerkawinan,
          pasanganKe: fullPayload.pasanganKe,
          penghasilanPasangan: fullPayload.penghasilanPasangan,
          nikAyah: fullPayload.nikAyah,
          namaAyah: fullPayload.namaAyah,
          tempatLahirAyah: fullPayload.tempatLahirAyah,
          tglLahirAyah: fullPayload.tglLahirAyah,
          statusAyah: fullPayload.statusAyah,
          nikIbu: fullPayload.nikIbu,
          namaIbu: fullPayload.namaIbu,
          tempatLahirIbu: fullPayload.tempatLahirIbu,
          tglLahirIbu: fullPayload.tglLahirIbu,
          statusIbu: fullPayload.statusIbu,
          pasangan: fullPayload.pasangan,
          orangTua: fullPayload.orangTua,
          anak: fullPayload.anak,
          dataAnak: fullPayload.dataAnak,
          keluarga: fullPayload.keluarga,
          updatedAt: nowIso
        };
      default:
        return fullPayload;
    }
  }

  // Pencocokan Guru Eksisting (untuk Impor Excel) — KETAT berdasarkan Kode Guru / NIP / NIK
  function cariGuruEksisting(incoming, existingList) {
    const incKode = normId(incoming.kodeGuru);
    const incNip = normId(incoming.nip);
    const incNik = normId(incoming.nik);

    let match = null;
    if (incNip && incNip.length >= 5) {
      match = existingList.find(g => normId(g.nip) === incNip) || null;
    }
    if (!match && incNik && incNik.length >= 10) {
      match = existingList.find(g => normId(g.nik) === incNik) || null;
    }
    if (!match && incKode) {
      match = existingList.find(g => normId(g.kodeGuru) === incKode) || null;
    }
    if (!match) return null;

    const matchedKeys = [];
    if (incKode && normId(match.kodeGuru) === incKode) matchedKeys.push('Kode Guru');
    if (incNip && incNip.length >= 5 && normId(match.nip) === incNip) matchedKeys.push('NIP');
    if (incNik && incNik.length >= 10 && normId(match.nik) === incNik) matchedKeys.push('NIK');

    return {
      match,
      matchedKeys,
      by: matchedKeys.join(', ') || 'ID'
    };
  }

  const IMPOR_SCALAR_FIELDS = [
    ['kodeGuru', 'Kode Guru'], ['nama', 'Nama Lengkap'], ['nip', 'NIP'], ['nik', 'NIK'],
    ['npwp', 'NPWP'], ['nuptk', 'NUPTK'], ['noSeriKarpeg', 'No. Seri Karpeg'], ['noKarisKarsu', 'No. Karis / Karsu'],
    ['jk', 'Jenis Kelamin'], ['tempatLahir', 'Tempat Lahir'], ['tanggalLahir', 'Tanggal Lahir'], ['agama', 'Agama'],
    ['kebangsaan', 'Kebangsaan'], ['email', 'Email'], ['noHp', 'No. HP'],
    ['dusun', 'Dusun'], ['rt', 'RT'], ['rw', 'RW'], ['desa', 'Desa / Kelurahan'], ['kecamatan', 'Kecamatan'], ['kabupaten', 'Kabupaten / Kota'],
    ['status', 'Status Kepegawaian'], ['jabatan', 'Jabatan'], ['pangkat', 'Pangkat'], ['golru', 'Golru'],
    ['tmtPangkat', 'TMT Pangkat Terakhir'], ['tmtCapeg', 'TMT Capeg'], ['tmtSkBerkala', 'TMT SK Berkala Terakhir'],
    ['tahunSertifikasi', 'Tahun Sertifikasi'], ['digajiMenurut', 'Digaji Menurut'],
    ['gajiPokok', 'Gaji Pokok'], ['besarPenghasilan', 'Besarnya Penghasilan'], ['tanggunganKeluarga', 'Tanggungan Keluarga'],
    ['skTerakhir', 'SK Terakhir'], ['mkGolonganTahun', 'MK Gol (Thn)'], ['mkGolonganBulan', 'MK Gol (Bln)'],
    ['mkCpnsTahun', 'MK CPNS (Thn)'], ['mkCpnsBulan', 'MK CPNS (Bln)'],
    ['namaPasangan', 'Nama Suami/Istri'], ['tempatLahirPasangan', 'Tmp Lahir Pasangan'],
    ['tglLahirPasangan', 'Tgl Lahir Pasangan'], ['nipNikPasangan', 'NIP/NIK Pasangan'],
    ['pekerjaanPasangan', 'Pekerjaan Pasangan'], ['tglPerkawinan', 'Tgl Perkawinan'],
    ['pasanganKe', 'Istri/Suami Ke'], ['penghasilanPasangan', 'Penghasilan Pasangan'],
    ['nikAyah', 'NIK Ayah'], ['namaAyah', 'Nama Ayah'], ['tempatLahirAyah', 'Tmp Lahir Ayah'],
    ['tglLahirAyah', 'Tgl Lahir Ayah'], ['statusAyah', 'Status Ayah'],
    ['nikIbu', 'NIK Ibu'], ['namaIbu', 'Nama Ibu'], ['tempatLahirIbu', 'Tmp Lahir Ibu'],
    ['tglLahirIbu', 'Tgl Lahir Ibu'], ['statusIbu', 'Status Ibu']
  ];

  const IMPOR_ARRAY_FIELDS = [
    ['riwayatPendidikan', 'Riwayat Pendidikan'],
    ['riwayatPekerjaan', 'Riwayat Kepangkatan'],
    ['riwayatGajiBerkala', 'Riwayat Gaji Berkala'],
    ['riwayatJabatan', 'Riwayat Jabatan'],
    ['riwayatMutasi', 'Riwayat Mutasi'],
    ['riwayatPak', 'Riwayat PAK'],
    ['riwayatPrestasi', 'Riwayat Prestasi'],
    ['riwayatPenghargaan', 'Riwayat Penghargaan'],
    ['riwayatHasilKarya', 'Riwayat Hasil Karya'],
    ['riwayatDiklat', 'Riwayat Diklat'],
    ['dataAnak', 'Data Anak']
  ];

  function canonicalizeArrayForDiff(fieldName, arr) {
    const list = Array.isArray(arr) ? arr : [];
    const cleaned = fieldName === 'riwayatJabatan'
      ? list.map(r => ({
          jabatan: str(r.jabatan),
          tmtJabatan: str(r.tmtJabatan),
          tglSk: str(r.tglSk),
          noSk: str(r.noSk)
        }))
      : list.map(r => {
          const outObj = {};
          Object.keys(r || {}).sort().forEach(k => {
            if (k === 'kategori') return;
            const v = str(r[k]);
            if (v) outObj[k] = v;
          });
          return outObj;
        });
    return JSON.stringify(cleaned);
  }

  function gabungkanDanHitungPerubahanGuru(incoming, existing, overwriteEmpty = false) {
    if (!existing) {
      return { merged: { ...incoming }, changes: [], hasChanges: true, status: 'BARU' };
    }

    const merged = { ...existing };
    if (!merged.foto && existing.foto) merged.foto = existing.foto;
    const changes = [];

    IMPOR_SCALAR_FIELDS.forEach(([key, label]) => {
      const incVal = str(incoming[key]);
      const exVal = str(existing[key]);
      const finalVal = (incVal !== '' || overwriteEmpty) ? incVal : exVal;
      merged[key] = finalVal;
      if (finalVal !== exVal) {
        changes.push({ label, from: exVal || '(kosong)', to: finalVal || '(kosong)' });
      }
    });

    IMPOR_ARRAY_FIELDS.forEach(([key, label]) => {
      const incArr = Array.isArray(incoming[key]) ? incoming[key] : [];
      const exArr = Array.isArray(existing[key]) ? existing[key] : [];
      const finalArr = incArr.length > 0 ? incArr : exArr;
      merged[key] = finalArr;

      if (incArr.length > 0) {
        const cInc = canonicalizeArrayForDiff(key, finalArr);
        const cEx = canonicalizeArrayForDiff(key, exArr);
        if (cInc !== cEx) {
          changes.push({ label, from: `${exArr.length} data`, to: `${finalArr.length} data` });
        }
      }
    });

    return {
      merged,
      changes,
      hasChanges: changes.length > 0,
      status: changes.length > 0 ? 'UBAH' : 'SAMA'
    };
  }

  function buildGuruLookupMaps(rowsList) {
    const byKode = new Map();
    const byNip = new Map();
    const byNik = new Map();
    const byNama = new Map();
    rowsList.forEach(item => {
      if (normId(item.kodeGuru)) byKode.set(normId(item.kodeGuru), item);
      if (normId(item.nip)) byNip.set(normId(item.nip), item);
      if (normId(item.nik)) byNik.set(normId(item.nik), item);
      if (str(item.nama)) byNama.set(str(item.nama).toLowerCase(), item);
    });
    return { byKode, byNip, byNik, byNama };
  }

  function pushToMatchedGuru(maps, rowKode, rowNip, rowNik, rowNama, fieldName, objData) {
    let target = null;
    if (normId(rowNip) && maps.byNip.has(normId(rowNip))) target = maps.byNip.get(normId(rowNip));
    else if (normId(rowNik) && maps.byNik.has(normId(rowNik))) target = maps.byNik.get(normId(rowNik));
    else if (normId(rowKode) && maps.byKode.has(normId(rowKode))) target = maps.byKode.get(normId(rowKode));
    else if (str(rowNama) && maps.byNama.has(str(rowNama).toLowerCase())) target = maps.byNama.get(str(rowNama).toLowerCase());
    if (!target) return false;
    if (!Array.isArray(target[fieldName])) target[fieldName] = [];
    target[fieldName].push(objData);
    return true;
  }

  // ==========================================================================
  // 4. INJEKSI CSS (TEMA TERANG ORIGINAL + SINKRON PENUH TEMA RAMADHAN)
  // ==========================================================================
  function injectStyles() {
    if (document.getElementById('siipin-guru-pro-style')) return;
    const style = document.createElement('style');
    style.id = 'siipin-guru-pro-style';
    style.textContent = `
      /* ========== TEMA TERANG (ORIGINAL SI IPIN) ========== */
      .guru-hero {
        position: relative;
        overflow: hidden;
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #2563eb 100%);
        color: #ffffff;
        border-radius: 18px;
        padding: 22px 26px;
        box-shadow: 0 12px 30px rgba(30, 58, 138, 0.22);
      }
      .guru-hero::before {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background: radial-gradient(circle at calc(100% - 80px) 10%, rgba(56, 189, 248, 0.30), rgba(56, 189, 248, 0) 45%);
        pointer-events: none;
      }
      .guru-hero-icon {
        width: 52px; height: 52px; border-radius: 14px;
        background: rgba(255, 255, 255, 0.16);
        backdrop-filter: blur(6px);
        display: flex; align-items: center; justify-content: center;
        font-size: 1.4rem; color: #ffffff;
        border: 1px solid rgba(255, 255, 255, 0.22);
      }
      .guru-stat-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 14px;
        padding: 14px 18px;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
        transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease;
      }
      .guru-stat-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
      }
      .guru-stat-label { font-size: .78rem; text-transform: uppercase; letter-spacing: .04em; color: #64748b; font-weight: 700; }
      .guru-stat-value { font-size: 1.55rem; font-weight: 800; color: #0f172a; line-height: 1.2; }
      .guru-table-card {
        background: #ffffff;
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
        font-size: 0.77rem;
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
      .guru-badge-pns   { background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
      .guru-badge-pppk  { background: #dbeafe; color: #1d4ed8; border: 1px solid #bfdbfe; }
      .guru-badge-thl   { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }
      .guru-badge-other { background: #f3e8ff; color: #7e22ce; border: 1px solid #e9d5ff; }
      .guru-aksi-btn {
        width: 32px; height: 32px; padding: 0;
        display: inline-flex; align-items: center; justify-content: center;
        border-radius: 9px; border: none; transition: all .15s ease;
      }
      .guru-aksi-btn:hover { transform: translateY(-1px); filter: brightness(0.94); }
      .guru-btn-view { background: #e0f2fe; color: #0369a1; }
      .guru-btn-edit { background: #fef3c7; color: #b45309; }
      .guru-btn-del  { background: #fee2e2; color: #b91c1c; }
      .guru-btn-print { background: #e0e7ff; color: #3730a3; }

      /* Modal Elegan + Scroll Bersih */
      .guru-modal .modal-content {
        border: none; border-radius: 20px; overflow: hidden;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28);
        background: #ffffff;
      }
      .guru-modal .modal-dialog-scrollable .modal-content {
        max-height: calc(100vh - 2rem);
        display: flex; flex-direction: column; overflow: hidden;
      }
      .guru-modal .modal-dialog-scrollable form {
        display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; overflow: hidden;
      }
      .guru-modal .modal-dialog-scrollable .modal-body {
        flex: 1 1 auto; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch;
      }
      .guru-modal .modal-header, .guru-modal .modal-footer { flex-shrink: 0; }
      .guru-modal .modal-header {
        background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%);
        color: #ffffff; border-bottom: none; padding: 16px 24px;
      }
      .guru-modal .btn-close { filter: invert(1) grayscale(100%) brightness(200%); }

      .guru-nav-pills { display: flex; flex-wrap: wrap; gap: 6px; }
      .guru-nav-pills .nav-link {
        border-radius: 10px; font-weight: 600; font-size: .77rem;
        color: #334155; padding: 7px 11px;
        background: #f1f5f9; border: 1px solid #e2e8f0;
        transition: all .15s ease;
        display: inline-flex; align-items: center; gap: 5px;
      }
      .guru-nav-pills .nav-link:hover { background: #e2e8f0; color: #0f172a; }
      .guru-nav-pills .nav-link.active {
        background: linear-gradient(135deg, #1d4ed8, #0284c7);
        color: #ffffff; border-color: #1d4ed8;
        box-shadow: 0 5px 14px rgba(29, 78, 216, 0.24);
      }
      .tab-count-badge {
        display: inline-flex; align-items: center; justify-content: center;
        min-width: 19px; height: 19px; padding: 0 5px; border-radius: 999px;
        font-size: .68rem; font-weight: 800;
        background: rgba(15, 23, 42, 0.12); color: inherit;
      }
      .guru-nav-pills .nav-link.active .tab-count-badge {
        background: rgba(255, 255, 255, 0.28); color: #ffffff;
      }

      .guru-section-box {
        background: #f8fafc; border: 1px solid #e2e8f0;
        border-radius: 14px; padding: 16px 18px; margin-bottom: 16px;
      }
      .guru-section-title {
        font-size: .81rem; font-weight: 800; text-transform: uppercase;
        letter-spacing: .04em; color: #1d4ed8;
        margin-bottom: 12px; padding: 7px 12px;
        background: #eff6ff; border-left: 4px solid #1d4ed8;
        border-radius: 9px;
        display: flex; align-items: center; gap: 8px;
      }
      .guru-sub-divider {
        font-size: .74rem; font-weight: 800; text-transform: uppercase;
        letter-spacing: .05em; color: #475569;
        margin-top: 10px; margin-bottom: 6px;
        padding-top: 8px; border-top: 1px dashed #cbd5e1;
      }
      .guru-form-label { font-size: .78rem; font-weight: 600; color: #334155; margin-bottom: 4px; }
      .guru-modal .form-control, .guru-modal .form-select {
        border-radius: 10px; border: 1px solid #cbd5e1;
        font-size: .86rem; padding: 7px 11px;
      }
      .guru-modal .form-control-sm, .guru-modal .form-select-sm {
        font-size: .81rem; padding: 6px 10px;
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
        background: #ffffff;
        border: 1px solid #cbd5e1;
        border-left: 4px solid #2563eb;
        border-radius: 12px;
        padding: 14px 16px;
        margin-bottom: 12px;
        box-shadow: 0 4px 10px rgba(15, 23, 42, 0.04);
      }
      .dyn-item-card.accent-indigo  { border-left-color: #4f46e5; }
      .dyn-item-card.accent-teal    { border-left-color: #0d9488; }
      .dyn-item-card.accent-amber   { border-left-color: #d97706; }
      .dyn-item-card.accent-rose    { border-left-color: #e11d48; }
      .dyn-item-card.accent-violet  { border-left-color: #7c3aed; }
      .dyn-item-card.accent-emerald { border-left-color: #059669; }
      .dyn-item-card.accent-cyan    { border-left-color: #0891b2; }
      .dyn-empty-info {
        background: #ffffff; border: 1px dashed #cbd5e1;
        border-radius: 10px; padding: 18px; text-align: center;
        color: #64748b; font-size: .84rem;
      }

      /* Ringkasan MK Jabatan & Simulasi PAK */
      .guru-jab-summary-box {
        background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
        border: 1px solid #bfdbfe;
        border-radius: 12px;
        padding: 12px 15px;
        margin-bottom: 12px;
      }
      .guru-pak-sim-box {
        background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
        border: 1.5px solid #93c5fd;
        border-radius: 16px;
        padding: 15px 16px;
        margin-bottom: 12px;
      }
      .guru-pak-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 13px;
        padding: 12px 14px;
        box-shadow: 0 3px 10px rgba(15, 23, 42, 0.04);
      }

      /* Profil Viewer */
      .profil-banner {
        background: linear-gradient(128deg, #0f172a 0%, #1e3a8a 58%, #0284c7 100%);
        color: #ffffff; padding: 22px 24px; border-radius: 18px;
        position: relative; overflow: hidden;
      }
      .profil-banner::before {
        content: ''; position: absolute; top: -60px; right: -40px;
        width: 220px; height: 220px; border-radius: 50%;
        background: radial-gradient(circle, rgba(56, 189, 248, 0.34), rgba(56, 189, 248, 0) 70%);
        pointer-events: none;
      }
      .profil-avatar {
        width: 84px; height: 112px; aspect-ratio: 3 / 4;
        border-radius: 15px;
        background: rgba(255, 255, 255, 0.18); border: 3px solid rgba(255, 255, 255, 0.58);
        display: flex; align-items: center; justify-content: center;
        font-size: 1.75rem; font-weight: 800; color: #ffffff;
        flex-shrink: 0; overflow: hidden;
      }
      .profil-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: center top; display: block; }
      .foto-preview-box {
        width: 90px; height: 120px; aspect-ratio: 3 / 4;
        border-radius: 14px;
        background: #e2e8f0; border: 2px dashed #94a3b8;
        display: flex; align-items: center; justify-content: center;
        overflow: hidden; flex-shrink: 0;
      }
      .foto-preview-box img { width: 100%; height: 100%; object-fit: cover; object-position: center top; display: block; }
      .profil-mini-stat {
        background: rgba(255, 255, 255, 0.14);
        border: 1px solid rgba(255, 255, 255, 0.25);
        border-radius: 12px; padding: 8px 13px; min-width: 142px;
        backdrop-filter: blur(6px);
      }
      .profil-mini-stat .lbl { font-size: .66rem; text-transform: uppercase; letter-spacing: .04em; opacity: .85; font-weight: 700; }
      .profil-mini-stat .val { font-size: .90rem; font-weight: 800; margin-top: 2px; }
      .profil-mini-stat .sub { font-size: .68rem; opacity: .85; margin-top: 1px; }

      .profil-info-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
        gap: 10px;
      }
      .profil-info-item {
        background: #ffffff; border: 1px solid #e2e8f0; border-radius: 11px; padding: 9px 13px;
      }
      .profil-info-item .k { font-size: .70rem; color: #64748b; text-transform: uppercase; font-weight: 700; letter-spacing: .03em; }
      .profil-info-item .v { font-size: .87rem; color: #0f172a; font-weight: 600; margin-top: 2px; word-break: break-word; }
      .profil-sub-table thead th {
        background: #e2e8f0; color: #0f172a; font-size: .73rem;
        text-transform: uppercase; letter-spacing: .02em; font-weight: 700;
        vertical-align: middle; white-space: nowrap;
      }
      .profil-sub-table tbody td { font-size: .80rem; vertical-align: middle; }

      /* Bar Simpan Per Tab */
      .guru-tab-savebar {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        margin-top: 14px;
        padding: 11px 16px;
        background: #ffffff;
        border: 1px dashed #93c5fd;
        border-radius: 12px;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
      }
      .guru-tab-save-status {
        font-size: 0.78rem;
        color: #64748b;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .guru-tab-save-status.saved {
        color: #15803d;
        font-weight: 600;
      }

      /* Impor Dropzone */
      .impor-dropzone {
        border: 2px dashed #93c5fd; border-radius: 16px;
        background: #f8fafc; padding: 26px 20px; text-align: center;
        transition: all .2s ease; cursor: pointer;
      }
      .impor-dropzone:hover { background: #eff6ff; border-color: #2563eb; }

      /* ========== SINKRON TEMA RAMADHAN GLOBAL ========== */
      body.siipin-theme-ramadhan .guru-hero,
      body.siipin-theme-ramadhan .profil-banner {
        background: linear-gradient(128deg, #022c22 0%, #065f46 52%, #0f766e 100%) !important;
        border: 1px solid rgba(212, 175, 55, 0.48) !important;
        box-shadow: 0 12px 30px rgba(6, 78, 59, 0.28) !important;
      }
      body.siipin-theme-ramadhan .guru-hero::before {
        background: radial-gradient(circle at calc(100% - 80px) 10%, rgba(250, 204, 21, 0.28), rgba(250, 204, 21, 0) 45%) !important;
      }
      body.siipin-theme-ramadhan .profil-banner::before {
        background: radial-gradient(circle, rgba(250, 204, 21, 0.28), rgba(250, 204, 21, 0) 70%) !important;
      }
      body.siipin-theme-ramadhan .guru-hero-icon {
        background: rgba(212, 175, 55, 0.18) !important;
        border-color: rgba(250, 204, 21, 0.42) !important;
        color: #fef08a !important;
      }
      body.siipin-theme-ramadhan .guru-stat-card,
      body.siipin-theme-ramadhan .guru-table-card {
        border-color: rgba(16, 185, 129, 0.25) !important;
        box-shadow: 0 8px 24px rgba(6, 78, 59, 0.08) !important;
      }
      body.siipin-theme-ramadhan .guru-stat-card:hover {
        border-color: rgba(212, 175, 55, 0.55) !important;
      }
      body.siipin-theme-ramadhan #tabelGuru thead th {
        background: linear-gradient(180deg, #064e3b 0%, #022c22 100%) !important;
        color: #fef9c3 !important;
      }
      body.siipin-theme-ramadhan #tabelGuru tbody tr:hover td {
        background-color: #ecfdf5 !important;
      }
      body.siipin-theme-ramadhan .kode-guru-pill {
        background: #ecfdf5 !important;
        color: #065f46 !important;
        border-color: #6ee7b7 !important;
      }
      body.siipin-theme-ramadhan .guru-modal .modal-header {
        background: linear-gradient(128deg, #022c22 0%, #065f46 58%, #0f766e 100%) !important;
        border-bottom: 1px solid rgba(212, 175, 55, 0.45) !important;
      }
      body.siipin-theme-ramadhan .guru-nav-pills .nav-link:hover {
        background: #ecfdf5; color: #065f46; border-color: #a7f3d0;
      }
      body.siipin-theme-ramadhan .guru-nav-pills .nav-link.active {
        background: linear-gradient(135deg, #065f46, #047857) !important;
        color: #fef9c3 !important;
        border-color: #065f46 !important;
        box-shadow: 0 6px 14px rgba(6, 78, 59, 0.28) !important;
      }
      body.siipin-theme-ramadhan .guru-section-title {
        color: #065f46 !important;
        background: #ecfdf5 !important;
        border-left-color: #047857 !important;
      }
      body.siipin-theme-ramadhan .guru-auto-field {
        background: #ecfdf5 !important;
        border-color: #6ee7b7 !important;
        color: #065f46 !important;
      }
      body.siipin-theme-ramadhan .guru-modal .form-control:focus,
      body.siipin-theme-ramadhan .guru-modal .form-select:focus {
        border-color: #059669 !important;
        box-shadow: 0 0 0 3px rgba(5, 150, 105, 0.16) !important;
      }
      body.siipin-theme-ramadhan .dyn-item-card {
        border-left-color: #047857;
      }
      body.siipin-theme-ramadhan .profil-mini-stat {
        background: rgba(212, 175, 55, 0.14);
        border-color: rgba(250, 204, 21, 0.40);
      }
      body.siipin-theme-ramadhan .profil-sub-table thead th {
        background: #d1fae5 !important;
        color: #064e3b !important;
      }
      body.siipin-theme-ramadhan .guru-jab-summary-box,
      body.siipin-theme-ramadhan .guru-pak-sim-box {
        background: linear-gradient(135deg, #ecfdf5 0%, #f0fdfa 100%) !important;
        border-color: #6ee7b7 !important;
      }
      body.siipin-theme-ramadhan .guru-tab-savebar {
        background: #f0fdf4 !important;
        border-color: #6ee7b7 !important;
      }
      body.siipin-theme-ramadhan .guru-tab-save-status.saved {
        color: #065f46 !important;
      }
      body.siipin-theme-ramadhan .impor-dropzone {
        border-color: #6ee7b7 !important;
        background: #f0fdf4 !important;
      }
      body.siipin-theme-ramadhan .impor-dropzone:hover {
        background: #ecfdf5 !important;
        border-color: #047857 !important;
      }
    `;
    document.head.appendChild(style);
  }

  // ==========================================================================
  // 5. BANGUN UI HALAMAN GURU & MODAL 13 TAB
  // ==========================================================================
  function upgradePageGuruUI() {
    const page = document.getElementById('page-guru');
    if (!page || page.dataset.upgraded === 'true') return;
    page.dataset.upgraded = 'true';

    page.innerHTML = `
      <div class="guru-hero mb-3">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 position-relative">
          <div class="d-flex align-items-center gap-3">
            <div class="guru-hero-icon"><i class="fas fa-chalkboard-teacher"></i></div>
            <div>
              <h4 class="fw-bold mb-1">Manajemen Data Guru</h4>
              <div class="small" style="opacity:.90;">Basis data kepegawaian 13 tab (Identitas, Karis/Karsu, Kepangkatan, KGB, Jabatan, Mutasi, PAK BKN &amp; Keluarga) sinkron 2 arah Profil Pro v2.3</div>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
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
    const existingModal = document.getElementById('modalGuruPro');
    if (existingModal) {
      if (existingModal.dataset.guruProVer === '3.5') return;
      existingModal.remove();
    }

    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <!-- 1. MODAL TAMBAH / EDIT DATA GURU (13 TAB SINKRON 100% PROFIL PRO v2.3) -->
      <div class="modal fade guru-modal" id="modalGuruPro" data-guru-pro-ver="3.5" tabindex="-1" data-bs-backdrop="static">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <div>
                <h5 class="modal-title fw-bold mb-0" id="modalGuruProTitle">
                  <i class="fas fa-user-edit me-2"></i>Form Data Guru (Sinkron 13 Tab)
                </h5>
                <div class="small" style="opacity:.85;">Perubahan langsung tersinkron 2 arah ke Cloud Firestore &amp; Modul Profil Pro v2.3</div>
              </div>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>

            <form id="formGuruPro" novalidate onsubmit="return simpanDataGuruForm(event)">
              <input type="hidden" id="gp-doc-id">
              <input type="hidden" id="gp-nip-lama">
              <input type="hidden" id="gp-foto-data">

              <div class="modal-body p-3 p-md-4">
                <ul class="nav nav-pills guru-nav-pills mb-3" id="gp-form-tabs" role="tablist">
                  <li class="nav-item"><button class="nav-link active" data-bs-toggle="pill" data-bs-target="#gp-tab-identitas" type="button"><i class="fas fa-id-card"></i> 1. Identitas</button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#gp-tab-kepegawaian" type="button"><i class="fas fa-user-tie"></i> 2. Kepegawaian</button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#gp-tab-pendidikan" type="button"><i class="fas fa-graduation-cap"></i> 3. Pendidikan <span class="tab-count-badge" id="gp-badge-cnt-pendidikan">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#gp-tab-pekerjaan" type="button"><i class="fas fa-briefcase"></i> 4. Kepangkatan <span class="tab-count-badge" id="gp-badge-cnt-pekerjaan">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#gp-tab-kgb" type="button"><i class="fas fa-money-bill-wave"></i> 5. Gaji Berkala <span class="tab-count-badge" id="gp-badge-cnt-kgb">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#gp-tab-jabatan" type="button"><i class="fas fa-sitemap"></i> 6. Jabatan <span class="tab-count-badge" id="gp-badge-cnt-jabatan">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#gp-tab-mutasi" type="button"><i class="fas fa-exchange-alt"></i> 7. Mutasi <span class="tab-count-badge" id="gp-badge-cnt-mutasi">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#gp-tab-pak" type="button"><i class="fas fa-calculator"></i> 8. PAK <span class="tab-count-badge" id="gp-badge-cnt-pak">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#gp-tab-prestasi" type="button"><i class="fas fa-trophy"></i> 9. Prestasi <span class="tab-count-badge" id="gp-badge-cnt-prestasi">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#gp-tab-penghargaan" type="button"><i class="fas fa-award"></i> 10. Penghargaan <span class="tab-count-badge" id="gp-badge-cnt-penghargaan">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#gp-tab-karya" type="button"><i class="fas fa-book-open"></i> 11. Hasil Karya <span class="tab-count-badge" id="gp-badge-cnt-karya">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#gp-tab-diklat" type="button"><i class="fas fa-certificate"></i> 12. Diklat <span class="tab-count-badge" id="gp-badge-cnt-diklat">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#gp-tab-keluarga" type="button"><i class="fas fa-users"></i> 13. Keluarga <span class="tab-count-badge" id="gp-badge-cnt-anak">0</span></button></li>
                </ul>

                <div class="tab-content">
                  <!-- TAB 1: IDENTITAS & ALAMAT -->
                  <div class="tab-pane fade show active" id="gp-tab-identitas">
                    <div class="guru-section-box">
                      <div class="guru-section-title"><i class="fas fa-camera"></i> Pas Foto Guru (Rasio 3x4)</div>
                      <div class="d-flex flex-wrap align-items-center gap-3">
                        <div class="foto-preview-box" id="gp-foto-preview"></div>
                        <div class="flex-grow-1">
                          <div class="d-flex flex-wrap gap-2 mb-2">
                            <label class="btn btn-sm btn-primary rounded-pill mb-0">
                              <i class="fas fa-upload me-1"></i> Pilih Foto 3x4
                              <input type="file" id="gp-foto-input" accept="image/*" class="d-none">
                            </label>
                            <button type="button" class="btn btn-sm btn-outline-danger rounded-pill" onclick="hapusFotoFormGuru()">
                              <i class="fas fa-trash-alt me-1"></i> Hapus Foto
                            </button>
                          </div>
                          <div class="small text-muted" id="gp-foto-info">Belum ada foto. Otomatis crop 3x4 &amp; kompres.</div>
                        </div>
                      </div>
                    </div>

                    <div class="guru-section-box">
                      <div class="guru-section-title"><i class="fas fa-id-card"></i> Data Identitas Utama</div>
                      <div class="row g-2">
                        <div class="col-md-3">
                          <label class="guru-form-label">Kode Guru</label>
                          <input type="text" class="form-control" id="gp-kodeGuru" placeholder="Misal: 01 / G01">
                        </div>
                        <div class="col-md-5">
                          <label class="guru-form-label">Nama Lengkap <span class="text-danger">*</span></label>
                          <input type="text" class="form-control" id="gp-nama" placeholder="Nama lengkap beserta gelar">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">NIP</label>
                          <input type="text" class="form-control" id="gp-nip" placeholder="18 digit NIP">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">NIK</label>
                          <input type="text" class="form-control" id="gp-nik" placeholder="16 digit NIK">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">NPWP</label>
                          <input type="text" class="form-control" id="gp-npwp">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">NUPTK</label>
                          <input type="text" class="form-control" id="gp-nuptk">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">No. Seri Karpeg</label>
                          <input type="text" class="form-control" id="gp-noSeriKarpeg">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">No. Karis / Karsu</label>
                          <input type="text" class="form-control" id="gp-noKarisKarsu">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Jenis Kelamin</label>
                          <select class="form-select" id="gp-jk">
                            <option value="">-- Pilih --</option>
                            <option value="Laki-laki">Laki-laki</option>
                            <option value="Perempuan">Perempuan</option>
                          </select>
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Tempat Lahir</label>
                          <input type="text" class="form-control" id="gp-tempatLahir">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Tanggal Lahir</label>
                          <input type="date" class="form-control" id="gp-tanggalLahir">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Agama</label>
                          <select class="form-select" id="gp-agama">${buildSelectOptions(AGAMA_OPTS, '')}</select>
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Kebangsaan</label>
                          <input type="text" class="form-control" id="gp-kebangsaan" value="Indonesia">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">Email</label>
                          <input type="text" class="form-control" id="gp-email">
                        </div>
                        <div class="col-md-4">
                          <label class="guru-form-label">No. HP / WhatsApp</label>
                          <input type="text" class="form-control" id="gp-noHp">
                        </div>
                      </div>

                      <div class="guru-sub-divider">Alamat Tempat Tinggal</div>
                      <div class="row g-2">
                        <div class="col-md-4"><label class="guru-form-label">Dusun</label><input type="text" class="form-control" id="gp-dusun"></div>
                        <div class="col-md-2"><label class="guru-form-label">RT</label><input type="text" class="form-control" id="gp-rt"></div>
                        <div class="col-md-2"><label class="guru-form-label">RW</label><input type="text" class="form-control" id="gp-rw"></div>
                        <div class="col-md-4"><label class="guru-form-label">Desa / Kelurahan</label><input type="text" class="form-control" id="gp-desa"></div>
                        <div class="col-md-6"><label class="guru-form-label">Kecamatan</label><input type="text" class="form-control" id="gp-kecamatan"></div>
                        <div class="col-md-6"><label class="guru-form-label">Kabupaten / Kota</label><input type="text" class="form-control" id="gp-kabupaten"></div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 2: KEPEGAWAIAN & PENGGAJIAN -->
                  <div class="tab-pane fade" id="gp-tab-kepegawaian">
                    <div class="guru-section-box">
                      <div class="guru-section-title"><i class="fas fa-user-tie"></i> Status Kepegawaian &amp; Penggajian</div>
                      <div class="row g-2">
                        <div class="col-md-4">
                          <label class="guru-form-label">Status Kepegawaian</label>
                          <select class="form-select" id="gp-status">
                            <option value="">-- Pilih --</option>
                            <option value="PNS">PNS</option>
                            <option value="PPPK">PPPK</option>
                            <option value="THL">THL</option>
                            <option value="Lainnya">Lainnya</option>
                          </select>
                        </div>
                        <div class="col-md-4 d-none" id="gp-wrap-statusLainnya">
                          <label class="guru-form-label">Keterangan Status Lainnya</label>
                          <input type="text" class="form-control" id="gp-statusLainnya" placeholder="Misal: GTT / Honorer">
                        </div>
                        <div class="col-md-8">
                          <label class="guru-form-label">Jabatan</label>
                          <input type="text" class="form-control" id="gp-jabatan" placeholder="Misal: Guru Ahli Muda / Kepala Sekolah">
                        </div>
                        <div class="col-md-4"><label class="guru-form-label">Pangkat</label><input type="text" class="form-control" id="gp-pangkat"></div>
                        <div class="col-md-4"><label class="guru-form-label">Golru</label><input type="text" class="form-control" id="gp-golru" placeholder="III/a atau IX"></div>
                        <div class="col-md-4"><label class="guru-form-label">TMT Pangkat Terakhir</label><input type="date" class="form-control" id="gp-tmtPangkat"></div>
                        <div class="col-md-4"><label class="guru-form-label">TMT Capeg</label><input type="date" class="form-control" id="gp-tmtCapeg"></div>
                        <div class="col-md-4"><label class="guru-form-label">TMT SK Berkala Terakhir</label><input type="date" class="form-control" id="gp-tmtSkBerkala"></div>
                        <div class="col-md-4"><label class="guru-form-label">Tahun Sertifikasi</label><input type="text" class="form-control" id="gp-tahunSertifikasi" placeholder="Misal: 2019"></div>
                      </div>

                      <div class="guru-sub-divider">Penggajian &amp; SK Terakhir</div>
                      <div class="row g-2">
                        <div class="col-md-4"><label class="guru-form-label">Digaji Menurut (PP/SK)</label><input type="text" class="form-control" id="gp-digajiMenurut"></div>
                        <div class="col-md-4"><label class="guru-form-label">Gaji Pokok</label><input type="text" class="form-control" id="gp-gajiPokok"></div>
                        <div class="col-md-4"><label class="guru-form-label">Besarnya Penghasilan</label><input type="text" class="form-control" id="gp-besarPenghasilan"></div>
                        <div class="col-md-4"><label class="guru-form-label">Tanggungan Keluarga</label><input type="text" class="form-control" id="gp-tanggunganKeluarga"></div>
                        <div class="col-md-8"><label class="guru-form-label">SK Terakhir Yang Dimiliki</label><input type="text" class="form-control" id="gp-skTerakhir"></div>
                      </div>

                      <div class="guru-sub-divider">Masa Kerja &amp; Batas Usia Pensiun (BUP 60 Tahun)</div>
                      <div class="row g-2">
                        <div class="col-md-3"><label class="guru-form-label">MK Golongan (Tahun)</label><input type="number" min="0" class="form-control" id="gp-mkGolonganTahun"></div>
                        <div class="col-md-3"><label class="guru-form-label">MK Golongan (Bulan)</label><input type="number" min="0" max="11" class="form-control" id="gp-mkGolonganBulan"></div>
                        <div class="col-md-3"><label class="guru-form-label">MK CPNS (Tahun)</label><input type="number" min="0" class="form-control" id="gp-mkCpnsTahun"></div>
                        <div class="col-md-3"><label class="guru-form-label">MK CPNS (Bulan)</label><input type="number" min="0" max="11" class="form-control" id="gp-mkCpnsBulan"></div>
                        <div class="col-md-3"><label class="guru-form-label">MK Keseluruhan (Tahun) <span class="badge bg-info text-dark">Auto</span></label><input type="text" class="form-control guru-auto-field" id="gp-mkKeseluruhanTahun" readonly></div>
                        <div class="col-md-3"><label class="guru-form-label">MK Keseluruhan (Bulan) <span class="badge bg-info text-dark">Auto</span></label><input type="text" class="form-control guru-auto-field" id="gp-mkKeseluruhanBulan" readonly></div>
                        <div class="col-md-3"><label class="guru-form-label">BUP (Bulan) <span class="badge bg-info text-dark">Auto</span></label><input type="text" class="form-control guru-auto-field" id="gp-bupBulan" readonly></div>
                        <div class="col-md-3"><label class="guru-form-label">BUP (Tahun) <span class="badge bg-info text-dark">Auto</span></label><input type="text" class="form-control guru-auto-field" id="gp-bupTahun" readonly></div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 3: RIWAYAT PENDIDIKAN -->
                  <div class="tab-pane fade" id="gp-tab-pendidikan">
                    <div class="guru-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="guru-section-title mb-0"><i class="fas fa-graduation-cap"></i> Riwayat Pendidikan</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuPendidikan()"><i class="fas fa-plus me-1"></i> Tambah Pendidikan</button>
                      </div>
                      <div id="gp-empty-pendidikan" class="dyn-empty-info">Belum ada riwayat pendidikan. Klik <b>Tambah Pendidikan</b> untuk menambahkan.</div>
                      <div id="gp-list-pendidikan"></div>
                    </div>
                  </div>

                  <!-- TAB 4: RIWAYAT KEPANGKATAN -->
                  <div class="tab-pane fade" id="gp-tab-pekerjaan">
                    <div class="guru-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="guru-section-title mb-0"><i class="fas fa-briefcase"></i> Riwayat Kepangkatan</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuPekerjaan()"><i class="fas fa-plus me-1"></i> Tambah Kepangkatan</button>
                      </div>
                      <div id="gp-empty-pekerjaan" class="dyn-empty-info">Belum ada riwayat kepangkatan. Klik <b>Tambah Kepangkatan</b> untuk menambahkan.</div>
                      <div id="gp-list-pekerjaan"></div>
                    </div>
                  </div>

                  <!-- TAB 5: RIWAYAT GAJI BERKALA (KGB) -->
                  <div class="tab-pane fade" id="gp-tab-kgb">
                    <div class="guru-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="guru-section-title mb-0"><i class="fas fa-money-bill-wave"></i> Riwayat Gaji Berkala (KGB)</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuKgb()"><i class="fas fa-plus me-1"></i> Tambah Gaji Berkala</button>
                      </div>
                      <div id="gp-empty-kgb" class="dyn-empty-info">Belum ada riwayat gaji berkala. Klik <b>Tambah Gaji Berkala</b> untuk menambahkan.</div>
                      <div id="gp-list-kgb"></div>
                    </div>
                  </div>

                  <!-- TAB 6: RIWAYAT JABATAN (+ MK OTOMATIS & RINGKASAN) -->
                  <div class="tab-pane fade" id="gp-tab-jabatan">
                    <div class="guru-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="guru-section-title mb-0"><i class="fas fa-sitemap"></i> Riwayat Jabatan (MK Jabatan Otomatis)</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuJabatan()"><i class="fas fa-plus me-1"></i> Tambah Jabatan</button>
                      </div>
                      <div id="gp-form-jabatan-ringkasan-wrap"></div>
                      <div id="gp-empty-jabatan" class="dyn-empty-info">Belum ada riwayat jabatan. Klik <b>Tambah Jabatan</b> untuk menambahkan.</div>
                      <div id="gp-list-jabatan"></div>
                    </div>
                  </div>

                  <!-- TAB 7: RIWAYAT MUTASI -->
                  <div class="tab-pane fade" id="gp-tab-mutasi">
                    <div class="guru-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="guru-section-title mb-0"><i class="fas fa-exchange-alt"></i> Riwayat Mutasi / Pindah Unit Kerja</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuMutasi()"><i class="fas fa-plus me-1"></i> Tambah Mutasi</button>
                      </div>
                      <div id="gp-empty-mutasi" class="dyn-empty-info">Belum ada riwayat mutasi. Klik <b>Tambah Mutasi</b> untuk menambahkan.</div>
                      <div id="gp-list-mutasi"></div>
                    </div>
                  </div>

                  <!-- TAB 8: RIWAYAT ANGKA KREDIT (PAK) -->
                  <div class="tab-pane fade" id="gp-tab-pak">
                    <div class="guru-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="guru-section-title mb-0"><i class="fas fa-calculator"></i> Riwayat Angka Kredit (PAK — PermenPANRB 1/2023)</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuPak()"><i class="fas fa-plus me-1"></i> Tambah PAK</button>
                      </div>
                      <div id="gp-empty-pak" class="dyn-empty-info">Belum ada riwayat Angka Kredit (PAK). Klik <b>Tambah PAK</b> untuk menambahkan.</div>
                      <div id="gp-list-pak"></div>
                      <div id="gp-form-pak-sim-wrap" class="mt-3"></div>
                    </div>
                  </div>

                  <!-- TAB 9: RIWAYAT PRESTASI -->
                  <div class="tab-pane fade" id="gp-tab-prestasi">
                    <div class="guru-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="guru-section-title mb-0"><i class="fas fa-trophy"></i> Riwayat Prestasi</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuPrestasi()"><i class="fas fa-plus me-1"></i> Tambah Prestasi</button>
                      </div>
                      <div id="gp-empty-prestasi" class="dyn-empty-info">Belum ada riwayat prestasi.</div>
                      <div id="gp-list-prestasi"></div>
                    </div>
                  </div>

                  <!-- TAB 10: RIWAYAT PENGHARGAAN -->
                  <div class="tab-pane fade" id="gp-tab-penghargaan">
                    <div class="guru-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="guru-section-title mb-0"><i class="fas fa-award"></i> Riwayat Penghargaan</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuPenghargaan()"><i class="fas fa-plus me-1"></i> Tambah Penghargaan</button>
                      </div>
                      <div id="gp-empty-penghargaan" class="dyn-empty-info">Belum ada riwayat penghargaan.</div>
                      <div id="gp-list-penghargaan"></div>
                    </div>
                  </div>

                  <!-- TAB 11: RIWAYAT HASIL KARYA -->
                  <div class="tab-pane fade" id="gp-tab-karya">
                    <div class="guru-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="guru-section-title mb-0"><i class="fas fa-book-open"></i> Riwayat Hasil Karya</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuKarya()"><i class="fas fa-plus me-1"></i> Tambah Hasil Karya</button>
                      </div>
                      <div id="gp-empty-karya" class="dyn-empty-info">Belum ada riwayat hasil karya.</div>
                      <div id="gp-list-karya"></div>
                    </div>
                  </div>

                  <!-- TAB 12: RIWAYAT DIKLAT -->
                  <div class="tab-pane fade" id="gp-tab-diklat">
                    <div class="guru-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="guru-section-title mb-0"><i class="fas fa-certificate"></i> Riwayat Diklat / Seminar / Workshop / Bimtek</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuDiklat()"><i class="fas fa-plus me-1"></i> Tambah Diklat</button>
                      </div>
                      <div id="gp-empty-diklat" class="dyn-empty-info">Belum ada riwayat diklat.</div>
                      <div id="gp-list-diklat"></div>
                    </div>
                  </div>

                  <!-- TAB 13: DATA KELUARGA -->
                  <div class="tab-pane fade" id="gp-tab-keluarga">
                    <div class="guru-section-box">
                      <div class="guru-section-title"><i class="fas fa-ring"></i> Data Suami / Istri</div>
                      <div class="row g-2">
                        <div class="col-md-4"><label class="guru-form-label">Nama Suami/Istri</label><input type="text" class="form-control" id="gp-namaPasangan"></div>
                        <div class="col-md-4"><label class="guru-form-label">Tempat Lahir Pasangan</label><input type="text" class="form-control" id="gp-tempatLahirPasangan"></div>
                        <div class="col-md-4"><label class="guru-form-label">Tgl Lahir Pasangan</label><input type="date" class="form-control" id="gp-tglLahirPasangan"></div>
                        <div class="col-md-4"><label class="guru-form-label">NIP / NIK Pasangan</label><input type="text" class="form-control" id="gp-nipNikPasangan"></div>
                        <div class="col-md-4"><label class="guru-form-label">Pekerjaan Pasangan</label><input type="text" class="form-control" id="gp-pekerjaanPasangan"></div>
                        <div class="col-md-4"><label class="guru-form-label">Tgl Perkawinan</label><input type="date" class="form-control" id="gp-tglPerkawinan"></div>
                        <div class="col-md-4"><label class="guru-form-label">Istri/Suami Ke</label><input type="text" class="form-control" id="gp-pasanganKe"></div>
                        <div class="col-md-8"><label class="guru-form-label">Penghasilan Pasangan</label><input type="text" class="form-control" id="gp-penghasilanPasangan"></div>
                      </div>

                      <div class="guru-sub-divider">Data Ayah Pegawai</div>
                      <div class="row g-2">
                        <div class="col-md-4"><label class="guru-form-label">NIK Ayah</label><input type="text" class="form-control" id="gp-nikAyah"></div>
                        <div class="col-md-4"><label class="guru-form-label">Nama Ayah</label><input type="text" class="form-control" id="gp-namaAyah"></div>
                        <div class="col-md-4"><label class="guru-form-label">Tempat Lahir Ayah</label><input type="text" class="form-control" id="gp-tempatLahirAyah"></div>
                        <div class="col-md-6"><label class="guru-form-label">Tgl Lahir Ayah</label><input type="date" class="form-control" id="gp-tglLahirAyah"></div>
                        <div class="col-md-6">
                          <label class="guru-form-label">Status Ayah</label>
                          <select class="form-select" id="gp-statusAyah">
                            <option value="">-- Pilih --</option>
                            <option value="Masih Hidup">Masih Hidup</option>
                            <option value="Meninggal">Meninggal</option>
                          </select>
                        </div>
                      </div>

                      <div class="guru-sub-divider">Data Ibu Pegawai</div>
                      <div class="row g-2">
                        <div class="col-md-4"><label class="guru-form-label">NIK Ibu</label><input type="text" class="form-control" id="gp-nikIbu"></div>
                        <div class="col-md-4"><label class="guru-form-label">Nama Ibu</label><input type="text" class="form-control" id="gp-namaIbu"></div>
                        <div class="col-md-4"><label class="guru-form-label">Tempat Lahir Ibu</label><input type="text" class="form-control" id="gp-tempatLahirIbu"></div>
                        <div class="col-md-6"><label class="guru-form-label">Tgl Lahir Ibu</label><input type="date" class="form-control" id="gp-tglLahirIbu"></div>
                        <div class="col-md-6">
                          <label class="guru-form-label">Status Ibu</label>
                          <select class="form-select" id="gp-statusIbu">
                            <option value="">-- Pilih --</option>
                            <option value="Masih Hidup">Masih Hidup</option>
                            <option value="Meninggal">Meninggal</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div class="guru-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="guru-section-title mb-0"><i class="fas fa-child"></i> Data Anak (12 Kolom Sinkron Profil)</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuAnak()"><i class="fas fa-plus me-1"></i> Tambah Anak</button>
                      </div>
                      <div id="gp-empty-anak" class="dyn-empty-info">Belum ada data anak.</div>
                      <div id="gp-list-anak"></div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="modal-footer bg-light d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div class="small text-muted">
                  <i class="fas fa-lightbulb text-warning me-1"></i>
                  Gunakan <b>Simpan Tab Ini</b> di bawah tiap tab untuk menyimpan tanpa menutup jendela, atau <b>Simpan Semua &amp; Tutup</b>.
                </div>
                <div class="d-flex gap-2">
                  <button type="button" class="btn btn-outline-secondary rounded-pill px-4" data-bs-dismiss="modal">Tutup</button>
                  <button type="button" class="btn btn-primary rounded-pill px-4 fw-bold" id="btnSimpanGuruPro" onclick="simpanDataGuruForm(event)">
                    <i class="fas fa-save me-1"></i> Simpan Semua &amp; Tutup
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;

    if (!document.getElementById('modalProfilGuruPro')) {
      wrapper.innerHTML += `
      <!-- 2. MODAL LIHAT PROFIL LENGKAP GURU -->
      <div class="modal fade guru-modal" id="modalProfilGuruPro" tabindex="-1">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold mb-0"><i class="fas fa-address-card me-2"></i>Profil Lengkap Guru</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body p-3 p-md-4" id="bodyProfilGuruPro"></div>
            <div class="modal-footer bg-light d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div class="d-flex flex-wrap gap-2">
                <button type="button" class="btn btn-primary rounded-pill px-3 fw-semibold" id="btnCetakDariProfil">
                  <i class="fas fa-print me-1"></i> Cetak A4
                </button>
                <button type="button" class="btn btn-danger rounded-pill px-3 fw-semibold" id="btnPdfDariProfil">
                  <i class="fas fa-file-pdf me-1"></i> Unduh PDF
                </button>
                <button type="button" class="btn btn-success rounded-pill px-3 fw-semibold" id="btnExcelDariProfil">
                  <i class="fas fa-file-excel me-1"></i> Unduh Excel
                </button>
              </div>
              <div class="d-flex flex-wrap gap-2">
                <button type="button" class="btn btn-warning rounded-pill px-4 fw-semibold" id="btnEditDariProfil">
                  <i class="fas fa-edit me-1"></i> Edit Data Ini
                </button>
                <button type="button" class="btn btn-secondary rounded-pill px-4" data-bs-dismiss="modal">Tutup</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      `;
    }

    if (!document.getElementById('modalImporGuruPro')) {
      wrapper.innerHTML += `
      <!-- 3. MODAL IMPOR EXCEL MULTI-SHEET -->
      <div class="modal fade guru-modal" id="modalImporGuruPro" tabindex="-1" data-bs-backdrop="static">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <div>
                <h5 class="modal-title fw-bold mb-0"><i class="fas fa-file-excel me-2"></i>Impor &amp; Pengajuan Perubahan Data Guru (12 Sheet)</h5>
                <div class="small" style="opacity:.85;">Kode Guru / NIP / NIK sama &rarr; Ajukan Perubahan &bull; Kode Guru, NIP, NIK baru &rarr; Tambah Data Baru</div>
              </div>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body p-3 p-md-4">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 p-3 rounded-3 bg-light border">
                <div class="small text-muted">
                  <i class="fas fa-file-download text-primary me-1"></i>
                  <b>Unduh Template Excel (12 Sheet Sinkron Profil):</b> pilih <b>Kosongan</b> untuk input guru baru, atau <b>Template + Data Guru</b> untuk ajukan perubahan data eksisting.
                </div>
                <div class="d-flex flex-wrap gap-2">
                  <button type="button" class="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold" onclick="downloadTemplateGuru('kosong')">
                    <i class="fas fa-file me-1"></i> Template Kosongan
                  </button>
                  <button type="button" class="btn btn-success btn-sm rounded-pill px-3 fw-semibold" onclick="downloadTemplateGuru('isi')">
                    <i class="fas fa-users me-1"></i> Template + Data Guru
                  </button>
                </div>
              </div>

              <label for="inputFileImporGuru" class="impor-dropzone d-block mb-3">
                <i class="fas fa-cloud-upload-alt fa-2x text-primary mb-2"></i>
                <div class="fw-bold">Klik untuk memilih file Excel (.xlsx)</div>
                <div class="small text-muted">Sistem otomatis mendeteksi data baru &amp; rincian perubahan berdasarkan Kode Guru, NIP, atau NIK.</div>
                <input type="file" id="inputFileImporGuru" accept=".xlsx,.xls" class="d-none">
              </label>

              <div class="form-check form-switch mb-2 d-none" id="impor-opt-wrap">
                <input class="form-check-input" type="checkbox" id="chkImporOverwriteEmpty" onchange="recalcPreviewImporGuru()">
                <label class="form-check-label small text-muted" for="chkImporOverwriteEmpty">
                  Izinkan sel kosong di Excel menghapus nilai lama (nonaktifkan jika hanya mengubah sebagian kolom)
                </label>
              </div>

              <div id="impor-guru-status" class="mb-2"></div>
              <div id="impor-guru-preview-wrap" class="d-none">
                <div class="table-responsive">
                  <table class="table table-sm table-bordered align-middle">
                    <thead class="table-light text-nowrap">
                      <tr>
                        <th class="text-center" style="width:38px;">
                          <input type="checkbox" class="form-check-input" id="chkPilihSemuaImporGuru" onchange="togglePilihSemuaImporGuru(this.checked)" checked>
                        </th>
                        <th style="width:42px;">No</th>
                        <th>Aksi &amp; Kecocokan</th>
                        <th>Kode</th>
                        <th>Nama Lengkap</th>
                        <th>NIP / NIK</th>
                        <th>Rincian Perubahan / Ringkasan</th>
                      </tr>
                    </thead>
                    <tbody id="body-preview-impor-guru"></tbody>
                  </table>
                </div>
              </div>
            </div>
            <div class="modal-footer bg-light">
              <button type="button" class="btn btn-outline-secondary rounded-pill px-4" data-bs-dismiss="modal">Tutup</button>
              <button type="button" class="btn btn-success rounded-pill px-4 fw-bold d-none" id="btnProsesImporGuru" onclick="prosesSimpanImporFirestore()">
                <i class="fas fa-database me-1"></i> Terapkan Impor
              </button>
            </div>
          </div>
        </div>
      </div>
      `;
    }

    document.body.appendChild(wrapper);
  }

  // ==========================================================================
  // 6. KARTU DINAMIS & KALKULASI OTOMATIS FORM
  // ==========================================================================
  function updateAutoFieldsInForm() {
    const tmtCapeg = getValGuru('gp-tmtCapeg');
    const mkCpnsThn = getValGuru('gp-mkCpnsTahun');
    const mkCpnsBln = getValGuru('gp-mkCpnsBulan');
    const tglLahir = getValGuru('gp-tanggalLahir');

    const hasMkInput = Boolean(tmtCapeg || mkCpnsThn || mkCpnsBln);
    const mk = hasMkInput ? hitungMasaKerjaKeseluruhan(tmtCapeg, mkCpnsThn, mkCpnsBln) : { tahun: '', bulan: '' };
    const bup = hitungBUPGuru(tglLahir);

    setValGuru('gp-mkKeseluruhanTahun', mk.tahun);
    setValGuru('gp-mkKeseluruhanBulan', mk.bulan);
    setValGuru('gp-bupBulan', bup.bulan);
    setValGuru('gp-bupTahun', bup.tahun);
  }

  function updateStatusLainnyaVisibility() {
    const st = getValGuru('gp-status');
    const wrap = qGuru('#gp-wrap-statusLainnya');
    if (wrap) wrap.classList.toggle('d-none', st !== 'Lainnya');
  }

  function refreshNomorDanBadge(containerId, emptyId, badgeId, labelPrefix) {
    const cont = qGuru(`#${containerId}`);
    const empty = qGuru(`#${emptyId}`);
    const badge = qGuru(`#${badgeId}`);
    if (!cont) return;
    const cards = cont.querySelectorAll('.dyn-item-card');
    cards.forEach((c, idx) => {
      const ttl = c.querySelector('.dyn-card-num');
      if (ttl) ttl.textContent = `${labelPrefix} #${idx + 1}`;
    });
    if (empty) empty.classList.toggle('d-none', cards.length > 0);
    if (badge) badge.textContent = cards.length;
  }

  function refreshSemuaBadgeForm() {
    refreshNomorDanBadge('gp-list-pendidikan', 'gp-empty-pendidikan', 'gp-badge-cnt-pendidikan', 'Pendidikan');
    refreshNomorDanBadge('gp-list-pekerjaan', 'gp-empty-pekerjaan', 'gp-badge-cnt-pekerjaan', 'Kepangkatan');
    refreshNomorDanBadge('gp-list-kgb', 'gp-empty-kgb', 'gp-badge-cnt-kgb', 'Gaji Berkala');
    refreshNomorDanBadge('gp-list-jabatan', 'gp-empty-jabatan', 'gp-badge-cnt-jabatan', 'Jabatan');
    refreshNomorDanBadge('gp-list-mutasi', 'gp-empty-mutasi', 'gp-badge-cnt-mutasi', 'Mutasi');
    refreshNomorDanBadge('gp-list-pak', 'gp-empty-pak', 'gp-badge-cnt-pak', 'PAK');
    refreshNomorDanBadge('gp-list-prestasi', 'gp-empty-prestasi', 'gp-badge-cnt-prestasi', 'Prestasi');
    refreshNomorDanBadge('gp-list-penghargaan', 'gp-empty-penghargaan', 'gp-badge-cnt-penghargaan', 'Penghargaan');
    refreshNomorDanBadge('gp-list-karya', 'gp-empty-karya', 'gp-badge-cnt-karya', 'Karya');
    refreshNomorDanBadge('gp-list-diklat', 'gp-empty-diklat', 'gp-badge-cnt-diklat', 'Diklat');
    refreshNomorDanBadge('gp-list-anak', 'gp-empty-anak', 'gp-badge-cnt-anak', 'Anak');
  }

  function hapusKartuDinamis(btn) {
    const card = btn.closest('.dyn-item-card');
    if (!card) return;
    const parentId = card.parentElement ? card.parentElement.id : '';
    card.remove();
    refreshSemuaBadgeForm();
    if (parentId === 'gp-list-jabatan') hitungUlangMkJabatanDiForm();
    if (parentId === 'gp-list-pak') refreshSimulasiPakDiForm();
  }

  // --- 3. PENDIDIKAN ---
  function tambahKartuPendidikan(data = {}) {
    const cont = qGuru('#gp-list-pendidikan');
    if (!cont) return;
    const div = document.createElement('div');
    div.className = 'dyn-item-card';
    div.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <strong class="small text-primary dyn-card-num">Pendidikan</strong>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="hapusKartuDinamisGuru(this)"><i class="fas fa-times"></i></button>
      </div>
      <div class="row g-2">
        <div class="col-md-3"><label class="guru-form-label">Tingkat Pendidikan</label><select class="form-select form-select-sm f-tingkat">${buildSelectOptions(TINGKAT_PENDIDIKAN_OPTS, data.tingkat)}</select></div>
        <div class="col-md-4"><label class="guru-form-label">Jurusan</label><input type="text" class="form-control form-control-sm f-jurusan" value="${escHtml(data.jurusan)}"></div>
        <div class="col-md-5"><label class="guru-form-label">Nama Perguruan Tinggi/Sekolah</label><input type="text" class="form-control form-control-sm f-namaSekolah" value="${escHtml(data.namaSekolah)}"></div>
        <div class="col-md-2"><label class="guru-form-label">Tahun Mulai</label><input type="text" class="form-control form-control-sm f-tahunMulai" value="${escHtml(data.tahunMulai)}"></div>
        <div class="col-md-2"><label class="guru-form-label">Tahun Lulus</label><input type="text" class="form-control form-control-sm f-tahunLulus" value="${escHtml(data.tahunLulus)}"></div>
        <div class="col-md-4"><label class="guru-form-label">No. Ijazah</label><input type="text" class="form-control form-control-sm f-noIjazah" value="${escHtml(data.noIjazah)}"></div>
        <div class="col-md-4"><label class="guru-form-label">Tempat</label><input type="text" class="form-control form-control-sm f-tempat" value="${escHtml(data.tempat)}"></div>
        <div class="col-md-4"><label class="guru-form-label">Pejabat Penandatangan</label><input type="text" class="form-control form-control-sm f-pejabat" value="${escHtml(data.pejabat)}"></div>
        <div class="col-md-4"><label class="guru-form-label">Gelar Depan</label><input type="text" class="form-control form-control-sm f-gelarDepan" value="${escHtml(data.gelarDepan)}"></div>
        <div class="col-md-4"><label class="guru-form-label">Gelar Belakang</label><input type="text" class="form-control form-control-sm f-gelarBelakang" value="${escHtml(data.gelarBelakang)}"></div>
      </div>`;
    cont.appendChild(div);
    refreshSemuaBadgeForm();
  }

  function ambilPendidikanDariForm() {
    const out = [];
    qaGuru('#gp-list-pendidikan .dyn-item-card').forEach(c => {
      const obj = {
        tingkat: str(c.querySelector('.f-tingkat')?.value),
        jurusan: str(c.querySelector('.f-jurusan')?.value),
        namaSekolah: str(c.querySelector('.f-namaSekolah')?.value),
        tahunMulai: str(c.querySelector('.f-tahunMulai')?.value),
        tahunLulus: str(c.querySelector('.f-tahunLulus')?.value),
        noIjazah: str(c.querySelector('.f-noIjazah')?.value),
        tempat: str(c.querySelector('.f-tempat')?.value),
        pejabat: str(c.querySelector('.f-pejabat')?.value),
        gelarDepan: str(c.querySelector('.f-gelarDepan')?.value),
        gelarBelakang: str(c.querySelector('.f-gelarBelakang')?.value)
      };
      if (Object.values(obj).some(Boolean)) out.push(obj);
    });
    return out;
  }

  // --- 4. KEPANGKATAN (ADAPTIF PNS / PPPK / THL / LAINNYA) ---
  function tambahKartuPekerjaan(data = {}) {
    const cont = qGuru('#gp-list-pekerjaan');
    if (!cont) return;
    const statusUtama = getValGuru('gp-status');
    const skema = inferKategoriGolongan(data.golongan, data.skema || data.kategori, statusUtama);
    const div = document.createElement('div');
    div.className = 'dyn-item-card accent-indigo';
    div.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <strong class="small text-primary dyn-card-num">Kepangkatan</strong>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="hapusKartuDinamisGuru(this)"><i class="fas fa-times"></i></button>
      </div>
      <div class="row g-2">
        <div class="col-md-2"><label class="guru-form-label">Skema</label><select class="form-select form-select-sm f-skema">${buildSelectOptions(STATUS_KEPEGAWAIAN_OPTS, skema)}</select></div>
        <div class="col-md-3"><label class="guru-form-label">Gol / Ruang</label><div class="wrap-f-golongan">${renderGolonganControlHtml(skema, data.golongan)}</div></div>
        <div class="col-md-3"><label class="guru-form-label">Pangkat</label><input type="text" class="form-control form-control-sm f-pangkat" value="${escHtml(data.pangkat || getPangkatDariGol(skema, data.golongan))}"></div>
        <div class="col-md-2"><label class="guru-form-label">TMT Gol Mulai</label><input type="date" class="form-control form-control-sm f-tmtMulai" value="${escHtml(data.tmtMulai)}"></div>
        <div class="col-md-2"><label class="guru-form-label">TMT Gol Selesai</label><input type="date" class="form-control form-control-sm f-tmtSelesai" value="${escHtml(data.tmtSelesai)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Gaji Pokok</label><input type="text" class="form-control form-control-sm f-gajiPokok" value="${escHtml(data.gajiPokok)}"></div>
        <div class="col-md-2"><label class="guru-form-label">MK (Thn)</label><input type="number" min="0" class="form-control form-control-sm f-mkTahun" value="${escHtml(data.mkTahun)}"></div>
        <div class="col-md-2"><label class="guru-form-label">MK (Bln)</label><input type="number" min="0" max="11" class="form-control form-control-sm f-mkBulan" value="${escHtml(data.mkBulan)}"></div>
        <div class="col-md-5"><label class="guru-form-label">Pejabat yang Mengangkat</label><input type="text" class="form-control form-control-sm f-pejabat" value="${escHtml(data.pejabat)}"></div>
        <div class="col-md-4"><label class="guru-form-label">No. SK</label><input type="text" class="form-control form-control-sm f-noSk" value="${escHtml(data.noSk)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Tanggal SK</label><input type="date" class="form-control form-control-sm f-tglSk" value="${escHtml(data.tglSk)}"></div>
        <div class="col-md-5"><label class="guru-form-label">Unit Kerja</label><input type="text" class="form-control form-control-sm f-unitKerja" value="${escHtml(data.unitKerja)}"></div>
        <div class="col-md-12"><label class="guru-form-label">Keterangan</label><input type="text" class="form-control form-control-sm f-keterangan" value="${escHtml(data.keterangan)}"></div>
      </div>`;

    const selSkema = div.querySelector('.f-skema');
    const wrapGol = div.querySelector('.wrap-f-golongan');
    const inpPkt = div.querySelector('.f-pangkat');

    const bindGolListener = () => {
      const elGol = wrapGol.querySelector('.f-golongan');
      if (!elGol) return;
      elGol.addEventListener('change', () => {
        const autoPkt = getPangkatDariGol(selSkema.value, elGol.value);
        if (autoPkt) inpPkt.value = autoPkt;
      });
    };
    bindGolListener();

    selSkema.addEventListener('change', () => {
      wrapGol.innerHTML = renderGolonganControlHtml(selSkema.value, '');
      inpPkt.value = '';
      bindGolListener();
    });

    cont.appendChild(div);
    refreshSemuaBadgeForm();
  }

  function ambilPekerjaanDariForm() {
    const out = [];
    qaGuru('#gp-list-pekerjaan .dyn-item-card').forEach(c => {
      const skema = str(c.querySelector('.f-skema')?.value);
      const obj = {
        skema,
        kategori: skema,
        golongan: str(c.querySelector('.f-golongan')?.value),
        pangkat: str(c.querySelector('.f-pangkat')?.value),
        tmtMulai: str(c.querySelector('.f-tmtMulai')?.value),
        tmtSelesai: str(c.querySelector('.f-tmtSelesai')?.value),
        gajiPokok: str(c.querySelector('.f-gajiPokok')?.value),
        mkTahun: str(c.querySelector('.f-mkTahun')?.value),
        mkBulan: str(c.querySelector('.f-mkBulan')?.value),
        pejabat: str(c.querySelector('.f-pejabat')?.value),
        noSk: str(c.querySelector('.f-noSk')?.value),
        tglSk: str(c.querySelector('.f-tglSk')?.value),
        unitKerja: str(c.querySelector('.f-unitKerja')?.value),
        keterangan: str(c.querySelector('.f-keterangan')?.value)
      };
      if (obj.golongan || obj.pangkat || obj.noSk || obj.tmtMulai || obj.unitKerja || obj.gajiPokok) out.push(obj);
    });
    return out;
  }

  // --- 5. GAJI BERKALA (KGB) (ADAPTIF PNS / PPPK / THL / LAINNYA) ---
  function tambahKartuKgb(data = {}) {
    const cont = qGuru('#gp-list-kgb');
    if (!cont) return;
    const statusUtama = getValGuru('gp-status');
    const skema = inferKategoriGolongan(data.golongan, data.skema, statusUtama);
    const div = document.createElement('div');
    div.className = 'dyn-item-card accent-emerald';
    div.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <strong class="small text-primary dyn-card-num">Gaji Berkala</strong>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="hapusKartuDinamisGuru(this)"><i class="fas fa-times"></i></button>
      </div>
      <div class="row g-2">
        <div class="col-md-2"><label class="guru-form-label">Skema</label><select class="form-select form-select-sm f-skema">${buildSelectOptions(STATUS_KEPEGAWAIAN_OPTS, skema)}</select></div>
        <div class="col-md-3"><label class="guru-form-label">Gol / Ruang</label><div class="wrap-f-golongan">${renderGolonganControlHtml(skema, data.golongan)}</div></div>
        <div class="col-md-4"><label class="guru-form-label">No. SK</label><input type="text" class="form-control form-control-sm f-noSk" value="${escHtml(data.noSk)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Tgl SK</label><input type="date" class="form-control form-control-sm f-tglSk" value="${escHtml(data.tglSk)}"></div>
        <div class="col-md-3"><label class="guru-form-label">TMT SK</label><input type="date" class="form-control form-control-sm f-tmtSk" value="${escHtml(data.tmtSk)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Gaji Pokok</label><input type="text" class="form-control form-control-sm f-gajiPokok" value="${escHtml(data.gajiPokok)}"></div>
        <div class="col-md-3"><label class="guru-form-label">MK (Thn)</label><input type="number" min="0" class="form-control form-control-sm f-mkTahun" value="${escHtml(data.mkTahun)}"></div>
        <div class="col-md-3"><label class="guru-form-label">MK (Bln)</label><input type="number" min="0" max="11" class="form-control form-control-sm f-mkBulan" value="${escHtml(data.mkBulan)}"></div>
      </div>`;
    const selSkema = div.querySelector('.f-skema');
    const wrapGol = div.querySelector('.wrap-f-golongan');
    selSkema.addEventListener('change', () => {
      wrapGol.innerHTML = renderGolonganControlHtml(selSkema.value, '');
    });
    cont.appendChild(div);
    refreshSemuaBadgeForm();
  }

  function ambilKgbDariForm() {
    const out = [];
    qaGuru('#gp-list-kgb .dyn-item-card').forEach(c => {
      const obj = {
        skema: str(c.querySelector('.f-skema')?.value),
        golongan: str(c.querySelector('.f-golongan')?.value),
        noSk: str(c.querySelector('.f-noSk')?.value),
        tglSk: str(c.querySelector('.f-tglSk')?.value),
        tmtSk: str(c.querySelector('.f-tmtSk')?.value),
        gajiPokok: str(c.querySelector('.f-gajiPokok')?.value),
        mkTahun: str(c.querySelector('.f-mkTahun')?.value),
        mkBulan: str(c.querySelector('.f-mkBulan')?.value)
      };
      if (obj.golongan || obj.noSk || obj.tmtSk || obj.gajiPokok) out.push(obj);
    });
    return out;
  }

  // --- 6. RIWAYAT JABATAN (+ AUTO MK JABATAN & RINGKASAN IDENTIK PROFIL) ---
  function hitungUlangMkJabatanDiForm() {
    const cards = qaGuru('#gp-list-jabatan .dyn-item-card');
    const rows = cards.map(c => ({
      card: c,
      jabatan: str(c.querySelector('.f-jabatan')?.value),
      tmtJabatan: str(c.querySelector('.f-tmtJabatan')?.value)
    }));
    const arr = rows.map(r => ({ jabatan: r.jabatan, tmtJabatan: r.tmtJabatan, mkTahun: '', mkBulan: '' }));
    hitungUlangMkRiwayatJabatan(arr);
    rows.forEach((r, i) => {
      const inpT = r.card.querySelector('.f-mkTahun');
      const inpB = r.card.querySelector('.f-mkBulan');
      if (inpT) inpT.value = arr[i].mkTahun;
      if (inpB) inpB.value = arr[i].mkBulan;
    });
    const wrap = qGuru('#gp-form-jabatan-ringkasan-wrap');
    if (wrap) {
      wrap.innerHTML = renderPanelRingkasanJabatanGuru(arr, 'form-jabatan-ringkasan');
    }
  }

  function tambahKartuJabatan(data = {}) {
    const cont = qGuru('#gp-list-jabatan');
    if (!cont) return;
    const div = document.createElement('div');
    div.className = 'dyn-item-card accent-cyan';
    div.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <strong class="small text-primary dyn-card-num">Jabatan</strong>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="hapusKartuDinamisGuru(this)"><i class="fas fa-times"></i></button>
      </div>
      <div class="row g-2">
        <div class="col-md-4"><label class="guru-form-label">Jabatan</label><input type="text" class="form-control form-control-sm f-jabatan" value="${escHtml(data.jabatan)}" placeholder="Misal: Guru Ahli Muda"></div>
        <div class="col-md-2"><label class="guru-form-label">TMT Jabatan</label><input type="date" class="form-control form-control-sm f-tmtJabatan" value="${escHtml(data.tmtJabatan)}"></div>
        <div class="col-md-2"><label class="guru-form-label">Tanggal SK</label><input type="date" class="form-control form-control-sm f-tglSk" value="${escHtml(data.tglSk)}"></div>
        <div class="col-md-4"><label class="guru-form-label">No. SK</label><input type="text" class="form-control form-control-sm f-noSk" value="${escHtml(data.noSk)}"></div>
        <div class="col-md-3"><label class="guru-form-label">MK Jabatan (Thn) <span class="badge bg-info text-dark">Auto</span></label><input type="text" class="form-control form-control-sm guru-auto-field f-mkTahun" value="${escHtml(data.mkTahun)}" readonly></div>
        <div class="col-md-3"><label class="guru-form-label">MK Jabatan (Bln) <span class="badge bg-info text-dark">Auto</span></label><input type="text" class="form-control form-control-sm guru-auto-field f-mkBulan" value="${escHtml(data.mkBulan)}" readonly></div>
      </div>`;
    div.querySelector('.f-tmtJabatan').addEventListener('change', hitungUlangMkJabatanDiForm);
    div.querySelector('.f-jabatan').addEventListener('input', hitungUlangMkJabatanDiForm);
    cont.appendChild(div);
    refreshSemuaBadgeForm();
    hitungUlangMkJabatanDiForm();
  }

  function ambilJabatanDariForm() {
    const out = [];
    qaGuru('#gp-list-jabatan .dyn-item-card').forEach(c => {
      const obj = {
        jabatan: str(c.querySelector('.f-jabatan')?.value),
        tmtJabatan: str(c.querySelector('.f-tmtJabatan')?.value),
        tglSk: str(c.querySelector('.f-tglSk')?.value),
        noSk: str(c.querySelector('.f-noSk')?.value),
        mkTahun: str(c.querySelector('.f-mkTahun')?.value),
        mkBulan: str(c.querySelector('.f-mkBulan')?.value)
      };
      if (obj.jabatan || obj.tmtJabatan || obj.noSk) out.push(obj);
    });
    return hitungUlangMkRiwayatJabatan(out);
  }

  // --- 7. RIWAYAT MUTASI ---
  function tambahKartuMutasi(data = {}) {
    const cont = qGuru('#gp-list-mutasi');
    if (!cont) return;
    const div = document.createElement('div');
    div.className = 'dyn-item-card accent-teal';
    div.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <strong class="small text-primary dyn-card-num">Mutasi</strong>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="hapusKartuDinamisGuru(this)"><i class="fas fa-times"></i></button>
      </div>
      <div class="row g-2">
        <div class="col-md-4"><label class="guru-form-label">Unit Kerja Asal</label><input type="text" class="form-control form-control-sm f-unitKerjaAsal" value="${escHtml(data.unitKerjaAsal)}"></div>
        <div class="col-md-4"><label class="guru-form-label">Unit Kerja Baru</label><input type="text" class="form-control form-control-sm f-unitKerjaBaru" value="${escHtml(data.unitKerjaBaru)}"></div>
        <div class="col-md-2"><label class="guru-form-label">TMT Mutasi</label><input type="date" class="form-control form-control-sm f-tmtMutasi" value="${escHtml(data.tmtMutasi)}"></div>
        <div class="col-md-2"><label class="guru-form-label">Tgl SK</label><input type="date" class="form-control form-control-sm f-tglSk" value="${escHtml(data.tglSk)}"></div>
        <div class="col-md-4"><label class="guru-form-label">No. SK</label><input type="text" class="form-control form-control-sm f-noSk" value="${escHtml(data.noSk)}"></div>
        <div class="col-md-4"><label class="guru-form-label">Pejabat Penandatangan SK</label><input type="text" class="form-control form-control-sm f-pejabat" value="${escHtml(data.pejabat)}"></div>
        <div class="col-md-4"><label class="guru-form-label">Keterangan</label><input type="text" class="form-control form-control-sm f-keterangan" value="${escHtml(data.keterangan)}"></div>
      </div>`;
    cont.appendChild(div);
    refreshSemuaBadgeForm();
  }

  function ambilMutasiDariForm() {
    const out = [];
    qaGuru('#gp-list-mutasi .dyn-item-card').forEach(c => {
      const obj = {
        unitKerjaAsal: str(c.querySelector('.f-unitKerjaAsal')?.value),
        unitKerjaBaru: str(c.querySelector('.f-unitKerjaBaru')?.value),
        tmtMutasi: str(c.querySelector('.f-tmtMutasi')?.value),
        tglSk: str(c.querySelector('.f-tglSk')?.value),
        noSk: str(c.querySelector('.f-noSk')?.value),
        pejabat: str(c.querySelector('.f-pejabat')?.value),
        keterangan: str(c.querySelector('.f-keterangan')?.value)
      };
      if (Object.values(obj).some(Boolean)) out.push(obj);
    });
    return out;
  }

  // --- 8. RIWAYAT ANGKA KREDIT (PAK) ---
  function tambahKartuPak(data = {}) {
    const cont = qGuru('#gp-list-pak');
    if (!cont) return;
    const calc = hitungNilaiPakBaris(data.golongan, data.periodePak, data.predikat);
    const div = document.createElement('div');
    div.className = 'dyn-item-card accent-violet';
    div.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <strong class="small text-primary dyn-card-num">PAK</strong>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="hapusKartuDinamisGuru(this)"><i class="fas fa-times"></i></button>
      </div>
      <div class="row g-2">
        <div class="col-md-2"><label class="guru-form-label">Golongan (PNS)</label><select class="form-select form-select-sm f-golongan">${buildSelectOptions(GOLONGAN_PNS_OPTS, data.golongan)}</select></div>
        <div class="col-md-3"><label class="guru-form-label">Jabatan Guru <span class="badge bg-info text-dark">Auto</span></label><input type="text" class="form-control form-control-sm guru-auto-field f-jabatan" value="${escHtml(calc.jabatan || data.jabatan)}" readonly></div>
        <div class="col-md-2"><label class="guru-form-label">Tahun PAK</label><input type="text" class="form-control form-control-sm f-tahunPak" value="${escHtml(data.tahunPak)}" placeholder="2025"></div>
        <div class="col-md-2"><label class="guru-form-label">Periode PAK</label><select class="form-select form-select-sm f-periodePak">${buildSelectOptions(PERIODE_PAK_OPTS, data.periodePak)}</select></div>
        <div class="col-md-3"><label class="guru-form-label">Predikat</label><select class="form-select form-select-sm f-predikat">${buildSelectOptions(PREDIKAT_PAK_OPTS, data.predikat)}</select></div>
        <div class="col-md-2"><label class="guru-form-label">Nilai PAK <span class="badge bg-info text-dark">Auto</span></label><input type="text" class="form-control form-control-sm guru-auto-field f-nilaiPak" value="${escHtml(calc.nilai || data.nilaiPak)}" readonly></div>
        <div class="col-md-2"><label class="guru-form-label">Total Kumulatif PAK</label><input type="text" class="form-control form-control-sm f-totalKumulatif" value="${escHtml(data.totalKumulatif)}" placeholder="Misal: 75.5"></div>
        <div class="col-md-2"><label class="guru-form-label">Tgl PAK</label><input type="date" class="form-control form-control-sm f-tglPak" value="${escHtml(data.tglPak)}"></div>
        <div class="col-md-3"><label class="guru-form-label">No. SK PAK</label><input type="text" class="form-control form-control-sm f-noSkPak" value="${escHtml(data.noSkPak)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Keterangan</label><input type="text" class="form-control form-control-sm f-keterangan" value="${escHtml(data.keterangan)}"></div>
      </div>`;

    const recalc = () => {
      const g = div.querySelector('.f-golongan').value;
      const per = div.querySelector('.f-periodePak').value;
      const pred = div.querySelector('.f-predikat').value;
      const res = hitungNilaiPakBaris(g, per, pred);
      div.querySelector('.f-jabatan').value = res.jabatan;
      div.querySelector('.f-nilaiPak').value = res.nilai;
      refreshSimulasiPakDiForm();
    };
    div.querySelector('.f-golongan').addEventListener('change', recalc);
    div.querySelector('.f-periodePak').addEventListener('change', recalc);
    div.querySelector('.f-predikat').addEventListener('change', recalc);
    div.querySelector('.f-tahunPak').addEventListener('input', refreshSimulasiPakDiForm);
    div.querySelector('.f-totalKumulatif').addEventListener('input', refreshSimulasiPakDiForm);

    cont.appendChild(div);
    refreshSemuaBadgeForm();
    refreshSimulasiPakDiForm();
  }

  function ambilPakDariForm() {
    const out = [];
    qaGuru('#gp-list-pak .dyn-item-card').forEach(c => {
      const obj = {
        golongan: str(c.querySelector('.f-golongan')?.value),
        jabatan: str(c.querySelector('.f-jabatan')?.value),
        tahunPak: str(c.querySelector('.f-tahunPak')?.value),
        periodePak: str(c.querySelector('.f-periodePak')?.value),
        predikat: str(c.querySelector('.f-predikat')?.value),
        nilaiPak: str(c.querySelector('.f-nilaiPak')?.value),
        totalKumulatif: str(c.querySelector('.f-totalKumulatif')?.value),
        tglPak: str(c.querySelector('.f-tglPak')?.value),
        noSkPak: str(c.querySelector('.f-noSkPak')?.value),
        keterangan: str(c.querySelector('.f-keterangan')?.value)
      };
      if (obj.golongan || obj.tahunPak || obj.noSkPak || obj.totalKumulatif) out.push(obj);
    });
    return out;
  }

  // --- 9. PRESTASI ---
  function tambahKartuPrestasi(data = {}) {
    const cont = qGuru('#gp-list-prestasi');
    if (!cont) return;
    const div = document.createElement('div');
    div.className = 'dyn-item-card accent-amber';
    div.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <strong class="small text-primary dyn-card-num">Prestasi</strong>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="hapusKartuDinamisGuru(this)"><i class="fas fa-times"></i></button>
      </div>
      <div class="row g-2">
        <div class="col-md-2"><label class="guru-form-label">Tahun</label><input type="text" class="form-control form-control-sm f-tahun" value="${escHtml(data.tahun)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Jenis Prestasi</label><input type="text" class="form-control form-control-sm f-jenis" value="${escHtml(data.jenis)}"></div>
        <div class="col-md-4"><label class="guru-form-label">Nama Prestasi</label><input type="text" class="form-control form-control-sm f-nama" value="${escHtml(data.nama)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Tingkat</label><select class="form-select form-select-sm f-tingkat">${buildSelectOptions(TINGKAT_PRESTASI_OPTS, data.tingkat)}</select></div>
        <div class="col-md-3"><label class="guru-form-label">Juara</label><input type="text" class="form-control form-control-sm f-juara" value="${escHtml(data.juara)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Tanggal Sertifikat</label><input type="date" class="form-control form-control-sm f-tglSertifikat" value="${escHtml(data.tglSertifikat)}"></div>
        <div class="col-md-3"><label class="guru-form-label">No. Sertifikat</label><input type="text" class="form-control form-control-sm f-noSertifikat" value="${escHtml(data.noSertifikat)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Keterangan</label><input type="text" class="form-control form-control-sm f-keterangan" value="${escHtml(data.keterangan)}"></div>
      </div>`;
    cont.appendChild(div);
    refreshSemuaBadgeForm();
  }

  function ambilPrestasiDariForm() {
    const out = [];
    qaGuru('#gp-list-prestasi .dyn-item-card').forEach(c => {
      const obj = {
        tahun: str(c.querySelector('.f-tahun')?.value),
        jenis: str(c.querySelector('.f-jenis')?.value),
        nama: str(c.querySelector('.f-nama')?.value),
        tingkat: str(c.querySelector('.f-tingkat')?.value),
        juara: str(c.querySelector('.f-juara')?.value),
        tglSertifikat: str(c.querySelector('.f-tglSertifikat')?.value),
        noSertifikat: str(c.querySelector('.f-noSertifikat')?.value),
        keterangan: str(c.querySelector('.f-keterangan')?.value)
      };
      if (Object.values(obj).some(Boolean)) out.push(obj);
    });
    return out;
  }

  // --- 10. PENGHARGAAN ---
  function tambahKartuPenghargaan(data = {}) {
    const cont = qGuru('#gp-list-penghargaan');
    if (!cont) return;
    const div = document.createElement('div');
    div.className = 'dyn-item-card accent-rose';
    div.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <strong class="small text-primary dyn-card-num">Penghargaan</strong>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="hapusKartuDinamisGuru(this)"><i class="fas fa-times"></i></button>
      </div>
      <div class="row g-2">
        <div class="col-md-2"><label class="guru-form-label">Tahun</label><input type="text" class="form-control form-control-sm f-tahun" value="${escHtml(data.tahun)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Jenis Penghargaan</label><input type="text" class="form-control form-control-sm f-jenis" value="${escHtml(data.jenis)}"></div>
        <div class="col-md-4"><label class="guru-form-label">Nama Penghargaan</label><input type="text" class="form-control form-control-sm f-nama" value="${escHtml(data.nama)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Tingkat</label><select class="form-select form-select-sm f-tingkat">${buildSelectOptions(TINGKAT_PRESTASI_OPTS, data.tingkat)}</select></div>
        <div class="col-md-3"><label class="guru-form-label">Juara/Predikat</label><input type="text" class="form-control form-control-sm f-juara" value="${escHtml(data.juara)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Tanggal Sertifikat</label><input type="date" class="form-control form-control-sm f-tglSertifikat" value="${escHtml(data.tglSertifikat)}"></div>
        <div class="col-md-3"><label class="guru-form-label">No. Sertifikat</label><input type="text" class="form-control form-control-sm f-noSertifikat" value="${escHtml(data.noSertifikat)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Keterangan</label><input type="text" class="form-control form-control-sm f-keterangan" value="${escHtml(data.keterangan)}"></div>
      </div>`;
    cont.appendChild(div);
    refreshSemuaBadgeForm();
  }

  function ambilPenghargaanDariForm() {
    const out = [];
    qaGuru('#gp-list-penghargaan .dyn-item-card').forEach(c => {
      const obj = {
        tahun: str(c.querySelector('.f-tahun')?.value),
        jenis: str(c.querySelector('.f-jenis')?.value),
        nama: str(c.querySelector('.f-nama')?.value),
        tingkat: str(c.querySelector('.f-tingkat')?.value),
        juara: str(c.querySelector('.f-juara')?.value),
        tglSertifikat: str(c.querySelector('.f-tglSertifikat')?.value),
        noSertifikat: str(c.querySelector('.f-noSertifikat')?.value),
        keterangan: str(c.querySelector('.f-keterangan')?.value)
      };
      if (Object.values(obj).some(Boolean)) out.push(obj);
    });
    return out;
  }

  function tambahKartuKarya(data = {}) {
    const cont = qGuru('#gp-list-karya');
    if (!cont) return;
    const isBelum = str(data.statusPublikasi) === 'Belum Dipublikasikan';
    const div = document.createElement('div');
    div.className = 'dyn-item-card accent-violet';
    div.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <strong class="small text-primary dyn-card-num">Karya</strong>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="hapusKartuDinamisGuru(this)"><i class="fas fa-times"></i></button>
      </div>
      <div class="row g-2">
        <div class="col-md-5"><label class="guru-form-label">Nama Hasil Karya</label><input type="text" class="form-control form-control-sm f-nama" value="${escHtml(data.nama)}"></div>
        <div class="col-md-2"><label class="guru-form-label">Tahun</label><input type="text" class="form-control form-control-sm f-tahun" value="${escHtml(data.tahun)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Status Publikasi</label><select class="form-select form-select-sm f-statusPublikasi">${buildSelectOptions(STATUS_PUBLIKASI_OPTS, data.statusPublikasi)}</select></div>
        <div class="col-md-2"><label class="guru-form-label">Tgl Publikasi</label><input type="date" class="form-control form-control-sm f-tglPublikasi" value="${isBelum ? '' : escHtml(data.tglPublikasi)}" ${isBelum ? 'disabled' : ''}></div>
      </div>`;

    const selStatus = div.querySelector('.f-statusPublikasi');
    const inpTgl = div.querySelector('.f-tglPublikasi');
    if (selStatus && inpTgl) {
      selStatus.addEventListener('change', () => {
        const belum = selStatus.value === 'Belum Dipublikasikan';
        if (belum) inpTgl.value = '';
        inpTgl.disabled = belum;
      });
    }

    cont.appendChild(div);
    refreshSemuaBadgeForm();
  }

  function ambilKaryaDariForm() {
    const out = [];
    qaGuru('#gp-list-karya .dyn-item-card').forEach(c => {
      const statusPublikasi = str(c.querySelector('.f-statusPublikasi')?.value);
      const obj = {
        nama: str(c.querySelector('.f-nama')?.value),
        tahun: str(c.querySelector('.f-tahun')?.value),
        statusPublikasi,
        tglPublikasi: statusPublikasi === 'Belum Dipublikasikan'
          ? ''
          : str(c.querySelector('.f-tglPublikasi')?.value)
      };
      if (Object.values(obj).some(Boolean)) out.push(obj);
    });
    return out;
  }

  // --- 12. DIKLAT ---
  function tambahKartuDiklat(data = {}) {
    const cont = qGuru('#gp-list-diklat');
    if (!cont) return;
    const div = document.createElement('div');
    div.className = 'dyn-item-card accent-teal';
    div.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <strong class="small text-primary dyn-card-num">Diklat</strong>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="hapusKartuDinamisGuru(this)"><i class="fas fa-times"></i></button>
      </div>
      <div class="row g-2">
        <div class="col-md-5"><label class="guru-form-label">Nama Diklat/Seminar/Workshop/Bimtek</label><input type="text" class="form-control form-control-sm f-nama" value="${escHtml(data.nama)}"></div>
        <div class="col-md-2"><label class="guru-form-label">Lama (JP)</label><input type="text" class="form-control form-control-sm f-lamaJp" value="${escHtml(data.lamaJp)}"></div>
        <div class="col-md-2"><label class="guru-form-label">Tgl Pelaksanaan</label><input type="date" class="form-control form-control-sm f-tglPelaksanaan" value="${escHtml(data.tglPelaksanaan)}"></div>
        <div class="col-md-3"><label class="guru-form-label">No. Sertifikat</label><input type="text" class="form-control form-control-sm f-noSertifikat" value="${escHtml(data.noSertifikat)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Tgl Sertifikat</label><input type="date" class="form-control form-control-sm f-tglSertifikat" value="${escHtml(data.tglSertifikat)}"></div>
        <div class="col-md-5"><label class="guru-form-label">Penyelenggara</label><input type="text" class="form-control form-control-sm f-penyelenggara" value="${escHtml(data.penyelenggara)}"></div>
        <div class="col-md-4"><label class="guru-form-label">Keterangan</label><input type="text" class="form-control form-control-sm f-keterangan" value="${escHtml(data.keterangan)}"></div>
      </div>`;
    cont.appendChild(div);
    refreshSemuaBadgeForm();
  }

  function ambilDiklatDariForm() {
    const out = [];
    qaGuru('#gp-list-diklat .dyn-item-card').forEach(c => {
      const obj = {
        nama: str(c.querySelector('.f-nama')?.value),
        lamaJp: str(c.querySelector('.f-lamaJp')?.value),
        tglPelaksanaan: str(c.querySelector('.f-tglPelaksanaan')?.value),
        noSertifikat: str(c.querySelector('.f-noSertifikat')?.value),
        tglSertifikat: str(c.querySelector('.f-tglSertifikat')?.value),
        penyelenggara: str(c.querySelector('.f-penyelenggara')?.value),
        keterangan: str(c.querySelector('.f-keterangan')?.value)
      };
      if (Object.values(obj).some(Boolean)) out.push(obj);
    });
    return out;
  }

  // --- 13. DATA ANAK (12 KOLOM RESMI SINKRON MODUL PROFIL PRO v2.3) ---
  function tambahKartuAnak(data = {}) {
    const cont = qGuru('#gp-list-anak');
    if (!cont) return;
    const isAngkat = str(data.statusAnak).includes('(aa)');
    const div = document.createElement('div');
    div.className = 'dyn-item-card accent-emerald';
    div.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <strong class="small text-primary dyn-card-num">Anak</strong>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" onclick="hapusKartuDinamisGuru(this)"><i class="fas fa-times"></i></button>
      </div>
      <div class="row g-2">
        <div class="col-md-4"><label class="guru-form-label">Nama Anak</label><input type="text" class="form-control form-control-sm f-nama" value="${escHtml(data.nama)}"></div>
        <div class="col-md-4"><label class="guru-form-label">NIK Anak</label><input type="text" class="form-control form-control-sm f-nik" value="${escHtml(data.nik)}"></div>
        <div class="col-md-4"><label class="guru-form-label">Tempat Lahir</label><input type="text" class="form-control form-control-sm f-tempatLahir" value="${escHtml(data.tempatLahir)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Tgl Lahir</label><input type="date" class="form-control form-control-sm f-tglLahir" value="${escHtml(data.tglLahir)}"></div>
        <div class="col-md-3"><label class="guru-form-label">Status Anak</label><select class="form-select form-select-sm f-statusAnak">${buildSelectOptions(STATUS_ANAK_OPTS, data.statusAnak)}</select></div>
        <div class="col-md-3"><label class="guru-form-label">Dari Istri/Suami Ke</label><input type="text" class="form-control form-control-sm f-dariPasanganKe" value="${escHtml(data.dariPasanganKe)}" placeholder="Misal: 1"></div>
        <div class="col-md-3"><label class="guru-form-label">Jenis Kelamin</label><select class="form-select form-select-sm f-jk">${buildSelectOptions(JK_OPTS, normJk(data.jk))}</select></div>
        <div class="col-md-3"><label class="guru-form-label">Tunjangan</label><select class="form-select form-select-sm f-tunjangan">${buildSelectOptions(TUNJANGAN_ANAK_OPTS, normTunjanganAnak(data.tunjangan))}</select></div>
        <div class="col-md-3"><label class="guru-form-label">Status Kawin</label><select class="form-select form-select-sm f-statusKawin">${buildSelectOptions(STATUS_KAWIN_ANAK_OPTS, data.statusKawin)}</select></div>
        <div class="col-md-3"><label class="guru-form-label">Status Bekerja</label><select class="form-select form-select-sm f-statusBekerja">${buildSelectOptions(STATUS_BEKERJA_ANAK_OPTS, data.statusBekerja)}</select></div>
        <div class="col-md-3"><label class="guru-form-label">Status Sekolah/Kuliah</label><select class="form-select form-select-sm f-statusSekolah">${buildSelectOptions(STATUS_SEKOLAH_ANAK_OPTS, data.statusSekolah)}</select></div>
        <div class="col-md-12"><label class="guru-form-label">Petugas Pengadilan Khusus (aa)</label><input type="text" class="form-control form-control-sm f-petugasPengadilan" value="${escHtml(data.petugasPengadilan)}" placeholder="${isAngkat ? 'No. Penetapan / Petugas Pengadilan' : 'Diisi khusus jika Anak Angkat (aa)'}"></div>
      </div>`;

    const selStatusAnak = div.querySelector('.f-statusAnak');
    const inpPengadilan = div.querySelector('.f-petugasPengadilan');
    if (selStatusAnak && inpPengadilan) {
      selStatusAnak.addEventListener('change', () => {
        inpPengadilan.placeholder = selStatusAnak.value.includes('(aa)')
          ? 'No. Penetapan / Petugas Pengadilan'
          : 'Diisi khusus jika Anak Angkat (aa)';
      });
    }

    cont.appendChild(div);
    refreshSemuaBadgeForm();
  }

  function ambilDaftarAnakDariForm() {
    const out = [];
    qaGuru('#gp-list-anak .dyn-item-card').forEach(c => {
      const obj = {
        nama: str(c.querySelector('.f-nama')?.value),
        nik: str(c.querySelector('.f-nik')?.value),
        tempatLahir: str(c.querySelector('.f-tempatLahir')?.value),
        tglLahir: str(c.querySelector('.f-tglLahir')?.value),
        statusAnak: str(c.querySelector('.f-statusAnak')?.value),
        dariPasanganKe: str(c.querySelector('.f-dariPasanganKe')?.value),
        jk: normJk(c.querySelector('.f-jk')?.value),
        tunjangan: normTunjanganAnak(c.querySelector('.f-tunjangan')?.value),
        statusKawin: str(c.querySelector('.f-statusKawin')?.value),
        statusBekerja: str(c.querySelector('.f-statusBekerja')?.value),
        statusSekolah: str(c.querySelector('.f-statusSekolah')?.value),
        petugasPengadilan: str(c.querySelector('.f-petugasPengadilan')?.value)
      };
      if (Object.values(obj).some(Boolean)) out.push(obj);
    });
    return out;
  }

  function bindModalEvents() {
    ['gp-tmtCapeg', 'gp-mkCpnsTahun', 'gp-mkCpnsBulan', 'gp-tanggalLahir'].forEach(id => {
      const el = qGuru(`#${id}`);
      if (el && !el.dataset.bound) {
        el.dataset.bound = '1';
        el.addEventListener('change', updateAutoFieldsInForm);
        el.addEventListener('input', updateAutoFieldsInForm);
      }
    });

    const stEl = qGuru('#gp-status');
    if (stEl && !stEl.dataset.bound) {
      stEl.dataset.bound = '1';
      stEl.addEventListener('change', updateStatusLainnyaVisibility);
    }

    const fotoInput = qGuru('#gp-foto-input');
    if (fotoInput && !fotoInput.dataset.bound) {
      fotoInput.dataset.bound = '1';
      fotoInput.addEventListener('change', async e => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const dataUrl = await compressImageTo3x4DataUrl(file);
          setFotoPreviewGuru(dataUrl);
        } catch (err) {
          alert(err.message || 'Gagal memproses foto.');
        } finally {
          e.target.value = '';
        }
      });
    }

    const imporInput = document.getElementById('inputFileImporGuru');
    if (imporInput && !imporInput.dataset.bound) {
      imporInput.dataset.bound = '1';
      imporInput.addEventListener('change', handleFileImporSelected);
    }

    pasangTombolSimpanPerTab();
  }

  function pasangTombolSimpanPerTab() {
    const modal = getModalGuruEl();
    if (!modal) return;

    const panes = modal.querySelectorAll('.tab-content > .tab-pane');
    panes.forEach((pane, idx) => {
      if (pane.querySelector('.guru-tab-savebar')) return;

      const paneId = pane.id || `gp-tab-${idx + 1}`;
      const navBtn = modal.querySelector(`#gp-form-tabs button[data-bs-target="#${paneId}"]`);
      let tabLabel = `Tab ${idx + 1}`;
      if (navBtn) {
        const clone = navBtn.cloneNode(true);
        clone.querySelectorAll('.tab-count-badge, i').forEach(el => el.remove());
        const cleaned = clone.textContent.replace(/\s+/g, ' ').trim();
        if (cleaned) tabLabel = cleaned;
      }

      const bar = document.createElement('div');
      bar.className = 'guru-tab-savebar';
      bar.innerHTML = `
        <span class="guru-tab-save-status" data-tab-status="${escHtml(paneId)}">
          <i class="fas fa-info-circle"></i> Simpan perubahan <strong>${escHtml(tabLabel)}</strong> tanpa menutup jendela
        </span>
        <button type="button" class="btn btn-success btn-sm rounded-pill px-3 fw-semibold shadow-sm btn-simpan-tab-guru">
          <i class="fas fa-save me-1"></i> Simpan Tab Ini
        </button>
      `;

      const btnTab = bar.querySelector('.btn-simpan-tab-guru');
      if (btnTab) {
        btnTab.addEventListener('click', () => simpanTabAktifGuru(paneId, tabLabel, btnTab));
      }

      pane.appendChild(bar);
    });
  }

  function resetStatusSimpanPerTab() {
    const modal = getModalGuruEl();
    if (!modal) return;
    modal.querySelectorAll('.guru-tab-save-status').forEach(el => {
      const paneId = el.getAttribute('data-tab-status') || '';
      const navBtn = paneId ? modal.querySelector(`#gp-form-tabs button[data-bs-target="#${paneId}"]`) : null;
      let tabLabel = 'tab ini';
      if (navBtn) {
        const clone = navBtn.cloneNode(true);
        clone.querySelectorAll('.tab-count-badge, i').forEach(x => x.remove());
        const cleaned = clone.textContent.replace(/\s+/g, ' ').trim();
        if (cleaned) tabLabel = cleaned;
      }
      el.classList.remove('saved');
      el.innerHTML = `<i class="fas fa-info-circle"></i> Simpan perubahan <strong>${escHtml(tabLabel)}</strong> tanpa menutup jendela`;
    });
  }

  async function simpanTabAktifGuru(paneId, tabLabel, btnEl) {
    return simpanDataGuruForm(null, {
      keepOpen: true,
      paneId,
      tabLabel,
      triggerBtn: btnEl
    });
  }

  function initGuruProUI() {
    injectStyles();
    upgradePageGuruUI();
    injectModals();
    bindModalEvents();
  }

  // ==========================================================================
  // 7. SINKRON AKUN USERS & LOAD DATA GURU FIRESTORE
  // ==========================================================================
  async function sinkronAkunGuru(nipBaru, nama, nipLama) {
    try {
      const db = getDB();
      const usersCol = db.collection('users');
      const uBaru = str(nipBaru);
      const uLama = str(nipLama);
      if (!uBaru) return;

      if (uLama && uLama !== uBaru) {
        const oldSnap = await usersCol.where('username', '==', uLama).get();
        const batch = db.batch();
        oldSnap.forEach(doc => {
          batch.update(doc.ref, { username: uBaru, nama: str(nama), updatedAt: new Date().toISOString() });
        });
        if (!oldSnap.empty) await batch.commit();
      }

      const existSnap = await usersCol.where('username', '==', uBaru).limit(1).get();
      if (existSnap.empty) {
        await usersCol.add({
          username: uBaru,
          password: uBaru,
          nama: str(nama),
          role: 'guru',
          createdAt: new Date().toISOString()
        });
      } else {
        await existSnap.docs[0].ref.update({
          nama: str(nama),
          updatedAt: new Date().toISOString()
        });
      }
    } catch (err) {
      console.warn('[Modul Guru] Sinkron akun dilewati:', err.message);
    }
  }

  async function loadDataGuru() {
    initGuruProUI();
    const tbody = document.getElementById('body-tabel-guru');
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="13" class="text-center py-4 text-muted"><i class="fas fa-spinner fa-spin me-2"></i>Memuat data guru dari Cloud Firestore...</td></tr>`;
    }

    try {
      const snap = await getCol().get();
      const rows = [];
      snap.forEach(doc => rows.push(normalisasiDocGuru(doc.data(), doc.id)));

      rows.sort((a, b) => {
        const ka = str(a.kodeGuru);
        const kb = str(b.kodeGuru);
        if (ka && kb) return ka.localeCompare(kb, 'id', { numeric: true });
        if (ka) return -1;
        if (kb) return 1;
        return str(a.nama).localeCompare(str(b.nama), 'id');
      });

      dataGuruList = rows;
      global.dataGuruCache = rows;

      // Update Statistik
      let cntPns = 0, cntPppk = 0, cntLain = 0;
      rows.forEach(g => {
        const st = str(g.status).toUpperCase();
        if (st.includes('PNS') && !st.includes('CPNS')) cntPns++;
        else if (st.includes('PPPK') || st.includes('P3K')) cntPppk++;
        else cntLain++;
      });
      const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      setTxt('stat-guru-total', rows.length);
      setTxt('stat-guru-pns', cntPns);
      setTxt('stat-guru-pppk', cntPppk);
      setTxt('stat-guru-lain', cntLain);

      if (dtGuru && global.jQuery && global.jQuery.fn.DataTable && global.jQuery.fn.DataTable.isDataTable('#tabelGuru')) {
        dtGuru.destroy();
        dtGuru = null;
      }

      if (tbody) {
        if (!rows.length) {
          tbody.innerHTML = `<tr><td colspan="13" class="text-center py-4 text-muted">Belum ada data guru. Klik <b>Tambah Guru</b> atau <b>Impor Excel</b>.</td></tr>`;
        } else {
          tbody.innerHTML = rows.map((g, i) => `
            <tr>
              <td>${i + 1}</td>
              <td><span class="kode-guru-pill">${escHtml(g.kodeGuru || '-')}</span></td>
              <td class="fw-semibold">${escHtml(g.nama || '-')}</td>
              <td>${escHtml(g.nip || '-')}</td>
              <td>${escHtml(g.nik || '-')}</td>
              <td>${escHtml(g.pangkat || '-')}</td>
              <td>${escHtml(g.golru || '-')}</td>
              <td>${escHtml(formatTanggalIndo(g.tmtPangkat))}</td>
              <td>${escHtml(g.jabatan || '-')}</td>
              <td>${escHtml(g.email || '-')}</td>
              <td>${escHtml(g.noHp || '-')}</td>
              <td>${renderStatusBadge(g.status)}</td>
              <td class="text-center">
                <div class="d-inline-flex gap-1">
                  <button type="button" class="guru-aksi-btn guru-btn-view" title="Lihat Profil" onclick="lihatProfilGuru('${escHtml(g.id)}')"><i class="fas fa-eye"></i></button>
                  <button type="button" class="guru-aksi-btn guru-btn-print" title="Cetak Profil A4" onclick="cetakProfilGuru('${escHtml(g.id)}')"><i class="fas fa-print"></i></button>
                  <button type="button" class="guru-aksi-btn guru-btn-edit" title="Edit Data" onclick="editGuru('${escHtml(g.id)}')"><i class="fas fa-edit"></i></button>
                  <button type="button" class="guru-aksi-btn guru-btn-del" title="Hapus Data" onclick="hapusGuru('${escHtml(g.id)}')"><i class="fas fa-trash"></i></button>
                </div>
              </td>
            </tr>
          `).join('');
        }
      }

      if (rows.length && global.jQuery && global.jQuery.fn && global.jQuery.fn.DataTable) {
        dtGuru = global.jQuery('#tabelGuru').DataTable({
          pageLength: 25,
          lengthMenu: [[10, 25, 50, 100, -1], [10, 25, 50, 100, 'Semua']],
          language: {
            search: 'Cari:',
            lengthMenu: 'Tampilkan _MENU_ data',
            info: 'Menampilkan _START_ - _END_ dari _TOTAL_ guru',
            zeroRecords: 'Data guru tidak ditemukan',
            paginate: { next: 'Lanjut', previous: 'Kembali' }
          }
        });
      }
    } catch (err) {
      console.error('[Modul Guru] Gagal memuat:', err);
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan="13" class="text-center text-danger py-4">Gagal memuat data guru: ${escHtml(err.message)}</td></tr>`;
      }
    }
  }

  // ==========================================================================
  // 8. CRUD FORM TAMBAH / EDIT / HAPUS GURU
  // ==========================================================================
  function resetFormGuru() {
    const form = qGuru('#formGuruPro');
    if (form) form.reset();

    // Bersihkan opsi custom select sementara dari sesi edit sebelumnya
    qaGuru('select option[data-custom-opt="1"]').forEach(o => o.remove());

    setValGuru('gp-doc-id', '');
    setValGuru('gp-nip-lama', '');
    setValGuru('gp-kebangsaan', 'Indonesia');
    setFotoPreviewGuru('');

    ['gp-list-pendidikan', 'gp-list-pekerjaan', 'gp-list-kgb', 'gp-list-jabatan',
      'gp-list-mutasi', 'gp-list-pak', 'gp-list-prestasi', 'gp-list-penghargaan',
      'gp-list-karya', 'gp-list-diklat', 'gp-list-anak'].forEach(id => {
      const el = qGuru(`#${id}`);
      if (el) el.innerHTML = '';
    });

    updateStatusLainnyaVisibility();
    updateAutoFieldsInForm();
    refreshSemuaBadgeForm();
    hitungUlangMkJabatanDiForm();
    refreshSimulasiPakDiForm();
    resetStatusSimpanPerTab();

    const firstTab = qGuru('#gp-form-tabs button[data-bs-target="#gp-tab-identitas"]');
    if (firstTab && global.bootstrap) global.bootstrap.Tab.getOrCreateInstance(firstTab).show();
  }

  async function bukaModalGuru(docId) {
    initGuruProUI();
    resetFormGuru();

    const targetId = (typeof docId === 'string' && docId.trim()) ? docId.trim() : '';
    const titleEl = qGuru('#modalGuruProTitle');

    if (!targetId) {
      if (titleEl) titleEl.innerHTML = '<i class="fas fa-user-plus me-2"></i>Tambah Data Guru Baru';
      showModalById('modalGuruPro');
      return;
    }

    // Ambil data terbaru langsung dari Firestore (fallback ke cache lokal jika offline)
    let g = dataGuruList.find(x => x.id === targetId) || null;
    try {
      const freshSnap = await getCol().doc(targetId).get();
      if (freshSnap && freshSnap.exists) {
        g = normalisasiDocGuru(freshSnap.data(), freshSnap.id);
        const idxCache = dataGuruList.findIndex(x => x.id === targetId);
        if (idxCache >= 0) dataGuruList[idxCache] = g;
      }
    } catch (err) {
      console.warn('[Modul Guru] Gagal memuat dokumen terbaru, memakai cache:', err.message);
    }

    if (!g) {
      alert('Data guru tidak ditemukan.');
      return;
    }

    if (titleEl) titleEl.innerHTML = `<i class="fas fa-user-edit me-2"></i>Edit Data Guru: ${escHtml(g.nama)}`;

    setValGuru('gp-doc-id', g.id);
    setValGuru('gp-nip-lama', g.nip);
    setFotoPreviewGuru(g.foto);

    // Tab 1: Identitas & Alamat
    setValGuru('gp-kodeGuru', g.kodeGuru);
    setValGuru('gp-nama', g.nama);
    setValGuru('gp-nip', g.nip);
    setValGuru('gp-nik', g.nik);
    setValGuru('gp-npwp', g.npwp);
    setValGuru('gp-nuptk', g.nuptk);
    setValGuru('gp-noSeriKarpeg', g.noSeriKarpeg);
    setValGuru('gp-noKarisKarsu', g.noKarisKarsu);
    setValGuru('gp-jk', g.jk);
    setValGuru('gp-tempatLahir', g.tempatLahir);
    setValGuru('gp-tanggalLahir', g.tanggalLahir);
    setValGuru('gp-agama', g.agama);
    setValGuru('gp-kebangsaan', g.kebangsaan || 'Indonesia');
    setValGuru('gp-email', g.email);
    setValGuru('gp-noHp', g.noHp);
    setValGuru('gp-dusun', g.dusun);
    setValGuru('gp-rt', g.rt);
    setValGuru('gp-rw', g.rw);
    setValGuru('gp-desa', g.desa);
    setValGuru('gp-kecamatan', g.kecamatan);
    setValGuru('gp-kabupaten', g.kabupaten);

    // Tab 2: Kepegawaian & Penggajian
    const stUpper = str(g.status).toUpperCase();
    const stStd = ['PNS', 'PPPK', 'THL'].find(s => s === stUpper) || '';
    setValGuru('gp-status', stStd || (g.status ? 'Lainnya' : ''));
    setValGuru('gp-statusLainnya', stStd ? '' : g.status);
    setValGuru('gp-jabatan', g.jabatan);
    setValGuru('gp-pangkat', g.pangkat);
    setValGuru('gp-golru', g.golru);
    setValGuru('gp-tmtPangkat', g.tmtPangkat);
    setValGuru('gp-tmtCapeg', g.tmtCapeg);
    setValGuru('gp-tmtSkBerkala', g.tmtSkBerkala);
    setValGuru('gp-tahunSertifikasi', g.tahunSertifikasi);
    setValGuru('gp-digajiMenurut', g.digajiMenurut);
    setValGuru('gp-gajiPokok', g.gajiPokok);
    setValGuru('gp-besarPenghasilan', g.besarPenghasilan);
    setValGuru('gp-tanggunganKeluarga', g.tanggunganKeluarga);
    setValGuru('gp-skTerakhir', g.skTerakhir);
    setValGuru('gp-mkGolonganTahun', g.mkGolonganTahun);
    setValGuru('gp-mkGolonganBulan', g.mkGolonganBulan);
    setValGuru('gp-mkCpnsTahun', g.mkCpnsTahun);
    setValGuru('gp-mkCpnsBulan', g.mkCpnsBulan);

    // Tab 3 - 12: Riwayat
    (g.riwayatPendidikan || []).forEach(r => tambahKartuPendidikan(r));
    (g.riwayatPekerjaan || []).forEach(r => tambahKartuPekerjaan(r));
    (g.riwayatGajiBerkala || []).forEach(r => tambahKartuKgb(r));
    (g.riwayatJabatan || []).forEach(r => tambahKartuJabatan(r));
    (g.riwayatMutasi || []).forEach(r => tambahKartuMutasi(r));
    (g.riwayatPak || []).forEach(r => tambahKartuPak(r));
    (g.riwayatPrestasi || []).forEach(r => tambahKartuPrestasi(r));
    (g.riwayatPenghargaan || []).forEach(r => tambahKartuPenghargaan(r));
    (g.riwayatHasilKarya || []).forEach(r => tambahKartuKarya(r));
    (g.riwayatDiklat || []).forEach(r => tambahKartuDiklat(r));

    // Tab 13: Keluarga
    setValGuru('gp-namaPasangan', g.namaPasangan);
    setValGuru('gp-tempatLahirPasangan', g.tempatLahirPasangan);
    setValGuru('gp-tglLahirPasangan', g.tglLahirPasangan);
    setValGuru('gp-nipNikPasangan', g.nipNikPasangan);
    setValGuru('gp-pekerjaanPasangan', g.pekerjaanPasangan);
    setValGuru('gp-tglPerkawinan', g.tglPerkawinan);
    setValGuru('gp-pasanganKe', g.pasanganKe);
    setValGuru('gp-penghasilanPasangan', g.penghasilanPasangan);
    setValGuru('gp-nikAyah', g.nikAyah);
    setValGuru('gp-namaAyah', g.namaAyah);
    setValGuru('gp-tempatLahirAyah', g.tempatLahirAyah);
    setValGuru('gp-tglLahirAyah', g.tglLahirAyah);
    setValGuru('gp-statusAyah', g.statusAyah);
    setValGuru('gp-nikIbu', g.nikIbu);
    setValGuru('gp-namaIbu', g.namaIbu);
    setValGuru('gp-tempatLahirIbu', g.tempatLahirIbu);
    setValGuru('gp-tglLahirIbu', g.tglLahirIbu);
    setValGuru('gp-statusIbu', g.statusIbu);
    (g.dataAnak || []).forEach(a => tambahKartuAnak(a));

    updateStatusLainnyaVisibility();
    updateAutoFieldsInForm();
    refreshSemuaBadgeForm();
    hitungUlangMkJabatanDiForm();
    refreshSimulasiPakDiForm();
    showModalById('modalGuruPro');
  }

  function editGuru(idOrIndex) {
    if (typeof idOrIndex === 'number' && dataGuruList[idOrIndex]) {
      bukaModalGuru(dataGuruList[idOrIndex].id);
      return;
    }
    bukaModalGuru(String(idOrIndex));
  }

  async function simpanDataGuruForm(e, opts = {}) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (isSavingGuru) return false;

    const keepOpen = Boolean(opts && opts.keepOpen);
    const paneId = str(opts && opts.paneId);
    const tabLabel = str(opts && opts.tabLabel) || 'Data Guru';
    const activeBtn = (opts && opts.triggerBtn) || qGuru('#btnSimpanGuruPro');
    const oldBtnHtml = activeBtn ? activeBtn.innerHTML : '';

    const docId = getValGuru('gp-doc-id');
    const nipLama = getValGuru('gp-nip-lama');
    const nama = getValGuru('gp-nama');

    if (!nama) {
      const firstTab = qGuru('#gp-form-tabs button[data-bs-target="#gp-tab-identitas"]');
      if (firstTab && global.bootstrap) global.bootstrap.Tab.getOrCreateInstance(firstTab).show();
      const namaEl = qGuru('#gp-nama');
      if (namaEl) setTimeout(() => namaEl.focus(), 180);
      if (global.Swal) {
        global.Swal.fire({
          icon: 'warning',
          title: 'Nama Lengkap Wajib Diisi',
          text: keepOpen && !docId
            ? 'Untuk guru baru, isi Nama Lengkap pada Tab 1 (Identitas) terlebih dahulu sebelum menyimpan.'
            : 'Nama lengkap guru tidak boleh kosong.'
        });
      } else {
        alert('Nama lengkap guru wajib diisi.');
      }
      return false;
    }

    const statusSel = getValGuru('gp-status');
    const statusFinal = statusSel === 'Lainnya' ? (getValGuru('gp-statusLainnya') || 'Lainnya') : statusSel;

    const fullPayload = bangunPayloadFirestoreGuru({
      kodeGuru: getValGuru('gp-kodeGuru'),
      nama,
      nip: getValGuru('gp-nip'),
      nik: getValGuru('gp-nik'),
      npwp: getValGuru('gp-npwp'),
      nuptk: getValGuru('gp-nuptk'),
      noSeriKarpeg: getValGuru('gp-noSeriKarpeg'),
      noKarisKarsu: getValGuru('gp-noKarisKarsu'),
      jk: getValGuru('gp-jk'),
      tempatLahir: getValGuru('gp-tempatLahir'),
      tanggalLahir: getValGuru('gp-tanggalLahir'),
      agama: getValGuru('gp-agama'),
      kebangsaan: getValGuru('gp-kebangsaan') || 'Indonesia',
      email: getValGuru('gp-email'),
      noHp: getValGuru('gp-noHp'),
      dusun: getValGuru('gp-dusun'),
      rt: getValGuru('gp-rt'),
      rw: getValGuru('gp-rw'),
      desa: getValGuru('gp-desa'),
      kecamatan: getValGuru('gp-kecamatan'),
      kabupaten: getValGuru('gp-kabupaten'),
      foto: getValGuru('gp-foto-data'),

      status: statusFinal,
      jabatan: getValGuru('gp-jabatan'),
      pangkat: getValGuru('gp-pangkat'),
      golru: getValGuru('gp-golru'),
      tmtPangkat: getValGuru('gp-tmtPangkat'),
      tmtCapeg: getValGuru('gp-tmtCapeg'),
      tmtSkBerkala: getValGuru('gp-tmtSkBerkala'),
      tahunSertifikasi: getValGuru('gp-tahunSertifikasi'),
      digajiMenurut: getValGuru('gp-digajiMenurut'),
      gajiPokok: getValGuru('gp-gajiPokok'),
      besarPenghasilan: getValGuru('gp-besarPenghasilan'),
      tanggunganKeluarga: getValGuru('gp-tanggunganKeluarga'),
      skTerakhir: getValGuru('gp-skTerakhir'),
      mkGolonganTahun: getValGuru('gp-mkGolonganTahun'),
      mkGolonganBulan: getValGuru('gp-mkGolonganBulan'),
      mkCpnsTahun: getValGuru('gp-mkCpnsTahun'),
      mkCpnsBulan: getValGuru('gp-mkCpnsBulan'),

      riwayatPendidikan: ambilPendidikanDariForm(),
      riwayatPekerjaan: ambilPekerjaanDariForm(),
      riwayatGajiBerkala: ambilKgbDariForm(),
      riwayatJabatan: ambilJabatanDariForm(),
      riwayatMutasi: ambilMutasiDariForm(),
      riwayatPak: ambilPakDariForm(),
      riwayatPrestasi: ambilPrestasiDariForm(),
      riwayatPenghargaan: ambilPenghargaanDariForm(),
      riwayatHasilKarya: ambilKaryaDariForm(),
      riwayatDiklat: ambilDiklatDariForm(),

      namaPasangan: getValGuru('gp-namaPasangan'),
      tempatLahirPasangan: getValGuru('gp-tempatLahirPasangan'),
      tglLahirPasangan: getValGuru('gp-tglLahirPasangan'),
      nipNikPasangan: getValGuru('gp-nipNikPasangan'),
      pekerjaanPasangan: getValGuru('gp-pekerjaanPasangan'),
      tglPerkawinan: getValGuru('gp-tglPerkawinan'),
      pasanganKe: getValGuru('gp-pasanganKe'),
      penghasilanPasangan: getValGuru('gp-penghasilanPasangan'),
      nikAyah: getValGuru('gp-nikAyah'),
      namaAyah: getValGuru('gp-namaAyah'),
      tempatLahirAyah: getValGuru('gp-tempatLahirAyah'),
      tglLahirAyah: getValGuru('gp-tglLahirAyah'),
      statusAyah: getValGuru('gp-statusAyah'),
      nikIbu: getValGuru('gp-nikIbu'),
      namaIbu: getValGuru('gp-namaIbu'),
      tempatLahirIbu: getValGuru('gp-tempatLahirIbu'),
      tglLahirIbu: getValGuru('gp-tglLahirIbu'),
      statusIbu: getValGuru('gp-statusIbu'),
      dataAnak: ambilDaftarAnakDariForm()
    });

    isSavingGuru = true;
    if (activeBtn) {
      activeBtn.disabled = true;
      activeBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Menyimpan...';
    }

    try {
      let savedDocId = docId;
      let perluSinkronAkun = false;

      if (savedDocId) {
        const dataToSave = (keepOpen && paneId)
          ? bangunPayloadPerTabGuru(paneId, fullPayload)
          : fullPayload;
        await getCol().doc(savedDocId).set(dataToSave, { merge: true });
        perluSinkronAkun = !keepOpen || !paneId || paneId === 'gp-tab-identitas' || paneId === 'tab-g-identitas';
      } else {
        fullPayload.createdAt = new Date().toISOString();
        const docRef = await getCol().add(fullPayload);
        savedDocId = docRef.id;
        perluSinkronAkun = true;
        setValGuru('gp-doc-id', savedDocId);
      }

      if (perluSinkronAkun) {
        await sinkronAkunGuru(fullPayload.nip, fullPayload.nama, nipLama);
        setValGuru('gp-nip-lama', fullPayload.nip);
        const titleEl = qGuru('#modalGuruProTitle');
        if (titleEl) titleEl.innerHTML = `<i class="fas fa-user-edit me-2"></i>Edit Data Guru: ${escHtml(fullPayload.nama)}`;
      }

      await loadDataGuru();
      if (typeof global.refreshProfilSaya === 'function') {
        try { global.refreshProfilSaya(); } catch (_) {}
      }

      if (keepOpen) {
        const jam = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const statusEl = paneId ? qGuru(`[data-tab-status="${paneId}"]`) : null;
        if (statusEl) {
          statusEl.classList.add('saved');
          statusEl.innerHTML = `<i class="fas fa-check-circle"></i> <strong>${escHtml(tabLabel)}</strong> tersimpan pukul ${jam}`;
        }
        if (paneId === 'gp-tab-jabatan' || paneId === 'tab-g-jabatan') hitungUlangMkJabatanDiForm();
        if (paneId === 'gp-tab-pak' || paneId === 'tab-g-pak') refreshSimulasiPakDiForm();
        if (global.Swal) {
          global.Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: `${tabLabel} berhasil disimpan`,
            showConfirmButton: false,
            timer: 2000,
            timerProgressBar: true
          });
        }
      } else {
        hideModalById('modalGuruPro');
        if (global.Swal) {
          global.Swal.fire({ icon: 'success', title: 'Tersimpan!', text: `Data ${fullPayload.nama} berhasil disinkronkan.`, timer: 1800, showConfirmButton: false });
        } else {
          alert(`Data ${fullPayload.nama} berhasil disimpan & disinkronkan.`);
        }
      }
      return true;
    } catch (err) {
      console.error('[Modul Guru] Gagal simpan:', err);
      if (global.Swal) {
        global.Swal.fire('Gagal Menyimpan', err.message || 'Terjadi kesalahan saat menyimpan data guru.', 'error');
      } else {
        alert('Gagal menyimpan data guru: ' + err.message);
      }
      return false;
    } finally {
      isSavingGuru = false;
      if (activeBtn) {
        activeBtn.disabled = false;
        activeBtn.innerHTML = oldBtnHtml || '<i class="fas fa-save me-1"></i> Simpan Semua &amp; Tutup';
      }
    }
  }

  async function hapusGuru(idOrIndex) {
    const g = typeof idOrIndex === 'number'
      ? dataGuruList[idOrIndex]
      : dataGuruList.find(x => x.id === String(idOrIndex));
    if (!g) return;

    let ok = false;
    if (global.Swal) {
      const res = await global.Swal.fire({
        icon: 'warning',
        title: 'Hapus Data Guru?',
        text: `Data "${g.nama}" akan dihapus permanen dari Firestore.`,
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        confirmButtonText: 'Ya, Hapus',
        cancelButtonText: 'Batal'
      });
      ok = res.isConfirmed;
    } else {
      ok = confirm(`Hapus permanen data guru "${g.nama}"?`);
    }
    if (!ok) return;

    try {
      await getCol().doc(g.id).delete();
      await loadDataGuru();
    } catch (err) {
      alert('Gagal menghapus data guru: ' + err.message);
    }
  }

  // ==========================================================================
  // 9. MODAL LIHAT PROFIL LENGKAP GURU (+ MK JABATAN & SIMULASI PAK BKN)
  // ==========================================================================
  function renderInfoItem(k, v) {
    return `<div class="profil-info-item"><div class="k">${escHtml(k)}</div><div class="v">${escHtml(str(v) || '-')}</div></div>`;
  }

  function renderSubTable(headers, rowsHtml, emptyText) {
    if (!rowsHtml) return `<div class="dyn-empty-info py-3">${escHtml(emptyText)}</div>`;
    return `
      <div class="table-responsive">
        <table class="table table-sm table-bordered profil-sub-table mb-0">
          <thead><tr>${headers.map(h => `<th>${escHtml(h)}</th>`).join('')}</tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>`;
  }

  function renderPanelSimulasiPakGuru(riwayatPak, containerId) {
    const cid = containerId || 'profil-pak-sim-container';
    const sim = hitungSimulasiPakBkn(riwayatPak, profilPakSimMode);

    if (!sim) {
      return `
        <div id="${cid}" class="guru-pak-sim-box">
          <div class="d-flex align-items-center gap-2 fw-bold text-primary mb-1">
            <i class="fas fa-chart-line"></i> Simulasi Kenaikan Pangkat &amp; Kenaikan Jabatan (Perhitungan BKN)
          </div>
          <div class="small text-muted">
            Tambahkan minimal 1 data <strong>Riwayat PAK</strong> (Golongan PNS, Tahun PAK, dan Total Kumulatif PAK) untuk menampilkan simulasi kenaikan pangkat dan kenaikan jabatan berdasarkan PermenPANRB No. 1/2023 &amp; PerBKN No. 3/2023.
          </div>
        </div>
      `;
    }

    if (sim.error) {
      return `
        <div id="${cid}" class="guru-pak-sim-box">
          <div class="d-flex align-items-center gap-2 fw-bold text-warning mb-1">
            <i class="fas fa-exclamation-triangle"></i> Simulasi Kenaikan Pangkat &amp; Jabatan (BKN)
          </div>
          <div class="small text-muted">${escHtml(sim.error)}</div>
        </div>
      `;
    }

    const renderKartuTarget = (judul, subTarget, data, warna) => {
      if (!data) {
        return `
          <div class="col-12 col-lg-6">
            <div class="guru-pak-card h-100">
              <div class="fw-bold text-dark mb-1"><i class="fas fa-crown text-warning me-1"></i> ${escHtml(judul)}</div>
              <div class="small text-success fw-semibold">Sudah berada pada jenjang/pangkat puncak (${escHtml(sim.jabatan)} / ${escHtml(sim.golongan)}).</div>
            </div>
          </div>
        `;
      }
      const badgeStatus = data.memenuhi
        ? '<span class="badge bg-success rounded-pill">AK Memenuhi Syarat</span>'
        : `<span class="badge bg-${warna} rounded-pill">Kurang ${escHtml(formatAngkaPak(data.kurang))} AK</span>`;
      return `
        <div class="col-12 col-lg-6">
          <div class="guru-pak-card h-100">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <div>
                <div class="fw-bold text-dark">${escHtml(judul)}</div>
                <div class="small text-muted">Target: <strong>${escHtml(subTarget)}</strong> (${escHtml(formatAngkaPak(data.targetAk))} AK)</div>
              </div>
              ${badgeStatus}
            </div>
            <div class="progress mb-2" style="height:10px; border-radius:999px;">
              <div class="progress-bar bg-${data.memenuhi ? 'success' : warna}" style="width:${data.persen}%"></div>
            </div>
            <div class="d-flex justify-content-between small text-muted mb-2">
              <span>AK Saat Ini: <strong class="text-dark">${escHtml(formatAngkaPak(sim.kumulatif))}</strong></span>
              <span><strong>${data.persen}%</strong> dari ${escHtml(formatAngkaPak(data.targetAk))} AK</span>
            </div>
            <div class="table-responsive">
              <table class="table table-sm table-bordered mb-0" style="font-size:0.72rem;">
                <thead class="table-light text-center">
                  <tr>
                    <th>Predikat Kinerja</th>
                    <th>AK / Thn</th>
                    <th>Estimasi Durasi</th>
                    <th>Perkiraan Tahun</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.skenario.map(s => `
                    <tr>
                      <td class="fw-semibold">${escHtml(s.predikat)} <span class="text-muted">(${s.persenKoef}%)</span></td>
                      <td class="text-center">${escHtml(s.akPerTahun)}</td>
                      <td class="text-center">${escHtml(s.durasiTeks)}</td>
                      <td class="text-center fw-bold text-${data.memenuhi ? 'success' : warna}">${escHtml(s.estimasiTahun)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    };

    const badgeCapaian = (val) => {
      const tags = [];
      if (sim.simKp && val >= sim.simKp.targetAk) tags.push('<span class="badge bg-primary ms-1" style="font-size:0.62rem;">KP ✓</span>');
      if (sim.simKj && val >= sim.simKj.targetAk) tags.push('<span class="badge bg-success ms-1" style="font-size:0.62rem;">KJ ✓</span>');
      return `${escHtml(formatAngkaPak(val))}${tags.join('')}`;
    };

    return `
      <div id="${cid}" class="guru-pak-sim-box">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <div class="fw-bold text-dark" style="font-size:0.92rem;">
              <i class="fas fa-chart-line text-primary me-1"></i> Simulasi Kenaikan Pangkat &amp; Kenaikan Jabatan (BKN)
            </div>
            <div class="small text-muted">
              Dasar PAK Terakhir: <strong>Tahun ${escHtml(String(sim.tahunDasar))} (${escHtml(sim.periodeDasar)})</strong> &bull;
              Gol. <strong>${escHtml(sim.golongan)}</strong> (${escHtml(sim.jabatan)}) &bull;
              Koefisien <strong>${escHtml(formatAngkaPak(sim.koef))}/thn</strong> &bull;
              Total Kumulatif: <strong class="text-primary">${escHtml(formatAngkaPak(sim.kumulatif))} AK</strong>
            </div>
          </div>
          <div class="btn-group btn-group-sm" role="group" aria-label="Mode Simulasi PAK">
            <button type="button" class="btn ${sim.mode === 'kumulatif' ? 'btn-primary' : 'btn-outline-primary'}" onclick="gantiModeSimulasiPakGuru('kumulatif')">
              Kumulatif Jenjang
            </button>
            <button type="button" class="btn ${sim.mode === 'integrasi' ? 'btn-primary' : 'btn-outline-primary'}" onclick="gantiModeSimulasiPakGuru('integrasi')">
              AK Integrasi (Mulai 0)
            </button>
          </div>
        </div>

        <div class="row g-3 mb-3">
          ${renderKartuTarget('Simulasi Kenaikan Pangkat (KP)', `Golongan ${sim.kpTargetGol || '-'}`, sim.simKp, 'primary')}
          ${renderKartuTarget('Simulasi Kenaikan Jabatan (KJ)', sim.kjTargetJab || 'Jenjang Tertinggi', sim.simKj, 'success')}
        </div>

        <div class="guru-pak-card">
          <div class="fw-bold small text-dark mb-2">
            <i class="fas fa-table text-secondary me-1"></i> Proyeksi Akumulasi Angka Kredit Tahunan
            <span class="text-muted fw-normal">(KP ✓ = Memenuhi AK Kenaikan Pangkat, KJ ✓ = Memenuhi AK Kenaikan Jabatan)</span>
          </div>
          <div class="table-responsive">
            <table class="table table-sm table-bordered text-center align-middle mb-0" style="font-size:0.74rem;">
              <thead class="table-light">
                <tr>
                  <th>Tahun</th>
                  <th>Predikat Sangat Baik (150%)</th>
                  <th>Predikat Baik (100%)</th>
                  <th>Predikat Cukup (75%)</th>
                </tr>
              </thead>
              <tbody>
                ${sim.proyeksi.map(p => `
                  <tr>
                    <td class="fw-bold">${p.tahun}</td>
                    <td>${badgeCapaian(p.sangatBaik)}</td>
                    <td>${badgeCapaian(p.baik)}</td>
                    <td>${badgeCapaian(p.cukup)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="mt-2 text-muted" style="font-size:0.7rem;">
            <i class="fas fa-info-circle me-1"></i>
            Acuan: PermenPANRB No. 1/2023 &amp; PerBKN No. 3/2023. Catatan: Kenaikan Jabatan juga mensyaratkan kelulusan Uji Kompetensi &amp; ketersediaan formasi; Kenaikan Pangkat minimal 2 tahun dalam pangkat terakhir.
          </div>
        </div>
      </div>
    `;
  }

  function renderPanelSimulasiPakProfil(riwayatPak) {
    return renderPanelSimulasiPakGuru(riwayatPak, 'profil-pak-sim-container');
  }

  function refreshSimulasiPakDiForm() {
    const wrap = qGuru('#gp-form-pak-sim-wrap');
    if (!wrap) return;
    wrap.innerHTML = renderPanelSimulasiPakGuru(ambilPakDariForm(), 'form-pak-sim-container');
  }

  function gantiModeSimulasiPakGuru(mode) {
    profilPakSimMode = mode === 'integrasi' ? 'integrasi' : 'kumulatif';

    const profilEl = document.getElementById('profil-pak-sim-container');
    if (profilEl && currentProfilDocId) {
      const g = dataGuruList.find(x => x.id === currentProfilDocId);
      if (g) profilEl.outerHTML = renderPanelSimulasiPakGuru(g.riwayatPak, 'profil-pak-sim-container');
    }

    refreshSimulasiPakDiForm();
  }

  function lihatProfilGuru(docId, keepOpen) {
    initGuruProUI();
    const g = dataGuruList.find(x => x.id === docId);
    if (!g) { alert('Data guru tidak ditemukan.'); return; }
    currentProfilDocId = g.id;

    const usia = hitungUsiaRealtime(g.tanggalLahir);
    const bup = hitungBUPGuru(g.tanggalLahir);
    const bupTxt = bup.tampil !== '-' ? bup.tampil : ((g.bupBulan && g.bupTahun) ? `${g.bupBulan} ${g.bupTahun}` : '-');
    const bupLengkap = bup.sisaTeks ? `${bupTxt} (${bup.sisaTeks})` : bupTxt;
    const mkTxt = `${g.mkKeseluruhanTahun || 0} Thn ${g.mkKeseluruhanBulan || 0} Bln`;

    const body = document.getElementById('bodyProfilGuruPro');
    if (body) {
      body.innerHTML = `
        <div class="profil-banner mb-3">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 position-relative">
            <div class="d-flex align-items-center gap-3">
              <div class="profil-avatar">${renderAvatarContent(g.foto, g.nama)}</div>
              <div>
                <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                  <span class="badge bg-light text-dark fw-bold">Kode: ${escHtml(g.kodeGuru || '-')}</span>
                  ${renderStatusBadge(g.status)}
                </div>
                <h4 class="fw-bold mb-1">${escHtml(g.nama)}</h4>
                <div class="small" style="opacity:.92;">NIP: ${escHtml(g.nip || '-')} &bull; ${escHtml(g.jabatan || 'Guru')}</div>
                <div class="small" style="opacity:.86;">${escHtml(g.pangkat || '-')} (${escHtml(g.golru || '-')})</div>
              </div>
            </div>
            <div class="d-flex flex-wrap gap-2">
              <div class="profil-mini-stat">
                <div class="lbl">Usia Real-time</div>
                <div class="val">${escHtml(usia.teks)}</div>
              </div>
              <div class="profil-mini-stat">
                <div class="lbl">BUP (60 Thn)</div>
                <div class="val">${escHtml(bupTxt)}</div>
                ${bup.sisaTeks ? `<div class="sub">${escHtml(bup.sisaTeks)}</div>` : ''}
              </div>
              <div class="profil-mini-stat">
                <div class="lbl">MK Keseluruhan</div>
                <div class="val">${escHtml(mkTxt)}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="guru-section-box">
          <div class="guru-section-title"><i class="fas fa-id-card"></i> 1. Identitas &amp; Alamat</div>
          <div class="profil-info-grid">
            ${renderInfoItem('Kode Guru', g.kodeGuru)}
            ${renderInfoItem('Nama Lengkap', g.nama)}
            ${renderInfoItem('NIP', g.nip)}
            ${renderInfoItem('NIK', g.nik)}
            ${renderInfoItem('NPWP', g.npwp)}
            ${renderInfoItem('NUPTK', g.nuptk)}
            ${renderInfoItem('No. Seri Karpeg', g.noSeriKarpeg)}
            ${renderInfoItem('No. Karis / Karsu', g.noKarisKarsu)}
            ${renderInfoItem('Jenis Kelamin', g.jk)}
            ${renderInfoItem('Tempat, Tgl Lahir', `${g.tempatLahir || '-'}, ${formatTanggalIndo(g.tanggalLahir)}`)}
            ${renderInfoItem('Usia Saat Ini', usia.teks)}
            ${renderInfoItem('Agama / Kebangsaan', `${g.agama || '-'} / ${g.kebangsaan || 'Indonesia'}`)}
            ${renderInfoItem('Email', g.email)}
            ${renderInfoItem('No. HP / WA', g.noHp)}
            ${renderInfoItem('Alamat Lengkap', susunAlamatLengkap(g))}
          </div>
        </div>

        <div class="guru-section-box">
          <div class="guru-section-title"><i class="fas fa-user-tie"></i> 2. Kepegawaian &amp; Penggajian</div>
          <div class="profil-info-grid">
            ${renderInfoItem('Status Kepegawaian', g.status)}
            ${renderInfoItem('Jabatan', g.jabatan)}
            ${renderInfoItem('Pangkat / Golru', `${g.pangkat || '-'} (${g.golru || '-'})`)}
            ${renderInfoItem('TMT Pangkat Terakhir', formatTanggalIndo(g.tmtPangkat))}
            ${renderInfoItem('TMT Capeg', formatTanggalIndo(g.tmtCapeg))}
            ${renderInfoItem('TMT SK Berkala Terakhir', formatTanggalIndo(g.tmtSkBerkala))}
            ${renderInfoItem('Tahun Sertifikasi', g.tahunSertifikasi)}
            ${renderInfoItem('Digaji Menurut', g.digajiMenurut)}
            ${renderInfoItem('Gaji Pokok', formatRupiah(g.gajiPokok))}
            ${renderInfoItem('Besarnya Penghasilan', formatRupiah(g.besarPenghasilan))}
            ${renderInfoItem('Tanggungan Keluarga', g.tanggunganKeluarga)}
            ${renderInfoItem('SK Terakhir', g.skTerakhir)}
            ${renderInfoItem('MK Golongan', `${g.mkGolonganTahun || 0} Thn ${g.mkGolonganBulan || 0} Bln`)}
            ${renderInfoItem('MK CPNS', `${g.mkCpnsTahun || 0} Thn ${g.mkCpnsBulan || 0} Bln`)}
            ${renderInfoItem('MK Keseluruhan', mkTxt)}
            ${renderInfoItem('BUP (60 Tahun)', bupLengkap)}
          </div>
        </div>

        <div class="guru-section-box">
          <div class="guru-section-title"><i class="fas fa-graduation-cap"></i> 3. Riwayat Pendidikan (${g.riwayatPendidikan.length})</div>
          ${renderSubTable(
            ['No', 'Tingkat', 'Jurusan', 'Nama Sekolah / PT', 'Tahun', 'No. Ijazah', 'Tempat', 'Pejabat', 'Gelar'],
            g.riwayatPendidikan.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.tingkat)}</td><td>${escHtml(r.jurusan)}</td><td>${escHtml(r.namaSekolah)}</td><td>${escHtml(r.tahunMulai)} - ${escHtml(r.tahunLulus)}</td><td>${escHtml(r.noIjazah)}</td><td>${escHtml(r.tempat || '-')}</td><td>${escHtml(r.pejabat || '-')}</td><td>${escHtml(`${r.gelarDepan} ${r.gelarBelakang}`.trim() || '-')}</td></tr>`).join(''),
            'Belum ada riwayat pendidikan.'
          )}
        </div>

        <div class="guru-section-box">
          <div class="guru-section-title"><i class="fas fa-briefcase"></i> 4. Riwayat Kepangkatan (${g.riwayatPekerjaan.length})</div>
          ${renderSubTable(
            ['No', 'Skema', 'Gol/Ruang', 'Pangkat', 'TMT Mulai', 'TMT Selesai', 'Gaji Pokok', 'MK', 'Pejabat', 'No. SK', 'Tgl SK', 'Unit Kerja', 'Keterangan'],
            g.riwayatPekerjaan.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.skema)}</td><td>${escHtml(r.golongan)}</td><td>${escHtml(r.pangkat)}</td><td>${escHtml(formatTanggalIndo(r.tmtMulai))}</td><td>${escHtml(formatTanggalIndo(r.tmtSelesai))}</td><td>${escHtml(formatRupiah(r.gajiPokok))}</td><td>${escHtml(r.mkTahun || 0)}T ${escHtml(r.mkBulan || 0)}B</td><td>${escHtml(r.pejabat || '-')}</td><td>${escHtml(r.noSk)}</td><td>${escHtml(formatTanggalIndo(r.tglSk))}</td><td>${escHtml(r.unitKerja)}</td><td>${escHtml(r.keterangan || '-')}</td></tr>`).join(''),
            'Belum ada riwayat kepangkatan.'
          )}
        </div>

        <div class="guru-section-box">
          <div class="guru-section-title"><i class="fas fa-money-bill-wave"></i> 5. Riwayat Gaji Berkala (${g.riwayatGajiBerkala.length})</div>
          ${renderSubTable(
            ['No', 'Skema', 'Gol/Ruang', 'No. SK', 'Tgl SK', 'TMT SK', 'Gaji Pokok', 'MK'],
            g.riwayatGajiBerkala.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.skema)}</td><td>${escHtml(r.golongan)}</td><td>${escHtml(r.noSk)}</td><td>${escHtml(formatTanggalIndo(r.tglSk))}</td><td>${escHtml(formatTanggalIndo(r.tmtSk))}</td><td>${escHtml(formatRupiah(r.gajiPokok))}</td><td>${escHtml(r.mkTahun || 0)}T ${escHtml(r.mkBulan || 0)}B</td></tr>`).join(''),
            'Belum ada riwayat gaji berkala.'
          )}
        </div>

        <div class="guru-section-box">
          <div class="guru-section-title"><i class="fas fa-sitemap"></i> 6. Riwayat Jabatan (${g.riwayatJabatan.length})</div>
          ${renderPanelRingkasanJabatanGuru(g.riwayatJabatan, 'profil-jabatan-ringkasan')}
          ${renderSubTable(
            ['No', 'Jabatan', 'TMT Jabatan', 'Tgl SK', 'No. SK', 'MK Jabatan'],
            g.riwayatJabatan.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.jabatan)}</td><td>${escHtml(formatTanggalIndo(r.tmtJabatan))}</td><td>${escHtml(formatTanggalIndo(r.tglSk))}</td><td>${escHtml(r.noSk)}</td><td><b>${escHtml(r.mkTahun || 0)} Thn ${escHtml(r.mkBulan || 0)} Bln</b></td></tr>`).join(''),
            'Belum ada riwayat jabatan.'
          )}
        </div>

        <div class="guru-section-box">
          <div class="guru-section-title"><i class="fas fa-exchange-alt"></i> 7. Riwayat Mutasi (${g.riwayatMutasi.length})</div>
          ${renderSubTable(
            ['No', 'Unit Asal', 'Unit Baru', 'TMT Mutasi', 'Tgl SK', 'No. SK', 'Pejabat', 'Keterangan'],
            g.riwayatMutasi.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.unitKerjaAsal)}</td><td>${escHtml(r.unitKerjaBaru)}</td><td>${escHtml(formatTanggalIndo(r.tmtMutasi))}</td><td>${escHtml(formatTanggalIndo(r.tglSk))}</td><td>${escHtml(r.noSk)}</td><td>${escHtml(r.pejabat)}</td><td>${escHtml(r.keterangan || '-')}</td></tr>`).join(''),
            'Belum ada riwayat mutasi.'
          )}
        </div>

        <div class="guru-section-box">
          <div class="guru-section-title"><i class="fas fa-calculator"></i> 8. Riwayat Angka Kredit / PAK (${g.riwayatPak.length})</div>
          ${renderPanelSimulasiPakProfil(g.riwayatPak)}
          ${renderSubTable(
            ['No', 'Gol', 'Jabatan', 'Tahun', 'Periode', 'Predikat', 'Nilai PAK', 'Kumulatif', 'Tgl PAK', 'No. SK PAK', 'Keterangan'],
            g.riwayatPak.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.golongan)}</td><td>${escHtml(r.jabatan)}</td><td>${escHtml(r.tahunPak)}</td><td>${escHtml(r.periodePak)}</td><td>${escHtml(r.predikat)}</td><td><b>${escHtml(r.nilaiPak)}</b></td><td><b>${escHtml(r.totalKumulatif)}</b></td><td>${escHtml(formatTanggalIndo(r.tglPak))}</td><td>${escHtml(r.noSkPak)}</td><td>${escHtml(r.keterangan || '-')}</td></tr>`).join(''),
            'Belum ada riwayat PAK.'
          )}
        </div>

        <div class="guru-section-box">
          <div class="guru-section-title"><i class="fas fa-trophy"></i> 9 &amp; 10. Prestasi (${g.riwayatPrestasi.length}) &amp; Penghargaan (${g.riwayatPenghargaan.length})</div>
          <div class="mb-2 fw-bold small">Riwayat Prestasi</div>
          ${renderSubTable(
            ['No', 'Tahun', 'Jenis', 'Nama Prestasi', 'Tingkat', 'Juara', 'Tgl Sertifikat', 'No. Sertifikat', 'Keterangan'],
            g.riwayatPrestasi.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.tahun)}</td><td>${escHtml(r.jenis)}</td><td>${escHtml(r.nama)}</td><td>${escHtml(r.tingkat)}</td><td>${escHtml(r.juara)}</td><td>${escHtml(formatTanggalIndo(r.tglSertifikat))}</td><td>${escHtml(r.noSertifikat)}</td><td>${escHtml(r.keterangan || '-')}</td></tr>`).join(''),
            'Belum ada riwayat prestasi.'
          )}
          <div class="mt-3 mb-2 fw-bold small">Riwayat Penghargaan</div>
          ${renderSubTable(
            ['No', 'Tahun', 'Jenis', 'Nama Penghargaan', 'Tingkat', 'Predikat', 'Tgl Sertifikat', 'No. Sertifikat', 'Keterangan'],
            g.riwayatPenghargaan.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.tahun)}</td><td>${escHtml(r.jenis)}</td><td>${escHtml(r.nama)}</td><td>${escHtml(r.tingkat)}</td><td>${escHtml(r.juara)}</td><td>${escHtml(formatTanggalIndo(r.tglSertifikat))}</td><td>${escHtml(r.noSertifikat)}</td><td>${escHtml(r.keterangan || '-')}</td></tr>`).join(''),
            'Belum ada riwayat penghargaan.'
          )}
        </div>

        <div class="guru-section-box">
          <div class="guru-section-title"><i class="fas fa-book-open"></i> 11 &amp; 12. Hasil Karya (${g.riwayatHasilKarya.length}) &amp; Diklat (${g.riwayatDiklat.length})</div>
          <div class="mb-2 fw-bold small">Hasil Karya</div>
          ${renderSubTable(
            ['No', 'Nama Karya', 'Tahun', 'Status Publikasi', 'Tgl Publikasi'],
            g.riwayatHasilKarya.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.nama)}</td><td>${escHtml(r.tahun)}</td><td>${escHtml(r.statusPublikasi)}</td><td>${escHtml(r.statusPublikasi === 'Belum Dipublikasikan' ? '-' : formatTanggalIndo(r.tglPublikasi))}</td></tr>`).join(''),
            'Belum ada hasil karya.'
          )}
          <div class="mt-3 mb-2 fw-bold small">Riwayat Diklat &amp; Bimtek</div>
          ${renderSubTable(
            ['No', 'Nama Diklat', 'JP', 'Tgl Pelaksanaan', 'No. Sertifikat', 'Tgl Sertifikat', 'Penyelenggara', 'Keterangan'],
            g.riwayatDiklat.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.nama)}</td><td>${escHtml(r.lamaJp)}</td><td>${escHtml(formatTanggalIndo(r.tglPelaksanaan))}</td><td>${escHtml(r.noSertifikat)}</td><td>${escHtml(formatTanggalIndo(r.tglSertifikat))}</td><td>${escHtml(r.penyelenggara)}</td><td>${escHtml(r.keterangan || '-')}</td></tr>`).join(''),
            'Belum ada riwayat diklat.'
          )}
        </div>

        <div class="guru-section-box">
          <div class="guru-section-title"><i class="fas fa-users"></i> 13. Data Keluarga (Anak: ${g.dataAnak.length})</div>
          <div class="profil-info-grid mb-3">
            ${renderInfoItem('Suami / Istri', g.namaPasangan)}
            ${renderInfoItem('NIP / NIK Pasangan', g.nipNikPasangan)}
            ${renderInfoItem('TTL Pasangan', `${g.tempatLahirPasangan || '-'}, ${formatTanggalIndo(g.tglLahirPasangan)}`)}
            ${renderInfoItem('Pekerjaan Pasangan', g.pekerjaanPasangan)}
            ${renderInfoItem('Tgl Perkawinan / Ke', `${formatTanggalIndo(g.tglPerkawinan)} / ${g.pasanganKe || '-'}`)}
            ${renderInfoItem('Penghasilan Pasangan', formatRupiah(g.penghasilanPasangan))}
            ${renderInfoItem('Ayah (NIK / Status)', `${g.namaAyah || '-'} (${g.nikAyah || '-'} / ${g.statusAyah || '-'})`)}
            ${renderInfoItem('TTL Ayah', `${g.tempatLahirAyah || '-'}, ${formatTanggalIndo(g.tglLahirAyah)}`)}
            ${renderInfoItem('Ibu (NIK / Status)', `${g.namaIbu || '-'} (${g.nikIbu || '-'} / ${g.statusIbu || '-'})`)}
            ${renderInfoItem('TTL Ibu', `${g.tempatLahirIbu || '-'}, ${formatTanggalIndo(g.tglLahirIbu)}`)}
          </div>
          ${renderSubTable(
            ['No', 'Nama Anak', 'NIK', 'Tempat Lahir', 'Tgl Lahir', 'Status Anak', 'Dari Pasangan Ke', 'JK', 'Tunjangan', 'Status Kawin', 'Status Bekerja', 'Sekolah/Kuliah', 'Petugas Pengadilan (aa)'],
            g.dataAnak.map((a, i) => `<tr><td>${i + 1}</td><td>${escHtml(a.nama)}</td><td>${escHtml(a.nik)}</td><td>${escHtml(a.tempatLahir)}</td><td>${escHtml(formatTanggalIndo(a.tglLahir))}</td><td>${escHtml(a.statusAnak)}</td><td>${escHtml(a.dariPasanganKe || '-')}</td><td>${escHtml(a.jk || '-')}</td><td>${escHtml(a.tunjangan || '-')}</td><td>${escHtml(a.statusKawin || '-')}</td><td>${escHtml(a.statusBekerja || '-')}</td><td>${escHtml(a.statusSekolah || '-')}</td><td>${escHtml(a.petugasPengadilan || '-')}</td></tr>`).join(''),
            'Belum ada data anak.'
          )}
        </div>
      `;
    }

    const btnEdit = document.getElementById('btnEditDariProfil');
    if (btnEdit) {
      btnEdit.onclick = () => {
        hideModalById('modalProfilGuruPro');
        setTimeout(() => bukaModalGuru(g.id), 220);
      };
    }

    const btnCetak = document.getElementById('btnCetakDariProfil');
    if (btnCetak) btnCetak.onclick = () => cetakProfilGuru(g.id);

    const btnPdf = document.getElementById('btnPdfDariProfil');
    if (btnPdf) btnPdf.onclick = () => unduhPdfProfilGuru(g.id);

    const btnExcel = document.getElementById('btnExcelDariProfil');
    if (btnExcel) btnExcel.onclick = () => unduhExcelProfilGuru(g.id);

    if (!keepOpen) showModalById('modalProfilGuruPro');
  }

  // ==========================================================================
  // 9B. CETAK PROFIL (A4), UNDUH PDF (ANTI KOSONG) & UNDUH EXCEL PER GURU
  // ==========================================================================
  function loadScriptOnceGuru(url) {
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

  async function ambilInfoSekolahUntukCetak() {
    let sek = {
      namaSekolah: 'SATUAN PENDIDIKAN',
      tahunPelajaran: '-',
      semester: '-',
      statusKepalaSekolah: 'Definitif',
      namaKepalaSekolah: '-',
      nipKepalaSekolah: '-'
    };
    try {
      const cached = localStorage.getItem('siipin_pengaturan_sekolah');
      if (cached) sek = Object.assign(sek, JSON.parse(cached));
    } catch (_) {}
    try {
      const snap = await getDB().collection('pengaturan').doc('sekolah').get();
      if (snap.exists && snap.data()) {
        sek = Object.assign(sek, snap.data());
      }
    } catch (_) {}
    const low = str(sek.statusKepalaSekolah).toLowerCase();
    sek.labelKepalaSekolah = (!low || low.includes('definitif'))
      ? 'Kepala Sekolah'
      : (low.includes('plt') || low.includes('pelaksana tugas') ? 'Plt. Kepala Sekolah' : str(sek.statusKepalaSekolah));
    return sek;
  }

  function renderTabelDokumenGuru(headers, rowsHtml) {
    const body = rowsHtml || `<tr><td colspan="${headers.length}" style="text-align:center;color:#64748b;">Tidak ada data</td></tr>`;
    return `
      <table class="arr-tbl">
        <thead><tr>${headers.map(h => `<th>${escHtml(h)}</th>`).join('')}</tr></thead>
        <tbody>${body}</tbody>
      </table>`;
  }

  function bangunDokumenProfilGuru(g, sek) {
    const usia = hitungUsiaRealtime(g.tanggalLahir);
    const bup = hitungBUPGuru(g.tanggalLahir);
    const bupTxt = bup.tampil !== '-' ? bup.tampil : ((g.bupBulan && g.bupTahun) ? `${g.bupBulan} ${g.bupTahun}` : '-');
    const bupLengkap = bup.sisaTeks ? `${bupTxt} (${bup.sisaTeks})` : bupTxt;
    const mkTxt = `${g.mkKeseluruhanTahun || 0} Thn ${g.mkKeseluruhanBulan || 0} Bln`;
    const fotoUrl = safeImgSrc(g.foto);
    const waktuCetak = new Date().toLocaleString('id-ID', {
      day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    const kvRow = (lbl, val) => `<tr><td class="lbl">${escHtml(lbl)}</td><td>${escHtml(str(val) || '-')}</td></tr>`;

    let ringJabHtml = '';
    const ringJab = hitungRingkasanMkJabatan(g.riwayatJabatan);
    if (ringJab) {
      const aktifTxt = ringJab.mkAktif ? `${ringJab.mkAktif.tahun} Thn ${ringJab.mkAktif.bulan} Bln` : '-';
      const totalTxt = ringJab.mkTotal ? `${ringJab.mkTotal.tahun} Thn ${ringJab.mkTotal.bulan} Bln` : '-';
      ringJabHtml = `
        <div class="pak-note">
          <strong>Ringkasan MK Jabatan:</strong>
          Jabatan Terakhir: <strong>${escHtml(ringJab.jabatanTerakhir)}</strong> (TMT ${escHtml(ringJab.tmtTerakhir)}) &bull;
          MK Jabatan Aktif s.d. Hari Ini: <strong>${escHtml(aktifTxt)}</strong> &bull;
          Total MK Jabatan (sejak ${escHtml(ringJab.tmtPertama)}): <strong>${escHtml(totalTxt)}</strong>
        </div>`;
    }

    let simPakHtml = '';
    const simPrint = hitungSimulasiPakBkn(g.riwayatPak, profilPakSimMode);
    if (simPrint && !simPrint.error) {
      const kpTxt = simPrint.simKp
        ? `Ke Gol. ${simPrint.kpTargetGol} (Target ${formatAngkaPak(simPrint.simKp.targetAk)} AK, ${simPrint.simKp.memenuhi ? 'Memenuhi' : `Kurang ${formatAngkaPak(simPrint.simKp.kurang)} AK`} | Predikat Baik: ${simPrint.simKp.skenario[1].estimasiTahun})`
        : 'Pangkat Puncak';
      const kjTxt = simPrint.simKj
        ? `Ke ${simPrint.kjTargetJab} (Target ${formatAngkaPak(simPrint.simKj.targetAk)} AK, ${simPrint.simKj.memenuhi ? 'Memenuhi' : `Kurang ${formatAngkaPak(simPrint.simKj.kurang)} AK`} | Predikat Baik: ${simPrint.simKj.skenario[1].estimasiTahun})`
        : 'Jenjang Puncak';
      simPakHtml = `
        <div class="pak-note">
          <strong>Simulasi BKN (${simPrint.mode === 'integrasi' ? 'AK Integrasi' : 'Kumulatif Jenjang'}, Dasar ${escHtml(String(simPrint.tahunDasar))} &mdash; ${escHtml(formatAngkaPak(simPrint.kumulatif))} AK):</strong><br>
          &bull; Kenaikan Pangkat: ${escHtml(kpTxt)}<br>
          &bull; Kenaikan Jabatan: ${escHtml(kjTxt)}
        </div>`;
    }

    const innerBody = `
      <div class="kop">
        <div class="kop-txt">
          <h2>BIODATA PROFIL GURU</h2>
          <div class="sub"><strong>${escHtml(sek.namaSekolah)}</strong></div>
          <div class="sub">Tahun Pelajaran ${escHtml(sek.tahunPelajaran)} &bull; Semester ${escHtml(sek.semester)} &bull; Dicetak: ${escHtml(waktuCetak)}</div>
        </div>
        ${fotoUrl ? `<img class="pasfoto" src="${fotoUrl}" alt="Foto Guru" crossorigin="anonymous">` : ''}
      </div>

      <div class="meta-bar">
        <span><strong>Kode Guru:</strong> ${escHtml(g.kodeGuru || '-')}</span>
        <span><strong>Usia:</strong> ${escHtml(usia.teks)}</span>
        <span><strong>MK Keseluruhan:</strong> ${escHtml(mkTxt)}</span>
        <span><strong>BUP (60 Thn):</strong> ${escHtml(bupLengkap)}</span>
      </div>

      <h4>1. Identitas &amp; Alamat</h4>
      <table class="kv-tbl">
        ${kvRow('Nama Lengkap', g.nama)}
        ${kvRow('NIP / NIK', `${g.nip || '-'} / ${g.nik || '-'}`)}
        ${kvRow('NPWP / NUPTK', `${g.npwp || '-'} / ${g.nuptk || '-'}`)}
        ${kvRow('No. Seri Karpeg / Karis-Karsu', `${g.noSeriKarpeg || '-'} / ${g.noKarisKarsu || '-'}`)}
        ${kvRow('Jenis Kelamin', g.jk)}
        ${kvRow('Tempat, Tanggal Lahir', `${g.tempatLahir || '-'}, ${formatTanggalIndo(g.tanggalLahir)}`)}
        ${kvRow('Agama / Kebangsaan', `${g.agama || '-'} / ${g.kebangsaan || 'Indonesia'}`)}
        ${kvRow('Email / No. HP', `${g.email || '-'} / ${g.noHp || '-'}`)}
        ${kvRow('Alamat Lengkap', susunAlamatLengkap(g))}
      </table>

      <h4>2. Kepegawaian &amp; Penggajian</h4>
      <table class="kv-tbl">
        ${kvRow('Status Kepegawaian', g.status)}
        ${kvRow('Jabatan', g.jabatan)}
        ${kvRow('Pangkat / Golongan Ruang', `${g.pangkat || '-'} (${g.golru || '-'})`)}
        ${kvRow('TMT Pangkat Terakhir', formatTanggalIndo(g.tmtPangkat))}
        ${kvRow('TMT Capeg', formatTanggalIndo(g.tmtCapeg))}
        ${kvRow('TMT SK Berkala Terakhir', formatTanggalIndo(g.tmtSkBerkala))}
        ${kvRow('Tahun Sertifikasi', g.tahunSertifikasi)}
        ${kvRow('Digaji Menurut', g.digajiMenurut)}
        ${kvRow('Gaji Pokok / Penghasilan', `${formatRupiah(g.gajiPokok)} / ${formatRupiah(g.besarPenghasilan)}`)}
        ${kvRow('Tanggungan Keluarga', g.tanggunganKeluarga)}
        ${kvRow('SK Terakhir', g.skTerakhir)}
        ${kvRow('MK Golongan / MK CPNS', `${g.mkGolonganTahun || 0} Thn ${g.mkGolonganBulan || 0} Bln / ${g.mkCpnsTahun || 0} Thn ${g.mkCpnsBulan || 0} Bln`)}
      </table>

      <h4>3. Riwayat Pendidikan</h4>
      ${renderTabelDokumenGuru(
        ['No', 'Tingkat', 'Jurusan', 'Nama Sekolah / PT', 'Tahun', 'No. Ijazah', 'Tempat', 'Pejabat', 'Gelar'],
        g.riwayatPendidikan.map((r, i) => `<tr><td style="text-align:center">${i + 1}</td><td>${escHtml(r.tingkat)}</td><td>${escHtml(r.jurusan)}</td><td>${escHtml(r.namaSekolah)}</td><td>${escHtml(r.tahunMulai)} - ${escHtml(r.tahunLulus)}</td><td>${escHtml(r.noIjazah)}</td><td>${escHtml(r.tempat || '-')}</td><td>${escHtml(r.pejabat || '-')}</td><td>${escHtml(`${r.gelarDepan} ${r.gelarBelakang}`.trim() || '-')}</td></tr>`).join('')
      )}

      <h4>4. Riwayat Kepangkatan</h4>
      ${renderTabelDokumenGuru(
        ['No', 'Skema', 'Gol/Ruang', 'Pangkat', 'TMT Mulai', 'TMT Selesai', 'Gaji Pokok', 'MK', 'Pejabat', 'No. SK', 'Tgl SK', 'Unit Kerja', 'Ket.'],
        g.riwayatPekerjaan.map((r, i) => `<tr><td style="text-align:center">${i + 1}</td><td>${escHtml(r.skema)}</td><td>${escHtml(r.golongan)}</td><td>${escHtml(r.pangkat)}</td><td>${escHtml(formatTanggalIndo(r.tmtMulai))}</td><td>${escHtml(formatTanggalIndo(r.tmtSelesai))}</td><td>${escHtml(formatRupiah(r.gajiPokok))}</td><td>${escHtml(r.mkTahun || 0)}T ${escHtml(r.mkBulan || 0)}B</td><td>${escHtml(r.pejabat || '-')}</td><td>${escHtml(r.noSk)}</td><td>${escHtml(formatTanggalIndo(r.tglSk))}</td><td>${escHtml(r.unitKerja)}</td><td>${escHtml(r.keterangan || '-')}</td></tr>`).join('')
      )}

      <h4>5. Riwayat Gaji Berkala (KGB)</h4>
      ${renderTabelDokumenGuru(
        ['No', 'Skema', 'Gol/Ruang', 'No. SK', 'Tgl SK', 'TMT SK', 'Gaji Pokok', 'MK'],
        g.riwayatGajiBerkala.map((r, i) => `<tr><td style="text-align:center">${i + 1}</td><td>${escHtml(r.skema)}</td><td>${escHtml(r.golongan)}</td><td>${escHtml(r.noSk)}</td><td>${escHtml(formatTanggalIndo(r.tglSk))}</td><td>${escHtml(formatTanggalIndo(r.tmtSk))}</td><td>${escHtml(formatRupiah(r.gajiPokok))}</td><td>${escHtml(r.mkTahun || 0)}T ${escHtml(r.mkBulan || 0)}B</td></tr>`).join('')
      )}

      <h4>6. Riwayat Jabatan</h4>
      ${ringJabHtml}
      ${renderTabelDokumenGuru(
        ['No', 'Jabatan', 'TMT Jabatan', 'Tgl SK', 'No. SK', 'MK Jabatan'],
        g.riwayatJabatan.map((r, i) => `<tr><td style="text-align:center">${i + 1}</td><td>${escHtml(r.jabatan)}</td><td>${escHtml(formatTanggalIndo(r.tmtJabatan))}</td><td>${escHtml(formatTanggalIndo(r.tglSk))}</td><td>${escHtml(r.noSk)}</td><td>${escHtml(r.mkTahun || 0)} Thn ${escHtml(r.mkBulan || 0)} Bln</td></tr>`).join('')
      )}

      <h4>7. Riwayat Mutasi</h4>
      ${renderTabelDokumenGuru(
        ['No', 'Unit Asal', 'Unit Baru', 'TMT Mutasi', 'Tgl SK', 'No. SK', 'Pejabat', 'Keterangan'],
        g.riwayatMutasi.map((r, i) => `<tr><td style="text-align:center">${i + 1}</td><td>${escHtml(r.unitKerjaAsal)}</td><td>${escHtml(r.unitKerjaBaru)}</td><td>${escHtml(formatTanggalIndo(r.tmtMutasi))}</td><td>${escHtml(formatTanggalIndo(r.tglSk))}</td><td>${escHtml(r.noSk)}</td><td>${escHtml(r.pejabat)}</td><td>${escHtml(r.keterangan || '-')}</td></tr>`).join('')
      )}

      <h4>8. Riwayat Angka Kredit (PAK)</h4>
      ${simPakHtml}
      ${renderTabelDokumenGuru(
        ['No', 'Gol', 'Jabatan', 'Tahun', 'Periode', 'Predikat', 'Nilai PAK', 'Kumulatif', 'Tgl PAK', 'No. SK PAK', 'Ket.'],
        g.riwayatPak.map((r, i) => `<tr><td style="text-align:center">${i + 1}</td><td>${escHtml(r.golongan)}</td><td>${escHtml(r.jabatan)}</td><td>${escHtml(r.tahunPak)}</td><td>${escHtml(r.periodePak)}</td><td>${escHtml(r.predikat)}</td><td>${escHtml(r.nilaiPak)}</td><td>${escHtml(r.totalKumulatif)}</td><td>${escHtml(formatTanggalIndo(r.tglPak))}</td><td>${escHtml(r.noSkPak)}</td><td>${escHtml(r.keterangan || '-')}</td></tr>`).join('')
      )}

      <h4>9. Riwayat Prestasi</h4>
      ${renderTabelDokumenGuru(
        ['No', 'Tahun', 'Jenis', 'Nama Prestasi', 'Tingkat', 'Juara', 'Tgl Sertifikat', 'No. Sertifikat', 'Ket.'],
        g.riwayatPrestasi.map((r, i) => `<tr><td style="text-align:center">${i + 1}</td><td>${escHtml(r.tahun)}</td><td>${escHtml(r.jenis)}</td><td>${escHtml(r.nama)}</td><td>${escHtml(r.tingkat)}</td><td>${escHtml(r.juara)}</td><td>${escHtml(formatTanggalIndo(r.tglSertifikat))}</td><td>${escHtml(r.noSertifikat)}</td><td>${escHtml(r.keterangan || '-')}</td></tr>`).join('')
      )}

      <h4>10. Riwayat Penghargaan</h4>
      ${renderTabelDokumenGuru(
        ['No', 'Tahun', 'Jenis', 'Nama Penghargaan', 'Tingkat', 'Predikat', 'Tgl Sertifikat', 'No. Sertifikat', 'Ket.'],
        g.riwayatPenghargaan.map((r, i) => `<tr><td style="text-align:center">${i + 1}</td><td>${escHtml(r.tahun)}</td><td>${escHtml(r.jenis)}</td><td>${escHtml(r.nama)}</td><td>${escHtml(r.tingkat)}</td><td>${escHtml(r.juara)}</td><td>${escHtml(formatTanggalIndo(r.tglSertifikat))}</td><td>${escHtml(r.noSertifikat)}</td><td>${escHtml(r.keterangan || '-')}</td></tr>`).join('')
      )}

      <h4>11. Riwayat Hasil Karya</h4>
      ${renderTabelDokumenGuru(
        ['No', 'Nama Karya', 'Tahun', 'Status Publikasi', 'Tgl Publikasi'],
        g.riwayatHasilKarya.map((r, i) => `<tr><td style="text-align:center">${i + 1}</td><td>${escHtml(r.nama)}</td><td>${escHtml(r.tahun)}</td><td>${escHtml(r.statusPublikasi)}</td><td>${escHtml(r.statusPublikasi === 'Belum Dipublikasikan' ? '-' : formatTanggalIndo(r.tglPublikasi))}</td></tr>`).join('')
      )}

      <h4>12. Riwayat Diklat &amp; Bimtek</h4>
      ${renderTabelDokumenGuru(
        ['No', 'Nama Diklat', 'JP', 'Tgl Pelaksanaan', 'No. Sertifikat', 'Tgl Sertifikat', 'Penyelenggara', 'Ket.'],
        g.riwayatDiklat.map((r, i) => `<tr><td style="text-align:center">${i + 1}</td><td>${escHtml(r.nama)}</td><td>${escHtml(r.lamaJp)}</td><td>${escHtml(formatTanggalIndo(r.tglPelaksanaan))}</td><td>${escHtml(r.noSertifikat)}</td><td>${escHtml(formatTanggalIndo(r.tglSertifikat))}</td><td>${escHtml(r.penyelenggara)}</td><td>${escHtml(r.keterangan || '-')}</td></tr>`).join('')
      )}

      <h4>13. Data Keluarga</h4>
      <table class="kv-tbl">
        ${kvRow('Suami / Istri', `${g.namaPasangan || '-'} (NIP/NIK: ${g.nipNikPasangan || '-'})`)}
        ${kvRow('TTL / Pekerjaan Pasangan', `${g.tempatLahirPasangan || '-'}, ${formatTanggalIndo(g.tglLahirPasangan)} / ${g.pekerjaanPasangan || '-'}`)}
        ${kvRow('Tgl Perkawinan / Ke / Penghasilan', `${formatTanggalIndo(g.tglPerkawinan)} / ${g.pasanganKe || '-'} / ${formatRupiah(g.penghasilanPasangan)}`)}
        ${kvRow('Ayah (NIK / TTL / Status)', `${g.namaAyah || '-'} (${g.nikAyah || '-'} | ${g.tempatLahirAyah || '-'}, ${formatTanggalIndo(g.tglLahirAyah)} | ${g.statusAyah || '-'})`)}
        ${kvRow('Ibu (NIK / TTL / Status)', `${g.namaIbu || '-'} (${g.nikIbu || '-'} | ${g.tempatLahirIbu || '-'}, ${formatTanggalIndo(g.tglLahirIbu)} | ${g.statusIbu || '-'})`)}
      </table>
      ${renderTabelDokumenGuru(
        ['No', 'Nama Anak', 'NIK', 'TTL', 'Status Anak', 'Ke', 'JK', 'Tunjangan', 'Kawin', 'Bekerja', 'Sekolah/Kuliah', 'Pengadilan (aa)'],
        g.dataAnak.map((a, i) => `<tr><td style="text-align:center">${i + 1}</td><td>${escHtml(a.nama)}</td><td>${escHtml(a.nik)}</td><td>${escHtml(a.tempatLahir)}, ${escHtml(formatTanggalIndo(a.tglLahir))}</td><td>${escHtml(a.statusAnak)}</td><td>${escHtml(a.dariPasanganKe || '-')}</td><td>${escHtml(a.jk || '-')}</td><td>${escHtml(a.tunjangan || '-')}</td><td>${escHtml(a.statusKawin || '-')}</td><td>${escHtml(a.statusBekerja || '-')}</td><td>${escHtml(a.statusSekolah || '-')}</td><td>${escHtml(a.petugasPengadilan || '-')}</td></tr>`).join('')
      )}

      <div class="ttd">
        <div class="ttd-col">
          <div>Mengetahui,</div>
          <div style="font-weight:700;">${escHtml(sek.labelKepalaSekolah)}</div>
          <div style="height:52px;"></div>
          <div style="font-weight:700;text-decoration:underline;">${escHtml(sek.namaKepalaSekolah)}</div>
          <div>NIP. ${escHtml(sek.nipKepalaSekolah)}</div>
        </div>
        <div class="ttd-col">
          <div>Guru Yang Bersangkutan,</div>
          <div style="font-weight:700;">${escHtml(g.jabatan || 'Guru')}</div>
          <div style="height:52px;"></div>
          <div style="font-weight:700;text-decoration:underline;">${escHtml(g.nama)}</div>
          <div>NIP. ${escHtml(g.nip || '-')}</div>
        </div>
      </div>
    `;

    const cssDokumen = `
      .guru-doc-paper { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; font-size: 10px; line-height: 1.35; background: #ffffff; }
      .guru-doc-paper * { box-sizing: border-box; }
      .guru-doc-paper .kop { display: flex; justify-content: space-between; align-items: center; border-bottom: 2.5px solid #0f172a; padding-bottom: 10px; margin-bottom: 12px; gap: 12px; }
      .guru-doc-paper .kop-txt h2 { margin: 0; font-size: 15px; text-transform: uppercase; color: #0f172a; }
      .guru-doc-paper .kop-txt .sub { font-size: 10.5px; color: #475569; margin-top: 3px; }
      .guru-doc-paper .pasfoto { width: 72px; height: 96px; border: 1.5px solid #334155; object-fit: cover; object-position: center top; border-radius: 6px; flex-shrink: 0; }
      .guru-doc-paper .meta-bar { display: flex; flex-wrap: wrap; gap: 14px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 10px; margin-bottom: 10px; font-size: 10px; }
      .guru-doc-paper h4 { background: #f1f5f9; border-left: 4px solid #1d4ed8; padding: 5px 9px; margin: 11px 0 5px; font-size: 10.5px; color: #0f172a; }
      .guru-doc-paper table { width: 100%; border-collapse: collapse; margin-bottom: 7px; table-layout: auto; }
      .guru-doc-paper th, .guru-doc-paper td { border: 1px solid #cbd5e1; padding: 3.5px 5px; vertical-align: top; word-break: break-word; }
      .guru-doc-paper table.kv-tbl td.lbl { width: 32%; background: #f8fafc; font-weight: 700; color: #334155; }
      .guru-doc-paper table.arr-tbl { font-size: 8.2px; }
      .guru-doc-paper table.arr-tbl th { background: #1e293b; color: #ffffff; text-align: center; font-weight: 700; }
      .guru-doc-paper .pak-note { font-size: 8.8px; background: #f8fafc; border: 1px solid #cbd5e1; padding: 5px 8px; margin-bottom: 6px; }
      .guru-doc-paper .ttd { margin-top: 22px; display: flex; justify-content: space-between; page-break-inside: avoid; }
      .guru-doc-paper .ttd-col { width: 44%; font-size: 10px; }
    `;

    return { innerBody, cssDokumen };
  }

  async function cetakProfilGuru(docId) {
    const idTarget = str(docId) || currentProfilDocId;
    const g = dataGuruList.find(x => x.id === idTarget);
    if (!g) return alert('Data guru tidak ditemukan untuk dicetak.');

    const win = window.open('', '_blank', 'width=960,height=760');
    if (!win) {
      if (global.Swal) global.Swal.fire('Popup Diblokir', 'Izinkan popup browser untuk mencetak profil guru.', 'warning');
      else alert('Popup diblokir. Izinkan popup browser untuk mencetak profil guru.');
      return;
    }
    win.document.write('<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Menyiapkan Cetak...</title></head><body style="font-family:Segoe UI,Arial,sans-serif;padding:24px;">Menyiapkan dokumen cetak profil guru...</body></html>');

    const sek = await ambilInfoSekolahUntukCetak();
    const dok = bangunDokumenProfilGuru(g, sek);

    win.document.open();
    win.document.write(`
      <!DOCTYPE html><html lang="id"><head><meta charset="UTF-8">
      <title>Biodata Profil Guru - ${escHtml(g.nama)}</title>
      <style>
        @page { size: A4 portrait; margin: 12mm; }
        body { margin: 0; padding: 0; background: #ffffff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        ${dok.cssDokumen}
      </style></head><body>
        <div class="guru-doc-paper">${dok.innerBody}</div>
      </body></html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 350);
  }

  async function unduhPdfProfilGuru(docId) {
    const idTarget = str(docId) || currentProfilDocId;
    const g = dataGuruList.find(x => x.id === idTarget);
    if (!g) return alert('Data guru tidak ditemukan untuk diunduh sebagai PDF.');

    const tgl = new Date().toISOString().slice(0, 10);
    const cleanNama = (str(g.nama) || 'Guru').replace(/[^a-zA-Z0-9_-]+/g, '_');
    const filename = `Profil_Guru_${cleanNama}_${tgl}.pdf`;

    if (global.Swal) {
      global.Swal.fire({
        title: 'Menyiapkan PDF...',
        text: 'Sedang merender seluruh halaman biodata profil guru.',
        allowOutsideClick: false,
        didOpen: () => global.Swal.showLoading()
      });
    }

    let overlay = null;
    try {
      if (typeof global.html2canvas === 'undefined') {
        await loadScriptOnceGuru('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
      }
      if (!((global.jspdf && global.jspdf.jsPDF) || global.jsPDF)) {
        await loadScriptOnceGuru('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      }

      const h2c = global.html2canvas;
      const JsPdfCtor = (global.jspdf && global.jspdf.jsPDF) || global.jsPDF;
      if (typeof h2c !== 'function' || typeof JsPdfCtor !== 'function') {
        throw new Error('Library html2canvas / jsPDF tidak tersedia.');
      }

      const sek = await ambilInfoSekolahUntukCetak();
      const dok = bangunDokumenProfilGuru(g, sek);

      // Visible render stage agar hasil PDF tidak pernah kosong
      overlay = document.createElement('div');
      overlay.id = 'guru-pdf-render-stage';
      overlay.style.cssText = [
        'position:fixed', 'top:0', 'left:0', 'width:100vw', 'height:100vh',
        'background:rgba(15,23,42,0.55)', 'z-index:9998', 'overflow:auto',
        'padding:16px', 'display:flex', 'justify-content:center', 'align-items:flex-start'
      ].join(';');

      const styleTag = document.createElement('style');
      styleTag.textContent = dok.cssDokumen;
      overlay.appendChild(styleTag);

      const paper = document.createElement('div');
      paper.className = 'guru-doc-paper';
      paper.style.cssText = 'width:794px; padding:28px 32px; background:#ffffff; box-shadow:0 12px 30px rgba(0,0,0,0.25);';
      paper.innerHTML = dok.innerBody;
      overlay.appendChild(paper);
      document.body.appendChild(overlay);

      const imgs = Array.from(paper.querySelectorAll('img'));
      await Promise.all(imgs.map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise(res => { img.onload = res; img.onerror = res; });
      }));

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

      const pdf = new JsPdfCtor({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const marginMm = 10;
      const contentWidthMm = 210 - marginMm * 2;
      const contentHeightMm = 297 - marginMm * 2;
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
      if (global.Swal) global.Swal.close();
    } catch (err) {
      console.error('[unduhPdfProfilGuru]', err);
      if (global.Swal) {
        global.Swal.fire('Gagal Membuat PDF', (err && err.message) || 'Terjadi kesalahan saat merender PDF.', 'error');
      } else {
        alert('Gagal membuat PDF: ' + ((err && err.message) || String(err)));
      }
    } finally {
      if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }
  }

  async function unduhExcelProfilGuru(docId) {
    const idTarget = str(docId) || currentProfilDocId;
    const g = dataGuruList.find(x => x.id === idTarget);
    if (!g) return alert('Data guru tidak ditemukan untuk diunduh sebagai Excel.');

    const sek = await ambilInfoSekolahUntukCetak();
    const usia = hitungUsiaRealtime(g.tanggalLahir);
    const bup = hitungBUPGuru(g.tanggalLahir);
    const bupTxt = bup.tampil !== '-' ? bup.tampil : ((g.bupBulan && g.bupTahun) ? `${g.bupBulan} ${g.bupTahun}` : '-');
    const bupLengkap = bup.sisaTeks ? `${bupTxt} (${bup.sisaTeks})` : bupTxt;
    const mkTxt = `${g.mkKeseluruhanTahun || 0} Thn ${g.mkKeseluruhanBulan || 0} Bln`;
    const ringJab = hitungRingkasanMkJabatan(g.riwayatJabatan);
    const mkJabAktifTxt = ringJab && ringJab.mkAktif ? `${ringJab.mkAktif.tahun} Thn ${ringJab.mkAktif.bulan} Bln (${ringJab.jabatanTerakhir})` : '-';
    const mkJabTotalTxt = ringJab && ringJab.mkTotal ? `${ringJab.mkTotal.tahun} Thn ${ringJab.mkTotal.bulan} Bln (sejak ${ringJab.tmtPertama})` : '-';
    const tgl = new Date().toISOString().slice(0, 10);
    const cleanNama = (str(g.nama) || 'Guru').replace(/[^a-zA-Z0-9_-]+/g, '_');
    const filename = `Profil_Guru_${cleanNama}_${tgl}.xlsx`;

    const sim = hitungSimulasiPakBkn(g.riwayatPak, profilPakSimMode);
    const simKpText = (sim && !sim.error && sim.simKp)
      ? `Ke Gol. ${sim.kpTargetGol} | Target ${formatAngkaPak(sim.simKp.targetAk)} AK | ${sim.simKp.memenuhi ? 'Memenuhi' : 'Kurang ' + formatAngkaPak(sim.simKp.kurang) + ' AK'} | Est. Baik: ${sim.simKp.skenario[1].estimasiTahun}`
      : (sim && !sim.error ? 'Pangkat Puncak' : '-');
    const simKjText = (sim && !sim.error && sim.simKj)
      ? `Ke ${sim.kjTargetJab} | Target ${formatAngkaPak(sim.simKj.targetAk)} AK | ${sim.simKj.memenuhi ? 'Memenuhi' : 'Kurang ' + formatAngkaPak(sim.simKj.kurang) + ' AK'} | Est. Baik: ${sim.simKj.skenario[1].estimasiTahun}`
      : (sim && !sim.error ? 'Jenjang Puncak' : '-');

    const biodataRows = [
      ['Keterangan', 'Isian'],
      ['Nama Sekolah', sek.namaSekolah],
      ['Tahun Pelajaran / Semester', `${sek.tahunPelajaran} / ${sek.semester}`],
      ['Kode Guru', g.kodeGuru || '-'],
      ['Nama Lengkap', g.nama || '-'],
      ['NIP', g.nip || '-'],
      ['NIK', g.nik || '-'],
      ['NPWP', g.npwp || '-'],
      ['NUPTK', g.nuptk || '-'],
      ['No. Seri Karpeg', g.noSeriKarpeg || '-'],
      ['No. Karis / Karsu', g.noKarisKarsu || '-'],
      ['Jenis Kelamin', g.jk || '-'],
      ['Tempat, Tanggal Lahir', `${g.tempatLahir || '-'}, ${formatTanggalIndo(g.tanggalLahir)}`],
      ['Usia Saat Ini', usia.teks],
      ['Agama / Kebangsaan', `${g.agama || '-'} / ${g.kebangsaan || 'Indonesia'}`],
      ['Email', g.email || '-'],
      ['No. HP', g.noHp || '-'],
      ['Alamat Lengkap', susunAlamatLengkap(g)],
      ['Status Kepegawaian', g.status || '-'],
      ['Jabatan', g.jabatan || '-'],
      ['Pangkat / Golongan Ruang', `${g.pangkat || '-'} (${g.golru || '-'})`],
      ['TMT Pangkat Terakhir', formatTanggalIndo(g.tmtPangkat)],
      ['TMT Capeg', formatTanggalIndo(g.tmtCapeg)],
      ['TMT SK Berkala Terakhir', formatTanggalIndo(g.tmtSkBerkala)],
      ['Tahun Sertifikasi', g.tahunSertifikasi || '-'],
      ['Digaji Menurut', g.digajiMenurut || '-'],
      ['Gaji Pokok', formatRupiah(g.gajiPokok)],
      ['Besar Penghasilan', formatRupiah(g.besarPenghasilan)],
      ['Tanggungan Keluarga', g.tanggunganKeluarga || '-'],
      ['SK Terakhir', g.skTerakhir || '-'],
      ['MK Golongan', `${g.mkGolonganTahun || 0} Thn ${g.mkGolonganBulan || 0} Bln`],
      ['MK CPNS', `${g.mkCpnsTahun || 0} Thn ${g.mkCpnsBulan || 0} Bln`],
      ['MK Keseluruhan', mkTxt],
      ['MK Jabatan Aktif (s.d. Hari Ini)', mkJabAktifTxt],
      ['Total MK Jabatan', mkJabTotalTxt],
      ['BUP (60 Thn)', bupLengkap],
      ['Simulasi BKN - Kenaikan Pangkat', simKpText],
      ['Simulasi BKN - Kenaikan Jabatan', simKjText],
      ['Suami / Istri', `${g.namaPasangan || '-'} (NIP/NIK: ${g.nipNikPasangan || '-'})`],
      ['TTL Pasangan', `${g.tempatLahirPasangan || '-'}, ${formatTanggalIndo(g.tglLahirPasangan)}`],
      ['Pekerjaan / Penghasilan Pasangan', `${g.pekerjaanPasangan || '-'} / ${formatRupiah(g.penghasilanPasangan)}`],
      ['Tanggal Perkawinan / Pasangan Ke', `${formatTanggalIndo(g.tglPerkawinan)} / ${g.pasanganKe || '-'}`],
      ['Ayah (NIK / TTL / Status)', `${g.namaAyah || '-'} (${g.nikAyah || '-'} | ${g.tempatLahirAyah || '-'}, ${formatTanggalIndo(g.tglLahirAyah)} | ${g.statusAyah || '-'})`],
      ['Ibu (NIK / TTL / Status)', `${g.namaIbu || '-'} (${g.nikIbu || '-'} | ${g.tempatLahirIbu || '-'}, ${formatTanggalIndo(g.tglLahirIbu)} | ${g.statusIbu || '-'})`]
    ];

    const sheetsSpec = [
      {
        name: '2_Pendidikan',
        headers: ['No', 'Tingkat', 'Jurusan', 'Nama Sekolah / PT', 'Tahun Mulai', 'Tahun Lulus', 'No. Ijazah', 'Tempat', 'Pejabat', 'Gelar Depan', 'Gelar Belakang'],
        rows: g.riwayatPendidikan.map((r, i) => [i + 1, r.tingkat, r.jurusan, r.namaSekolah, r.tahunMulai, r.tahunLulus, r.noIjazah, r.tempat, r.pejabat, r.gelarDepan, r.gelarBelakang])
      },
      {
        name: '3_Kepangkatan',
        headers: ['No', 'Skema', 'Gol/Ruang', 'Pangkat', 'TMT Mulai', 'TMT Selesai', 'Gaji Pokok', 'MK Thn', 'MK Bln', 'Pejabat', 'No. SK', 'Tgl SK', 'Unit Kerja', 'Keterangan'],
        rows: g.riwayatPekerjaan.map((r, i) => [i + 1, r.skema, r.golongan, r.pangkat, formatTanggalIndo(r.tmtMulai), formatTanggalIndo(r.tmtSelesai), formatRupiah(r.gajiPokok), r.mkTahun || 0, r.mkBulan || 0, r.pejabat, r.noSk, formatTanggalIndo(r.tglSk), r.unitKerja, r.keterangan])
      },
      {
        name: '4_Gaji_Berkala',
        headers: ['No', 'Skema', 'Gol/Ruang', 'No. SK', 'Tgl SK', 'TMT SK', 'Gaji Pokok', 'MK Thn', 'MK Bln'],
        rows: g.riwayatGajiBerkala.map((r, i) => [i + 1, r.skema, r.golongan, r.noSk, formatTanggalIndo(r.tglSk), formatTanggalIndo(r.tmtSk), formatRupiah(r.gajiPokok), r.mkTahun || 0, r.mkBulan || 0])
      },
      {
        name: '5_Jabatan',
        headers: ['No', 'Jabatan', 'TMT Jabatan', 'Tgl SK', 'No. SK', 'MK Jabatan Thn', 'MK Jabatan Bln'],
        rows: g.riwayatJabatan.map((r, i) => [i + 1, r.jabatan, formatTanggalIndo(r.tmtJabatan), formatTanggalIndo(r.tglSk), r.noSk, r.mkTahun || 0, r.mkBulan || 0])
      },
      {
        name: '6_Mutasi',
        headers: ['No', 'Unit Asal', 'Unit Baru', 'TMT Mutasi', 'Tgl SK', 'No. SK', 'Pejabat', 'Keterangan'],
        rows: g.riwayatMutasi.map((r, i) => [i + 1, r.unitKerjaAsal, r.unitKerjaBaru, formatTanggalIndo(r.tmtMutasi), formatTanggalIndo(r.tglSk), r.noSk, r.pejabat, r.keterangan])
      },
      {
        name: '7_PAK',
        headers: ['No', 'Golongan', 'Jabatan Guru', 'Tahun', 'Periode', 'Predikat', 'Nilai PAK', 'Kumulatif', 'Tgl PAK', 'No. SK PAK', 'Keterangan'],
        rows: g.riwayatPak.map((r, i) => [i + 1, r.golongan, r.jabatan, r.tahunPak, r.periodePak, r.predikat, r.nilaiPak, r.totalKumulatif, formatTanggalIndo(r.tglPak), r.noSkPak, r.keterangan])
      },
      {
        name: '8_Prestasi',
        headers: ['No', 'Tahun', 'Jenis', 'Nama Prestasi', 'Tingkat', 'Juara', 'Tgl Sertifikat', 'No. Sertifikat', 'Keterangan'],
        rows: g.riwayatPrestasi.map((r, i) => [i + 1, r.tahun, r.jenis, r.nama, r.tingkat, r.juara, formatTanggalIndo(r.tglSertifikat), r.noSertifikat, r.keterangan])
      },
      {
        name: '9_Penghargaan',
        headers: ['No', 'Tahun', 'Jenis', 'Nama Penghargaan', 'Tingkat', 'Predikat', 'Tgl Sertifikat', 'No. Sertifikat', 'Keterangan'],
        rows: g.riwayatPenghargaan.map((r, i) => [i + 1, r.tahun, r.jenis, r.nama, r.tingkat, r.juara, formatTanggalIndo(r.tglSertifikat), r.noSertifikat, r.keterangan])
      },
      {
        name: '10_Hasil_Karya',
        headers: ['No', 'Nama Karya', 'Tahun', 'Status Publikasi', 'Tgl Publikasi'],
        rows: g.riwayatHasilKarya.map((r, i) => [i + 1, r.nama, r.tahun, r.statusPublikasi, r.statusPublikasi === 'Belum Dipublikasikan' ? '-' : formatTanggalIndo(r.tglPublikasi)])
      },
      {
        name: '11_Diklat',
        headers: ['No', 'Nama Diklat', 'JP', 'Tgl Pelaksanaan', 'No. Sertifikat', 'Tgl Sertifikat', 'Penyelenggara', 'Keterangan'],
        rows: g.riwayatDiklat.map((r, i) => [i + 1, r.nama, r.lamaJp, formatTanggalIndo(r.tglPelaksanaan), r.noSertifikat, formatTanggalIndo(r.tglSertifikat), r.penyelenggara, r.keterangan])
      },
      {
        name: '12_Data_Anak',
        headers: ['No', 'Nama Anak', 'NIK Anak', 'Tempat Lahir', 'Tgl Lahir', 'Status Anak', 'Dari Istri/Suami Ke', 'Jenis Kelamin', 'Tunjangan', 'Status Kawin', 'Status Bekerja', 'Status Sekolah/Kuliah', 'Petugas Pengadilan Khusus (aa)'],
        rows: g.dataAnak.map((a, i) => [i + 1, a.nama, a.nik, a.tempatLahir, formatTanggalIndo(a.tglLahir), a.statusAnak, a.dariPasanganKe, a.jk, a.tunjangan, a.statusKawin, a.statusBekerja, a.statusSekolah, a.petugasPengadilan])
      }
    ];

    // Prioritas 1: ExcelJS (styling rapi sesuai standar SI IPIN)
    if (global.ExcelJS) {
      try {
        const wb = new global.ExcelJS.Workbook();
        wb.creator = 'SI IPIN';
        wb.created = new Date();

        const wsBio = setupExcelSheet(wb, '1_Biodata_Guru', biodataRows[0], 'FF1E3A8A');
        wsBio.getColumn(1).width = 34;
        wsBio.getColumn(2).width = 64;
        wsBio.getColumn(2).numFmt = '@';
        biodataRows.slice(1).forEach(r => {
          const row = wsBio.addRow(r);
          row.getCell(1).font = { bold: true };
          row.eachCell(c => {
            c.border = {
              top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
              left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
              bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
              right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
            };
            c.alignment = { vertical: 'top', wrapText: true };
          });
        });

        sheetsSpec.forEach(s => {
          const ws = setupExcelSheet(wb, s.name, s.headers, 'FF0F172A');
          applyTextFormatToSheetCols(ws, s.headers);
          if (s.rows.length) {
            s.rows.forEach(r => {
              const row = ws.addRow(r.map(v => (v === undefined || v === null || v === '') ? '-' : v));
              row.eachCell(c => {
                c.border = {
                  top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                  left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                  bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                  right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
                };
                c.alignment = { vertical: 'top', wrapText: true };
              });
            });
          } else {
            ws.addRow(['-', 'Tidak ada data']);
          }
        });

        const buffer = await wb.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        return;
      } catch (err) {
        console.error('[unduhExcelProfilGuru:ExcelJS]', err);
      }
    }

    // Fallback: SheetJS (XLSX)
    if (global.XLSX) {
      const wb = global.XLSX.utils.book_new();
      const wsBio = global.XLSX.utils.aoa_to_sheet(biodataRows);
      wsBio['!cols'] = [{ wch: 34 }, { wch: 64 }];
      global.XLSX.utils.book_append_sheet(wb, wsBio, '1_Biodata_Guru');

      sheetsSpec.forEach(s => {
        const aoa = [s.headers].concat(s.rows.length ? s.rows : [['-', 'Tidak ada data']]);
        const ws = global.XLSX.utils.aoa_to_sheet(aoa);
        ws['!cols'] = s.headers.map(h => ({ wch: Math.max(14, h.length + 5) }));
        global.XLSX.utils.book_append_sheet(wb, ws, s.name.slice(0, 31));
      });

      global.XLSX.writeFile(wb, filename);
      return;
    }

    alert('Library ExcelJS maupun SheetJS (XLSX) belum dimuat pada halaman.');
  }

  // ==========================================================================
  // 10. TEMPLATE EXCEL 12 SHEET (SELARAS PROFIL v2.3) & IMPOR PINTAR v3.4
  // ==========================================================================
  function setupExcelSheet(wb, name, headers, fillArgb) {
    const ws = wb.addWorksheet(name);
    const row = ws.addRow(headers);
    row.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
    row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb || 'FF1E3A8A' } };
    row.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    row.height = 26;
    headers.forEach((h, i) => {
      ws.getColumn(i + 1).width = Math.max(16, Math.min(32, h.length + 5));
    });
    ws.views = [{ state: 'frozen', ySplit: 1 }];
    return ws;
  }

  const TEXT_COL_HEADERS = new Set([
    'Kode Guru', 'NIP', 'NIK', 'NPWP', 'NUPTK', 'No Seri Karpeg', 'No Karis Karsu',
    'No HP', 'RT', 'RW', 'NIP NIK Pasangan', 'NIK Ayah', 'NIK Ibu', 'NIK Anak',
    'No Ijazah', 'No. Ijazah', 'No SK', 'No. SK', 'No SK PAK', 'No. SK PAK',
    'No Sertifikat', 'No. Sertifikat'
  ]);

  function applyTextFormatToSheetCols(ws, headers) {
    headers.forEach((h, idx) => {
      if (TEXT_COL_HEADERS.has(h)) {
        ws.getColumn(idx + 1).numFmt = '@';
      }
    });
  }

  function tambahBarisExcelRapi(ws, values, rowIndex) {
    const r = ws.addRow(values.map(v => (v === null || v === undefined ? '' : String(v))));
    r.font = { size: 10 };
    r.alignment = { vertical: 'middle', wrapText: false };
    r.eachCell({ includeEmpty: true }, (cell) => {
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
        right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
      };
      if (rowIndex % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
      }
    });
  }

  async function downloadTemplateGuru(mode) {
    if (!global.ExcelJS) {
      alert('Library ExcelJS belum dimuat di halaman.');
      return;
    }

    if (!mode) {
      if (global.Swal) {
        const res = await global.Swal.fire({
          title: 'Pilih Template Excel (12 Sheet)',
          text: 'Ingin mengunduh template kosongan atau yang sudah terisi data guru saat ini?',
          icon: 'question',
          showDenyButton: true,
          showCancelButton: true,
          confirmButtonText: '<i class="fas fa-users me-1"></i> Template + Data Guru',
          denyButtonText: '<i class="fas fa-file me-1"></i> Template Kosongan',
          cancelButtonText: 'Batal',
          confirmButtonColor: '#198754',
          denyButtonColor: '#0d6efd'
        });
        if (res.isConfirmed) mode = 'isi';
        else if (res.isDenied) mode = 'kosong';
        else return;
      } else {
        const isi = confirm('Klik OK untuk mengunduh Template + Data Guru Saat Ini.\nKlik Cancel untuk mengunduh Template Kosongan.');
        mode = isi ? 'isi' : 'kosong';
      }
    }

    const withData = (mode === 'isi');

    try {
      let sumberGuru = Array.isArray(dataGuruList) ? dataGuruList : [];
      if (withData && !sumberGuru.length) {
        await loadDataGuru();
        sumberGuru = Array.isArray(dataGuruList) ? dataGuruList : [];
      }
      if (withData && !sumberGuru.length) {
        if (global.Swal) {
          global.Swal.fire({ icon: 'info', title: 'Data Guru Kosong', text: 'Belum ada data guru di database. Silakan pilih Template Kosongan.' });
        } else {
          alert('Belum ada data guru di database. Silakan pilih Template Kosongan.');
        }
        return;
      }

      const isRmd = document.body.classList.contains('siipin-theme-ramadhan');
      const mainColor = isRmd ? 'FF065F46' : 'FF1E3A8A';
      const subColor  = isRmd ? 'FF047857' : 'FF0F766E';
      const wb = new global.ExcelJS.Workbook();

      // 60 Kolom Utama (selaras 100% Modul Profil Pro v2.3)
      const h1 = [
        'Kode Guru', 'Nama Lengkap', 'NIP', 'NIK', 'NPWP', 'NUPTK', 'No Seri Karpeg', 'No Karis Karsu',
        'Jenis Kelamin', 'Tempat Lahir', 'Tanggal Lahir', 'Agama', 'Kebangsaan', 'Email', 'No HP',
        'Dusun', 'RT', 'RW', 'Desa', 'Kecamatan', 'Kabupaten',
        'Status Kepegawaian', 'Jabatan', 'Pangkat', 'Golru', 'TMT Pangkat Terakhir', 'TMT Capeg',
        'TMT SK Berkala Terakhir', 'Tahun Sertifikasi', 'Digaji Menurut', 'Gaji Pokok', 'Besarnya Penghasilan',
        'Tanggungan Keluarga', 'SK Terakhir', 'MK Golongan Tahun', 'MK Golongan Bulan', 'MK CPNS Tahun', 'MK CPNS Bulan',
        'MK Keseluruhan Tahun', 'MK Keseluruhan Bulan', 'BUP Bulan', 'BUP Tahun',
        'Nama Pasangan', 'Tempat Lahir Pasangan', 'Tgl Lahir Pasangan', 'NIP NIK Pasangan', 'Pekerjaan Pasangan',
        'Tgl Perkawinan', 'Pasangan Ke', 'Penghasilan Pasangan',
        'NIK Ayah', 'Nama Ayah', 'Tempat Lahir Ayah', 'Tgl Lahir Ayah', 'Status Ayah',
        'NIK Ibu', 'Nama Ibu', 'Tempat Lahir Ibu', 'Tgl Lahir Ibu', 'Status Ibu'
      ];
      const h2 = ['Kode Guru', 'NIP', 'NIK', 'Nama Guru', 'Tingkat', 'Jurusan', 'Nama Sekolah', 'Tahun Mulai', 'Tahun Lulus', 'No Ijazah', 'Tempat', 'Pejabat', 'Gelar Depan', 'Gelar Belakang'];
      const h3 = ['Kode Guru', 'NIP', 'NIK', 'Nama Guru', 'Skema', 'Golongan', 'Pangkat', 'TMT Mulai', 'TMT Selesai', 'Gaji Pokok', 'MK Tahun', 'MK Bulan', 'Pejabat', 'No SK', 'Tgl SK', 'Unit Kerja', 'Keterangan'];
      const h4 = ['Kode Guru', 'NIP', 'NIK', 'Nama Guru', 'Skema', 'Golongan', 'No SK', 'Tgl SK', 'TMT SK', 'Gaji Pokok', 'MK Tahun', 'MK Bulan'];
      const h5 = ['Kode Guru', 'NIP', 'NIK', 'Nama Guru', 'Jabatan', 'TMT Jabatan', 'Tgl SK', 'No SK', 'MK Jabatan Tahun', 'MK Jabatan Bulan'];
      const h6 = ['Kode Guru', 'NIP', 'NIK', 'Nama Guru', 'Unit Kerja Asal', 'Unit Kerja Baru', 'TMT Mutasi', 'Tgl SK', 'No SK', 'Pejabat', 'Keterangan'];
      const h7 = ['Kode Guru', 'NIP', 'NIK', 'Nama Guru', 'Golongan', 'Jabatan Guru', 'Tahun PAK', 'Periode PAK', 'Predikat', 'Nilai PAK', 'Total Kumulatif', 'Tgl PAK', 'No SK PAK', 'Keterangan'];
      const h8 = ['Kode Guru', 'NIP', 'NIK', 'Nama Guru', 'Tahun', 'Jenis', 'Nama Prestasi', 'Tingkat', 'Juara', 'Tgl Sertifikat', 'No Sertifikat', 'Keterangan'];
      const h9 = ['Kode Guru', 'NIP', 'NIK', 'Nama Guru', 'Tahun', 'Jenis', 'Nama Penghargaan', 'Tingkat', 'Juara', 'Tgl Sertifikat', 'No Sertifikat', 'Keterangan'];
      const h10 = ['Kode Guru', 'NIP', 'NIK', 'Nama Guru', 'Nama Karya', 'Tahun', 'Status Publikasi', 'Tgl Publikasi'];
      const h11 = ['Kode Guru', 'NIP', 'NIK', 'Nama Guru', 'Nama Diklat', 'Lama JP', 'Tgl Pelaksanaan', 'No Sertifikat', 'Tgl Sertifikat', 'Penyelenggara', 'Keterangan'];
      // 16 Kolom Data Anak (4 kunci guru + 12 kolom resmi Profil)
      const h12 = ['Kode Guru', 'NIP', 'NIK', 'Nama Guru', 'Nama Anak', 'NIK Anak', 'Tempat Lahir', 'Tgl Lahir', 'Status Anak', 'Dari Istri/Suami Ke', 'Jenis Kelamin', 'Tunjangan', 'Status Kawin', 'Status Bekerja', 'Status Sekolah/Kuliah', 'Petugas Pengadilan Khusus (aa)'];

      const ws1  = setupExcelSheet(wb, '1_Data_Utama', h1, mainColor);
      const ws2  = setupExcelSheet(wb, '2_Riwayat_Pendidikan', h2, subColor);
      const ws3  = setupExcelSheet(wb, '3_Riwayat_Kepangkatan', h3, subColor);
      const ws4  = setupExcelSheet(wb, '4_Riwayat_Gaji_Berkala', h4, subColor);
      const ws5  = setupExcelSheet(wb, '5_Riwayat_Jabatan', h5, subColor);
      const ws6  = setupExcelSheet(wb, '6_Riwayat_Mutasi', h6, subColor);
      const ws7  = setupExcelSheet(wb, '7_Riwayat_PAK', h7, subColor);
      const ws8  = setupExcelSheet(wb, '8_Riwayat_Prestasi', h8, subColor);
      const ws9  = setupExcelSheet(wb, '9_Riwayat_Penghargaan', h9, subColor);
      const ws10 = setupExcelSheet(wb, '10_Riwayat_Hasil_Karya', h10, subColor);
      const ws11 = setupExcelSheet(wb, '11_Riwayat_Diklat', h11, subColor);
      const ws12 = setupExcelSheet(wb, '12_Data_Anak', h12, subColor);

      [[ws1, h1], [ws2, h2], [ws3, h3], [ws4, h4], [ws5, h5], [ws6, h6], [ws7, h7], [ws8, h8], [ws9, h9], [ws10, h10], [ws11, h11], [ws12, h12]]
        .forEach(([ws, hdr]) => applyTextFormatToSheetCols(ws, hdr));

      if (withData) {
        const cnt = { s2: 0, s3: 0, s4: 0, s5: 0, s6: 0, s7: 0, s8: 0, s9: 0, s10: 0, s11: 0, s12: 0 };
        sumberGuru.forEach((g, idx) => {
          const bup = hitungBUPGuru(g.tanggalLahir);
          tambahBarisExcelRapi(ws1, [
            g.kodeGuru, g.nama, g.nip, g.nik, g.npwp, g.nuptk, g.noSeriKarpeg, g.noKarisKarsu,
            g.jk, g.tempatLahir, g.tanggalLahir, g.agama, g.kebangsaan || 'Indonesia', g.email, g.noHp,
            g.dusun, g.rt, g.rw, g.desa, g.kecamatan, g.kabupaten,
            g.status, g.jabatan, g.pangkat, g.golru, g.tmtPangkat, g.tmtCapeg,
            g.tmtSkBerkala, g.tahunSertifikasi, g.digajiMenurut, g.gajiPokok, g.besarPenghasilan,
            g.tanggunganKeluarga, g.skTerakhir, g.mkGolonganTahun, g.mkGolonganBulan, g.mkCpnsTahun, g.mkCpnsBulan,
            g.mkKeseluruhanTahun, g.mkKeseluruhanBulan, bup.bulan || g.bupBulan, bup.tahun || g.bupTahun,
            g.namaPasangan, g.tempatLahirPasangan, g.tglLahirPasangan, g.nipNikPasangan, g.pekerjaanPasangan,
            g.tglPerkawinan, g.pasanganKe, g.penghasilanPasangan,
            g.nikAyah, g.namaAyah, g.tempatLahirAyah, g.tglLahirAyah, g.statusAyah,
            g.nikIbu, g.namaIbu, g.tempatLahirIbu, g.tglLahirIbu, g.statusIbu
          ], idx);

          (g.riwayatPendidikan || []).forEach(r => tambahBarisExcelRapi(ws2, [g.kodeGuru, g.nip, g.nik, g.nama, r.tingkat, r.jurusan, r.namaSekolah, r.tahunMulai, r.tahunLulus, r.noIjazah, r.tempat, r.pejabat, r.gelarDepan, r.gelarBelakang], cnt.s2++));
          (g.riwayatPekerjaan || []).forEach(r => tambahBarisExcelRapi(ws3, [g.kodeGuru, g.nip, g.nik, g.nama, r.skema || r.kategori, r.golongan, r.pangkat, r.tmtMulai, r.tmtSelesai, r.gajiPokok, r.mkTahun, r.mkBulan, r.pejabat, r.noSk, r.tglSk, r.unitKerja, r.keterangan], cnt.s3++));
          (g.riwayatGajiBerkala || []).forEach(r => tambahBarisExcelRapi(ws4, [g.kodeGuru, g.nip, g.nik, g.nama, r.skema, r.golongan, r.noSk, r.tglSk, r.tmtSk, r.gajiPokok, r.mkTahun, r.mkBulan], cnt.s4++));
          (g.riwayatJabatan || []).forEach(r => tambahBarisExcelRapi(ws5, [g.kodeGuru, g.nip, g.nik, g.nama, r.jabatan, r.tmtJabatan, r.tglSk, r.noSk, r.mkTahun, r.mkBulan], cnt.s5++));
          (g.riwayatMutasi || []).forEach(r => tambahBarisExcelRapi(ws6, [g.kodeGuru, g.nip, g.nik, g.nama, r.unitKerjaAsal, r.unitKerjaBaru, r.tmtMutasi, r.tglSk, r.noSk, r.pejabat, r.keterangan], cnt.s6++));
          (g.riwayatPak || []).forEach(r => tambahBarisExcelRapi(ws7, [g.kodeGuru, g.nip, g.nik, g.nama, r.golongan, r.jabatan, r.tahunPak, r.periodePak, r.predikat, r.nilaiPak, r.totalKumulatif, r.tglPak, r.noSkPak, r.keterangan], cnt.s7++));
          (g.riwayatPrestasi || []).forEach(r => tambahBarisExcelRapi(ws8, [g.kodeGuru, g.nip, g.nik, g.nama, r.tahun, r.jenis, r.nama, r.tingkat, r.juara, r.tglSertifikat, r.noSertifikat, r.keterangan], cnt.s8++));
          (g.riwayatPenghargaan || []).forEach(r => tambahBarisExcelRapi(ws9, [g.kodeGuru, g.nip, g.nik, g.nama, r.tahun, r.jenis, r.nama, r.tingkat, r.juara, r.tglSertifikat, r.noSertifikat, r.keterangan], cnt.s9++));
          (g.riwayatHasilKarya || []).forEach(r => tambahBarisExcelRapi(ws10, [g.kodeGuru, g.nip, g.nik, g.nama, r.nama, r.tahun, r.statusPublikasi, r.statusPublikasi === 'Belum Dipublikasikan' ? '' : r.tglPublikasi], cnt.s10++));
          (g.riwayatDiklat || []).forEach(r => tambahBarisExcelRapi(ws11, [g.kodeGuru, g.nip, g.nik, g.nama, r.nama, r.lamaJp, r.tglPelaksanaan, r.noSertifikat, r.tglSertifikat, r.penyelenggara, r.keterangan], cnt.s11++));
          (g.dataAnak || []).forEach(a => tambahBarisExcelRapi(ws12, [g.kodeGuru, g.nip, g.nik, g.nama, a.nama, a.nik, a.tempatLahir, a.tglLahir, a.statusAnak, a.dariPasanganKe, a.jk, a.tunjangan, a.statusKawin, a.statusBekerja, a.statusSekolah, a.petugasPengadilan], cnt.s12++));
        });
      }

      const buf = await wb.xlsx.writeBuffer();
      const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const tgl = new Date().toISOString().slice(0, 10);
      a.download = withData
        ? `Template_Data_Guru_Terisi_SIIPIN_12Sheet_${tgl}.xlsx`
        : 'Template_Kosong_Data_Guru_SIIPIN_12Sheet.xlsx';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch (err) {
      alert('Gagal membuat template Excel: ' + err.message);
    }
  }

  function createHeaderGetter(headerRow) {
    const map = {};
    headerRow.eachCell((cell, colNum) => {
      const k = normHeader(cell.text || cell.value);
      if (k) map[k] = colNum;
    });
    return (row, aliases, isDate) => {
      for (const a of aliases) {
        const idx = map[normHeader(a)];
        if (idx) {
          const val = row.getCell(idx).value;
          const raw = (val && typeof val === 'object' && val.text) ? val.text : val;
          return isDate ? parseExcelDate(raw) : str(raw);
        }
      }
      return '';
    };
  }

  function bukaModalImpor() {
    initGuruProUI();
    imporPreviewList = [];
    const st = document.getElementById('impor-guru-status');
    const wrap = document.getElementById('impor-guru-preview-wrap');
    const opt = document.getElementById('impor-opt-wrap');
    const btn = document.getElementById('btnProsesImporGuru');
    const chk = document.getElementById('chkImporOverwriteEmpty');
    if (st) st.innerHTML = '';
    if (wrap) wrap.classList.add('d-none');
    if (opt) opt.classList.add('d-none');
    if (btn) btn.classList.add('d-none');
    if (chk) chk.checked = false;
    showModalById('modalImporGuruPro');
  }

  function updateTombolImporSummary() {
    const btn = document.getElementById('btnProsesImporGuru');
    if (!btn) return;
    const dipilih = imporPreviewList.filter(r => r.selected);
    const nBaru = dipilih.filter(r => r.status === 'BARU').length;
    const nUbah = dipilih.filter(r => r.status !== 'BARU').length;

    btn.classList.toggle('d-none', !imporPreviewList.length);
    btn.disabled = dipilih.length === 0;
    btn.innerHTML = `<i class="fas fa-database me-1"></i> Terapkan Impor (${nBaru} Baru, ${nUbah} Perubahan)`;

    const chkAll = document.getElementById('chkPilihSemuaImporGuru');
    if (chkAll && imporPreviewList.length) {
      chkAll.checked = imporPreviewList.every(r => r.selected);
    }
  }

  function renderTabelPreviewImporGuru() {
    const tbody = document.getElementById('body-preview-impor-guru');
    const st = document.getElementById('impor-guru-status');
    if (!tbody) return;

    const totalBaru = imporPreviewList.filter(r => r.status === 'BARU').length;
    const totalUbah = imporPreviewList.filter(r => r.status === 'UBAH').length;
    const totalSama = imporPreviewList.filter(r => r.status === 'SAMA').length;

    if (st) {
      st.innerHTML = `
        <div class="alert alert-light border py-2 px-3 small d-flex flex-wrap align-items-center justify-content-between gap-2 mb-0">
          <div>Terbaca <b>${imporPreviewList.length}</b> baris guru:</div>
          <div class="d-flex flex-wrap gap-2">
            <span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1"><i class="fas fa-user-plus me-1"></i>${totalBaru} Tambah Data Baru</span>
            <span class="badge bg-warning-subtle text-dark border border-warning-subtle px-2 py-1"><i class="fas fa-edit me-1"></i>${totalUbah} Ajukan Perubahan</span>
            <span class="badge bg-secondary-subtle text-secondary border px-2 py-1"><i class="fas fa-check me-1"></i>${totalSama} Tidak Berubah (dilewati)</span>
          </div>
        </div>`;
    }

    tbody.innerHTML = imporPreviewList.map((row, idx) => {
      const it = row.item;
      let badge = '';
      let rincian = '';

      if (row.status === 'BARU') {
        badge = `<span class="badge bg-success">TAMBAH BARU</span><div class="small text-muted mt-1" style="font-size:.72rem;">Kode/NIP/NIK baru</div>`;
        const riw = IMPOR_ARRAY_FIELDS
          .map(([k, lbl]) => (it[k] && it[k].length ? `${lbl.replace('Riwayat ', '')}: ${it[k].length}` : ''))
          .filter(Boolean).join(', ');
        rincian = `<div class="small text-success fw-semibold">Data guru baru</div><div class="small text-muted">${escHtml(riw || 'Data Utama')}</div>`;
      } else if (row.status === 'UBAH') {
        badge = `<span class="badge bg-warning text-dark">AJUKAN PERUBAHAN</span><div class="small text-muted mt-1" style="font-size:.72rem;">Cocok: ${escHtml(row.matchBy)}</div>`;
        const maxShow = 4;
        const listHtml = row.changes.slice(0, maxShow).map(c =>
          `<div class="small"><b>${escHtml(c.label)}:</b> <span class="text-decoration-line-through text-danger">${escHtml(c.from)}</span> <i class="fas fa-arrow-right mx-1 text-muted" style="font-size:.7rem;"></i> <span class="text-success fw-semibold">${escHtml(c.to)}</span></div>`
        ).join('');
        const sisa = row.changes.length > maxShow ? `<div class="small text-primary">+${row.changes.length - maxShow} perubahan lainnya</div>` : '';
        rincian = listHtml + sisa;
      } else {
        badge = `<span class="badge bg-secondary">TIDAK BERUBAH</span><div class="small text-muted mt-1" style="font-size:.72rem;">Cocok: ${escHtml(row.matchBy)}</div>`;
        rincian = `<span class="small text-muted">100% sama dengan data di database</span>`;
      }

      const rowClass = row.status === 'SAMA' ? 'table-light text-muted' : '';
      return `
        <tr class="${rowClass}">
          <td class="text-center">
            <input type="checkbox" class="form-check-input" ${row.selected ? 'checked' : ''} onchange="toggleBarisImporGuru(${idx}, this.checked)">
          </td>
          <td>${idx + 1}</td>
          <td class="text-nowrap">${badge}</td>
          <td class="text-nowrap">${escHtml(it.kodeGuru || '-')}</td>
          <td class="fw-semibold">${escHtml(it.nama)}</td>
          <td class="small text-nowrap">
            <div>NIP: ${escHtml(it.nip || '-')}</div>
            <div class="text-muted">NIK: ${escHtml(it.nik || '-')}</div>
          </td>
          <td style="min-width:240px;">${rincian}</td>
        </tr>`;
    }).join('');

    updateTombolImporSummary();
  }

  function recalcPreviewImporGuru() {
    const overwriteEmpty = !!document.getElementById('chkImporOverwriteEmpty')?.checked;
    imporPreviewList = imporPreviewList.map(row => {
      const diff = gabungkanDanHitungPerubahanGuru(row.item, row.existing, overwriteEmpty);
      return {
        ...row,
        merged: diff.merged,
        changes: diff.changes,
        status: diff.status,
        selected: diff.status === 'BARU' || diff.status === 'UBAH'
      };
    });
    renderTabelPreviewImporGuru();
  }

  function toggleBarisImporGuru(idx, checked) {
    if (imporPreviewList[idx]) {
      imporPreviewList[idx].selected = !!checked;
      updateTombolImporSummary();
    }
  }

  function togglePilihSemuaImporGuru(checked) {
    imporPreviewList.forEach(r => { r.selected = !!checked; });
    renderTabelPreviewImporGuru();
  }

  async function handleFileImporSelected(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!global.ExcelJS) { alert('Library ExcelJS belum tersedia.'); return; }

    const st = document.getElementById('impor-guru-status');
    if (st) st.innerHTML = `<div class="alert alert-info py-2 small"><i class="fas fa-spinner fa-spin me-2"></i>Membaca file <b>${escHtml(file.name)}</b>...</div>`;

    try {
      const buf = await file.arrayBuffer();
      const wb = new global.ExcelJS.Workbook();
      await wb.xlsx.load(buf);

      const wsMain = wb.worksheets[0];
      if (!wsMain) throw new Error('File Excel tidak memiliki sheet.');

      const getMain = createHeaderGetter(wsMain.getRow(1));
      const parsed = [];

      wsMain.eachRow((row, rowNum) => {
        if (rowNum === 1) return;
        const nama = getMain(row, ['Nama Lengkap', 'Nama Guru', 'Nama']);
        if (!nama) return;

        parsed.push({
          kodeGuru: getMain(row, ['Kode Guru', 'Kode']),
          nama,
          nip: getMain(row, ['NIP']),
          nik: getMain(row, ['NIK']),
          npwp: getMain(row, ['NPWP']),
          nuptk: getMain(row, ['NUPTK']),
          noSeriKarpeg: getMain(row, ['No Seri Karpeg', 'No. Seri Karpeg', 'Karpeg']),
          noKarisKarsu: getMain(row, ['No Karis Karsu', 'No. Karis / Karsu', 'No Karis/Karsu', 'Karis Karsu']),
          jk: normJk(getMain(row, ['Jenis Kelamin', 'JK'])),
          tempatLahir: getMain(row, ['Tempat Lahir']),
          tanggalLahir: getMain(row, ['Tanggal Lahir', 'Tgl Lahir'], true),
          agama: getMain(row, ['Agama']),
          kebangsaan: getMain(row, ['Kebangsaan']) || 'Indonesia',
          email: getMain(row, ['Email']),
          noHp: getMain(row, ['No HP', 'No. HP', 'No WA', 'HP']),
          dusun: getMain(row, ['Dusun']),
          rt: getMain(row, ['RT']),
          rw: getMain(row, ['RW']),
          desa: getMain(row, ['Desa', 'Desa / Kelurahan', 'Desa/Kelurahan']),
          kecamatan: getMain(row, ['Kecamatan']),
          kabupaten: getMain(row, ['Kabupaten', 'Kabupaten / Kota', 'Kabupaten/Kota']),
          status: getMain(row, ['Status Kepegawaian', 'Status']),
          jabatan: getMain(row, ['Jabatan']),
          pangkat: getMain(row, ['Pangkat']),
          golru: getMain(row, ['Golru', 'Golongan']),
          tmtPangkat: getMain(row, ['TMT Pangkat Terakhir', 'TMT Pangkat'], true),
          tmtCapeg: getMain(row, ['TMT Capeg'], true),
          tmtSkBerkala: getMain(row, ['TMT SK Berkala Terakhir', 'TMT SK Berkala'], true),
          tahunSertifikasi: getMain(row, ['Tahun Sertifikasi']),
          digajiMenurut: getMain(row, ['Digaji Menurut']),
          gajiPokok: getMain(row, ['Gaji Pokok']),
          besarPenghasilan: getMain(row, ['Besarnya Penghasilan', 'Besar Penghasilan']),
          tanggunganKeluarga: getMain(row, ['Tanggungan Keluarga']),
          skTerakhir: getMain(row, ['SK Terakhir', 'SK Terakhir Yang Dimiliki']),
          mkGolonganTahun: getMain(row, ['MK Golongan Tahun', 'MK Gol Tahun']),
          mkGolonganBulan: getMain(row, ['MK Golongan Bulan', 'MK Gol Bulan']),
          mkCpnsTahun: getMain(row, ['MK CPNS Tahun']),
          mkCpnsBulan: getMain(row, ['MK CPNS Bulan']),
          namaPasangan: getMain(row, ['Nama Pasangan', 'Nama Suami/Istri']),
          tempatLahirPasangan: getMain(row, ['Tempat Lahir Pasangan']),
          tglLahirPasangan: getMain(row, ['Tgl Lahir Pasangan', 'Tanggal Lahir Pasangan'], true),
          nipNikPasangan: getMain(row, ['NIP NIK Pasangan', 'NIP/NIK Pasangan']),
          pekerjaanPasangan: getMain(row, ['Pekerjaan Pasangan']),
          tglPerkawinan: getMain(row, ['Tgl Perkawinan', 'Tanggal Perkawinan'], true),
          pasanganKe: getMain(row, ['Pasangan Ke', 'Istri/Suami Ke']),
          penghasilanPasangan: getMain(row, ['Penghasilan Pasangan']),
          nikAyah: getMain(row, ['NIK Ayah']),
          namaAyah: getMain(row, ['Nama Ayah']),
          tempatLahirAyah: getMain(row, ['Tempat Lahir Ayah']),
          tglLahirAyah: getMain(row, ['Tgl Lahir Ayah', 'Tanggal Lahir Ayah'], true),
          statusAyah: getMain(row, ['Status Ayah']),
          nikIbu: getMain(row, ['NIK Ibu']),
          namaIbu: getMain(row, ['Nama Ibu']),
          tempatLahirIbu: getMain(row, ['Tempat Lahir Ibu']),
          tglLahirIbu: getMain(row, ['Tgl Lahir Ibu', 'Tanggal Lahir Ibu'], true),
          statusIbu: getMain(row, ['Status Ibu']),
          riwayatPendidikan: [], riwayatPekerjaan: [], riwayatGajiBerkala: [],
          riwayatJabatan: [], riwayatMutasi: [], riwayatPak: [],
          riwayatPrestasi: [], riwayatPenghargaan: [], riwayatHasilKarya: [],
          riwayatDiklat: [], dataAnak: []
        });
      });

      const maps = buildGuruLookupMaps(parsed);

      const bacaSheetRiwayat = (nameContains, fieldName, mapper) => {
        const ws = wb.worksheets.find(s => normHeader(s.name).includes(normHeader(nameContains)));
        if (!ws) return;
        const get = createHeaderGetter(ws.getRow(1));
        ws.eachRow((row, rn) => {
          if (rn === 1) return;
          const k = get(row, ['Kode Guru', 'Kode']);
          const nip = get(row, ['NIP']);
          const nik = get(row, ['NIK']);
          const nm = get(row, ['Nama Guru', 'Nama Lengkap', 'Nama']);
          const item = mapper(get, row);
          if (item && Object.values(item).some(Boolean)) {
            pushToMatchedGuru(maps, k, nip, nik, nm, fieldName, item);
          }
        });
      };

      bacaSheetRiwayat('pendidikan', 'riwayatPendidikan', (g, r) => ({
        tingkat: g(r, ['Tingkat', 'Tingkat Pendidikan']), jurusan: g(r, ['Jurusan']), namaSekolah: g(r, ['Nama Sekolah', 'Nama Perguruan Tinggi/Sekolah']),
        tahunMulai: g(r, ['Tahun Mulai']), tahunLulus: g(r, ['Tahun Lulus']), noIjazah: g(r, ['No Ijazah', 'No. Ijazah']),
        tempat: g(r, ['Tempat']), pejabat: g(r, ['Pejabat', 'Pejabat Penandatangan']), gelarDepan: g(r, ['Gelar Depan']), gelarBelakang: g(r, ['Gelar Belakang'])
      }));
      bacaSheetRiwayat('kepangkatan', 'riwayatPekerjaan', (g, r) => {
        const gol = g(r, ['Golongan', 'Gol / Ruang', 'Gol/Ruang']);
        const sk = inferKategoriGolongan(gol, g(r, ['Skema', 'Kategori']));
        return {
          skema: sk, kategori: sk, golongan: gol, pangkat: g(r, ['Pangkat']) || getPangkatDariGol(sk, gol),
          tmtMulai: g(r, ['TMT Mulai', 'TMT Gol Mulai'], true), tmtSelesai: g(r, ['TMT Selesai', 'TMT Gol Selesai'], true), gajiPokok: g(r, ['Gaji Pokok']),
          mkTahun: g(r, ['MK Tahun']), mkBulan: g(r, ['MK Bulan']), pejabat: g(r, ['Pejabat', 'Pejabat yang Mengangkat']),
          noSk: g(r, ['No SK', 'No. SK']), tglSk: g(r, ['Tgl SK', 'Tanggal SK'], true), unitKerja: g(r, ['Unit Kerja']), keterangan: g(r, ['Keterangan'])
        };
      });
      bacaSheetRiwayat('gajiberkala', 'riwayatGajiBerkala', (g, r) => {
        const gol = g(r, ['Golongan', 'Gol / Ruang', 'Gol/Ruang']);
        return {
          skema: inferKategoriGolongan(gol, g(r, ['Skema', 'Kategori'])), golongan: gol,
          noSk: g(r, ['No SK', 'No. SK']), tglSk: g(r, ['Tgl SK', 'Tanggal SK'], true), tmtSk: g(r, ['TMT SK'], true),
          gajiPokok: g(r, ['Gaji Pokok']), mkTahun: g(r, ['MK Tahun']), mkBulan: g(r, ['MK Bulan'])
        };
      });
      bacaSheetRiwayat('jabatan', 'riwayatJabatan', (g, r) => ({
        jabatan: g(r, ['Jabatan']), tmtJabatan: g(r, ['TMT Jabatan'], true), tglSk: g(r, ['Tgl SK', 'Tanggal SK'], true), noSk: g(r, ['No SK', 'No. SK']),
        mkTahun: g(r, ['MK Jabatan Tahun', 'MK Tahun']), mkBulan: g(r, ['MK Jabatan Bulan', 'MK Bulan'])
      }));
      bacaSheetRiwayat('mutasi', 'riwayatMutasi', (g, r) => ({
        unitKerjaAsal: g(r, ['Unit Kerja Asal']), unitKerjaBaru: g(r, ['Unit Kerja Baru']),
        tmtMutasi: g(r, ['TMT Mutasi'], true), tglSk: g(r, ['Tgl SK', 'Tanggal SK'], true), noSk: g(r, ['No SK', 'No. SK']),
        pejabat: g(r, ['Pejabat', 'Pejabat Penandatangan SK']), keterangan: g(r, ['Keterangan'])
      }));
      bacaSheetRiwayat('pak', 'riwayatPak', (g, r) => {
        const gol = g(r, ['Golongan']);
        const per = g(r, ['Periode PAK', 'Periode']);
        const pred = g(r, ['Predikat']);
        const calc = hitungNilaiPakBaris(gol, per, pred);
        return {
          golongan: gol, jabatan: calc.jabatan || g(r, ['Jabatan Guru', 'Jabatan']),
          tahunPak: g(r, ['Tahun PAK', 'Tahun']), periodePak: per, predikat: pred,
          nilaiPak: calc.nilai || g(r, ['Nilai PAK']), totalKumulatif: g(r, ['Total Kumulatif', 'Total Kumulatif PAK']),
          tglPak: g(r, ['Tgl PAK', 'Tanggal PAK'], true),
          noSkPak: g(r, ['No SK PAK', 'No. SK PAK']), keterangan: g(r, ['Keterangan'])
        };
      });
      bacaSheetRiwayat('prestasi', 'riwayatPrestasi', (g, r) => ({
        tahun: g(r, ['Tahun']), jenis: g(r, ['Jenis', 'Jenis Prestasi']), nama: g(r, ['Nama Prestasi']), tingkat: g(r, ['Tingkat']),
        juara: g(r, ['Juara']), tglSertifikat: g(r, ['Tgl Sertifikat', 'Tanggal Sertifikat'], true), noSertifikat: g(r, ['No Sertifikat', 'No. Sertifikat']), keterangan: g(r, ['Keterangan'])
      }));
      bacaSheetRiwayat('penghargaan', 'riwayatPenghargaan', (g, r) => ({
        tahun: g(r, ['Tahun']), jenis: g(r, ['Jenis', 'Jenis Penghargaan']), nama: g(r, ['Nama Penghargaan']), tingkat: g(r, ['Tingkat']),
        juara: g(r, ['Juara', 'Predikat', 'Juara/Predikat']), tglSertifikat: g(r, ['Tgl Sertifikat', 'Tanggal Sertifikat'], true), noSertifikat: g(r, ['No Sertifikat', 'No. Sertifikat']), keterangan: g(r, ['Keterangan'])
      }));
      bacaSheetRiwayat('karya', 'riwayatHasilKarya', (g, r) => {
        const stPub = g(r, ['Status Publikasi']);
        return {
          nama: g(r, ['Nama Karya', 'Nama Hasil Karya']),
          tahun: g(r, ['Tahun']),
          statusPublikasi: stPub,
          tglPublikasi: stPub === 'Belum Dipublikasikan' ? '' : g(r, ['Tgl Publikasi', 'Tanggal Publikasi'], true)
        };
      });
      bacaSheetRiwayat('diklat', 'riwayatDiklat', (g, r) => ({
        nama: g(r, ['Nama Diklat']), lamaJp: g(r, ['Lama JP', 'JP']), tglPelaksanaan: g(r, ['Tgl Pelaksanaan', 'Tanggal Pelaksanaan'], true),
        noSertifikat: g(r, ['No Sertifikat', 'No. Sertifikat']), tglSertifikat: g(r, ['Tgl Sertifikat', 'Tanggal Sertifikat'], true), penyelenggara: g(r, ['Penyelenggara']), keterangan: g(r, ['Keterangan'])
      }));
      // Backward-compatible: dukung format v3.4 (16 kolom) & v3.3 (13 kolom)
      bacaSheetRiwayat('anak', 'dataAnak', (g, r) => ({
        nama: g(r, ['Nama Anak']),
        nik: g(r, ['NIK Anak']),
        tempatLahir: g(r, ['Tempat Lahir']),
        tglLahir: g(r, ['Tgl Lahir', 'Tanggal Lahir'], true),
        statusAnak: g(r, ['Status Anak']),
        dariPasanganKe: g(r, ['Dari Istri/Suami Ke', 'Dari Pasangan Ke', 'Pasangan Ke']),
        jk: normJk(g(r, ['Jenis Kelamin', 'JK'])),
        tunjangan: normTunjanganAnak(g(r, ['Tunjangan'])),
        statusKawin: g(r, ['Status Kawin']),
        statusBekerja: g(r, ['Status Bekerja', 'Pekerjaan']),
        statusSekolah: g(r, ['Status Sekolah/Kuliah', 'Status Sekolah', 'Pendidikan']),
        petugasPengadilan: g(r, ['Petugas Pengadilan Khusus (aa)', 'Petugas Pengadilan Khusus', 'Petugas Pengadilan'])
      }));

      // Hitung ulang MK Jabatan otomatis dari seluruh baris yang diimpor
      parsed.forEach(item => {
        if (Array.isArray(item.riwayatJabatan) && item.riwayatJabatan.length) {
          item.riwayatJabatan = hitungUlangMkRiwayatJabatan(item.riwayatJabatan);
        }
      });

      const overwriteEmpty = !!document.getElementById('chkImporOverwriteEmpty')?.checked;
      imporPreviewList = parsed.map(item => {
        const found = cariGuruEksisting(item, dataGuruList);
        const existing = found ? found.match : null;
        const diff = gabungkanDanHitungPerubahanGuru(item, existing, overwriteEmpty);
        return {
          item,
          existing,
          matchBy: found ? found.by : '',
          merged: diff.merged,
          changes: diff.changes,
          status: diff.status,
          selected: diff.status === 'BARU' || diff.status === 'UBAH'
        };
      });

      document.getElementById('impor-opt-wrap')?.classList.toggle('d-none', !imporPreviewList.length);
      document.getElementById('impor-guru-preview-wrap')?.classList.toggle('d-none', !imporPreviewList.length);
      renderTabelPreviewImporGuru();
    } catch (err) {
      if (st) st.innerHTML = `<div class="alert alert-danger py-2 small">Gagal membaca file Excel: ${escHtml(err.message)}</div>`;
    } finally {
      e.target.value = '';
    }
  }

  async function prosesSimpanImporFirestore() {
    const dipilih = imporPreviewList.filter(r => r.selected);
    if (!dipilih.length) {
      alert('Pilih minimal satu data baru atau pengajuan perubahan untuk disimpan.');
      return;
    }

    const btn = document.getElementById('btnProsesImporGuru');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Menyimpan...';
    }

    try {
      const col = getCol();
      let cntBaru = 0, cntUpdate = 0;
      const cntSkip = imporPreviewList.length - dipilih.length;

      for (const row of dipilih) {
        const ex = row.existing;
        const payload = bangunPayloadFirestoreGuru(row.merged);
        if (ex) {
          await col.doc(ex.id).set(payload, { merge: true });
          cntUpdate++;
        } else {
          payload.createdAt = new Date().toISOString();
          await col.add(payload);
          cntBaru++;
        }
        await sinkronAkunGuru(payload.nip, payload.nama, ex ? ex.nip : '');
      }

      hideModalById('modalImporGuruPro');
      await loadDataGuru();
      const ringkasan = `${cntBaru} guru baru ditambahkan, ${cntUpdate} pengajuan perubahan diterapkan, ${cntSkip} data dilewati.`;
      if (global.Swal) {
        global.Swal.fire({ icon: 'success', title: 'Impor Selesai!', text: ringkasan });
      } else {
        alert('Impor selesai: ' + ringkasan);
      }
    } catch (err) {
      alert('Gagal menyimpan impor: ' + err.message);
    } finally {
      if (btn) {
        btn.disabled = false;
        updateTombolImporSummary();
      }
    }
  }

  // ==========================================================================
  // 11. EKSPOR GLOBAL & INISIALISASI OTOMATIS
  // ==========================================================================
  global.loadDataGuru = loadDataGuru;
  global.bukaModalGuru = bukaModalGuru;
  global.editGuru = editGuru;
  global.hapusGuru = hapusGuru;
  global.lihatProfilGuru = lihatProfilGuru;
  global.cetakProfilGuru = cetakProfilGuru;
  global.unduhPdfProfilGuru = unduhPdfProfilGuru;
  global.unduhExcelProfilGuru = unduhExcelProfilGuru;
  global.simpanDataGuruForm = simpanDataGuruForm;
  global.downloadTemplateGuru = downloadTemplateGuru;
  global.bukaModalImpor = bukaModalImpor;
  global.prosesSimpanImporFirestore = prosesSimpanImporFirestore;
  global.recalcPreviewImporGuru = recalcPreviewImporGuru;
  global.toggleBarisImporGuru = toggleBarisImporGuru;
  global.togglePilihSemuaImporGuru = togglePilihSemuaImporGuru;
  global.gantiModeSimulasiPakGuru = gantiModeSimulasiPakGuru;
  global.simpanTabAktifGuru = simpanTabAktifGuru;
  global.refreshSimulasiPakDiForm = refreshSimulasiPakDiForm;
  global.hapusFotoFormGuru = () => setFotoPreviewGuru('');
  global.hapusKartuDinamisGuru = hapusKartuDinamis;

  global.tambahKartuPendidikan = tambahKartuPendidikan;
  global.tambahKartuPekerjaan = tambahKartuPekerjaan;
  global.tambahKartuKgb = tambahKartuKgb;
  global.tambahKartuJabatan = tambahKartuJabatan;
  global.tambahKartuMutasi = tambahKartuMutasi;
  global.tambahKartuPak = tambahKartuPak;
  global.tambahKartuPrestasi = tambahKartuPrestasi;
  global.tambahKartuPenghargaan = tambahKartuPenghargaan;
  global.tambahKartuKarya = tambahKartuKarya;
  global.tambahKartuDiklat = tambahKartuDiklat;
  global.tambahKartuAnak = tambahKartuAnak;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGuruProUI);
  } else {
    initGuruProUI();
  }
})(window);
