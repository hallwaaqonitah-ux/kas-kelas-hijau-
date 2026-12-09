import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  History,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { ClassSettings, Member, MemberPeriodStatus, Payment } from '../types/kas';
import { formatPeriode, formatRupiah, formatTanggal } from '../utils/format';
import ConfirmDialog from './ConfirmDialog';

interface MembersViewProps {
  settings: ClassSettings;
  members: Member[];
  payments: Payment[];
  memberStatuses: MemberPeriodStatus[];
  onAddMember: (data: Omit<Member, 'id' | 'createdAt'>) => void;
  onUpdateMember: (id: string, data: Omit<Member, 'id' | 'createdAt'>) => void;
  onDeleteMember: (id: string) => void;
  onQuickPay: (memberId: string, suggestedAmount: number) => void;
}

export default function MembersView({
  settings,
  members,
  payments,
  memberStatuses,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
  onQuickPay,
}: MembersViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Lunas' | 'Belum Lunas'>('all');

  // Add / Edit Member modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [nama, setNama] = useState('');
  const [nis, setNis] = useState('');
  const [kontak, setKontak] = useState('');

  // History modal
  const [historyMember, setHistoryMember] = useState<Member | null>(null);

  // Delete confirmation
  const [deletingMember, setDeletingMember] = useState<Member | null>(null);

  const filteredStatuses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return memberStatuses.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.member.nama.toLowerCase().includes(q) ||
        item.member.nis.toLowerCase().includes(q) ||
        item.member.kontak.toLowerCase().includes(q)
      );
    });
  }, [memberStatuses, searchQuery, statusFilter]);

  const counts = useMemo(() => {
    const lunas = memberStatuses.filter((s) => s.status === 'Lunas').length;
    const belum = memberStatuses.length - lunas;
    return { total: memberStatuses.length, lunas, belum };
  }, [memberStatuses]);

  const historyPayments = useMemo(() => {
    if (!historyMember) return [];
    return payments
      .filter((p) => p.memberId === historyMember.id)
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }, [historyMember, payments]);

  const openAddModal = () => {
    setEditingMember(null);
    setNama('');
    setNis(String(members.length + 1).padStart(2, '0'));
    setKontak('');
    setModalOpen(true);
  };

  const openEditModal = (m: Member) => {
    setEditingMember(m);
    setNama(m.nama);
    setNis(m.nis);
    setKontak(m.kontak);
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) return;
    const payload = {
      nama: nama.trim(),
      nis: nis.trim(),
      kontak: kontak.trim(),
    };
    if (editingMember) {
      onUpdateMember(editingMember.id, payload);
    } else {
      onAddMember(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Data Anggota Kelas
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelas {settings.namaKelas} · Status iuran periode{' '}
            {formatPeriode(settings.periodeAktif)}
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-medium text-white hover:bg-blue-900 transition-colors whitespace-nowrap shrink-0"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Anggota</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Segmented status filter */}
        <div
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start"
          role="tablist"
          aria-label="Filter status pembayaran anggota"
        >
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'all'}
            onClick={() => setStatusFilter('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              statusFilter === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua ({counts.total})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'Lunas'}
            onClick={() => setStatusFilter('Lunas')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              statusFilter === 'Lunas'
                ? 'bg-white text-emerald-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Lunas ({counts.lunas})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'Belum Lunas'}
            onClick={() => setStatusFilter('Belum Lunas')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              statusFilter === 'Belum Lunas'
                ? 'bg-white text-amber-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Belum Lunas ({counts.belum})
          </button>
        </div>

        {/* Search input */}
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, no. absen, kontak..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>
      </div>

      {/* Member Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {members.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-slate-700">
              Belum ada data anggota kelas.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Mulai dengan menambahkan nama siswa/anggota kelas agar pembayaran kas bisa dicatat.
            </p>
            <button
              type="button"
              onClick={openAddModal}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-medium text-white hover:bg-blue-900"
            >
              <Plus className="h-4 w-4" />
              Tambah Anggota Pertama
            </button>
          </div>
        ) : filteredStatuses.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-slate-500">
              Tidak ada anggota yang sesuai dengan pencarian atau filter saat ini.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3 w-16">Absen</th>
                  <th className="px-4 py-3">Nama Anggota</th>
                  <th className="px-4 py-3 hidden md:table-cell">Kontak</th>
                  <th className="px-4 py-3 text-right">
                    Terbayar ({formatPeriode(settings.periodeAktif)})
                  </th>
                  <th className="px-4 py-3">Status Kas</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStatuses.map((item) => {
                  const { member, totalPaid, shortfall, status, unpaidPeriodsCount } =
                    item;
                  return (
                    <tr
                      key={member.id}
                      className="hover:bg-[#EFF6FF]/40 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums">
                        {member.nis || '-'}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{member.nama}</p>
                        <p className="text-xs text-slate-500 md:hidden">
                          {member.kontak || '-'}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 hidden md:table-cell">
                        {member.kontak || '-'}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm tabular-nums">
                        <span className="font-medium text-slate-900">
                          {formatRupiah(totalPaid)}
                        </span>
                        {shortfall > 0 && (
                          <span className="block text-[11px] text-red-600">
                            Kurang {formatRupiah(shortfall)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {status === 'Lunas' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>Lunas</span>
                          </span>
                        ) : (
                          <div className="flex flex-col gap-0.5">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                              <span>Belum Lunas</span>
                            </span>
                            {unpaidPeriodsCount > 1 && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600">
                                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                                Tunggakan {unpaidPeriodsCount} bulan
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          {status === 'Belum Lunas' && (
                            <button
                              type="button"
                              onClick={() => onQuickPay(member.id, shortfall)}
                              className="inline-flex items-center gap-1 rounded-md bg-[#EFF6FF] border border-blue-200 px-2.5 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100 transition-colors whitespace-nowrap"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Bayar</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setHistoryMember(member)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                            title="Riwayat Pembayaran"
                            aria-label={`Riwayat pembayaran ${member.nama}`}
                          >
                            <History className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(member)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-blue-700 transition-colors"
                            title="Edit Anggota"
                            aria-label={`Edit ${member.nama}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingMember(member)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-colors"
                            title="Hapus Anggota"
                            aria-label={`Hapus ${member.nama}`}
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
        )}
      </div>

      {/* Add / Edit Member Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 print:hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="member-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2
                id="member-modal-title"
                className="text-lg font-semibold text-slate-900"
              >
                {editingMember ? 'Edit Data Anggota' : 'Tambah Anggota Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Tutup form anggota"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="mem-nama"
                  className="block text-xs font-medium text-slate-700"
                >
                  Nama Lengkap Anggota
                </label>
                <input
                  id="mem-nama"
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Aisyah Putri Rahmawati"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="mem-nis"
                    className="block text-xs font-medium text-slate-700"
                  >
                    No. Absen / NIS
                  </label>
                  <input
                    id="mem-nis"
                    type="text"
                    value={nis}
                    onChange={(e) => setNis(e.target.value)}
                    placeholder="Contoh: 01"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="mem-kontak"
                    className="block text-xs font-medium text-slate-700"
                  >
                    No. HP / WhatsApp
                  </label>
                  <input
                    id="mem-kontak"
                    type="text"
                    value={kontak}
                    onChange={(e) => setKontak(e.target.value)}
                    placeholder="Contoh: 0812-3456-7890"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-medium text-white hover:bg-blue-900 transition-colors"
                >
                  {editingMember ? 'Simpan Perubahan' : 'Tambahkan Anggota'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Member Payment History Modal */}
      {historyMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 print:hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="history-modal-title"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h2
                  id="history-modal-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  Riwayat Pembayaran Anggota
                </h2>
                <p className="mt-0.5 text-sm font-medium text-blue-800">
                  {historyMember.nama} (Absen {historyMember.nis || '-'})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryMember(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Tutup riwayat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 max-h-80 overflow-y-auto">
              {historyPayments.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  Belum ada catatan pembayaran untuk anggota ini.
                </p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                      <th className="py-2 pr-3">Tanggal</th>
                      <th className="py-2 pr-3">Periode</th>
                      <th className="py-2 pr-3">Keterangan</th>
                      <th className="py-2 text-right">Nominal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {historyPayments.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2.5 pr-3 font-mono text-xs text-slate-600 tabular-nums">
                          {formatTanggal(p.tanggal)}
                        </td>
                        <td className="py-2.5 pr-3 text-xs font-medium text-slate-800">
                          {formatPeriode(p.periode)}
                        </td>
                        <td className="py-2.5 pr-3 text-xs text-slate-500">
                          {p.keterangan}
                        </td>
                        <td className="py-2.5 text-right font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                          {formatRupiah(p.nominal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <div className="text-xs text-slate-600">
                Total Kontribusi:{' '}
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {formatRupiah(
                    historyPayments.reduce((sum, p) => sum + p.nominal, 0)
                  )}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setHistoryMember(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deletingMember)}
        title="Hapus Data Anggota?"
        description={
          deletingMember
            ? `Apakah Anda yakin ingin menghapus "${deletingMember.nama}"? Semua riwayat pembayaran iuran milik anggota ini juga akan ikut terhapus.`
            : ''
        }
        confirmLabel="Hapus Anggota"
        onConfirm={() => {
          if (deletingMember) {
            onDeleteMember(deletingMember.id);
            setDeletingMember(null);
          }
        }}
        onCancel={() => setDeletingMember(null)}
      />
    </div>
  );
}
