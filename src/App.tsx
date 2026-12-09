import { Menu, Plus, Wallet } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import DashboardView from './components/DashboardView';
import ExpenseModal from './components/ExpenseModal';
import ExpensesView from './components/ExpensesView';
import LoginView from './components/LoginView';
import MembersView from './components/MembersView';
import PaymentModal from './components/PaymentModal';
import PaymentsView from './components/PaymentsView';
import ReportsView from './components/ReportsView';
import SettingsModal from './components/SettingsModal';
import Sidebar from './components/Sidebar';
import Toast, { ToastMessage } from './components/Toast';
import {
  clearManagerCredential,
  createEmptyDatabase,
  createSeedData,
  hasManagerCredential,
  loadDatabase,
  saveDatabase,
  saveManagerCredential,
  verifyManagerCredential,
} from './data/storage';
import {
  ClassSettings,
  Expense,
  KasDatabase,
  Member,
  NavPage,
  Payment,
} from './types/kas';
import {
  generateId,
  getAvailablePeriods,
  getMemberPeriodStatuses,
} from './utils/format';

export default function App() {
  const [db, setDb] = useState<KasDatabase>(() => loadDatabase());
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasCredential, setHasCredential] = useState(() => hasManagerCredential());
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Global modals
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [prefillMemberId, setPrefillMemberId] = useState<string | undefined>(undefined);
  const [prefillAmount, setPrefillAmount] = useState<number | undefined>(undefined);

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Persist to localStorage whenever db changes
  useEffect(() => {
    saveDatabase(db);
  }, [db]);

  const notify = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ id: String(Date.now()), type, message });
  }, []);

  const trackedPeriods = useMemo(
    () =>
      getAvailablePeriods(
        db.payments,
        db.expenses,
        db.settings.periodeAktif
      ),
    [db.payments, db.expenses, db.settings.periodeAktif]
  );

  const memberStatuses = useMemo(
    () =>
      getMemberPeriodStatuses(
        db.members,
        db.payments,
        db.settings.periodeAktif,
        db.settings.nominalIuran,
        trackedPeriods
      ),
    [
      db.members,
      db.payments,
      db.settings.periodeAktif,
      db.settings.nominalIuran,
      trackedPeriods,
    ]
  );

  const unpaidCount = useMemo(
    () => memberStatuses.filter((s) => s.status === 'Belum Lunas').length,
    [memberStatuses]
  );

  // Member CRUD
  const handleAddMember = (data: Omit<Member, 'id' | 'createdAt'>) => {
    const newMember: Member = {
      ...data,
      id: generateId('m'),
      createdAt: new Date().toISOString(),
    };
    setDb((prev) => ({
      ...prev,
      members: [...prev.members, newMember],
    }));
    notify(`Anggota "${newMember.nama}" berhasil ditambahkan.`);
  };

  const handleUpdateMember = (id: string, data: Omit<Member, 'id' | 'createdAt'>) => {
    setDb((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === id ? { ...m, ...data } : m)),
    }));
    notify(`Data anggota "${data.nama}" berhasil diperbarui.`);
  };

  const handleDeleteMember = (id: string) => {
    const target = db.members.find((m) => m.id === id);
    setDb((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== id),
      payments: prev.payments.filter((p) => p.memberId !== id),
    }));
    notify(`Anggota "${target?.nama || ''}" dan riwayatnya telah dihapus.`);
  };

  // Payment CRUD
  const openNewPaymentModal = (memberId?: string, suggestedAmount?: number) => {
    setEditingPayment(null);
    setPrefillMemberId(memberId);
    setPrefillAmount(suggestedAmount);
    setPaymentModalOpen(true);
  };

  const openEditPaymentModal = (payment: Payment) => {
    setEditingPayment(payment);
    setPrefillMemberId(undefined);
    setPrefillAmount(undefined);
    setPaymentModalOpen(true);
  };

  const handleSavePayment = (
    data: Omit<Payment, 'id' | 'createdAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      setDb((prev) => ({
        ...prev,
        payments: prev.payments.map((p) =>
          p.id === existingId ? { ...p, ...data } : p
        ),
      }));
      notify('Data pembayaran kas berhasil diperbarui.');
    } else {
      const newPayment: Payment = {
        ...data,
        id: generateId('p'),
        createdAt: new Date().toISOString(),
      };
      setDb((prev) => ({
        ...prev,
        payments: [...prev.payments, newPayment],
      }));
      notify('Pembayaran kas berhasil dicatat.');
    }
  };

  const handleDeletePayment = (id: string) => {
    setDb((prev) => ({
      ...prev,
      payments: prev.payments.filter((p) => p.id !== id),
    }));
    notify('Catatan pembayaran berhasil dihapus.');
  };

  // Expense CRUD
  const openNewExpenseModal = () => {
    setEditingExpense(null);
    setExpenseModalOpen(true);
  };

  const openEditExpenseModal = (expense: Expense) => {
    setEditingExpense(expense);
    setExpenseModalOpen(true);
  };

  const handleSaveExpense = (
    data: Omit<Expense, 'id' | 'createdAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      setDb((prev) => ({
        ...prev,
        expenses: prev.expenses.map((e) =>
          e.id === existingId ? { ...e, ...data } : e
        ),
      }));
      notify('Catatan pengeluaran berhasil diperbarui.');
    } else {
      const newExpense: Expense = {
        ...data,
        id: generateId('e'),
        createdAt: new Date().toISOString(),
      };
      setDb((prev) => ({
        ...prev,
        expenses: [...prev.expenses, newExpense],
      }));
      notify('Pengeluaran kas berhasil dicatat.');
    }
  };

  const handleDeleteExpense = (id: string) => {
    setDb((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
    notify('Catatan pengeluaran berhasil dihapus.');
  };

  // Settings
  const handleSaveSettings = (updated: ClassSettings) => {
    setDb((prev) => ({ ...prev, settings: updated }));
    notify('Pengaturan kas kelas berhasil disimpan.');
  };

  const handleResetSample = () => {
    setDb(createSeedData());
    notify('Data contoh awal berhasil dimuat ulang.');
  };

  const handleClearAll = () => {
    setDb(createEmptyDatabase());
    notify('Seluruh data anggota dan transaksi telah dikosongkan.');
  };

  const handleSetupAndLogin = async (managerName: string, password: string) => {
    await saveManagerCredential(password);
    setDb((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        namaBendahara: managerName || 'Halwa Qonitah',
      },
    }));
    setHasCredential(true);
    setIsAuthenticated(true);
    notify(`Selamat datang, ${managerName || 'Halwa Qonitah'}.`);
  };

  const handleLogin = async (managerName: string, password: string) => {
    const valid = await verifyManagerCredential(password);
    if (!valid) return false;
    setDb((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        namaBendahara: managerName || prev.settings.namaBendahara,
      },
    }));
    setIsAuthenticated(true);
    notify(`Berhasil masuk sebagai ${managerName || db.settings.namaBendahara}.`);
    return true;
  };

  const handleResetCredential = () => {
    clearManagerCredential();
    setHasCredential(false);
    notify('Kata sandi pengelola direset. Silakan buat kata sandi baru.');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setActivePage('dashboard');
    notify('Anda telah keluar dari sesi pengelola.');
  };

  if (!isAuthenticated) {
    return (
      <>
        <LoginView
          managerName={db.settings.namaBendahara || 'Halwa Qonitah'}
          classNameLabel={db.settings.namaKelas}
          hasConfiguredCredential={hasCredential}
          onSetupAndLogin={handleSetupAndLogin}
          onLogin={handleLogin}
          onResetCredential={handleResetCredential}
        />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Left Sidebar Navigation */}
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        settings={db.settings}
        unpaidCount={unpaidCount}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenSettings={() => setSettingsOpen(true)}
        onLogout={handleLogout}
      />

      {/* Right Workspace Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar (< lg) */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden print:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
              aria-label="Buka menu navigasi"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0F2744] text-sky-300">
                <Wallet className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-base font-bold tracking-tight text-[#0F2744] whitespace-nowrap">
                KasKu
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openNewPaymentModal()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-900 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Catat Kas</span>
          </button>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 print:p-0">
          <div className="mx-auto max-w-7xl">
            {activePage === 'dashboard' && (
              <DashboardView
                settings={db.settings}
                members={db.members}
                payments={db.payments}
                expenses={db.expenses}
                memberStatuses={memberStatuses}
                onNavigate={setActivePage}
                onQuickPay={openNewPaymentModal}
                onQuickExpense={openNewExpenseModal}
              />
            )}

            {activePage === 'anggota' && (
              <MembersView
                settings={db.settings}
                members={db.members}
                payments={db.payments}
                memberStatuses={memberStatuses}
                onAddMember={handleAddMember}
                onUpdateMember={handleUpdateMember}
                onDeleteMember={handleDeleteMember}
                onQuickPay={openNewPaymentModal}
              />
            )}

            {activePage === 'pembayaran' && (
              <PaymentsView
                settings={db.settings}
                members={db.members}
                payments={db.payments}
                onOpenNewPayment={openNewPaymentModal}
                onEditPayment={openEditPaymentModal}
                onDeletePayment={handleDeletePayment}
              />
            )}

            {activePage === 'pengeluaran' && (
              <ExpensesView
                settings={db.settings}
                expenses={db.expenses}
                onOpenNewExpense={openNewExpenseModal}
                onEditExpense={openEditExpenseModal}
                onDeleteExpense={handleDeleteExpense}
              />
            )}

            {activePage === 'laporan' && (
              <ReportsView
                settings={db.settings}
                members={db.members}
                payments={db.payments}
                expenses={db.expenses}
                onNotify={(msg) => notify(msg)}
              />
            )}
          </div>
        </main>
      </div>

      {/* Shared Modals */}
      <PaymentModal
        open={paymentModalOpen}
        editingPayment={editingPayment}
        initialMemberId={prefillMemberId}
        initialAmount={prefillAmount}
        members={db.members}
        payments={db.payments}
        settings={db.settings}
        onSave={handleSavePayment}
        onClose={() => setPaymentModalOpen(false)}
      />

      <ExpenseModal
        open={expenseModalOpen}
        editingExpense={editingExpense}
        defaultPeriode={db.settings.periodeAktif}
        onSave={handleSaveExpense}
        onClose={() => setExpenseModalOpen(false)}
      />

      <SettingsModal
        open={settingsOpen}
        settings={db.settings}
        onSave={handleSaveSettings}
        onResetSample={handleResetSample}
        onClearAll={handleClearAll}
        onClose={() => setSettingsOpen(false)}
      />

      {/* Toast Notification */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
