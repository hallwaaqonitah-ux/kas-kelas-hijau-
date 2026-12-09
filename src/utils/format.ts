import { Expense, Member, MemberPeriodStatus, Payment } from '../types/kas';

const NAMA_BULAN = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const NAMA_BULAN_SINGKAT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatRupiah(amount: number): string {
  const isNegative = amount < 0;
  const formatted = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.abs(amount));
  return isNegative ? `-${formatted}` : formatted;
}

export function formatTanggal(dateStr: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = parts[0];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  const monthName = NAMA_BULAN_SINGKAT[monthIdx] || parts[1];
  return `${day} ${monthName} ${year}`;
}

export function formatPeriode(periode: string): string {
  if (!periode || periode === 'ALL') return 'Semua Periode';
  const parts = periode.split('-');
  if (parts.length !== 2) return periode;
  const year = parts[0];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const monthName = NAMA_BULAN[monthIdx] || parts[1];
  return `${monthName} ${year}`;
}

export function formatPeriodeSingkat(periode: string): string {
  const parts = periode.split('-');
  if (parts.length !== 2) return periode;
  const monthIdx = parseInt(parts[1], 10) - 1;
  return `${NAMA_BULAN_SINGKAT[monthIdx] || parts[1]} '${parts[0].slice(2)}`;
}

export function getMemberPeriodStatuses(
  members: Member[],
  payments: Payment[],
  periode: string,
  nominalIuran: number,
  allTrackedPeriods: string[] = []
): MemberPeriodStatus[] {
  return members.map((member) => {
    const paidInPeriod = payments
      .filter((p) => p.memberId === member.id && p.periode === periode)
      .reduce((sum, p) => sum + p.nominal, 0);

    const shortfall = Math.max(0, nominalIuran - paidInPeriod);
    const status = shortfall === 0 ? 'Lunas' : 'Belum Lunas';
    const isPartial = paidInPeriod > 0 && shortfall > 0;

    // Count how many tracked periods up to and including `periode` are unpaid
    const periodsToCheck = allTrackedPeriods.filter((p) => p <= periode);
    let unpaidPeriodsCount = 0;
    if (periodsToCheck.length > 0) {
      for (const per of periodsToCheck) {
        const paidPer = payments
          .filter((p) => p.memberId === member.id && p.periode === per)
          .reduce((sum, p) => sum + p.nominal, 0);
        if (paidPer < nominalIuran) {
          unpaidPeriodsCount += 1;
        }
      }
    } else if (shortfall > 0) {
      unpaidPeriodsCount = 1;
    }

    return {
      member,
      totalPaid: paidInPeriod,
      target: nominalIuran,
      shortfall,
      status,
      isPartial,
      unpaidPeriodsCount,
    };
  });
}

export function getAvailablePeriods(
  payments: Payment[],
  expenses: Expense[],
  activePeriod: string
): string[] {
  const set = new Set<string>();
  set.add(activePeriod);
  payments.forEach((p) => {
    if (p.periode) set.add(p.periode);
  });
  expenses.forEach((e) => {
    if (e.periode) set.add(e.periode);
  });
  return Array.from(set).sort((a, b) => b.localeCompare(a));
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function downloadCSV(filename: string, rows: string[][]): void {
  const escapeCell = (cell: string) => {
    const str = String(cell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' + rows.map((row) => row.map(escapeCell).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
