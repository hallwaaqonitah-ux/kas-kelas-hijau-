import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Plus,
  Users,
  Wallet,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ClassSettings,
  Expense,
  Member,
  MemberPeriodStatus,
  NavPage,
  Payment,
} from '../types/kas';
import {
  formatPeriode,
  formatPeriodeSingkat,
  formatRupiah,
  formatTanggal,
} from '../utils/format';

interface DashboardViewProps {
  settings: ClassSettings;
  members: Member[];
  payments: Payment[];
  expenses: Expense[];
  memberStatuses: MemberPeriodStatus[];
  onNavigate: (page: NavPage) => void;
  onQuickPay: (memberId?: string, suggestedAmount?: number) => void;
  onQuickExpense: () => void;
}

export default function DashboardView({
  settings,
  members,
  payments,
  expenses,
  memberStatuses,
  onNavigate,
  onQuickPay,
  onQuickExpense,
}: DashboardViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const totalPemasukan = useMemo(
    () => payments.reduce((sum, p) => sum + p.nominal, 0),
    [payments]
  );

  const totalPengeluaran = useMemo(
    () => expenses.reduce((sum, e) => sum + e.nominal, 0),
    [expenses]
  );

  const totalSaldo = totalPemasukan - totalPengeluaran;

  const paidMembersCount = useMemo(
    () => memberStatuses.filter((s) => s.status === 'Lunas').length,
    [memberStatuses]
  );

  const unpaidStatuses = useMemo(
    () =>
      memberStatuses
        .filter((s) => s.status === 'Belum Lunas')
        .sort((a, b) => b.unpaidPeriodsCount - a.unpaidPeriodsCount || b.shortfall - a.shortfall),
    [memberStatuses]
  );

  const unpaidMembersCount = unpaidStatuses.length;
  const completionPct =
    members.length > 0 ? Math.round((paidMembersCount / members.length) * 100) : 0;

  // Monthly cashflow breakdown (last 6 tracked periods ascending)
  const monthlyChartData = useMemo(() => {
    const periodsSet = new Set<string>([settings.periodeAktif]);
    payments.forEach((p) => periodsSet.add(p.periode));
    expenses.forEach((e) => periodsSet.add(e.periode));
    const sorted = Array.from(periodsSet).sort().slice(-6);

    return sorted.map((periode) => {
      const masuk = payments
        .filter((p) => p.periode === periode)
        .reduce((sum, p) => sum + p.nominal, 0);
      const keluar = expenses
        .filter((e) => e.periode === periode)
        .reduce((sum, e) => sum + e.nominal, 0);
      return {
        periode,
        label: formatPeriodeSingkat(periode),
        masuk,
        keluar,
      };
    });
  }, [payments, expenses, settings.periodeAktif]);

  const maxChartVal = useMemo(() => {
    const max = Math.max(
      1,
      ...monthlyChartData.flatMap((d) => [d.masuk, d.keluar])
    );
    return max;
  }, [monthlyChartData]);

  // Combined recent transactions (latest 7)
  const recentTransactions = useMemo(() => {
    const memberMap = new Map(members.map((m) => [m.id, m.nama]));
    const masukItems = payments.map((p) => ({
      id: p.id,
      type: 'masuk' as const,
      tanggal: p.tanggal,
      createdAt: p.createdAt,
      judul: memberMap.get(p.memberId) || 'Anggota Dihapus',
      subjudul: p.keterangan || `Iuran ${formatPeriode(p.periode)}`,
      nominal: p.nominal,
    }));
    const keluarItems = expenses.map((e) => ({
      id: e.id,
      type: 'keluar' as const,
      tanggal: e.tanggal,
      createdAt: e.createdAt,
      judul: e.keterangan,
      subjudul: e.kategori,
      nominal: e.nominal,
    }));

    return [...masukItems, ...keluarItems]
      .sort((a, b) => {
        const dateDiff = b.tanggal.localeCompare(a.tanggal);
        if (dateDiff !== 0) return dateDiff;
        return b.createdAt.localeCompare(a.createdAt);
      })
      .slice(0, 7);
  }, [members, payments, expenses]);

  const handleCopyReminder = async (item: MemberPeriodStatus) => {
    const text = `Halo ${item.member.nama}, pengingat iuran kas Kelas ${settings.namaKelas} periode ${formatPeriode(
      settings.periodeAktif
    )}. Kekurangan kas sebesar ${formatRupiah(
      item.shortfall
    )}. Mohon segera diselesaikan ya. Terima kasih!`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(item.member.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard fallback not critical
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Kas Kelas
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <span>Kelas {settings.namaKelas}</span>
            <span aria-hidden="true">·</span>
            <span>Periode {formatPeriode(settings.periodeAktif)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Iuran {formatRupiah(settings.nominalIuran)}/bln
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onQuickExpense}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <ArrowUpRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span>Catat Pengeluaran</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickPay()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-medium text-white hover:bg-blue-900 transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Catat Pembayaran</span>
          </button>
        </div>
      </div>

      {/* 4-Column KPI Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total Saldo Kas */}
        <div className="rounded-xl border border-blue-200 bg-[#EFF6FF] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-900/80">
              Total Saldo Kas
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/10 text-blue-800">
              <Wallet className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p
            className={`mt-3 font-mono text-2xl font-bold tracking-tight tabular-nums ${
              totalSaldo < 0 ? 'text-red-700' : 'text-[#0F2744]'
            }`}
          >
            {formatRupiah(totalSaldo)}
          </p>
          <p className="mt-1.5 text-xs text-blue-900/70">
            Akumulasi saldo kas aktif saat ini
          </p>
        </div>

        {/* Total Pemasukan */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Total Pemasukan
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {formatRupiah(totalPemasukan)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {payments.length} transaksi iuran masuk
          </p>
        </div>

        {/* Total Pengeluaran */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Total Pengeluaran
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {formatRupiah(totalPengeluaran)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {expenses.length} catatan pengeluaran kas
          </p>
        </div>

        {/* Anggota & Status Bayar */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Anggota & Status ({formatPeriodeSingkat(settings.periodeAktif)})
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
              <Users className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {members.length}{' '}
              <span className="font-sans text-sm font-medium text-slate-500">
                Anggota
              </span>
            </p>
            <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
              {completionPct}%
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs tabular-nums">
            <span className="font-medium text-emerald-700">
              {paidMembersCount} Sudah Bayar
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span
              className={`font-medium ${
                unpaidMembersCount > 0 ? 'text-amber-700' : 'text-slate-500'
              }`}
            >
              {unpaidMembersCount} Belum Bayar
            </span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Chart + Recent Transactions */}
        <div className="space-y-6 lg:col-span-7">
          {/* Monthly Cashflow Overview */}
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Arus Kas Bulanan
                </h2>
                <p className="text-xs text-slate-500">
                  Perbandingan pemasukan iuran dan pengeluaran kas tiap bulan
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#1D4ED8]" />
                  Pemasukan
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#7DD3FC]" />
                  Pengeluaran
                </span>
              </div>
            </div>

            {monthlyChartData.length === 0 ? (
              <div className="flex h-48 items-center justify-center text-sm text-slate-400">
                Belum ada data transaksi bulanan.
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
                {monthlyChartData.map((item) => {
                  const masukHeight = Math.max(
                    item.masuk > 0 ? 8 : 0,
                    Math.round((item.masuk / maxChartVal) * 120)
                  );
                  const keluarHeight = Math.max(
                    item.keluar > 0 ? 8 : 0,
                    Math.round((item.keluar / maxChartVal) * 120)
                  );
                  const isCurrent = item.periode === settings.periodeAktif;

                  return (
                    <div
                      key={item.periode}
                      className={`flex flex-col items-center rounded-lg border p-2.5 ${
                        isCurrent
                          ? 'border-blue-200 bg-[#EFF6FF]/60'
                          : 'border-slate-100 bg-slate-50/50'
                      }`}
                    >
                      <div className="flex h-32 items-end justify-center gap-2 w-full border-b border-slate-200 pb-1.5">
                        <div
                          className="w-5 rounded-t bg-[#1D4ED8] transition-all duration-300"
                          style={{ height: `${masukHeight}px` }}
                          title={`Pemasukan: ${formatRupiah(item.masuk)}`}
                        />
                        <div
                          className="w-5 rounded-t bg-[#7DD3FC] transition-all duration-300"
                          style={{ height: `${keluarHeight}px` }}
                          title={`Pengeluaran: ${formatRupiah(item.keluar)}`}
                        />
                      </div>
                      <span className="mt-2 text-xs font-semibold text-slate-800">
                        {item.label}
                      </span>
                      <span className="mt-0.5 font-mono text-[11px] text-blue-700 tabular-nums">
                        +{Math.round(item.masuk / 1000)}rb
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        -{Math.round(item.keluar / 1000)}rb
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Ringkasan Transaksi Terbaru */}
          <section className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Ringkasan Transaksi Terbaru
                </h2>
                <p className="text-xs text-slate-500">
                  Catatan pemasukan iuran dan pengeluaran kas terkini
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('laporan')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 transition-colors whitespace-nowrap"
              >
                <span>Lihat Laporan</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {recentTransactions.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm text-slate-500">
                  Belum ada transaksi kas yang tercatat.
                </p>
                <button
                  type="button"
                  onClick={() => onQuickPay()}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-900"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Catat Transaksi Pertama
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentTransactions.map((tx) => (
                  <div
                    key={`${tx.type}-${tx.id}`}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          tx.type === 'masuk'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-red-600'
                        }`}
                      >
                        {tx.type === 'masuk' ? (
                          <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {tx.judul}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {tx.subjudul} · {formatTanggal(tx.tanggal)}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p
                        className={`font-mono text-sm font-semibold tabular-nums ${
                          tx.type === 'masuk'
                            ? 'text-emerald-700'
                            : 'text-red-600'
                        }`}
                      >
                        {tx.type === 'masuk' ? '+' : '-'}
                        {formatRupiah(tx.nominal)}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {tx.type === 'masuk' ? 'Pemasukan' : 'Pengeluaran'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Pengingat Pembayaran (Tunggakan) */}
        <div className="lg:col-span-5">
          <section className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Pengingat Pembayaran
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Daftar anggota belum lunas pada {formatPeriode(settings.periodeAktif)}
                </p>
              </div>
              {unpaidMembersCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 border border-amber-200 px-2 py-1 text-xs font-semibold text-amber-800 whitespace-nowrap tabular-nums">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                  {unpaidMembersCount} Menunggak
                </span>
              )}
            </div>

            {members.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm text-slate-500">
                  Belum ada data anggota kelas.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('anggota')}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Tambah Anggota Kelas
                </button>
              </div>
            ) : unpaidStatuses.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <Check className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-900">
                  Semua Anggota Lunas
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Seluruh anggota kelas telah melunasi kas periode{' '}
                  {formatPeriode(settings.periodeAktif)}.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[540px] overflow-y-auto">
                {unpaidStatuses.map((item) => {
                  const hasMultiArrears = item.unpaidPeriodsCount > 1;
                  return (
                    <div
                      key={item.member.id}
                      className="flex flex-col gap-3 px-5 py-4 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {item.member.nama}
                            </p>
                            <span
                              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                                hasMultiArrears
                                  ? 'bg-red-50 text-red-700 border border-red-200'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200'
                              }`}
                            >
                              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                              {hasMultiArrears
                                ? `Tunggakan ${item.unpaidPeriodsCount} Bln`
                                : item.isPartial
                                ? 'Cicilan / Kurang'
                                : 'Tunggakan'}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500 tabular-nums">
                            Absen {item.member.nis || '-'} · Sudah bayar{' '}
                            <span className="font-mono font-medium text-slate-700">
                              {formatRupiah(item.totalPaid)}
                            </span>{' '}
                            / {formatRupiah(item.target)}
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="font-mono text-sm font-bold text-red-600 tabular-nums">
                            -{formatRupiah(item.shortfall)}
                          </p>
                          <p className="text-[11px] text-slate-400">Kekurangan</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyReminder(item)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                        >
                          {copiedId === item.member.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              <span className="text-emerald-700">Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Salin Pengingat</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onQuickPay(item.member.id, item.shortfall)}
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#EFF6FF] border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100 transition-colors"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Catat Bayar</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
