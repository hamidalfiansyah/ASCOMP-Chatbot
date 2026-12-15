import React, { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, ArrowLeft, AlertCircle, ShieldCheck } from 'lucide-react';
import { loginAdminWithEmail, isFirebaseAuthConfigured } from '../firebase';
import { mapFirebaseAuthError } from '../utils/adminRoute';

interface AdminLoginPageProps {
  onExitAdminPortal: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  onExitAdminPortal,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const authConfigured = isFirebaseAuthConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage('Email dan password admin wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    try {
      await loginAdminWithEmail(email, password);
    } catch (err) {
      setErrorMessage(mapFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-[#F9FAFB] text-slate-900 font-sans antialiased flex flex-col">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 shrink-0">
          <img
            src="/assets/aistudio/logo-ascomp.png"
            alt="ASCOMP"
            className="h-6 sm:h-7 w-auto object-contain"
          />
        </div>

        <button
          type="button"
          onClick={onExitAdminPortal}
          disabled={isSubmitting}
          className="flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
          <span>Kembali ke Chat Publik</span>
        </button>
      </header>

      {/* Centered Full-Page Login Section */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="bg-white rounded-3xl w-full max-w-md shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100 bg-slate-50/70 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-slate-900 text-lg leading-tight">
                Login Admin ASCOMP
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Masuk dengan akun staf terautentikasi untuk mengelola data servis
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
            {!authConfigured && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Konfigurasi Firebase belum ditemukan</p>
                  <p className="mt-0.5 text-amber-800">
                    Isi variabel <code className="font-mono">VITE_FIREBASE_*</code> pada pengaturan environment dan aktifkan provider Email/Password di Firebase Authentication.
                  </p>
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Admin
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 sm:top-3" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="admin@ascomp.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full pl-10 pr-3.5 py-2.5 min-h-[44px] sm:min-h-0 text-base sm:text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 disabled:bg-slate-50"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 sm:top-3" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="Masukkan password admin"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full pl-10 pr-11 py-2.5 min-h-[44px] sm:min-h-0 text-base sm:text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 disabled:bg-slate-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                  className="absolute right-1.5 top-1.5 sm:top-1 min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm sm:text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                {isSubmitting ? 'Memverifikasi akun...' : 'Masuk sebagai Admin'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};
