import { KasDatabase } from '../types/kas';

const STORAGE_KEY = 'kasku_db_v1';

export const EXPENSE_CATEGORIES = [
  'Perlengkapan Kelas',
  'Kebersihan & Kerapian',
  'Kegiatan & Acara',
  'Fotokopi & ATK',
  'Konsumsi Rapat',
  'Sosial & Kesehatan',
  'Lainnya',
];

export function createSeedData(): KasDatabase {
  const members = [
    { id: 'm_01', nama: 'Ahmad Fauzan Pratama', nis: '01', kontak: '0812-3456-7801', createdAt: '2026-10-01T08:00:00Z' },
    { id: 'm_02', nama: 'Aisyah Putri Rahmawati', nis: '02', kontak: '0812-3456-7802', createdAt: '2026-10-01T08:00:00Z' },
    { id: 'm_03', nama: 'Bagas Aditya Nugroho', nis: '03', kontak: '0812-3456-7803', createdAt: '2026-10-01T08:00:00Z' },
    { id: 'm_04', nama: 'Citra Dewi Lestari', nis: '04', kontak: '0812-3456-7804', createdAt: '2026-10-01T08:00:00Z' },
    { id: 'm_05', nama: 'Dimas Rizky Ramadhan', nis: '05', kontak: '0812-3456-7805', createdAt: '2026-10-01T08:00:00Z' },
    { id: 'm_06', nama: 'Fadhila Nurul Hidayah', nis: '06', kontak: '0812-3456-7806', createdAt: '2026-10-01T08:00:00Z' },
    { id: 'm_07', nama: 'Gilang Mahendra Putra', nis: '07', kontak: '0812-3456-7807', createdAt: '2026-10-01T08:00:00Z' },
    { id: 'm_08', nama: 'Hana Salsabila Azzahra', nis: '08', kontak: '0812-3456-7808', createdAt: '2026-10-01T08:00:00Z' },
    { id: 'm_09', nama: 'Ilham Kurniawan', nis: '09', kontak: '0812-3456-7809', createdAt: '2026-10-01T08:00:00Z' },
    { id: 'm_10', nama: 'Keisha Maharani', nis: '10', kontak: '0812-3456-7810', createdAt: '2026-10-01T08:00:00Z' },
    { id: 'm_11', nama: 'Muhammad Naufal Hakim', nis: '11', kontak: '0812-3456-7811', createdAt: '2026-10-01T08:00:00Z' },
    { id: 'm_12', nama: 'Nadia Kusuma Wardani', nis: '12', kontak: '0812-3456-7812', createdAt: '2026-10-01T08:00:00Z' },
    { id: 'm_13', nama: 'Rafi Akbar Wijaya', nis: '13', kontak: '0812-3456-7813', createdAt: '2026-10-01T08:00:00Z' },
    { id: 'm_14', nama: 'Zahra Amelia Putri', nis: '14', kontak: '0812-3456-7814', createdAt: '2026-10-01T08:00:00Z' },
  ];

  // November 2026: 12 paid full, m_05 & m_13 didn't pay (so they have 2 months arrears)
  // December 2026: 10 paid full, m_07 paid partial Rp 10.000, m_05, m_09, m_13 haven't paid
  const payments = [
    // Oktober 2026 (Semua lunas)
    ...members.map((m, idx) => ({
      id: `p_okt_${idx + 1}`,
      memberId: m.id,
      tanggal: `2026-10-${String(Math.min(18, 5 + idx)).padStart(2, '0')}`,
      periode: '2026-10',
      nominal: 20000,
      keterangan: 'Iuran Kas Oktober 2026',
      createdAt: '2026-10-10T08:00:00Z',
    })),
    // November 2026 (m_05 & m_13 belum bayar)
    ...members
      .filter((m) => m.id !== 'm_05' && m.id !== 'm_13')
      .map((m, idx) => ({
        id: `p_nov_${idx + 1}`,
        memberId: m.id,
        tanggal: `2026-11-${String(Math.min(20, 4 + idx)).padStart(2, '0')}`,
        periode: '2026-11',
        nominal: 20000,
        keterangan: 'Iuran Kas November 2026',
        createdAt: '2026-11-10T08:00:00Z',
      })),
    // Desember 2026 (10 lunas, m_07 cicil 10.000, m_05, m_09, m_13 belum bayar)
    ...members
      .filter((m) => !['m_05', 'm_07', 'm_09', 'm_13'].includes(m.id))
      .map((m, idx) => ({
        id: `p_des_${idx + 1}`,
        memberId: m.id,
        tanggal: `2026-12-${String(Math.min(8, 1 + (idx % 8))).padStart(2, '0')}`,
        periode: '2026-12',
        nominal: 20000,
        keterangan: 'Iuran Kas Desember 2026',
        createdAt: '2026-12-05T08:00:00Z',
      })),
    {
      id: 'p_des_partial_7',
      memberId: 'm_07',
      tanggal: '2026-12-06',
      periode: '2026-12',
      nominal: 10000,
      keterangan: 'Cicilan Iuran Kas Desember 2026',
      createdAt: '2026-12-06T09:30:00Z',
    },
  ];

  const expenses = [
    {
      id: 'e_01',
      tanggal: '2026-10-12',
      periode: '2026-10',
      nominal: 45000,
      kategori: 'Perlengkapan Kelas',
      keterangan: 'Pembelian 3 spidol whiteboard & penghapus papan',
      createdAt: '2026-10-12T10:00:00Z',
    },
    {
      id: 'e_02',
      tanggal: '2026-10-22',
      periode: '2026-10',
      nominal: 38000,
      kategori: 'Kebersihan & Kerapian',
      keterangan: 'Sapu kelas, pengki, dan cairan pembersih kaca',
      createdAt: '2026-10-22T11:00:00Z',
    },
    {
      id: 'e_03',
      tanggal: '2026-11-08',
      periode: '2026-11',
      nominal: 65000,
      kategori: 'Fotokopi & ATK',
      keterangan: 'Fotokopi kisi-kisi ujian & kertas folio kelas',
      createdAt: '2026-11-08T13:00:00Z',
    },
    {
      id: 'e_04',
      tanggal: '2026-11-19',
      periode: '2026-11',
      nominal: 85000,
      kategori: 'Sosial & Kesehatan',
      keterangan: 'Buah & bingkisan menjenguk teman kelas sakit',
      createdAt: '2026-11-19T14:00:00Z',
    },
    {
      id: 'e_05',
      tanggal: '2026-12-03',
      periode: '2026-12',
      nominal: 52000,
      kategori: 'Kebersihan & Kerapian',
      keterangan: 'Tisu kotak kelas, hand sanitizer & pewangi ruangan',
      createdAt: '2026-12-03T10:30:00Z',
    },
    {
      id: 'e_06',
      tanggal: '2026-12-07',
      periode: '2026-12',
      nominal: 75000,
      kategori: 'Kegiatan & Acara',
      keterangan: 'Perlengkapan dekorasi & persiapan classmeeting',
      createdAt: '2026-12-07T15:20:00Z',
    },
  ];

  return {
    settings: {
      namaKelas: 'XII IPA 1',
      namaBendahara: 'Halwa Qonitah',
      nominalIuran: 20000,
      periodeAktif: '2026-12',
    },
    members,
    payments,
    expenses,
  };
}

export function loadDatabase(): KasDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as KasDatabase;
    if (!parsed || !parsed.settings || !Array.isArray(parsed.members)) {
      const seed = createSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    if (parsed.settings.namaBendahara === 'Bendahara Kelas') {
      parsed.settings.namaBendahara = 'Halwa Qonitah';
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return createSeedData();
  }
}

export function saveDatabase(db: KasDatabase): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    console.error('Gagal menyimpan data ke penyimpanan lokal:', err);
  }
}

export function createEmptyDatabase(): KasDatabase {
  return {
    settings: {
      namaKelas: 'XII IPA 1',
      namaBendahara: 'Halwa Qonitah',
      nominalIuran: 20000,
      periodeAktif: '2026-12',
    },
    members: [],
    payments: [],
    expenses: [],
  };
}

const AUTH_STORAGE_KEY = 'kasku_manager_auth_v1';

interface StoredCredential {
  salt: string;
  hash: string;
}

async function hashWithSalt(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function hasManagerCredential(): boolean {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as StoredCredential;
    return Boolean(parsed?.salt && parsed?.hash);
  } catch {
    return false;
  }
}

export async function saveManagerCredential(password: string): Promise<void> {
  const randomBytes = new Uint8Array(16);
  window.crypto.getRandomValues(randomBytes);
  const salt = Array.from(randomBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const hash = await hashWithSalt(password, salt);
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ salt, hash }));
}

export async function verifyManagerCredential(password: string): Promise<boolean> {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as StoredCredential;
    if (!parsed?.salt || !parsed?.hash) return false;
    const candidateHash = await hashWithSalt(password, parsed.salt);
    return candidateHash === parsed.hash;
  } catch {
    return false;
  }
}

export function clearManagerCredential(): void {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

