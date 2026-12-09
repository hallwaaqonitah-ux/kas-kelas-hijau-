import { Download, Printer } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ClassSettings, Expense, Member, Payment } from '../types/kas';
import {
  downloadCSV,
  formatPeriode,
  formatRupiah,
  formatTanggal,
  getAvailablePeriods,
} from '../utils/format';

interface ReportsViewProps {
  settings: ClassSettings;
  members: Member[];
  payments: Payment[];
  expenses: Expense[];
  onNotify: (msg: string) => void;
}

export default function ReportsView({
  settings,
  members,
  payments,
  expenses,
  onNotify,
}: ReportsViewProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<string>(settings.periodeAktif);

  const availablePeriods = useMemo(
    () => getAvailablePeriods(payments, expenses, settings.periodeAktif),
    [payments, expenses, settings.periodeAktif]
  );

  const memberMap = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members]
  );

  const reportData = useMemo(() => {
    const isAll = selectedPeriod === 'ALL';

    const periodPayments = (
      isAll ? payments : payments.filter((p) => p.periode === selectedPeriod)
    )
      .slice()
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal));

    const periodExpenses = (
      isAll ? expenses : expenses.filter((e) => e.periode === selectedPeriod)
    )
      .slice()
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal));

    // Saldo awal = all transactions strictly before selectedPeriod
    const saldoAwal = isAll
      ? 0
      : payments
          .filter((p) => p.periode < selectedPeriod)
          .reduce((sum, p) => sum + p.nominal, 0) -
        expenses
          .filter((e) => e.periode < selectedPeriod)
          .reduce((sum, e) => sum + e.nominal, 0);

    const totalPemasukan = periodPayments.reduce((sum, p) => sum + p.nominal, 0);
    const totalPengeluaran = periodExpenses.reduce((sum, e) => sum + e.nominal, 0);
    const selisihPeriode = totalPemasukan - totalPengeluaran;
    const saldoAkhir = saldoAwal + selisihPeriode;

    return {
      isAll,
      periodPayments,
      periodExpenses,
      saldoAwal,
      totalPemasukan,
      totalPengeluaran,
      selisihPeriode,
      saldoAkhir,
    };
  }, [payments, expenses, selectedPeriod]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCSV = () => {
    const labelPeriode = formatPeriode(selectedPeriod);
    const rows: string[][] = [
      ['LAPORAN KEUANGAN KAS KELAS - KASKU'],
      ['Kelas', settings.namaKelas],
      ['Bendahara', settings.namaBendahara],
      ['Periode Laporan', labelPeriode],
      [''],
      ['RINGKASAN SALDO'],
      ...(reportData.isAll
        ? []
        : [['Saldo Awal Periode', String(reportData.saldoAwal)]]),
      ['Total Pemasukan', String(reportData.totalPemasukan)],
      ['Total Pengeluaran', String(reportData.totalPengeluaran)],
      ['Saldo Akhir', String(reportData.saldoAkhir)],
      [''],
      ['RINCIAN PEMASUKAN KAS'],
      ['No', 'Tanggal', 'Nama Anggota', 'Periode Iuran', 'Keterangan', 'Nominal (Rp)'],
      ...reportData.periodPayments.map((p, idx) => [
        String(idx + 1),
        p.tanggal,
        memberMap.get(p.memberId)?.nama || 'Anggota Dihapus',
        formatPeriode(p.periode),
        p.keterangan,
        String(p.nominal),
      ]),
      ['', '', '', '', 'Subtotal Pemasukan', String(reportData.totalPemasukan)],
      [''],
      ['RINCIAN PENGELUARAN KAS'],
      ['No', 'Tanggal', 'Kategori', 'Keterangan', 'Nominal (Rp)'],
      ...reportData.periodExpenses.map((e, idx) => [
        String(idx + 1),
        e.tanggal,
        e.kategori,
        e.keterangan,
        String(e.nominal),
      ]),
      ['', '', '', 'Subtotal Pengeluaran', String(reportData.totalPengeluaran)],
    ];

    const safePeriod =
      selectedPeriod === 'ALL' ? 'Semua_Periode' : selectedPeriod;
    downloadCSV(`Laporan_KasKu_${settings.namaKelas}_${safePeriod}.csv`, rows);
    onNotify(`Laporan periode ${labelPeriode} berhasil diunduh (.csv).`);
  };

  return (
    <div className="space-y-6">
      {/* Screen Header & Action Buttons */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Laporan Keuangan
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Rekapitulasi pemasukan, pengeluaran, dan saldo akhir kas kelas per periode.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <select
            aria-label="Pilih periode laporan"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            {availablePeriods.map((per) => (
              <option key={per} value={per}>
                {formatPeriode(per)}
              </option>
            ))}
            <option value="ALL">Semua Periode</option>
          </select>

          <button
            type="button"
            onClick={handleDownloadCSV}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span>Unduh CSV</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-medium text-white hover:bg-blue-900 transition-colors whitespace-nowrap"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Cetak Laporan</span>
          </button>
        </div>
      </div>

      {/* Print-Only Formal Letterhead */}
      <div className="hidden print:block border-b-2 border-slate-900 pb-4 mb-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              KasKu – Sistem Informasi Kas Kelas
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              Laporan Keuangan Kas Kelas {settings.namaKelas}
            </h1>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p>Periode: {formatPeriode(selectedPeriod)}</p>
            <p>Bendahara: {settings.namaBendahara}</p>
          </div>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div
        className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
          reportData.isAll ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
        }`}
      >
        {!reportData.isAll && (
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">
              Saldo Awal Periode
            </p>
            <p className="mt-2 font-mono text-xl font-bold text-slate-900 tabular-nums">
              {formatRupiah(reportData.saldoAwal)}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Akumulasi sebelum {formatPeriode(selectedPeriod)}
            </p>
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">
            Total Pemasukan ({formatPeriode(selectedPeriod)})
          </p>
          <p className="mt-2 font-mono text-xl font-bold text-emerald-700 tabular-nums">
            +{formatRupiah(reportData.totalPemasukan)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {reportData.periodPayments.length} transaksi masuk
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">
            Total Pengeluaran ({formatPeriode(selectedPeriod)})
          </p>
          <p className="mt-2 font-mono text-xl font-bold text-red-600 tabular-nums">
            -{formatRupiah(reportData.totalPengeluaran)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {reportData.periodExpenses.length} transaksi keluar
          </p>
        </div>

        <div className="rounded-xl border border-blue-200 bg-[#EFF6FF] p-4">
          <p className="text-xs font-semibold text-blue-900/80">
            Saldo Akhir Kas
          </p>
          <p
            className={`mt-2 font-mono text-xl font-bold tabular-nums ${
              reportData.saldoAkhir < 0 ? 'text-red-700' : 'text-[#0F2744]'
            }`}
          >
            {formatRupiah(reportData.saldoAkhir)}
          </p>
          <p className="mt-1 text-xs text-blue-900/70 tabular-nums">
            Selisih periode:{' '}
            {reportData.selisihPeriode >= 0 ? '+' : ''}
            {formatRupiah(reportData.selisihPeriode)}
          </p>
        </div>
      </div>

      {/* Detailed Tables: Pemasukan & Pengeluaran */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 print:grid-cols-1">
        {/* Rincian Pemasukan */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Rincian Pemasukan Kas
            </h2>
            <span className="font-mono text-xs font-bold text-emerald-700 tabular-nums">
              {formatRupiah(reportData.totalPemasukan)}
            </span>
          </div>

          {reportData.periodPayments.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-slate-500">
              Tidak ada pemasukan pada periode {formatPeriode(selectedPeriod)}.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-white text-slate-500">
                    <th className="px-4 py-2.5 font-semibold">Tanggal</th>
                    <th className="px-4 py-2.5 font-semibold">Anggota</th>
                    <th className="px-4 py-2.5 font-semibold">Keterangan</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Nominal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reportData.periodPayments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-2.5 font-mono text-slate-600 tabular-nums whitespace-nowrap">
                        {formatTanggal(p.tanggal)}
                      </td>
                      <td className="px-4 py-2.5 font-medium text-slate-900">
                        {memberMap.get(p.memberId)?.nama || 'Anggota Dihapus'}
                      </td>
                      <td className="px-4 py-2.5 text-slate-500">{p.keterangan}</td>
                      <td className="px-4 py-2.5 text-right font-mono font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                        {formatRupiah(p.nominal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-slate-200 bg-slate-50/80 font-semibold text-slate-900">
                    <td colSpan={3} className="px-4 py-2.5 text-right">
                      Total Pemasukan
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-emerald-700 tabular-nums">
                      {formatRupiah(reportData.totalPemasukan)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>

        {/* Rincian Pengeluaran */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Rincian Pengeluaran Kas
            </h2>
            <span className="font-mono text-xs font-bold text-red-600 tabular-nums">
              {formatRupiah(reportData.totalPengeluaran)}
            </span>
          </div>

          {reportData.periodExpenses.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-slate-500">
              Tidak ada pengeluaran pada periode {formatPeriode(selectedPeriod)}.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-white text-slate-500">
                    <th className="px-4 py-2.5 font-semibold">Tanggal</th>
                    <th className="px-4 py-2.5 font-semibold">Kategori</th>
                    <th className="px-4 py-2.5 font-semibold">Keterangan</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Nominal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reportData.periodExpenses.map((e) => (
                    <tr key={e.id}>
                      <td className="px-4 py-2.5 font-mono text-slate-600 tabular-nums whitespace-nowrap">
                        {formatTanggal(e.tanggal)}
                      </td>
                      <td className="px-4 py-2.5 font-medium text-blue-900 whitespace-nowrap">
                        {e.kategori}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{e.keterangan}</td>
                      <td className="px-4 py-2.5 text-right font-mono font-semibold text-red-600 tabular-nums whitespace-nowrap">
                        {formatRupiah(e.nominal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-slate-200 bg-slate-50/80 font-semibold text-slate-900">
                    <td colSpan={3} className="px-4 py-2.5 text-right">
                      Total Pengeluaran
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-red-600 tabular-nums">
                      {formatRupiah(reportData.totalPengeluaran)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Print-Only Signature Block */}
      <div className="hidden print:grid grid-cols-2 gap-12 pt-10 text-xs text-slate-700">
        <div className="text-center">
          <p>Mengetahui,</p>
          <p className="font-semibold">Ketua Kelas {settings.namaKelas}</p>
          <div className="h-16" />
          <p className="font-semibold underline">_________________________</p>
        </div>
        <div className="text-center">
          <p>Dibuat oleh,</p>
          <p className="font-semibold">Bendahara Kelas</p>
          <div className="h-16" />
          <p className="font-semibold underline">{settings.namaBendahara}</p>
        </div>
      </div>
    </div>
  );
}
