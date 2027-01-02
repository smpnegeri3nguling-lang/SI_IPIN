/**
 * ============================================================================
 * SI IPIN - MODUL DATA TENDIK SINKRON PRO v3.4
 * ----------------------------------------------------------------------------
 * PEMBARUAN v3.4:
 *   1. SINKRON PENUH 12 TAB DENGAN modul-profil-pro-v2.3.js:
 *      - 1. Identitas & Alamat (TANPA Kode Guru/Tendik, + No. Karis/Karsu, Foto 3x4)
 *      - 2. Kepegawaian & Penggajian (+ Tugas Sebagai, Tahun Sertifikasi, MK Otomatis, BUP 58 Thn)
 *      - 3. Riwayat Pendidikan
 *      - 4. Riwayat Kepangkatan (Skema PNS / PPPK / THL / Lainnya)
 *      - 5. Riwayat Gaji Berkala (KGB)
 *      - 6. Riwayat Jabatan (+ MK Jabatan Otomatis Thn/Bln)
 *      - 7. Riwayat Mutasi
 *      - 8. Riwayat Prestasi
 *      - 9. Riwayat Penghargaan
 *      - 10. Riwayat Hasil Karya
 *      - 11. Riwayat Diklat & Bimtek
 *      - 12. Data Keluarga (Suami/Istri, Ayah, Ibu, Data Anak 12 kolom lengkap)
 *   2. ISOLASI ID DOM & FUNGSI GLOBAL 100% (ANTI-BENTROK DENGAN MODUL GURU):
 *      - Seluruh tombol Edit, Cetak A4, Unduh PDF, Unduh Excel di Modal Lihat Profil
 *        & tombol Tambah/Hapus di setiap tab 100% berfungsi normal
 *   3. TABEL HALAMAN UTAMA RINGKAS (7 KOLOM):
 *      - No, Nama Lengkap, NIP, Jabatan, Tugas Sebagai, Status, Aksi
 *   4. TEMPLATE EXCEL 11 SHEET (KOSONGAN & ISI DATA TENDIK) DI MODAL IMPOR:
 *      - Kolom & isian 100% sinkron 12 tab Profil Tendik (tanpa Kode Guru & PAK)
 *      - Deteksi cerdas BARU / UBAH (rincian nilai lama -> baru) / SAMA via NIP/NIK
 *   5. SINKRON TEMA TERANG (ORIGINAL) & TEMA RAMADHAN (body.siipin-theme-ramadhan)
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
  const STATUS_ANAK_OPTS = ['Anak Kandung (ak)', 'Anak Tiri (at)', 'Anak Angkat (aa)'];
  const JK_OPTS = ['Laki-laki', 'Perempuan'];
  const TUNJANGAN_OPTS = ['Dapat', 'Tidak'];
  const STATUS_KAWIN_OPTS = ['Belum Kawin', 'Sudah Kawin'];
  const STATUS_BEKERJA_OPTS = ['Belum Bekerja', 'Sudah Bekerja'];
  const STATUS_SEKOLAH_OPTS = ['Masih Sekolah/Kuliah', 'Tidak Sekolah/Kuliah'];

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

  let dataTendikList = [];
  let dtTendik = null;
  let imporTendikPreviewList = [];
  let currentTendikProfilDocId = '';

  // ==========================================================================
  // 2. UTILITAS DASAR & HELPER KALKULASI
  // ==========================================================================
  function getDB() {
    if (global.SIIPIN_DB) return global.SIIPIN_DB;
    if (global.db) return global.db;
    if (global.firebase && typeof global.firebase.firestore === 'function') {
      return global.firebase.firestore();
    }
    throw new Error('Koneksi Firebase Firestore belum tersedia.');
  }

  function getCol() {
    const colName = (global.SIIPIN_COL && global.SIIPIN_COL.TENDIK) ? global.SIIPIN_COL.TENDIK : 'tendik';
    return getDB().collection(colName);
  }

  function str(v) {
    if (v === null || v === undefined) return '';
    return String(v).trim();
  }

  function normId(v) {
    return str(v).replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  }

  function normHeader(v) {
    return str(v).toLowerCase().replace(/[^a-z0-9]/g, '');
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

  function pickFirstArray(obj, keys) {
    if (!obj || typeof obj !== 'object') return [];
    for (const k of keys) {
      if (Array.isArray(obj[k]) && obj[k].length > 0) return obj[k];
    }
    for (const k of keys) {
      if (Array.isArray(obj[k])) return obj[k];
    }
    return [];
  }

  function parseTanggalISO(val) {
    if (!val) return '';
    if (val instanceof Date && !isNaN(val.getTime())) {
      const y = val.getFullYear();
      const m = String(val.getMonth() + 1).padStart(2, '0');
      const d = String(val.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    if (typeof val === 'number' && val > 20000 && val < 90000) {
      const utcDays = Math.floor(val - 25569);
      const dt = new Date(utcDays * 86400 * 1000);
      if (!isNaN(dt.getTime())) {
        const y = dt.getUTCFullYear();
        const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
        const d = String(dt.getUTCDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
      }
    }
    const s = str(val);
    if (!s) return '';
    let m = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
    if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
    m = s.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
    if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    return s;
  }

  function formatTanggalIndo(iso) {
    const s = parseTanggalISO(iso);
    if (!s) return '-';
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return s;
    const bln = NAMA_BULAN[parseInt(m[2], 10) - 1] || m[2];
    return `${parseInt(m[3], 10)} ${bln} ${m[1]}`;
  }

  function formatRupiah(val) {
    const s = str(val);
    if (!s) return '-';
    const angka = parseInt(s.replace(/[^0-9]/g, ''), 10);
    if (isNaN(angka) || angka <= 0) return s;
    return 'Rp ' + angka.toLocaleString('id-ID');
  }

  function hitungUsiaRealtime(tglLahir) {
    const s = parseTanggalISO(tglLahir);
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return { tahun: 0, bulan: 0, hari: 0, teks: '-' };
    const lahir = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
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
    return { tahun, bulan, hari, teks: `${tahun} Thn ${bulan} Bln ${hari} Hr` };
  }

  function hitungMasaKerjaKeseluruhan(tmtCapeg, mkCpnsThn, mkCpnsBln) {
    let totalBln = 0;
    const s = parseTanggalISO(tmtCapeg);
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) {
      const start = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
      const now = new Date();
      let diffBln = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
      if (now.getDate() < start.getDate()) diffBln -= 1;
      if (diffBln > 0) totalBln += diffBln;
    }
    totalBln += Math.max(0, numInt(mkCpnsThn)) * 12 + Math.max(0, numInt(mkCpnsBln));
    if (totalBln < 0) totalBln = 0;
    return { tahun: Math.floor(totalBln / 12), bulan: totalBln % 12 };
  }

  // Identik dengan hitungBUPPegawai(tglRaw, 'tendik') pada modul-profil-pro-v2.3.js (BUP 58 Thn)
  function hitungBUPTendik(tglLahir) {
    const s = parseTanggalISO(tglLahir);
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return { bulan: '', tahun: '', tampil: '-', sisaTeks: '-' };
    const lahirYear = parseInt(m[1], 10);
    const lahirMonthIdx = parseInt(m[2], 10) - 1;
    const bupYear = lahirYear + 58;
    const bupMonthName = NAMA_BULAN[lahirMonthIdx] || '';

    const tmtPensiun = new Date(bupYear, lahirMonthIdx + 1, 1);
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
      bulan: bupMonthName,
      tahun: String(bupYear),
      tampil: `${bupMonthName} ${bupYear}`,
      sisaTeks
    };
  }

  function hitungSelisihTahunBulan(isoStart, isoEnd) {
    const ms = parseTanggalISO(isoStart).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!ms) return null;
    const d1 = new Date(parseInt(ms[1], 10), parseInt(ms[2], 10) - 1, parseInt(ms[3], 10));
    let d2 = new Date();
    if (isoEnd instanceof Date) {
      d2 = isoEnd;
    } else if (isoEnd) {
      const me = parseTanggalISO(isoEnd).match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!me) return null;
      d2 = new Date(parseInt(me[1], 10), parseInt(me[2], 10) - 1, parseInt(me[3], 10));
    }
    let totalBulan = (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
    if (d2.getDate() < d1.getDate()) totalBulan -= 1;
    if (totalBulan < 0) totalBulan = 0;
    return {
      tahun: Math.floor(totalBulan / 12),
      bulan: totalBulan % 12,
      totalBulan
    };
  }

  // Identik dengan hitungUlangMkRiwayatJabatan pada modul-profil-pro-v2.3.js
  function hitungUlangMkRiwayatJabatan(list) {
    if (!Array.isArray(list)) return [];
    let prevTmt = null;
    list.forEach((row, idx) => {
      if (!row || typeof row !== 'object') return;
      const tmtIso = parseTanggalISO(row.tmtJabatan);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(tmtIso)) {
        row.mkTahun = '';
        row.mkBulan = '';
        return;
      }
      if (idx === 0 || !prevTmt) {
        row.mkTahun = '0';
        row.mkBulan = '0';
      } else {
        const diff = hitungSelisihTahunBulan(prevTmt, tmtIso);
        row.mkTahun = diff ? String(diff.tahun) : '0';
        row.mkBulan = diff ? String(diff.bulan) : '0';
      }
      prevTmt = tmtIso;
    });
    return list;
  }

  function hitungRingkasanMkJabatan(list) {
    const valid = (Array.isArray(list) ? list : [])
      .map(r => ({ jabatan: str(r && r.jabatan), tmtRaw: parseTanggalISO(r && r.tmtJabatan) }))
      .filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x.tmtRaw));
    if (!valid.length) return null;
    const now = new Date();
    const first = valid[0];
    const last = valid[valid.length - 1];
    return {
      jabatanTerakhir: last.jabatan || '-',
      tmtTerakhir: formatTanggalIndo(last.tmtRaw),
      tmtPertama: formatTanggalIndo(first.tmtRaw),
      mkAktif: hitungSelisihTahunBulan(last.tmtRaw, now),
      mkTotal: hitungSelisihTahunBulan(first.tmtRaw, now)
    };
  }

  function inferKategoriGolongan(gol, kategori) {
    const k = str(kategori).toUpperCase();
    if (k === 'PNS' || k === 'PPPK' || k === 'THL') return k;
    if (k === 'LAINNYA') return 'Lainnya';
    const g = str(gol);
    if (MAP_PANGKAT_PNS[g]) return 'PNS';
    if (MAP_PANGKAT_PPPK[g]) return 'PPPK';
    return g ? 'THL' : '';
  }

  function getPangkatDariGol(skema, gol) {
    const g = str(gol);
    if (skema === 'PNS' && MAP_PANGKAT_PNS[g]) return MAP_PANGKAT_PNS[g];
    if (skema === 'PPPK' && MAP_PANGKAT_PPPK[g]) return MAP_PANGKAT_PPPK[g];
    return '';
  }

  function showModalById(id) {
    const el = document.getElementById(id);
    if (!el || !global.bootstrap) return;
    global.bootstrap.Modal.getOrCreateInstance(el).show();
  }

  function bersihkanBackdropYatimTendik() {
    const masihAdaModalTerbuka = document.querySelector('.modal.show');
    if (!masihAdaModalTerbuka) {
      document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
      document.body.classList.remove('modal-open');
      document.body.style.removeProperty('overflow');
      document.body.style.removeProperty('padding-right');
    }
  }

  function hideModalById(id) {
    const el = document.getElementById(id);
    if (el && global.bootstrap) {
      const inst = global.bootstrap.Modal.getInstance(el) || global.bootstrap.Modal.getOrCreateInstance(el);
      if (inst) inst.hide();
    }
    // Pengaman ekstra setelah animasi fade Bootstrap (300ms) selesai
    setTimeout(bersihkanBackdropYatimTendik, 360);
  }

  function getInitials(nama) {
    const parts = str(nama).split(/\s+/).filter(Boolean);
    if (!parts.length) return 'TD';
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
      return `<img src="${escHtml(src)}" alt="${escHtml(nama || 'Foto Tendik')}">`;
    }
    return `<span>${escHtml(getInitials(nama))}</span>`;
  }

  function compressTendikImageTo3x4DataUrl(file, targetW = 300, targetH = 400, quality = 0.78) {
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
          let out = canvas.toDataURL('image/jpeg', quality);
          if (out.length > 180000) out = canvas.toDataURL('image/jpeg', 0.65);
          resolve(out);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function setFotoPreviewTendik(fotoVal) {
    const hid = document.getElementById('tendik-foto-data');
    const box = document.getElementById('tendik-foto-preview');
    const info = document.getElementById('tendik-foto-info');
    if (hid) hid.value = safeImgSrc(fotoVal);
    if (box) {
      const src = safeImgSrc(fotoVal);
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
    if (!s) return '<span class="tendik-badge tendik-badge-other">-</span>';
    if (up.includes('PNS') && !up.includes('CPNS')) return `<span class="tendik-badge tendik-badge-pns">${escHtml(s)}</span>`;
    if (up.includes('PPPK') || up.includes('P3K')) return `<span class="tendik-badge tendik-badge-pppk">${escHtml(s)}</span>`;
    if (up.includes('THL') || up.includes('HONOR') || up.includes('PTT')) return `<span class="tendik-badge tendik-badge-thl">${escHtml(s)}</span>`;
    return `<span class="tendik-badge tendik-badge-other">${escHtml(s)}</span>`;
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

  function buildGolonganControlHtml(skema, selectedGol, extraClass, onChangeAttr) {
    const s = str(skema);
    const val = str(selectedGol);
    if (s === 'PNS' || s === 'PPPK') {
      const list = s === 'PPPK'
        ? GOLONGAN_PPPK.map(x => ({ value: x.gol, label: `${x.gol} (${x.pangkat})` }))
        : GOLONGAN_PNS.map(x => ({ value: x.gol, label: `${x.gol} - ${x.pangkat}` }));
      return `<select class="form-select form-select-sm ${extraClass}" ${onChangeAttr || ''}>${buildSelectOptions(list, val, '-- Pilih Gol/Ruang --')}</select>`;
    }
    return `<input type="text" class="form-control form-control-sm ${extraClass}" value="${escHtml(val)}" placeholder="Isi Gol / Ruang (bebas)">`;
  }

  // ==========================================================================
  // 3. NORMALISASI DATA 2 ARAH (SINKRON PENUH DENGAN MODUL PROFIL PRO v2.3)
  // ==========================================================================
  function normalisasiDocTendik(rawDoc, docId) {
    const raw = rawDoc || {};
    const kel = raw.keluarga || {};
    const pas = (raw.pasangan && typeof raw.pasangan === 'object') ? raw.pasangan : (kel.pasangan || {});
    const ortu = (raw.orangTua && typeof raw.orangTua === 'object') ? raw.orangTua : (kel.orangTua || {});
    const ayah = (ortu.ayah && typeof ortu.ayah === 'object') ? ortu.ayah : (raw.ayah || {});
    const ibu = (ortu.ibu && typeof ortu.ibu === 'object') ? ortu.ibu : (raw.ibu || {});

    let jkVal = str(pickFirst(raw, ['jk', 'JK', 'jenisKelamin']));
    if (jkVal.toUpperCase() === 'L') jkVal = 'Laki-laki';
    if (jkVal.toUpperCase() === 'P') jkVal = 'Perempuan';

    const status = str(pickFirst(raw, ['status', 'statusKepegawaian', 'kepegawaian']));
    const tugasSebagai = str(pickFirst(raw, ['tugasSebagai', 'tugas_sebagai', 'Tugas Sebagai', 'jenisTendik', 'tugasTambahan']));
    const tahunSertifikasi = str(pickFirst(raw, ['tahunSertifikasi', 'thnSertifikasi']));
    const tmtPangkat = parseTanggalISO(pickFirst(raw, ['tmtPangkatTerakhir', 'tmtPangkat', 'tmtGolongan']));
    const tmtSkBerkala = parseTanggalISO(pickFirst(raw, ['tmtSkBerkalaTerakhir', 'tmtSkBerkala', 'tmtBerkala', 'tmtKgb']));
    const tanggalLahir = parseTanggalISO(pickFirst(raw, ['tanggalLahir', 'tglLahir', 'tgl']));
    const tmtCapeg = parseTanggalISO(pickFirst(raw, ['tmtCapeg', 'tmt_capeg', 'tmtCpns', 'tmtAwal']));
    const mkCpnsTahun = str(pickFirst(raw, ['mkCpnsTahun']));
    const mkCpnsBulan = str(pickFirst(raw, ['mkCpnsBulan']));

    const mkAuto = (tmtCapeg || mkCpnsTahun || mkCpnsBulan)
      ? hitungMasaKerjaKeseluruhan(tmtCapeg, mkCpnsTahun, mkCpnsBulan)
      : null;
    const bupAuto = hitungBUPTendik(tanggalLahir);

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
      const skema = inferKategoriGolongan(gol, pickFirst(r, ['skema', 'kategori', 'jenis']));
      let pangkat = str(pickFirst(r, ['pangkat']));
      if (skema === 'PNS' && !pangkat && MAP_PANGKAT_PNS[gol]) pangkat = MAP_PANGKAT_PNS[gol];
      return {
        skema,
        kategori: skema,
        golongan: gol,
        pangkat,
        tmtMulai: parseTanggalISO(pickFirst(r, ['tmtMulai', 'tmtGolMulai', 'tmt'])),
        tmtSelesai: parseTanggalISO(pickFirst(r, ['tmtSelesai', 'tmtGolSelesai'])),
        gajiPokok: str(pickFirst(r, ['gajiPokok', 'gapok'])),
        mkTahun: str(pickFirst(r, ['mkTahun', 'masaKerjaTahun', 'mkThn'])),
        mkBulan: str(pickFirst(r, ['mkBulan', 'masaKerjaBulan', 'mkBln'])),
        pejabat: str(pickFirst(r, ['pejabatMengangkat', 'pejabat', 'pejabatPengangkat'])),
        noSk: str(pickFirst(r, ['noSk', 'nomorSk'])),
        tglSk: parseTanggalISO(pickFirst(r, ['tanggalSk', 'tglSk'])),
        unitKerja: str(pickFirst(r, ['unitKerja', 'instansi'])),
        keterangan: str(pickFirst(r, ['keterangan', 'ket']))
      };
    });

    const riwayatGajiBerkala = pickFirstArray(raw, ['riwayatGajiBerkala', 'riwayatKgb', 'gajiBerkala', 'kgb']).map(r => {
      const gol = str(pickFirst(r, ['golongan', 'gol', 'golru']));
      const skema = inferKategoriGolongan(gol, pickFirst(r, ['skema', 'kategori', 'status']));
      return {
        skema,
        golongan: gol,
        noSk: str(pickFirst(r, ['noSk', 'nomorSk', 'no_sk'])),
        tglSk: parseTanggalISO(pickFirst(r, ['tanggalSk', 'tglSk', 'tgl_sk'])),
        tmtSk: parseTanggalISO(pickFirst(r, ['tmtSk', 'tmt', 'tmtBerkala', 'tmt_sk'])),
        gajiPokok: str(pickFirst(r, ['gajiPokok', 'gapok', 'gaji_pokok'])),
        mkTahun: str(pickFirst(r, ['mkTahun', 'masaKerjaTahun', 'mkThn'])),
        mkBulan: str(pickFirst(r, ['mkBulan', 'masaKerjaBulan', 'mkBln']))
      };
    });

    const riwayatJabatan = hitungUlangMkRiwayatJabatan(
      pickFirstArray(raw, ['riwayatJabatan', 'jabatanRiwayat']).map(r => ({
        jabatan: str(pickFirst(r, ['jabatan', 'namaJabatan'])),
        tmtJabatan: parseTanggalISO(pickFirst(r, ['tmtJabatan', 'tmt'])),
        tglSk: parseTanggalISO(pickFirst(r, ['tanggalSk', 'tglSk'])),
        noSk: str(pickFirst(r, ['noSk', 'nomorSk'])),
        mkTahun: str(pickFirst(r, ['mkTahun', 'mkJabatanTahun'])),
        mkBulan: str(pickFirst(r, ['mkBulan', 'mkJabatanBulan']))
      }))
    );

    const riwayatMutasi = pickFirstArray(raw, ['riwayatMutasi', 'mutasiRiwayat', 'mutasi']).map(r => ({
      unitKerjaAsal: str(pickFirst(r, ['unitKerjaAsal', 'unitAsal', 'asal'])),
      unitKerjaBaru: str(pickFirst(r, ['unitKerjaBaru', 'unitBaru', 'tujuan'])),
      tmtMutasi: parseTanggalISO(pickFirst(r, ['tmtMutasi', 'tmt'])),
      tglSk: parseTanggalISO(pickFirst(r, ['tanggalSk', 'tglSk'])),
      noSk: str(pickFirst(r, ['noSk', 'nomorSk'])),
      pejabat: str(pickFirst(r, ['pejabat', 'pejabatPenandatangan', 'pejabatSk'])),
      keterangan: str(pickFirst(r, ['keterangan', 'ket']))
    }));

    const riwayatPrestasi = pickFirstArray(raw, ['riwayatPrestasi', 'prestasi']).map(r => ({
      tahun: str(pickFirst(r, ['tahun'])),
      jenis: str(pickFirst(r, ['jenis', 'jenisPrestasi'])),
      nama: str(pickFirst(r, ['nama', 'namaPrestasi'])),
      tingkat: str(pickFirst(r, ['tingkat'])),
      juara: str(pickFirst(r, ['juara', 'peringkat'])),
      tglSertifikat: parseTanggalISO(pickFirst(r, ['tanggalSertifikat', 'tglSertifikat'])),
      noSertifikat: str(pickFirst(r, ['noSertifikat', 'nomorSertifikat'])),
      keterangan: str(pickFirst(r, ['keterangan']))
    }));

    const riwayatPenghargaan = pickFirstArray(raw, ['riwayatPenghargaan', 'penghargaan']).map(r => ({
      tahun: str(pickFirst(r, ['tahun'])),
      jenis: str(pickFirst(r, ['jenis', 'jenisPenghargaan'])),
      nama: str(pickFirst(r, ['nama', 'namaPenghargaan'])),
      tingkat: str(pickFirst(r, ['tingkat'])),
      juara: str(pickFirst(r, ['juara', 'predikat', 'juaraPredikat'])),
      tglSertifikat: parseTanggalISO(pickFirst(r, ['tanggalSertifikat', 'tglSertifikat'])),
      noSertifikat: str(pickFirst(r, ['noSertifikat', 'nomorSertifikat'])),
      keterangan: str(pickFirst(r, ['keterangan']))
    }));

    const riwayatHasilKarya = pickFirstArray(raw, ['riwayatHasilKarya', 'hasilKarya', 'karya']).map(r => ({
      nama: str(pickFirst(r, ['nama', 'namaKarya', 'namaHasilKarya', 'judul'])),
      tahun: str(pickFirst(r, ['tahun'])),
      statusPublikasi: str(pickFirst(r, ['statusPublikasi', 'publikasi'])),
      tglPublikasi: parseTanggalISO(pickFirst(r, ['tanggalPublikasi', 'tglPublikasi']))
    }));

    const riwayatDiklat = pickFirstArray(raw, ['riwayatDiklat', 'diklat']).map(r => ({
      nama: str(pickFirst(r, ['nama', 'namaDiklat', 'namaKegiatan'])),
      lamaJp: str(pickFirst(r, ['lamaJp', 'jp', 'lama', 'durasi'])),
      tglPelaksanaan: parseTanggalISO(pickFirst(r, ['tanggalPelaksanaan', 'tglPelaksanaan'])),
      noSertifikat: str(pickFirst(r, ['noSertifikat', 'nomorSertifikat'])),
      tglSertifikat: parseTanggalISO(pickFirst(r, ['tanggalSertifikat', 'tglSertifikat'])),
      penyelenggara: str(pickFirst(r, ['penyelenggara'])),
      keterangan: str(pickFirst(r, ['keterangan']))
    }));

    const rawAnak = pickFirstArray(raw, ['anak', 'dataAnak', 'riwayatAnak', 'riwayatKeluarga']);
    const anakSource = rawAnak.length ? rawAnak : (Array.isArray(kel.anak) ? kel.anak : []);
    const dataAnak = anakSource.map(a => {
      let jkA = str(pickFirst(a, ['jk', 'jenisKelamin']));
      if (jkA.toUpperCase() === 'L') jkA = 'Laki-laki';
      if (jkA.toUpperCase() === 'P') jkA = 'Perempuan';
      return {
        nama: str(pickFirst(a, ['nama', 'namaAnak'])),
        nik: str(pickFirst(a, ['nik', 'nikAnak'])),
        tempatLahir: str(pickFirst(a, ['tempatLahir', 'tempatLahirAnak'])),
        tglLahir: parseTanggalISO(pickFirst(a, ['tanggalLahir', 'tglLahir', 'tglLahirAnak'])),
        statusAnak: str(pickFirst(a, ['statusAnak', 'status', 'hubungan'])),
        dariPasanganKe: str(pickFirst(a, ['dariPasanganKe', 'pasanganKe', 'istriSuamiKe'])),
        jk: jkA,
        tunjangan: str(pickFirst(a, ['tunjangan', 'dapatTunjangan'])),
        statusKawin: str(pickFirst(a, ['statusKawin'])),
        statusBekerja: str(pickFirst(a, ['statusBekerja'])),
        statusSekolah: str(pickFirst(a, ['statusSekolah', 'statusPendidikan', 'pendidikan', 'pekerjaan'])),
        petugasPengadilan: str(pickFirst(a, ['petugasPengadilan', 'petugasPengadilanKhusus']))
      };
    });

    const normalized = {
      id: docId || raw.id || '',
      nama: str(pickFirst(raw, ['nama', 'namaLengkap'])),
      nip: str(pickFirst(raw, ['nip', 'NIP'])),
      nik: str(pickFirst(raw, ['nik', 'NIK'])),
      npwp: str(pickFirst(raw, ['npwp', 'NPWP'])),
      nuptk: str(pickFirst(raw, ['nuptk', 'NUPTK'])),
      noSeriKarpeg: str(pickFirst(raw, ['noSeriKarpeg', 'noKarpeg', 'karpeg'])),
      noKarisKarsu: str(pickFirst(raw, ['noKarisKarsu', 'karisKarsu', 'noKaris', 'noKarsu'])),
      jk: jkVal,
      tempatLahir: str(pickFirst(raw, ['tempatLahir', 'tempat'])),
      tanggalLahir,
      agama: str(raw.agama),
      kebangsaan: str(pickFirst(raw, ['kebangsaan', 'kewarganegaraan'])) || 'Indonesia',
      email: str(raw.email),
      noHp: str(pickFirst(raw, ['noHp', 'hp', 'noWa', 'telepon'])),
      dusun: str(raw.dusun),
      rt: str(raw.rt),
      rw: str(raw.rw),
      desa: str(pickFirst(raw, ['desa', 'kelurahan'])),
      kecamatan: str(raw.kecamatan),
      kabupaten: str(raw.kabupaten),
      alamat: str(raw.alamat),
      foto: safeImgSrc(pickFirst(raw, ['foto', 'photoURL', 'avatar'])),

      status,
      statusKepegawaian: status,
      jabatan: str(raw.jabatan),
      tugasSebagai,
      pangkat: str(raw.pangkat),
      golru: str(pickFirst(raw, ['golru', 'golongan', 'gol'])),
      tmtPangkat,
      tmtPangkatTerakhir: tmtPangkat,
      tmtCapeg,
      tmtSkBerkala,
      tmtSkBerkalaTerakhir: tmtSkBerkala,
      tahunSertifikasi,
      digajiMenurut: str(pickFirst(raw, ['digajiMenurut', 'dasarGaji'])),
      gajiPokok: str(pickFirst(raw, ['gajiPokok', 'gapok'])),
      besarPenghasilan: str(pickFirst(raw, ['besarPenghasilan', 'besarnyaPenghasilan', 'penghasilan'])),
      tanggunganKeluarga: str(pickFirst(raw, ['tanggunganKeluarga', 'tanggungan'])),
      skTerakhir: str(pickFirst(raw, ['skTerakhir', 'skTerakhirYangDimiliki', 'noSkPengangkatan'])),
      mkGolonganTahun: str(pickFirst(raw, ['mkGolonganTahun', 'mkGolTahun'])),
      mkGolonganBulan: str(pickFirst(raw, ['mkGolonganBulan', 'mkGolBulan'])),
      mkCpnsTahun,
      mkCpnsBulan,
      mkKeseluruhanTahun: mkAuto ? String(mkAuto.tahun) : str(raw.mkKeseluruhanTahun),
      mkKeseluruhanBulan: mkAuto ? String(mkAuto.bulan) : str(raw.mkKeseluruhanBulan),
      bupBulan: bupAuto.bulan || str(raw.bupBulan),
      bupTahun: bupAuto.tahun || str(raw.bupTahun),

      riwayatPendidikan,
      riwayatPekerjaan,
      riwayatGajiBerkala,
      riwayatJabatan,
      riwayatMutasi,
      riwayatPrestasi,
      riwayatPenghargaan,
      riwayatHasilKarya,
      riwayatDiklat,

      namaPasangan: str(pickFirst(pas, ['nama', 'namaPasangan']) || pickFirst(raw, ['namaPasangan', 'namaSuamiIstri'])),
      tempatLahirPasangan: str(pickFirst(pas, ['tempatLahir']) || pickFirst(raw, ['tempatLahirPasangan'])),
      tglLahirPasangan: parseTanggalISO(pickFirst(pas, ['tanggalLahir', 'tglLahir']) || pickFirst(raw, ['tglLahirPasangan', 'tanggalLahirPasangan'])),
      nipNikPasangan: str(pickFirst(pas, ['nipNik', 'nip', 'nik']) || pickFirst(raw, ['nipNikPasangan', 'nipPasangan', 'nikPasangan'])),
      pekerjaanPasangan: str(pickFirst(pas, ['pekerjaan']) || pickFirst(raw, ['pekerjaanPasangan'])),
      tglPerkawinan: parseTanggalISO(pickFirst(pas, ['tanggalPerkawinan', 'tglPerkawinan', 'tglNikah']) || pickFirst(raw, ['tglPerkawinan', 'tanggalPerkawinan', 'tglNikah'])),
      pasanganKe: str(pickFirst(pas, ['pasanganKe', 'ke', 'istriSuamiKe']) || pickFirst(raw, ['pasanganKe', 'istriSuamiKe'])),
      penghasilanPasangan: str(pickFirst(pas, ['penghasilan']) || pickFirst(raw, ['penghasilanPasangan'])),

      nikAyah: str(pickFirst(ayah, ['nik']) || pickFirst(ortu, ['nikAyah']) || pickFirst(raw, ['nikAyah'])),
      namaAyah: str(pickFirst(ayah, ['nama']) || pickFirst(ortu, ['namaAyah']) || pickFirst(raw, ['namaAyah'])),
      tempatLahirAyah: str(pickFirst(ayah, ['tempatLahir']) || pickFirst(ortu, ['tempatLahirAyah']) || pickFirst(raw, ['tempatLahirAyah'])),
      tglLahirAyah: parseTanggalISO(pickFirst(ayah, ['tanggalLahir', 'tglLahir']) || pickFirst(ortu, ['tglLahirAyah']) || pickFirst(raw, ['tglLahirAyah', 'tanggalLahirAyah'])),
      statusAyah: str(pickFirst(ayah, ['status']) || pickFirst(ortu, ['statusAyah']) || pickFirst(raw, ['statusAyah', 'statusHidupAyah'])),

      nikIbu: str(pickFirst(ibu, ['nik']) || pickFirst(ortu, ['nikIbu']) || pickFirst(raw, ['nikIbu'])),
      namaIbu: str(pickFirst(ibu, ['nama']) || pickFirst(ortu, ['namaIbu']) || pickFirst(raw, ['namaIbu', 'namaIbuKandung'])),
      tempatLahirIbu: str(pickFirst(ibu, ['tempatLahir']) || pickFirst(ortu, ['tempatLahirIbu']) || pickFirst(raw, ['tempatLahirIbu'])),
      tglLahirIbu: parseTanggalISO(pickFirst(ibu, ['tanggalLahir', 'tglLahir']) || pickFirst(ortu, ['tglLahirIbu']) || pickFirst(raw, ['tglLahirIbu', 'tanggalLahirIbu'])),
      statusIbu: str(pickFirst(ibu, ['status']) || pickFirst(ortu, ['statusIbu']) || pickFirst(raw, ['statusIbu', 'statusHidupIbu'])),

      dataAnak
    };

    if (!normalized.alamat) {
      const sAlamat = susunAlamatLengkap(normalized);
      normalized.alamat = sAlamat === '-' ? '' : sAlamat;
    }

    return normalized;
  }

  function bangunPayloadFirestoreTendik(d) {
    const mkAuto = (d.tmtCapeg || d.mkCpnsTahun || d.mkCpnsBulan)
      ? hitungMasaKerjaKeseluruhan(d.tmtCapeg, d.mkCpnsTahun, d.mkCpnsBulan)
      : { tahun: numInt(d.mkKeseluruhanTahun), bulan: numInt(d.mkKeseluruhanBulan) };
    const bupAuto = hitungBUPTendik(d.tanggalLahir);
    const alamatGabung = susunAlamatLengkap(d);
    const alamatFinal = alamatGabung !== '-' ? alamatGabung : str(d.alamat);

    const riwayatPendidikan = (d.riwayatPendidikan || []).map(r => {
      const pjb = str(r.pejabat);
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
      const gol = str(r.golongan);
      const pkt = (kat === 'PNS' && !str(r.pangkat) && MAP_PANGKAT_PNS[gol]) ? MAP_PANGKAT_PNS[gol] : str(r.pangkat);
      const pjb = str(r.pejabat);
      const tSk = parseTanggalISO(r.tglSk);
      return {
        kategori: kat,
        skema: kat,
        golongan: gol,
        pangkat: pkt,
        tmtMulai: parseTanggalISO(r.tmtMulai),
        tmtSelesai: parseTanggalISO(r.tmtSelesai),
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
      const tSk = parseTanggalISO(r.tglSk);
      return {
        skema: str(r.skema),
        golongan: gol,
        gol: gol,
        noSk: str(r.noSk),
        tanggalSk: tSk,
        tglSk: tSk,
        tmtSk: parseTanggalISO(r.tmtSk),
        gajiPokok: str(r.gajiPokok),
        mkTahun: str(r.mkTahun),
        mkBulan: str(r.mkBulan)
      };
    });

    const riwayatJabatan = hitungUlangMkRiwayatJabatan(
      (d.riwayatJabatan || []).map(r => {
        const tSk = parseTanggalISO(r.tglSk);
        return {
          jabatan: str(r.jabatan),
          tmtJabatan: parseTanggalISO(r.tmtJabatan),
          tanggalSk: tSk,
          tglSk: tSk,
          noSk: str(r.noSk),
          mkTahun: str(r.mkTahun),
          mkBulan: str(r.mkBulan)
        };
      })
    );

    const riwayatMutasi = (d.riwayatMutasi || []).map(r => {
      const tSk = parseTanggalISO(r.tglSk);
      return {
        unitKerjaAsal: str(r.unitKerjaAsal),
        unitKerjaBaru: str(r.unitKerjaBaru),
        tmtMutasi: parseTanggalISO(r.tmtMutasi),
        tanggalSk: tSk,
        tglSk: tSk,
        noSk: str(r.noSk),
        pejabat: str(r.pejabat),
        keterangan: str(r.keterangan)
      };
    });

    const mapPrest = arr => (arr || []).map(r => {
      const tSert = parseTanggalISO(r.tglSertifikat);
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
    const riwayatPrestasi = mapPrest(d.riwayatPrestasi);
    const riwayatPenghargaan = mapPrest(d.riwayatPenghargaan);

    const riwayatHasilKarya = (d.riwayatHasilKarya || []).map(r => {
      const pub = str(r.statusPublikasi);
      const tPub = pub === 'Sudah Dipublikasikan' ? parseTanggalISO(r.tglPublikasi) : '';
      return {
        nama: str(r.nama),
        tahun: str(r.tahun),
        statusPublikasi: pub,
        tanggalPublikasi: tPub,
        tglPublikasi: tPub
      };
    });

    const riwayatDiklat = (d.riwayatDiklat || []).map(r => {
      const tPel = parseTanggalISO(r.tglPelaksanaan);
      const tSert = parseTanggalISO(r.tglSertifikat);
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

    const anakNorm = (d.dataAnak || []).map(a => {
      const tL = parseTanggalISO(a.tglLahir);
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

    const pasanganObj = {
      nama: str(d.namaPasangan),
      tempatLahir: str(d.tempatLahirPasangan),
      tanggalLahir: parseTanggalISO(d.tglLahirPasangan),
      tglLahir: parseTanggalISO(d.tglLahirPasangan),
      nipNik: str(d.nipNikPasangan),
      pekerjaan: str(d.pekerjaanPasangan),
      tanggalPerkawinan: parseTanggalISO(d.tglPerkawinan),
      tglPerkawinan: parseTanggalISO(d.tglPerkawinan),
      pasanganKe: str(d.pasanganKe),
      penghasilan: str(d.penghasilanPasangan)
    };

    const orangTuaObj = {
      ayah: {
        nik: str(d.nikAyah),
        nama: str(d.namaAyah),
        tempatLahir: str(d.tempatLahirAyah),
        tanggalLahir: parseTanggalISO(d.tglLahirAyah),
        tglLahir: parseTanggalISO(d.tglLahirAyah),
        status: str(d.statusAyah)
      },
      ibu: {
        nik: str(d.nikIbu),
        nama: str(d.namaIbu),
        tempatLahir: str(d.tempatLahirIbu),
        tanggalLahir: parseTanggalISO(d.tglLahirIbu),
        tglLahir: parseTanggalISO(d.tglLahirIbu),
        status: str(d.statusIbu)
      }
    };

    return {
      // Identitas & Alamat (TANPA kodeGuru/kodeTendik)
      nama: str(d.nama),
      nip: str(d.nip),
      nik: str(d.nik),
      npwp: str(d.npwp),
      nuptk: str(d.nuptk),
      noSeriKarpeg: str(d.noSeriKarpeg),
      noKarisKarsu: str(d.noKarisKarsu),
      karisKarsu: str(d.noKarisKarsu),
      jk: str(d.jk),
      tempatLahir: str(d.tempatLahir),
      tanggalLahir: parseTanggalISO(d.tanggalLahir),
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

      // Kepegawaian & Penggajian
      status: str(d.status),
      statusKepegawaian: str(d.status),
      jabatan: str(d.jabatan),
      tugasSebagai: str(d.tugasSebagai),
      pangkat: str(d.pangkat),
      golru: str(d.golru),
      tmtPangkat: parseTanggalISO(d.tmtPangkat),
      tmtPangkatTerakhir: parseTanggalISO(d.tmtPangkat),
      tmtCapeg: parseTanggalISO(d.tmtCapeg),
      tmtSkBerkala: parseTanggalISO(d.tmtSkBerkala),
      tmtSkBerkalaTerakhir: parseTanggalISO(d.tmtSkBerkala),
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
      mkKeseluruhanTahun: String(mkAuto.tahun),
      mkKeseluruhanBulan: String(mkAuto.bulan),
      bupBulan: bupAuto.bulan,
      bupTahun: bupAuto.tahun,

      // 9 Array Riwayat (Tanpa PAK)
      riwayatPendidikan,
      riwayatPekerjaan,
      riwayatGajiBerkala,
      riwayatJabatan,
      riwayatMutasi,
      riwayatPrestasi,
      riwayatPenghargaan,
      riwayatHasilKarya,
      riwayatDiklat,

      // Keluarga Flat + Nested (Dual-Write 100% Sinkron modul-profil-pro-v2.3.js)
      namaPasangan: pasanganObj.nama,
      tempatLahirPasangan: pasanganObj.tempatLahir,
      tglLahirPasangan: pasanganObj.tglLahir,
      nipNikPasangan: pasanganObj.nipNik,
      pekerjaanPasangan: pasanganObj.pekerjaan,
      tglPerkawinan: pasanganObj.tglPerkawinan,
      pasanganKe: pasanganObj.pasanganKe,
      penghasilanPasangan: pasanganObj.penghasilan,

      nikAyah: orangTuaObj.ayah.nik,
      namaAyah: orangTuaObj.ayah.nama,
      tempatLahirAyah: orangTuaObj.ayah.tempatLahir,
      tglLahirAyah: orangTuaObj.ayah.tglLahir,
      statusAyah: orangTuaObj.ayah.status,

      nikIbu: orangTuaObj.ibu.nik,
      namaIbu: orangTuaObj.ibu.nama,
      tempatLahirIbu: orangTuaObj.ibu.tempatLahir,
      tglLahirIbu: orangTuaObj.ibu.tglLahir,
      statusIbu: orangTuaObj.ibu.status,

      pasangan: pasanganObj,
      orangTua: orangTuaObj,
      anak: anakNorm,
      dataAnak: anakNorm,
      keluarga: {
        pasangan: pasanganObj,
        orangTua: orangTuaObj,
        anak: anakNorm
      },

      updatedAt: new Date().toISOString(),
      updatedAtMs: Date.now()
    };
  }

  function bangunPayloadPerTabTendik(paneId, fullPayload) {
    const meta = { updatedAt: fullPayload.updatedAt, updatedAtMs: fullPayload.updatedAtMs };
    switch (paneId) {
      case 'tendik-tab-identitas':
        return Object.assign({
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
          bupTahun: fullPayload.bupTahun
        }, meta);
      case 'tendik-tab-kepegawaian':
        return Object.assign({
          status: fullPayload.status,
          statusKepegawaian: fullPayload.statusKepegawaian,
          jabatan: fullPayload.jabatan,
          tugasSebagai: fullPayload.tugasSebagai,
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
          mkKeseluruhanBulan: fullPayload.mkKeseluruhanBulan
        }, meta);
      case 'tendik-tab-pendidikan':
        return Object.assign({ riwayatPendidikan: fullPayload.riwayatPendidikan }, meta);
      case 'tendik-tab-pekerjaan':
        return Object.assign({ riwayatPekerjaan: fullPayload.riwayatPekerjaan }, meta);
      case 'tendik-tab-kgb':
        return Object.assign({ riwayatGajiBerkala: fullPayload.riwayatGajiBerkala }, meta);
      case 'tendik-tab-jabatan':
        return Object.assign({ riwayatJabatan: fullPayload.riwayatJabatan }, meta);
      case 'tendik-tab-mutasi':
        return Object.assign({ riwayatMutasi: fullPayload.riwayatMutasi }, meta);
      case 'tendik-tab-prestasi':
        return Object.assign({ riwayatPrestasi: fullPayload.riwayatPrestasi }, meta);
      case 'tendik-tab-penghargaan':
        return Object.assign({ riwayatPenghargaan: fullPayload.riwayatPenghargaan }, meta);
      case 'tendik-tab-karya':
        return Object.assign({ riwayatHasilKarya: fullPayload.riwayatHasilKarya }, meta);
      case 'tendik-tab-diklat':
        return Object.assign({ riwayatDiklat: fullPayload.riwayatDiklat }, meta);
      case 'tendik-tab-keluarga':
        return Object.assign({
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
          keluarga: fullPayload.keluarga
        }, meta);
      default:
        return fullPayload;
    }
  }

  // Pencocokan Tendik Eksisting untuk Impor Excel (NIP -> NIK -> Nama jika NIP & NIK kosong)
  function cariTendikEksisting(incoming, existingList) {
    const incNip = normId(incoming.nip);
    const incNik = normId(incoming.nik);
    const incNama = str(incoming.nama).toLowerCase();

    let match = null;
    if (incNip && incNip.length >= 5) {
      match = existingList.find(g => normId(g.nip) === incNip) || null;
    }
    if (!match && incNik && incNik.length >= 10) {
      match = existingList.find(g => normId(g.nik) === incNik) || null;
    }
    if (!match && !incNip && !incNik && incNama) {
      match = existingList.find(g => !normId(g.nip) && !normId(g.nik) && str(g.nama).toLowerCase() === incNama) || null;
    }
    if (!match) return null;

    const matchedKeys = [];
    if (incNip && incNip.length >= 5 && normId(match.nip) === incNip) matchedKeys.push('NIP');
    if (incNik && incNik.length >= 10 && normId(match.nik) === incNik) matchedKeys.push('NIK');
    if (!matchedKeys.length && incNama && str(match.nama).toLowerCase() === incNama) matchedKeys.push('Nama');

    return { match, matchedKeys, by: matchedKeys.join(', ') || 'ID' };
  }

  const TENDIK_IMPOR_SCALAR_FIELDS = [
    ['nama', 'Nama Lengkap'], ['nip', 'NIP'], ['nik', 'NIK'],
    ['npwp', 'NPWP'], ['nuptk', 'NUPTK'], ['noSeriKarpeg', 'No. Karpeg'], ['noKarisKarsu', 'No. Karis/Karsu'],
    ['jk', 'JK'], ['tempatLahir', 'Tempat Lahir'], ['tanggalLahir', 'Tgl Lahir'], ['agama', 'Agama'],
    ['kebangsaan', 'Kebangsaan'], ['email', 'Email'], ['noHp', 'No. HP'],
    ['dusun', 'Dusun'], ['rt', 'RT'], ['rw', 'RW'], ['desa', 'Desa'], ['kecamatan', 'Kecamatan'], ['kabupaten', 'Kabupaten'],
    ['status', 'Status'], ['jabatan', 'Jabatan'], ['tugasSebagai', 'Tugas Sebagai'],
    ['pangkat', 'Pangkat'], ['golru', 'Golru'],
    ['tmtPangkat', 'TMT Pangkat'], ['tmtCapeg', 'TMT Capeg'], ['tmtSkBerkala', 'TMT KGB'],
    ['tahunSertifikasi', 'Thn Sertifikasi'], ['digajiMenurut', 'Digaji Menurut'],
    ['gajiPokok', 'Gaji Pokok'], ['besarPenghasilan', 'Penghasilan'], ['tanggunganKeluarga', 'Tanggungan'],
    ['skTerakhir', 'SK Terakhir'], ['mkGolonganTahun', 'MK Gol (Th)'], ['mkGolonganBulan', 'MK Gol (Bl)'],
    ['mkCpnsTahun', 'MK CPNS (Th)'], ['mkCpnsBulan', 'MK CPNS (Bl)'],
    ['namaPasangan', 'Nama Pasangan'], ['tempatLahirPasangan', 'Tmp Lahir Pasangan'],
    ['tglLahirPasangan', 'Tgl Lahir Pasangan'], ['nipNikPasangan', 'NIP/NIK Pasangan'],
    ['pekerjaanPasangan', 'Pekerjaan Pasangan'], ['tglPerkawinan', 'Tgl Perkawinan'],
    ['pasanganKe', 'Pasangan Ke'], ['penghasilanPasangan', 'Penghasilan Pasangan'],
    ['nikAyah', 'NIK Ayah'], ['namaAyah', 'Nama Ayah'], ['tempatLahirAyah', 'Tmp Lahir Ayah'],
    ['tglLahirAyah', 'Tgl Lahir Ayah'], ['statusAyah', 'Status Ayah'],
    ['nikIbu', 'NIK Ibu'], ['namaIbu', 'Nama Ibu'], ['tempatLahirIbu', 'Tmp Lahir Ibu'],
    ['tglLahirIbu', 'Tgl Lahir Ibu'], ['statusIbu', 'Status Ibu']
  ];

  const TENDIK_IMPOR_ARRAY_FIELDS = [
    ['riwayatPendidikan', 'Riwayat Pendidikan'],
    ['riwayatPekerjaan', 'Riwayat Kepangkatan'],
    ['riwayatGajiBerkala', 'Riwayat KGB'],
    ['riwayatJabatan', 'Riwayat Jabatan'],
    ['riwayatMutasi', 'Riwayat Mutasi'],
    ['riwayatPrestasi', 'Riwayat Prestasi'],
    ['riwayatPenghargaan', 'Riwayat Penghargaan'],
    ['riwayatHasilKarya', 'Hasil Karya'],
    ['riwayatDiklat', 'Riwayat Diklat'],
    ['dataAnak', 'Data Anak']
  ];

  function canonicalizeArrayForDiff(fieldName, arr) {
    const list = Array.isArray(arr) ? arr : [];
    const cleaned = fieldName === 'riwayatJabatan'
      ? list.map(r => ({
          jabatan: str(r.jabatan),
          tmtJabatan: parseTanggalISO(r.tmtJabatan),
          tglSk: parseTanggalISO(r.tglSk),
          noSk: str(r.noSk)
        }))
      : list.map(r => {
          const outObj = {};
          Object.keys(r || {}).sort().forEach(k => {
            const v = str(r[k]);
            if (v) outObj[k] = v;
          });
          return outObj;
        });
    return JSON.stringify(cleaned);
  }

  function gabungkanDanHitungPerubahanTendik(incoming, existing, overwriteEmpty = false) {
    if (!existing) {
      return { merged: Object.assign({}, incoming), changes: [], hasChanges: true, status: 'BARU' };
    }

    const merged = Object.assign({}, existing);
    if (!merged.foto && existing.foto) merged.foto = existing.foto;
    const changes = [];

    TENDIK_IMPOR_SCALAR_FIELDS.forEach(([key, label]) => {
      const incVal = str(incoming[key]);
      const exVal = str(existing[key]);
      const finalVal = (incVal !== '' || overwriteEmpty) ? incVal : exVal;
      merged[key] = finalVal;
      if (finalVal !== exVal) {
        changes.push({ label, from: exVal || '(kosong)', to: finalVal || '(kosong)' });
      }
    });

    TENDIK_IMPOR_ARRAY_FIELDS.forEach(([key, label]) => {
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

  function buildTendikLookupMaps(rowsList) {
    const byNip = new Map();
    const byNik = new Map();
    const byNama = new Map();
    rowsList.forEach(item => {
      if (normId(item.nip)) byNip.set(normId(item.nip), item);
      if (normId(item.nik)) byNik.set(normId(item.nik), item);
      if (str(item.nama)) byNama.set(str(item.nama).toLowerCase(), item);
    });
    return { byNip, byNik, byNama };
  }

  function pushToMatchedTendik(maps, rowNip, rowNik, rowNama, fieldName, objData) {
    let target = null;
    if (normId(rowNip) && maps.byNip.has(normId(rowNip))) target = maps.byNip.get(normId(rowNip));
    else if (normId(rowNik) && maps.byNik.has(normId(rowNik))) target = maps.byNik.get(normId(rowNik));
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
    const old = document.getElementById('siipin-tendik-pro-style');
    if (old) old.remove();
    const style = document.createElement('style');
    style.id = 'siipin-tendik-pro-style';
    style.textContent = `
      /* ========== TEMA TERANG (ORIGINAL SI IPIN) ========== */
      .tendik-hero {
        position: relative;
        overflow: hidden;
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #0284c7 100%);
        color: #ffffff;
        border-radius: 18px;
        padding: 22px 26px;
        box-shadow: 0 12px 30px rgba(30, 58, 138, 0.22);
      }
      .tendik-hero::before {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background: radial-gradient(circle at calc(100% - 80px) 10%, rgba(56, 189, 248, 0.30), rgba(56, 189, 248, 0) 45%);
        pointer-events: none;
      }
      .tendik-hero-icon {
        width: 52px; height: 52px; border-radius: 14px;
        background: rgba(255, 255, 255, 0.16);
        backdrop-filter: blur(6px);
        display: flex; align-items: center; justify-content: center;
        font-size: 1.4rem; color: #ffffff;
        border: 1px solid rgba(255, 255, 255, 0.22);
      }
      .tendik-stat-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 14px;
        padding: 14px 18px;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
        transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease;
      }
      .tendik-stat-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
      }
      .tendik-stat-label { font-size: .78rem; text-transform: uppercase; letter-spacing: .04em; color: #64748b; font-weight: 700; }
      .tendik-stat-value { font-size: 1.55rem; font-weight: 800; color: #0f172a; line-height: 1.2; }
      .tendik-table-card {
        background: #ffffff;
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
        font-size: 0.77rem;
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
      .tendik-badge {
        display: inline-block; padding: 4px 10px; border-radius: 999px;
        font-size: .74rem; font-weight: 700; letter-spacing: .02em;
      }
      .tendik-badge-pns   { background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
      .tendik-badge-pppk  { background: #dbeafe; color: #1d4ed8; border: 1px solid #bfdbfe; }
      .tendik-badge-thl   { background: #fef3c7; color: #b45309; border: 1px solid #fde68a; }
      .tendik-badge-other { background: #f3e8ff; color: #7e22ce; border: 1px solid #e9d5ff; }
      .tendik-aksi-btn {
        width: 32px; height: 32px; padding: 0;
        display: inline-flex; align-items: center; justify-content: center;
        border-radius: 9px; border: none; transition: all .15s ease; cursor: pointer;
      }
      .tendik-aksi-btn:hover { transform: translateY(-1px); filter: brightness(0.94); }
      .tendik-btn-view  { background: #e0f2fe; color: #0369a1; }
      .tendik-btn-edit  { background: #fef3c7; color: #b45309; }
      .tendik-btn-del   { background: #fee2e2; color: #b91c1c; }
      .tendik-btn-print { background: #e0e7ff; color: #3730a3; }

      /* Modal Elegan + Scroll Bersih */
      .tendik-modal .modal-content {
        border: none; border-radius: 20px; overflow: hidden;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28);
        background: #ffffff;
      }
      .tendik-modal .modal-dialog-scrollable .modal-content {
        max-height: calc(100vh - 2rem);
        display: flex; flex-direction: column; overflow: hidden;
      }
      .tendik-modal .modal-dialog-scrollable form {
        display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; overflow: hidden;
      }
      .tendik-modal .modal-dialog-scrollable .modal-body {
        flex: 1 1 auto; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch;
      }
      .tendik-modal .modal-header, .tendik-modal .modal-footer { flex-shrink: 0; }
      .tendik-modal .modal-header {
        background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%);
        color: #ffffff; border-bottom: none; padding: 16px 24px;
      }
      .tendik-modal .btn-close { filter: invert(1) grayscale(100%) brightness(200%); }

      .tendik-nav-pills { display: flex; flex-wrap: wrap; gap: 6px; }
      .tendik-nav-pills .nav-link {
        border-radius: 10px; font-weight: 600; font-size: .77rem;
        color: #334155; padding: 7px 11px;
        background: #f1f5f9; border: 1px solid #e2e8f0;
        transition: all .15s ease;
        display: inline-flex; align-items: center; gap: 5px;
      }
      .tendik-nav-pills .nav-link:hover { background: #e2e8f0; color: #0f172a; }
      .tendik-nav-pills .nav-link.active {
        background: linear-gradient(135deg, #1d4ed8, #0284c7);
        color: #ffffff; border-color: #1d4ed8;
        box-shadow: 0 5px 14px rgba(29, 78, 216, 0.24);
      }
      .tendik-tab-count-badge {
        display: inline-flex; align-items: center; justify-content: center;
        min-width: 19px; height: 19px; padding: 0 5px; border-radius: 999px;
        font-size: .68rem; font-weight: 800;
        background: rgba(15, 23, 42, 0.12); color: inherit;
      }
      .tendik-nav-pills .nav-link.active .tendik-tab-count-badge {
        background: rgba(255, 255, 255, 0.28); color: #ffffff;
      }

      .tendik-section-box {
        background: #f8fafc; border: 1px solid #e2e8f0;
        border-radius: 14px; padding: 16px 18px; margin-bottom: 16px;
      }
      .tendik-section-title {
        font-size: .81rem; font-weight: 800; text-transform: uppercase;
        letter-spacing: .04em; color: #1d4ed8;
        margin-bottom: 12px; padding: 7px 12px;
        background: #eff6ff; border-left: 4px solid #1d4ed8;
        border-radius: 9px;
        display: flex; align-items: center; gap: 8px;
      }
      .tendik-sub-divider {
        font-size: .74rem; font-weight: 800; text-transform: uppercase;
        letter-spacing: .05em; color: #475569;
        margin-top: 12px; margin-bottom: 8px;
        padding-top: 10px; border-top: 1px dashed #cbd5e1;
      }
      .tendik-form-label { font-size: .78rem; font-weight: 600; color: #334155; margin-bottom: 4px; }
      .tendik-modal .form-control, .tendik-modal .form-select {
        border-radius: 10px; border: 1px solid #cbd5e1;
        font-size: .86rem; padding: 7px 11px;
      }
      .tendik-modal .form-control-sm, .tendik-modal .form-select-sm {
        font-size: .81rem; padding: 6px 10px;
      }
      .tendik-modal .form-control:focus, .tendik-modal .form-select:focus {
        border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
      }
      .tendik-auto-field {
        background: #eff6ff !important;
        border-color: #93c5fd !important;
        color: #1e3a8a !important;
        font-weight: 700;
      }

      .tendik-dyn-item-card {
        background: #ffffff;
        border: 1px solid #cbd5e1;
        border-left: 4px solid #2563eb;
        border-radius: 12px;
        padding: 14px 16px;
        margin-bottom: 12px;
        box-shadow: 0 4px 10px rgba(15, 23, 42, 0.04);
      }
      .tendik-dyn-item-card.accent-indigo  { border-left-color: #4f46e5; }
      .tendik-dyn-item-card.accent-teal    { border-left-color: #0d9488; }
      .tendik-dyn-item-card.accent-amber   { border-left-color: #d97706; }
      .tendik-dyn-item-card.accent-rose    { border-left-color: #e11d48; }
      .tendik-dyn-item-card.accent-violet  { border-left-color: #7c3aed; }
      .tendik-dyn-item-card.accent-emerald { border-left-color: #059669; }
      .tendik-dyn-item-card.accent-cyan    { border-left-color: #0891b2; }
      .tendik-dyn-empty-info {
        background: #ffffff; border: 1px dashed #cbd5e1;
        border-radius: 10px; padding: 18px; text-align: center;
        color: #64748b; font-size: .84rem;
      }

      /* Profil Viewer */
      .tendik-profil-banner {
        background: linear-gradient(128deg, #0f172a 0%, #1e3a8a 58%, #0284c7 100%);
        color: #ffffff; padding: 22px 24px; border-radius: 18px;
        position: relative; overflow: hidden;
      }
      .tendik-profil-banner::before {
        content: ''; position: absolute; top: -60px; right: -40px;
        width: 220px; height: 220px; border-radius: 50%;
        background: radial-gradient(circle, rgba(56, 189, 248, 0.34), rgba(56, 189, 248, 0) 70%);
        pointer-events: none;
      }
      .tendik-profil-avatar {
        width: 84px; height: 112px; aspect-ratio: 3 / 4;
        border-radius: 15px;
        background: rgba(255, 255, 255, 0.18); border: 3px solid rgba(255, 255, 255, 0.58);
        display: flex; align-items: center; justify-content: center;
        font-size: 1.75rem; font-weight: 800; color: #ffffff;
        flex-shrink: 0; overflow: hidden;
      }
      .tendik-profil-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: center top; display: block; }
      .tendik-foto-preview-box {
        width: 90px; height: 120px; aspect-ratio: 3 / 4;
        border-radius: 14px;
        background: #e2e8f0; border: 2px dashed #94a3b8;
        display: flex; align-items: center; justify-content: center;
        overflow: hidden; flex-shrink: 0;
      }
      .tendik-foto-preview-box img { width: 100%; height: 100%; object-fit: cover; object-position: center top; display: block; }
      .tendik-profil-mini-stat {
        background: rgba(255, 255, 255, 0.14);
        border: 1px solid rgba(255, 255, 255, 0.25);
        border-radius: 12px; padding: 8px 13px; min-width: 132px;
        backdrop-filter: blur(6px);
      }
      .tendik-profil-mini-stat .lbl { font-size: .66rem; text-transform: uppercase; letter-spacing: .04em; opacity: .85; font-weight: 700; }
      .tendik-profil-mini-stat .val { font-size: .90rem; font-weight: 800; margin-top: 2px; }
      .tendik-profil-mini-stat .sub { font-size: .70rem; opacity: .9; }

      .tendik-profil-info-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
        gap: 10px;
      }
      .tendik-profil-info-item {
        background: #ffffff; border: 1px solid #e2e8f0; border-radius: 11px; padding: 9px 13px;
      }
      .tendik-profil-info-item .k { font-size: .70rem; color: #64748b; text-transform: uppercase; font-weight: 700; letter-spacing: .03em; }
      .tendik-profil-info-item .v { font-size: .87rem; color: #0f172a; font-weight: 600; margin-top: 2px; word-break: break-word; }
      .tendik-profil-sub-table thead th {
        background: #e2e8f0; color: #0f172a; font-size: .73rem;
        text-transform: uppercase; letter-spacing: .02em; font-weight: 700;
        vertical-align: middle; white-space: nowrap;
      }
      .tendik-profil-sub-table tbody td { font-size: .80rem; vertical-align: middle; }

      .tendik-tab-savebar {
        display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px;
        margin-top: 14px; padding: 11px 16px;
        background: #ffffff; border: 1px dashed #93c5fd; border-radius: 12px;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
      }
      .tendik-tab-save-status { font-size: 0.78rem; color: #64748b; display: inline-flex; align-items: center; gap: 6px; }
      .tendik-tab-save-status.saved { color: #15803d; font-weight: 600; }

      .tendik-impor-dropzone {
        border: 2px dashed #93c5fd; border-radius: 16px;
        background: #f8fafc; padding: 26px 20px; text-align: center;
        transition: all .2s ease; cursor: pointer;
      }
      .tendik-impor-dropzone:hover { background: #eff6ff; border-color: #2563eb; }
      .badge-impor-update { background: #dbeafe; color: #1d4ed8; border: 1px solid #93c5fd; font-weight: 700; }
      .badge-impor-baru   { background: #dcfce7; color: #15803d; border: 1px solid #86efac; font-weight: 700; }

      /* ========== SINKRON TEMA RAMADHAN GLOBAL ========== */
      body.siipin-theme-ramadhan .tendik-hero,
      body.siipin-theme-ramadhan .tendik-profil-banner {
        background: linear-gradient(128deg, #022c22 0%, #065f46 52%, #0f766e 100%) !important;
        border: 1px solid rgba(212, 175, 55, 0.48) !important;
        box-shadow: 0 12px 30px rgba(6, 78, 59, 0.28) !important;
      }
      body.siipin-theme-ramadhan .tendik-hero::before {
        background: radial-gradient(circle at calc(100% - 80px) 10%, rgba(250, 204, 21, 0.28), rgba(250, 204, 21, 0) 45%) !important;
      }
      body.siipin-theme-ramadhan .tendik-hero-icon {
        background: rgba(212, 175, 55, 0.18) !important;
        border-color: rgba(250, 204, 21, 0.42) !important;
        color: #fef08a !important;
      }
      body.siipin-theme-ramadhan .tendik-stat-card,
      body.siipin-theme-ramadhan .tendik-table-card {
        border-color: rgba(16, 185, 129, 0.25) !important;
      }
      body.siipin-theme-ramadhan #tabelTendik thead th {
        background: linear-gradient(180deg, #064e3b 0%, #022c22 100%) !important;
        color: #fef9c3 !important;
      }
      body.siipin-theme-ramadhan #tabelTendik tbody tr:hover td { background-color: #ecfdf5 !important; }
      body.siipin-theme-ramadhan .tendik-modal .modal-header {
        background: linear-gradient(128deg, #022c22 0%, #065f46 58%, #0f766e 100%) !important;
        border-bottom: 1px solid rgba(212, 175, 55, 0.45) !important;
      }
      body.siipin-theme-ramadhan .tendik-nav-pills .nav-link.active {
        background: linear-gradient(135deg, #065f46, #047857) !important;
        color: #fef9c3 !important;
        border-color: #065f46 !important;
      }
      body.siipin-theme-ramadhan .tendik-section-title {
        color: #065f46 !important;
        background: #ecfdf5 !important;
        border-left-color: #047857 !important;
      }
      body.siipin-theme-ramadhan .tendik-auto-field {
        background: #ecfdf5 !important;
        border-color: #6ee7b7 !important;
        color: #065f46 !important;
      }
      body.siipin-theme-ramadhan .tendik-profil-sub-table thead th {
        background: #d1fae5 !important;
        color: #064e3b !important;
      }
      body.siipin-theme-ramadhan .tendik-tab-savebar,
      body.siipin-theme-ramadhan .tendik-impor-dropzone {
        background: #f0fdf4 !important;
        border-color: #6ee7b7 !important;
      }
    `;
    document.head.appendChild(style);
  }

  // ==========================================================================
  // 5. BANGUN UI HALAMAN TENDIK (7 KOLOM) & MODAL 12 TAB TERISOLASI PENUH
  // ==========================================================================
  function upgradePageTendikUI() {
    const page = document.getElementById('page-tendik');
    if (!page || page.dataset.upgraded === 'v3.4') return;
    page.dataset.upgraded = 'v3.4';

    page.innerHTML = `
      <div class="tendik-hero mb-3">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 position-relative">
          <div class="d-flex align-items-center gap-3">
            <div class="tendik-hero-icon"><i class="fas fa-user-cog"></i></div>
            <div>
              <h4 class="fw-bold mb-1">Manajemen Data Tendik</h4>
              <div class="small" style="opacity:.90;">Basis data Tenaga Kependidikan 12 tab (Identitas, Kepegawaian, Tugas Sebagai, Riwayat Lengkap &amp; Keluarga) sinkron 2 arah Profil Pro</div>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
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
          <div class="tendik-stat-card">
            <div class="tendik-stat-label">Total Tendik</div>
            <div class="tendik-stat-value" id="stat-tendik-total">0</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="tendik-stat-card">
            <div class="tendik-stat-label">Status PNS</div>
            <div class="tendik-stat-value text-success" id="stat-tendik-pns">0</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="tendik-stat-card">
            <div class="tendik-stat-label">Status PPPK</div>
            <div class="tendik-stat-value text-primary" id="stat-tendik-pppk">0</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="tendik-stat-card">
            <div class="tendik-stat-label">THL / Lainnya</div>
            <div class="tendik-stat-value text-warning" id="stat-tendik-lain">0</div>
          </div>
        </div>
      </div>

      <div class="tendik-table-card">
        <div class="table-responsive">
          <table id="tabelTendik" class="table table-hover align-middle text-nowrap" style="width:100%">
            <thead>
              <tr>
                <th style="width:46px;">No</th>
                <th>Nama Lengkap</th>
                <th>NIP</th>
                <th>Jabatan</th>
                <th>Tugas Sebagai</th>
                <th>Status</th>
                <th class="text-center" style="width:150px;">Aksi</th>
              </tr>
            </thead>
            <tbody id="body-tabel-tendik"></tbody>
          </table>
        </div>
      </div>
    `;
  }

  function injectModals() {
    // Jika ketiga modal sudah terpasang di DOM, JANGAN dihapus/dibuat ulang!
    if (
      document.getElementById('modalTendikPro') &&
      document.getElementById('modalProfilTendikPro') &&
      document.getElementById('modalImporTendikPro')
    ) {
      return;
    }

    ['modalTendikPro', 'modalProfilTendikPro', 'modalImporTendikPro'].forEach(id => {
      const old = document.getElementById(id);
      if (old) old.remove();
    });

    const wrapper = document.createElement('div');
    // ... (biarkan seluruh isi HTML modal di bawahnya tetap sama)
    wrapper.innerHTML = `
      <!-- 1. MODAL TAMBAH / EDIT DATA TENDIK (12 TAB SINKRON PROFIL PRO v2.3) -->
      <div class="modal fade tendik-modal" id="modalTendikPro" tabindex="-1" data-bs-backdrop="static">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <div>
                <h5 class="modal-title fw-bold mb-0" id="modalTendikProTitle">
                  <i class="fas fa-user-edit me-2"></i>Form Data Tendik (Sinkron 12 Tab)
                </h5>
                <div class="small" style="opacity:.85;">Perubahan langsung tersinkron ke Cloud Firestore &amp; Modul Profil Tendik</div>
              </div>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>

            <form id="formTendikPro" onsubmit="simpanDataTendikForm(event)">
              <input type="hidden" id="tendik-doc-id">
              <input type="hidden" id="tendik-nip-lama">
              <input type="hidden" id="tendik-foto-data">

              <div class="modal-body p-3 p-md-4">
                <ul class="nav nav-pills tendik-nav-pills mb-3" id="tendikFormTabs" role="tablist">
                  <li class="nav-item"><button class="nav-link active" data-bs-toggle="pill" data-bs-target="#tendik-tab-identitas" type="button"><i class="fas fa-id-card"></i> 1. Identitas</button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#tendik-tab-kepegawaian" type="button"><i class="fas fa-user-cog"></i> 2. Kepegawaian</button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#tendik-tab-pendidikan" type="button"><i class="fas fa-graduation-cap"></i> 3. Pendidikan <span class="tendik-tab-count-badge" id="tendik-badge-cnt-pendidikan">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#tendik-tab-pekerjaan" type="button"><i class="fas fa-briefcase"></i> 4. Kepangkatan <span class="tendik-tab-count-badge" id="tendik-badge-cnt-pekerjaan">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#tendik-tab-kgb" type="button"><i class="fas fa-money-bill-wave"></i> 5. Gaji Berkala <span class="tendik-tab-count-badge" id="tendik-badge-cnt-kgb">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#tendik-tab-jabatan" type="button"><i class="fas fa-sitemap"></i> 6. Jabatan <span class="tendik-tab-count-badge" id="tendik-badge-cnt-jabatan">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#tendik-tab-mutasi" type="button"><i class="fas fa-exchange-alt"></i> 7. Mutasi <span class="tendik-tab-count-badge" id="tendik-badge-cnt-mutasi">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#tendik-tab-prestasi" type="button"><i class="fas fa-trophy"></i> 8. Prestasi <span class="tendik-tab-count-badge" id="tendik-badge-cnt-prestasi">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#tendik-tab-penghargaan" type="button"><i class="fas fa-award"></i> 9. Penghargaan <span class="tendik-tab-count-badge" id="tendik-badge-cnt-penghargaan">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#tendik-tab-karya" type="button"><i class="fas fa-book-open"></i> 10. Hasil Karya <span class="tendik-tab-count-badge" id="tendik-badge-cnt-karya">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#tendik-tab-diklat" type="button"><i class="fas fa-certificate"></i> 11. Diklat <span class="tendik-tab-count-badge" id="tendik-badge-cnt-diklat">0</span></button></li>
                  <li class="nav-item"><button class="nav-link" data-bs-toggle="pill" data-bs-target="#tendik-tab-keluarga" type="button"><i class="fas fa-users"></i> 12. Keluarga <span class="tendik-tab-count-badge" id="tendik-badge-cnt-anak">0</span></button></li>
                </ul>

                <div class="tab-content" id="tendikFormTabsContent">
                  <!-- TAB 1: IDENTITAS & ALAMAT -->
                  <div class="tab-pane fade show active" id="tendik-tab-identitas">
                    <div class="tendik-section-box">
                      <div class="tendik-section-title"><i class="fas fa-camera"></i> Pas Foto Resmi (3x4)</div>
                      <div class="d-flex flex-wrap align-items-center gap-3">
                        <div class="tendik-foto-preview-box" id="tendik-foto-preview">
                          <div class="text-center text-muted small px-2"><i class="fas fa-user fa-2x mb-1 d-block opacity-50"></i>3x4</div>
                        </div>
                        <div class="flex-grow-1">
                          <div class="d-flex flex-wrap gap-2 mb-1">
                            <label class="btn btn-sm btn-primary rounded-pill px-3 mb-0" style="cursor:pointer;">
                              <i class="fas fa-upload me-1"></i> Pilih Foto 3x4
                              <input type="file" id="tendik-foto-file" accept="image/*" class="d-none">
                            </label>
                            <button type="button" class="btn btn-sm btn-outline-danger rounded-pill px-3" onclick="hapusFotoFormTendik()">
                              <i class="fas fa-trash me-1"></i> Hapus Foto
                            </button>
                          </div>
                          <div class="small text-muted" id="tendik-foto-info">Belum ada foto. Pilih JPG/PNG, otomatis crop 3x4 &amp; kompres.</div>
                        </div>
                      </div>
                    </div>

                    <div class="tendik-section-box">
                      <div class="tendik-section-title"><i class="fas fa-id-card"></i> Data Identitas Pegawai</div>
                      <div class="row g-2">
                        <div class="col-md-6">
                          <label class="tendik-form-label">Nama Lengkap <span class="text-danger">*</span></label>
                          <input type="text" class="form-control" id="td-nama" required placeholder="Nama lengkap beserta gelar">
                        </div>
                        <div class="col-md-6">
                          <label class="tendik-form-label">NIP</label>
                          <input type="text" class="form-control" id="td-nip" placeholder="Nomor Induk Pegawai (18 digit)">
                        </div>
                        <div class="col-md-4">
                          <label class="tendik-form-label">NIK</label>
                          <input type="text" class="form-control" id="td-nik" placeholder="16 digit NIK">
                        </div>
                        <div class="col-md-4">
                          <label class="tendik-form-label">NPWP</label>
                          <input type="text" class="form-control" id="td-npwp">
                        </div>
                        <div class="col-md-4">
                          <label class="tendik-form-label">NUPTK</label>
                          <input type="text" class="form-control" id="td-nuptk">
                        </div>
                        <div class="col-md-4">
                          <label class="tendik-form-label">No. Seri Karpeg</label>
                          <input type="text" class="form-control" id="td-noSeriKarpeg">
                        </div>
                        <div class="col-md-4">
                          <label class="tendik-form-label">No. Karis / Karsu</label>
                          <input type="text" class="form-control" id="td-noKarisKarsu">
                        </div>
                        <div class="col-md-4">
                          <label class="tendik-form-label">Jenis Kelamin</label>
                          <select class="form-select" id="td-jk">
                            <option value="">-- Pilih --</option>
                            <option value="Laki-laki">Laki-laki</option>
                            <option value="Perempuan">Perempuan</option>
                          </select>
                        </div>
                        <div class="col-md-4">
                          <label class="tendik-form-label">Tempat Lahir</label>
                          <input type="text" class="form-control" id="td-tempatLahir">
                        </div>
                        <div class="col-md-4">
                          <label class="tendik-form-label">Tanggal Lahir</label>
                          <input type="date" class="form-control" id="td-tanggalLahir">
                        </div>
                        <div class="col-md-4">
                          <label class="tendik-form-label">Agama</label>
                          <select class="form-select" id="td-agama">${buildSelectOptions(AGAMA_OPTS, '')}</select>
                        </div>
                        <div class="col-md-4">
                          <label class="tendik-form-label">Kebangsaan</label>
                          <input type="text" class="form-control" id="td-kebangsaan" value="Indonesia">
                        </div>
                        <div class="col-md-4">
                          <label class="tendik-form-label">Email</label>
                          <input type="email" class="form-control" id="td-email">
                        </div>
                        <div class="col-md-4">
                          <label class="tendik-form-label">No. HP / WhatsApp</label>
                          <input type="text" class="form-control" id="td-noHp">
                        </div>
                      </div>

                      <div class="tendik-sub-divider">Alamat Tempat Tinggal</div>
                      <div class="row g-2">
                        <div class="col-md-4"><label class="tendik-form-label">Dusun</label><input type="text" class="form-control" id="td-dusun"></div>
                        <div class="col-md-2"><label class="tendik-form-label">RT</label><input type="text" class="form-control" id="td-rt"></div>
                        <div class="col-md-2"><label class="tendik-form-label">RW</label><input type="text" class="form-control" id="td-rw"></div>
                        <div class="col-md-4"><label class="tendik-form-label">Desa / Kelurahan</label><input type="text" class="form-control" id="td-desa"></div>
                        <div class="col-md-6"><label class="tendik-form-label">Kecamatan</label><input type="text" class="form-control" id="td-kecamatan"></div>
                        <div class="col-md-6"><label class="tendik-form-label">Kabupaten / Kota</label><input type="text" class="form-control" id="td-kabupaten"></div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 2: KEPEGAWAIAN & PENGGAJIAN -->
                  <div class="tab-pane fade" id="tendik-tab-kepegawaian">
                    <div class="tendik-section-box">
                      <div class="tendik-section-title"><i class="fas fa-user-cog"></i> Status Kepegawaian &amp; Penugasan</div>
                      <div class="row g-2">
                        <div class="col-md-4">
                          <label class="tendik-form-label">Status Kepegawaian</label>
                          <select class="form-select" id="td-status">${buildSelectOptions(STATUS_KEPEGAWAIAN_OPTS, '')}</select>
                        </div>
                        <div class="col-md-4">
                          <label class="tendik-form-label">Jabatan</label>
                          <input type="text" class="form-control" id="td-jabatan" placeholder="Contoh: Pengadministrasi Perkantoran">
                        </div>
                        <div class="col-md-4">
                          <label class="tendik-form-label">Tugas Sebagai</label>
                          <input type="text" class="form-control" id="td-tugasSebagai" placeholder="Contoh: Staf TU / Operator / Penjaga Sekolah">
                        </div>
                        <div class="col-md-4 d-none" id="td-wrap-status-lainnya">
                          <label class="tendik-form-label">Keterangan Status Lainnya</label>
                          <input type="text" class="form-control" id="td-statusLainnya" placeholder="Sebutkan status kepegawaian">
                        </div>
                        <div class="col-md-4"><label class="tendik-form-label">Pangkat</label><input type="text" class="form-control" id="td-pangkat"></div>
                        <div class="col-md-4"><label class="tendik-form-label">Golru</label><input type="text" class="form-control" id="td-golru" placeholder="Contoh: III/a atau VII"></div>
                        <div class="col-md-4"><label class="tendik-form-label">TMT Pangkat Terakhir</label><input type="date" class="form-control" id="td-tmtPangkat"></div>
                        <div class="col-md-4"><label class="tendik-form-label">TMT Capeg</label><input type="date" class="form-control" id="td-tmtCapeg"></div>
                        <div class="col-md-4"><label class="tendik-form-label">TMT SK Berkala Terakhir</label><input type="date" class="form-control" id="td-tmtSkBerkala"></div>
                        <div class="col-md-4"><label class="tendik-form-label">Tahun Sertifikasi</label><input type="text" class="form-control" id="td-tahunSertifikasi" placeholder="Opsional"></div>
                      </div>

                      <div class="tendik-sub-divider">Penggajian &amp; SK Terakhir</div>
                      <div class="row g-2">
                        <div class="col-md-4"><label class="tendik-form-label">Digaji Menurut (PP/SK)</label><input type="text" class="form-control" id="td-digajiMenurut"></div>
                        <div class="col-md-4"><label class="tendik-form-label">Gaji Pokok</label><input type="text" class="form-control" id="td-gajiPokok"></div>
                        <div class="col-md-4"><label class="tendik-form-label">Besarnya Penghasilan</label><input type="text" class="form-control" id="td-besarPenghasilan"></div>
                        <div class="col-md-4"><label class="tendik-form-label">Tanggungan Keluarga</label><input type="text" class="form-control" id="td-tanggunganKeluarga"></div>
                        <div class="col-md-8"><label class="tendik-form-label">SK Terakhir Yang Dimiliki</label><input type="text" class="form-control" id="td-skTerakhir"></div>
                      </div>

                      <div class="tendik-sub-divider">Masa Kerja &amp; Batas Usia Pensiun (BUP 58 Tahun)</div>
                      <div class="row g-2">
                        <div class="col-md-3"><label class="tendik-form-label">MK Golongan (Tahun)</label><input type="number" min="0" class="form-control" id="td-mkGolonganTahun"></div>
                        <div class="col-md-3"><label class="tendik-form-label">MK Golongan (Bulan)</label><input type="number" min="0" max="11" class="form-control" id="td-mkGolonganBulan"></div>
                        <div class="col-md-3"><label class="tendik-form-label">MK CPNS (Tahun)</label><input type="number" min="0" class="form-control" id="td-mkCpnsTahun"></div>
                        <div class="col-md-3"><label class="tendik-form-label">MK CPNS (Bulan)</label><input type="number" min="0" max="11" class="form-control" id="td-mkCpnsBulan"></div>
                        <div class="col-md-3"><label class="tendik-form-label">MK Keseluruhan (Tahun) <span class="badge bg-info-subtle text-primary">Auto</span></label><input type="number" class="form-control tendik-auto-field" id="td-mkKeseluruhanTahun" readonly></div>
                        <div class="col-md-3"><label class="tendik-form-label">MK Keseluruhan (Bulan) <span class="badge bg-info-subtle text-primary">Auto</span></label><input type="number" class="form-control tendik-auto-field" id="td-mkKeseluruhanBulan" readonly></div>
                        <div class="col-md-3"><label class="tendik-form-label">BUP (Bulan) <span class="badge bg-info-subtle text-primary">Auto</span></label><input type="text" class="form-control tendik-auto-field" id="td-bupBulan" readonly></div>
                        <div class="col-md-3"><label class="tendik-form-label">BUP (Tahun) <span class="badge bg-info-subtle text-primary">Auto</span></label><input type="text" class="form-control tendik-auto-field" id="td-bupTahun" readonly></div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 3: RIWAYAT PENDIDIKAN -->
                  <div class="tab-pane fade" id="tendik-tab-pendidikan">
                    <div class="tendik-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="tendik-section-title mb-0"><i class="fas fa-graduation-cap"></i> Riwayat Pendidikan</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuPendidikanTendik()"><i class="fas fa-plus me-1"></i> Tambah Pendidikan</button>
                      </div>
                      <div id="tendik-empty-pendidikan" class="tendik-dyn-empty-info">Belum ada riwayat pendidikan. Klik <b>Tambah Pendidikan</b> untuk menambahkan.</div>
                      <div id="tendik-list-pendidikan"></div>
                    </div>
                  </div>

                  <!-- TAB 4: RIWAYAT KEPANGKATAN -->
                  <div class="tab-pane fade" id="tendik-tab-pekerjaan">
                    <div class="tendik-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="tendik-section-title mb-0"><i class="fas fa-briefcase"></i> Riwayat Kepangkatan</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuPekerjaanTendik()"><i class="fas fa-plus me-1"></i> Tambah Kepangkatan</button>
                      </div>
                      <div id="tendik-empty-pekerjaan" class="tendik-dyn-empty-info">Belum ada riwayat kepangkatan. Klik <b>Tambah Kepangkatan</b> untuk menambahkan.</div>
                      <div id="tendik-list-pekerjaan"></div>
                    </div>
                  </div>

                  <!-- TAB 5: RIWAYAT GAJI BERKALA (KGB) -->
                  <div class="tab-pane fade" id="tendik-tab-kgb">
                    <div class="tendik-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="tendik-section-title mb-0"><i class="fas fa-money-bill-wave"></i> Riwayat Gaji Berkala</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuKgbTendik()"><i class="fas fa-plus me-1"></i> Tambah Gaji Berkala</button>
                      </div>
                      <div id="tendik-empty-kgb" class="tendik-dyn-empty-info">Belum ada riwayat gaji berkala. Klik <b>Tambah Gaji Berkala</b> untuk menambahkan.</div>
                      <div id="tendik-list-kgb"></div>
                    </div>
                  </div>

                  <!-- TAB 6: RIWAYAT JABATAN (+ MK OTOMATIS) -->
                  <div class="tab-pane fade" id="tendik-tab-jabatan">
                    <div class="tendik-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="tendik-section-title mb-0"><i class="fas fa-sitemap"></i> Riwayat Jabatan (MK Otomatis)</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuJabatanTendik()"><i class="fas fa-plus me-1"></i> Tambah Jabatan</button>
                      </div>
                      <div id="tendik-empty-jabatan" class="tendik-dyn-empty-info">Belum ada riwayat jabatan. Isi berurutan dari jabatan terlama ke terbaru agar MK otomatis terhitung.</div>
                      <div id="tendik-list-jabatan"></div>
                    </div>
                  </div>

                  <!-- TAB 7: RIWAYAT MUTASI -->
                  <div class="tab-pane fade" id="tendik-tab-mutasi">
                    <div class="tendik-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="tendik-section-title mb-0"><i class="fas fa-exchange-alt"></i> Riwayat Mutasi</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuMutasiTendik()"><i class="fas fa-plus me-1"></i> Tambah Mutasi</button>
                      </div>
                      <div id="tendik-empty-mutasi" class="tendik-dyn-empty-info">Belum ada riwayat mutasi. Klik <b>Tambah Mutasi</b> untuk menambahkan.</div>
                      <div id="tendik-list-mutasi"></div>
                    </div>
                  </div>

                  <!-- TAB 8: RIWAYAT PRESTASI -->
                  <div class="tab-pane fade" id="tendik-tab-prestasi">
                    <div class="tendik-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="tendik-section-title mb-0"><i class="fas fa-trophy"></i> Riwayat Prestasi</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuPrestasiTendik()"><i class="fas fa-plus me-1"></i> Tambah Prestasi</button>
                      </div>
                      <div id="tendik-empty-prestasi" class="tendik-dyn-empty-info">Belum ada riwayat prestasi.</div>
                      <div id="tendik-list-prestasi"></div>
                    </div>
                  </div>

                  <!-- TAB 9: RIWAYAT PENGHARGAAN -->
                  <div class="tab-pane fade" id="tendik-tab-penghargaan">
                    <div class="tendik-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="tendik-section-title mb-0"><i class="fas fa-award"></i> Riwayat Penghargaan</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuPenghargaanTendik()"><i class="fas fa-plus me-1"></i> Tambah Penghargaan</button>
                      </div>
                      <div id="tendik-empty-penghargaan" class="tendik-dyn-empty-info">Belum ada riwayat penghargaan.</div>
                      <div id="tendik-list-penghargaan"></div>
                    </div>
                  </div>

                  <!-- TAB 10: RIWAYAT HASIL KARYA -->
                  <div class="tab-pane fade" id="tendik-tab-karya">
                    <div class="tendik-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="tendik-section-title mb-0"><i class="fas fa-book-open"></i> Riwayat Hasil Karya</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuKaryaTendik()"><i class="fas fa-plus me-1"></i> Tambah Hasil Karya</button>
                      </div>
                      <div id="tendik-empty-karya" class="tendik-dyn-empty-info">Belum ada riwayat hasil karya.</div>
                      <div id="tendik-list-karya"></div>
                    </div>
                  </div>

                  <!-- TAB 11: RIWAYAT DIKLAT & BIMTEK -->
                  <div class="tab-pane fade" id="tendik-tab-diklat">
                    <div class="tendik-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="tendik-section-title mb-0"><i class="fas fa-certificate"></i> Riwayat Diklat &amp; Bimtek</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuDiklatTendik()"><i class="fas fa-plus me-1"></i> Tambah Diklat</button>
                      </div>
                      <div id="tendik-empty-diklat" class="tendik-dyn-empty-info">Belum ada riwayat diklat.</div>
                      <div id="tendik-list-diklat"></div>
                    </div>
                  </div>

                  <!-- TAB 12: DATA KELUARGA -->
                  <div class="tab-pane fade" id="tendik-tab-keluarga">
                    <div class="tendik-section-box">
                      <div class="tendik-section-title"><i class="fas fa-ring"></i> Data Suami / Istri</div>
                      <div class="row g-2">
                        <div class="col-md-4"><label class="tendik-form-label">Nama Suami/Istri</label><input type="text" class="form-control" id="td-namaPasangan"></div>
                        <div class="col-md-4"><label class="tendik-form-label">Tempat Lahir Pasangan</label><input type="text" class="form-control" id="td-tempatLahirPasangan"></div>
                        <div class="col-md-4"><label class="tendik-form-label">Tgl Lahir Pasangan</label><input type="date" class="form-control" id="td-tglLahirPasangan"></div>
                        <div class="col-md-4"><label class="tendik-form-label">NIP / NIK Pasangan</label><input type="text" class="form-control" id="td-nipNikPasangan"></div>
                        <div class="col-md-4"><label class="tendik-form-label">Pekerjaan Pasangan</label><input type="text" class="form-control" id="td-pekerjaanPasangan"></div>
                        <div class="col-md-4"><label class="tendik-form-label">Tgl Perkawinan</label><input type="date" class="form-control" id="td-tglPerkawinan"></div>
                        <div class="col-md-4"><label class="tendik-form-label">Istri/Suami Ke</label><input type="text" class="form-control" id="td-pasanganKe"></div>
                        <div class="col-md-8"><label class="tendik-form-label">Penghasilan Pasangan</label><input type="text" class="form-control" id="td-penghasilanPasangan"></div>
                      </div>

                      <div class="tendik-sub-divider">Data Ayah Pegawai</div>
                      <div class="row g-2">
                        <div class="col-md-4"><label class="tendik-form-label">NIK Ayah</label><input type="text" class="form-control" id="td-nikAyah"></div>
                        <div class="col-md-4"><label class="tendik-form-label">Nama Ayah</label><input type="text" class="form-control" id="td-namaAyah"></div>
                        <div class="col-md-4"><label class="tendik-form-label">Tempat Lahir Ayah</label><input type="text" class="form-control" id="td-tempatLahirAyah"></div>
                        <div class="col-md-6"><label class="tendik-form-label">Tgl Lahir Ayah</label><input type="date" class="form-control" id="td-tglLahirAyah"></div>
                        <div class="col-md-6">
                          <label class="tendik-form-label">Status Ayah</label>
                          <select class="form-select" id="td-statusAyah">
                            <option value="">-- Pilih --</option>
                            <option value="Masih Hidup">Masih Hidup</option>
                            <option value="Meninggal">Meninggal</option>
                          </select>
                        </div>
                      </div>

                      <div class="tendik-sub-divider">Data Ibu Pegawai</div>
                      <div class="row g-2">
                        <div class="col-md-4"><label class="tendik-form-label">NIK Ibu</label><input type="text" class="form-control" id="td-nikIbu"></div>
                        <div class="col-md-4"><label class="tendik-form-label">Nama Ibu</label><input type="text" class="form-control" id="td-namaIbu"></div>
                        <div class="col-md-4"><label class="tendik-form-label">Tempat Lahir Ibu</label><input type="text" class="form-control" id="td-tempatLahirIbu"></div>
                        <div class="col-md-6"><label class="tendik-form-label">Tgl Lahir Ibu</label><input type="date" class="form-control" id="td-tglLahirIbu"></div>
                        <div class="col-md-6">
                          <label class="tendik-form-label">Status Ibu</label>
                          <select class="form-select" id="td-statusIbu">
                            <option value="">-- Pilih --</option>
                            <option value="Masih Hidup">Masih Hidup</option>
                            <option value="Meninggal">Meninggal</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div class="tendik-section-box">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                        <div class="tendik-section-title mb-0"><i class="fas fa-child"></i> Data Anak</div>
                        <button type="button" class="btn btn-sm btn-primary rounded-pill px-3" onclick="tambahKartuAnakTendik()"><i class="fas fa-plus me-1"></i> Tambah Anak</button>
                      </div>
                      <div id="tendik-empty-anak" class="tendik-dyn-empty-info">Belum ada data anak.</div>
                      <div id="tendik-list-anak"></div>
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
                  <button type="submit" class="btn btn-primary rounded-pill px-4 fw-bold" id="btnSimpanTendikPro">
                    <i class="fas fa-save me-1"></i> Simpan Semua &amp; Tutup
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- 2. MODAL LIHAT PROFIL LENGKAP TENDIK (ID TERISOLASI PENUH) -->
      <div class="modal fade tendik-modal" id="modalProfilTendikPro" tabindex="-1">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title fw-bold mb-0"><i class="fas fa-address-card me-2"></i>Profil Lengkap Tendik</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body p-3 p-md-4" id="bodyProfilTendikPro"></div>
            <div class="modal-footer bg-light d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div class="d-flex flex-wrap gap-2">
                <button type="button" class="btn btn-primary rounded-pill px-3 fw-semibold" id="btnTendikCetakDariProfil" onclick="cetakProfilTendik()">
                  <i class="fas fa-print me-1"></i> Cetak A4
                </button>
                <button type="button" class="btn btn-danger rounded-pill px-3 fw-semibold" id="btnTendikPdfDariProfil" onclick="unduhPdfProfilTendik()">
                  <i class="fas fa-file-pdf me-1"></i> Unduh PDF
                </button>
                <button type="button" class="btn btn-success rounded-pill px-3 fw-semibold" id="btnTendikExcelDariProfil" onclick="unduhExcelProfilTendik()">
                  <i class="fas fa-file-excel me-1"></i> Unduh Excel
                </button>
              </div>
              <div class="d-flex flex-wrap gap-2">
                <button type="button" class="btn btn-warning rounded-pill px-4 fw-semibold" id="btnTendikEditDariProfil" onclick="bukaEditDariProfilTendik()">
                  <i class="fas fa-edit me-1"></i> Edit Data Ini
                </button>
                <button type="button" class="btn btn-secondary rounded-pill px-4" data-bs-dismiss="modal">Tutup</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. MODAL IMPOR EXCEL MULTI-SHEET (11 SHEET) -->
      <div class="modal fade tendik-modal" id="modalImporTendikPro" tabindex="-1" data-bs-backdrop="static">
        <div class="modal-dialog modal-xl modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <div>
                <h5 class="modal-title fw-bold mb-0"><i class="fas fa-file-excel me-2"></i>Impor &amp; Pembaruan Data Tendik (11 Sheet)</h5>
                <div class="small" style="opacity:.85;">NIP / NIK sama &rarr; Ajukan Perubahan &bull; NIP &amp; NIK baru &rarr; Tambah Data Baru</div>
              </div>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body p-3 p-md-4">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 p-3 rounded-3 bg-light border">
                <div class="small text-muted">
                  <i class="fas fa-file-download text-primary me-1"></i>
                  <b>Unduh Template Excel (11 Sheet):</b> pilih <b>Kosongan</b> untuk input tendik baru, atau <b>Template + Data Tendik</b> untuk memperbarui data eksisting.
                </div>
                <div class="d-flex flex-wrap gap-2">
                  <button type="button" class="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold" onclick="downloadTemplateTendik('kosong')">
                    <i class="fas fa-file me-1"></i> Template Kosongan
                  </button>
                  <button type="button" class="btn btn-success btn-sm rounded-pill px-3 fw-semibold" onclick="downloadTemplateTendik('isi')">
                    <i class="fas fa-users me-1"></i> Template + Data Tendik
                  </button>
                </div>
              </div>

              <label for="inputFileImporTendik" class="tendik-impor-dropzone d-block mb-3">
                <i class="fas fa-cloud-upload-alt fa-2x text-primary mb-2"></i>
                <div class="fw-bold">Klik untuk memilih file Excel (.xlsx)</div>
                <div class="small text-muted">Sistem otomatis mendeteksi data baru &amp; rincian perubahan berdasarkan NIP atau NIK.</div>
                <input type="file" id="inputFileImporTendik" accept=".xlsx,.xls" class="d-none">
              </label>

              <div class="form-check form-switch mb-2 d-none" id="tendik-impor-opt-wrap">
                <input class="form-check-input" type="checkbox" id="chkImporTendikOverwriteEmpty" onchange="recalcPreviewImporTendik()">
                <label class="form-check-label small text-muted" for="chkImporTendikOverwriteEmpty">
                  Izinkan sel kosong di Excel menghapus nilai lama (nonaktifkan jika hanya mengubah sebagian kolom)
                </label>
              </div>

              <div id="impor-tendik-status" class="mb-2"></div>
              <div id="impor-tendik-preview-wrap" class="d-none">
                <div class="table-responsive">
                  <table class="table table-sm table-bordered align-middle">
                    <thead class="table-light text-nowrap">
                      <tr>
                        <th class="text-center" style="width:38px;">
                          <input type="checkbox" class="form-check-input" id="chkPilihSemuaImporTendik" onchange="togglePilihSemuaImporTendik(this.checked)" checked>
                        </th>
                        <th style="width:42px;">No</th>
                        <th>Aksi &amp; Kecocokan</th>
                        <th>Nama Lengkap</th>
                        <th>NIP / NIK</th>
                        <th>Jabatan / Tugas Sebagai</th>
                        <th>Rincian Perubahan / Ringkasan</th>
                      </tr>
                    </thead>
                    <tbody id="body-preview-impor-tendik"></tbody>
                  </table>
                </div>
              </div>
            </div>
            <div class="modal-footer bg-light">
              <button type="button" class="btn btn-outline-secondary rounded-pill px-4" data-bs-dismiss="modal">Tutup</button>
              <button type="button" class="btn btn-success rounded-pill px-4 fw-bold d-none" id="btnProsesImporTendik" onclick="prosesSimpanImporTendikFirestore()">
                <i class="fas fa-database me-1"></i> Terapkan Impor
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(wrapper);
  }

  // ==========================================================================
  // 6. KARTU DINAMIS & KALKULASI OTOMATIS FORM (100% TERISOLASI PREFIX tendik-)
  // ==========================================================================
  function updateAutoFieldsInForm() {
    const tmtCapeg = str(document.getElementById('td-tmtCapeg')?.value);
    const mkCpnsThn = str(document.getElementById('td-mkCpnsTahun')?.value);
    const mkCpnsBln = str(document.getElementById('td-mkCpnsBulan')?.value);
    const tglLahir = str(document.getElementById('td-tanggalLahir')?.value);

    const mk = (tmtCapeg || mkCpnsThn || mkCpnsBln)
      ? hitungMasaKerjaKeseluruhan(tmtCapeg, mkCpnsThn, mkCpnsBln)
      : { tahun: '', bulan: '' };
    const bup = hitungBUPTendik(tglLahir);

    const setV = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    setV('td-mkKeseluruhanTahun', mk.tahun === '' ? '' : String(mk.tahun));
    setV('td-mkKeseluruhanBulan', mk.bulan === '' ? '' : String(mk.bulan));
    setV('td-bupBulan', bup.bulan);
    setV('td-bupTahun', bup.tahun);
  }

  function updateStatusLainnyaVisibility() {
    const sel = document.getElementById('td-status');
    const wrap = document.getElementById('td-wrap-status-lainnya');
    if (!sel || !wrap) return;
    wrap.classList.toggle('d-none', sel.value !== 'Lainnya');
  }

  function refreshNomorDanBadge(containerId, emptyId, badgeId, labelPrefix) {
    const cont = document.getElementById(containerId);
    const emptyEl = document.getElementById(emptyId);
    const badgeEl = document.getElementById(badgeId);
    if (!cont) return;
    const cards = cont.querySelectorAll('.tendik-dyn-item-card');
    cards.forEach((card, i) => {
      const lbl = card.querySelector('.dyn-card-num');
      if (lbl) lbl.textContent = `${labelPrefix} #${i + 1}`;
    });
    if (emptyEl) emptyEl.classList.toggle('d-none', cards.length > 0);
    if (badgeEl) badgeEl.textContent = String(cards.length);
  }

  function refreshSemuaBadgeForm() {
    refreshNomorDanBadge('tendik-list-pendidikan', 'tendik-empty-pendidikan', 'tendik-badge-cnt-pendidikan', 'Pendidikan');
    refreshNomorDanBadge('tendik-list-pekerjaan', 'tendik-empty-pekerjaan', 'tendik-badge-cnt-pekerjaan', 'Kepangkatan');
    refreshNomorDanBadge('tendik-list-kgb', 'tendik-empty-kgb', 'tendik-badge-cnt-kgb', 'Gaji Berkala');
    refreshNomorDanBadge('tendik-list-jabatan', 'tendik-empty-jabatan', 'tendik-badge-cnt-jabatan', 'Jabatan');
    refreshNomorDanBadge('tendik-list-mutasi', 'tendik-empty-mutasi', 'tendik-badge-cnt-mutasi', 'Mutasi');
    refreshNomorDanBadge('tendik-list-prestasi', 'tendik-empty-prestasi', 'tendik-badge-cnt-prestasi', 'Prestasi');
    refreshNomorDanBadge('tendik-list-penghargaan', 'tendik-empty-penghargaan', 'tendik-badge-cnt-penghargaan', 'Penghargaan');
    refreshNomorDanBadge('tendik-list-karya', 'tendik-empty-karya', 'tendik-badge-cnt-karya', 'Hasil Karya');
    refreshNomorDanBadge('tendik-list-diklat', 'tendik-empty-diklat', 'tendik-badge-cnt-diklat', 'Diklat');
    refreshNomorDanBadge('tendik-list-anak', 'tendik-empty-anak', 'tendik-badge-cnt-anak', 'Anak');
  }

  function hapusKartuDinamisTendik(btn) {
    const card = btn.closest('.tendik-dyn-item-card');
    if (!card) return;
    const parentId = card.parentElement ? card.parentElement.id : '';
    card.remove();
    refreshSemuaBadgeForm();
    if (parentId === 'tendik-list-jabatan') hitungUlangMkJabatanDiForm();
  }

  // --- 3. RIWAYAT PENDIDIKAN ---
  function tambahKartuPendidikanTendik(data = {}) {
    const cont = document.getElementById('tendik-list-pendidikan');
    if (!cont) return;
    const card = document.createElement('div');
    card.className = 'tendik-dyn-item-card';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold small text-primary dyn-card-num">Pendidikan</span>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 rounded-pill" onclick="hapusKartuDinamisTendik(this)"><i class="fas fa-trash me-1"></i>Hapus</button>
      </div>
      <div class="row g-2">
        <div class="col-md-3"><label class="tendik-form-label">Tingkat Pendidikan</label><select class="form-select form-select-sm pnd-tingkat">${buildSelectOptions(TINGKAT_PENDIDIKAN_OPTS, data.tingkat)}</select></div>
        <div class="col-md-3"><label class="tendik-form-label">Jurusan</label><input type="text" class="form-control form-control-sm pnd-jurusan" value="${escHtml(data.jurusan)}"></div>
        <div class="col-md-6"><label class="tendik-form-label">Nama Perguruan Tinggi / Sekolah</label><input type="text" class="form-control form-control-sm pnd-namaSekolah" value="${escHtml(data.namaSekolah)}"></div>
        <div class="col-md-2"><label class="tendik-form-label">Tahun Mulai</label><input type="text" class="form-control form-control-sm pnd-tahunMulai" value="${escHtml(data.tahunMulai)}"></div>
        <div class="col-md-2"><label class="tendik-form-label">Tahun Lulus</label><input type="text" class="form-control form-control-sm pnd-tahunLulus" value="${escHtml(data.tahunLulus)}"></div>
        <div class="col-md-4"><label class="tendik-form-label">No Ijazah</label><input type="text" class="form-control form-control-sm pnd-noIjazah" value="${escHtml(data.noIjazah)}"></div>
        <div class="col-md-4"><label class="tendik-form-label">Tempat</label><input type="text" class="form-control form-control-sm pnd-tempat" value="${escHtml(data.tempat)}"></div>
        <div class="col-md-6"><label class="tendik-form-label">Pejabat Penandatangan</label><input type="text" class="form-control form-control-sm pnd-pejabat" value="${escHtml(data.pejabat)}"></div>
        <div class="col-md-3"><label class="tendik-form-label">Gelar Depan</label><input type="text" class="form-control form-control-sm pnd-gelarDepan" value="${escHtml(data.gelarDepan)}"></div>
        <div class="col-md-3"><label class="tendik-form-label">Gelar Belakang</label><input type="text" class="form-control form-control-sm pnd-gelarBelakang" value="${escHtml(data.gelarBelakang)}"></div>
      </div>
    `;
    cont.appendChild(card);
    refreshSemuaBadgeForm();
  }

  function ambilPendidikanDariForm() {
    const out = [];
    document.querySelectorAll('#tendik-list-pendidikan .tendik-dyn-item-card').forEach(c => {
      const obj = {
        tingkat: str(c.querySelector('.pnd-tingkat')?.value),
        jurusan: str(c.querySelector('.pnd-jurusan')?.value),
        namaSekolah: str(c.querySelector('.pnd-namaSekolah')?.value),
        tahunMulai: str(c.querySelector('.pnd-tahunMulai')?.value),
        tahunLulus: str(c.querySelector('.pnd-tahunLulus')?.value),
        noIjazah: str(c.querySelector('.pnd-noIjazah')?.value),
        tempat: str(c.querySelector('.pnd-tempat')?.value),
        pejabat: str(c.querySelector('.pnd-pejabat')?.value),
        gelarDepan: str(c.querySelector('.pnd-gelarDepan')?.value),
        gelarBelakang: str(c.querySelector('.pnd-gelarBelakang')?.value)
      };
      if (Object.values(obj).some(Boolean)) out.push(obj);
    });
    return out;
  }

  // --- 4. RIWAYAT KEPANGKATAN ---
  function onChangeSkemaPekerjaanCard(selEl) {
    const card = selEl.closest('.tendik-dyn-item-card');
    if (!card) return;
    const skema = str(selEl.value);
    const wrap = card.querySelector('.pkj-gol-wrap');
    const pktInput = card.querySelector('.pkj-pangkat');
    if (wrap) {
      wrap.innerHTML = buildGolonganControlHtml(skema, '', 'pkj-golongan', 'onchange="onChangeGolPekerjaanTendikCard(this)"');
    }
    if (pktInput) pktInput.value = '';
  }

  function onChangeGolPekerjaanTendikCard(el) {
    const card = el.closest('.tendik-dyn-item-card');
    if (!card) return;
    const skema = str(card.querySelector('.pkj-skema')?.value);
    const pktInput = card.querySelector('.pkj-pangkat');
    if (skema === 'PNS' && pktInput) {
      pktInput.value = MAP_PANGKAT_PNS[str(el.value)] || '';
    }
  }

  function tambahKartuPekerjaanTendik(data = {}) {
    const cont = document.getElementById('tendik-list-pekerjaan');
    if (!cont) return;
    const defaultStatus = str(document.getElementById('td-status')?.value);
    const skema = str(data.skema || data.kategori) || (STATUS_KEPEGAWAIAN_OPTS.includes(defaultStatus) ? defaultStatus : 'PNS');
    const card = document.createElement('div');
    card.className = 'tendik-dyn-item-card accent-indigo';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold small text-primary dyn-card-num">Kepangkatan</span>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 rounded-pill" onclick="hapusKartuDinamisTendik(this)"><i class="fas fa-trash me-1"></i>Hapus</button>
      </div>
      <div class="row g-2">
        <div class="col-md-2">
          <label class="tendik-form-label">Skema</label>
          <select class="form-select form-select-sm pkj-skema" onchange="onChangeSkemaPekerjaanTendikCard(this)">
            ${buildSelectOptions(STATUS_KEPEGAWAIAN_OPTS, skema)}
          </select>
        </div>
        <div class="col-md-3">
          <label class="tendik-form-label">Gol / Ruang</label>
          <div class="pkj-gol-wrap">
            ${buildGolonganControlHtml(skema, data.golongan, 'pkj-golongan', 'onchange="onChangeGolPekerjaanTendikCard(this)"')}
          </div>
        </div>
        <div class="col-md-3"><label class="tendik-form-label">Pangkat</label><input type="text" class="form-control form-control-sm pkj-pangkat" value="${escHtml(data.pangkat)}"></div>
        <div class="col-md-2"><label class="tendik-form-label">TMT Gol Mulai</label><input type="date" class="form-control form-control-sm pkj-tmtMulai" value="${escHtml(parseTanggalISO(data.tmtMulai))}"></div>
        <div class="col-md-2"><label class="tendik-form-label">TMT Gol Selesai</label><input type="date" class="form-control form-control-sm pkj-tmtSelesai" value="${escHtml(parseTanggalISO(data.tmtSelesai))}"></div>
        <div class="col-md-3"><label class="tendik-form-label">Gaji Pokok</label><input type="text" class="form-control form-control-sm pkj-gajiPokok" value="${escHtml(data.gajiPokok)}"></div>
        <div class="col-md-2"><label class="tendik-form-label">MK (Thn)</label><input type="number" min="0" class="form-control form-control-sm pkj-mkTahun" value="${escHtml(data.mkTahun)}"></div>
        <div class="col-md-2"><label class="tendik-form-label">MK (Bln)</label><input type="number" min="0" max="11" class="form-control form-control-sm pkj-mkBulan" value="${escHtml(data.mkBulan)}"></div>
        <div class="col-md-5"><label class="tendik-form-label">Pejabat yang Mengangkat</label><input type="text" class="form-control form-control-sm pkj-pejabat" value="${escHtml(data.pejabat)}"></div>
        <div class="col-md-4"><label class="tendik-form-label">No SK</label><input type="text" class="form-control form-control-sm pkj-noSk" value="${escHtml(data.noSk)}"></div>
        <div class="col-md-2"><label class="tendik-form-label">Tanggal SK</label><input type="date" class="form-control form-control-sm pkj-tglSk" value="${escHtml(parseTanggalISO(data.tglSk))}"></div>
        <div class="col-md-3"><label class="tendik-form-label">Unit Kerja</label><input type="text" class="form-control form-control-sm pkj-unitKerja" value="${escHtml(data.unitKerja)}"></div>
        <div class="col-md-3"><label class="tendik-form-label">Keterangan</label><input type="text" class="form-control form-control-sm pkj-keterangan" value="${escHtml(data.keterangan)}"></div>
      </div>
    `;
    cont.appendChild(card);
    refreshSemuaBadgeForm();
  }

  function ambilPekerjaanDariForm() {
    const out = [];
    document.querySelectorAll('#tendik-list-pekerjaan .tendik-dyn-item-card').forEach(c => {
      const skema = str(c.querySelector('.pkj-skema')?.value);
      const obj = {
        skema,
        kategori: skema,
        golongan: str(c.querySelector('.pkj-golongan')?.value),
        pangkat: str(c.querySelector('.pkj-pangkat')?.value),
        tmtMulai: str(c.querySelector('.pkj-tmtMulai')?.value),
        tmtSelesai: str(c.querySelector('.pkj-tmtSelesai')?.value),
        gajiPokok: str(c.querySelector('.pkj-gajiPokok')?.value),
        mkTahun: str(c.querySelector('.pkj-mkTahun')?.value),
        mkBulan: str(c.querySelector('.pkj-mkBulan')?.value),
        pejabat: str(c.querySelector('.pkj-pejabat')?.value),
        noSk: str(c.querySelector('.pkj-noSk')?.value),
        tglSk: str(c.querySelector('.pkj-tglSk')?.value),
        unitKerja: str(c.querySelector('.pkj-unitKerja')?.value),
        keterangan: str(c.querySelector('.pkj-keterangan')?.value)
      };
      if (obj.golongan || obj.pangkat || obj.noSk || obj.tmtMulai || obj.unitKerja) out.push(obj);
    });
    return out;
  }

  // --- 5. RIWAYAT GAJI BERKALA ---
  function onChangeSkemaKgbTendikCard(selEl) {
    const card = selEl.closest('.tendik-dyn-item-card');
    if (!card) return;
    const wrap = card.querySelector('.kgb-gol-wrap');
    if (wrap) wrap.innerHTML = buildGolonganControlHtml(str(selEl.value), '', 'kgb-golongan', '');
  }

  function tambahKartuKgbTendik(data = {}) {
    const cont = document.getElementById('tendik-list-kgb');
    if (!cont) return;
    const defaultStatus = str(document.getElementById('td-status')?.value);
    const skema = str(data.skema) || (STATUS_KEPEGAWAIAN_OPTS.includes(defaultStatus) ? defaultStatus : 'PNS');
    const card = document.createElement('div');
    card.className = 'tendik-dyn-item-card accent-emerald';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold small text-success dyn-card-num">Gaji Berkala</span>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 rounded-pill" onclick="hapusKartuDinamisTendik(this)"><i class="fas fa-trash me-1"></i>Hapus</button>
      </div>
      <div class="row g-2">
        <div class="col-md-2">
          <label class="tendik-form-label">Skema</label>
          <select class="form-select form-select-sm kgb-skema" onchange="onChangeSkemaKgbTendikCard(this)">
            ${buildSelectOptions(STATUS_KEPEGAWAIAN_OPTS, skema)}
          </select>
        </div>
        <div class="col-md-3">
          <label class="tendik-form-label">Gol / Ruang</label>
          <div class="kgb-gol-wrap">${buildGolonganControlHtml(skema, data.golongan, 'kgb-golongan', '')}</div>
        </div>
        <div class="col-md-3"><label class="tendik-form-label">No SK</label><input type="text" class="form-control form-control-sm kgb-noSk" value="${escHtml(data.noSk)}"></div>
        <div class="col-md-2"><label class="tendik-form-label">Tgl SK</label><input type="date" class="form-control form-control-sm kgb-tglSk" value="${escHtml(parseTanggalISO(data.tglSk))}"></div>
        <div class="col-md-2"><label class="tendik-form-label">TMT SK</label><input type="date" class="form-control form-control-sm kgb-tmtSk" value="${escHtml(parseTanggalISO(data.tmtSk))}"></div>
        <div class="col-md-4"><label class="tendik-form-label">Gaji Pokok</label><input type="text" class="form-control form-control-sm kgb-gajiPokok" value="${escHtml(data.gajiPokok)}"></div>
        <div class="col-md-4"><label class="tendik-form-label">MK (Thn)</label><input type="number" min="0" class="form-control form-control-sm kgb-mkTahun" value="${escHtml(data.mkTahun)}"></div>
        <div class="col-md-4"><label class="tendik-form-label">MK (Bln)</label><input type="number" min="0" max="11" class="form-control form-control-sm kgb-mkBulan" value="${escHtml(data.mkBulan)}"></div>
      </div>
    `;
    cont.appendChild(card);
    refreshSemuaBadgeForm();
  }

  function ambilKgbDariForm() {
    const out = [];
    document.querySelectorAll('#tendik-list-kgb .tendik-dyn-item-card').forEach(c => {
      const obj = {
        skema: str(c.querySelector('.kgb-skema')?.value),
        golongan: str(c.querySelector('.kgb-golongan')?.value),
        noSk: str(c.querySelector('.kgb-noSk')?.value),
        tglSk: str(c.querySelector('.kgb-tglSk')?.value),
        tmtSk: str(c.querySelector('.kgb-tmtSk')?.value),
        gajiPokok: str(c.querySelector('.kgb-gajiPokok')?.value),
        mkTahun: str(c.querySelector('.kgb-mkTahun')?.value),
        mkBulan: str(c.querySelector('.kgb-mkBulan')?.value)
      };
      if (obj.golongan || obj.noSk || obj.tmtSk || obj.gajiPokok) out.push(obj);
    });
    return out;
  }

  // --- 6. RIWAYAT JABATAN (+ MK OTOMATIS) ---
  function hitungUlangMkJabatanDiForm() {
    const cards = Array.from(document.querySelectorAll('#tendik-list-jabatan .tendik-dyn-item-card'));
    const tempList = cards.map(c => ({
      tmtJabatan: str(c.querySelector('.jab-tmtJabatan')?.value),
      mkTahun: '',
      mkBulan: ''
    }));
    hitungUlangMkRiwayatJabatan(tempList);
    cards.forEach((c, idx) => {
      const thnEl = c.querySelector('.jab-mkTahun');
      const blnEl = c.querySelector('.jab-mkBulan');
      if (thnEl) thnEl.value = str(tempList[idx].mkTahun);
      if (blnEl) blnEl.value = str(tempList[idx].mkBulan);
    });
  }

  function tambahKartuJabatanTendik(data = {}) {
    const cont = document.getElementById('tendik-list-jabatan');
    if (!cont) return;
    const card = document.createElement('div');
    card.className = 'tendik-dyn-item-card accent-teal';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold small text-info dyn-card-num">Jabatan</span>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 rounded-pill" onclick="hapusKartuDinamisTendik(this)"><i class="fas fa-trash me-1"></i>Hapus</button>
      </div>
      <div class="row g-2">
        <div class="col-md-4"><label class="tendik-form-label">Jabatan</label><input type="text" class="form-control form-control-sm jab-jabatan" value="${escHtml(data.jabatan)}"></div>
        <div class="col-md-2"><label class="tendik-form-label">TMT Jabatan</label><input type="date" class="form-control form-control-sm jab-tmtJabatan" value="${escHtml(parseTanggalISO(data.tmtJabatan))}" onchange="hitungUlangMkJabatanDiFormTendik()"></div>
        <div class="col-md-2"><label class="tendik-form-label">Tanggal SK</label><input type="date" class="form-control form-control-sm jab-tglSk" value="${escHtml(parseTanggalISO(data.tglSk))}"></div>
        <div class="col-md-2"><label class="tendik-form-label">No SK</label><input type="text" class="form-control form-control-sm jab-noSk" value="${escHtml(data.noSk)}"></div>
        <div class="col-md-1"><label class="tendik-form-label">MK Thn</label><input type="text" class="form-control form-control-sm tendik-auto-field jab-mkTahun" value="${escHtml(data.mkTahun)}" readonly></div>
        <div class="col-md-1"><label class="tendik-form-label">MK Bln</label><input type="text" class="form-control form-control-sm tendik-auto-field jab-mkBulan" value="${escHtml(data.mkBulan)}" readonly></div>
      </div>
    `;
    cont.appendChild(card);
    refreshSemuaBadgeForm();
    hitungUlangMkJabatanDiForm();
  }

  function ambilJabatanDariForm() {
    const out = [];
    document.querySelectorAll('#tendik-list-jabatan .tendik-dyn-item-card').forEach(c => {
      const obj = {
        jabatan: str(c.querySelector('.jab-jabatan')?.value),
        tmtJabatan: str(c.querySelector('.jab-tmtJabatan')?.value),
        tglSk: str(c.querySelector('.jab-tglSk')?.value),
        noSk: str(c.querySelector('.jab-noSk')?.value),
        mkTahun: str(c.querySelector('.jab-mkTahun')?.value),
        mkBulan: str(c.querySelector('.jab-mkBulan')?.value)
      };
      if (obj.jabatan || obj.tmtJabatan || obj.noSk) out.push(obj);
    });
    return hitungUlangMkRiwayatJabatan(out);
  }

  // --- 7. RIWAYAT MUTASI ---
  function tambahKartuMutasiTendik(data = {}) {
    const cont = document.getElementById('tendik-list-mutasi');
    if (!cont) return;
    const card = document.createElement('div');
    card.className = 'tendik-dyn-item-card accent-cyan';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold small text-primary dyn-card-num">Mutasi</span>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 rounded-pill" onclick="hapusKartuDinamisTendik(this)"><i class="fas fa-trash me-1"></i>Hapus</button>
      </div>
      <div class="row g-2">
        <div class="col-md-4"><label class="tendik-form-label">Unit Kerja Asal</label><input type="text" class="form-control form-control-sm mut-unitKerjaAsal" value="${escHtml(data.unitKerjaAsal)}"></div>
        <div class="col-md-4"><label class="tendik-form-label">Unit Kerja Baru</label><input type="text" class="form-control form-control-sm mut-unitKerjaBaru" value="${escHtml(data.unitKerjaBaru)}"></div>
        <div class="col-md-2"><label class="tendik-form-label">TMT Mutasi</label><input type="date" class="form-control form-control-sm mut-tmtMutasi" value="${escHtml(parseTanggalISO(data.tmtMutasi))}"></div>
        <div class="col-md-2"><label class="tendik-form-label">Tgl SK</label><input type="date" class="form-control form-control-sm mut-tglSk" value="${escHtml(parseTanggalISO(data.tglSk))}"></div>
        <div class="col-md-4"><label class="tendik-form-label">No SK</label><input type="text" class="form-control form-control-sm mut-noSk" value="${escHtml(data.noSk)}"></div>
        <div class="col-md-4"><label class="tendik-form-label">Pejabat Penandatangan SK</label><input type="text" class="form-control form-control-sm mut-pejabat" value="${escHtml(data.pejabat)}"></div>
        <div class="col-md-4"><label class="tendik-form-label">Keterangan</label><input type="text" class="form-control form-control-sm mut-keterangan" value="${escHtml(data.keterangan)}"></div>
      </div>
    `;
    cont.appendChild(card);
    refreshSemuaBadgeForm();
  }

  function ambilMutasiDariForm() {
    const out = [];
    document.querySelectorAll('#tendik-list-mutasi .tendik-dyn-item-card').forEach(c => {
      const obj = {
        unitKerjaAsal: str(c.querySelector('.mut-unitKerjaAsal')?.value),
        unitKerjaBaru: str(c.querySelector('.mut-unitKerjaBaru')?.value),
        tmtMutasi: str(c.querySelector('.mut-tmtMutasi')?.value),
        tglSk: str(c.querySelector('.mut-tglSk')?.value),
        noSk: str(c.querySelector('.mut-noSk')?.value),
        pejabat: str(c.querySelector('.mut-pejabat')?.value),
        keterangan: str(c.querySelector('.mut-keterangan')?.value)
      };
      if (Object.values(obj).some(Boolean)) out.push(obj);
    });
    return out;
  }

  // --- 8. RIWAYAT PRESTASI ---
  function tambahKartuPrestasiTendik(data = {}) {
    const cont = document.getElementById('tendik-list-prestasi');
    if (!cont) return;
    const card = document.createElement('div');
    card.className = 'tendik-dyn-item-card accent-amber';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold small text-warning dyn-card-num">Prestasi</span>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 rounded-pill" onclick="hapusKartuDinamisTendik(this)"><i class="fas fa-trash me-1"></i>Hapus</button>
      </div>
      <div class="row g-2">
        <div class="col-md-2"><label class="tendik-form-label">Tahun</label><input type="text" class="form-control form-control-sm prs-tahun" value="${escHtml(data.tahun)}"></div>
        <div class="col-md-3"><label class="tendik-form-label">Jenis Prestasi</label><input type="text" class="form-control form-control-sm prs-jenis" value="${escHtml(data.jenis)}"></div>
        <div class="col-md-4"><label class="tendik-form-label">Nama Prestasi</label><input type="text" class="form-control form-control-sm prs-nama" value="${escHtml(data.nama)}"></div>
        <div class="col-md-3"><label class="tendik-form-label">Tingkat</label><select class="form-select form-select-sm prs-tingkat">${buildSelectOptions(TINGKAT_PRESTASI_OPTS, data.tingkat)}</select></div>
        <div class="col-md-3"><label class="tendik-form-label">Juara</label><input type="text" class="form-control form-control-sm prs-juara" value="${escHtml(data.juara)}"></div>
        <div class="col-md-3"><label class="tendik-form-label">Tanggal Sertifikat</label><input type="date" class="form-control form-control-sm prs-tglSertifikat" value="${escHtml(parseTanggalISO(data.tglSertifikat))}"></div>
        <div class="col-md-3"><label class="tendik-form-label">No Sertifikat</label><input type="text" class="form-control form-control-sm prs-noSertifikat" value="${escHtml(data.noSertifikat)}"></div>
        <div class="col-md-3"><label class="tendik-form-label">Keterangan</label><input type="text" class="form-control form-control-sm prs-keterangan" value="${escHtml(data.keterangan)}"></div>
      </div>
    `;
    cont.appendChild(card);
    refreshSemuaBadgeForm();
  }

  function ambilPrestasiDariForm() {
    const out = [];
    document.querySelectorAll('#tendik-list-prestasi .tendik-dyn-item-card').forEach(c => {
      const obj = {
        tahun: str(c.querySelector('.prs-tahun')?.value),
        jenis: str(c.querySelector('.prs-jenis')?.value),
        nama: str(c.querySelector('.prs-nama')?.value),
        tingkat: str(c.querySelector('.prs-tingkat')?.value),
        juara: str(c.querySelector('.prs-juara')?.value),
        tglSertifikat: str(c.querySelector('.prs-tglSertifikat')?.value),
        noSertifikat: str(c.querySelector('.prs-noSertifikat')?.value),
        keterangan: str(c.querySelector('.prs-keterangan')?.value)
      };
      if (Object.values(obj).some(Boolean)) out.push(obj);
    });
    return out;
  }

  // --- 9. RIWAYAT PENGHARGAAN ---
  function tambahKartuPenghargaanTendik(data = {}) {
    const cont = document.getElementById('tendik-list-penghargaan');
    if (!cont) return;
    const card = document.createElement('div');
    card.className = 'tendik-dyn-item-card accent-rose';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold small text-danger dyn-card-num">Penghargaan</span>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 rounded-pill" onclick="hapusKartuDinamisTendik(this)"><i class="fas fa-trash me-1"></i>Hapus</button>
      </div>
      <div class="row g-2">
        <div class="col-md-2"><label class="tendik-form-label">Tahun</label><input type="text" class="form-control form-control-sm phg-tahun" value="${escHtml(data.tahun)}"></div>
        <div class="col-md-3"><label class="tendik-form-label">Jenis Penghargaan</label><input type="text" class="form-control form-control-sm phg-jenis" value="${escHtml(data.jenis)}"></div>
        <div class="col-md-4"><label class="tendik-form-label">Nama Penghargaan</label><input type="text" class="form-control form-control-sm phg-nama" value="${escHtml(data.nama)}"></div>
        <div class="col-md-3"><label class="tendik-form-label">Tingkat</label><select class="form-select form-select-sm phg-tingkat">${buildSelectOptions(TINGKAT_PRESTASI_OPTS, data.tingkat)}</select></div>
        <div class="col-md-3"><label class="tendik-form-label">Juara / Predikat</label><input type="text" class="form-control form-control-sm phg-juara" value="${escHtml(data.juara)}"></div>
        <div class="col-md-3"><label class="tendik-form-label">Tanggal Sertifikat</label><input type="date" class="form-control form-control-sm phg-tglSertifikat" value="${escHtml(parseTanggalISO(data.tglSertifikat))}"></div>
        <div class="col-md-3"><label class="tendik-form-label">No Sertifikat</label><input type="text" class="form-control form-control-sm phg-noSertifikat" value="${escHtml(data.noSertifikat)}"></div>
        <div class="col-md-3"><label class="tendik-form-label">Keterangan</label><input type="text" class="form-control form-control-sm phg-keterangan" value="${escHtml(data.keterangan)}"></div>
      </div>
    `;
    cont.appendChild(card);
    refreshSemuaBadgeForm();
  }

  function ambilPenghargaanDariForm() {
    const out = [];
    document.querySelectorAll('#tendik-list-penghargaan .tendik-dyn-item-card').forEach(c => {
      const obj = {
        tahun: str(c.querySelector('.phg-tahun')?.value),
        jenis: str(c.querySelector('.phg-jenis')?.value),
        nama: str(c.querySelector('.phg-nama')?.value),
        tingkat: str(c.querySelector('.phg-tingkat')?.value),
        juara: str(c.querySelector('.phg-juara')?.value),
        tglSertifikat: str(c.querySelector('.phg-tglSertifikat')?.value),
        noSertifikat: str(c.querySelector('.phg-noSertifikat')?.value),
        keterangan: str(c.querySelector('.phg-keterangan')?.value)
      };
      if (Object.values(obj).some(Boolean)) out.push(obj);
    });
    return out;
  }

  // --- 10. RIWAYAT HASIL KARYA ---
  function tambahKartuKaryaTendik(data = {}) {
    const cont = document.getElementById('tendik-list-karya');
    if (!cont) return;
    const card = document.createElement('div');
    card.className = 'tendik-dyn-item-card accent-violet';
    const pub = str(data.statusPublikasi);
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold small text-primary dyn-card-num">Hasil Karya</span>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 rounded-pill" onclick="hapusKartuDinamisTendik(this)"><i class="fas fa-trash me-1"></i>Hapus</button>
      </div>
      <div class="row g-2">
        <div class="col-md-5"><label class="tendik-form-label">Nama Hasil Karya</label><input type="text" class="form-control form-control-sm kry-nama" value="${escHtml(data.nama)}"></div>
        <div class="col-md-2"><label class="tendik-form-label">Tahun</label><input type="text" class="form-control form-control-sm kry-tahun" value="${escHtml(data.tahun)}"></div>
        <div class="col-md-3">
          <label class="tendik-form-label">Status Publikasi</label>
          <select class="form-select form-select-sm kry-statusPublikasi" onchange="onChangePublikasiKaryaTendik(this)">
            ${buildSelectOptions(['Sudah Dipublikasikan', 'Belum Dipublikasikan'], pub)}
          </select>
        </div>
        <div class="col-md-2"><label class="tendik-form-label">Tgl Publikasi</label><input type="date" class="form-control form-control-sm kry-tglPublikasi" value="${escHtml(parseTanggalISO(data.tglPublikasi))}" ${pub === 'Sudah Dipublikasikan' ? '' : 'disabled'}></div>
      </div>
    `;
    cont.appendChild(card);
    refreshSemuaBadgeForm();
  }

  function onChangePublikasiKaryaTendik(sel) {
    const card = sel.closest('.tendik-dyn-item-card');
    if (!card) return;
    const tgl = card.querySelector('.kry-tglPublikasi');
    if (!tgl) return;
    const isPub = sel.value === 'Sudah Dipublikasikan';
    tgl.disabled = !isPub;
    if (!isPub) tgl.value = '';
  }

  function ambilKaryaDariForm() {
    const out = [];
    document.querySelectorAll('#tendik-list-karya .tendik-dyn-item-card').forEach(c => {
      const pub = str(c.querySelector('.kry-statusPublikasi')?.value);
      const obj = {
        nama: str(c.querySelector('.kry-nama')?.value),
        tahun: str(c.querySelector('.kry-tahun')?.value),
        statusPublikasi: pub,
        tglPublikasi: pub === 'Sudah Dipublikasikan' ? str(c.querySelector('.kry-tglPublikasi')?.value) : ''
      };
      if (obj.nama || obj.tahun || obj.statusPublikasi) out.push(obj);
    });
    return out;
  }

  // --- 11. RIWAYAT DIKLAT ---
  function tambahKartuDiklatTendik(data = {}) {
    const cont = document.getElementById('tendik-list-diklat');
    if (!cont) return;
    const card = document.createElement('div');
    card.className = 'tendik-dyn-item-card';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold small text-primary dyn-card-num">Diklat</span>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 rounded-pill" onclick="hapusKartuDinamisTendik(this)"><i class="fas fa-trash me-1"></i>Hapus</button>
      </div>
      <div class="row g-2">
        <div class="col-md-6"><label class="tendik-form-label">Nama Diklat / Seminar / Workshop / Bimtek</label><input type="text" class="form-control form-control-sm dkl-nama" value="${escHtml(data.nama)}"></div>
        <div class="col-md-2"><label class="tendik-form-label">Lama (JP)</label><input type="text" class="form-control form-control-sm dkl-lamaJp" value="${escHtml(data.lamaJp)}"></div>
        <div class="col-md-2"><label class="tendik-form-label">Tgl Pelaksanaan</label><input type="date" class="form-control form-control-sm dkl-tglPelaksanaan" value="${escHtml(parseTanggalISO(data.tglPelaksanaan))}"></div>
        <div class="col-md-2"><label class="tendik-form-label">Tgl Sertifikat</label><input type="date" class="form-control form-control-sm dkl-tglSertifikat" value="${escHtml(parseTanggalISO(data.tglSertifikat))}"></div>
        <div class="col-md-4"><label class="tendik-form-label">No. Sertifikat</label><input type="text" class="form-control form-control-sm dkl-noSertifikat" value="${escHtml(data.noSertifikat)}"></div>
        <div class="col-md-4"><label class="tendik-form-label">Penyelenggara</label><input type="text" class="form-control form-control-sm dkl-penyelenggara" value="${escHtml(data.penyelenggara)}"></div>
        <div class="col-md-4"><label class="tendik-form-label">Keterangan</label><input type="text" class="form-control form-control-sm dkl-keterangan" value="${escHtml(data.keterangan)}"></div>
      </div>
    `;
    cont.appendChild(card);
    refreshSemuaBadgeForm();
  }

  function ambilDiklatDariForm() {
    const out = [];
    document.querySelectorAll('#tendik-list-diklat .tendik-dyn-item-card').forEach(c => {
      const obj = {
        nama: str(c.querySelector('.dkl-nama')?.value),
        lamaJp: str(c.querySelector('.dkl-lamaJp')?.value),
        tglPelaksanaan: str(c.querySelector('.dkl-tglPelaksanaan')?.value),
        noSertifikat: str(c.querySelector('.dkl-noSertifikat')?.value),
        tglSertifikat: str(c.querySelector('.dkl-tglSertifikat')?.value),
        penyelenggara: str(c.querySelector('.dkl-penyelenggara')?.value),
        keterangan: str(c.querySelector('.dkl-keterangan')?.value)
      };
      if (Object.values(obj).some(Boolean)) out.push(obj);
    });
    return out;
  }

  // --- 12. DATA ANAK (12 KOLOM IDENTIK MODUL PROFIL PRO v2.3) ---
  function tambahKartuAnakTendik(data = {}) {
    const cont = document.getElementById('tendik-list-anak');
    if (!cont) return;
    const card = document.createElement('div');
    card.className = 'tendik-dyn-item-card accent-emerald';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-2">
        <span class="fw-bold small text-success dyn-card-num">Anak</span>
        <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 rounded-pill" onclick="hapusKartuDinamisTendik(this)"><i class="fas fa-trash me-1"></i>Hapus</button>
      </div>
      <div class="row g-2">
        <div class="col-md-4"><label class="tendik-form-label">Nama Anak</label><input type="text" class="form-control form-control-sm ank-nama" value="${escHtml(data.nama)}"></div>
        <div class="col-md-3"><label class="tendik-form-label">NIK Anak</label><input type="text" class="form-control form-control-sm ank-nik" value="${escHtml(data.nik)}"></div>
        <div class="col-md-3"><label class="tendik-form-label">Tempat Lahir Anak</label><input type="text" class="form-control form-control-sm ank-tempatLahir" value="${escHtml(data.tempatLahir)}"></div>
        <div class="col-md-2"><label class="tendik-form-label">Tgl Lahir Anak</label><input type="date" class="form-control form-control-sm ank-tglLahir" value="${escHtml(parseTanggalISO(data.tglLahir))}"></div>
        <div class="col-md-3"><label class="tendik-form-label">Status Anak</label><select class="form-select form-select-sm ank-statusAnak">${buildSelectOptions(STATUS_ANAK_OPTS, data.statusAnak)}</select></div>
        <div class="col-md-2"><label class="tendik-form-label">Dari Istri/Suami Ke</label><input type="text" class="form-control form-control-sm ank-dariPasanganKe" value="${escHtml(data.dariPasanganKe)}"></div>
        <div class="col-md-2"><label class="tendik-form-label">Jenis Kelamin</label><select class="form-select form-select-sm ank-jk">${buildSelectOptions(JK_OPTS, data.jk)}</select></div>
        <div class="col-md-2"><label class="tendik-form-label">Tunjangan</label><select class="form-select form-select-sm ank-tunjangan">${buildSelectOptions(TUNJANGAN_OPTS, data.tunjangan)}</select></div>
        <div class="col-md-3"><label class="tendik-form-label">Status Kawin</label><select class="form-select form-select-sm ank-statusKawin">${buildSelectOptions(STATUS_KAWIN_OPTS, data.statusKawin)}</select></div>
        <div class="col-md-3"><label class="tendik-form-label">Status Bekerja</label><select class="form-select form-select-sm ank-statusBekerja">${buildSelectOptions(STATUS_BEKERJA_OPTS, data.statusBekerja)}</select></div>
        <div class="col-md-4"><label class="tendik-form-label">Status Sekolah / Kuliah</label><select class="form-select form-select-sm ank-statusSekolah">${buildSelectOptions(STATUS_SEKOLAH_OPTS, data.statusSekolah)}</select></div>
        <div class="col-md-5"><label class="tendik-form-label">Petugas Pengadilan Khusus (aa)</label><input type="text" class="form-control form-control-sm ank-petugasPengadilan" value="${escHtml(data.petugasPengadilan)}"></div>
      </div>
    `;
    cont.appendChild(card);
    refreshSemuaBadgeForm();
  }

  function ambilDaftarAnakDariForm() {
    const out = [];
    document.querySelectorAll('#tendik-list-anak .tendik-dyn-item-card').forEach(c => {
      const obj = {
        nama: str(c.querySelector('.ank-nama')?.value),
        nik: str(c.querySelector('.ank-nik')?.value),
        tempatLahir: str(c.querySelector('.ank-tempatLahir')?.value),
        tglLahir: str(c.querySelector('.ank-tglLahir')?.value),
        statusAnak: str(c.querySelector('.ank-statusAnak')?.value),
        dariPasanganKe: str(c.querySelector('.ank-dariPasanganKe')?.value),
        jk: str(c.querySelector('.ank-jk')?.value),
        tunjangan: str(c.querySelector('.ank-tunjangan')?.value),
        statusKawin: str(c.querySelector('.ank-statusKawin')?.value),
        statusBekerja: str(c.querySelector('.ank-statusBekerja')?.value),
        statusSekolah: str(c.querySelector('.ank-statusSekolah')?.value),
        petugasPengadilan: str(c.querySelector('.ank-petugasPengadilan')?.value)
      };
      if (Object.values(obj).some(Boolean)) out.push(obj);
    });
    return out;
  }

  // ==========================================================================
  // 7. EVENT MODAL & SIMPAN PER TAB (12 TAB)
  // ==========================================================================
  function bindModalEvents() {
    const modalEl = document.getElementById('modalTendikPro');
    if (!modalEl || modalEl.dataset.tendikBound === '1') return;
    modalEl.dataset.tendikBound = '1';

    const fotoInput = document.getElementById('tendik-foto-file');
    if (fotoInput) {
      fotoInput.onchange = async ev => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        try {
          const dataUrl = await compressTendikImageTo3x4DataUrl(file);
          setFotoPreviewTendik(dataUrl);
        } catch (err) {
          if (global.Swal) global.Swal.fire('Gagal Foto', err.message || 'Gagal memproses foto.', 'error');
          else alert(err.message);
        } finally {
          ev.target.value = '';
        }
      };
    }

    ['td-tanggalLahir', 'td-tmtCapeg', 'td-mkCpnsTahun', 'td-mkCpnsBulan'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('change', updateAutoFieldsInForm);
        el.addEventListener('input', updateAutoFieldsInForm);
      }
    });

    const statusSel = document.getElementById('td-status');
    if (statusSel) statusSel.addEventListener('change', updateStatusLainnyaVisibility);

    const imporInput = document.getElementById('inputFileImporTendik');
    if (imporInput) imporInput.onchange = handleTendikFileImporSelected;

    // Pengaman ekstra: bersihkan backdrop yatim saat modal ditutup lewat tombol X / Batal
    ['modalTendikPro', 'modalProfilTendikPro', 'modalImporTendikPro'].forEach(id => {
      const m = document.getElementById(id);
      if (m) {
        m.addEventListener('hidden.bs.modal', () => {
          if (typeof bersihkanBackdropYatimTendik === 'function') {
            bersihkanBackdropYatimTendik();
          }
        });
      }
    });

    pasangTendikTombolSimpanPerTab();
  }

  function pasangTendikTombolSimpanPerTab() {
    const tabsMeta = [
      ['tendik-tab-identitas', '1. Identitas & Alamat'],
      ['tendik-tab-kepegawaian', '2. Kepegawaian & Penggajian'],
      ['tendik-tab-pendidikan', '3. Riwayat Pendidikan'],
      ['tendik-tab-pekerjaan', '4. Riwayat Kepangkatan'],
      ['tendik-tab-kgb', '5. Riwayat Gaji Berkala'],
      ['tendik-tab-jabatan', '6. Riwayat Jabatan'],
      ['tendik-tab-mutasi', '7. Riwayat Mutasi'],
      ['tendik-tab-prestasi', '8. Riwayat Prestasi'],
      ['tendik-tab-penghargaan', '9. Riwayat Penghargaan'],
      ['tendik-tab-karya', '10. Riwayat Hasil Karya'],
      ['tendik-tab-diklat', '11. Riwayat Diklat'],
      ['tendik-tab-keluarga', '12. Data Keluarga']
    ];
    tabsMeta.forEach(([paneId, label]) => {
      const pane = document.getElementById(paneId);
      if (!pane || pane.querySelector('.tendik-tab-savebar')) return;
      const bar = document.createElement('div');
      bar.className = 'tendik-tab-savebar';
      bar.innerHTML = `
        <span class="tendik-tab-save-status" id="status-save-${paneId}">
          <i class="fas fa-info-circle"></i> Simpan perubahan khusus <b>${escHtml(label)}</b> tanpa menutup form.
        </span>
        <button type="button" class="btn btn-sm btn-outline-primary rounded-pill px-3 fw-semibold"
                onclick="simpanTabAktifTendik('${paneId}', '${escHtml(label)}', this)">
          <i class="fas fa-check me-1"></i> Simpan Tab Ini
        </button>
      `;
      pane.appendChild(bar);
    });
  }

  function resetTendikStatusSimpanPerTab() {
    document.querySelectorAll('#tendikFormTabsContent .tendik-tab-save-status').forEach(el => {
      el.classList.remove('saved');
      el.innerHTML = '<i class="fas fa-info-circle"></i> Simpan perubahan tab ini tanpa menutup form.';
    });
  }

  async function simpanTabAktifTendik(paneId, tabLabel, btnEl) {
    return simpanDataTendikForm(null, { keepOpen: true, paneId, tabLabel, triggerBtn: btnEl });
  }

  function initTendikProUI() {
    injectStyles();
    upgradePageTendikUI();
    injectModals();
    bindModalEvents();
  }

  // ==========================================================================
  // 8. CRUD FIRESTORE & RENDER TABEL UTAMA (7 KOLOM)
  // ==========================================================================
  async function sinkronAkunTendik(nipBaru, nama, nipLama) {
    try {
      const db = getDB();
      const akunCol = (global.SIIPIN_COL && global.SIIPIN_COL.AKUN) ? global.SIIPIN_COL.AKUN : 'users';
      const uBaru = str(nipBaru);
      const uLama = str(nipLama);
      if (!uBaru) return;
      const snap = await db.collection(akunCol).where('username', '==', uLama || uBaru).get();
      if (!snap.empty) {
        const docRef = snap.docs[0].ref;
        await docRef.set({ username: uBaru, nama: str(nama), role: 'tendik', updatedAt: Date.now() }, { merge: true });
      }
    } catch (_) {}
  }

  async function loadDataTendik() {
    initTendikProUI();
    const tbody = document.getElementById('body-tabel-tendik');
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4 text-muted"><div class="spinner-border spinner-border-sm text-primary me-2"></div>Memuat data tendik...</td></tr>';
    }
    try {
      const snap = await getCol().get();
      const rows = snap.docs.map(doc => normalisasiDocTendik(doc.data(), doc.id));
      rows.sort((a, b) => str(a.nama).localeCompare(str(b.nama), 'id', { sensitivity: 'base' }));

      dataTendikList = rows;
      global.dataTendikCache = rows;

      // Update statistik
      const total = rows.length;
      const jmlPns = rows.filter(r => /^PNS$/i.test(str(r.status))).length;
      const jmlPppk = rows.filter(r => /PPPK|P3K/i.test(str(r.status))).length;
      const jmlLain = total - jmlPns - jmlPppk;
      const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
      setTxt('stat-tendik-total', total);
      setTxt('stat-tendik-pns', jmlPns);
      setTxt('stat-tendik-pppk', jmlPppk);
      setTxt('stat-tendik-lain', jmlLain);

      // Destroy DataTable lama jika aktif
      if (dtTendik && global.jQuery && global.jQuery.fn.DataTable && global.jQuery.fn.DataTable.isDataTable('#tabelTendik')) {
        dtTendik.destroy();
        dtTendik = null;
      }

      if (tbody) {
        if (!rows.length) {
          tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4 text-muted">Belum ada data tendik. Klik <b>Tambah Tendik</b> atau <b>Impor Excel</b>.</td></tr>';
        } else {
          tbody.innerHTML = rows.map((r, idx) => `
            <tr>
              <td class="text-center fw-bold text-muted">${idx + 1}</td>
              <td>
                <div class="fw-bold text-dark">${escHtml(r.nama || '-')}</div>
              </td>
              <td><span class="font-monospace small">${escHtml(r.nip || '-')}</span></td>
              <td>${escHtml(r.jabatan || '-')}</td>
              <td>${escHtml(r.tugasSebagai || '-')}</td>
              <td>${renderStatusBadge(r.status)}</td>
              <td class="text-center">
                <div class="d-inline-flex gap-1">
                  <button type="button" class="tendik-aksi-btn tendik-btn-view" title="Lihat Profil" onclick="lihatProfilTendik('${escHtml(r.id)}')">
                    <i class="fas fa-eye"></i>
                  </button>
                  <button type="button" class="tendik-aksi-btn tendik-btn-edit" title="Edit Data" onclick="editTendik('${escHtml(r.id)}')">
                    <i class="fas fa-edit"></i>
                  </button>
                  <button type="button" class="tendik-aksi-btn tendik-btn-print" title="Cetak A4" onclick="cetakProfilTendik('${escHtml(r.id)}')">
                    <i class="fas fa-print"></i>
                  </button>
                  <button type="button" class="tendik-aksi-btn tendik-btn-del" title="Hapus Data" onclick="hapusTendik('${escHtml(r.id)}')">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          `).join('');
        }
      }

      if (rows.length && global.jQuery && global.jQuery.fn && global.jQuery.fn.DataTable) {
        dtTendik = global.jQuery('#tabelTendik').DataTable({
          pageLength: 25,
          order: [[0, 'asc']],
          language: {
            search: 'Cari Tendik:',
            lengthMenu: 'Tampilkan _MENU_ data',
            info: 'Menampilkan _START_ - _END_ dari _TOTAL_ tendik',
            zeroRecords: 'Data tendik tidak ditemukan',
            paginate: { next: 'Berikutnya', previous: 'Sebelumnya' }
          },
          columnDefs: [{ orderable: false, targets: [6] }]
        });
      }
    } catch (err) {
      console.error('[loadDataTendik]', err);
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-danger">Gagal memuat data tendik: ${escHtml(err.message || err)}</td></tr>`;
      }
    }
  }

  function resetFormTendik() {
    const form = document.getElementById('formTendikPro');
    if (form) form.reset();
    const setV = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    setV('tendik-doc-id', '');
    setV('tendik-nip-lama', '');
    setV('td-kebangsaan', 'Indonesia');
    setFotoPreviewTendik('');

    [
      'tendik-list-pendidikan', 'tendik-list-pekerjaan', 'tendik-list-kgb',
      'tendik-list-jabatan', 'tendik-list-mutasi', 'tendik-list-prestasi',
      'tendik-list-penghargaan', 'tendik-list-karya', 'tendik-list-diklat', 'tendik-list-anak'
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = '';
    });

    updateStatusLainnyaVisibility();
    updateAutoFieldsInForm();
    refreshSemuaBadgeForm();
    resetTendikStatusSimpanPerTab();

    const firstTab = document.querySelector('#tendikFormTabs button[data-bs-target="#tendik-tab-identitas"]');
    if (firstTab && global.bootstrap) global.bootstrap.Tab.getOrCreateInstance(firstTab).show();
  }

  function bukaModalTendik(docId) {
    initTendikProUI();
    resetFormTendik();
    const titleEl = document.getElementById('modalTendikProTitle');

    if (docId) {
      const g = dataTendikList.find(x => x.id === docId);
      if (!g) {
        if (global.Swal) global.Swal.fire('Tidak Ditemukan', 'Data tendik tidak ditemukan.', 'warning');
        return;
      }
      if (titleEl) titleEl.innerHTML = `<i class="fas fa-user-edit me-2"></i>Edit Data Tendik — ${escHtml(g.nama)}`;
      const setV = (id, val) => { const el = document.getElementById(id); if (el) el.value = str(val); };

      setV('tendik-doc-id', g.id);
      setV('tendik-nip-lama', g.nip);
      setFotoPreviewTendik(g.foto);

      // Tab 1
      setV('td-nama', g.nama);
      setV('td-nip', g.nip);
      setV('td-nik', g.nik);
      setV('td-npwp', g.npwp);
      setV('td-nuptk', g.nuptk);
      setV('td-noSeriKarpeg', g.noSeriKarpeg);
      setV('td-noKarisKarsu', g.noKarisKarsu);
      setV('td-jk', g.jk);
      setV('td-tempatLahir', g.tempatLahir);
      setV('td-tanggalLahir', g.tanggalLahir);
      setV('td-agama', g.agama);
      setV('td-kebangsaan', g.kebangsaan || 'Indonesia');
      setV('td-email', g.email);
      setV('td-noHp', g.noHp);
      setV('td-dusun', g.dusun);
      setV('td-rt', g.rt);
      setV('td-rw', g.rw);
      setV('td-desa', g.desa);
      setV('td-kecamatan', g.kecamatan);
      setV('td-kabupaten', g.kabupaten);

      // Tab 2
      if (STATUS_KEPEGAWAIAN_OPTS.includes(g.status)) {
        setV('td-status', g.status);
        setV('td-statusLainnya', '');
      } else if (g.status) {
        setV('td-status', 'Lainnya');
        setV('td-statusLainnya', g.status);
      }
      setV('td-jabatan', g.jabatan);
      setV('td-tugasSebagai', g.tugasSebagai);
      setV('td-pangkat', g.pangkat);
      setV('td-golru', g.golru);
      setV('td-tmtPangkat', g.tmtPangkat);
      setV('td-tmtCapeg', g.tmtCapeg);
      setV('td-tmtSkBerkala', g.tmtSkBerkala);
      setV('td-tahunSertifikasi', g.tahunSertifikasi);
      setV('td-digajiMenurut', g.digajiMenurut);
      setV('td-gajiPokok', g.gajiPokok);
      setV('td-besarPenghasilan', g.besarPenghasilan);
      setV('td-tanggunganKeluarga', g.tanggunganKeluarga);
      setV('td-skTerakhir', g.skTerakhir);
      setV('td-mkGolonganTahun', g.mkGolonganTahun);
      setV('td-mkGolonganBulan', g.mkGolonganBulan);
      setV('td-mkCpnsTahun', g.mkCpnsTahun);
      setV('td-mkCpnsBulan', g.mkCpnsBulan);

      // Tab 3 - 11
      (g.riwayatPendidikan || []).forEach(r => tambahKartuPendidikanTendik(r));
      (g.riwayatPekerjaan || []).forEach(r => tambahKartuPekerjaanTendik(r));
      (g.riwayatGajiBerkala || []).forEach(r => tambahKartuKgbTendik(r));
      (g.riwayatJabatan || []).forEach(r => tambahKartuJabatanTendik(r));
      (g.riwayatMutasi || []).forEach(r => tambahKartuMutasiTendik(r));
      (g.riwayatPrestasi || []).forEach(r => tambahKartuPrestasiTendik(r));
      (g.riwayatPenghargaan || []).forEach(r => tambahKartuPenghargaanTendik(r));
      (g.riwayatHasilKarya || []).forEach(r => tambahKartuKaryaTendik(r));
      (g.riwayatDiklat || []).forEach(r => tambahKartuDiklatTendik(r));

      // Tab 12
      setV('td-namaPasangan', g.namaPasangan);
      setV('td-tempatLahirPasangan', g.tempatLahirPasangan);
      setV('td-tglLahirPasangan', g.tglLahirPasangan);
      setV('td-nipNikPasangan', g.nipNikPasangan);
      setV('td-pekerjaanPasangan', g.pekerjaanPasangan);
      setV('td-tglPerkawinan', g.tglPerkawinan);
      setV('td-pasanganKe', g.pasanganKe);
      setV('td-penghasilanPasangan', g.penghasilanPasangan);
      setV('td-nikAyah', g.nikAyah);
      setV('td-namaAyah', g.namaAyah);
      setV('td-tempatLahirAyah', g.tempatLahirAyah);
      setV('td-tglLahirAyah', g.tglLahirAyah);
      setV('td-statusAyah', g.statusAyah);
      setV('td-nikIbu', g.nikIbu);
      setV('td-namaIbu', g.namaIbu);
      setV('td-tempatLahirIbu', g.tempatLahirIbu);
      setV('td-tglLahirIbu', g.tglLahirIbu);
      setV('td-statusIbu', g.statusIbu);
      (g.dataAnak || []).forEach(a => tambahKartuAnakTendik(a));

      updateStatusLainnyaVisibility();
      updateAutoFieldsInForm();
      refreshSemuaBadgeForm();
    } else {
      if (titleEl) titleEl.innerHTML = `<i class="fas fa-user-plus me-2"></i>Tambah Data Tendik Baru (12 Tab)`;
    }

    showModalById('modalTendikPro');
  }

  function editTendik(idOrIndex) {
    if (typeof idOrIndex === 'number' && dataTendikList[idOrIndex]) {
      return bukaModalTendik(dataTendikList[idOrIndex].id);
    }
    return bukaModalTendik(String(idOrIndex || ''));
  }

  function bukaEditDariProfilTendik() {
    if (!currentTendikProfilDocId) return;
    const id = currentTendikProfilDocId;
    hideModalById('modalProfilTendikPro');
    setTimeout(() => bukaModalTendik(id), 220);
  }

  async function simpanDataTendikForm(e, opts = {}) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const { keepOpen = false, paneId = '', tabLabel = '', triggerBtn = null } = opts;

    const getVal = id => str(document.getElementById(id)?.value);
    const nama = getVal('td-nama');
    if (!nama) {
      const firstTab = document.querySelector('#tendikFormTabs button[data-bs-target="#tendik-tab-identitas"]');
      if (firstTab && global.bootstrap) global.bootstrap.Tab.getOrCreateInstance(firstTab).show();
      if (global.Swal) global.Swal.fire('Nama Wajib Diisi', 'Mohon isi Nama Lengkap Tendik pada Tab 1 terlebih dahulu.', 'warning');
      else alert('Nama Lengkap Tendik wajib diisi.');
      return;
    }

    const statusSel = getVal('td-status');
    const statusFinal = statusSel === 'Lainnya' ? (getVal('td-statusLainnya') || 'Lainnya') : statusSel;

    const formDataObj = {
      nama,
      nip: getVal('td-nip'),
      nik: getVal('td-nik'),
      npwp: getVal('td-npwp'),
      nuptk: getVal('td-nuptk'),
      noSeriKarpeg: getVal('td-noSeriKarpeg'),
      noKarisKarsu: getVal('td-noKarisKarsu'),
      jk: getVal('td-jk'),
      tempatLahir: getVal('td-tempatLahir'),
      tanggalLahir: getVal('td-tanggalLahir'),
      agama: getVal('td-agama'),
      kebangsaan: getVal('td-kebangsaan') || 'Indonesia',
      email: getVal('td-email'),
      noHp: getVal('td-noHp'),
      dusun: getVal('td-dusun'),
      rt: getVal('td-rt'),
      rw: getVal('td-rw'),
      desa: getVal('td-desa'),
      kecamatan: getVal('td-kecamatan'),
      kabupaten: getVal('td-kabupaten'),
      foto: getVal('tendik-foto-data'),

      status: statusFinal,
      jabatan: getVal('td-jabatan'),
      tugasSebagai: getVal('td-tugasSebagai'),
      pangkat: getVal('td-pangkat'),
      golru: getVal('td-golru'),
      tmtPangkat: getVal('td-tmtPangkat'),
      tmtCapeg: getVal('td-tmtCapeg'),
      tmtSkBerkala: getVal('td-tmtSkBerkala'),
      tahunSertifikasi: getVal('td-tahunSertifikasi'),
      digajiMenurut: getVal('td-digajiMenurut'),
      gajiPokok: getVal('td-gajiPokok'),
      besarPenghasilan: getVal('td-besarPenghasilan'),
      tanggunganKeluarga: getVal('td-tanggunganKeluarga'),
      skTerakhir: getVal('td-skTerakhir'),
      mkGolonganTahun: getVal('td-mkGolonganTahun'),
      mkGolonganBulan: getVal('td-mkGolonganBulan'),
      mkCpnsTahun: getVal('td-mkCpnsTahun'),
      mkCpnsBulan: getVal('td-mkCpnsBulan'),

      riwayatPendidikan: ambilPendidikanDariForm(),
      riwayatPekerjaan: ambilPekerjaanDariForm(),
      riwayatGajiBerkala: ambilKgbDariForm(),
      riwayatJabatan: ambilJabatanDariForm(),
      riwayatMutasi: ambilMutasiDariForm(),
      riwayatPrestasi: ambilPrestasiDariForm(),
      riwayatPenghargaan: ambilPenghargaanDariForm(),
      riwayatHasilKarya: ambilKaryaDariForm(),
      riwayatDiklat: ambilDiklatDariForm(),

      namaPasangan: getVal('td-namaPasangan'),
      tempatLahirPasangan: getVal('td-tempatLahirPasangan'),
      tglLahirPasangan: getVal('td-tglLahirPasangan'),
      nipNikPasangan: getVal('td-nipNikPasangan'),
      pekerjaanPasangan: getVal('td-pekerjaanPasangan'),
      tglPerkawinan: getVal('td-tglPerkawinan'),
      pasanganKe: getVal('td-pasanganKe'),
      penghasilanPasangan: getVal('td-penghasilanPasangan'),
      nikAyah: getVal('td-nikAyah'),
      namaAyah: getVal('td-namaAyah'),
      tempatLahirAyah: getVal('td-tempatLahirAyah'),
      tglLahirAyah: getVal('td-tglLahirAyah'),
      statusAyah: getVal('td-statusAyah'),
      nikIbu: getVal('td-nikIbu'),
      namaIbu: getVal('td-namaIbu'),
      tempatLahirIbu: getVal('td-tempatLahirIbu'),
      tglLahirIbu: getVal('td-tglLahirIbu'),
      statusIbu: getVal('td-statusIbu'),
      dataAnak: ambilDaftarAnakDariForm()
    };

    const fullPayload = bangunPayloadFirestoreTendik(formDataObj);
    const docId = getVal('tendik-doc-id');
    const nipLama = getVal('tendik-nip-lama');
    const activeBtn = triggerBtn || document.getElementById('btnSimpanTendikPro');
    const oldBtnHtml = activeBtn ? activeBtn.innerHTML : '';

    if (activeBtn) {
      activeBtn.disabled = true;
      activeBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Menyimpan...';
    }

    try {
      let savedDocId = docId;
      let perluSinkronAkun = false;

      if (savedDocId) {
        const dataToSave = (keepOpen && paneId)
          ? bangunPayloadPerTabTendik(paneId, fullPayload)
          : fullPayload;
        await getCol().doc(savedDocId).set(dataToSave, { merge: true });
        perluSinkronAkun = !keepOpen || !paneId || paneId === 'tendik-tab-identitas';
      } else {
        fullPayload.createdAt = new Date().toISOString();
        const docRef = await getCol().add(fullPayload);
        savedDocId = docRef.id;
        perluSinkronAkun = true;
        const docIdEl = document.getElementById('tendik-doc-id');
        if (docIdEl) docIdEl.value = savedDocId;
      }

      if (perluSinkronAkun) {
        await sinkronAkunTendik(fullPayload.nip, fullPayload.nama, nipLama);
        const nipLamaEl = document.getElementById('tendik-nip-lama');
        if (nipLamaEl) nipLamaEl.value = fullPayload.nip;
        const titleEl = document.getElementById('modalTendikProTitle');
        if (titleEl) titleEl.innerHTML = `<i class="fas fa-user-edit me-2"></i>Edit Data Tendik — ${escHtml(fullPayload.nama)}`;
      }

      await loadDataTendik();
      if (typeof global.refreshProfilSaya === 'function') {
        try { global.refreshProfilSaya(); } catch (_) {}
      }

      if (keepOpen) {
        const jam = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const statusEl = paneId ? document.getElementById(`status-save-${paneId}`) : null;
        if (statusEl) {
          statusEl.classList.add('saved');
          statusEl.innerHTML = `<i class="fas fa-check-circle"></i> <strong>${escHtml(tabLabel)}</strong> tersimpan pukul ${jam}`;
        }
        if (global.Swal) {
          global.Swal.fire({
            toast: true, position: 'top-end', icon: 'success',
            title: `${tabLabel || 'Tab'} berhasil disimpan`,
            showConfirmButton: false, timer: 2000, timerProgressBar: true
          });
        }
      } else {
        hideModalById('modalTendikPro');
        if (global.Swal) {
          global.Swal.fire({
            icon: 'success', title: 'Tersimpan!',
            text: `Data ${fullPayload.nama} berhasil disinkronkan.`,
            timer: 1800, showConfirmButton: false
          });
        } else {
          alert(`Data ${fullPayload.nama} berhasil disimpan & disinkronkan.`);
        }
      }
      return true;
    } catch (err) {
      console.error('[Modul Tendik] Gagal simpan:', err);
      if (global.Swal) {
        global.Swal.fire('Gagal Menyimpan', err.message || 'Terjadi kesalahan saat menyimpan data tendik.', 'error');
      } else {
        alert('Gagal menyimpan data tendik: ' + (err.message || err));
      }
      return false;
    } finally {
      if (activeBtn) {
        activeBtn.disabled = false;
        activeBtn.innerHTML = oldBtnHtml || '<i class="fas fa-save me-1"></i> Simpan Semua &amp; Tutup';
      }
    }
  }

  async function hapusTendik(idOrIndex) {
    const g = typeof idOrIndex === 'number'
      ? dataTendikList[idOrIndex]
      : dataTendikList.find(x => x.id === String(idOrIndex));
    if (!g) return;

    let ok = false;
    if (global.Swal) {
      const res = await global.Swal.fire({
        icon: 'warning',
        title: 'Hapus Data Tendik?',
        text: `Data "${g.nama}" akan dihapus permanen dari Firestore.`,
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        confirmButtonText: 'Ya, Hapus',
        cancelButtonText: 'Batal'
      });
      ok = res.isConfirmed;
    } else {
      ok = confirm(`Hapus permanen data tendik "${g.nama}"?`);
    }
    if (!ok) return;

    try {
      await getCol().doc(g.id).delete();
      await loadDataTendik();
      if (global.Swal) {
        global.Swal.fire({ icon: 'success', title: 'Terhapus', text: `Data ${g.nama} telah dihapus.`, timer: 1600, showConfirmButton: false });
      }
    } catch (err) {
      if (global.Swal) global.Swal.fire('Gagal Menghapus', err.message || 'Terjadi kesalahan.', 'error');
      else alert('Gagal menghapus data tendik: ' + err.message);
    }
  }

  // ==========================================================================
  // 9. MODAL LIHAT PROFIL LENGKAP TENDIK (12 BAGIAN SINKRON PROFIL PRO v2.3)
  // ==========================================================================
  function renderInfoItemTendik(k, v) {
    return `<div class="tendik-profil-info-item"><div class="k">${escHtml(k)}</div><div class="v">${escHtml(str(v) || '-')}</div></div>`;
  }

  function renderSubTableTendik(headers, rowsHtml, emptyText) {
    if (!rowsHtml) return `<div class="tendik-dyn-empty-info py-3">${escHtml(emptyText)}</div>`;
    return `
      <div class="table-responsive">
        <table class="table table-sm table-bordered tendik-profil-sub-table mb-0">
          <thead><tr>${headers.map(h => `<th>${escHtml(h)}</th>`).join('')}</tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>`;
  }

  function lihatProfilTendik(docId, keepOpen) {
    initTendikProUI();
    const g = dataTendikList.find(x => x.id === docId);
    if (!g) {
      if (global.Swal) global.Swal.fire('Tidak Ditemukan', 'Data tendik tidak ditemukan.', 'warning');
      else alert('Data tendik tidak ditemukan.');
      return;
    }
    currentTendikProfilDocId = g.id;

    const usia = hitungUsiaRealtime(g.tanggalLahir);
    const bup = hitungBUPTendik(g.tanggalLahir);
    const bupTxt = (g.bupBulan && g.bupTahun) ? `${g.bupBulan} ${g.bupTahun}` : (bup.tampil || '-');
    const mkTxt = `${g.mkKeseluruhanTahun || 0} Thn ${g.mkKeseluruhanBulan || 0} Bln`;
    const ringkasanJab = hitungRingkasanMkJabatan(g.riwayatJabatan);

    const body = document.getElementById('bodyProfilTendikPro');
    if (body) {
      body.innerHTML = `
        <div class="tendik-profil-banner mb-3">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 position-relative">
            <div class="d-flex align-items-center gap-3">
              <div class="tendik-profil-avatar">${renderAvatarContent(g.foto, g.nama)}</div>
              <div>
                <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                  ${renderStatusBadge(g.status)}
                  ${g.tugasSebagai ? `<span class="badge bg-light text-dark fw-semibold">${escHtml(g.tugasSebagai)}</span>` : ''}
                </div>
                <h4 class="fw-bold mb-1">${escHtml(g.nama)}</h4>
                <div class="small" style="opacity:.92;">NIP: ${escHtml(g.nip || '-')} &bull; ${escHtml(g.jabatan || 'Tenaga Kependidikan')}</div>
                <div class="small" style="opacity:.86;">${escHtml(g.pangkat || '-')} (${escHtml(g.golru || '-')})</div>
              </div>
            </div>
            <div class="d-flex flex-wrap gap-2">
              <div class="tendik-profil-mini-stat">
                <div class="lbl">Usia Real-time</div>
                <div class="val">${escHtml(usia.teks)}</div>
              </div>
              <div class="tendik-profil-mini-stat">
                <div class="lbl">BUP (58 Thn)</div>
                <div class="val">${escHtml(bupTxt)}</div>
                <div class="sub">${escHtml(bup.sisaTeks || '')}</div>
              </div>
              <div class="tendik-profil-mini-stat">
                <div class="lbl">MK Keseluruhan</div>
                <div class="val">${escHtml(mkTxt)}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="tendik-section-box">
          <div class="tendik-section-title"><i class="fas fa-id-card"></i> 1. Identitas &amp; Alamat</div>
          <div class="tendik-profil-info-grid">
            ${renderInfoItemTendik('Nama Lengkap', g.nama)}
            ${renderInfoItemTendik('NIP', g.nip)}
            ${renderInfoItemTendik('NIK', g.nik)}
            ${renderInfoItemTendik('NPWP', g.npwp)}
            ${renderInfoItemTendik('NUPTK', g.nuptk)}
            ${renderInfoItemTendik('No. Seri Karpeg', g.noSeriKarpeg)}
            ${renderInfoItemTendik('No. Karis / Karsu', g.noKarisKarsu)}
            ${renderInfoItemTendik('Jenis Kelamin', g.jk)}
            ${renderInfoItemTendik('Tempat, Tgl Lahir', `${g.tempatLahir || '-'}, ${formatTanggalIndo(g.tanggalLahir)}`)}
            ${renderInfoItemTendik('Agama / Kebangsaan', `${g.agama || '-'} / ${g.kebangsaan || 'Indonesia'}`)}
            ${renderInfoItemTendik('Email', g.email)}
            ${renderInfoItemTendik('No. HP / WhatsApp', g.noHp)}
            ${renderInfoItemTendik('Alamat Lengkap', susunAlamatLengkap(g))}
          </div>
        </div>

        <div class="tendik-section-box">
          <div class="tendik-section-title"><i class="fas fa-user-cog"></i> 2. Kepegawaian &amp; Penggajian</div>
          <div class="tendik-profil-info-grid">
            ${renderInfoItemTendik('Status Kepegawaian', g.status)}
            ${renderInfoItemTendik('Jabatan', g.jabatan)}
            ${renderInfoItemTendik('Tugas Sebagai', g.tugasSebagai)}
            ${renderInfoItemTendik('Pangkat / Golru', `${g.pangkat || '-'} (${g.golru || '-'})`)}
            ${renderInfoItemTendik('TMT Pangkat Terakhir', formatTanggalIndo(g.tmtPangkat))}
            ${renderInfoItemTendik('TMT Capeg', formatTanggalIndo(g.tmtCapeg))}
            ${renderInfoItemTendik('TMT SK Berkala Terakhir', formatTanggalIndo(g.tmtSkBerkala))}
            ${renderInfoItemTendik('Tahun Sertifikasi', g.tahunSertifikasi)}
            ${renderInfoItemTendik('Digaji Menurut', g.digajiMenurut)}
            ${renderInfoItemTendik('Gaji Pokok', formatRupiah(g.gajiPokok))}
            ${renderInfoItemTendik('Besarnya Penghasilan', formatRupiah(g.besarPenghasilan))}
            ${renderInfoItemTendik('Tanggungan Keluarga', g.tanggunganKeluarga)}
            ${renderInfoItemTendik('SK Terakhir', g.skTerakhir)}
            ${renderInfoItemTendik('MK Golongan', `${g.mkGolonganTahun || 0} Thn ${g.mkGolonganBulan || 0} Bln`)}
            ${renderInfoItemTendik('MK CPNS', `${g.mkCpnsTahun || 0} Thn ${g.mkCpnsBulan || 0} Bln`)}
            ${renderInfoItemTendik('MK Keseluruhan', mkTxt)}
            ${renderInfoItemTendik('BUP (58 Tahun)', bupTxt)}
          </div>
        </div>

        <div class="tendik-section-box">
          <div class="tendik-section-title"><i class="fas fa-graduation-cap"></i> 3. Riwayat Pendidikan (${g.riwayatPendidikan.length})</div>
          ${renderSubTableTendik(
            ['No', 'Tingkat', 'Jurusan', 'Nama Sekolah / PT', 'Tahun', 'No. Ijazah', 'Tempat', 'Pejabat', 'Gelar'],
            g.riwayatPendidikan.map((r, i) => `<tr>
              <td class="text-center">${i + 1}</td>
              <td>${escHtml(r.tingkat || '-')}</td>
              <td>${escHtml(r.jurusan || '-')}</td>
              <td>${escHtml(r.namaSekolah || '-')}</td>
              <td>${escHtml(r.tahunMulai || '-')} - ${escHtml(r.tahunLulus || '-')}</td>
              <td>${escHtml(r.noIjazah || '-')}</td>
              <td>${escHtml(r.tempat || '-')}</td>
              <td>${escHtml(r.pejabat || '-')}</td>
              <td>${escHtml(`${r.gelarDepan || ''} ${r.gelarBelakang || ''}`.trim() || '-')}</td>
            </tr>`).join(''),
            'Belum ada riwayat pendidikan.'
          )}
        </div>

        <div class="tendik-section-box">
          <div class="tendik-section-title"><i class="fas fa-briefcase"></i> 4. Riwayat Kepangkatan (${g.riwayatPekerjaan.length})</div>
          ${renderSubTableTendik(
            ['No', 'Skema', 'Gol/Ruang', 'Pangkat', 'TMT Mulai', 'TMT Selesai', 'Gaji Pokok', 'MK', 'No. SK', 'Tgl SK', 'Pejabat', 'Unit Kerja'],
            g.riwayatPekerjaan.map((r, i) => `<tr>
              <td class="text-center">${i + 1}</td>
              <td>${escHtml(r.skema || '-')}</td>
              <td>${escHtml(r.golongan || '-')}</td>
              <td>${escHtml(r.pangkat || '-')}</td>
              <td>${escHtml(formatTanggalIndo(r.tmtMulai))}</td>
              <td>${escHtml(formatTanggalIndo(r.tmtSelesai))}</td>
              <td>${escHtml(formatRupiah(r.gajiPokok))}</td>
              <td>${escHtml(r.mkTahun || 0)}T ${escHtml(r.mkBulan || 0)}B</td>
              <td>${escHtml(r.noSk || '-')}</td>
              <td>${escHtml(formatTanggalIndo(r.tglSk))}</td>
              <td>${escHtml(r.pejabat || '-')}</td>
              <td>${escHtml(r.unitKerja || '-')}</td>
            </tr>`).join(''),
            'Belum ada riwayat kepangkatan.'
          )}
        </div>

        <div class="tendik-section-box">
          <div class="tendik-section-title"><i class="fas fa-money-bill-wave"></i> 5. Riwayat Gaji Berkala (${g.riwayatGajiBerkala.length})</div>
          ${renderSubTableTendik(
            ['No', 'Skema', 'Gol/Ruang', 'No. SK', 'Tgl SK', 'TMT SK', 'Gaji Pokok', 'MK'],
            g.riwayatGajiBerkala.map((r, i) => `<tr>
              <td class="text-center">${i + 1}</td>
              <td>${escHtml(r.skema || '-')}</td>
              <td>${escHtml(r.golongan || '-')}</td>
              <td>${escHtml(r.noSk || '-')}</td>
              <td>${escHtml(formatTanggalIndo(r.tglSk))}</td>
              <td>${escHtml(formatTanggalIndo(r.tmtSk))}</td>
              <td>${escHtml(formatRupiah(r.gajiPokok))}</td>
              <td>${escHtml(r.mkTahun || 0)}T ${escHtml(r.mkBulan || 0)}B</td>
            </tr>`).join(''),
            'Belum ada riwayat gaji berkala.'
          )}
        </div>

        <div class="tendik-section-box">
          <div class="tendik-section-title"><i class="fas fa-sitemap"></i> 6. Riwayat Jabatan (${g.riwayatJabatan.length})</div>
          ${ringkasanJab ? `
            <div class="alert alert-info py-2 px-3 small mb-2">
              <b>Jabatan Terakhir:</b> ${escHtml(ringkasanJab.jabatanTerakhir)} (TMT ${escHtml(ringkasanJab.tmtTerakhir)})
              &bull; <b>MK Jabatan Aktif:</b> ${ringkasanJab.mkAktif ? `${ringkasanJab.mkAktif.tahun} Thn ${ringkasanJab.mkAktif.bulan} Bln` : '-'}
              &bull; <b>Total MK Sejak Jabatan Pertama (${escHtml(ringkasanJab.tmtPertama)}):</b> ${ringkasanJab.mkTotal ? `${ringkasanJab.mkTotal.tahun} Thn ${ringkasanJab.mkTotal.bulan} Bln` : '-'}
            </div>
          ` : ''}
          ${renderSubTableTendik(
            ['No', 'Jabatan', 'TMT Jabatan', 'Tgl SK', 'No. SK', 'MK Jabatan'],
            g.riwayatJabatan.map((r, i) => `<tr>
              <td class="text-center">${i + 1}</td>
              <td>${escHtml(r.jabatan || '-')}</td>
              <td>${escHtml(formatTanggalIndo(r.tmtJabatan))}</td>
              <td>${escHtml(formatTanggalIndo(r.tglSk))}</td>
              <td>${escHtml(r.noSk || '-')}</td>
              <td><b>${escHtml(r.mkTahun || 0)} Thn ${escHtml(r.mkBulan || 0)} Bln</b></td>
            </tr>`).join(''),
            'Belum ada riwayat jabatan.'
          )}
        </div>

        <div class="tendik-section-box">
          <div class="tendik-section-title"><i class="fas fa-exchange-alt"></i> 7. Riwayat Mutasi (${g.riwayatMutasi.length})</div>
          ${renderSubTableTendik(
            ['No', 'Unit Kerja Asal', 'Unit Kerja Baru', 'TMT Mutasi', 'Tgl SK', 'No. SK', 'Pejabat', 'Keterangan'],
            g.riwayatMutasi.map((r, i) => `<tr>
              <td class="text-center">${i + 1}</td>
              <td>${escHtml(r.unitKerjaAsal || '-')}</td>
              <td>${escHtml(r.unitKerjaBaru || '-')}</td>
              <td>${escHtml(formatTanggalIndo(r.tmtMutasi))}</td>
              <td>${escHtml(formatTanggalIndo(r.tglSk))}</td>
              <td>${escHtml(r.noSk || '-')}</td>
              <td>${escHtml(r.pejabat || '-')}</td>
              <td>${escHtml(r.keterangan || '-')}</td>
            </tr>`).join(''),
            'Belum ada riwayat mutasi.'
          )}
        </div>

        <div class="tendik-section-box">
          <div class="tendik-section-title"><i class="fas fa-trophy"></i> 8 &amp; 9. Prestasi (${g.riwayatPrestasi.length}) &amp; Penghargaan (${g.riwayatPenghargaan.length})</div>
          <div class="mb-2 fw-bold small">8. Riwayat Prestasi</div>
          ${renderSubTableTendik(
            ['No', 'Tahun', 'Jenis', 'Nama Prestasi', 'Tingkat', 'Juara', 'Tgl Sertifikat', 'No. Sertifikat', 'Ket.'],
            g.riwayatPrestasi.map((r, i) => `<tr>
              <td class="text-center">${i + 1}</td>
              <td>${escHtml(r.tahun || '-')}</td>
              <td>${escHtml(r.jenis || '-')}</td>
              <td>${escHtml(r.nama || '-')}</td>
              <td>${escHtml(r.tingkat || '-')}</td>
              <td>${escHtml(r.juara || '-')}</td>
              <td>${escHtml(formatTanggalIndo(r.tglSertifikat))}</td>
              <td>${escHtml(r.noSertifikat || '-')}</td>
              <td>${escHtml(r.keterangan || '-')}</td>
            </tr>`).join(''),
            'Belum ada riwayat prestasi.'
          )}
          <div class="mt-3 mb-2 fw-bold small">9. Riwayat Penghargaan</div>
          ${renderSubTableTendik(
            ['No', 'Tahun', 'Jenis', 'Nama Penghargaan', 'Tingkat', 'Predikat', 'Tgl Sertifikat', 'No. Sertifikat', 'Ket.'],
            g.riwayatPenghargaan.map((r, i) => `<tr>
              <td class="text-center">${i + 1}</td>
              <td>${escHtml(r.tahun || '-')}</td>
              <td>${escHtml(r.jenis || '-')}</td>
              <td>${escHtml(r.nama || '-')}</td>
              <td>${escHtml(r.tingkat || '-')}</td>
              <td>${escHtml(r.juara || '-')}</td>
              <td>${escHtml(formatTanggalIndo(r.tglSertifikat))}</td>
              <td>${escHtml(r.noSertifikat || '-')}</td>
              <td>${escHtml(r.keterangan || '-')}</td>
            </tr>`).join(''),
            'Belum ada riwayat penghargaan.'
          )}
        </div>

        <div class="tendik-section-box">
          <div class="tendik-section-title"><i class="fas fa-book-open"></i> 10 &amp; 11. Hasil Karya (${g.riwayatHasilKarya.length}) &amp; Diklat (${g.riwayatDiklat.length})</div>
          <div class="mb-2 fw-bold small">10. Riwayat Hasil Karya</div>
          ${renderSubTableTendik(
            ['No', 'Nama Hasil Karya', 'Tahun', 'Status Publikasi', 'Tgl Publikasi'],
            g.riwayatHasilKarya.map((r, i) => `<tr>
              <td class="text-center">${i + 1}</td>
              <td>${escHtml(r.nama || '-')}</td>
              <td>${escHtml(r.tahun || '-')}</td>
              <td>${escHtml(r.statusPublikasi || '-')}</td>
              <td>${escHtml(formatTanggalIndo(r.tglPublikasi))}</td>
            </tr>`).join(''),
            'Belum ada riwayat hasil karya.'
          )}
          <div class="mt-3 mb-2 fw-bold small">11. Riwayat Diklat &amp; Bimtek</div>
          ${renderSubTableTendik(
            ['No', 'Nama Diklat / Bimtek', 'JP', 'Tgl Pelaksanaan', 'No. Sertifikat', 'Tgl Sertifikat', 'Penyelenggara', 'Ket.'],
            g.riwayatDiklat.map((r, i) => `<tr>
              <td class="text-center">${i + 1}</td>
              <td>${escHtml(r.nama || '-')}</td>
              <td>${escHtml(r.lamaJp || '-')}</td>
              <td>${escHtml(formatTanggalIndo(r.tglPelaksanaan))}</td>
              <td>${escHtml(r.noSertifikat || '-')}</td>
              <td>${escHtml(formatTanggalIndo(r.tglSertifikat))}</td>
              <td>${escHtml(r.penyelenggara || '-')}</td>
              <td>${escHtml(r.keterangan || '-')}</td>
            </tr>`).join(''),
            'Belum ada riwayat diklat.'
          )}
        </div>

        <div class="tendik-section-box">
          <div class="tendik-section-title"><i class="fas fa-users"></i> 12. Data Keluarga (Anak: ${g.dataAnak.length})</div>
          <div class="tendik-profil-info-grid mb-3">
            ${renderInfoItemTendik('Nama Suami / Istri', g.namaPasangan)}
            ${renderInfoItemTendik('NIP / NIK Pasangan', g.nipNikPasangan)}
            ${renderInfoItemTendik('TTL Pasangan', `${g.tempatLahirPasangan || '-'}, ${formatTanggalIndo(g.tglLahirPasangan)}`)}
            ${renderInfoItemTendik('Pekerjaan / Tgl Kawin', `${g.pekerjaanPasangan || '-'} (${formatTanggalIndo(g.tglPerkawinan)})`)}
            ${renderInfoItemTendik('Pasangan Ke / Penghasilan', `${g.pasanganKe || '-'} / ${formatRupiah(g.penghasilanPasangan)}`)}
            ${renderInfoItemTendik('Ayah (NIK / Status)', `${g.namaAyah || '-'} (${g.nikAyah || '-'} • ${g.statusAyah || '-'})`)}
            ${renderInfoItemTendik('Ibu (NIK / Status)', `${g.namaIbu || '-'} (${g.nikIbu || '-'} • ${g.statusIbu || '-'})`)}
          </div>
          ${renderSubTableTendik(
            ['No', 'Nama Anak', 'NIK', 'TTL', 'Status Anak', 'Pasangan Ke', 'JK', 'Tunjangan', 'Kawin', 'Bekerja', 'Sekolah/Kuliah', 'Petugas Pengadilan'],
            g.dataAnak.map((a, i) => `<tr>
              <td class="text-center">${i + 1}</td>
              <td>${escHtml(a.nama || '-')}</td>
              <td>${escHtml(a.nik || '-')}</td>
              <td>${escHtml(a.tempatLahir || '-')}, ${escHtml(formatTanggalIndo(a.tglLahir))}</td>
              <td>${escHtml(a.statusAnak || '-')}</td>
              <td>${escHtml(a.dariPasanganKe || '-')}</td>
              <td>${escHtml(a.jk || '-')}</td>
              <td>${escHtml(a.tunjangan || '-')}</td>
              <td>${escHtml(a.statusKawin || '-')}</td>
              <td>${escHtml(a.statusBekerja || '-')}</td>
              <td>${escHtml(a.statusSekolah || '-')}</td>
              <td>${escHtml(a.petugasPengadilan || '-')}</td>
            </tr>`).join(''),
            'Belum ada data anak.'
          )}
        </div>
      `;
    }

    if (!keepOpen) showModalById('modalProfilTendikPro');
  }

  // ==========================================================================
  // 10. CETAK A4, UNDUH PDF (ANTI KOSONG) & UNDUH EXCEL PER TENDIK
  // ==========================================================================
  function loadScriptOnceTendik(url) {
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
      if (snap.exists && snap.data()) sek = Object.assign(sek, snap.data());
    } catch (_) {}
    const low = str(sek.statusKepalaSekolah).toLowerCase();
    sek.labelKepalaSekolah = (!low || low.includes('definitif'))
      ? 'Kepala Sekolah'
      : (low.includes('plt') || low.includes('pelaksana tugas') ? 'Plt. Kepala Sekolah' : str(sek.statusKepalaSekolah));
    return sek;
  }

  function renderTabelDokumenTendik(headers, rowsHtml) {
    if (!rowsHtml) return '<div class="doc-empty">Tidak ada data.</div>';
    return `<table class="doc-tbl"><thead><tr>${headers.map(h => `<th>${escHtml(h)}</th>`).join('')}</tr></thead><tbody>${rowsHtml}</tbody></table>`;
  }

  function bangunDokumenProfilTendik(g, sek) {
    const usia = hitungUsiaRealtime(g.tanggalLahir);
    const bup = hitungBUPTendik(g.tanggalLahir);
    const bupTxt = (g.bupBulan && g.bupTahun) ? `${g.bupBulan} ${g.bupTahun}` : (bup.tampil || '-');
    const mkTxt = `${g.mkKeseluruhanTahun || 0} Thn ${g.mkKeseluruhanBulan || 0} Bln`;
    const tglCetak = formatTanggalIndo(new Date().toISOString().slice(0, 10));
    const fotoSrc = safeImgSrc(g.foto);

    const css = `
      .doc-wrap { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; font-size: 10.5px; line-height: 1.4; background: #fff; padding: 14px 18px; }
      .doc-kop { border-bottom: 3px double #0f172a; padding-bottom: 8px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; }
      .doc-kop h2 { margin: 0; font-size: 15px; text-transform: uppercase; letter-spacing: .04em; color: #0f172a; }
      .doc-kop .sub { font-size: 10px; color: #475569; margin-top: 2px; }
      .doc-header-box { display: flex; gap: 14px; align-items: center; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; margin-bottom: 12px; }
      .doc-foto { width: 72px; height: 96px; border: 1px solid #94a3b8; border-radius: 6px; overflow: hidden; display: flex; align-items: center; justify-content: center; background: #e2e8f0; flex-shrink: 0; font-weight: 800; font-size: 18px; color: #334155; }
      .doc-foto img { width: 100%; height: 100%; object-fit: cover; object-position: center top; }
      .doc-sec { margin-bottom: 11px; page-break-inside: avoid; }
      .doc-sec-title { background: #1e293b; color: #fff; font-weight: 700; font-size: 10.5px; padding: 4px 9px; border-radius: 4px; text-transform: uppercase; margin-bottom: 6px; }
      .doc-kv { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
      .doc-kv td { border: 1px solid #cbd5e1; padding: 4px 7px; vertical-align: top; }
      .doc-kv td.k { width: 20%; background: #f1f5f9; font-weight: 700; color: #334155; }
      .doc-kv td.v { width: 30%; }
      .doc-tbl { width: 100%; border-collapse: collapse; font-size: 9.5px; }
      .doc-tbl th { background: #e2e8f0; color: #0f172a; border: 1px solid #94a3b8; padding: 4px 5px; text-align: left; font-weight: 700; }
      .doc-tbl td { border: 1px solid #cbd5e1; padding: 3.5px 5px; vertical-align: top; }
      .doc-empty { font-style: italic; color: #64748b; padding: 5px 8px; border: 1px dashed #cbd5e1; border-radius: 4px; }
      .doc-ttd { margin-top: 20px; display: flex; justify-content: space-between; page-break-inside: avoid; }
      .doc-ttd-col { width: 42%; text-align: center; }
      .doc-ttd-sp { height: 52px; }
      @media print { @page { size: A4 portrait; margin: 10mm; } body { margin: 0; } }
    `;

    const html = `
      <div class="doc-wrap">
        <div class="doc-kop">
          <div>
            <h2>BIODATA &amp; PORTOFOLIO TENAGA KEPENDIDIKAN</h2>
            <div class="sub">${escHtml(sek.namaSekolah)} &bull; Tahun Pelajaran ${escHtml(sek.tahunPelajaran)} (${escHtml(sek.semester)})</div>
          </div>
          <div style="text-align:right;font-size:9.5px;color:#475569;">
            <div>Dicetak: ${escHtml(tglCetak)}</div>
            <div>SI IPIN Pro v3.4</div>
          </div>
        </div>

        <div class="doc-header-box">
          <div class="doc-foto">${fotoSrc ? `<img src="${escHtml(fotoSrc)}" alt="Foto">` : escHtml(getInitials(g.nama))}</div>
          <div style="flex:1;">
            <div style="font-size:14px;font-weight:800;color:#0f172a;">${escHtml(g.nama || '-')}</div>
            <div style="font-size:10.5px;color:#334155;margin-top:2px;">NIP: <b>${escHtml(g.nip || '-')}</b> &bull; Status: <b>${escHtml(g.status || '-')}</b></div>
            <div style="font-size:10.5px;color:#334155;">Jabatan: <b>${escHtml(g.jabatan || '-')}</b> &bull; Tugas Sebagai: <b>${escHtml(g.tugasSebagai || '-')}</b></div>
            <div style="font-size:10px;color:#475569;margin-top:3px;">
              Usia: <b>${escHtml(usia.teks)}</b> &bull; MK Keseluruhan: <b>${escHtml(mkTxt)}</b> &bull; BUP (58 Thn): <b>${escHtml(bupTxt)}</b>
            </div>
          </div>
        </div>

        <div class="doc-sec">
          <div class="doc-sec-title">1. Identitas &amp; Alamat</div>
          <table class="doc-kv">
            <tr><td class="k">Nama Lengkap</td><td class="v">${escHtml(g.nama || '-')}</td><td class="k">NIP</td><td class="v">${escHtml(g.nip || '-')}</td></tr>
            <tr><td class="k">NIK</td><td class="v">${escHtml(g.nik || '-')}</td><td class="k">NPWP</td><td class="v">${escHtml(g.npwp || '-')}</td></tr>
            <tr><td class="k">NUPTK</td><td class="v">${escHtml(g.nuptk || '-')}</td><td class="k">No. Seri Karpeg</td><td class="v">${escHtml(g.noSeriKarpeg || '-')}</td></tr>
            <tr><td class="k">No. Karis / Karsu</td><td class="v">${escHtml(g.noKarisKarsu || '-')}</td><td class="k">Jenis Kelamin</td><td class="v">${escHtml(g.jk || '-')}</td></tr>
            <tr><td class="k">Tempat, Tgl Lahir</td><td class="v">${escHtml(g.tempatLahir || '-')}, ${escHtml(formatTanggalIndo(g.tanggalLahir))}</td><td class="k">Agama / Kebangsaan</td><td class="v">${escHtml(g.agama || '-')} / ${escHtml(g.kebangsaan || 'Indonesia')}</td></tr>
            <tr><td class="k">Email</td><td class="v">${escHtml(g.email || '-')}</td><td class="k">No. HP / WA</td><td class="v">${escHtml(g.noHp || '-')}</td></tr>
            <tr><td class="k">Alamat Lengkap</td><td class="v" colspan="3">${escHtml(susunAlamatLengkap(g))}</td></tr>
          </table>
        </div>

        <div class="doc-sec">
          <div class="doc-sec-title">2. Kepegawaian &amp; Penggajian</div>
          <table class="doc-kv">
            <tr><td class="k">Status Kepegawaian</td><td class="v">${escHtml(g.status || '-')}</td><td class="k">Jabatan</td><td class="v">${escHtml(g.jabatan || '-')}</td></tr>
            <tr><td class="k">Tugas Sebagai</td><td class="v">${escHtml(g.tugasSebagai || '-')}</td><td class="k">Pangkat / Golru</td><td class="v">${escHtml(g.pangkat || '-')} (${escHtml(g.golru || '-')})</td></tr>
            <tr><td class="k">TMT Pangkat Terakhir</td><td class="v">${escHtml(formatTanggalIndo(g.tmtPangkat))}</td><td class="k">TMT Capeg</td><td class="v">${escHtml(formatTanggalIndo(g.tmtCapeg))}</td></tr>
            <tr><td class="k">TMT SK Berkala</td><td class="v">${escHtml(formatTanggalIndo(g.tmtSkBerkala))}</td><td class="k">Tahun Sertifikasi</td><td class="v">${escHtml(g.tahunSertifikasi || '-')}</td></tr>
            <tr><td class="k">Digaji Menurut</td><td class="v">${escHtml(g.digajiMenurut || '-')}</td><td class="k">Gaji Pokok</td><td class="v">${escHtml(formatRupiah(g.gajiPokok))}</td></tr>
            <tr><td class="k">Besar Penghasilan</td><td class="v">${escHtml(formatRupiah(g.besarPenghasilan))}</td><td class="k">Tanggungan Keluarga</td><td class="v">${escHtml(g.tanggunganKeluarga || '-')}</td></tr>
            <tr><td class="k">SK Terakhir</td><td class="v" colspan="3">${escHtml(g.skTerakhir || '-')}</td></tr>
            <tr><td class="k">MK Golongan</td><td class="v">${escHtml(g.mkGolonganTahun || 0)} Thn ${escHtml(g.mkGolonganBulan || 0)} Bln</td><td class="k">MK CPNS</td><td class="v">${escHtml(g.mkCpnsTahun || 0)} Thn ${escHtml(g.mkCpnsBulan || 0)} Bln</td></tr>
            <tr><td class="k">MK Keseluruhan</td><td class="v">${escHtml(mkTxt)}</td><td class="k">BUP (58 Tahun)</td><td class="v">${escHtml(bupTxt)}</td></tr>
          </table>
        </div>

        <div class="doc-sec">
          <div class="doc-sec-title">3. Riwayat Pendidikan (${g.riwayatPendidikan.length})</div>
          ${renderTabelDokumenTendik(
            ['No', 'Tingkat', 'Jurusan', 'Nama Sekolah / PT', 'Tahun', 'No. Ijazah', 'Gelar'],
            g.riwayatPendidikan.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.tingkat || '-')}</td><td>${escHtml(r.jurusan || '-')}</td><td>${escHtml(r.namaSekolah || '-')}</td><td>${escHtml(r.tahunMulai || '-')}-${escHtml(r.tahunLulus || '-')}</td><td>${escHtml(r.noIjazah || '-')}</td><td>${escHtml(`${r.gelarDepan || ''} ${r.gelarBelakang || ''}`.trim() || '-')}</td></tr>`).join('')
          )}
        </div>

        <div class="doc-sec">
          <div class="doc-sec-title">4. Riwayat Kepangkatan (${g.riwayatPekerjaan.length})</div>
          ${renderTabelDokumenTendik(
            ['No', 'Skema', 'Gol', 'Pangkat', 'TMT Mulai', 'Gaji Pokok', 'MK', 'No. SK', 'Unit Kerja'],
            g.riwayatPekerjaan.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.skema || '-')}</td><td>${escHtml(r.golongan || '-')}</td><td>${escHtml(r.pangkat || '-')}</td><td>${escHtml(formatTanggalIndo(r.tmtMulai))}</td><td>${escHtml(formatRupiah(r.gajiPokok))}</td><td>${escHtml(r.mkTahun || 0)}T ${escHtml(r.mkBulan || 0)}B</td><td>${escHtml(r.noSk || '-')}</td><td>${escHtml(r.unitKerja || '-')}</td></tr>`).join('')
          )}
        </div>

        <div class="doc-sec">
          <div class="doc-sec-title">5. Riwayat Gaji Berkala (${g.riwayatGajiBerkala.length})</div>
          ${renderTabelDokumenTendik(
            ['No', 'Skema', 'Gol', 'No. SK', 'Tgl SK', 'TMT SK', 'Gaji Pokok', 'MK'],
            g.riwayatGajiBerkala.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.skema || '-')}</td><td>${escHtml(r.golongan || '-')}</td><td>${escHtml(r.noSk || '-')}</td><td>${escHtml(formatTanggalIndo(r.tglSk))}</td><td>${escHtml(formatTanggalIndo(r.tmtSk))}</td><td>${escHtml(formatRupiah(r.gajiPokok))}</td><td>${escHtml(r.mkTahun || 0)}T ${escHtml(r.mkBulan || 0)}B</td></tr>`).join('')
          )}
        </div>

        <div class="doc-sec">
          <div class="doc-sec-title">6. Riwayat Jabatan (${g.riwayatJabatan.length})</div>
          ${renderTabelDokumenTendik(
            ['No', 'Jabatan', 'TMT Jabatan', 'Tgl SK', 'No. SK', 'MK Jabatan'],
            g.riwayatJabatan.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.jabatan || '-')}</td><td>${escHtml(formatTanggalIndo(r.tmtJabatan))}</td><td>${escHtml(formatTanggalIndo(r.tglSk))}</td><td>${escHtml(r.noSk || '-')}</td><td>${escHtml(r.mkTahun || 0)} Thn ${escHtml(r.mkBulan || 0)} Bln</td></tr>`).join('')
          )}
        </div>

        <div class="doc-sec">
          <div class="doc-sec-title">7. Riwayat Mutasi (${g.riwayatMutasi.length})</div>
          ${renderTabelDokumenTendik(
            ['No', 'Unit Asal', 'Unit Baru', 'TMT Mutasi', 'No. SK', 'Pejabat'],
            g.riwayatMutasi.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.unitKerjaAsal || '-')}</td><td>${escHtml(r.unitKerjaBaru || '-')}</td><td>${escHtml(formatTanggalIndo(r.tmtMutasi))}</td><td>${escHtml(r.noSk || '-')}</td><td>${escHtml(r.pejabat || '-')}</td></tr>`).join('')
          )}
        </div>

        <div class="doc-sec">
          <div class="doc-sec-title">8 &amp; 9. Riwayat Prestasi (${g.riwayatPrestasi.length}) &amp; Penghargaan (${g.riwayatPenghargaan.length})</div>
          ${renderTabelDokumenTendik(
            ['No', 'Kategori', 'Tahun', 'Nama', 'Tingkat', 'Juara/Predikat', 'No. Sertifikat'],
            [
              ...g.riwayatPrestasi.map(r => Object.assign({ _kat: 'Prestasi' }, r)),
              ...g.riwayatPenghargaan.map(r => Object.assign({ _kat: 'Penghargaan' }, r))
            ].map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r._kat)}</td><td>${escHtml(r.tahun || '-')}</td><td>${escHtml(r.nama || '-')}</td><td>${escHtml(r.tingkat || '-')}</td><td>${escHtml(r.juara || '-')}</td><td>${escHtml(r.noSertifikat || '-')}</td></tr>`).join('')
          )}
        </div>

        <div class="doc-sec">
          <div class="doc-sec-title">10 &amp; 11. Hasil Karya (${g.riwayatHasilKarya.length}) &amp; Diklat (${g.riwayatDiklat.length})</div>
          ${renderTabelDokumenTendik(
            ['No', 'Nama Hasil Karya', 'Tahun', 'Status Publikasi', 'Tgl Publikasi'],
            g.riwayatHasilKarya.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.nama || '-')}</td><td>${escHtml(r.tahun || '-')}</td><td>${escHtml(r.statusPublikasi || '-')}</td><td>${escHtml(formatTanggalIndo(r.tglPublikasi))}</td></tr>`).join('')
          )}
          <div style="height:6px;"></div>
          ${renderTabelDokumenTendik(
            ['No', 'Nama Diklat / Bimtek', 'JP', 'Tgl Pelaksanaan', 'No. Sertifikat', 'Penyelenggara'],
            g.riwayatDiklat.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.nama || '-')}</td><td>${escHtml(r.lamaJp || '-')}</td><td>${escHtml(formatTanggalIndo(r.tglPelaksanaan))}</td><td>${escHtml(r.noSertifikat || '-')}</td><td>${escHtml(r.penyelenggara || '-')}</td></tr>`).join('')
          )}
        </div>

        <div class="doc-sec">
          <div class="doc-sec-title">12. Data Keluarga (Anak: ${g.dataAnak.length})</div>
          <table class="doc-kv">
            <tr><td class="k">Suami / Istri</td><td class="v">${escHtml(g.namaPasangan || '-')}</td><td class="k">NIP/NIK Pasangan</td><td class="v">${escHtml(g.nipNikPasangan || '-')}</td></tr>
            <tr><td class="k">TTL Pasangan</td><td class="v">${escHtml(g.tempatLahirPasangan || '-')}, ${escHtml(formatTanggalIndo(g.tglLahirPasangan))}</td><td class="k">Pekerjaan / Kawin</td><td class="v">${escHtml(g.pekerjaanPasangan || '-')} (${escHtml(formatTanggalIndo(g.tglPerkawinan))})</td></tr>
            <tr><td class="k">Nama Ayah</td><td class="v">${escHtml(g.namaAyah || '-')} (${escHtml(g.statusAyah || '-')})</td><td class="k">Nama Ibu</td><td class="v">${escHtml(g.namaIbu || '-')} (${escHtml(g.statusIbu || '-')})</td></tr>
          </table>
          ${renderTabelDokumenTendik(
            ['No', 'Nama Anak', 'NIK', 'TTL', 'Status Anak', 'JK', 'Tunjangan', 'Status Sekolah/Kerja'],
            g.dataAnak.map((a, i) => `<tr><td>${i + 1}</td><td>${escHtml(a.nama || '-')}</td><td>${escHtml(a.nik || '-')}</td><td>${escHtml(a.tempatLahir || '-')}, ${escHtml(formatTanggalIndo(a.tglLahir))}</td><td>${escHtml(a.statusAnak || '-')}</td><td>${escHtml(a.jk || '-')}</td><td>${escHtml(a.tunjangan || '-')}</td><td>${escHtml(a.statusSekolah || '-')} / ${escHtml(a.statusBekerja || '-')}</td></tr>`).join('')
          )}
        </div>

        <div class="doc-ttd">
          <div class="doc-ttd-col">
            <div>Mengetahui,</div>
            <div>${escHtml(sek.labelKepalaSekolah)}</div>
            <div class="doc-ttd-sp"></div>
            <div style="font-weight:700;text-decoration:underline;">${escHtml(sek.namaKepalaSekolah || '-')}</div>
            <div>NIP. ${escHtml(sek.nipKepalaSekolah || '-')}</div>
          </div>
          <div class="doc-ttd-col">
            <div>${escHtml(tglCetak)}</div>
            <div>Yang Bersangkutan,</div>
            <div class="doc-ttd-sp"></div>
            <div style="font-weight:700;text-decoration:underline;">${escHtml(g.nama || '-')}</div>
            <div>NIP. ${escHtml(g.nip || '-')}</div>
          </div>
        </div>
      </div>
    `;
    return { css, html };
  }

  async function cetakProfilTendik(docId) {
    const idTarget = docId || currentTendikProfilDocId;
    const g = dataTendikList.find(x => x.id === idTarget);
    if (!g) return;
    const sek = await ambilInfoSekolahUntukCetak();
    const { css, html } = bangunDokumenProfilTendik(g, sek);

    const win = window.open('', '_blank', 'width=960,height=760');
    if (!win) {
      if (global.Swal) global.Swal.fire('Popup Diblokir', 'Izinkan popup browser untuk mencetak profil tendik.', 'warning');
      else alert('Popup diblokir browser.');
      return;
    }
    win.document.open();
    win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Profil Tendik - ${escHtml(g.nama)}</title><style>${css}</style></head><body>${html}</body></html>`);
    win.document.close();
    setTimeout(() => { win.focus(); win.print(); }, 420);
  }

  async function unduhPdfProfilTendik(docId) {
    const idTarget = docId || currentTendikProfilDocId;
    const g = dataTendikList.find(x => x.id === idTarget);
    if (!g) return;

    if (global.Swal) {
      global.Swal.fire({
        title: 'Membuat PDF...',
        text: `Merender dokumen profil ${g.nama}`,
        allowOutsideClick: false,
        didOpen: () => global.Swal.showLoading()
      });
    }

    let host = null;
    try {
      if (typeof global.html2canvas === 'undefined') {
        await loadScriptOnceTendik('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
      }
      if (!((global.jspdf && global.jspdf.jsPDF) || global.jsPDF)) {
        await loadScriptOnceTendik('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      }
      const h2c = global.html2canvas;
      const JsPdfCtor = (global.jspdf && global.jspdf.jsPDF) || global.jsPDF;
      if (!h2c || !JsPdfCtor) throw new Error('Library PDF (html2canvas/jsPDF) gagal dimuat.');

      const sek = await ambilInfoSekolahUntukCetak();
      const { css, html } = bangunDokumenProfilTendik(g, sek);

      host = document.createElement('div');
      host.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px;background:#ffffff;z-index:-1;';
      host.innerHTML = `<style>${css}</style>${html}`;
      document.body.appendChild(host);

      await new Promise(r => setTimeout(r, 260));
      const canvas = await h2c(host, { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false });
      if (!canvas || canvas.width === 0 || canvas.height === 0) throw new Error('Kanvas PDF kosong.');

      const pdf = new JsPdfCtor('p', 'mm', 'a4');
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const usableW = pageW - margin * 2;
      const usableH = pageH - margin * 2;

      const pxPerMm = canvas.width / usableW;
      const slicePxH = Math.floor(usableH * pxPerMm);
      let offsetY = 0;
      let pageIndex = 0;

      while (offsetY < canvas.height) {
        const curH = Math.min(slicePxH, canvas.height - offsetY);
        const pageCanvas = document.createElement('canvas');
        pageCanvas.width = canvas.width;
        pageCanvas.height = curH;
        const ctx = pageCanvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
        ctx.drawImage(canvas, 0, offsetY, canvas.width, curH, 0, 0, canvas.width, curH);

        const imgData = pageCanvas.toDataURL('image/jpeg', 0.94);
        if (pageIndex > 0) pdf.addPage();
        pdf.addImage(imgData, 'JPEG', margin, margin, usableW, curH / pxPerMm);
        offsetY += curH;
        pageIndex++;
      }

      const safeName = str(g.nama || 'Tendik').replace(/[^a-zA-Z0-9_-]+/g, '_');
      pdf.save(`Profil_Tendik_${safeName}.pdf`);
      if (global.Swal) global.Swal.close();
    } catch (err) {
      console.error('[unduhPdfProfilTendik]', err);
      if (global.Swal) global.Swal.fire('Gagal Membuat PDF', (err && err.message) || 'Terjadi kesalahan saat merender PDF.', 'error');
      else alert('Gagal membuat PDF: ' + (err && err.message));
    } finally {
      if (host && host.parentNode) host.parentNode.removeChild(host);
    }
  }

  async function unduhExcelProfilTendik(docId) {
    const idTarget = docId || currentTendikProfilDocId;
    const g = dataTendikList.find(x => x.id === idTarget);
    if (!g) return;

    const bupTxt = (g.bupBulan && g.bupTahun) ? `${g.bupBulan} ${g.bupTahun}` : '-';
    const mkTxt = `${g.mkKeseluruhanTahun || 0} Thn ${g.mkKeseluruhanBulan || 0} Bln`;
    const safeName = str(g.nama || 'Tendik').replace(/[^a-zA-Z0-9_-]+/g, '_');
    const filename = `Profil_Tendik_${safeName}.xlsx`;

    const biodataRows = [
      ['Keterangan', 'Nilai'],
      ['Nama Lengkap', g.nama], ['NIP', g.nip], ['NIK', g.nik], ['NPWP', g.npwp],
      ['NUPTK', g.nuptk], ['No. Seri Karpeg', g.noSeriKarpeg], ['No. Karis/Karsu', g.noKarisKarsu],
      ['Jenis Kelamin', g.jk], ['Tempat Lahir', g.tempatLahir], ['Tanggal Lahir', g.tanggalLahir],
      ['Agama', g.agama], ['Kebangsaan', g.kebangsaan], ['Email', g.email], ['No. HP', g.noHp],
      ['Alamat Lengkap', susunAlamatLengkap(g)],
      ['Status Kepegawaian', g.status], ['Jabatan', g.jabatan], ['Tugas Sebagai', g.tugasSebagai],
      ['Pangkat', g.pangkat], ['Golru', g.golru], ['TMT Pangkat Terakhir', g.tmtPangkat],
      ['TMT Capeg', g.tmtCapeg], ['TMT SK Berkala Terakhir', g.tmtSkBerkala], ['Tahun Sertifikasi', g.tahunSertifikasi],
      ['Digaji Menurut', g.digajiMenurut], ['Gaji Pokok', g.gajiPokok], ['Besar Penghasilan', g.besarPenghasilan],
      ['Tanggungan Keluarga', g.tanggunganKeluarga], ['SK Terakhir', g.skTerakhir],
      ['MK Golongan', `${g.mkGolonganTahun || 0} Thn ${g.mkGolonganBulan || 0} Bln`],
      ['MK CPNS', `${g.mkCpnsTahun || 0} Thn ${g.mkCpnsBulan || 0} Bln`],
      ['MK Keseluruhan', mkTxt], ['BUP (58 Tahun)', bupTxt],
      ['Nama Suami/Istri', g.namaPasangan], ['NIP/NIK Pasangan', g.nipNikPasangan],
      ['TTL Pasangan', `${g.tempatLahirPasangan || ''}, ${g.tglLahirPasangan || ''}`],
      ['Pekerjaan Pasangan', g.pekerjaanPasangan], ['Tgl Perkawinan', g.tglPerkawinan],
      ['Pasangan Ke', g.pasanganKe], ['Penghasilan Pasangan', g.penghasilanPasangan],
      ['Ayah', `${g.namaAyah || '-'} (NIK: ${g.nikAyah || '-'}, ${g.statusAyah || '-'})`],
      ['Ibu', `${g.namaIbu || '-'} (NIK: ${g.nikIbu || '-'}, ${g.statusIbu || '-'})`]
    ];

    const sheetsData = [
      {
        name: '2_Pendidikan',
        headers: ['Tingkat', 'Jurusan', 'Nama Sekolah/PT', 'Thn Mulai', 'Thn Lulus', 'No Ijazah', 'Tempat', 'Pejabat', 'Gelar Depan', 'Gelar Belakang'],
        rows: g.riwayatPendidikan.map(r => [r.tingkat, r.jurusan, r.namaSekolah, r.tahunMulai, r.tahunLulus, r.noIjazah, r.tempat, r.pejabat, r.gelarDepan, r.gelarBelakang])
      },
      {
        name: '3_Kepangkatan',
        headers: ['Skema', 'Gol/Ruang', 'Pangkat', 'TMT Mulai', 'TMT Selesai', 'Gaji Pokok', 'MK Thn', 'MK Bln', 'Pejabat', 'No SK', 'Tgl SK', 'Unit Kerja', 'Keterangan'],
        rows: g.riwayatPekerjaan.map(r => [r.skema, r.golongan, r.pangkat, r.tmtMulai, r.tmtSelesai, r.gajiPokok, r.mkTahun, r.mkBulan, r.pejabat, r.noSk, r.tglSk, r.unitKerja, r.keterangan])
      },
      {
        name: '4_Gaji_Berkala',
        headers: ['Skema', 'Gol/Ruang', 'No SK', 'Tgl SK', 'TMT SK', 'Gaji Pokok', 'MK Thn', 'MK Bln'],
        rows: g.riwayatGajiBerkala.map(r => [r.skema, r.golongan, r.noSk, r.tglSk, r.tmtSk, r.gajiPokok, r.mkTahun, r.mkBulan])
      },
      {
        name: '5_Jabatan',
        headers: ['Jabatan', 'TMT Jabatan', 'Tgl SK', 'No SK', 'MK Thn', 'MK Bln'],
        rows: g.riwayatJabatan.map(r => [r.jabatan, r.tmtJabatan, r.tglSk, r.noSk, r.mkTahun, r.mkBulan])
      },
      {
        name: '6_Mutasi',
        headers: ['Unit Asal', 'Unit Baru', 'TMT Mutasi', 'Tgl SK', 'No SK', 'Pejabat', 'Keterangan'],
        rows: g.riwayatMutasi.map(r => [r.unitKerjaAsal, r.unitKerjaBaru, r.tmtMutasi, r.tglSk, r.noSk, r.pejabat, r.keterangan])
      },
      {
        name: '7_Prestasi',
        headers: ['Tahun', 'Jenis', 'Nama Prestasi', 'Tingkat', 'Juara', 'Tgl Sertifikat', 'No Sertifikat', 'Keterangan'],
        rows: g.riwayatPrestasi.map(r => [r.tahun, r.jenis, r.nama, r.tingkat, r.juara, r.tglSertifikat, r.noSertifikat, r.keterangan])
      },
      {
        name: '8_Penghargaan',
        headers: ['Tahun', 'Jenis', 'Nama Penghargaan', 'Tingkat', 'Juara/Predikat', 'Tgl Sertifikat', 'No Sertifikat', 'Keterangan'],
        rows: g.riwayatPenghargaan.map(r => [r.tahun, r.jenis, r.nama, r.tingkat, r.juara, r.tglSertifikat, r.noSertifikat, r.keterangan])
      },
      {
        name: '9_Hasil_Karya',
        headers: ['Nama Hasil Karya', 'Tahun', 'Status Publikasi', 'Tgl Publikasi'],
        rows: g.riwayatHasilKarya.map(r => [r.nama, r.tahun, r.statusPublikasi, r.tglPublikasi])
      },
      {
        name: '10_Diklat',
        headers: ['Nama Diklat', 'Lama JP', 'Tgl Pelaksanaan', 'No Sertifikat', 'Tgl Sertifikat', 'Penyelenggara', 'Keterangan'],
        rows: g.riwayatDiklat.map(r => [r.nama, r.lamaJp, r.tglPelaksanaan, r.noSertifikat, r.tglSertifikat, r.penyelenggara, r.keterangan])
      },
      {
        name: '11_Data_Anak',
        headers: ['Nama Anak', 'NIK', 'Tempat Lahir', 'Tgl Lahir', 'Status Anak', 'Pasangan Ke', 'JK', 'Tunjangan', 'Status Kawin', 'Status Bekerja', 'Status Sekolah', 'Petugas Pengadilan'],
        rows: g.dataAnak.map(a => [a.nama, a.nik, a.tempatLahir, a.tglLahir, a.statusAnak, a.dariPasanganKe, a.jk, a.tunjangan, a.statusKawin, a.statusBekerja, a.statusSekolah, a.petugasPengadilan])
      }
    ];

    if (global.ExcelJS) {
      try {
        const wb = new global.ExcelJS.Workbook();
        const wsBio = setupExcelSheet(wb, '1_Biodata_Tendik', biodataRows[0], 'FF1E3A8A');
        biodataRows.slice(1).forEach((r, idx) => tambahBarisExcelRapi(wsBio, r, idx));
        sheetsData.forEach(s => {
          const ws = setupExcelSheet(wb, s.name, s.headers, 'FF0F766E');
          s.rows.forEach((r, idx) => tambahBarisExcelRapi(ws, r, idx));
        });
        const buf = await wb.xlsx.writeBuffer();
        const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return;
      } catch (err) {
        console.error('[unduhExcelProfilTendik ExcelJS]', err);
      }
    }

    if (global.XLSX) {
      const wb = global.XLSX.utils.book_new();
      const wsBio = global.XLSX.utils.aoa_to_sheet(biodataRows);
      global.XLSX.utils.book_append_sheet(wb, wsBio, '1_Biodata_Tendik');
      sheetsData.forEach(s => {
        const ws = global.XLSX.utils.aoa_to_sheet([s.headers, ...s.rows]);
        global.XLSX.utils.book_append_sheet(wb, ws, s.name.slice(0, 31));
      });
      global.XLSX.writeFile(wb, filename);
      return;
    }

    alert('Library ExcelJS / SheetJS belum tersedia.');
  }

  // ==========================================================================
  // 11. TEMPLATE EXCEL 11 SHEET (KOSONGAN / ISI DATA) & IMPOR MULTI-SHEET
  // ==========================================================================
  function setupExcelSheet(wb, name, headers, fillArgb) {
    const ws = wb.addWorksheet(name.slice(0, 31));
    const headerRow = ws.addRow(headers);
    headerRow.height = 24;
    headerRow.eachCell(cell => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb || 'FF1E3A8A' } };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
      };
    });
    ws.views = [{ state: 'frozen', ySplit: 1 }];
    applyTextFormatToSheetCols(ws, headers);
    return ws;
  }

  function applyTextFormatToSheetCols(ws, headers) {
    headers.forEach((h, i) => {
      const col = ws.getColumn(i + 1);
      col.width = Math.min(34, Math.max(15, String(h).length + 4));
      if (/nip|nik|npwp|nuptk|hp|sk|ijazah|sertifikat|karpeg|karis|tahun|rt|rw/i.test(String(h))) {
        col.numFmt = '@';
      }
    });
  }

  function tambahBarisExcelRapi(ws, values, rowIndex) {
    const r = ws.addRow(values.map(v => (v === null || v === undefined ? '' : String(v))));
    r.eachCell({ includeEmpty: true }, cell => {
      cell.font = { size: 10, color: { argb: 'FF0F172A' } };
      cell.alignment = { vertical: 'middle', wrapText: false };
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
    return r;
  }

  async function downloadTemplateTendik(mode) {
    if (!global.ExcelJS) {
      if (global.Swal) global.Swal.fire('ExcelJS Belum Siap', 'Library ExcelJS belum termuat pada halaman ini.', 'error');
      else alert('Library ExcelJS belum tersedia.');
      return;
    }

    const withData = (mode === 'isi');
    if (withData && !dataTendikList.length) {
      await loadDataTendik();
    }

    const wb = new global.ExcelJS.Workbook();
    wb.creator = 'SI IPIN Pro v3.4';
    wb.created = new Date();

    const hBio = [
      'Nama Lengkap', 'NIP', 'NIK', 'NPWP', 'NUPTK', 'No Seri Karpeg', 'No Karis Karsu',
      'Jenis Kelamin', 'Tempat Lahir', 'Tanggal Lahir', 'Agama', 'Kebangsaan', 'Email', 'No HP',
      'Dusun', 'RT', 'RW', 'Desa', 'Kecamatan', 'Kabupaten',
      'Status Kepegawaian', 'Jabatan', 'Tugas Sebagai', 'Pangkat', 'Golru',
      'TMT Pangkat Terakhir', 'TMT Capeg', 'TMT SK Berkala Terakhir', 'Tahun Sertifikasi',
      'Digaji Menurut', 'Gaji Pokok', 'Besarnya Penghasilan', 'Tanggungan Keluarga', 'SK Terakhir',
      'MK Golongan Tahun', 'MK Golongan Bulan', 'MK CPNS Tahun', 'MK CPNS Bulan',
      'Nama Pasangan', 'Tempat Lahir Pasangan', 'Tgl Lahir Pasangan', 'NIP NIK Pasangan',
      'Pekerjaan Pasangan', 'Tgl Perkawinan', 'Pasangan Ke', 'Penghasilan Pasangan',
      'NIK Ayah', 'Nama Ayah', 'Tempat Lahir Ayah', 'Tgl Lahir Ayah', 'Status Ayah',
      'NIK Ibu', 'Nama Ibu', 'Tempat Lahir Ibu', 'Tgl Lahir Ibu', 'Status Ibu'
    ];

    const ws1 = setupExcelSheet(wb, '1_Biodata_Kepegawaian', hBio, 'FF1E3A8A');
    const ws2 = setupExcelSheet(wb, '2_Riwayat_Pendidikan', ['NIP', 'NIK', 'Nama Lengkap', 'Tingkat Pendidikan', 'Jurusan', 'Nama Sekolah/PT', 'Tahun Mulai', 'Tahun Lulus', 'No Ijazah', 'Tempat', 'Pejabat Penandatangan', 'Gelar Depan', 'Gelar Belakang'], 'FF0369A1');
    const ws3 = setupExcelSheet(wb, '3_Riwayat_Kepangkatan', ['NIP', 'NIK', 'Nama Lengkap', 'Skema', 'Gol/Ruang', 'Pangkat', 'TMT Gol Mulai', 'TMT Gol Selesai', 'Gaji Pokok', 'MK Tahun', 'MK Bulan', 'Pejabat Mengangkat', 'No SK', 'Tanggal SK', 'Unit Kerja', 'Keterangan'], 'FF4338CA');
    const ws4 = setupExcelSheet(wb, '4_Riwayat_Gaji_Berkala', ['NIP', 'NIK', 'Nama Lengkap', 'Skema', 'Gol/Ruang', 'No SK', 'Tgl SK', 'TMT SK', 'Gaji Pokok', 'MK Tahun', 'MK Bulan'], 'FF047857');
    const ws5 = setupExcelSheet(wb, '5_Riwayat_Jabatan', ['NIP', 'NIK', 'Nama Lengkap', 'Jabatan', 'TMT Jabatan', 'Tanggal SK', 'No SK'], 'FF0F766E');
    const ws6 = setupExcelSheet(wb, '6_Riwayat_Mutasi', ['NIP', 'NIK', 'Nama Lengkap', 'Unit Kerja Asal', 'Unit Kerja Baru', 'TMT Mutasi', 'Tgl SK', 'No SK', 'Pejabat Penandatangan', 'Keterangan'], 'FF0E7490');
    const ws7 = setupExcelSheet(wb, '7_Riwayat_Prestasi', ['NIP', 'NIK', 'Nama Lengkap', 'Tahun', 'Jenis Prestasi', 'Nama Prestasi', 'Tingkat', 'Juara', 'Tanggal Sertifikat', 'No Sertifikat', 'Keterangan'], 'FFB45309');
    const ws8 = setupExcelSheet(wb, '8_Riwayat_Penghargaan', ['NIP', 'NIK', 'Nama Lengkap', 'Tahun', 'Jenis Penghargaan', 'Nama Penghargaan', 'Tingkat', 'Juara/Predikat', 'Tanggal Sertifikat', 'No Sertifikat', 'Keterangan'], 'FFBE123C');
    const ws9 = setupExcelSheet(wb, '9_Riwayat_Hasil_Karya', ['NIP', 'NIK', 'Nama Lengkap', 'Nama Hasil Karya', 'Tahun', 'Status Publikasi', 'Tanggal Publikasi'], 'FF6D28D9');
    const ws10 = setupExcelSheet(wb, '10_Riwayat_Diklat', ['NIP', 'NIK', 'Nama Lengkap', 'Nama Diklat', 'Lama JP', 'Tanggal Pelaksanaan', 'No Sertifikat', 'Tanggal Sertifikat', 'Penyelenggara', 'Keterangan'], 'FF1D4ED8');
    const ws11 = setupExcelSheet(wb, '11_Data_Anak', ['NIP', 'NIK', 'Nama Lengkap', 'Nama Anak', 'NIK Anak', 'Tempat Lahir Anak', 'Tgl Lahir Anak', 'Status Anak', 'Dari Pasangan Ke', 'Jenis Kelamin', 'Tunjangan', 'Status Kawin', 'Status Bekerja', 'Status Sekolah/Kuliah', 'Petugas Pengadilan'], 'FF15803D');

    if (withData) {
      let idx2 = 0, idx3 = 0, idx4 = 0, idx5 = 0, idx6 = 0, idx7 = 0, idx8 = 0, idx9 = 0, idx10 = 0, idx11 = 0;
      dataTendikList.forEach((g, idx) => {
        tambahBarisExcelRapi(ws1, [
          g.nama, g.nip, g.nik, g.npwp, g.nuptk, g.noSeriKarpeg, g.noKarisKarsu,
          g.jk, g.tempatLahir, g.tanggalLahir, g.agama, g.kebangsaan, g.email, g.noHp,
          g.dusun, g.rt, g.rw, g.desa, g.kecamatan, g.kabupaten,
          g.status, g.jabatan, g.tugasSebagai, g.pangkat, g.golru,
          g.tmtPangkat, g.tmtCapeg, g.tmtSkBerkala, g.tahunSertifikasi,
          g.digajiMenurut, g.gajiPokok, g.besarPenghasilan, g.tanggunganKeluarga, g.skTerakhir,
          g.mkGolonganTahun, g.mkGolonganBulan, g.mkCpnsTahun, g.mkCpnsBulan,
          g.namaPasangan, g.tempatLahirPasangan, g.tglLahirPasangan, g.nipNikPasangan,
          g.pekerjaanPasangan, g.tglPerkawinan, g.pasanganKe, g.penghasilanPasangan,
          g.nikAyah, g.namaAyah, g.tempatLahirAyah, g.tglLahirAyah, g.statusAyah,
          g.nikIbu, g.namaIbu, g.tempatLahirIbu, g.tglLahirIbu, g.statusIbu
        ], idx);

        (g.riwayatPendidikan || []).forEach(r => tambahBarisExcelRapi(ws2, [g.nip, g.nik, g.nama, r.tingkat, r.jurusan, r.namaSekolah, r.tahunMulai, r.tahunLulus, r.noIjazah, r.tempat, r.pejabat, r.gelarDepan, r.gelarBelakang], idx2++));
        (g.riwayatPekerjaan || []).forEach(r => tambahBarisExcelRapi(ws3, [g.nip, g.nik, g.nama, r.skema, r.golongan, r.pangkat, r.tmtMulai, r.tmtSelesai, r.gajiPokok, r.mkTahun, r.mkBulan, r.pejabat, r.noSk, r.tglSk, r.unitKerja, r.keterangan], idx3++));
        (g.riwayatGajiBerkala || []).forEach(r => tambahBarisExcelRapi(ws4, [g.nip, g.nik, g.nama, r.skema, r.golongan, r.noSk, r.tglSk, r.tmtSk, r.gajiPokok, r.mkTahun, r.mkBulan], idx4++));
        (g.riwayatJabatan || []).forEach(r => tambahBarisExcelRapi(ws5, [g.nip, g.nik, g.nama, r.jabatan, r.tmtJabatan, r.tglSk, r.noSk], idx5++));
        (g.riwayatMutasi || []).forEach(r => tambahBarisExcelRapi(ws6, [g.nip, g.nik, g.nama, r.unitKerjaAsal, r.unitKerjaBaru, r.tmtMutasi, r.tglSk, r.noSk, r.pejabat, r.keterangan], idx6++));
        (g.riwayatPrestasi || []).forEach(r => tambahBarisExcelRapi(ws7, [g.nip, g.nik, g.nama, r.tahun, r.jenis, r.nama, r.tingkat, r.juara, r.tglSertifikat, r.noSertifikat, r.keterangan], idx7++));
        (g.riwayatPenghargaan || []).forEach(r => tambahBarisExcelRapi(ws8, [g.nip, g.nik, g.nama, r.tahun, r.jenis, r.nama, r.tingkat, r.juara, r.tglSertifikat, r.noSertifikat, r.keterangan], idx8++));
        (g.riwayatHasilKarya || []).forEach(r => tambahBarisExcelRapi(ws9, [g.nip, g.nik, g.nama, r.nama, r.tahun, r.statusPublikasi, r.tglPublikasi], idx9++));
        (g.riwayatDiklat || []).forEach(r => tambahBarisExcelRapi(ws10, [g.nip, g.nik, g.nama, r.nama, r.lamaJp, r.tglPelaksanaan, r.noSertifikat, r.tglSertifikat, r.penyelenggara, r.keterangan], idx10++));
        (g.dataAnak || []).forEach(a => tambahBarisExcelRapi(ws11, [g.nip, g.nik, g.nama, a.nama, a.nik, a.tempatLahir, a.tglLahir, a.statusAnak, a.dariPasanganKe, a.jk, a.tunjangan, a.statusKawin, a.statusBekerja, a.statusSekolah, a.petugasPengadilan], idx11++));
      });
    }

    const buf = await wb.xlsx.writeBuffer();
    const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = withData ? 'Template_Data_Tendik_Terisi_11Sheet.xlsx' : 'Template_Tendik_Kosongan_11Sheet.xlsx';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function createHeaderGetter(headerRow) {
    const map = {};
    headerRow.eachCell((cell, colNumber) => {
      const val = cell.value;
      const raw = (val && typeof val === 'object' && val.text) ? val.text : val;
      const key = normHeader(raw);
      if (key && !map[key]) map[key] = colNumber;
    });
    return (row, aliases) => {
      for (const alias of aliases) {
        const idx = map[normHeader(alias)];
        if (idx) {
          const v = row.getCell(idx).value;
          if (v !== null && v !== undefined && v !== '') {
            if (typeof v === 'object' && v.text) return str(v.text);
            if (typeof v === 'object' && v.result !== undefined) return str(v.result);
            if (v instanceof Date) return parseTanggalISO(v);
            return str(v);
          }
        }
      }
      return '';
    };
  }

  function bukaModalImporTendik() {
    initTendikProUI();
    imporTendikPreviewList = [];
    const inp = document.getElementById('inputFileImporTendik');
    if (inp) inp.value = '';
    const st = document.getElementById('impor-tendik-status');
    if (st) st.innerHTML = '';
    const wrap = document.getElementById('impor-tendik-preview-wrap');
    if (wrap) wrap.classList.add('d-none');
    const opt = document.getElementById('tendik-impor-opt-wrap');
    if (opt) opt.classList.add('d-none');
    const btn = document.getElementById('btnProsesImporTendik');
    if (btn) btn.classList.add('d-none');
    showModalById('modalImporTendikPro');
  }

  function updateTendikTombolImporSummary() {
    const btn = document.getElementById('btnProsesImporTendik');
    if (!btn) return;
    const dipilih = imporTendikPreviewList.filter(r => r.selected);
    const nBaru = dipilih.filter(r => r.status === 'BARU').length;
    const nUbah = dipilih.filter(r => r.status === 'UBAH').length;
    btn.disabled = dipilih.length === 0;
    btn.innerHTML = `<i class="fas fa-database me-1"></i> Terapkan Impor (${nBaru} Baru, ${nUbah} Ubah)`;
  }

  function renderTabelPreviewImporTendik() {
    const tbody = document.getElementById('body-preview-impor-tendik');
    const statusBox = document.getElementById('impor-tendik-status');
    const wrap = document.getElementById('impor-tendik-preview-wrap');
    const opt = document.getElementById('tendik-impor-opt-wrap');
    const btn = document.getElementById('btnProsesImporTendik');
    if (!tbody) return;

    const totalBaru = imporTendikPreviewList.filter(r => r.status === 'BARU').length;
    const totalUbah = imporTendikPreviewList.filter(r => r.status === 'UBAH').length;
    const totalSama = imporTendikPreviewList.filter(r => r.status === 'SAMA').length;

    if (statusBox) {
      statusBox.innerHTML = `
        <div class="alert alert-info py-2 px-3 small mb-2 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span>Terbaca <b>${imporTendikPreviewList.length}</b> tendik dari file Excel.</span>
          <span class="d-flex gap-2">
            <span class="badge badge-impor-baru">Baru: ${totalBaru}</span>
            <span class="badge badge-impor-update">Ubah: ${totalUbah}</span>
            <span class="badge bg-secondary">Sama: ${totalSama}</span>
          </span>
        </div>`;
    }

    tbody.innerHTML = imporTendikPreviewList.map((row, idx) => {
      let badgeHtml = '<span class="badge bg-secondary">SAMA</span>';
      let detailHtml = '<span class="text-muted small">Tidak ada perubahan data.</span>';

      if (row.status === 'BARU') {
        badgeHtml = '<span class="badge badge-impor-baru">BARU</span>';
        detailHtml = `<span class="small text-success">Tambah data baru (${escHtml(row.incoming.status || '-')})</span>`;
      } else if (row.status === 'UBAH') {
        badgeHtml = `<span class="badge badge-impor-update">UBAH (${escHtml(row.matchBy)})</span>`;
        const previewChanges = row.changes.slice(0, 4).map(c =>
          `<div><b>${escHtml(c.label)}:</b> <span class="text-danger text-decoration-line-through">${escHtml(c.from)}</span> &rarr; <span class="text-success fw-semibold">${escHtml(c.to)}</span></div>`
        ).join('');
        const sisa = row.changes.length > 4 ? `<div class="text-muted">+${row.changes.length - 4} perubahan lainnya</div>` : '';
        detailHtml = `<div class="small">${previewChanges}${sisa}</div>`;
      }

      const rowClass = row.status === 'SAMA' ? 'table-light text-muted' : '';
      return `
        <tr class="${rowClass}">
          <td class="text-center">
            <input type="checkbox" class="form-check-input" ${row.selected ? 'checked' : ''} onchange="toggleBarisImporTendik(${idx}, this.checked)">
          </td>
          <td class="text-center">${idx + 1}</td>
          <td>${badgeHtml}</td>
          <td class="fw-semibold">${escHtml(row.incoming.nama || '-')}</td>
          <td class="small font-monospace">${escHtml(row.incoming.nip || '-')}<br><span class="text-muted">${escHtml(row.incoming.nik || '-')}</span></td>
          <td class="small">${escHtml(row.incoming.jabatan || '-')}<br><span class="text-muted">${escHtml(row.incoming.tugasSebagai || '-')}</span></td>
          <td>${detailHtml}</td>
        </tr>`;
    }).join('');

    if (wrap) wrap.classList.remove('d-none');
    if (opt) opt.classList.remove('d-none');
    if (btn) btn.classList.remove('d-none');
    updateTendikTombolImporSummary();
  }

  function recalcPreviewImporTendik() {
    const overwriteEmpty = !!document.getElementById('chkImporTendikOverwriteEmpty')?.checked;
    imporTendikPreviewList = imporTendikPreviewList.map(item => {
      const diff = gabungkanDanHitungPerubahanTendik(item.incoming, item.existing, overwriteEmpty);
      return Object.assign({}, item, {
        merged: diff.merged,
        changes: diff.changes,
        status: diff.status,
        selected: diff.status === 'BARU' || diff.status === 'UBAH'
      });
    });
    renderTabelPreviewImporTendik();
  }

  function toggleBarisImporTendik(idx, checked) {
    if (imporTendikPreviewList[idx]) {
      imporTendikPreviewList[idx].selected = !!checked;
      updateTendikTombolImporSummary();
    }
  }

  function togglePilihSemuaImporTendik(checked) {
    imporTendikPreviewList.forEach(item => { item.selected = !!checked; });
    renderTabelPreviewImporTendik();
  }

  async function handleTendikFileImporSelected(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!global.ExcelJS) { alert('Library ExcelJS belum tersedia.'); return; }

    const statusBox = document.getElementById('impor-tendik-status');
    if (statusBox) statusBox.innerHTML = '<div class="small text-primary"><i class="fas fa-spinner fa-spin me-1"></i> Membaca 11 sheet Excel...</div>';

    try {
      const buf = await file.arrayBuffer();
      const wb = new global.ExcelJS.Workbook();
      await wb.xlsx.load(buf);

      const wsBio = wb.worksheets.find(w => /biodata|identitas|tendik|kepegawaian/i.test(w.name)) || wb.worksheets[0];
      if (!wsBio) throw new Error('Sheet Biodata Tendik tidak ditemukan.');

      const getBio = createHeaderGetter(wsBio.getRow(1));
      const incomingList = [];

      wsBio.eachRow((row, rowNum) => {
        if (rowNum === 1) return;
        const nama = getBio(row, ['Nama Lengkap', 'Nama']);
        if (!nama) return;
        incomingList.push(normalisasiDocTendik({
          nama,
          nip: getBio(row, ['NIP']),
          nik: getBio(row, ['NIK']),
          npwp: getBio(row, ['NPWP']),
          nuptk: getBio(row, ['NUPTK']),
          noSeriKarpeg: getBio(row, ['No Seri Karpeg', 'No. Seri Karpeg', 'Karpeg']),
          noKarisKarsu: getBio(row, ['No Karis Karsu', 'No. Karis / Karsu', 'Karis Karsu']),
          jk: getBio(row, ['Jenis Kelamin', 'JK']),
          tempatLahir: getBio(row, ['Tempat Lahir']),
          tanggalLahir: parseTanggalISO(getBio(row, ['Tanggal Lahir', 'Tgl Lahir'])),
          agama: getBio(row, ['Agama']),
          kebangsaan: getBio(row, ['Kebangsaan']) || 'Indonesia',
          email: getBio(row, ['Email']),
          noHp: getBio(row, ['No HP', 'No. HP', 'No HP / WhatsApp']),
          dusun: getBio(row, ['Dusun']),
          rt: getBio(row, ['RT']),
          rw: getBio(row, ['RW']),
          desa: getBio(row, ['Desa', 'Desa / Kelurahan']),
          kecamatan: getBio(row, ['Kecamatan']),
          kabupaten: getBio(row, ['Kabupaten', 'Kabupaten / Kota']),
          status: getBio(row, ['Status Kepegawaian', 'Status']),
          jabatan: getBio(row, ['Jabatan']),
          tugasSebagai: getBio(row, ['Tugas Sebagai', 'Tugas', 'Jenis Tendik']),
          pangkat: getBio(row, ['Pangkat']),
          golru: getBio(row, ['Golru', 'Golongan', 'Gol/Ruang']),
          tmtPangkat: parseTanggalISO(getBio(row, ['TMT Pangkat Terakhir', 'TMT Pangkat'])),
          tmtCapeg: parseTanggalISO(getBio(row, ['TMT Capeg'])),
          tmtSkBerkala: parseTanggalISO(getBio(row, ['TMT SK Berkala Terakhir', 'TMT SK Berkala'])),
          tahunSertifikasi: getBio(row, ['Tahun Sertifikasi']),
          digajiMenurut: getBio(row, ['Digaji Menurut', 'Digaji Menurut (PP/SK)']),
          gajiPokok: getBio(row, ['Gaji Pokok']),
          besarPenghasilan: getBio(row, ['Besarnya Penghasilan', 'Besar Penghasilan']),
          tanggunganKeluarga: getBio(row, ['Tanggungan Keluarga']),
          skTerakhir: getBio(row, ['SK Terakhir', 'SK Terakhir Yang Dimiliki']),
          mkGolonganTahun: getBio(row, ['MK Golongan Tahun', 'MK Golongan (Tahun)']),
          mkGolonganBulan: getBio(row, ['MK Golongan Bulan', 'MK Golongan (Bulan)']),
          mkCpnsTahun: getBio(row, ['MK CPNS Tahun', 'MK CPNS (Tahun)']),
          mkCpnsBulan: getBio(row, ['MK CPNS Bulan', 'MK CPNS (Bulan)']),
          namaPasangan: getBio(row, ['Nama Pasangan', 'Nama Suami/Istri']),
          tempatLahirPasangan: getBio(row, ['Tempat Lahir Pasangan']),
          tglLahirPasangan: parseTanggalISO(getBio(row, ['Tgl Lahir Pasangan', 'Tanggal Lahir Pasangan'])),
          nipNikPasangan: getBio(row, ['NIP NIK Pasangan', 'NIP/NIK Pasangan']),
          pekerjaanPasangan: getBio(row, ['Pekerjaan Pasangan']),
          tglPerkawinan: parseTanggalISO(getBio(row, ['Tgl Perkawinan', 'Tanggal Perkawinan'])),
          pasanganKe: getBio(row, ['Pasangan Ke', 'Istri/Suami Ke']),
          penghasilanPasangan: getBio(row, ['Penghasilan Pasangan']),
          nikAyah: getBio(row, ['NIK Ayah']),
          namaAyah: getBio(row, ['Nama Ayah']),
          tempatLahirAyah: getBio(row, ['Tempat Lahir Ayah']),
          tglLahirAyah: parseTanggalISO(getBio(row, ['Tgl Lahir Ayah'])),
          statusAyah: getBio(row, ['Status Ayah']),
          nikIbu: getBio(row, ['NIK Ibu']),
          namaIbu: getBio(row, ['Nama Ibu']),
          tempatLahirIbu: getBio(row, ['Tempat Lahir Ibu']),
          tglLahirIbu: parseTanggalISO(getBio(row, ['Tgl Lahir Ibu'])),
          statusIbu: getBio(row, ['Status Ibu'])
        }, ''));
      });

      const maps = buildTendikLookupMaps(incomingList);
      const readChildSheet = (pattern, fieldName, mapper) => {
        const ws = wb.worksheets.find(w => pattern.test(w.name));
        if (!ws) return;
        const getter = createHeaderGetter(ws.getRow(1));
        ws.eachRow((row, rn) => {
          if (rn === 1) return;
          const obj = mapper(getter, row);
          if (!obj || !Object.values(obj).some(Boolean)) return;
          pushToMatchedTendik(
            maps,
            getter(row, ['NIP']),
            getter(row, ['NIK']),
            getter(row, ['Nama Lengkap', 'Nama']),
            fieldName,
            obj
          );
        });
      };

      readChildSheet(/pendidikan/i, 'riwayatPendidikan', (g, r) => ({
        tingkat: g(r, ['Tingkat Pendidikan', 'Tingkat']),
        jurusan: g(r, ['Jurusan']),
        namaSekolah: g(r, ['Nama Sekolah/PT', 'Nama Perguruan Tinggi/Sekolah', 'Nama Sekolah']),
        tahunMulai: g(r, ['Tahun Mulai']),
        tahunLulus: g(r, ['Tahun Lulus']),
        noIjazah: g(r, ['No Ijazah']),
        tempat: g(r, ['Tempat']),
        pejabat: g(r, ['Pejabat Penandatangan', 'Pejabat']),
        gelarDepan: g(r, ['Gelar Depan']),
        gelarBelakang: g(r, ['Gelar Belakang'])
      }));

      readChildSheet(/kepangkatan|pekerjaan/i, 'riwayatPekerjaan', (g, r) => ({
        skema: g(r, ['Skema', 'Kategori']),
        golongan: g(r, ['Gol/Ruang', 'Golongan']),
        pangkat: g(r, ['Pangkat']),
        tmtMulai: parseTanggalISO(g(r, ['TMT Gol Mulai', 'TMT Mulai'])),
        tmtSelesai: parseTanggalISO(g(r, ['TMT Gol Selesai', 'TMT Selesai'])),
        gajiPokok: g(r, ['Gaji Pokok']),
        mkTahun: g(r, ['MK Tahun', 'MK (Thn)']),
        mkBulan: g(r, ['MK Bulan', 'MK (Bln)']),
        pejabat: g(r, ['Pejabat Mengangkat', 'Pejabat yang Mengangkat', 'Pejabat']),
        noSk: g(r, ['No SK']),
        tglSk: parseTanggalISO(g(r, ['Tanggal SK', 'Tgl SK'])),
        unitKerja: g(r, ['Unit Kerja']),
        keterangan: g(r, ['Keterangan'])
      }));

      readChildSheet(/berkala|kgb/i, 'riwayatGajiBerkala', (g, r) => ({
        skema: g(r, ['Skema']),
        golongan: g(r, ['Gol/Ruang', 'Golongan']),
        noSk: g(r, ['No SK']),
        tglSk: parseTanggalISO(g(r, ['Tgl SK', 'Tanggal SK'])),
        tmtSk: parseTanggalISO(g(r, ['TMT SK'])),
        gajiPokok: g(r, ['Gaji Pokok']),
        mkTahun: g(r, ['MK Tahun', 'MK (Thn)']),
        mkBulan: g(r, ['MK Bulan', 'MK (Bln)'])
      }));

      readChildSheet(/jabatan/i, 'riwayatJabatan', (g, r) => ({
        jabatan: g(r, ['Jabatan']),
        tmtJabatan: parseTanggalISO(g(r, ['TMT Jabatan'])),
        tglSk: parseTanggalISO(g(r, ['Tanggal SK', 'Tgl SK'])),
        noSk: g(r, ['No SK'])
      }));

      readChildSheet(/mutasi/i, 'riwayatMutasi', (g, r) => ({
        unitKerjaAsal: g(r, ['Unit Kerja Asal']),
        unitKerjaBaru: g(r, ['Unit Kerja Baru']),
        tmtMutasi: parseTanggalISO(g(r, ['TMT Mutasi'])),
        tglSk: parseTanggalISO(g(r, ['Tgl SK', 'Tanggal SK'])),
        noSk: g(r, ['No SK']),
        pejabat: g(r, ['Pejabat Penandatangan', 'Pejabat Penandatangan SK', 'Pejabat']),
        keterangan: g(r, ['Keterangan'])
      }));

      readChildSheet(/prestasi/i, 'riwayatPrestasi', (g, r) => ({
        tahun: g(r, ['Tahun']),
        jenis: g(r, ['Jenis Prestasi', 'Jenis']),
        nama: g(r, ['Nama Prestasi', 'Nama']),
        tingkat: g(r, ['Tingkat']),
        juara: g(r, ['Juara']),
        tglSertifikat: parseTanggalISO(g(r, ['Tanggal Sertifikat', 'Tgl Sertifikat'])),
        noSertifikat: g(r, ['No Sertifikat']),
        keterangan: g(r, ['Keterangan'])
      }));

      readChildSheet(/penghargaan/i, 'riwayatPenghargaan', (g, r) => ({
        tahun: g(r, ['Tahun']),
        jenis: g(r, ['Jenis Penghargaan', 'Jenis']),
        nama: g(r, ['Nama Penghargaan', 'Nama']),
        tingkat: g(r, ['Tingkat']),
        juara: g(r, ['Juara/Predikat', 'Juara', 'Predikat']),
        tglSertifikat: parseTanggalISO(g(r, ['Tanggal Sertifikat', 'Tgl Sertifikat'])),
        noSertifikat: g(r, ['No Sertifikat']),
        keterangan: g(r, ['Keterangan'])
      }));

      readChildSheet(/karya/i, 'riwayatHasilKarya', (g, r) => ({
        nama: g(r, ['Nama Hasil Karya', 'Nama']),
        tahun: g(r, ['Tahun']),
        statusPublikasi: g(r, ['Status Publikasi']),
        tglPublikasi: parseTanggalISO(g(r, ['Tanggal Publikasi', 'Tgl Publikasi']))
      }));

      readChildSheet(/diklat/i, 'riwayatDiklat', (g, r) => ({
        nama: g(r, ['Nama Diklat', 'Nama Diklat/Seminar/Workshop/Bimtek']),
        lamaJp: g(r, ['Lama JP', 'Lama (JP)']),
        tglPelaksanaan: parseTanggalISO(g(r, ['Tanggal Pelaksanaan', 'Tgl Pelaksanaan'])),
        noSertifikat: g(r, ['No Sertifikat', 'No. Sertifikat']),
        tglSertifikat: parseTanggalISO(g(r, ['Tanggal Sertifikat', 'Tgl Sertifikat'])),
        penyelenggara: g(r, ['Penyelenggara']),
        keterangan: g(r, ['Keterangan'])
      }));

      readChildSheet(/anak/i, 'dataAnak', (g, r) => ({
        nama: g(r, ['Nama Anak']),
        nik: g(r, ['NIK Anak']),
        tempatLahir: g(r, ['Tempat Lahir Anak']),
        tglLahir: parseTanggalISO(g(r, ['Tgl Lahir Anak', 'Tanggal Lahir Anak'])),
        statusAnak: g(r, ['Status Anak']),
        dariPasanganKe: g(r, ['Dari Pasangan Ke', 'Dari Istri/Suami Ke']),
        jk: g(r, ['Jenis Kelamin', 'JK']),
        tunjangan: g(r, ['Tunjangan']),
        statusKawin: g(r, ['Status Kawin']),
        statusBekerja: g(r, ['Status Bekerja']),
        statusSekolah: g(r, ['Status Sekolah/Kuliah', 'Status Sekolah']),
        petugasPengadilan: g(r, ['Petugas Pengadilan', 'Petugas Pengadilan Khusus (aa)'])
      }));

      incomingList.forEach(item => {
        item.riwayatJabatan = hitungUlangMkRiwayatJabatan(item.riwayatJabatan);
      });

      const overwriteEmpty = !!document.getElementById('chkImporTendikOverwriteEmpty')?.checked;
      imporTendikPreviewList = incomingList.map(incoming => {
        const found = cariTendikEksisting(incoming, dataTendikList);
        const existing = found ? found.match : null;
        const diff = gabungkanDanHitungPerubahanTendik(incoming, existing, overwriteEmpty);
        return {
          incoming,
          existing,
          existingId: existing ? existing.id : '',
          matchBy: found ? found.by : '',
          merged: diff.merged,
          changes: diff.changes,
          status: diff.status,
          selected: diff.status === 'BARU' || diff.status === 'UBAH'
        };
      });

      renderTabelPreviewImporTendik();
    } catch (err) {
      console.error('[handleTendikFileImporSelected]', err);
      if (statusBox) statusBox.innerHTML = `<div class="alert alert-danger py-2 px-3 small">Gagal membaca Excel: ${escHtml(err.message || err)}</div>`;
    }
  }

  async function prosesSimpanImporTendikFirestore() {
    const dipilih = imporTendikPreviewList.filter(r => r.selected);
    if (!dipilih.length) return;

    const btn = document.getElementById('btnProsesImporTendik');
    const oldHtml = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Menyimpan...';
    }

    let jmlBaru = 0;
    let jmlUbah = 0;
    try {
      for (const item of dipilih) {
        const payload = bangunPayloadFirestoreTendik(item.merged);
        if (item.existingId) {
          await getCol().doc(item.existingId).set(payload, { merge: true });
          jmlUbah++;
        } else {
          payload.createdAt = new Date().toISOString();
          await getCol().add(payload);
          jmlBaru++;
        }
        await sinkronAkunTendik(payload.nip, payload.nama, item.existing ? item.existing.nip : '');
      }

      await loadDataTendik();
      if (typeof global.refreshProfilSaya === 'function') {
        try { global.refreshProfilSaya(); } catch (_) {}
      }
      hideModalById('modalImporTendikPro');

      const ringkasan = `Impor selesai: ${jmlBaru} data baru ditambahkan, ${jmlUbah} data diperbarui.`;
      if (global.Swal) global.Swal.fire({ icon: 'success', title: 'Impor Selesai!', text: ringkasan });
      else alert(ringkasan);
    } catch (err) {
      console.error('[prosesSimpanImporTendikFirestore]', err);
      if (global.Swal) global.Swal.fire('Gagal Impor', err.message || 'Terjadi kesalahan saat menyimpan impor.', 'error');
      else alert('Gagal impor: ' + (err.message || err));
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = oldHtml;
      }
    }
  }

  // ==========================================================================
  // 12. EKSPOR GLOBAL (100% TERISOLASI, ANTI-BENTROK DENGAN MODUL GURU)
  // ==========================================================================
  global.loadDataTendik = loadDataTendik;
  global.bukaModalTendik = bukaModalTendik;
  global.editTendik = editTendik;
  global.hapusTendik = hapusTendik;
  global.lihatProfilTendik = lihatProfilTendik;
  global.bukaEditDariProfilTendik = bukaEditDariProfilTendik;
  global.cetakProfilTendik = cetakProfilTendik;
  global.unduhPdfProfilTendik = unduhPdfProfilTendik;
  global.unduhExcelProfilTendik = unduhExcelProfilTendik;
  global.simpanDataTendikForm = simpanDataTendikForm;
  global.simpanTabAktifTendik = simpanTabAktifTendik;

  global.downloadTemplateTendik = downloadTemplateTendik;
  global.bukaModalImporTendik = bukaModalImporTendik;
  global.prosesSimpanImporTendikFirestore = prosesSimpanImporTendikFirestore;
  global.recalcPreviewImporTendik = recalcPreviewImporTendik;
  global.toggleBarisImporTendik = toggleBarisImporTendik;
  global.togglePilihSemuaImporTendik = togglePilihSemuaImporTendik;

  global.hapusFotoFormTendik = () => setFotoPreviewTendik('');
  global.hapusKartuDinamisTendik = hapusKartuDinamisTendik;
  global.tambahKartuPendidikanTendik = tambahKartuPendidikanTendik;
  global.tambahKartuPekerjaanTendik = tambahKartuPekerjaanTendik;
  global.tambahKartuKgbTendik = tambahKartuKgbTendik;
  global.tambahKartuJabatanTendik = tambahKartuJabatanTendik;
  global.tambahKartuMutasiTendik = tambahKartuMutasiTendik;
  global.tambahKartuPrestasiTendik = tambahKartuPrestasiTendik;
  global.tambahKartuPenghargaanTendik = tambahKartuPenghargaanTendik;
  global.tambahKartuKaryaTendik = tambahKartuKaryaTendik;
  global.tambahKartuDiklatTendik = tambahKartuDiklatTendik;
  global.tambahKartuAnakTendik = tambahKartuAnakTendik;

  global.onChangeSkemaPekerjaanTendikCard = onChangeSkemaPekerjaanCard;
  global.onChangeGolPekerjaanTendikCard = onChangeGolPekerjaanTendikCard;
  global.onChangeSkemaKgbTendikCard = onChangeSkemaKgbTendikCard;
  global.hitungUlangMkJabatanDiFormTendik = hitungUlangMkJabatanDiForm;
  global.onChangePublikasiKaryaTendik = onChangePublikasiKaryaTendik;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      if (document.getElementById('page-tendik')) initTendikProUI();
    });
  } else {
    if (document.getElementById('page-tendik')) initTendikProUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      if (document.getElementById('page-tendik')) initTendikProUI();
    });
  } else {
    if (document.getElementById('page-tendik')) initTendikProUI();
  }

  // ---> TEMPEL KODE DI BAWAH INI TEPAT DI SINI <---

// ==========================================================================
  // 13. PENGURUTAN DATA TENDIK BERDASARKAN DUK (DAFTAR URUTAN KEPANGKATAN)
  //     Prioritas: Status (PNS > PPPK > THL) -> Golongan Tertinggi ->
  //                TMT Pangkat Terlama -> MK Golongan Terbanyak -> Usia Tertua
  // ==========================================================================
  const SKOR_GOL_PNS_DUK = {};
  GOLONGAN_PNS.forEach((item, idx) => {
    SKOR_GOL_PNS_DUK[item.gol.toUpperCase()] = idx + 1;
  });

  const SKOR_GOL_PPPK_DUK = {};
  GOLONGAN_PPPK.forEach((item, idx) => {
    SKOR_GOL_PPPK_DUK[item.gol.toUpperCase()] = idx + 1;
  });

  function getPrioritasStatusDUK(statusRaw) {
    const up = str(statusRaw).toUpperCase();
    if (!up) return 5;
    if (up.includes('CPNS')) return 2;
    if (up.includes('PNS')) return 1;
    if (up.includes('PPPK') || up.includes('P3K')) return 3;
    if (up.includes('THL') || up.includes('HONOR') || up.includes('PTT') || up.includes('KONTRAK')) return 4;
    return 5;
  }

  function getSkorGolonganDUK(item) {
    let raw = str(item.golru);
    if (!raw && Array.isArray(item.riwayatPekerjaan) && item.riwayatPekerjaan.length) {
      raw = str(item.riwayatPekerjaan[item.riwayatPekerjaan.length - 1].golongan);
    }
    if (!raw) return 0;

    let norm = raw.toUpperCase()
      .replace(/^GOLONGAN\s*/i, '')
      .replace(/^GOL\.?\s*/i, '')
      .replace(/\s+/g, '')
      .replace(/\./g, '/');

    // Konversi format angka arab ke romawi untuk PNS (misal 4/A -> IV/A)
    const mapArabKeRomawi = { '1': 'I', '2': 'II', '3': 'III', '4': 'IV' };
    const mPns = norm.match(/^([1-4]|I{1,3}|IV)\/?([A-E])$/);
    if (mPns) {
      const rom = mapArabKeRomawi[mPns[1]] || mPns[1];
      const keyPns = `${rom}/${mPns[2]}`;
      if (SKOR_GOL_PNS_DUK[keyPns]) return SKOR_GOL_PNS_DUK[keyPns];
    }

    // Cek format romawi PPPK (I s.d. XVII)
    if (SKOR_GOL_PPPK_DUK[norm]) return SKOR_GOL_PPPK_DUK[norm];

    // Cek format angka biasa untuk PPPK / THL (misal 9 -> 9)
    if (/^\d+$/.test(norm)) return parseInt(norm, 10);

    return 0;
  }

  function tanggalIsoKeAngkaDUK(isoRaw) {
    const iso = parseTanggalISO(isoRaw);
    const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return Infinity;
    return parseInt(`${m[1]}${m[2]}${m[3]}`, 10);
  }

  function getTmtDUK(item) {
    // Utama: TMT Pangkat Terakhir; jika kosong (umum pada PPPK/THL), fallback ke TMT Capeg
    const tmtUtama = tanggalIsoKeAngkaDUK(item.tmtPangkat || item.tmtPangkatTerakhir);
    if (tmtUtama !== Infinity) return tmtUtama;
    return tanggalIsoKeAngkaDUK(item.tmtCapeg);
  }

  function getTotalBulanMkDUK(item) {
    const hasMkGol = str(item.mkGolonganTahun) !== '' || str(item.mkGolonganBulan) !== '';
    if (hasMkGol) {
      return (Math.max(0, numInt(item.mkGolonganTahun)) * 12) + Math.max(0, numInt(item.mkGolonganBulan));
    }
    // Fallback ke Masa Kerja Keseluruhan jika MK Golongan belum diisi (PPPK/THL)
    return (Math.max(0, numInt(item.mkKeseluruhanTahun)) * 12) + Math.max(0, numInt(item.mkKeseluruhanBulan));
  }

  function bandingkanDUKTendik(a, b) {
    // 1. Prioritas Status: PNS (1) -> CPNS (2) -> PPPK (3) -> THL (4) -> Lainnya (5)
    const stA = getPrioritasStatusDUK(a.status);
    const stB = getPrioritasStatusDUK(b.status);
    if (stA !== stB) return stA - stB;

    // 2. Golongan Tertinggi Lebih Dulu (contoh: IV/a > III/d, IX > VII)
    const golA = getSkorGolonganDUK(a);
    const golB = getSkorGolonganDUK(b);
    if (golA !== golB) return golB - golA;

    // 3. TMT Pangkat Paling Lama Lebih Dulu (tanggal lebih kecil di atas)
    const tmtA = getTmtDUK(a);
    const tmtB = getTmtDUK(b);
    if (tmtA !== tmtB) return tmtA < tmtB ? -1 : 1;

    // 4. Masa Kerja Golongan Paling Banyak Lebih Dulu
    const mkA = getTotalBulanMkDUK(a);
    const mkB = getTotalBulanMkDUK(b);
    if (mkA !== mkB) return mkB - mkA;

    // 5. Usia Paling Tua Lebih Dulu (tanggal lahir lebih awal di atas)
    const lahirA = tanggalIsoKeAngkaDUK(a.tanggalLahir);
    const lahirB = tanggalIsoKeAngkaDUK(b.tanggalLahir);
    if (lahirA !== lahirB) return lahirA < lahirB ? -1 : 1;

    // 6. Pemecah Terakhir: Abjad Nama (A-Z)
    return str(a.nama).localeCompare(str(b.nama), 'id', { sensitivity: 'base' });
  }

  function urutkanDUKTendik(list) {
    if (!Array.isArray(list)) return [];
    return list.sort(bandingkanDUKTendik);
  }

  function renderUlangTabelTendikDUK() {
    if (!Array.isArray(dataTendikList) || !dataTendikList.length) return;

    urutkanDUKTendik(dataTendikList);
    global.dataTendikCache = dataTendikList;

    if (dtTendik && global.jQuery && global.jQuery.fn.DataTable && global.jQuery.fn.DataTable.isDataTable('#tabelTendik')) {
      dtTendik.destroy();
      dtTendik = null;
    }

    const tbody = document.getElementById('body-tabel-tendik');
    if (tbody) {
      tbody.innerHTML = dataTendikList.map((r, idx) => `
        <tr>
          <td class="text-center fw-bold text-muted">${idx + 1}</td>
          <td>
            <div class="fw-bold text-dark">${escHtml(r.nama || '-')}</div>
          </td>
          <td><span class="font-monospace small">${escHtml(r.nip || '-')}</span></td>
          <td>${escHtml(r.jabatan || '-')}</td>
          <td>${escHtml(r.tugasSebagai || '-')}</td>
          <td>${renderStatusBadge(r.status)}</td>
          <td class="text-center">
            <div class="d-inline-flex gap-1">
              <button type="button" class="tendik-aksi-btn tendik-btn-view" title="Lihat Profil" onclick="lihatProfilTendik('${escHtml(r.id)}')">
                <i class="fas fa-eye"></i>
              </button>
              <button type="button" class="tendik-aksi-btn tendik-btn-edit" title="Edit Data" onclick="editTendik('${escHtml(r.id)}')">
                <i class="fas fa-edit"></i>
              </button>
              <button type="button" class="tendik-aksi-btn tendik-btn-print" title="Cetak A4" onclick="cetakProfilTendik('${escHtml(r.id)}')">
                <i class="fas fa-print"></i>
              </button>
              <button type="button" class="tendik-aksi-btn tendik-btn-del" title="Hapus Data" onclick="hapusTendik('${escHtml(r.id)}')">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `).join('');
    }

    if (global.jQuery && global.jQuery.fn && global.jQuery.fn.DataTable) {
      dtTendik = global.jQuery('#tabelTendik').DataTable({
        pageLength: 25,
        order: [[0, 'asc']],
        language: {
          search: 'Cari Tendik:',
          lengthMenu: 'Tampilkan _MENU_ data',
          info: 'Menampilkan _START_ - _END_ dari _TOTAL_ tendik',
          zeroRecords: 'Data tendik tidak ditemukan',
          paginate: { next: 'Berikutnya', previous: 'Sebelumnya' }
        },
        columnDefs: [{ orderable: false, targets: [6] }]
      });
    }
  }

  const _origLoadDataTendik = loadDataTendik;
  loadDataTendik = async function () {
    const res = await _origLoadDataTendik.apply(this, arguments);
    renderUlangTabelTendikDUK();
    return res;
  };
  global.loadDataTendik = loadDataTendik;
  global.urutkanDUKTendik = urutkanDUKTendik;



})(window);