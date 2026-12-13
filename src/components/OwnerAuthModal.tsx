import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  OWNER_EMAIL,
  auth,
  googleProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from '../lib/firebase';

interface OwnerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  isOwner: boolean;
  onOpenDashboard: () => void;
}

export function OwnerAuthModal({
  isOpen,
  onClose,
  currentUser,
  isOwner,
  onOpenDashboard,
}: OwnerAuthModalProps) {
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [password, setPassword] = useState('');
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  if (!isOpen) return null;

  const mapFirebaseAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') {
      return 'Gunakan tombol "Masuk 1 Klik dengan Google" di atas untuk langsung login tanpa password.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Email atau password tidak sesuai. Anda bisa langsung masuk memakai tombol Google di atas.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Terlalu banyak percobaan login. Silakan masuk menggunakan tombol Google di atas.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Jendela login Google ditutup sebelum proses selesai. Silakan klik lagi tombol Masuk dengan Google.';
    }
    return err instanceof Error ? err.message : 'Gagal masuk ke akun pemilik.';
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      googleProvider.setCustomParameters({ login_hint: OWNER_EMAIL, prompt: 'select_account' });
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMsg('Mohon masukkan email dan password pemilik.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword('');
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email.trim()) {
      setErrorMsg('Masukkan email terlebih dahulu untuk mengirim tautan reset password.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfoMsg(`Tautan reset password sudah dikirim ke ${email.trim()}.`);
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      setInfoMsg('Anda telah keluar dari akun pemilik.');
      setErrorMsg('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-auth-title"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 shadow-2xl overflow-hidden my-8">
        <div className="ban-top-banner px-6 py-4 border-b border-purple-100/80 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#6f2282] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 id="owner-auth-title" className="text-base font-bold text-slate-900 dark:text-white">
                Login Pemilik Web
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Kelola Beranda, Foto, Layanan, Legalitas, Dokumen &amp; Pesan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center border border-slate-200 dark:border-slate-700 cursor-pointer"
            aria-label="Tutup jendela login pemilik"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {errorMsg && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3.5 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5 text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          {currentUser ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Masuk sebagai:
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white break-all">
                  {currentUser.email || currentUser.displayName}
                </p>
                {isOwner ? (
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 pt-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Terverifikasi sebagai Pemilik Resmi Website</span>
                  </p>
                ) : (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400 pt-1">
                    Akun ini bukan pemilik resmi ({OWNER_EMAIL}). Silakan keluar dan masuk memakai akun pemilik tersebut.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDashboard();
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] text-white px-5 py-2.5 text-xs font-semibold shadow-sm cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Buka Panel Manajemen Pemilik</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 px-4 py-2.5 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar (Logout)</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 p-3.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                Klik tombol di bawah untuk langsung masuk menggunakan akun Google pemilik (
                <span className="font-semibold text-[#6f2282] dark:text-purple-300">{OWNER_EMAIL}</span>
                ). Email publik yang tampil untuk klien di web tetap{' '}
                <span className="font-semibold">ptbudayaanaknegeri@yahoo.com</span>.
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] hover:from-[#6b21a8] hover:to-[#7e22ce] text-white px-5 py-3 text-xs sm:text-sm font-semibold shadow-md cursor-pointer disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" />
                <span>{loading ? 'Membuka Login Google...' : `Masuk 1 Klik dengan Google`}</span>
              </button>

              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={() => setShowEmailForm((prev) => !prev)}
                  className="text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-[#6f2282] dark:hover:text-purple-300 hover:underline cursor-pointer"
                >
                  {showEmailForm ? 'Sembunyikan login password' : 'Atau masuk menggunakan Email & Password'}
                </button>
              </div>

              {showEmailForm && (
                <form onSubmit={handleEmailLogin} className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Email Pemilik
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 pl-10 pr-3.5 py-2 text-sm text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={handleResetPassword}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6f2282] dark:text-purple-300 hover:underline cursor-pointer"
                      >
                        <KeyRound className="w-3 h-3" />
                        <span>Lupa Password</span>
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Masukkan password"
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 pl-10 pr-3.5 py-2 text-sm text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-full border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/40 text-[#6f2282] dark:text-purple-200 px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    Masuk dengan Password
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
