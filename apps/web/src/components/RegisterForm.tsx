import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, User, AtSign, KeyRound, ArrowLeft, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { RegisterFormData, AuthStateMessage } from '../types';
import { apiUrl, parseResponseJson, extractErrorMessage } from '../lib/api';

interface RegisterFormProps {
  onSwitchToLogin: () => void;
  onSuccessRegister?: (email: string) => void;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({
  onSwitchToLogin,
  onSuccessRegister,
}) => {
  const [step, setStep] = useState<'request-otp' | 'verify-otp'>('request-otp');
  const [formData, setFormData] = useState<RegisterFormData>({
    fullName: '',
    username: '',
    email: '',
    password: '',
    otpCode: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<AuthStateMessage | null>(null);

  // STEP 1: Request OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!formData.fullName || !formData.username || !formData.email || !formData.password) {
      setMessage({
        type: 'error',
        text: 'Lengkapi semua kolom pendaftaran terlebih dahulu.',
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(apiUrl('/api/auth/register/request-otp'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: formData.fullName,
          username: formData.username.replace('@', '').toLowerCase(),
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await parseResponseJson(response);

      if (!response.ok) {
        throw new Error(extractErrorMessage(data, 'Gagal mengirim kode OTP verifikasi.'));
      }

      setStep('verify-otp');
      setMessage({
        type: 'info',
        text: `Kode OTP 6-digit berhasil dikirimkan ke email ${formData.email}. Masukkan kode untuk mengaktifkan akun Anda.`,
      });
    } catch (err: unknown) {
      const error = err as Error;
      setMessage({
        type: 'error',
        text: error.message || 'Terjadi kesalahan sistem saat meminta kode OTP.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // STEP 2: Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!formData.otpCode || formData.otpCode.length < 6) {
      setMessage({
        type: 'error',
        text: 'Masukkan 6 digit kode OTP yang dikirim ke email Anda.',
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(apiUrl('/api/auth/register/verify-otp'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          otpCode: formData.otpCode,
          username: formData.username.replace('@', '').toLowerCase(),
          displayName: formData.fullName,
          password: formData.password,
        }),
      });

      const data = await parseResponseJson(response);

      if (!response.ok) {
        throw new Error(extractErrorMessage(data, 'Kode OTP tidak valid atau telah kedaluwarsa.'));
      }

      setMessage({
        type: 'success',
        text: 'Pendaftaran berhasil! Akun Anda telah aktif.',
      });

      if (data.accessToken) {
        localStorage.setItem('dapur_token', data.accessToken);
        localStorage.setItem('dapur_user', JSON.stringify(data.user));
      }

      setTimeout(() => {
        onSuccessRegister?.(formData.email);
        onSwitchToLogin();
      }, 1500);
    } catch (err: unknown) {
      const error = err as Error;
      setMessage({
        type: 'error',
        text: error.message || 'Kode verifikasi salah atau kedaluwarsa.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between p-6 sm:p-8 bg-[#fffdfa] maroon-spine-shadow-right">
      {/* Decorative Book Paper Edge Overlay (Right Page outer border on right) */}
      <div className="absolute inset-0 pointer-events-none border-r-[6px] border-[#6b1422]/15" />

      {/* Header: Warisan Sendok */}
      <div className="flex items-center justify-between border-b border-[#7a1523]/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#fcedef] flex items-center justify-center border border-[#7a1523]/25 shadow-2xs">
            <svg className="w-4 h-4 text-[#7a1523]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2C8.5 2 6 5.5 6 9c0 3 2 5.5 5 5.9V21a1 1 0 0 0 2 0v-6.1c3-.4 5-2.9 5-5.9 0-3.5-2.5-7-6-7z" fill="currentColor" fillOpacity="0.2" />
            </svg>
          </div>
          <div>
            <h3 className="text-xs font-bold tracking-wider uppercase text-[#420810] font-serif">
              Warisan Sendok
            </h3>
            <p className="text-[10px] text-[#801825]/70 font-sans">Buku Resep Kuliner</p>
          </div>
        </div>
        {/* LANGKAH 1/2 polos sama dengan desain halaman */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono tracking-widest text-[#7a1523]/60 uppercase font-semibold">
            {step === 'request-otp' ? 'LANGKAH 1/2' : 'LANGKAH 2/2'}
          </span>
          <span className="text-[#7a1523]/30 text-xs">•</span>
          <span className="text-[10px] font-mono tracking-widest text-[#7a1523]/60 uppercase font-semibold">
            Hal . 04
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="my-auto py-2">
        <div className="mb-4 text-center">
          <span className="inline-block px-3 py-0.5 mb-1.5 text-[11px] font-serif italic text-[#7a1523] bg-[#fcedef] rounded-full border border-[#7a1523]/20">
            Lembaran Baru • Registrasi
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-extrabold text-[#38070e] tracking-tight">
            {step === 'request-otp' ? 'Buka Buku Resep Baru' : 'Verifikasi Kode OTP'}
          </h2>
          <p className="text-xs text-stone-600 mt-1 max-w-xs mx-auto">
            {step === 'request-otp'
              ? 'Daftar dan mulailah membagikan kreasi video resep masakan Anda.'
              : `Masukkan 6-digit kode OTP yang kami kirim ke ${formData.email}`}
          </p>
        </div>

        {/* Feedback Message */}
        {message && (
          <div
            className={`mb-3 p-2.5 rounded-lg flex items-start gap-2 text-xs ${
              message.type === 'error'
                ? 'bg-rose-50 text-rose-900 border border-rose-200'
                : message.type === 'success'
                ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                : 'bg-amber-50 text-amber-900 border border-amber-200'
            }`}
          >
            {message.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            )}
            <p className="font-medium">{message.text}</p>
          </div>
        )}

        {/* STEP 1: FORM INPUTS */}
        {step === 'request-otp' ? (
          <form onSubmit={handleRequestOtp} className="space-y-2.5">
            {/* Full Name & Username */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-[#420810] mb-0.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-stone-400">
                    <User className="w-3.5 h-3.5 text-[#7a1523]/60" />
                  </div>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    placeholder="Nama Lengkap Anda"
                    className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#faf6f0] border border-[#7a1523]/20 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-hidden focus:ring-2 focus:ring-[#7a1523]/30 focus:border-[#7a1523] shadow-inner"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#420810] mb-0.5">
                  Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-stone-400">
                    <AtSign className="w-3.5 h-3.5 text-[#7a1523]/60" />
                  </div>
                  <input
                    type="text"
                    required
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                    placeholder="usernamereferensi"
                    className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#faf6f0] border border-[#7a1523]/20 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-hidden focus:ring-2 focus:ring-[#7a1523]/30 focus:border-[#7a1523] shadow-inner"
                  />
                </div>
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-[11px] font-semibold text-[#420810] mb-0.5">
                Alamat Email (Pengiriman OTP)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-stone-400">
                  <Mail className="w-3.5 h-3.5 text-[#7a1523]/60" />
                </div>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="emailanda@gmail.com"
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#faf6f0] border border-[#7a1523]/20 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-hidden focus:ring-2 focus:ring-[#7a1523]/30 focus:border-[#7a1523] shadow-inner"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-[11px] font-semibold text-[#420810] mb-0.5">
                Kata Sandi
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-stone-400">
                  <Lock className="w-3.5 h-3.5 text-[#7a1523]/60" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-8 pr-9 py-1.5 text-xs bg-[#faf6f0] border border-[#7a1523]/20 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-hidden focus:ring-2 focus:ring-[#7a1523]/30 focus:border-[#7a1523] shadow-inner"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  title={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-stone-400 hover:text-[#7a1523] focus:outline-hidden cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-3 py-2.5 px-4 bg-gradient-to-r from-[#7a1523] to-[#550c16] hover:from-[#64101b] hover:to-[#420810] text-[#fff8f0] rounded-lg font-medium text-xs sm:text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed group"
            >
              {isLoading ? (
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  <span>Kirim Kode OTP Verifikasi</span>
                </>
              )}
            </button>
          </form>
        ) : (
          /* STEP 2: OTP VERIFICATION */
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#420810] text-center mb-2">
                Masukkan 6 Digit Kode OTP
              </label>
              <div className="relative max-w-[240px] mx-auto">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                  <KeyRound className="w-4 h-4 text-[#7a1523]/60" />
                </div>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={formData.otpCode}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      otpCode: e.target.value.replace(/\D/g, ''),
                    })
                  }
                  placeholder="123456"
                  className="w-full pl-9 pr-3 py-2.5 text-center tracking-[0.5em] font-mono text-lg font-bold bg-[#faf6f0] border-2 border-[#7a1523] rounded-lg text-[#38070e] focus:outline-hidden focus:ring-3 focus:ring-[#7a1523]/30"
                  autoFocus
                />
              </div>
              <p className="text-[11px] text-center text-stone-500 mt-1.5">
                Masa berlaku kode 5 menit
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading || formData.otpCode.length < 6}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-emerald-800 to-teal-900 hover:from-emerald-900 hover:to-teal-950 text-white rounded-lg font-medium text-xs sm:text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isLoading ? (
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Verifikasi & Buka Dapur</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => setStep('request-otp')}
                className="text-[#7a1523] hover:text-[#420810] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Ubah Data</span>
              </button>
              <button
                type="button"
                onClick={handleRequestOtp}
                className="text-[#7a1523] hover:text-[#420810] hover:underline cursor-pointer"
              >
                Kirim Ulang OTP
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Switch to Login: Plain clickable text "Sudah punya akun resep?" */}
      <div className="pt-3 border-t border-[#7a1523]/10 flex items-center justify-center text-xs">
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-[#7a1523] hover:text-[#420810] hover:underline cursor-pointer transition-colors py-1 px-2 font-medium text-xs sm:text-[13px]"
        >
          Sudah punya akun resep?
        </button>
      </div>
    </div>
  );
};
