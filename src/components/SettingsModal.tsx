import { RotateCcw, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { ClassSettings } from '../types/kas';

interface SettingsModalProps {
  open: boolean;
  settings: ClassSettings;
  onSave: (updated: ClassSettings) => void;
  onResetSample: () => void;
  onClearAll: () => void;
  onClose: () => void;
}

export default function SettingsModal({
  open,
  settings,
  onSave,
  onResetSample,
  onClearAll,
  onClose,
}: SettingsModalProps) {
  const [namaKelas, setNamaKelas] = useState(settings.namaKelas);
  const [namaBendahara, setNamaBendahara] = useState(settings.namaBendahara);
  const [nominalIuran, setNominalIuran] = useState(String(settings.nominalIuran));
  const [periodeAktif, setPeriodeAktif] = useState(settings.periodeAktif);
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);

  useEffect(() => {
    if (open) {
      setNamaKelas(settings.namaKelas);
      setNamaBendahara(settings.namaBendahara);
      setNominalIuran(String(settings.nominalIuran));
      setPeriodeAktif(settings.periodeAktif);
      setConfirmAction(null);
    }
  }, [open, settings]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedNominal = Math.max(1000, Number(nominalIuran) || 20000);
    onSave({
      namaKelas: namaKelas.trim() || 'XII IPA 1',
      namaBendahara: namaBendahara.trim() || 'Halwa Qonitah',
      nominalIuran: parsedNominal,
      periodeAktif: periodeAktif || '2026-12',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2
              id="settings-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              Pengaturan Kas Kelas
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Atur identitas kelas, nominal iuran wajib, dan periode aktif.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Tutup pengaturan"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="set-kelas"
                className="block text-xs font-medium text-slate-700"
              >
                Nama Kelas
              </label>
              <input
                id="set-kelas"
                type="text"
                required
                value={namaKelas}
                onChange={(e) => setNamaKelas(e.target.value)}
                placeholder="Contoh: XII IPA 1"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="set-bendahara"
                className="block text-xs font-medium text-slate-700"
              >
                Nama Bendahara
              </label>
              <input
                id="set-bendahara"
                type="text"
                required
                value={namaBendahara}
                onChange={(e) => setNamaBendahara(e.target.value)}
                placeholder="Nama lengkap bendahara"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="set-nominal"
                className="block text-xs font-medium text-slate-700"
              >
                Nominal Iuran / Bulan (Rp)
              </label>
              <input
                id="set-nominal"
                type="number"
                min={1000}
                step={500}
                required
                value={nominalIuran}
                onChange={(e) => setNominalIuran(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="set-periode"
                className="block text-xs font-medium text-slate-700"
              >
                Periode Kas Aktif
              </label>
              <input
                id="set-periode"
                type="month"
                required
                value={periodeAktif}
                onChange={(e) => setPeriodeAktif(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          {/* Data management section */}
          <div className="border-t border-slate-100 pt-4">
            <p className="text-xs font-medium text-slate-700">Kelola Data Aplikasi</p>
            <p className="mt-0.5 text-xs text-slate-500">
              Data tersimpan otomatis di penyimpanan browser Anda.
            </p>

            {confirmAction ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5">
                <span className="text-xs font-medium text-amber-900">
                  {confirmAction === 'reset'
                    ? 'Kembalikan ke data contoh awal?'
                    : 'Hapus seluruh data anggota & transaksi?'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmAction === 'reset') onResetSample();
                      else onClearAll();
                      setConfirmAction(null);
                      onClose();
                    }}
                    className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700"
                  >
                    Ya, Lanjutkan
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmAction('reset')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Muat Ulang Data Contoh
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction('clear')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Kosongkan Semua Data
                </button>
              </div>
            )}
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
              Simpan Pengaturan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
