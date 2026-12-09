import {
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { FormEvent, useState } from 'react';

interface LoginViewProps {
  managerName: string;
  classNameLabel: string;
  hasConfiguredCredential: boolean;
  onSetupAndLogin: (managerName: string, password: string) => Promise<void>;
  onLogin: (managerName: string, password: string) => Promise<boolean>;
  onResetCredential: () => void;
}

export default function LoginView({
  managerName,
  classNameLabel,
  hasConfiguredCredential,
  onSetupAndLogin,
  onLogin,
  onResetCredential,
}: LoginViewProps) {
  const [nameInput, setNameInput] = useState(managerName || 'Halwa Qonitah');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = nameInput.trim() || 'Halwa Qonitah';

    if (!hasConfiguredCredential) {
      if (password.length < 4) {
        setErrorMsg('Kata sandi minimal 4 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Konfirmasi kata sandi tidak cocok.');
        return;
      }
      setSubmitting(true);
      try {
        await onSetupAndLogin(trimmedName, password);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password) {
      setErrorMsg('Masukkan kata sandi pengelola.');
      return;
    }

    setSubmitting(true);
    try {
      const ok = await onLogin(trimmedName, password);
      if (!ok) {
        setErrorMsg('Kata sandi pengelola tidak sesuai. Silakan coba lagi.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#EFF6FF]/60 px-4 py-8 sm:px-6">
      <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid-cols-12">
        {/* Left Brand Panel (Dark Blue) */}
        <div className="flex flex-col justify-between bg-[#0F2744] p-7 text-slate-100 md:col-span-5 md:p-9">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-400/20 text-sky-300 border border-sky-300/25">
                <Wallet className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-2xl font-bold tracking-tight text-white">
                KasKu
              </span>
            </div>

            <h1 className="mt-8 text-2xl font-bold leading-snug text-white">
              Sistem Informasi Kas Kelas
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-sky-100/80">
              Kelola pencatatan iuran anggota, pengeluaran kebutuhan kelas,
              pengingat tunggakan, dan laporan keuangan bulanan secara terstruktur.
            </p>
          </div>

          <div className="mt-10 border-t border-white/10 pt-5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sky-300">
                <UserCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {managerName || 'Halwa Qonitah'}
                </p>
                <p className="truncate text-xs text-sky-200/80">
                  Pengelola Kas · Kelas {classNameLabel}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Login Form Panel (White) */}
        <div className="flex flex-col justify-center p-7 sm:p-9 md:col-span-7">
          <div>
            <p className="text-xs font-semibold text-blue-700">
              Akses Pengelola Aplikasi
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
              {hasConfiguredCredential
                ? 'Masuk sebagai Pengelola'
                : 'Buat Kata Sandi Pengelola'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              {hasConfiguredCredential
                ? 'Masukkan kata sandi untuk membuka dashboard pengelolaan kas kelas.'
                : 'Atur kata sandi pengelola pertama kali untuk mengamankan data kas kelas.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-manager-name"
                className="block text-xs font-semibold text-slate-700"
              >
                Nama Pengelola
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-manager-name"
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-slate-700"
              >
                Kata Sandi / PIN Pengelola
              </label>
              <div className="relative mt-1.5">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={
                    hasConfiguredCredential ? 'current-password' : 'new-password'
                  }
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder={
                    hasConfiguredCredential
                      ? 'Masukkan kata sandi Anda'
                      : 'Minimal 4 karakter'
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  aria-label={
                    showPassword
                      ? 'Sembunyikan kata sandi'
                      : 'Tampilkan kata sandi'
                  }
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {!hasConfiguredCredential && (
              <div>
                <label
                  htmlFor="login-confirm-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Konfirmasi Kata Sandi
                </label>
                <div className="relative mt-1.5">
                  <KeyRound
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="login-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="Ulangi kata sandi"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-60 transition-colors"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>
                {submitting
                  ? 'Memproses...'
                  : hasConfiguredCredential
                  ? 'Masuk ke Dashboard'
                  : 'Simpan Sandi & Masuk'}
              </span>
            </button>
          </form>

          {hasConfiguredCredential && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              {confirmReset ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5">
                  <span className="text-xs font-medium text-amber-900">
                    Reset kata sandi pengelola? Data kas tetap tersimpan.
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResetCredential();
                        setPassword('');
                        setConfirmPassword('');
                        setErrorMsg(null);
                        setConfirmReset(false);
                      }}
                      className="rounded-md bg-amber-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-800"
                    >
                      Ya, Reset Sandi
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-blue-700 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lupa kata sandi? Atur ulang akses pengelola</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
