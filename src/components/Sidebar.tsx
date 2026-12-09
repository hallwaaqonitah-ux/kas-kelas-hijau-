import {
  FileText,
  LayoutDashboard,
  LogOut,
  Receipt,
  Settings,
  TrendingDown,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { ClassSettings, NavPage } from '../types/kas';
import { formatPeriode, formatRupiah } from '../utils/format';

interface SidebarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  settings: ClassSettings;
  unpaidCount: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
}

const MENU_ITEMS: {
  id: NavPage;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'anggota', label: 'Data Anggota', icon: Users },
  { id: 'pembayaran', label: 'Pembayaran Kas', icon: Receipt },
  { id: 'pengeluaran', label: 'Pengeluaran', icon: TrendingDown },
  { id: 'laporan', label: 'Laporan Keuangan', icon: FileText },
];

export default function Sidebar({
  activePage,
  onNavigate,
  settings,
  unpaidCount,
  isOpenMobile,
  onCloseMobile,
  onOpenSettings,
  onLogout,
}: SidebarProps) {
  const handleSelect = (page: NavPage) => {
    onNavigate(page);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[1px] lg:hidden print:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#0F2744] text-slate-100 transition-transform duration-200 ease-out lg:static lg:translate-x-0 print:hidden ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-400/20 text-sky-300 border border-sky-300/25">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-xl font-bold tracking-tight text-white whitespace-nowrap">
              KasKu
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Tutup menu navigasi"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Menu Utama">
          <p className="mb-2.5 px-3 text-xs font-medium text-sky-200/70">
            Menu Pengelolaan
          </p>
          <ul className="space-y-1">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`group flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                      isActive
                        ? 'bg-sky-500/20 text-white border border-sky-400/30'
                        : 'text-slate-300 hover:bg-white/8 hover:text-white border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-3 whitespace-nowrap">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive
                            ? 'text-sky-300'
                            : 'text-slate-400 group-hover:text-sky-200'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </span>

                    {item.id === 'pembayaran' && unpaidCount > 0 && (
                      <span
                        className="font-mono text-xs tabular-nums text-amber-300"
                        title={`${unpaidCount} anggota belum lunas`}
                      >
                        {unpaidCount}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Class Context, Manager Profile & Logout Footer */}
        <div className="border-t border-white/10 p-4 space-y-3">
          <div className="rounded-lg bg-white/5 border border-white/10 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  Kelas {settings.namaKelas}
                </p>
                <p className="mt-0.5 truncate text-xs text-sky-200/80">
                  {formatPeriode(settings.periodeAktif)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onCloseMobile();
                  onOpenSettings();
                }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-300 hover:bg-white/10 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                title="Pengaturan Kas Kelas"
                aria-label="Pengaturan Kas Kelas"
              >
                <Settings className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs">
              <span className="text-slate-300">Iuran / Bulan</span>
              <span className="font-mono font-semibold text-sky-300 tabular-nums">
                {formatRupiah(settings.nominalIuran)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">
                {settings.namaBendahara}
              </p>
              <p className="truncate text-[11px] text-sky-200/70">
                Pengelola Kas
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onLogout();
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap shrink-0"
              title="Keluar ke halaman login"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
