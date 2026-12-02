import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  User, 
  Mail, 
  ShieldCheck, 
  Award, 
  BookOpen, 
  Heart, 
  Globe, 
  PlusCircle, 
  LogOut, 
  ChefHat, 
  Sparkles, 
  CheckCircle2, 
  Edit3, 
  Check, 
  Calendar,
  Activity,
  Trash2,
  Clock,
  MapPin,
  ExternalLink,
  Camera
} from 'lucide-react';
import { apiUrl } from '../lib/api';
import { UserRecipe } from './MainDashboard';
import { ALL_195_COUNTRIES } from '../data/countries195';

export interface UserAccountData {
  id?: string;
  displayName?: string;
  username?: string;
  email?: string;
  avatarUrl?: string;
  role?: string;
  bio?: string;
  createdAt?: string;
}

interface AccountSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccountData;
  recipes: UserRecipe[];
  onOpenPostModal: () => void;
  onSelectRecipeDetail: (recipe: UserRecipe) => void;
  onDeleteRecipe?: (recipeId: string) => void;
  onUpdateUser?: (updated: UserAccountData) => void;
  onLogout: () => void;
}

export const AccountSidebar: React.FC<AccountSidebarProps> = ({
  isOpen,
  onClose,
  user,
  recipes,
  onOpenPostModal,
  onSelectRecipeDetail,
  onDeleteRecipe,
  onUpdateUser,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<'details' | 'recipes'>('details');
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioInput, setBioInput] = useState(user.bio || 'Pencinta seni memasak dan penjelajah ragam kuliner khas 195 negara dunia.');
  const [isEditingName, setIsEditingName] = useState(false);
  const [displayNameInput, setDisplayNameInput] = useState(user.displayName || 'Koki Warisan Sendok');

  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Silakan pilih file gambar (JPG, PNG, WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran foto terlalu besar (maksimal 5MB).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Url = event.target?.result as string;
      if (base64Url) {
        const updated: UserAccountData = {
          ...user,
          avatarUrl: base64Url,
        };
        localStorage.setItem('dapur_user', JSON.stringify(updated));

        // Save persistent profile by email and username so it is NEVER lost on logout
        const userKeys = [user.email, user.username].filter(Boolean) as string[];
        userKeys.forEach((k) => {
          try {
            const key = k.toLowerCase();
            const existing = JSON.parse(localStorage.getItem(`dapur_profile_custom_${key}`) || '{}');
            localStorage.setItem(
              `dapur_profile_custom_${key}`,
              JSON.stringify({ ...existing, avatarUrl: base64Url })
            );
          } catch (e) {
            console.warn(e);
          }
        });

        // Sync to backend database
        try {
          const token = localStorage.getItem('dapur_token');
          if (token) {
            fetch(apiUrl('/api/users/me'), {
              method: 'PATCH',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({ avatarUrl: base64Url }),
            }).catch(() => {});
          }
        } catch (e) {}

        onUpdateUser?.(updated);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Filter recipes posted by this user
  const userPostedRecipes = recipes.filter(
    (r) => r.author === user.displayName || (user.username && r.authorUsername === user.username)
  );

  const totalLikes = userPostedRecipes.reduce((sum, r) => sum + (r.likes || 0), 0);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when sidebar is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleSaveProfile = () => {
    const updated: UserAccountData = {
      ...user,
      displayName: displayNameInput.trim() || user.displayName || 'Koki',
      bio: bioInput.trim() || user.bio,
    };
    localStorage.setItem('dapur_user', JSON.stringify(updated));

    const userKeys = [user.email, user.username].filter(Boolean) as string[];
    userKeys.forEach((k) => {
      try {
        const key = k.toLowerCase();
        const existing = JSON.parse(localStorage.getItem(`dapur_profile_custom_${key}`) || '{}');
        localStorage.setItem(
          `dapur_profile_custom_${key}`,
          JSON.stringify({
            ...existing,
            displayName: updated.displayName,
            bio: updated.bio,
          })
        );
      } catch (e) {
        console.warn(e);
      }
    });

    try {
      const token = localStorage.getItem('dapur_token');
      if (token) {
        fetch(apiUrl('/api/users/me'), {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            displayName: updated.displayName,
            bio: updated.bio,
          }),
        }).catch(() => {});
      }
    } catch (e) {}

    onUpdateUser?.(updated);
    setIsEditingBio(false);
    setIsEditingName(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-black/55 backdrop-blur-xs transition-opacity cursor-pointer"
        aria-hidden="true"
      />

      {/* Sidebar Panel Container */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <aside 
          className="w-screen max-w-md sm:max-w-lg bg-[#fffdfa] shadow-2xl border-l border-[#7a1523]/20 flex flex-col h-full transform transition-all duration-300 ease-out"
          role="dialog"
          aria-modal="true"
        >
          {/* ========================================================================= */}
          {/* SIDEBAR HEADER                                                            */}
          {/* ========================================================================= */}
          <div className="px-5 py-4 border-b border-[#7a1523]/15 flex items-center justify-between bg-gradient-to-r from-[#fffdfa] to-[#fcedef]/40">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#7a1523] text-amber-100 flex items-center justify-center shadow-xs border border-amber-300/30">
                <ChefHat className="w-5 h-5 text-amber-200" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-serif font-black text-[#38070e] flex items-center gap-1.5">
                  <span>Data Akun Pengguna</span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-sans font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                    Aktif
                  </span>
                </h2>
                <p className="text-[11px] text-[#7a1523]/70 font-sans">
                  Profil Koki & Informasi Lengkap Akun
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-stone-100 hover:bg-[#fcedef] hover:text-[#7a1523] text-stone-600 flex items-center justify-center transition-colors cursor-pointer"
              title="Tutup Sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* ========================================================================= */}
          {/* SIDEBAR SCROLLABLE CONTENT                                                */}
          {/* ========================================================================= */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {/* HERO PROFILE CARD */}
            <div className="relative rounded-2xl bg-gradient-to-br from-[#7a1523] via-[#5c0d18] to-[#38070e] text-white p-5 shadow-lg border border-amber-300/20 overflow-hidden">
              {/* Decorative culinary background watermark */}
              <div className="absolute -right-6 -bottom-6 w-32 h-32 opacity-10 pointer-events-none text-white">
                <ChefHat className="w-full h-full" />
              </div>

              <div className="flex items-start gap-4 relative z-10">
                {/* Large Clickable Avatar for Changing Profile Picture (PP) */}
                <div className="relative shrink-0">
                  <input
                    type="file"
                    ref={avatarInputRef}
                    onChange={handleAvatarFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                  <div
                    onClick={() => avatarInputRef.current?.click()}
                    className="group relative w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-gradient-to-br from-amber-200 to-amber-500 text-[#38070e] flex items-center justify-center font-serif font-black text-2xl shadow-md border-2 border-white/40 overflow-hidden cursor-pointer hover:border-amber-300 transition-all"
                    title="Klik untuk ganti foto profil (PP)"
                  >
                    {user.avatarUrl ? (
                      <img 
                        src={user.avatarUrl} 
                        alt={user.displayName} 
                        className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform" 
                      />
                    ) : (
                      (user.displayName || user.username || 'K')[0].toUpperCase()
                    )}

                    {/* Camera overlay on hover / touch */}
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-2xs opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity">
                      <Camera className="w-5 h-5 text-amber-200" />
                      <span className="text-[9px] font-bold mt-0.5 text-amber-100">Ganti Foto</span>
                    </div>
                  </div>
                </div>

                {/* Name, Handle & Status */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="text-base sm:text-lg font-serif font-black tracking-wide text-white truncate">
                      {user.displayName || user.username || 'Koki Warisan Sendok'}
                    </h3>
                  </div>

                  <p className="text-xs font-mono text-amber-200/90 truncate mt-0.5">
                    @{user.username || (user.email ? user.email.split('@')[0] : 'koki.warisan')}
                  </p>

                  <p className="text-[11px] text-amber-100/75 truncate flex items-center gap-1 mt-1">
                    <Mail className="w-3 h-3 text-amber-200" />
                    <span>{user.email || 'Email belum ditautkan'}</span>
                  </p>

                  <div className="mt-2.5 flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold text-amber-100 backdrop-blur-xs border border-white/10">
                      <Sparkles className="w-3 h-3 text-amber-300" />
                      <span>{user.role || 'Koki Kreator'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 text-[10px] font-semibold border border-emerald-400/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Terverifikasi</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Bio snippet */}
              <div className="mt-4 pt-3 border-t border-white/10 text-xs text-amber-100/80 italic leading-relaxed">
                "{user.bio || 'Menjelajahi resep tradisional khas daerah dari 195 negara di dunia.'}"
              </div>
            </div>

            {/* QUICK STATS GRID */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="bg-[#fcedef]/70 p-3 rounded-xl border border-[#7a1523]/15 text-center">
                <div className="w-7 h-7 mx-auto rounded-lg bg-[#7a1523] text-amber-200 flex items-center justify-center mb-1 shadow-2xs">
                  <BookOpen className="w-4 h-4" />
                </div>
                <p className="text-base sm:text-lg font-black font-serif text-[#38070e]">
                  {userPostedRecipes.length}
                </p>
                <p className="text-[10px] font-bold text-[#7a1523]/80 uppercase tracking-wider">
                  Resep Post
                </p>
              </div>

              <div className="bg-[#fcedef]/70 p-3 rounded-xl border border-[#7a1523]/15 text-center">
                <div className="w-7 h-7 mx-auto rounded-lg bg-rose-600 text-white flex items-center justify-center mb-1 shadow-2xs">
                  <Heart className="w-4 h-4 fill-white" />
                </div>
                <p className="text-base sm:text-lg font-black font-serif text-[#38070e]">
                  {totalLikes}
                </p>
                <p className="text-[10px] font-bold text-[#7a1523]/80 uppercase tracking-wider">
                  Suka Didapat
                </p>
              </div>

              <div className="bg-[#fcedef]/70 p-3 rounded-xl border border-[#7a1523]/15 text-center">
                <div className="w-7 h-7 mx-auto rounded-lg bg-amber-600 text-white flex items-center justify-center mb-1 shadow-2xs">
                  <Globe className="w-4 h-4" />
                </div>
                <p className="text-base sm:text-lg font-black font-serif text-[#38070e]">
                  195
                </p>
                <p className="text-[10px] font-bold text-[#7a1523]/80 uppercase tracking-wider">
                  Negara Dunia
                </p>
              </div>
            </div>

            {/* TAB SELECTION: DATA AKUN VS RESEP SAYA */}
            <div className="flex border-b border-[#7a1523]/15 pb-0">
              <button
                onClick={() => setActiveTab('details')}
                className={`flex-1 pb-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-2 ${
                  activeTab === 'details'
                    ? 'border-[#7a1523] text-[#7a1523]'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Rincian Akun</span>
              </button>

              <button
                onClick={() => setActiveTab('recipes')}
                className={`flex-1 pb-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-b-2 ${
                  activeTab === 'recipes'
                    ? 'border-[#7a1523] text-[#7a1523]'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Resep Saya ({userPostedRecipes.length})</span>
              </button>
            </div>

            {/* TAB CONTENT 1: DATA AKUN LENGKAP */}
            {activeTab === 'details' && (
              <div className="space-y-4 animate-fadeIn">
                {/* Editable Profile Fields */}
                <div className="bg-white rounded-2xl p-4 border border-[#7a1523]/15 shadow-2xs space-y-3.5">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                    <h4 className="text-xs font-bold text-[#38070e] uppercase tracking-wider flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#7a1523]" />
                      <span>Data Identitas Koki</span>
                    </h4>

                    {(!isEditingName && !isEditingBio) ? (
                      <button
                        onClick={() => {
                          setIsEditingName(true);
                          setIsEditingBio(true);
                        }}
                        className="text-[11px] font-bold text-[#7a1523] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit Profil</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleSaveProfile}
                          className="px-2.5 py-1 rounded-lg bg-[#7a1523] text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer hover:bg-[#600d19]"
                        >
                          <Check className="w-3 h-3" />
                          <span>Simpan</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsEditingName(false);
                            setIsEditingBio(false);
                          }}
                          className="px-2 py-1 rounded-lg bg-stone-100 text-stone-600 text-[10px] font-medium cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Field: Display Name */}
                  <div>
                    <label className="text-[10px] font-semibold text-stone-500 block mb-1">
                      Nama Tampilan Koki
                    </label>
                    {isEditingName ? (
                      <input
                        type="text"
                        value={displayNameInput}
                        onChange={(e) => setDisplayNameInput(e.target.value)}
                        className="w-full text-xs font-medium px-3 py-1.5 rounded-lg border border-[#7a1523]/30 bg-[#fffdfa] focus:outline-hidden focus:ring-1 focus:ring-[#7a1523]"
                        placeholder="Masukkan nama tampilan"
                      />
                    ) : (
                      <p className="text-xs font-bold text-[#38070e]">
                        {user.displayName || 'Koki Warisan Sendok'}
                      </p>
                    )}
                  </div>

                  {/* Field: Username */}
                  <div>
                    <label className="text-[10px] font-semibold text-stone-500 block mb-1">
                      Username Sistem (@handle)
                    </label>
                    <p className="text-xs font-mono font-bold text-[#7a1523] bg-[#fcedef]/40 px-2.5 py-1 rounded-lg border border-[#7a1523]/10 inline-block">
                      @{user.username || (user.email ? user.email.split('@')[0] : 'koki')}
                    </p>
                  </div>

                  {/* Field: Email */}
                  <div>
                    <label className="text-[10px] font-semibold text-stone-500 block mb-1">
                      Alamat Email Terdaftar
                    </label>
                    <div className="flex items-center justify-between text-xs font-medium text-stone-800 bg-stone-50 px-3 py-1.5 rounded-lg border border-stone-200">
                      <span className="truncate">{user.email || 'Email belum ditautkan'}</span>
                      <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 shrink-0">
                        ✓ Terverifikasi
                      </span>
                    </div>
                  </div>

                  {/* Field: Bio */}
                  <div>
                    <label className="text-[10px] font-semibold text-stone-500 block mb-1">
                      Bio Koki / Deskripsi Diri
                    </label>
                    {isEditingBio ? (
                      <textarea
                        value={bioInput}
                        onChange={(e) => setBioInput(e.target.value)}
                        rows={3}
                        className="w-full text-xs font-medium p-2.5 rounded-lg border border-[#7a1523]/30 bg-[#fffdfa] focus:outline-hidden focus:ring-1 focus:ring-[#7a1523]"
                        placeholder="Tuliskan bio atau keahlian memasak Anda..."
                      />
                    ) : (
                      <p className="text-xs text-stone-700 leading-relaxed bg-[#fbf9f4] p-2.5 rounded-lg border border-stone-100">
                        {user.bio || 'Pencinta seni memasak dan penjelajah ragam kuliner khas 195 negara dunia.'}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT 2: RESEP BUATAN SAYA */}
            {activeTab === 'recipes' && (
              <div className="space-y-3 animate-fadeIn">
                {userPostedRecipes.length === 0 ? (
                  <div className="text-center py-8 px-4 bg-white rounded-2xl border border-dashed border-[#7a1523]/30">
                    <div className="w-12 h-12 mx-auto rounded-full bg-[#fcedef] text-[#7a1523] flex items-center justify-center mb-3">
                      <ChefHat className="w-6 h-6" />
                    </div>
                    <h4 className="text-sm font-bold text-[#38070e]">Belum Ada Resep Diposting</h4>
                    <p className="text-xs text-stone-600 mt-1 max-w-xs mx-auto">
                      Anda belum membagikan kreasi masakan khas daerah. Jadilah yang pertama membagikan resep istimewa Anda!
                    </p>
                    <button
                      onClick={() => {
                        onClose();
                        onOpenPostModal();
                      }}
                      className="mt-4 px-4 py-2 rounded-xl bg-gradient-to-r from-[#7a1523] to-[#500a12] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm hover:shadow-md cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4 text-amber-300" />
                      <span>Posting Resep Pertamamu</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                      Daftar Kreasi Resep Anda ({userPostedRecipes.length})
                    </p>

                    {userPostedRecipes.map((item) => {
                      const country = ALL_195_COUNTRIES.find((c) => c.id === item.countryId);
                      return (
                        <div
                          key={item.id}
                          className="bg-white rounded-xl p-3 border border-[#7a1523]/15 shadow-2xs hover:shadow-sm transition-all flex items-center justify-between gap-3 group"
                        >
                          <div 
                            onClick={() => {
                              onSelectRecipeDetail(item);
                            }}
                            className="flex items-center gap-3 cursor-pointer min-w-0 flex-1"
                          >
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              className="w-14 h-14 rounded-lg object-cover shrink-0 border border-stone-200 group-hover:scale-105 transition-transform"
                            />
                            <div className="min-w-0 flex-1">
                              <h5 className="text-xs font-bold text-[#38070e] truncate group-hover:text-[#7a1523] transition-colors">
                                {item.title}
                              </h5>
                              <p className="text-[10px] text-stone-500 flex items-center gap-1 mt-0.5">
                                <span>{country?.flagEmoji || '🏳️'}</span>
                                <span>{country?.name || 'Internasional'}</span>
                                <span>•</span>
                                <span className="font-semibold text-[#7a1523]">{item.region}</span>
                              </p>
                              <div className="flex items-center gap-2 mt-1 text-[10px] text-stone-500 font-mono">
                                <span>⏱ {item.duration}</span>
                                <span>•</span>
                                <span className="text-rose-600 font-bold flex items-center gap-0.5">
                                  <Heart className="w-2.5 h-2.5 fill-rose-600" />
                                  {item.likes}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => onSelectRecipeDetail(item)}
                              className="p-1.5 rounded-lg text-stone-500 hover:text-[#7a1523] hover:bg-[#fcedef] transition-colors cursor-pointer"
                              title="Buka Detail Resep"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>

                            {onDeleteRecipe && (
                              <button
                                onClick={() => {
                                  if (confirm(`Yakin ingin menghapus resep "${item.title}"?`)) {
                                    onDeleteRecipe(item.id);
                                  }
                                }}
                                className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                title="Hapus Resep"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ========================================================================= */}
          {/* SIDEBAR FOOTER: ACTION BUTTONS                                            */}
          {/* ========================================================================= */}
          <div className="p-4 sm:p-5 border-t border-[#7a1523]/15 bg-[#fffdfa] space-y-2.5">
            {/* Quick Post Button */}
            <button
              onClick={() => {
                onClose();
                onOpenPostModal();
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#7a1523] to-[#500a12] hover:from-[#64101b] hover:to-[#38070e] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-amber-200" />
              <span>Posting Resep Baru</span>
            </button>

            {/* Logout Button */}
            <button
              onClick={() => {
                if (confirm('Apakah Anda yakin ingin keluar dari akun?')) {
                  onClose();
                  onLogout();
                }
              }}
              className="w-full py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center justify-center gap-2 border border-rose-200/80 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-rose-600" />
              <span>Keluar dari Akun Koki</span>
            </button>

            <p className="text-[10px] text-center text-stone-400 font-mono pt-1">
              Warisan Sendok v1.0 • Pustaka Resep Kuliner 195 Negara Dunia
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
