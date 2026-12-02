import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, LogIn, AlertCircle, CheckCircle2 } from 'lucide-react';
import { LoginFormData, AuthStateMessage } from '../types';
import { UserAccountData } from './AccountSidebar';
import { apiUrl, parseResponseJson, extractErrorMessage } from '../lib/api';

interface LoginFormProps {
  onSwitchToRegister: () => void;
  onSuccessLogin?: (user: UserAccountData) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onSwitchToRegister,
  onSuccessLogin,
}) => {
  const [formData, setFormData] = useState<LoginFormData>({
    emailOrUsername: '',
    password: '',
    rememberMe: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<AuthStateMessage | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!formData.emailOrUsername.trim() || !formData.password.trim()) {
      setMessage({
        type: 'error',
        text: 'Mohon isi email/username dan kata sandi Anda.',
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrUsername: formData.emailOrUsername,
          password: formData.password,
        }),
      });

      const data = await parseResponseJson(response);

      if (!response.ok) {
        throw new Error(extractErrorMessage(data, 'Gagal masuk. Periksa kembali akun Anda.'));
      }

      setMessage({
        type: 'success',
        text: `Selamat datang kembali, ${data.user?.displayName || 'Koki'}! Membuka buku resep...`,
      });

      const userPayload = data.user || {
        displayName: formData.emailOrUsername.split('@')[0],
        email: formData.emailOrUsername,
      };

      // Restore custom profile picture (PP) if previously saved on this device
      const userKey = (userPayload.email || userPayload.username || formData.emailOrUsername).toLowerCase();
      if (userKey) {
        try {
          const savedCustom = localStorage.getItem(`dapur_profile_custom_${userKey}`);
          if (savedCustom) {
            const parsed = JSON.parse(savedCustom);
            if (parsed.avatarUrl) {
              userPayload.avatarUrl = parsed.avatarUrl;
            }
            if (parsed.bio && !userPayload.bio) {
              userPayload.bio = parsed.bio;
            }
            if (parsed.displayName && !userPayload.displayName) {
              userPayload.displayName = parsed.displayName;
            }
          }
        } catch (e) {
          console.warn(e);
        }
      }

      if (data.accessToken) {
        localStorage.setItem('dapur_token', data.accessToken);
        localStorage.setItem('dapur_user', JSON.stringify(userPayload));
      }

      setTimeout(() => {
        onSuccessLogin?.(userPayload);
      }, 700);
    } catch (err: unknown) {
      const error = err as Error;
      setMessage({
        type: 'error',
        text: error.message || 'Terjadi kendala saat menghubungi server dapur.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between p-6 sm:p-8 bg-[#fffdfa] maroon-spine-shadow-right">
      {/* Decorative Book Paper Edge Overlay (Right Page outer border on right) */}
      <div className="absolute inset-0 pointer-events-none border-r-[6px] border-[#6b1422]/15" />

      {/* Top Header: Warisan Sendok */}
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
        <div>
          <span className="text-[10px] font-mono tracking-widest text-[#7a1523]/60 uppercase font-semibold">
            Hal . 02
          </span>
        </div>
      </div>

      {/* Form Content */}
      <div className="my-auto py-2">
        <div className="mb-5 text-center">
          <span className="inline-block px-3 py-0.5 mb-1.5 text-[11px] font-serif italic text-[#7a1523] bg-[#fcedef] rounded-full border border-[#7a1523]/20">
            Bab Pembuka • Masuk
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-extrabold text-[#38070e] tracking-tight">
            Masuk ke Dapur
          </h2>
          <p className="text-xs text-stone-600 mt-1 max-w-xs mx-auto">
            Buka lembaran resep favorit & video tutorial memasak Anda.
          </p>
        </div>

        {/* Feedback Message */}
        {message && (
          <div
            className={`mb-4 p-2.5 rounded-lg flex items-start gap-2 text-xs ${
              message.type === 'error'
                ? 'bg-rose-50 text-rose-900 border border-rose-200'
                : 'bg-emerald-50 text-emerald-900 border border-emerald-200'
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

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email / Username */}
          <div>
            <label className="block text-xs font-semibold text-[#420810] mb-1">
              Email atau Username
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                <Mail className="w-4 h-4 text-[#7a1523]/60" />
              </div>
              <input
                type="text"
                required
                value={formData.emailOrUsername}
                onChange={(e) =>
                  setFormData({ ...formData, emailOrUsername: e.target.value })
                }
                placeholder="nama@email.com atau @username"
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-[#faf6f0] border border-[#7a1523]/20 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-hidden focus:ring-2 focus:ring-[#7a1523]/30 focus:border-[#7a1523] transition-all shadow-inner"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-[#420810]">
                Kata Sandi
              </label>
              <a
                href="#forgot-password"
                onClick={(e) => {
                  e.preventDefault();
                  alert('Fitur pemulihan sandi dapat menggunakan email terdaftar.');
                }}
                className="text-[11px] text-[#7a1523] hover:text-[#420810] hover:underline"
              >
                Lupa sandi?
              </a>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                <Lock className="w-4 h-4 text-[#7a1523]/60" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                placeholder="Masukkan kata sandi Anda"
                className="w-full pl-9 pr-9 py-2 text-xs sm:text-sm bg-[#faf6f0] border border-[#7a1523]/20 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-hidden focus:ring-2 focus:ring-[#7a1523]/30 focus:border-[#7a1523] transition-all shadow-inner"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                title={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-[#7a1523] focus:outline-hidden cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Remember me */}
          <div className="flex items-center">
            <input
              id="remember-me"
              type="checkbox"
              checked={formData.rememberMe}
              onChange={(e) =>
                setFormData({ ...formData, rememberMe: e.target.checked })
              }
              className="w-3.5 h-3.5 text-[#7a1523] border-stone-300 rounded-sm focus:ring-[#7a1523] accent-[#7a1523] cursor-pointer"
            />
            <label
              htmlFor="remember-me"
              className="ml-2 text-xs text-stone-600 cursor-pointer select-none"
            >
              Ingat saya di perangkat ini
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 py-2.5 px-4 bg-gradient-to-r from-[#7a1523] to-[#550c16] hover:from-[#64101b] hover:to-[#420810] text-[#fff8f0] rounded-lg font-medium text-xs sm:text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed group"
          >
            {isLoading ? (
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <LogIn className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                <span>Buka Buku Resep (Masuk)</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Switch to Register: Plain clickable text "Belum punya akun resep?" */}
      <div className="pt-3 border-t border-[#7a1523]/10 flex items-center justify-center text-xs">
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="text-[#7a1523] hover:text-[#420810] hover:underline cursor-pointer transition-colors py-1 px-2 font-medium text-xs sm:text-[13px]"
        >
          Belum punya akun resep?
        </button>
      </div>
    </div>
  );
};
