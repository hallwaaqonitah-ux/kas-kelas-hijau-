import { X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { ClassSettings, Member, Payment } from '../types/kas';
import { formatPeriode, formatRupiah } from '../utils/format';

interface PaymentModalProps {
  open: boolean;
  editingPayment: Payment | null;
  initialMemberId?: string;
  initialAmount?: number;
  members: Member[];
  payments: Payment[];
  settings: ClassSettings;
  onSave: (data: Omit<Payment, 'id' | 'createdAt'>, existingId?: string) => void;
  onClose: () => void;
}

export default function PaymentModal({
  open,
  editingPayment,
  initialMemberId,
  initialAmount,
  members,
  payments,
  settings,
  onSave,
  onClose,
}: PaymentModalProps) {
  const todayStr = new Date().toISOString().slice(0, 10);

  const [memberId, setMemberId] = useState('');
  const [tanggal, setTanggal] = useState(todayStr);
  const [periode, setPeriode] = useState(settings.periodeAktif);
  const [nominal, setNominal] = useState(String(settings.nominalIuran));
  const [keterangan, setKeterangan] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingPayment) {
      setMemberId(editingPayment.memberId);
      setTanggal(editingPayment.tanggal);
      setPeriode(editingPayment.periode);
      setNominal(String(editingPayment.nominal));
      setKeterangan(editingPayment.keterangan);
    } else {
      const defaultMember = initialMemberId || members[0]?.id || '';
      setMemberId(defaultMember);
      setTanggal(todayStr);
      setPeriode(settings.periodeAktif);
      setNominal(String(initialAmount ?? settings.nominalIuran));
      setKeterangan(`Iuran Kas ${formatPeriode(settings.periodeAktif)}`);
    }
  }, [open, editingPayment, initialMemberId, initialAmount, members, settings, todayStr]);

  if (!open) return null;

  // Calculate how much this member already paid in selected period (excluding current edited payment)
  const alreadyPaidInPeriod = payments
    .filter(
      (p) =>
        p.memberId === memberId &&
        p.periode === periode &&
        p.id !== editingPayment?.id
    )
    .reduce((sum, p) => sum + p.nominal, 0);

  const parsedNominal = Math.max(0, Number(nominal) || 0);
  const projectedTotal = alreadyPaidInPeriod + parsedNominal;
  const isWillBePaid = projectedTotal >= settings.nominalIuran;

  const handlePeriodeChange = (newPeriode: string) => {
    setPeriode(newPeriode);
    if (!editingPayment) {
      setKeterangan(`Iuran Kas ${formatPeriode(newPeriode)}`);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!memberId || parsedNominal <= 0) return;
    onSave(
      {
        memberId,
        tanggal,
        periode,
        nominal: parsedNominal,
        keterangan: keterangan.trim() || `Iuran Kas ${formatPeriode(periode)}`,
      },
      editingPayment?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2
              id="payment-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              {editingPayment ? 'Edit Pembayaran Kas' : 'Catat Pembayaran Kas'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Iuran wajib per periode: {formatRupiah(settings.nominalIuran)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Tutup form pembayaran"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {members.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-slate-600">
              Belum ada anggota kelas terdaftar. Tambahkan anggota terlebih dahulu di menu Data Anggota.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-medium text-white"
            >
              Mengerti
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="pay-member"
                className="block text-xs font-medium text-slate-700"
              >
                Nama Anggota
              </label>
              <select
                id="pay-member"
                required
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nis ? `${m.nis} - ` : ''}
                    {m.nama}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pay-date"
                  className="block text-xs font-medium text-slate-700"
                >
                  Tanggal Pembayaran
                </label>
                <input
                  id="pay-date"
                  type="date"
                  required
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="pay-periode"
                  className="block text-xs font-medium text-slate-700"
                >
                  Untuk Periode Bulan
                </label>
                <input
                  id="pay-periode"
                  type="month"
                  required
                  value={periode}
                  onChange={(e) => handlePeriodeChange(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="pay-nominal"
                  className="block text-xs font-medium text-slate-700"
                >
                  Nominal Pembayaran (Rp)
                </label>
                {alreadyPaidInPeriod > 0 && (
                  <span className="text-[11px] font-medium text-blue-700 tabular-nums">
                    Sudah masuk: {formatRupiah(alreadyPaidInPeriod)}
                  </span>
                )}
              </div>
              <input
                id="pay-nominal"
                type="number"
                min={500}
                step={500}
                required
                value={nominal}
                onChange={(e) => setNominal(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
              <div className="mt-2 flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs">
                <span className="text-slate-600">Proyeksi Status Periode:</span>
                <span
                  className={`font-semibold tabular-nums ${
                    isWillBePaid ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {isWillBePaid
                    ? 'Lunas'
                    : `Belum Lunas (Kurang ${formatRupiah(
                        settings.nominalIuran - projectedTotal
                      )})`}
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="pay-ket"
                className="block text-xs font-medium text-slate-700"
              >
                Keterangan
              </label>
              <input
                id="pay-ket"
                type="text"
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Contoh: Iuran Kas Desember 2026"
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
                {editingPayment ? 'Simpan Perubahan' : 'Simpan Pembayaran'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
