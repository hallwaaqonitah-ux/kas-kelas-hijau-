import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ClassSettings, Member, Payment } from '../types/kas';
import {
  formatPeriode,
  formatRupiah,
  formatTanggal,
  getAvailablePeriods,
  getMemberPeriodStatuses,
} from '../utils/format';
import ConfirmDialog from './ConfirmDialog';

interface PaymentsViewProps {
  settings: ClassSettings;
  members: Member[];
  payments: Payment[];
  onOpenNewPayment: (memberId?: string, suggestedAmount?: number) => void;
  onEditPayment: (payment: Payment) => void;
  onDeletePayment: (id: string) => void;
}

export default function PaymentsView({
  settings,
  members,
  payments,
  onOpenNewPayment,
  onEditPayment,
  onDeletePayment,
}: PaymentsViewProps) {
  const [activeTab, setActiveTab] = useState<'riwayat' | 'status'>('riwayat');
  const [selectedPeriod, setSelectedPeriod] = useState<string>(settings.periodeAktif);
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingPayment, setDeletingPayment] = useState<Payment | null>(null);

  const availablePeriods = useMemo(
    () => getAvailablePeriods(payments, [], settings.periodeAktif),
    [payments, settings.periodeAktif]
  );

  const memberMap = useMemo(
    () => new Map(members.map((m) => [m.id, m])),
    [members]
  );

  const totalPemasukanAll = useMemo(
    () => payments.reduce((sum, p) => sum + p.nominal, 0),
    [payments]
  );

  const periodeForStatus =
    selectedPeriod === 'ALL' ? settings.periodeAktif : selectedPeriod;

  const totalPemasukanPeriod = useMemo(() => {
    if (selectedPeriod === 'ALL') return totalPemasukanAll;
    return payments
      .filter((p) => p.periode === selectedPeriod)
      .reduce((sum, p) => sum + p.nominal, 0);
  }, [payments, selectedPeriod, totalPemasukanAll]);

  const statusesForSelectedPeriod = useMemo(
    () =>
      getMemberPeriodStatuses(
        members,
        payments,
        periodeForStatus,
        settings.nominalIuran,
        availablePeriods
      ),
    [members, payments, periodeForStatus, settings.nominalIuran, availablePeriods]
  );

  const lunasCount = useMemo(
    () => statusesForSelectedPeriod.filter((s) => s.status === 'Lunas').length,
    [statusesForSelectedPeriod]
  );

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return payments
      .filter((p) => {
        if (selectedPeriod !== 'ALL' && p.periode !== selectedPeriod) return false;
        if (!q) return true;
        const m = memberMap.get(p.memberId);
        return (
          (m?.nama.toLowerCase().includes(q) ?? false) ||
          (m?.nis.toLowerCase().includes(q) ?? false) ||
          p.keterangan.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const dateDiff = b.tanggal.localeCompare(a.tanggal);
        if (dateDiff !== 0) return dateDiff;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [payments, selectedPeriod, searchQuery, memberMap]);

  const filteredStatuses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return statusesForSelectedPeriod;
    return statusesForSelectedPeriod.filter(
      (s) =>
        s.member.nama.toLowerCase().includes(q) ||
        s.member.nis.toLowerCase().includes(q)
    );
  }, [statusesForSelectedPeriod, searchQuery]);

  // Helper to check a member's period status for a payment row
  const statusMapForPeriod = useMemo(
    () => new Map(statusesForSelectedPeriod.map((s) => [s.member.id, s.status])),
    [statusesForSelectedPeriod]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Pembayaran Kas
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Catat setoran iuran anggota, pantau status lunas, dan kelola riwayat pembayaran.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenNewPayment()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-medium text-white hover:bg-blue-900 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Catat Pembayaran</span>
        </button>
      </div>

      {/* Automatic Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-blue-200 bg-[#EFF6FF] p-4">
          <p className="text-xs font-semibold text-blue-900/80">
            Total Pemasukan Keseluruhan
          </p>
          <p className="mt-2 font-mono text-xl font-bold text-[#0F2744] tabular-nums">
            {formatRupiah(totalPemasukanAll)}
          </p>
          <p className="mt-1 text-xs text-blue-900/70 tabular-nums">
            {payments.length} transaksi tercatat
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">
            Pemasukan ({formatPeriode(selectedPeriod)})
          </p>
          <p className="mt-2 font-mono text-xl font-bold text-slate-900 tabular-nums">
            {formatRupiah(totalPemasukanPeriod)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Target iuran {formatRupiah(settings.nominalIuran)}/anggota
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">
            Status Lunas ({formatPeriode(periodeForStatus)})
          </p>
          <p className="mt-2 font-mono text-xl font-bold text-slate-900 tabular-nums">
            {lunasCount}{' '}
            <span className="font-sans text-sm font-medium text-slate-500">
              / {members.length} Anggota
            </span>
          </p>
          <p className="mt-1 text-xs text-amber-700 font-medium tabular-nums">
            {Math.max(0, members.length - lunasCount)} anggota belum lunas
          </p>
        </div>
      </div>

      {/* Controls Bar: Tabs + Period Filter + Search */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            role="tablist"
            aria-label="Tampilan pembayaran kas"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'riwayat'}
              onClick={() => setActiveTab('riwayat')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === 'riwayat'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Riwayat Pembayaran
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'status'}
              onClick={() => setActiveTab('status')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === 'status'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Status Anggota & Tunggakan
            </button>
          </div>

          <select
            aria-label="Pilih periode bulan"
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

        <div className="relative w-full lg:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama anggota atau keterangan..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>
      </div>

      {/* Main Content Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {activeTab === 'riwayat' ? (
          filteredPayments.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-700">
                Belum ada catatan pembayaran untuk filter ini.
              </p>
              <button
                type="button"
                onClick={() => onOpenNewPayment()}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-medium text-white hover:bg-blue-900"
              >
                <Plus className="h-4 w-4" />
                Catat Pembayaran Baru
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Nama Anggota</th>
                    <th className="px-4 py-3">Periode</th>
                    <th className="px-4 py-3 hidden md:table-cell">Keterangan</th>
                    <th className="px-4 py-3">Status Periode</th>
                    <th className="px-4 py-3 text-right">Nominal</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPayments.map((p) => {
                    const member = memberMap.get(p.memberId);
                    const totalPaidInPaymentPeriod = payments
                      .filter(
                        (item) =>
                          item.memberId === p.memberId && item.periode === p.periode
                      )
                      .reduce((sum, item) => sum + item.nominal, 0);
                    const isLunas =
                      totalPaidInPaymentPeriod >= settings.nominalIuran;
                    const rowStatus =
                      selectedPeriod === 'ALL'
                        ? isLunas
                          ? 'Lunas'
                          : 'Belum Lunas'
                        : statusMapForPeriod.get(p.memberId) ||
                          (isLunas ? 'Lunas' : 'Belum Lunas');

                    return (
                      <tr
                        key={p.id}
                        className="hover:bg-[#EFF6FF]/40 transition-colors"
                      >
                        <td className="px-4 py-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                          {formatTanggal(p.tanggal)}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {member ? member.nama : 'Anggota Dihapus'}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                          {formatPeriode(p.periode)}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500 hidden md:table-cell">
                          {p.keterangan}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {rowStatus === 'Lunas' ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Lunas</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Belum Lunas</span>
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-sm font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                          +{formatRupiah(p.nominal)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onEditPayment(p)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-blue-700 transition-colors"
                              title="Edit Pembayaran"
                              aria-label="Edit Pembayaran"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingPayment(p)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-colors"
                              title="Hapus Pembayaran"
                              aria-label="Hapus Pembayaran"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : (
          /* Status & Tunggakan Anggota Tab */
          <div className="overflow-x-auto">
            {filteredStatuses.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-slate-500">
                Tidak ada data anggota yang ditemukan.
              </div>
            ) : (
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                    <th className="px-4 py-3 w-16">Absen</th>
                    <th className="px-4 py-3">Nama Anggota</th>
                    <th className="px-4 py-3 text-right">Sudah Dibayar</th>
                    <th className="px-4 py-3 text-right">Kekurangan</th>
                    <th className="px-4 py-3">Status ({formatPeriode(periodeForStatus)})</th>
                    <th className="px-4 py-3 text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStatuses.map((s) => (
                    <tr
                      key={s.member.id}
                      className="hover:bg-[#EFF6FF]/40 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums">
                        {s.member.nis || '-'}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {s.member.nama}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm text-slate-900 tabular-nums">
                        {formatRupiah(s.totalPaid)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm tabular-nums">
                        {s.shortfall > 0 ? (
                          <span className="font-semibold text-red-600">
                            -{formatRupiah(s.shortfall)}
                          </span>
                        ) : (
                          <span className="text-slate-400">Rp 0</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {s.status === 'Lunas' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>Lunas</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded bg-amber-50 border border-amber-200 px-2 py-0.5 text-xs font-semibold text-amber-800">
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                            <span>
                              Belum Lunas
                              {s.unpaidPeriodsCount > 1
                                ? ` · Tunggakan ${s.unpaidPeriodsCount} Bln`
                                : ''}
                            </span>
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {s.status === 'Belum Lunas' ? (
                          <button
                            type="button"
                            onClick={() => onOpenNewPayment(s.member.id, s.shortfall)}
                            className="inline-flex items-center gap-1 rounded-md bg-[#1E3A8A] px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-900 transition-colors whitespace-nowrap"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Catat Bayar</span>
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">Selesai</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingPayment)}
        title="Hapus Catatan Pembayaran?"
        description={
          deletingPayment
            ? `Catatan pembayaran sebesar ${formatRupiah(
                deletingPayment.nominal
              )} pada ${formatTanggal(
                deletingPayment.tanggal
              )} akan dihapus dan total pemasukan akan otomatis diperbarui.`
            : ''
        }
        confirmLabel="Hapus Pembayaran"
        onConfirm={() => {
          if (deletingPayment) {
            onDeletePayment(deletingPayment.id);
            setDeletingPayment(null);
          }
        }}
        onCancel={() => setDeletingPayment(null)}
      />
    </div>
  );
}
