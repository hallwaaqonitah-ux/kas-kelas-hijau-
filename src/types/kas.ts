export type NavPage =
  | 'dashboard'
  | 'anggota'
  | 'pembayaran'
  | 'pengeluaran'
  | 'laporan';

export interface ClassSettings {
  namaKelas: string;
  namaBendahara: string;
  nominalIuran: number;
  periodeAktif: string; // YYYY-MM
}

export interface Member {
  id: string;
  nama: string;
  nis: string;
  kontak: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  memberId: string;
  tanggal: string; // YYYY-MM-DD
  periode: string; // YYYY-MM
  nominal: number;
  keterangan: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  tanggal: string; // YYYY-MM-DD
  periode: string; // YYYY-MM
  nominal: number;
  kategori: string;
  keterangan: string;
  createdAt: string;
}

export interface KasDatabase {
  settings: ClassSettings;
  members: Member[];
  payments: Payment[];
  expenses: Expense[];
}

export interface MemberPeriodStatus {
  member: Member;
  totalPaid: number;
  target: number;
  shortfall: number;
  status: 'Lunas' | 'Belum Lunas';
  isPartial: boolean;
  unpaidPeriodsCount: number;
}
