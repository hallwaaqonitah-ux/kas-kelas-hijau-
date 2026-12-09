import { X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { EXPENSE_CATEGORIES } from '../data/storage';
import { Expense } from '../types/kas';

interface ExpenseModalProps {
  open: boolean;
  editingExpense: Expense | null;
  defaultPeriode: string;
  onSave: (data: Omit<Expense, 'id' | 'createdAt'>, existingId?: string) => void;
  onClose: () => void;
}

export default function ExpenseModal({
  open,
  editingExpense,
  defaultPeriode,
  onSave,
  onClose,
}: ExpenseModalProps) {
  const todayStr = new Date().toISOString().slice(0, 10);

  const [tanggal, setTanggal] = useState(todayStr);
  const [nominal, setNominal] = useState('');
  const [kategori, setKategori] = useState(EXPENSE_CATEGORIES[0]);
  const [keterangan, setKeterangan] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingExpense) {
      setTanggal(editingExpense.tanggal);
      setNominal(String(editingExpense.nominal));
      setKategori(editingExpense.kategori);
      setKeterangan(editingExpense.keterangan);
    } else {
      setTanggal(todayStr);
      setNominal('');
      setKategori(EXPENSE_CATEGORIES[0]);
      setKeterangan('');
    }
  }, [open, editingExpense, todayStr]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedNominal = Math.max(0, Number(nominal) || 0);
    if (!tanggal || parsedNominal <= 0 || !keterangan.trim()) return;
    const periode = tanggal.slice(0, 7) || defaultPeriode;
    onSave(
      {
        tanggal,
        periode,
        nominal: parsedNominal,
        kategori,
        keterangan: keterangan.trim(),
      },
      editingExpense?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2
              id="expense-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              {editingExpense ? 'Edit Pengeluaran Kas' : 'Catat Pengeluaran Kas'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Saldo kas akan otomatis berkurang sesuai nominal pengeluaran.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Tutup form pengeluaran"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="exp-date"
                className="block text-xs font-medium text-slate-700"
              >
                Tanggal Pengeluaran
              </label>
              <input
                id="exp-date"
                type="date"
                required
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="exp-nominal"
                className="block text-xs font-medium text-slate-700"
              >
                Nominal (Rp)
              </label>
              <input
                id="exp-nominal"
                type="number"
                min={500}
                step={500}
                required
                placeholder="Contoh: 50000"
                value={nominal}
                onChange={(e) => setNominal(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="exp-kat"
              className="block text-xs font-medium text-slate-700"
            >
              Kategori Pengeluaran
            </label>
            <select
              id="exp-kat"
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="exp-ket"
              className="block text-xs font-medium text-slate-700"
            >
              Keterangan Pengeluaran
            </label>
            <textarea
              id="exp-ket"
              required
              rows={3}
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Contoh: Pembelian spidol papan tulis dan penghapus kelas"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-medium text-white hover:bg-blue-900 transition-colors"
            >
              {editingExpense ? 'Simpan Perubahan' : 'Simpan Pengeluaran'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
