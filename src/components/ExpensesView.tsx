import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ClassSettings, Expense } from '../types/kas';
import {
  formatPeriode,
  formatRupiah,
  formatTanggal,
  getAvailablePeriods,
} from '../utils/format';
import ConfirmDialog from './ConfirmDialog';

interface ExpensesViewProps {
  settings: ClassSettings;
  expenses: Expense[];
  onOpenNewExpense: () => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (id: string) => void;
}

export default function ExpensesView({
  settings,
  expenses,
  onOpenNewExpense,
  onEditExpense,
  onDeleteExpense,
}: ExpensesViewProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);

  const availablePeriods = useMemo(
    () => getAvailablePeriods([], expenses, settings.periodeAktif),
    [expenses, settings.periodeAktif]
  );

  const totalPengeluaranAll = useMemo(
    () => expenses.reduce((sum, e) => sum + e.nominal, 0),
    [expenses]
  );

  const totalPengeluaranActivePeriod = useMemo(
    () =>
      expenses
        .filter((e) => e.periode === settings.periodeAktif)
        .reduce((sum, e) => sum + e.nominal, 0),
    [expenses, settings.periodeAktif]
  );

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return expenses
      .filter((e) => {
        if (selectedPeriod !== 'ALL' && e.periode !== selectedPeriod) return false;
        if (!q) return true;
        return (
          e.keterangan.toLowerCase().includes(q) ||
          e.kategori.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const dateDiff = b.tanggal.localeCompare(a.tanggal);
        if (dateDiff !== 0) return dateDiff;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [expenses, selectedPeriod, searchQuery]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + e.nominal, 0),
    [filteredExpenses]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Pengeluaran Kas
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Catat setiap pengeluaran kebutuhan kelas dan pantau riwayat penggunaan dana.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewExpense}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-medium text-white hover:bg-blue-900 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Catat Pengeluaran</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-blue-200 bg-[#EFF6FF] p-4">
          <p className="text-xs font-semibold text-blue-900/80">
            Total Pengeluaran Keseluruhan
          </p>
          <p className="mt-2 font-mono text-xl font-bold text-[#0F2744] tabular-nums">
            {formatRupiah(totalPengeluaranAll)}
          </p>
          <p className="mt-1 text-xs text-blue-900/70 tabular-nums">
            {expenses.length} transaksi pengeluaran
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">
            Pengeluaran ({formatPeriode(settings.periodeAktif)})
          </p>
          <p className="mt-2 font-mono text-xl font-bold text-slate-900 tabular-nums">
            {formatRupiah(totalPengeluaranActivePeriod)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Periode aktif saat ini</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">
            Subtotal Sesuai Filter
          </p>
          <p className="mt-2 font-mono text-xl font-bold text-slate-900 tabular-nums">
            {formatRupiah(filteredTotal)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {filteredExpenses.length} catatan ditampilkan
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <label
            htmlFor="exp-filter-period"
            className="text-xs font-medium text-slate-600"
          >
            Periode:
          </label>
          <select
            id="exp-filter-period"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:bg-white focus:outline-none"
          >
            <option value="ALL">Semua Periode</option>
            {availablePeriods.map((per) => (
              <option key={per} value={per}>
                {formatPeriode(per)}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari keterangan atau kategori..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>
      </div>

      {/* Expense Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {filteredExpenses.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              Belum ada catatan pengeluaran untuk filter ini.
            </p>
            <button
              type="button"
              onClick={onOpenNewExpense}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-medium text-white hover:bg-blue-900"
            >
              <Plus className="h-4 w-4" />
              Catat Pengeluaran Baru
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Keterangan Pengeluaran</th>
                  <th className="px-4 py-3 text-right">Nominal</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredExpenses.map((exp) => (
                  <tr
                    key={exp.id}
                    className="hover:bg-[#EFF6FF]/40 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {formatTanggal(exp.tanggal)}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-blue-900 whitespace-nowrap">
                      {exp.kategori}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-800">
                      {exp.keterangan}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm font-semibold text-red-600 tabular-nums whitespace-nowrap">
                      -{formatRupiah(exp.nominal)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditExpense(exp)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-blue-700 transition-colors"
                          title="Edit Pengeluaran"
                          aria-label="Edit Pengeluaran"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingExpense(exp)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-colors"
                          title="Hapus Pengeluaran"
                          aria-label="Hapus Pengeluaran"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingExpense)}
        title="Hapus Catatan Pengeluaran?"
        description={
          deletingExpense
            ? `Pengeluaran "${deletingExpense.keterangan}" sebesar ${formatRupiah(
                deletingExpense.nominal
              )} akan dihapus dan total saldo kas akan otomatis dihitung ulang.`
            : ''
        }
        confirmLabel="Hapus Pengeluaran"
        onConfirm={() => {
          if (deletingExpense) {
            onDeleteExpense(deletingExpense.id);
            setDeletingExpense(null);
          }
        }}
        onCancel={() => setDeletingExpense(null)}
      />
    </div>
  );
}
