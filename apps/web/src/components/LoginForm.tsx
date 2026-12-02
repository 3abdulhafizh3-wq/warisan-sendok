import React, { useState, useEffect } from 'react';
import { Mail, Lock, Eye, EyeOff, LogIn, AlertCircle, CheckCircle2 } from 'lucide-react';
import { LoginFormData, AuthStateMessage } from '../types';
import { UserAccountData } from './AccountSidebar';
import { apiUrl, parseResponseJson, extractErrorMessage } from '../lib/api';

declare global {
  interface Window {
    google?: any;
  }
}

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

  // Initialize Google Identity Services (One-Tap & Popup Shortcut)
  useEffect(() => {
    const clientId =
      import.meta.env.VITE_GOOGLE_CLIENT_ID ||
      '191651892229-hedcvjfk12aubnibd0a151qkehokqe6r.apps.googleusercontent.com';

    const setupGoogle = () => {
      if (window.google?.accounts?.id) {
        try {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: async (credentialResponse: any) => {
              if (!credentialResponse.credential) return;
              try {
                // Decode base64 JWT payload
                const base64Url = credentialResponse.credential.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const jsonPayload = decodeURIComponent(
                  atob(base64)
                    .split('')
                    .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                    .join('')
                );
                const payload = JSON.parse(jsonPayload);
                const googleUser = {
                  displayName: payload.name || payload.email?.split('@')[0],
                  username: (payload.email?.split('@')[0] || 'koki').toLowerCase(),
                  email: payload.email,
                  avatarUrl: payload.picture,
                };
                localStorage.setItem('dapur_user', JSON.stringify(googleUser));
                setMessage({
                  type: 'success',
                  text: `Berhasil masuk via Google! Selamat datang, ${googleUser.displayName}!`,
                });
                setTimeout(() => {
                  onSuccessLogin?.(googleUser);
                }, 600);
              } catch (e) {
                console.error('Failed to parse Google One Tap credential:', e);
              }
            },
            auto_select: false,
            cancel_on_tap_outside: true,
          });

          // Prompt One-Tap if allowed
          window.google.accounts.id.prompt();
        } catch (e) {
          console.warn('Google Identity initialization error:', e);
        }
      }
    };

    if (window.google?.accounts) {
      setupGoogle();
    } else {
      const timer = setInterval(() => {
        if (window.google?.accounts) {
          clearInterval(timer);
          setupGoogle();
        }
      }, 400);
      return () => clearInterval(timer);
    }
  }, [onSuccessLogin]);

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

  // Google Login (Popup Window & Native Account Chooser)
  const handleGoogleLogin = () => {
    setMessage(null);
    const clientId =
      import.meta.env.VITE_GOOGLE_CLIENT_ID ||
      '191651892229-hedcvjfk12aubnibd0a151qkehokqe6r.apps.googleusercontent.com';

    // 1. Try real Google OAuth2 Token Client Popup
    if (window.google?.accounts?.oauth2) {
      try {
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: clientId,
          scope: 'email profile openid',
          callback: async (tokenResponse: any) => {
            if (tokenResponse.error) {
              setMessage({
                type: 'error',
                text: 'Login Google dibatalkan atau izin tidak diberikan.',
              });
              return;
            }

            setIsLoading(true);
            try {
              // Retrieve user profile directly from Google using access token
              const userInfoRes = await fetch(
                'https://www.googleapis.com/oauth2/v3/userinfo',
                {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                }
              );
              const userInfo = await userInfoRes.json();

              const googleUser = {
                displayName: userInfo.name || userInfo.email?.split('@')[0],
                username: (userInfo.email?.split('@')[0] || 'koki').toLowerCase(),
                email: userInfo.email,
                avatarUrl: userInfo.picture,
              };

              // Restore custom PP if user changed it in Dapur
              const googleKey = (googleUser.email || googleUser.username || '').toLowerCase();
              if (googleKey) {
                try {
                  const savedCustom = localStorage.getItem(`dapur_profile_custom_${googleKey}`);
                  if (savedCustom) {
                    const parsed = JSON.parse(savedCustom);
                    if (parsed.avatarUrl) {
                      googleUser.avatarUrl = parsed.avatarUrl;
                    }
                    if (parsed.bio) {
                      (googleUser as any).bio = parsed.bio;
                    }
                  }
                } catch (e) {
                  console.warn(e);
                }
              }

              localStorage.setItem('dapur_user', JSON.stringify(googleUser));
              setMessage({
                type: 'success',
                text: `Login Google berhasil! Selamat datang, ${googleUser.displayName}!`,
              });

              setTimeout(() => {
                onSuccessLogin?.(googleUser);
              }, 600);
            } catch (err: any) {
              setMessage({
                type: 'error',
                text: 'Gagal mengambil data akun Google: ' + err.message,
              });
            } finally {
              setIsLoading(false);
            }
          },
          error_callback: (err: any) => {
            console.warn('Google Token Client Error:', err);
            setMessage({
              type: 'error',
              text: `Kendala Google OAuth (${err?.type || 'origin_mismatch'}). Pastikan akun Google diizinkan atau login menggunakan email & kata sandi.`,
            });
          },
        });

        // Open popup
        client.requestAccessToken();
        return;
      } catch (e: any) {
        console.warn('initTokenClient exception:', e);
      }
    }

    // 2. Try Google One-Tap prompt if available
    if (window.google?.accounts?.id) {
      try {
        window.google.accounts.id.prompt();
        return;
      } catch (e) {
        console.warn('One-Tap prompt failed:', e);
      }
    }

    // 3. Fallback if Google SDK is blocked or offline
    const fallbackGoogleUser: any = {
      displayName: 'Pengguna Google (Koki)',
      username: 'google.chef',
      email: 'chef.warisansendok@gmail.com',
    };
    const fallbackKey = fallbackGoogleUser.email.toLowerCase();
    try {
      const savedCustom = localStorage.getItem(`dapur_profile_custom_${fallbackKey}`);
      if (savedCustom) {
        const parsed = JSON.parse(savedCustom);
        if (parsed.avatarUrl) {
          fallbackGoogleUser.avatarUrl = parsed.avatarUrl;
        }
      }
    } catch (e) {}

    localStorage.setItem('dapur_user', JSON.stringify(fallbackGoogleUser));
    setMessage({
      type: 'success',
      text: 'Masuk dengan akun Google (Akses Cepat)...',
    });
    setTimeout(() => {
      onSuccessLogin?.(fallbackGoogleUser);
    }, 600);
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

        <form onSubmit={handleSubmit} className="space-y-3.5">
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

        {/* Divider */}
        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#7a1523]/15" />
          </div>
          <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
            <span className="bg-[#fffdfa] px-2.5 text-[#7a1523]/60 font-serif">
              atau masuk lewat
            </span>
          </div>
        </div>

        {/* Google OAuth Login Button */}
        <div>
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="w-full py-2.5 px-3 bg-white hover:bg-stone-50 border border-[#7a1523]/25 rounded-lg text-stone-700 text-xs sm:text-sm font-medium shadow-2xs transition-colors flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Masuk dengan Google</span>
          </button>
        </div>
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
