import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  LogOut, 
  Search, 
  Sparkles, 
  Clock, 
  Users, 
  Flame, 
  ChevronRight, 
  ArrowLeft,
  Play, 
  Heart, 
  Bookmark, 
  Share2,
  Globe,
  Check,
  X,
  ChefHat,
  BookOpen,
  PlusCircle,
  MapPin,
  Trash2,
  UtensilsCrossed,
  Filter,
  UploadCloud,
  Camera,
  ImagePlus
} from 'lucide-react';
import { ALL_195_COUNTRIES, Country195Item } from '../data/countries195';
import { AccountSidebar, UserAccountData } from './AccountSidebar';

interface MainDashboardProps {
  user: UserAccountData;
  onUpdateUser?: (updated: UserAccountData) => void;
  onLogout: () => void;
}

type SelectedBook = 'kuliner' | 'roti-kue' | null;

export interface UserRecipe {
  id: string;
  title: string;
  bookType: 'kuliner' | 'roti-kue';
  countryId: string; // ISO 2-letter code lowercase (e.g. 'id', 'jp', 'it')
  region: string;
  category: string;
  duration: string;
  difficulty: 'Mudah' | 'Sedang' | 'Mahir';
  servings: string;
  likes: number;
  imageUrl: string;
  videoUrl?: string;
  author: string;
  authorUsername?: string;
  desc: string;
  ingredients: string[];
  instructions: string[];
  chefTip?: string;
  createdAt: string;
}

export const MainDashboard: React.FC<MainDashboardProps> = ({ user, onUpdateUser, onLogout }) => {
  // Navigation State
  const [selectedBook, setSelectedBook] = useState<SelectedBook>(null);
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<string>('Semua');
  const [countrySearchQuery, setCountrySearchQuery] = useState('');
  const [recipeSearchQuery, setRecipeSearchQuery] = useState('');
  const [selectedAlphabet, setSelectedAlphabet] = useState<string>('Semua');

  // Modals & Popovers
  const [isAccountSidebarOpen, setIsAccountSidebarOpen] = useState(false);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedRecipeDetail, setSelectedRecipeDetail] = useState<UserRecipe | null>(null);

  // Recipes State (Starts EMPTY as requested, populated from localStorage or user posts)
  const [recipes, setRecipes] = useState<UserRecipe[]>(() => {
    try {
      const saved = localStorage.getItem('warisan_sendok_recipes');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleDeleteRecipe = (recipeId: string) => {
    setRecipes((prev) => prev.filter((r) => r.id !== recipeId));
    if (selectedRecipeDetail?.id === recipeId) {
      setSelectedRecipeDetail(null);
    }
  };

  // Sync recipes with localStorage
  useEffect(() => {
    try {
      localStorage.setItem('warisan_sendok_recipes', JSON.stringify(recipes));
    } catch (e) {
      console.error('Failed to sync recipes to storage:', e);
    }
  }, [recipes]);

  const recipeImageInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

  const handleRecipeImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Silakan pilih file gambar (JPG, PNG, WebP).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('Ukuran file foto terlalu besar (maksimal 10MB).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Url = event.target?.result as string;
      if (base64Url) {
        setNewRecipe((prev) => ({ ...prev, imageUrl: base64Url }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePhotoDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingPhoto(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      if (file.size > 10 * 1024 * 1024) {
        alert('Ukuran file foto terlalu besar (maksimal 10MB).');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64Url = event.target?.result as string;
        if (base64Url) {
          setNewRecipe((prev) => ({ ...prev, imageUrl: base64Url }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Form State for Posting New Recipe
  const [newRecipe, setNewRecipe] = useState({
    title: '',
    bookType: 'kuliner' as 'kuliner' | 'roti-kue',
    countryId: 'id', // Default Indonesia
    region: 'Padang',
    category: 'Lauk Utama',
    duration: '30 Menit',
    difficulty: 'Mudah' as 'Mudah' | 'Sedang' | 'Mahir',
    servings: '3-4 Porsi',
    imageUrl: '',
    videoUrl: '',
    desc: '',
    ingredients: ['1 kg Bahan Utama', '5 siung Bawang Merah & Putih', 'Garam & Bumbu Rempah secukupnya'],
    instructions: ['Siapkan semua bahan bersih.', 'Tumis bumbu halus hingga harum.', 'Masak hingga matang dan sajikan hangat.'],
    chefTip: 'Gunakan bahan segar untuk rasa yang paling autentik.',
  });

  // Open Post Modal with smart defaults
  const handleOpenPostModal = (presetCountryId?: string, presetBookType?: 'kuliner' | 'roti-kue') => {
    setNewRecipe((prev) => ({
      ...prev,
      bookType: presetBookType || selectedBook || 'kuliner',
      countryId: presetCountryId || selectedCountryId || 'id',
      region: selectedRegion !== 'Semua' ? selectedRegion : 'Daerah Khas',
      imageUrl: '',
    }));
    setIsPostModalOpen(true);
    setIsAccountSidebarOpen(false);
  };

  // Dynamic ingredient handlers
  const handleAddIngredient = () => {
    setNewRecipe((prev) => ({ ...prev, ingredients: [...prev.ingredients, ''] }));
  };
  const handleUpdateIngredient = (index: number, val: string) => {
    setNewRecipe((prev) => {
      const copy = [...prev.ingredients];
      copy[index] = val;
      return { ...prev, ingredients: copy };
    });
  };
  const handleRemoveIngredient = (index: number) => {
    setNewRecipe((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== index),
    }));
  };

  // Dynamic instruction handlers
  const handleAddInstruction = () => {
    setNewRecipe((prev) => ({ ...prev, instructions: [...prev.instructions, ''] }));
  };
  const handleUpdateInstruction = (index: number, val: string) => {
    setNewRecipe((prev) => {
      const copy = [...prev.instructions];
      copy[index] = val;
      return { ...prev, instructions: copy };
    });
  };
  const handleRemoveInstruction = (index: number) => {
    setNewRecipe((prev) => ({
      ...prev,
      instructions: prev.instructions.filter((_, i) => i !== index),
    }));
  };

  // Handle Submit New Recipe
  const handleSubmitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRecipe.title.trim()) {
      alert('Mohon isi judul resep / nama masakan Anda.');
      return;
    }

    if (!newRecipe.imageUrl) {
      alert('Silakan pilih foto masakan dari perangkat / file Anda terlebih dahulu.');
      return;
    }

    const targetCountry = ALL_195_COUNTRIES.find((c) => c.id === newRecipe.countryId);

    const createdItem: UserRecipe = {
      id: `recipe-${Date.now()}`,
      title: newRecipe.title.trim(),
      bookType: newRecipe.bookType,
      countryId: newRecipe.countryId,
      region: newRecipe.region.trim() || 'Daerah Khas',
      category: newRecipe.category,
      duration: newRecipe.duration,
      difficulty: newRecipe.difficulty,
      servings: newRecipe.servings,
      likes: 1,
      imageUrl: newRecipe.imageUrl,
      videoUrl: newRecipe.videoUrl,
      author: user.displayName || user.username || 'Koki Warisan Sendok',
      authorUsername: user.username,
      desc: newRecipe.desc.trim() || `Kreasi resep masakan khas daerah ${newRecipe.region} buatan ${user.displayName || 'Koki'}.`,
      ingredients: newRecipe.ingredients.filter((i) => i.trim().length > 0),
      instructions: newRecipe.instructions.filter((s) => s.trim().length > 0),
      chefTip: newRecipe.chefTip,
      createdAt: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
    };

    setRecipes((prev) => [createdItem, ...prev]);

    // Optional sync to backend API if running
    try {
      fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: createdItem.title,
          bookType: createdItem.bookType,
          country: createdItem.countryId,
          region: createdItem.region,
          videoUrl: createdItem.videoUrl || 'https://res.cloudinary.com/demo/video/upload/sample.mp4',
          thumbnailUrl: createdItem.imageUrl,
          videoDuration: 60,
          category: 'MAIN_COURSE',
          ingredients: createdItem.ingredients.map((ing) => ({ name: ing })),
          steps: createdItem.instructions.map((ins, idx) => ({ stepNumber: idx + 1, instruction: ins })),
        }),
      }).catch(() => {});
    } catch {}

    // Automatically navigate to that book and country
    setSelectedBook(createdItem.bookType);
    setSelectedCountryId(createdItem.countryId);
    setSelectedRegion('Semua');
    setIsPostModalOpen(false);

    alert(`Resep "${createdItem.title}" berhasil dibagikan ke buku ${createdItem.bookType === 'kuliner' ? 'Kuliner' : 'Roti & Kue'} untuk negara ${targetCountry?.name}!`);
  };

  // Distinct alphabet letters present in the 195 countries
  const alphabetLetters = useMemo(() => {
    const letters = new Set(ALL_195_COUNTRIES.map((c) => c.firstLetter));
    return ['Semua', ...Array.from(letters).sort()];
  }, []);

  // Filter 195 countries by search query and alphabet jump
  const filtered195Countries = useMemo(() => {
    return ALL_195_COUNTRIES.filter((country) => {
      const matchAlphabet = selectedAlphabet === 'Semua' || country.firstLetter === selectedAlphabet;
      const matchSearch =
        country.name.toLowerCase().includes(countrySearchQuery.toLowerCase()) ||
        country.code.toLowerCase().includes(countrySearchQuery.toLowerCase());
      return matchAlphabet && matchSearch;
    });
  }, [countrySearchQuery, selectedAlphabet]);

  // Active country details
  const activeCountry = useMemo(() => {
    return ALL_195_COUNTRIES.find((c) => c.id === selectedCountryId);
  }, [selectedCountryId]);

  // Filter recipes for current view (book + country + region + search)
  const currentFilteredRecipes = useMemo(() => {
    return recipes.filter((r) => {
      const matchBook = r.bookType === selectedBook;
      const matchCountry = r.countryId === selectedCountryId;
      const matchRegion = selectedRegion === 'Semua' || r.region.toLowerCase() === selectedRegion.toLowerCase();
      const matchSearch =
        r.title.toLowerCase().includes(recipeSearchQuery.toLowerCase()) ||
        r.region.toLowerCase().includes(recipeSearchQuery.toLowerCase()) ||
        r.desc.toLowerCase().includes(recipeSearchQuery.toLowerCase());
      return matchBook && matchCountry && matchRegion && matchSearch;
    });
  }, [recipes, selectedBook, selectedCountryId, selectedRegion, recipeSearchQuery]);

  // Distinct regions for active country from posted recipes
  const activeRegions = useMemo(() => {
    if (!selectedCountryId) return ['Semua'];
    const posted = recipes
      .filter((r) => r.bookType === selectedBook && r.countryId === selectedCountryId)
      .map((r) => r.region);
    return ['Semua', ...Array.from(new Set(posted))];
  }, [recipes, selectedBook, selectedCountryId]);

  // Count user's posted recipes
  const userPostedCount = recipes.filter(
    (r) => r.author === user.displayName || r.authorUsername === user.username
  ).length;

  return (
    <div className="min-h-screen w-full bg-[#f7f4ec] text-[#2b1d1d] flex flex-col justify-between selection:bg-[#7a1523] selection:text-white">
      {/* ========================================================================= */}
      {/* TOP HEADER: BRAND + POST SHORTCUT + CLICKABLE USER ACCOUNT PROFILE        */}
      {/* ========================================================================= */}
      <header className="w-full bg-[#fffdfa] border-b border-[#7a1523]/15 sticky top-0 z-40 py-3 px-4 sm:px-8 shadow-xs">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          {/* Logo & Brand Name */}
          <div 
            onClick={() => {
              setSelectedBook(null);
              setSelectedCountryId(null);
            }}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-full bg-[#fcedef] flex items-center justify-center border border-[#7a1523]/25 shadow-2xs group-hover:scale-105 transition-transform">
              <svg className="w-5 h-5 text-[#7a1523]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2C8.5 2 6 5.5 6 9c0 3 2 5.5 5 5.9V21a1 1 0 0 0 2 0v-6.1c3-.4 5-2.9 5-5.9 0-3.5-2.5-7-6-7z" fill="currentColor" fillOpacity="0.2" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-serif font-black tracking-wide text-[#38070e] flex items-center gap-1.5">
                <span>Warisan Sendok</span>
              </h1>
              <p className="text-[10px] text-[#7a1523]/70 font-sans hidden sm:block">
                Pustaka Resep Kuliner, Roti & Video Masak 195 Negara Dunia
              </p>
            </div>
          </div>

          {/* Action Buttons: Post Recipe + Clickable Account Button */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            {/* Quick Post Button */}
            <button
              onClick={() => handleOpenPostModal()}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-[#7a1523] to-[#500a12] hover:from-[#64101b] hover:to-[#38070e] text-white rounded-lg text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-amber-200" />
              <span>Post Resep</span>
            </button>

            {/* Clickable User Account Profile Button - Opens Full Sidebar */}
            <div className="relative">
              <button
                onClick={() => setIsAccountSidebarOpen(true)}
                className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1 rounded-xl border border-[#7a1523]/25 hover:border-[#7a1523]/50 hover:bg-[#fcedef] transition-all cursor-pointer group shadow-2xs"
                title="Buka Data & Profil Akun Koki"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7a1523] to-[#450a11] text-amber-100 flex items-center justify-center font-serif font-bold text-xs shadow-xs border border-amber-300/40 shrink-0 group-hover:scale-105 transition-transform">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.displayName} className="w-full h-full object-cover rounded-full" />
                  ) : (
                    (user.displayName || user.username || 'K')[0].toUpperCase()
                  )}
                </div>
                <div className="text-left hidden md:block">
                  <p className="text-xs font-bold text-[#38070e] line-clamp-1 group-hover:text-[#7a1523] transition-colors">
                    {user.displayName || user.username || 'Akun Koki'}
                  </p>
                  <p className="text-[9px] text-[#7a1523] font-mono flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{userPostedCount} Resep Diposting</span>
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* MAIN VIEW CONTROLLER                                                      */}
      {/* LEVEL 1: RAK 2 BUKU                                                       */}
      {/* LEVEL 2: 195 BENDERA NEGARA A-Z (SCROLLABLE & SEARCHABLE)                 */}
      {/* LEVEL 3: RESEP DAERAH NEGARA (BERSIH DI AWAL + BISA DIPOST)              */}
      {/* ========================================================================= */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-8 flex flex-col justify-center">
        {/* VIEW 1: THE TWO BOOKS SELECTION (KULINER VS ROTI & KUE) */}
        {!selectedBook ? (
          <div className="w-full flex flex-col items-center py-6 animate-fadeIn">
            {/* Title & Introduction */}
            <div className="text-center mb-8 max-w-lg">
              <div className="inline-flex items-center gap-1.5 bg-[#fcedef] px-3 py-1 rounded-full border border-[#7a1523]/20 text-[11px] font-semibold text-[#7a1523] mb-2 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#7a1523]" />
                <span>Pustaka Warisan Sendok</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-serif font-black text-[#38070e] tracking-tight">
                Pilih Buku yang Ingin Dipelajari
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-2 leading-relaxed">
                Pilih salah satu buku di bawah. Anda akan diarahkan ke katalog 195 bendera negara di dunia (terurut abjad A-Z) untuk menjelajahi dan membagikan resep dari berbagai daerahnya.
              </p>
            </div>

            {/* THE TWO 3D HARDCOVER BOOKS SIDE BY SIDE */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 w-full max-w-4xl px-2">
              {/* BUKU KIRI: MAKANAN KHAS KULINER */}
              <div
                onClick={() => {
                  setSelectedBook('kuliner');
                  setSelectedCountryId(null);
                  setSelectedRegion('Semua');
                  setCountrySearchQuery('');
                  setSelectedAlphabet('Semua');
                }}
                className="group relative cursor-pointer flex flex-col items-center transition-transform duration-300 hover:-translate-y-2"
              >
                <div className="relative w-full max-w-[340px] aspect-[3/4.2] rounded-2xl bg-gradient-to-br from-[#6b1422] via-[#520d16] to-[#38070e] p-4 sm:p-5 shadow-[0_25px_50px_-12px_rgba(56,7,14,0.45)] border-4 border-[#3b0910] group-hover:shadow-[0_30px_60px_-12px_rgba(122,21,35,0.6)] group-hover:border-amber-600/40 transition-all duration-300">
                  <div className="absolute inset-2.5 rounded-xl border border-amber-400/30 pointer-events-none" />
                  <div className="absolute top-0 bottom-0 left-0 w-6 bg-gradient-to-r from-black/50 via-black/20 to-transparent rounded-l-xl pointer-events-none" />
                  <div className="absolute -top-2 right-8 w-6 h-16 bg-gradient-to-b from-[#8b1827] to-[#500a12] shadow-md rounded-b flex flex-col justify-end items-center pb-1 z-20">
                    <div className="w-0 h-0 border-x-[12px] border-x-transparent border-b-[8px] border-b-[#f7f4ec]" />
                  </div>

                  <div className="h-full flex flex-col justify-between pl-4 pr-1 text-white select-none">
                    <div>
                      <span className="text-[10px] font-mono tracking-widest uppercase text-amber-300 font-semibold">
                        Jilid I • Cita Rasa Dunia
                      </span>
                      <h3 className="text-xl sm:text-2xl font-serif font-black text-amber-50 mt-1 leading-tight drop-shadow-md">
                        Makanan Khas Kuliner
                      </h3>
                      <p className="text-xs text-stone-300 font-sans mt-0.5">
                        Hidangan Utama, Sup, Daging, & Rempah
                      </p>
                    </div>

                    <div className="relative rounded-xl overflow-hidden aspect-[4/3] my-3 border-2 border-amber-400/30 shadow-md">
                      <img
                        src="/assets/book_cover_register.jpg"
                        alt="Makanan Khas Kuliner"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      <div className="absolute bottom-2 left-2 text-[11px] font-semibold text-amber-200">
                        195 Bendera Negara Dunia (A-Z)
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] text-stone-300 line-clamp-1">
                        Eksplorasi kuliner daerah dari 195 negara berdaulat di dunia.
                      </p>
                      <div className="mt-3 flex items-center justify-between pt-2 border-t border-amber-400/20 text-xs font-bold text-amber-300 group-hover:text-amber-100">
                        <span>Buka Katalog 195 Negara</span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 text-center">
                  <span className="text-sm font-serif font-bold text-[#38070e]">
                    Buku Kiri: Makanan Khas Kuliner
                  </span>
                </div>
              </div>

              {/* BUKU KANAN: ROTI DAN KUE */}
              <div
                onClick={() => {
                  setSelectedBook('roti-kue');
                  setSelectedCountryId(null);
                  setSelectedRegion('Semua');
                  setCountrySearchQuery('');
                  setSelectedAlphabet('Semua');
                }}
                className="group relative cursor-pointer flex flex-col items-center transition-transform duration-300 hover:-translate-y-2"
              >
                <div className="relative w-full max-w-[340px] aspect-[3/4.2] rounded-2xl bg-gradient-to-br from-[#78350f] via-[#5c2406] to-[#3d1602] p-4 sm:p-5 shadow-[0_25px_50px_-12px_rgba(61,22,2,0.45)] border-4 border-[#331101] group-hover:shadow-[0_30px_60px_-12px_rgba(120,53,15,0.6)] group-hover:border-amber-400/50 transition-all duration-300">
                  <div className="absolute inset-2.5 rounded-xl border border-amber-300/30 pointer-events-none" />
                  <div className="absolute top-0 bottom-0 left-0 w-6 bg-gradient-to-r from-black/50 via-black/20 to-transparent rounded-l-xl pointer-events-none" />
                  <div className="absolute -top-2 right-8 w-6 h-16 bg-gradient-to-b from-[#d97706] to-[#92400e] shadow-md rounded-b flex flex-col justify-end items-center pb-1 z-20">
                    <div className="w-0 h-0 border-x-[12px] border-x-transparent border-b-[8px] border-b-[#f7f4ec]" />
                  </div>

                  <div className="h-full flex flex-col justify-between pl-4 pr-1 text-white select-none">
                    <div>
                      <span className="text-[10px] font-mono tracking-widest uppercase text-amber-300 font-semibold">
                        Jilid II • Pastry & Bakery Dunia
                      </span>
                      <h3 className="text-xl sm:text-2xl font-serif font-black text-amber-50 mt-1 leading-tight drop-shadow-md">
                        Roti dan Kue
                      </h3>
                      <p className="text-xs text-amber-200/80 font-sans mt-0.5">
                        Pastry, Roti Sobek, Mochi, & Jajanan Tradisional
                      </p>
                    </div>

                    <div className="relative rounded-xl overflow-hidden aspect-[4/3] my-3 border-2 border-amber-300/30 shadow-md">
                      <img
                        src="https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&auto=format&fit=crop&q=80"
                        alt="Roti dan Kue"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      <div className="absolute bottom-2 left-2 text-[11px] font-semibold text-amber-200">
                        195 Bendera Negara Dunia (A-Z)
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] text-stone-300 line-clamp-1">
                        Eksplorasi seni roti & kue dari 195 negara berdaulat di dunia.
                      </p>
                      <div className="mt-3 flex items-center justify-between pt-2 border-t border-amber-300/20 text-xs font-bold text-amber-300 group-hover:text-amber-100">
                        <span>Buka Katalog 195 Negara</span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 text-center">
                  <span className="text-sm font-serif font-bold text-[#38070e]">
                    Buku Kanan: Roti dan Kue
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : !selectedCountryId ? (
          /* ========================================================================= */
          /* VIEW 2: SEMUA 195 BENDERA NEGARA DUNIA (TERURUT ABJAD A-Z, SCROLLABLE)    */
          /* ========================================================================= */
          <div className="w-full animate-fadeIn py-2">
            {/* Top Navigation */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-3 border-b border-[#7a1523]/15">
              <button
                onClick={() => setSelectedBook(null)}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#7a1523] hover:text-[#420810] hover:underline cursor-pointer group"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span>Kembali ke Rak 2 Buku</span>
              </button>

              <div className="flex items-center gap-2">
                <span className="text-xs font-serif italic text-stone-600">Buku yang dibuka:</span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#fcedef] text-[#7a1523] border border-[#7a1523]/20 shadow-2xs">
                  {selectedBook === 'kuliner' ? '📖 Buku Makanan Khas Kuliner' : '📖 Buku Roti dan Kue'}
                </span>
              </div>
            </div>

            {/* Header Title */}
            <div className="text-center mb-6 max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-1.5 bg-[#fcedef] px-3.5 py-1 rounded-full border border-[#7a1523]/20 text-xs font-semibold text-[#7a1523] mb-2 shadow-2xs">
                <Globe className="w-3.5 h-3.5 text-[#7a1523]" />
                <span>Katalog Lengkap 195 Negara di Dunia • Terurut Abjad A-Z</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-black text-[#38070e]">
                Pilih Bendera Negara (195 Negara)
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-1 leading-relaxed">
                Tiap negara memiliki ragam resep autentik dari daerahnya masing-masing. Gulir ke bawah atau gunakan fitur pencarian & abjad untuk memilih negara tujuan kuliner Anda:
              </p>
            </div>

            {/* Search Bar & Quick Alphabet Jump Bar */}
            <div className="mb-6 space-y-3 bg-[#fffdfa] p-3.5 sm:p-4 rounded-2xl border border-[#7a1523]/15 shadow-2xs">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                {/* Search Input */}
                <div className="relative w-full sm:w-80">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                    <Search className="w-4 h-4 text-[#7a1523]/70" />
                  </div>
                  <input
                    type="text"
                    value={countrySearchQuery}
                    onChange={(e) => setCountrySearchQuery(e.target.value)}
                    placeholder="Cari dari 195 negara (misal: Indonesia, Jepang, Brasil)..."
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-[#7a1523]/25 rounded-xl text-stone-800 placeholder-stone-400 focus:outline-hidden focus:ring-2 focus:ring-[#7a1523]/30 shadow-inner"
                  />
                  {countrySearchQuery && (
                    <button
                      onClick={() => setCountrySearchQuery('')}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-stone-700"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="text-xs text-stone-500 font-medium">
                  Menampilkan <span className="font-bold text-[#7a1523]">{filtered195Countries.length}</span> dari 195 Negara
                </div>
              </div>

              {/* A-Z Alphabet Filter Strip */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 pt-1 custom-scroll text-xs">
                <span className="text-[11px] font-bold text-stone-400 shrink-0 mr-1 flex items-center gap-1">
                  <Filter className="w-3 h-3 text-[#7a1523]" />
                  <span>Abjad:</span>
                </span>
                {alphabetLetters.map((letter) => (
                  <button
                    key={letter}
                    onClick={() => setSelectedAlphabet(letter)}
                    className={`px-2 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      selectedAlphabet === letter
                        ? 'bg-[#7a1523] text-white shadow-2xs'
                        : 'bg-white text-stone-600 hover:bg-[#fcedef] hover:text-[#7a1523] border border-stone-200'
                    }`}
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </div>

            {/* 195 COUNTRIES SCROLLABLE GRID (KE SAMPING HINGGA KE BAWAH DENGAN NAMA DI BAWAHNYA) */}
            <div className="max-h-[68vh] overflow-y-auto pr-1.5 custom-scroll">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4.5">
                {filtered195Countries.map((country, index) => {
                  const recipeCount = recipes.filter(
                    (r) => r.bookType === selectedBook && r.countryId === country.id
                  ).length;

                  return (
                    <div
                      key={country.code}
                      onClick={() => {
                        setSelectedCountryId(country.id);
                        setSelectedRegion('Semua');
                        setRecipeSearchQuery('');
                      }}
                      className="group bg-[#fffdfa] rounded-xl p-3 border border-[#7a1523]/15 shadow-2xs hover:shadow-lg hover:border-[#7a1523] transition-all duration-200 cursor-pointer flex flex-col items-center justify-between text-center transform hover:-translate-y-1"
                    >
                      {/* Flag Visual */}
                      <div className="w-16 h-11 sm:w-20 sm:h-13 my-1.5 flex items-center justify-center overflow-hidden rounded-md border border-stone-200/90 shadow-2xs bg-stone-50 group-hover:scale-105 transition-transform duration-300">
                        <img
                          src={country.flagUrl}
                          alt={country.name}
                          loading="lazy"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            // Fallback to emoji if image network fails
                            (e.target as HTMLElement).style.display = 'none';
                            const parent = (e.target as HTMLElement).parentElement;
                            if (parent) {
                              parent.innerHTML = `<span class="text-2xl">${country.flagEmoji}</span>`;
                            }
                          }}
                        />
                      </div>

                      {/* Nama Negara di Bawah Benderanya */}
                      <div className="mt-2 w-full">
                        <h4 className="text-xs sm:text-[13px] font-serif font-bold text-[#38070e] group-hover:text-[#7a1523] transition-colors line-clamp-1">
                          {country.name}
                        </h4>
                        <div className="flex items-center justify-center gap-1.5 mt-0.5 text-[10px] text-stone-500 font-mono">
                          <span>{country.code}</span>
                          <span>•</span>
                          <span className={recipeCount > 0 ? 'text-[#7a1523] font-bold' : ''}>
                            {recipeCount} Resep
                          </span>
                        </div>
                      </div>

                      {/* Open Action Indicator */}
                      <div className="mt-2 pt-1.5 border-t border-[#7a1523]/10 w-full flex items-center justify-center gap-0.5 text-[10px] font-bold text-[#7a1523] group-hover:underline">
                        <span>Buka Daerah</span>
                        <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {filtered195Countries.length === 0 && (
                <div className="text-center py-16 bg-[#fffdfa] rounded-2xl border border-dashed border-[#7a1523]/25 my-4">
                  <p className="text-sm font-semibold text-stone-600">
                    Tidak ditemukan negara dengan kata kunci "{countrySearchQuery}"
                  </p>
                  <button
                    onClick={() => {
                      setCountrySearchQuery('');
                      setSelectedAlphabet('Semua');
                    }}
                    className="mt-2 text-xs font-bold text-[#7a1523] hover:underline cursor-pointer"
                  >
                    Reset Pencarian 195 Negara
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ========================================================================= */
          /* VIEW 3: RESEP DARI BERBAGAI DAERAH NEGARA (KOSONG AWAL + BISA DIPOST)     */
          /* ========================================================================= */
          <div className="w-full animate-fadeIn py-2">
            {/* Top Navigation & Breadcrumbs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-3 border-b border-[#7a1523]/15">
              <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
                <button
                  onClick={() => setSelectedCountryId(null)}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#7a1523] hover:text-[#420810] hover:underline cursor-pointer group"
                >
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                  <span>Katalog 195 Bendera</span>
                </button>
                <span className="text-stone-300">•</span>
                <button
                  onClick={() => {
                    setSelectedBook(null);
                    setSelectedCountryId(null);
                  }}
                  className="text-xs font-semibold text-stone-500 hover:text-stone-800 hover:underline cursor-pointer"
                >
                  Rak 2 Buku
                </button>
              </div>

              {/* Breadcrumb Tags */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#fcedef] text-[#7a1523] border border-[#7a1523]/20 shadow-2xs">
                  {selectedBook === 'kuliner' ? '🍛 Makanan Khas Kuliner' : '🥐 Roti dan Kue'}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#38070e] text-amber-200 border border-amber-300/30 shadow-2xs flex items-center gap-1.5">
                  <span>{activeCountry?.flagEmoji}</span>
                  <span>{activeCountry?.name}</span>
                </span>
              </div>
            </div>

            {/* Banner Header Negara Terpilih */}
            <div className="mb-6 bg-gradient-to-r from-[#fffdfa] to-[#fbf7f0] p-5 sm:p-6 rounded-2xl border border-[#7a1523]/15 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-11 shrink-0 rounded-md overflow-hidden border border-stone-300 shadow-xs">
                    <img
                      src={activeCountry?.flagUrl}
                      alt={activeCountry?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-serif font-black text-[#38070e] flex items-center gap-2">
                      <span>Resep {selectedBook === 'kuliner' ? 'Kuliner' : 'Roti & Kue'} Daerah di {activeCountry?.name}</span>
                    </h3>
                    <p className="text-xs text-stone-600 mt-1">
                      Koleksi resep buatan koki dari berbagai daerah di {activeCountry?.name}. Anda juga dapat membagikan resep masakan buatan sendiri.
                    </p>
                  </div>
                </div>

                {/* Tombol Posting Khusus Negara Ini */}
                <button
                  onClick={() => handleOpenPostModal(activeCountry?.id, selectedBook || 'kuliner')}
                  className="px-4 py-2 bg-gradient-to-r from-[#7a1523] to-[#500a12] text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer shrink-0"
                >
                  <PlusCircle className="w-4 h-4 text-amber-200" />
                  <span>Post Resep {activeCountry?.name}</span>
                </button>
              </div>

              {/* Filter Daerah dari Negara Tersebut */}
              <div className="mt-5 pt-4 border-t border-[#7a1523]/10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scroll max-w-full sm:max-w-2xl">
                    <span className="text-xs font-bold text-stone-600 flex items-center gap-1 whitespace-nowrap">
                      <MapPin className="w-3.5 h-3.5 text-[#7a1523]" />
                      <span>Daerah:</span>
                    </span>
                    {activeRegions.map((regionName) => (
                      <button
                        key={regionName}
                        onClick={() => setSelectedRegion(regionName)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          selectedRegion === regionName
                            ? 'bg-[#7a1523] text-white shadow-xs'
                            : 'bg-white text-stone-700 hover:bg-[#fcedef] border border-[#7a1523]/15'
                        }`}
                      >
                        {regionName}
                      </button>
                    ))}
                  </div>

                  {/* Search Bar */}
                  <div className="relative w-full sm:w-60 shrink-0">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                      <Search className="w-3.5 h-3.5 text-[#7a1523]/60" />
                    </div>
                    <input
                      type="text"
                      value={recipeSearchQuery}
                      onChange={(e) => setRecipeSearchQuery(e.target.value)}
                      placeholder={`Cari resep / daerah...`}
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#7a1523]/25 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-hidden focus:ring-2 focus:ring-[#7a1523]/30 shadow-inner"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* DAFTAR RESEP (KOSONG DULU, ATAU MENAMPILKAN RESEP YANG TELAH DIPOSTING) */}
            {currentFilteredRecipes.length === 0 ? (
              /* EMPTY STATE CANTIK & INFORMATIF (SESUAI REQUEST: AWAL KOSONG DULU) */
              <div className="text-center py-16 px-4 bg-[#fffdfa] rounded-2xl border-2 border-dashed border-[#7a1523]/25 my-4 flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-[#fcedef] flex items-center justify-center border border-[#7a1523]/25 shadow-inner mb-4">
                  <UtensilsCrossed className="w-8 h-8 text-[#7a1523]" />
                </div>
                <h4 className="text-lg sm:text-xl font-serif font-bold text-[#38070e]">
                  Belum Ada Resep untuk {activeCountry?.name} {selectedRegion !== 'Semua' ? `(Daerah ${selectedRegion})` : ''}
                </h4>
                <p className="text-xs text-stone-600 max-w-md mt-1.5 leading-relaxed">
                  Dapur buku ini masih kosong agar data database & backend siap diisi dengan resep autentik. Anda dapat menjadi koki pertama yang membagikan resep masakan buatan sendiri!
                </p>

                {/* Tombol CTA untuk Memposting Resep Pertama */}
                <button
                  onClick={() => handleOpenPostModal(activeCountry?.id, selectedBook || 'kuliner')}
                  className="mt-5 px-5 py-2.5 bg-gradient-to-r from-[#7a1523] to-[#500a12] text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer hover:scale-105"
                >
                  <PlusCircle className="w-4 h-4 text-amber-200" />
                  <span>Post Resep Pertama untuk {activeCountry?.name}</span>
                </button>
              </div>
            ) : (
              /* GRID RESEP DARI BERBAGAI DAERAH */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentFilteredRecipes.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedRecipeDetail(item)}
                    className="group bg-[#fffdfa] rounded-2xl overflow-hidden border border-[#7a1523]/15 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer"
                  >
                    {/* Cover Thumbnail / Video Cover */}
                    <div className="relative aspect-[3/4] overflow-hidden bg-stone-900">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                      {/* Top Badges: Daerah Asal & Kategori */}
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between text-[10px] font-semibold text-white">
                        <span className="bg-[#38070e]/90 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/20 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-amber-300" />
                          <span>{item.region}</span>
                        </span>
                        <span className="bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded-md flex items-center gap-1">
                          <Flame className="w-3 h-3 text-amber-400" />
                          <span>{item.difficulty}</span>
                        </span>
                      </div>

                      {/* Center Play Icon Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-12 h-12 rounded-full bg-[#7a1523]/90 text-white flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
                          <Play className="w-5 h-5 fill-white ml-0.5" />
                        </div>
                      </div>

                      {/* Bottom Info: Durasi & Porsi */}
                      <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
                        <div className="flex items-center justify-between text-[11px] text-amber-200 mb-1">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {item.duration}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {item.servings}
                          </span>
                        </div>
                        <h4 className="text-sm font-serif font-bold leading-snug line-clamp-2 drop-shadow-md">
                          {item.title}
                        </h4>
                      </div>
                    </div>

                    {/* Card Content & Author */}
                    <div className="p-3.5 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                          {item.desc}
                        </p>
                        <p className="text-[11px] text-[#7a1523] font-semibold mt-2">
                          Koki: {item.author} • {item.createdAt}
                        </p>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-[#7a1523]/10 flex items-center justify-between text-xs text-stone-500">
                        <span className="flex items-center gap-1 text-red-500 font-semibold">
                          <Heart className="w-3.5 h-3.5 fill-red-500" />
                          {item.likes} Suka
                        </span>
                        <span className="text-[11px] text-[#7a1523] font-bold underline">
                          Buka Resep & Bahan →
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* ========================================================================= */}
      {/* MODAL: POST RESEP BARU DENGAN PILIHAN 195 NEGARA                          */}
      {/* ========================================================================= */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-xs animate-fadeIn overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-[#fffdfa] rounded-2xl shadow-2xl overflow-hidden border-2 border-[#7a1523]/30 my-8">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#7a1523] to-[#500a12] text-white p-4 sm:p-5 flex items-center justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-serif font-bold flex items-center gap-2">
                  <ChefHat className="w-5 h-5 text-amber-300" />
                  <span>Posting Resep Kreasi Anda</span>
                </h3>
                <p className="text-[11px] text-amber-100/80">
                  Bagikan resep masakan buatan sendiri untuk dipelajari koki lain di seluruh dunia.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPostModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmitPost} className="p-4 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto custom-scroll">
              {/* OPSI 1: PILIHAN BUKU (KULINER ATAU ROTI & KUE) */}
              <div>
                <label className="block text-xs font-bold text-[#38070e] mb-1.5">
                  1. Pilih Jenis Buku Resep *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setNewRecipe({ ...newRecipe, bookType: 'kuliner' })}
                    className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all cursor-pointer text-left ${
                      newRecipe.bookType === 'kuliner'
                        ? 'border-[#7a1523] bg-[#fcedef] text-[#7a1523] font-bold shadow-xs'
                        : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <span className="text-xl">🍛</span>
                    <div>
                      <p className="text-xs font-bold">Makanan Khas Kuliner</p>
                      <p className="text-[10px] text-stone-500 font-normal">Lauk, Sup, Daging & Rempah</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewRecipe({ ...newRecipe, bookType: 'roti-kue' })}
                    className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all cursor-pointer text-left ${
                      newRecipe.bookType === 'roti-kue'
                        ? 'border-[#7a1523] bg-[#fcedef] text-[#7a1523] font-bold shadow-xs'
                        : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <span className="text-xl">🥐</span>
                    <div>
                      <p className="text-xs font-bold">Roti dan Kue</p>
                      <p className="text-[10px] text-stone-500 font-normal">Pastry, Bakery & Jajanan</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* OPSI 2: PILIHAN DARI 195 NEGARA DUNIA */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#38070e] mb-1">
                    2. Pilih Negara Asal Resep (195 Negara) *
                  </label>
                  <select
                    value={newRecipe.countryId}
                    onChange={(e) => {
                      const cId = e.target.value;
                      setNewRecipe({
                        ...newRecipe,
                        countryId: cId,
                      });
                    }}
                    className="w-full p-2.5 text-xs bg-white border border-[#7a1523]/25 rounded-xl text-stone-800 focus:ring-2 focus:ring-[#7a1523]/30"
                  >
                    {ALL_195_COUNTRIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.flagEmoji} {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#38070e] mb-1">
                    3. Asal Daerah / Kota Masakan *
                  </label>
                  <input
                    type="text"
                    required
                    value={newRecipe.region}
                    onChange={(e) => setNewRecipe({ ...newRecipe, region: e.target.value })}
                    placeholder="Contoh: Padang / Betawi / Tokyo / Napoli / Lyon"
                    className="w-full p-2.5 text-xs bg-white border border-[#7a1523]/25 rounded-xl text-stone-800 focus:ring-2 focus:ring-[#7a1523]/30"
                  />
                </div>
              </div>

              {/* Judul Resep */}
              <div>
                <label className="block text-xs font-bold text-[#38070e] mb-1">
                  4. Judul Resep / Nama Masakan *
                </label>
                <input
                  type="text"
                  required
                  value={newRecipe.title}
                  onChange={(e) => setNewRecipe({ ...newRecipe, title: e.target.value })}
                  placeholder="Contoh: Rendang Sapi Asli Padang Hitam Legit"
                  className="w-full p-2.5 text-xs sm:text-sm bg-white border border-[#7a1523]/25 rounded-xl text-stone-800 focus:ring-2 focus:ring-[#7a1523]/30 font-serif"
                />
              </div>

              {/* Durasi, Porsi, Kesulitan */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#38070e] mb-1">Durasi</label>
                  <input
                    type="text"
                    value={newRecipe.duration}
                    onChange={(e) => setNewRecipe({ ...newRecipe, duration: e.target.value })}
                    placeholder="30 Menit"
                    className="w-full p-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#38070e] mb-1">Porsi</label>
                  <input
                    type="text"
                    value={newRecipe.servings}
                    onChange={(e) => setNewRecipe({ ...newRecipe, servings: e.target.value })}
                    placeholder="4 Porsi"
                    className="w-full p-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#38070e] mb-1">Tingkat Kesulitan</label>
                  <select
                    value={newRecipe.difficulty}
                    onChange={(e) => setNewRecipe({ ...newRecipe, difficulty: e.target.value as any })}
                    className="w-full p-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800"
                  >
                    <option value="Mudah">Mudah</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Mahir">Mahir</option>
                  </select>
                </div>
              </div>

              {/* Upload Foto Makanan dari File */}
              <div>
                <label className="block text-xs font-bold text-[#38070e] mb-1.5 flex items-center justify-between">
                  <span>Foto Masakan</span>
                  {newRecipe.imageUrl ? (
                    <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                      <Check className="w-3 h-3" /> Foto Terpilih
                    </span>
                  ) : (
                    <span className="text-[10px] text-stone-500 font-normal">Pilih dari file komputer / HP</span>
                  )}
                </label>

                <input
                  type="file"
                  ref={recipeImageInputRef}
                  onChange={handleRecipeImageUpload}
                  accept="image/*"
                  className="hidden"
                />

                {!newRecipe.imageUrl ? (
                  <div
                    onClick={() => recipeImageInputRef.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); setIsDraggingPhoto(true); }}
                    onDragLeave={() => setIsDraggingPhoto(false)}
                    onDrop={handlePhotoDrop}
                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                      isDraggingPhoto
                        ? 'border-[#7a1523] bg-[#fcedef] scale-[0.99]'
                        : 'border-stone-300 hover:border-[#7a1523]/60 bg-stone-50/80 hover:bg-[#fcedef]/30'
                    }`}
                  >
                    <div className="w-11 h-11 mx-auto rounded-full bg-[#fcedef] text-[#7a1523] flex items-center justify-center mb-2 shadow-2xs">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-[#38070e]">
                      Klik untuk memilih foto dari file Anda
                    </p>
                    <p className="text-[11px] text-stone-500 mt-1">
                      Atau seret dan lepas gambar ke sini (JPG, PNG, WebP)
                    </p>
                  </div>
                ) : (
                  <div className="relative rounded-xl overflow-hidden border border-[#7a1523]/20 shadow-xs group bg-stone-100">
                    <img
                      src={newRecipe.imageUrl}
                      alt="Preview Masakan"
                      className="w-full h-44 object-cover"
                    />
                    <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => recipeImageInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-lg bg-white text-[#38070e] text-xs font-bold flex items-center gap-1.5 shadow-md hover:bg-amber-50 cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5 text-[#7a1523]" />
                        <span>Ganti Foto</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewRecipe((prev) => ({ ...prev, imageUrl: '' }))}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-md hover:bg-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Deskripsi */}
              <div>
                <label className="block text-xs font-bold text-[#38070e] mb-1">
                  Deskripsi / Cerita Masakan
                </label>
                <textarea
                  rows={2}
                  value={newRecipe.desc}
                  onChange={(e) => setNewRecipe({ ...newRecipe, desc: e.target.value })}
                  placeholder="Ceritakan keistimewaan rasa masakan daerah ini..."
                  className="w-full p-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800"
                />
              </div>

              {/* Daftar Bahan-Bahan Dinamis */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#38070e]">
                    Daftar Bahan-Bahan
                  </label>
                  <button
                    type="button"
                    onClick={handleAddIngredient}
                    className="text-[11px] font-bold text-[#7a1523] hover:underline cursor-pointer"
                  >
                    + Tambah Bahan
                  </button>
                </div>
                <div className="space-y-1.5">
                  {newRecipe.ingredients.map((ing, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-[10px] text-stone-400 font-mono w-4">{idx + 1}.</span>
                      <input
                        type="text"
                        value={ing}
                        onChange={(e) => handleUpdateIngredient(idx, e.target.value)}
                        placeholder="Contoh: 500 gr Daging Sapi / 2 sdm Mentega"
                        className="flex-1 p-1.5 text-xs bg-white border border-stone-300 rounded-md text-stone-800"
                      />
                      {newRecipe.ingredients.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveIngredient(idx)}
                          className="text-stone-400 hover:text-rose-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Langkah-Langkah Memasak */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#38070e]">
                    Langkah-Langkah Pembuatan
                  </label>
                  <button
                    type="button"
                    onClick={handleAddInstruction}
                    className="text-[11px] font-bold text-[#7a1523] hover:underline cursor-pointer"
                  >
                    + Tambah Langkah
                  </button>
                </div>
                <div className="space-y-1.5">
                  {newRecipe.instructions.map((step, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-[#7a1523] w-4">{idx + 1}.</span>
                      <input
                        type="text"
                        value={step}
                        onChange={(e) => handleUpdateInstruction(idx, e.target.value)}
                        placeholder={`Langkah ke-${idx + 1}...`}
                        className="flex-1 p-1.5 text-xs bg-white border border-stone-300 rounded-md text-stone-800"
                      />
                      {newRecipe.instructions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveInstruction(idx)}
                          className="text-stone-400 hover:text-rose-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-stone-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsPostModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-xs font-bold text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#7a1523] to-[#500a12] text-white text-xs font-bold shadow-md hover:shadow-lg cursor-pointer flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4 text-amber-200" />
                  <span>Bagikan Resep ke Warisan Sendok</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: DETAIL RESEP & BAHAN                                               */}
      {/* ========================================================================= */}
      {selectedRecipeDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-xs animate-fadeIn">
          <div className="relative w-full max-w-3xl max-h-[90vh] bg-[#fffdfa] rounded-2xl shadow-2xl overflow-hidden border-2 border-[#7a1523]/30 flex flex-col md:flex-row">
            <button
              onClick={() => setSelectedRecipeDetail(null)}
              className="absolute top-3 right-3 z-30 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left Column: Visual Cover */}
            <div className="w-full md:w-5/12 bg-black relative flex flex-col justify-between overflow-hidden">
              <img
                src={selectedRecipeDetail.imageUrl}
                alt={selectedRecipeDetail.title}
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/50" />

              <div className="absolute top-3 left-3 text-white flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#7a1523]/90">
                  📍 {selectedRecipeDetail.region}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-black/50">
                  {ALL_195_COUNTRIES.find((c) => c.id === selectedRecipeDetail.countryId)?.name}
                </span>
              </div>

              <div className="absolute bottom-3 left-3 right-3 text-white">
                <div className="flex items-center gap-3 text-xs text-amber-200 mb-1">
                  <span>⏱ {selectedRecipeDetail.duration}</span>
                  <span>🍽 {selectedRecipeDetail.servings}</span>
                </div>
                <h4 className="text-base font-serif font-black leading-snug drop-shadow-md">
                  {selectedRecipeDetail.title}
                </h4>
                <p className="text-[11px] text-stone-300 mt-0.5">
                  Resep Oleh: <span className="font-semibold text-white">{selectedRecipeDetail.author}</span>
                </p>
              </div>
            </div>

            {/* Right Column: Recipe Details */}
            <div className="w-full md:w-7/12 p-5 sm:p-6 overflow-y-auto max-h-[50vh] md:max-h-[90vh] custom-scroll flex flex-col justify-between">
              <div>
                <div className="border-b border-[#7a1523]/15 pb-3 mb-3">
                  <h3 className="text-lg font-serif font-extrabold text-[#38070e]">
                    {selectedRecipeDetail.title}
                  </h3>
                  <p className="text-xs text-stone-600 mt-1">
                    {selectedRecipeDetail.desc}
                  </p>
                </div>

                {/* Bahan-Bahan */}
                <div className="mb-4">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-[#38070e] font-serif mb-2">
                    Bahan-Bahan:
                  </h5>
                  <ul className="space-y-1.5">
                    {selectedRecipeDetail.ingredients.map((ing, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-stone-700">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{ing}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Langkah-Langkah */}
                <div>
                  <h5 className="text-xs font-bold uppercase tracking-wider text-[#38070e] font-serif mb-2">
                    Langkah Memasak:
                  </h5>
                  <ol className="space-y-2">
                    {selectedRecipeDetail.instructions.map((step, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-stone-700">
                        <span className="w-4 h-4 rounded-full bg-[#7a1523] text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-[#7a1523]/15 flex items-center justify-end">
                <button
                  onClick={() => setSelectedRecipeDetail(null)}
                  className="px-4 py-1.5 rounded-lg bg-[#7a1523] text-white text-xs font-bold cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Account Sidebar Drawer */}
      <AccountSidebar
        isOpen={isAccountSidebarOpen}
        onClose={() => setIsAccountSidebarOpen(false)}
        user={user}
        recipes={recipes}
        onOpenPostModal={() => handleOpenPostModal()}
        onSelectRecipeDetail={(recipe) => {
          setIsAccountSidebarOpen(false);
          setSelectedRecipeDetail(recipe);
        }}
        onDeleteRecipe={handleDeleteRecipe}
        onUpdateUser={onUpdateUser}
        onLogout={onLogout}
      />

      {/* Footer */}
      <footer className="w-full border-t border-[#7a1523]/15 py-4 px-4 text-center text-xs text-stone-500 bg-[#fffdfa]">
        <p>© 2026 Warisan Sendok • Pustaka Resep Kuliner Daerah 195 Negara Dunia</p>
      </footer>
    </div>
  );
};
