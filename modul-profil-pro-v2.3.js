/**
 * ============================================================================
 * SI IPIN - MODUL PROFIL PRO v2.3 (UNIFIED + SINKRON 2 ARAH PENUH + TEMA TERANG & RAMADHAN)
 * 0. SINKRONISASI 2 ARAH PENUH (ADMIN <-> PROFIL):
 *    - Membaca & menulis format key resmi Modul Admin Guru, Tendik, dan Siswa sekaligus
 *    - Sinkron penuh 42 field Siswa (Identitas, Alamat, Kesehatan, Pendidikan, Ayah, Ibu, Wali, Kegemaran, Prestasi)
 *    - Pilihan dropdown Hobi (27 opsi) & Cita-Cita (37 opsi) Siswa sesuai Lembar Buku Induk Siswa
 *    - Sinkron penuh Pegawai (No. Karis/Karsu, tmtPangkatTerakhir, tmtSkBerkalaTerakhir, nested pasangan, orangTua.ayah/ibu, anak, riwayat lengkap)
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
 * 3. PROFIL GURU & KEPALA SEKOLAH (13 Tab: Identitas + Karis/Karsu, Kepegawaian, Pendidikan, Kepangkatan,
 *    Gaji Berkala, Jabatan + MK Otomatis, Mutasi, Angka Kredit/PAK + Simulasi Kenaikan Pangkat & Jabatan BKN,
 *    Prestasi, Penghargaan, Hasil Karya, Diklat, Keluarga + BUP 60 Thn)
 * 4. PROFIL TENDIK (12 Tab lengkap termasuk Kepangkatan, Gaji Berkala, Jabatan + MK Otomatis, Mutasi + Tugas Sebagai + BUP 58 Thn)
 * 5. PROFIL SISWA (7 Tab lengkap sesuai Template 2 Sheet + Dropdown Hobi & Cita-Cita — TANPA KPS/KIP/PIP/KKS/Bank)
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

  const GOLONGAN_PNS_OPTS = GOLONGAN_PNS.map(x => x.gol);

  // Daftar Hobi & Cita-Cita Siswa sesuai Lembar Buku Induk Siswa (Excel)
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

  // Referensi Resmi BKN — PermenPANRB No. 1 Tahun 2023 & PerBKN No. 3 Tahun 2023 (Angka Kredit Guru)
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
    'TB1': 0.25,
    'TB2': 0.25,
    'TB3': 0.25,
    'TB4': 0.25,
    'Tahunan': 1.0
  };
  const PAK_PERIODE_URUTAN = { TB1: 1, TB2: 2, TB3: 3, TB4: 4, Tahunan: 5 };
  const PAK_GURU_GOL_MAP = {
    'III/a': {
      jabatan: 'Guru Ahli Pertama', koef: 12.5,
      kpTargetGol: 'III/b', kpTargetKum: 50, kpTargetInt: 50,
      kjTargetJab: 'Guru Ahli Muda (III/c)', kjTargetKum: 100, kjTargetInt: 100
    },
    'III/b': {
      jabatan: 'Guru Ahli Pertama', koef: 12.5,
      kpTargetGol: 'III/c', kpTargetKum: 100, kpTargetInt: 50,
      kjTargetJab: 'Guru Ahli Muda (III/c)', kjTargetKum: 100, kjTargetInt: 50
    },
    'III/c': {
      jabatan: 'Guru Ahli Muda', koef: 25,
      kpTargetGol: 'III/d', kpTargetKum: 100, kpTargetInt: 100,
      kjTargetJab: 'Guru Ahli Madya (IV/a)', kjTargetKum: 200, kjTargetInt: 200
    },
    'III/d': {
      jabatan: 'Guru Ahli Muda', koef: 25,
      kpTargetGol: 'IV/a', kpTargetKum: 200, kpTargetInt: 100,
      kjTargetJab: 'Guru Ahli Madya (IV/a)', kjTargetKum: 200, kjTargetInt: 100
    },
    'IV/a': {
      jabatan: 'Guru Ahli Madya', koef: 37.5,
      kpTargetGol: 'IV/b', kpTargetKum: 150, kpTargetInt: 150,
      kjTargetJab: 'Guru Ahli Utama (IV/d)', kjTargetKum: 450, kjTargetInt: 450
    },
    'IV/b': {
      jabatan: 'Guru Ahli Madya', koef: 37.5,
      kpTargetGol: 'IV/c', kpTargetKum: 300, kpTargetInt: 150,
      kjTargetJab: 'Guru Ahli Utama (IV/d)', kjTargetKum: 450, kjTargetInt: 300
    },
    'IV/c': {
      jabatan: 'Guru Ahli Madya', koef: 37.5,
      kpTargetGol: 'IV/d', kpTargetKum: 450, kpTargetInt: 150,
      kjTargetJab: 'Guru Ahli Utama (IV/d)', kjTargetKum: 450, kjTargetInt: 150
    },
    'IV/d': {
      jabatan: 'Guru Ahli Utama', koef: 50,
      kpTargetGol: 'IV/e', kpTargetKum: 200, kpTargetInt: 200,
      kjTargetJab: '', kjTargetKum: 0, kjTargetInt: 0
    },
    'IV/e': {
      jabatan: 'Guru Ahli Utama', koef: 50,
      kpTargetGol: '', kpTargetKum: 0, kpTargetInt: 0,
      kjTargetJab: '', kjTargetKum: 0, kjTargetInt: 0
    }
  };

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
      { key: 'pangkat', label: 'Pangkat', type: 'text', col: 4 },
      { key: 'golru', label: 'Golru', type: 'text', col: 4 },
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

    let noTab = 1;
    const tabs = [
      {
        id: 'identitas', icon: 'fa-id-card', label: `${noTab++}. Identitas & Alamat`,
        type: 'fields', fields: identitasFields
      },
      {
        id: 'kepegawaian', icon: isTendik ? 'fa-user-cog' : 'fa-user-tie', label: `${noTab++}. Kepegawaian & Penggajian`,
        type: 'fields', fields: kepegawaianFields
      },
      {
        id: 'riwayatPendidikan', icon: 'fa-graduation-cap', label: `${noTab++}. Riwayat Pendidikan`,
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
        id: 'riwayatPekerjaan', icon: 'fa-briefcase', label: `${noTab++}. Riwayat Kepangkatan`,
        type: 'array', arrayKey: 'riwayatPekerjaan', sheetName: 'Riwayat_Kepangkatan',
        isPekerjaan: true,
        columns: [
          { key: 'skema', label: 'Skema', type: 'select', options: ['PNS', 'PPPK', 'THL', 'Lainnya'] },
          { key: 'golongan', label: 'Gol / Ruang', type: 'text' },
          { key: 'pangkat', label: 'Pangkat', type: 'text' },
          { key: 'tmtMulai', label: 'TMT Gol Mulai', type: 'date' },
          { key: 'tmtSelesai', label: 'TMT Gol Selesai', type: 'date' },
          { key: 'gajiPokok', label: 'Gaji Pokok', type: 'text' },
          { key: 'mkTahun', label: 'MK (Thn)', type: 'number', minWidth: 82 },
          { key: 'mkBulan', label: 'MK (Bln)', type: 'number', minWidth: 82 },
          { key: 'pejabat', label: 'Pejabat yang Mengangkat', type: 'text' },
          { key: 'noSk', label: 'No SK', type: 'text' },
          { key: 'tglSk', label: 'Tanggal SK', type: 'date' },
          { key: 'unitKerja', label: 'Unit Kerja', type: 'text' },
          { key: 'keterangan', label: 'Keterangan', type: 'text' }
        ]
      },
      {
        id: 'riwayatGajiBerkala', icon: 'fa-money-bill-wave', label: `${noTab++}. Riwayat Gaji Berkala`,
        type: 'array', arrayKey: 'riwayatGajiBerkala', sheetName: 'Riwayat_Gaji_Berkala',
        isBerkala: true,
        columns: [
          { key: 'skema', label: 'Skema', type: 'select', options: ['PNS', 'PPPK', 'THL', 'Lainnya'] },
          { key: 'golongan', label: 'Gol / Ruang', type: 'text' },
          { key: 'noSk', label: 'No SK', type: 'text' },
          { key: 'tglSk', label: 'Tgl SK', type: 'date' },
          { key: 'tmtSk', label: 'TMT SK', type: 'date' },
          { key: 'gajiPokok', label: 'Gaji Pokok', type: 'text' },
          { key: 'mkTahun', label: 'MK (Thn)', type: 'number', minWidth: 82 },
          { key: 'mkBulan', label: 'MK (Bln)', type: 'number', minWidth: 82 }
        ]
      },
      {
        id: 'riwayatJabatan', icon: 'fa-sitemap', label: `${noTab++}. Riwayat Jabatan`,
        type: 'array', arrayKey: 'riwayatJabatan', sheetName: 'Riwayat_Jabatan',
        isJabatan: true,
        columns: [
          { key: 'jabatan', label: 'Jabatan', type: 'text', minWidth: 165 },
          { key: 'tmtJabatan', label: 'TMT Jabatan', type: 'date' },
          { key: 'tglSk', label: 'Tanggal SK', type: 'date' },
          { key: 'noSk', label: 'No SK', type: 'text' },
          { key: 'mkTahun', label: 'MK Jabatan (Thn)', type: 'text', readonlyAuto: true, minWidth: 96 },
          { key: 'mkBulan', label: 'MK Jabatan (Bln)', type: 'text', readonlyAuto: true, minWidth: 96 }
        ]
      },
      {
        id: 'riwayatMutasi', icon: 'fa-exchange-alt', label: `${noTab++}. Riwayat Mutasi`,
        type: 'array', arrayKey: 'riwayatMutasi', sheetName: 'Riwayat_Mutasi',
        columns: [
          { key: 'unitKerjaAsal', label: 'Unit Kerja Asal', type: 'text', minWidth: 155 },
          { key: 'unitKerjaBaru', label: 'Unit Kerja Baru', type: 'text', minWidth: 155 },
          { key: 'tmtMutasi', label: 'TMT Mutasi', type: 'date' },
          { key: 'tglSk', label: 'Tgl SK', type: 'date' },
          { key: 'noSk', label: 'No SK', type: 'text' },
          { key: 'pejabat', label: 'Pejabat Penandatangan SK', type: 'text', minWidth: 155 },
          { key: 'keterangan', label: 'Keterangan', type: 'text' }
        ]
      }
    ];

    if (!isTendik) {
      tabs.push({
        id: 'riwayatPak', icon: 'fa-calculator', label: `${noTab++}. Riwayat Angka Kredit (PAK)`,
        type: 'array', arrayKey: 'riwayatPak', sheetName: 'Riwayat_PAK',
        isPak: true,
        columns: [
          { key: 'golongan', label: 'Golongan (PNS)', type: 'select', options: GOLONGAN_PNS_OPTS, minWidth: 118 },
          { key: 'jabatan', label: 'Jabatan Guru', type: 'text', readonlyAuto: true, minWidth: 150 },
          { key: 'tahunPak', label: 'Tahun PAK', type: 'text', minWidth: 92 },
          { key: 'periodePak', label: 'Periode PAK', type: 'select', options: PERIODE_PAK_OPTS, minWidth: 110 },
          { key: 'predikat', label: 'Predikat', type: 'select', options: PREDIKAT_PAK_OPTS, minWidth: 125 },
          { key: 'nilaiPak', label: 'Nilai PAK', type: 'text', readonlyAuto: true, minWidth: 95 },
          { key: 'totalKumulatif', label: 'Total Kumulatif PAK', type: 'text', minWidth: 118 },
          { key: 'tglPak', label: 'Tgl PAK', type: 'date' },
          { key: 'noSkPak', label: 'No SK PAK', type: 'text' },
          { key: 'keterangan', label: 'Keterangan', type: 'text' }
        ]
      });
    }

    tabs.push(
      {
        id: 'riwayatPrestasi', icon: 'fa-trophy', label: `${noTab++}. Riwayat Prestasi`,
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
        id: 'riwayatPenghargaan', icon: 'fa-award', label: `${noTab++}. Riwayat Penghargaan`,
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
        id: 'riwayatHasilKarya', icon: 'fa-book-open', label: `${noTab++}. Riwayat Hasil Karya`,
        type: 'array', arrayKey: 'riwayatHasilKarya', sheetName: 'Riwayat_Hasil_Karya',
        columns: [
          { key: 'nama', label: 'Nama Hasil Karya', type: 'text' },
          { key: 'tahun', label: 'Tahun', type: 'text' },
          { key: 'statusPublikasi', label: 'Status Publikasi', type: 'select', options: ['Sudah Dipublikasikan', 'Belum Dipublikasikan'] },
          { key: 'tglPublikasi', label: 'Tanggal Publikasi', type: 'date' }
        ]
      },
      {
        id: 'riwayatDiklat', icon: 'fa-certificate', label: `${noTab++}. Riwayat Diklat & Bimtek`,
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
        id: 'keluarga', icon: 'fa-users', label: `${noTab++}. Data Keluarga`,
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
    );
    return tabs;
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
    adminActiveTab: 'pengaturan',
    pakSimMode: 'kumulatif'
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
      tmtTerakhir: formatTglIndo(last.tmtRaw),
      tmtPertama: formatTglIndo(first.tmtRaw),
      mkAktif: hitungSelisihTahunBulan(last.tmt, now),
      mkTotal: hitungSelisihTahunBulan(first.tmt, now)
    };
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
    const g = str(gol);
    return PAK_GURU_GOL_MAP[g] || null;
  }

  function hitungNilaiPakOtomatis(gol, periode, predikat) {
    const info = getInfoPakGolongan(gol);
    if (!info) return '';
    const fPred = PAK_PREDIKAT_FAKTOR[str(predikat)];
    const fPer = PAK_PERIODE_FAKTOR[str(periode)];
    if (!fPred || !fPer) return '';
    return formatAngkaPak(info.koef * fPred * fPer);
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
    if (!info) return { error: `Golongan "${gol || '-'}" belum masuk jenjang Fungsional Guru PNS (III/a s.d. IV/e).` };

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

    // Proyeksi tahunan 5 tahun ke depan (atau s.d. maksimal 8 tahun untuk melihat pencapaian)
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

  function renderPanelRingkasanJabatan(list) {
    const info = hitungRingkasanMkJabatan(list);
    if (!info) {
      return `
        <div id="pp-jab-summary-container" class="pp-jab-summary mt-3">
          <i class="fas fa-info-circle text-primary me-1"></i>
          Isi <strong>TMT Jabatan</strong> secara berurutan (dari jabatan terlama ke terbaru). Kolom <strong>MK Jabatan (Thn/Bln)</strong> otomatis menghitung selisih masa kerja dari TMT riwayat jabatan sebelumnya.
        </div>
      `;
    }
    const aktifTxt = info.mkAktif ? `${info.mkAktif.tahun} Thn ${info.mkAktif.bulan} Bln` : '-';
    const totalTxt = info.mkTotal ? `${info.mkTotal.tahun} Thn ${info.mkTotal.bulan} Bln` : '-';
    return `
      <div id="pp-jab-summary-container" class="pp-jab-summary mt-3">
        <div class="row g-2 align-items-center">
          <div class="col-12 col-md-4">
            <div class="small text-muted">Jabatan Terakhir (${escHtml(info.tmtTerakhir)})</div>
            <div class="fw-bold text-dark">${escHtml(info.jabatanTerakhir)}</div>
          </div>
          <div class="col-6 col-md-4">
            <div class="small text-muted">MK Jabatan Aktif (s.d. Hari Ini)</div>
            <div class="fw-bold text-primary">${escHtml(aktifTxt)}</div>
          </div>
          <div class="col-6 col-md-4">
            <div class="small text-muted">Total MK Jabatan (sejak ${escHtml(info.tmtPertama)})</div>
            <div class="fw-bold text-success">${escHtml(totalTxt)}</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderPanelSimulasiPak(riwayatPak) {
    const sim = hitungSimulasiPakBkn(riwayatPak, state.pakSimMode);
    if (!sim) {
      return `
        <div id="pp-pak-sim-container" class="pp-pak-sim-box mt-3">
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
        <div id="pp-pak-sim-container" class="pp-pak-sim-box mt-3">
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
            <div class="pp-pak-card h-100">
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
          <div class="pp-pak-card h-100">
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
      <div id="pp-pak-sim-container" class="pp-pak-sim-box mt-3">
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
            <button type="button" class="btn ${sim.mode === 'kumulatif' ? 'btn-primary' : 'btn-outline-primary'}" onclick="ubahModeSimulasiPakProfil('kumulatif')">
              Kumulatif Jenjang
            </button>
            <button type="button" class="btn ${sim.mode === 'integrasi' ? 'btn-primary' : 'btn-outline-primary'}" onclick="ubahModeSimulasiPakProfil('integrasi')">
              AK Integrasi (Mulai 0)
            </button>
          </div>
        </div>

        <div class="row g-3 mb-3">
          ${renderKartuTarget('Simulasi Kenaikan Pangkat (KP)', `Golongan ${sim.kpTargetGol || '-'}`, sim.simKp, 'primary')}
          ${renderKartuTarget('Simulasi Kenaikan Jabatan (KJ)', sim.kjTargetJab || 'Jenjang Tertinggi', sim.simKj, 'success')}
        </div>

        <div class="pp-pak-card">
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
      d.pangkat = str(pickFirst(raw, ['pangkat', 'Pangkat']));
      d.golru = str(pickFirst(raw, ['golru', 'golongan', 'gol', 'pangkatGolongan', 'Golru']));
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
        const gol = str(pickFirst(r, ['golongan', 'golru', 'gol']));
        let skema = str(pickFirst(r, ['kategori', 'skema', 'jenis']));
        if (!skema) {
          if (MAP_PANGKAT_PNS[gol]) skema = 'PNS';
          else if (MAP_PANGKAT_PPPK[gol]) skema = 'PPPK';
          else skema = gol ? 'THL' : '';
        }
        let pangkat = str(pickFirst(r, ['pangkat']));
        if (skema === 'PNS' && !pangkat && MAP_PANGKAT_PNS[gol]) pangkat = MAP_PANGKAT_PNS[gol];
        return {
          skema,
          golongan: gol,
          pangkat,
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

      d.riwayatGajiBerkala = pickFirstArray(raw, ['riwayatGajiBerkala', 'riwayatKgb', 'gajiBerkala', 'kgb']).map(r => {
        const gol = str(pickFirst(r, ['golongan', 'gol', 'golru']));
        let skema = str(pickFirst(r, ['skema', 'kategori', 'status']));
        if (!skema) {
          if (MAP_PANGKAT_PNS[gol]) skema = 'PNS';
          else if (MAP_PANGKAT_PPPK[gol]) skema = 'PPPK';
          else if (gol) skema = 'THL';
          else skema = ['PNS', 'PPPK', 'THL'].includes(d.status) ? d.status : '';
        }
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

      d.riwayatJabatan = pickFirstArray(raw, ['riwayatJabatan', 'jabatanRiwayat']).map(r => ({
        jabatan: str(pickFirst(r, ['jabatan', 'namaJabatan'])),
        tmtJabatan: toInputDateValue(pickFirst(r, ['tmtJabatan', 'tmt'])),
        tglSk: toInputDateValue(pickFirst(r, ['tanggalSk', 'tglSk'])),
        noSk: str(pickFirst(r, ['noSk', 'nomorSk'])),
        mkTahun: str(pickFirst(r, ['mkTahun', 'mkJabatanTahun'])),
        mkBulan: str(pickFirst(r, ['mkBulan', 'mkJabatanBulan']))
      }));
      hitungUlangMkRiwayatJabatan(d.riwayatJabatan);

      d.riwayatMutasi = pickFirstArray(raw, ['riwayatMutasi', 'mutasiRiwayat']).map(r => ({
        unitKerjaAsal: str(pickFirst(r, ['unitKerjaAsal', 'unitAsal', 'asal'])),
        unitKerjaBaru: str(pickFirst(r, ['unitKerjaBaru', 'unitBaru', 'tujuan'])),
        tmtMutasi: toInputDateValue(pickFirst(r, ['tmtMutasi', 'tmt'])),
        tglSk: toInputDateValue(pickFirst(r, ['tanggalSk', 'tglSk'])),
        noSk: str(pickFirst(r, ['noSk', 'nomorSk'])),
        pejabat: str(pickFirst(r, ['pejabat', 'pejabatPenandatangan', 'pejabatSk'])),
        keterangan: str(pickFirst(r, ['keterangan', 'ket']))
      }));

      if (roleKey !== 'tendik') {
        d.riwayatPak = pickFirstArray(raw, ['riwayatPak', 'riwayatAngkaKredit', 'pak']).map(r => {
          const gol = str(pickFirst(r, ['golongan', 'golru', 'gol']));
          const infoGol = getInfoPakGolongan(gol);
          const periodePak = str(pickFirst(r, ['periodePak', 'periode']));
          const predikat = str(pickFirst(r, ['predikat', 'predikatKinerja']));
          const nilaiOtomatis = hitungNilaiPakOtomatis(gol, periodePak, predikat);
          return {
            golongan: gol,
            jabatan: infoGol ? infoGol.jabatan : str(pickFirst(r, ['jabatan', 'jabatanGuru'])),
            tahunPak: str(pickFirst(r, ['tahunPak', 'tahun'])),
            periodePak,
            predikat,
            nilaiPak: nilaiOtomatis || str(pickFirst(r, ['nilaiPak', 'angkaKredit', 'nilai'])),
            totalKumulatif: str(pickFirst(r, ['totalKumulatif', 'kumulatifPak', 'totalKumulatifPak'])),
            tglPak: toInputDateValue(pickFirst(r, ['tglPak', 'tanggalPak'])),
            noSkPak: str(pickFirst(r, ['noSkPak', 'noSk', 'nomorSkPak'])),
            keterangan: str(pickFirst(r, ['keterangan', 'ket']))
          };
        });
      }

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
    ['style-profil-pro-v1', 'style-profil-pro-v2', 'style-profil-pro-v21', 'style-profil-pro-v22'].forEach(id => {
      const old = document.getElementById(id);
      if (old) old.remove();
    });
    if (document.getElementById('style-profil-pro-v23')) return;
    const st = document.createElement('style');
    st.id = 'style-profil-pro-v23';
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

      /* Ringkasan MK Jabatan & Simulasi PAK BKN */
      .pp-jab-summary {
        background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
        border: 1px solid #bfdbfe;
        border-radius: 14px;
        padding: 12px 15px;
        font-size: 0.8rem;
      }
      .pp-pak-sim-box {
        background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
        border: 1.5px solid #93c5fd;
        border-radius: 16px;
        padding: 15px 16px;
      }
      .pp-pak-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 13px;
        padding: 12px 14px;
        box-shadow: 0 3px 10px rgba(15,23,42,0.04);
      }
      body.siipin-theme-ramadhan .pp-jab-summary,
      body.siipin-theme-ramadhan .pp-pak-sim-box {
        background: linear-gradient(135deg, #ecfdf5 0%, #f0fdfa 100%);
        border-color: #6ee7b7;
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
          if (f.type === 'select') {
            const opts = (f.options || []).slice();
            if (val && !opts.includes(val)) opts.unshift(val);
            inputHtml = `
              <select class="form-select form-select-sm rounded-3" ${disAttr} onchange="ubahDraftFieldProfil('${f.key}', this.value)">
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

                      const colW = c.minWidth || 120;

                      // Khusus Riwayat Kepangkatan: PNS (dropdown + pangkat otomatis), PPPK (dropdown + pangkat bebas), THL (bebas isi)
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
                        if (skema === 'PNS' || skema === 'PPPK') {
                          const golOpts = skema === 'PPPK' ? GOLONGAN_PPPK : GOLONGAN_PNS;
                          const optList = golOpts.map(g => g.gol);
                          if (cv && !optList.includes(cv)) optList.unshift(cv);
                          return `<td style="min-width:125px;">
                            <select class="form-select form-select-sm" onchange="ubahGolPekerjaanProfil(${rIdx}, this.value)">
                              <option value="">- Pilih Gol -</option>
                              ${optList.map(g => `<option value="${escHtml(g)}" ${cv === g ? 'selected' : ''}>${escHtml(g)}</option>`).join('')}
                            </select>
                          </td>`;
                        }
                      }

                      // Khusus Riwayat Gaji Berkala: Skema PNS/PPPK pakai dropdown Golongan, THL bebas isi
                      if (tab.isBerkala && c.key === 'skema') {
                        return `<td style="min-width:105px;">
                          <select class="form-select form-select-sm" onchange="ubahSkemaBerkalaProfil(${rIdx}, this.value)">
                            <option value="">- Pilih -</option>
                            ${c.options.map(o => `<option value="${escHtml(o)}" ${cv === o ? 'selected' : ''}>${escHtml(o)}</option>`).join('')}
                          </select>
                        </td>`;
                      }
                      if (tab.isBerkala && c.key === 'golongan') {
                        const skema = str(row.skema);
                        if (skema === 'PNS' || skema === 'PPPK') {
                          const golOpts = skema === 'PPPK' ? GOLONGAN_PPPK : GOLONGAN_PNS;
                          const optList = golOpts.map(g => g.gol);
                          if (cv && !optList.includes(cv)) optList.unshift(cv);
                          return `<td style="min-width:125px;">
                            <select class="form-select form-select-sm" onchange="ubahBarisArrayProfil('riwayatGajiBerkala', ${rIdx}, 'golongan', this.value)">
                              <option value="">- Pilih Gol -</option>
                              ${optList.map(g => `<option value="${escHtml(g)}" ${cv === g ? 'selected' : ''}>${escHtml(g)}</option>`).join('')}
                            </select>
                          </td>`;
                        }
                      }

                      // Khusus Riwayat PAK Guru: golongan, periodePak, predikat otomatis isi jabatan & nilaiPak + update simulasi
                      if (tab.isPak && (c.key === 'golongan' || c.key === 'periodePak' || c.key === 'predikat')) {
                        const opts = (c.options || []).slice();
                        if (cv && !opts.includes(cv)) opts.unshift(cv);
                        return `<td style="min-width:${colW}px;">
                          <select class="form-select form-select-sm" onchange="ubahFieldPakOtomatisProfil(${rIdx}, '${c.key}', this.value)">
                            <option value="">- Pilih -</option>
                            ${opts.map(o => `<option value="${escHtml(o)}" ${cv === o ? 'selected' : ''}>${escHtml(o)}</option>`).join('')}
                          </select>
                        </td>`;
                      }

                      if (c.readonlyAuto) {
                        return `<td style="min-width:${colW}px;">
                          <input id="pp-arr-${tab.arrayKey}-${rIdx}-${c.key}" type="text" class="form-control form-control-sm bg-light fw-semibold" value="${escHtml(cv)}" readonly placeholder="Otomatis">
                        </td>`;
                      }

                      if (c.type === 'select') {
                        const opts = (c.options || []).slice();
                        if (cv && !opts.includes(cv)) opts.unshift(cv);
                        return `<td style="min-width:${Math.max(colW, 130)}px;">
                          <select class="form-select form-select-sm" onchange="ubahBarisArrayProfil('${tab.arrayKey}', ${rIdx}, '${c.key}', this.value)">
                            <option value="">- Pilih -</option>
                            ${opts.map(o => `<option value="${escHtml(o)}" ${cv === o ? 'selected' : ''}>${escHtml(o)}</option>`).join('')}
                          </select>
                        </td>`;
                      }
                      return `<td style="min-width:${colW}px;">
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
          ${tab.isJabatan ? renderPanelRingkasanJabatan(list) : ''}
          ${tab.isPak ? renderPanelSimulasiPak(list) : ''}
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

    // Recalculate otomatis MK Keseluruhan & BUP (sinkron juga ke input DOM)
    if (state.user && state.user.roleKey !== 'siswa') {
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
    if (arrayKey === 'riwayatPekerjaan' || arrayKey === 'riwayatGajiBerkala') {
      const stPeg = str(state.draftDoc.status);
      if (['PNS', 'PPPK', 'THL', 'Lainnya'].includes(stPeg)) objBaru.skema = stPeg;
    }
    if (arrayKey === 'riwayatPak') {
      const golDefault = str(state.draftDoc.golru);
      if (getInfoPakGolongan(golDefault)) {
        objBaru.golongan = golDefault;
        objBaru.jabatan = getInfoPakGolongan(golDefault).jabatan;
      }
      objBaru.tahunPak = String(new Date().getFullYear());
      objBaru.periodePak = 'Tahunan';
    }
    state.draftDoc[arrayKey].push(objBaru);
    if (arrayKey === 'riwayatJabatan') hitungUlangMkRiwayatJabatan(state.draftDoc.riwayatJabatan);
    const page = getPageProfilEl();
    if (page) renderHalamanProfilUser(page);
  }

  function refreshPanelRingkasanJabatanLive() {
    const el = document.getElementById('pp-jab-summary-container');
    if (el) {
      const src = state.isEditMode ? state.draftDoc : state.originalDoc;
      el.outerHTML = renderPanelRingkasanJabatan(src.riwayatJabatan);
    }
  }

  function refreshPanelSimulasiPakLive() {
    const el = document.getElementById('pp-pak-sim-container');
    if (el) {
      const src = state.isEditMode ? state.draftDoc : state.originalDoc;
      el.outerHTML = renderPanelSimulasiPak(src.riwayatPak);
    }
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
    if (arrayKey === 'riwayatJabatan' && (colKey === 'tmtJabatan' || colKey === 'jabatan')) {
      hitungUlangMkRiwayatJabatan(state.draftDoc.riwayatJabatan);
      state.draftDoc.riwayatJabatan.forEach((r, i) => {
        const elThn = document.getElementById(`pp-arr-riwayatJabatan-${i}-mkTahun`);
        const elBln = document.getElementById(`pp-arr-riwayatJabatan-${i}-mkBulan`);
        if (elThn) elThn.value = str(r.mkTahun);
        if (elBln) elBln.value = str(r.mkBulan);
      });
      refreshPanelRingkasanJabatanLive();
    }
    if (arrayKey === 'riwayatPak' && (colKey === 'totalKumulatif' || colKey === 'tahunPak')) {
      refreshPanelSimulasiPakLive();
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
    row.golongan = golVal;
    // Pangkat terisi otomatis KHUSUS PNS; untuk PPPK & THL bebas isi
    if (row.skema === 'PNS') {
      row.pangkat = MAP_PANGKAT_PNS[golVal] || '';
    }
    const page = getPageProfilEl();
    if (page) renderHalamanProfilUser(page);
  }

  function ubahSkemaBerkalaProfil(idx, skemaVal) {
    if (!Array.isArray(state.draftDoc.riwayatGajiBerkala) || !state.draftDoc.riwayatGajiBerkala[idx]) return;
    state.draftDoc.riwayatGajiBerkala[idx].skema = skemaVal;
    state.draftDoc.riwayatGajiBerkala[idx].golongan = '';
    const page = getPageProfilEl();
    if (page) renderHalamanProfilUser(page);
  }

  function ubahFieldPakOtomatisProfil(idx, colKey, val) {
    if (!Array.isArray(state.draftDoc.riwayatPak) || !state.draftDoc.riwayatPak[idx]) return;
    const row = state.draftDoc.riwayatPak[idx];
    row[colKey] = val;
    const infoGol = getInfoPakGolongan(row.golongan);
    row.jabatan = infoGol ? infoGol.jabatan : '';
    row.nilaiPak = hitungNilaiPakOtomatis(row.golongan, row.periodePak, row.predikat);
    const page = getPageProfilEl();
    if (page) renderHalamanProfilUser(page);
  }

  function ubahModeSimulasiPakProfil(mode) {
    state.pakSimMode = (mode === 'integrasi') ? 'integrasi' : 'kumulatif';
    refreshPanelSimulasiPakLive();
  }

  function hapusBarisArrayProfil(arrayKey, idx) {
    if (!Array.isArray(state.draftDoc[arrayKey])) return;
    state.draftDoc[arrayKey].splice(idx, 1);
    if (arrayKey === 'riwayatJabatan') hitungUlangMkRiwayatJabatan(state.draftDoc.riwayatJabatan);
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

    if ('noKarisKarsu' in out) {
      out.noKarisKarsu = str(out.noKarisKarsu);
      out.karisKarsu = out.noKarisKarsu;
    }

    if (Array.isArray(out.riwayatPekerjaan)) {
      out.riwayatPekerjaan = out.riwayatPekerjaan.map(r => {
        const kat = str(r.kategori || r.skema);
        const pjb = str(r.pejabatMengangkat || r.pejabat);
        const tSk = str(r.tanggalSk || r.tglSk);
        const gol = str(r.golongan);
        const pkt = (kat === 'PNS' && !str(r.pangkat) && MAP_PANGKAT_PNS[gol]) ? MAP_PANGKAT_PNS[gol] : str(r.pangkat);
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
    }

    if (Array.isArray(out.riwayatGajiBerkala)) {
      out.riwayatGajiBerkala = out.riwayatGajiBerkala.map(r => {
        const gol = str(r.golongan || r.gol || r.golru);
        const tSk = str(r.tanggalSk || r.tglSk);
        const tmt = str(r.tmtSk || r.tmt);
        return {
          skema: str(r.skema || r.kategori),
          golongan: gol,
          gol: gol,
          noSk: str(r.noSk),
          tanggalSk: tSk,
          tglSk: tSk,
          tmtSk: tmt,
          gajiPokok: str(r.gajiPokok),
          mkTahun: str(r.mkTahun),
          mkBulan: str(r.mkBulan)
        };
      });
    }

    if (Array.isArray(out.riwayatJabatan)) {
      const jabList = out.riwayatJabatan.map(r => {
        const tSk = str(r.tanggalSk || r.tglSk);
        return {
          jabatan: str(r.jabatan),
          tmtJabatan: str(r.tmtJabatan),
          tanggalSk: tSk,
          tglSk: tSk,
          noSk: str(r.noSk),
          mkTahun: str(r.mkTahun),
          mkBulan: str(r.mkBulan)
        };
      });
      hitungUlangMkRiwayatJabatan(jabList);
      out.riwayatJabatan = jabList;
    }

    if (Array.isArray(out.riwayatMutasi)) {
      out.riwayatMutasi = out.riwayatMutasi.map(r => {
        const tSk = str(r.tanggalSk || r.tglSk);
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
    }

    if (Array.isArray(out.riwayatPak)) {
      out.riwayatPak = out.riwayatPak.map(r => {
        const gol = str(r.golongan);
        const infoGol = getInfoPakGolongan(gol);
        const periodePak = str(r.periodePak);
        const predikat = str(r.predikat);
        const nilaiOtomatis = hitungNilaiPakOtomatis(gol, periodePak, predikat);
        const tPak = str(r.tanggalPak || r.tglPak);
        return {
          golongan: gol,
          jabatan: infoGol ? infoGol.jabatan : str(r.jabatan),
          tahunPak: str(r.tahunPak),
          periodePak,
          predikat,
          nilaiPak: nilaiOtomatis || str(r.nilaiPak),
          totalKumulatif: str(r.totalKumulatif),
          tanggalPak: tPak,
          tglPak: tPak,
          noSkPak: str(r.noSkPak),
          keterangan: str(r.keterangan)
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
          if (tab.isJabatan) {
            const jInfo = hitungRingkasanMkJabatan(arr);
            if (jInfo) {
              part += `<div style="font-size:9px;color:#334155;margin:-3px 0 6px;"><strong>Ringkasan MK Jabatan:</strong> Aktif (${escHtml(jInfo.jabatanTerakhir)}): ${jInfo.mkAktif ? `${jInfo.mkAktif.tahun} Thn ${jInfo.mkAktif.bulan} Bln` : '-'} &bull; Total sejak ${escHtml(jInfo.tmtPertama)}: ${jInfo.mkTotal ? `${jInfo.mkTotal.tahun} Thn ${jInfo.mkTotal.bulan} Bln` : '-'}</div>`;
            }
          }
          if (tab.isPak) {
            const simPrint = hitungSimulasiPakBkn(arr, state.pakSimMode);
            if (simPrint && !simPrint.error) {
              const kpTxt = simPrint.simKp
                ? `Ke Gol. ${simPrint.kpTargetGol} (Target ${formatAngkaPak(simPrint.simKp.targetAk)} AK, ${simPrint.simKp.memenuhi ? 'Memenuhi' : `Kurang ${formatAngkaPak(simPrint.simKp.kurang)} AK`} | Baik: ${simPrint.simKp.skenario[1].estimasiTahun})`
                : 'Pangkat Puncak';
              const kjTxt = simPrint.simKj
                ? `Ke ${simPrint.kjTargetJab} (Target ${formatAngkaPak(simPrint.simKj.targetAk)} AK, ${simPrint.simKj.memenuhi ? 'Memenuhi' : `Kurang ${formatAngkaPak(simPrint.simKj.kurang)} AK`} | Baik: ${simPrint.simKj.skenario[1].estimasiTahun})`
                : 'Jenjang Puncak';
              part += `<div style="font-size:9px;background:#f8fafc;border:1px solid #cbd5e1;padding:4px 7px;margin:-3px 0 6px;"><strong>Simulasi BKN (${simPrint.mode === 'integrasi' ? 'AK Integrasi' : 'Kumulatif Jenjang'}, Dasar ${escHtml(String(simPrint.tahunDasar))} — ${escHtml(formatAngkaPak(simPrint.kumulatif))} AK):</strong><br>&bull; Kenaikan Pangkat: ${escHtml(kpTxt)}<br>&bull; Kenaikan Jabatan: ${escHtml(kjTxt)}</div>`;
            }
          }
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
        if (tab.isPak) {
          const simXl = hitungSimulasiPakBkn(arr, state.pakSimMode);
          if (simXl && !simXl.error) {
            arrAoa.push([]);
            arrAoa.push([`SIMULASI KENAIKAN PANGKAT & JABATAN BKN (${simXl.mode === 'integrasi' ? 'MODE AK INTEGRASI' : 'MODE KUMULATIF JENJANG'})`]);
            arrAoa.push(['Dasar PAK Terakhir', `Tahun ${simXl.tahunDasar} (${simXl.periodeDasar})`, 'Golongan / Jabatan', `${simXl.golongan} — ${simXl.jabatan}`, 'Total Kumulatif', formatAngkaPak(simXl.kumulatif)]);
            if (simXl.simKp) {
              arrAoa.push(['Kenaikan Pangkat', `Target Gol ${simXl.kpTargetGol}: ${formatAngkaPak(simXl.simKp.targetAk)} AK`, 'Kekurangan AK', formatAngkaPak(simXl.simKp.kurang), 'Estimasi (Baik)', simXl.simKp.skenario[1].estimasiTahun]);
            }
            if (simXl.simKj) {
              arrAoa.push(['Kenaikan Jabatan', `Target ${simXl.kjTargetJab}: ${formatAngkaPak(simXl.simKj.targetAk)} AK`, 'Kekurangan AK', formatAngkaPak(simXl.simKj.kurang), 'Estimasi (Baik)', simXl.simKj.skenario[1].estimasiTahun]);
            }
          }
        }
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
  global.ubahSkemaBerkalaProfil = ubahSkemaBerkalaProfil;
  global.ubahFieldPakOtomatisProfil = ubahFieldPakOtomatisProfil;
  global.ubahModeSimulasiPakProfil = ubahModeSimulasiPakProfil;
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
