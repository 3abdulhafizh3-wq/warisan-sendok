import React from 'react';
import { AuthMode } from '../types';
import { Sparkles, Utensils, Award, BookOpen, Heart, Flame } from 'lucide-react';

interface BookCoverRightProps {
  mode: AuthMode;
  onSwitchMode: (mode: AuthMode) => void;
}

export const BookCoverRight: React.FC<BookCoverRightProps> = ({ mode, onSwitchMode }) => {
  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-hidden p-6 sm:p-8 bg-[#fffcf7] spine-shadow-right select-none">
      {/* Decorative Book Paper Edge Overlay */}
      <div className="absolute inset-0 pointer-events-none border-r-[6px] border-amber-900/20" />
      <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none bg-gradient-to-bl from-amber-900/10 via-transparent to-transparent" />

      {/* Ribbon Bookmark */}
      <div className="absolute -top-1 left-10 w-7 h-20 bg-gradient-to-b from-red-700 to-red-800 shadow-md rounded-b flex flex-col justify-end items-center pb-1.5 z-20 transition-all duration-500">
        <div className="w-0 h-0 border-x-[14px] border-x-transparent border-b-[10px] border-b-[#fffcf7]" />
      </div>

      {/* Page Header Indicator */}
      <div className="flex items-center justify-between z-10 border-b border-amber-900/10 pb-3 pl-12">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-amber-800/80" />
          <span className="text-xs uppercase tracking-widest font-semibold text-amber-900/70">
            {mode === 'login' ? 'Koleksi Resep #01' : 'Inspirasi Hidangan #02'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200/60 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-700 animate-pulse" />
          <span className="text-[11px] font-medium text-amber-900">
            {mode === 'login' ? 'Edisi Kuliner Nusantara' : 'Kreasi Viral TikTok'}
          </span>
        </div>
      </div>

      {/* Main Image Display with Transition */}
      <div className="relative flex-1 my-4 flex items-center justify-center">
        {/* LOGIN MODE IMAGE (Image 1: Ragam Kuliner Indonesia) */}
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-700 ease-out transform ${
            mode === 'login'
              ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 scale-95 translate-y-6 pointer-events-none'
          }`}
        >
          <div className="relative group max-w-[320px] w-full rounded-2xl overflow-hidden shadow-2xl border-4 border-amber-900/30 bg-[#2d1b10] p-1.5 transition-transform duration-300 hover:scale-[1.02]">
            {/* Vintage Photo Frame Effect */}
            <div className="relative overflow-hidden rounded-xl aspect-[3/4] bg-neutral-900">
              <img
                src="/assets/book_cover_login.jpg"
                alt="Ragam Kuliner Indonesia - Dhanie Hidayat"
                className="w-full h-full object-cover object-center filter saturate-105 contrast-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

              {/* Overlay badges on image */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-amber-950/80 backdrop-blur-xs text-amber-200 text-[11px] font-semibold px-2.5 py-1 rounded-full border border-amber-500/30">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>Karya Legendaris</span>
              </div>

              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="text-[11px] font-medium tracking-wider uppercase text-amber-300 mb-0.5">
                  Buku Resep Pilihan
                </p>
                <h4 className="text-lg font-serif font-bold text-white leading-tight drop-shadow-md">
                  Ragam Kuliner Indonesia
                </h4>
                <p className="text-xs text-stone-300 font-sans mt-0.5">
                  Karya Dhanie Hidayat
                </p>
              </div>
            </div>
          </div>

          {/* Editorial quote beneath */}
          <div className="mt-3 text-center px-4">
            <p className="text-xs italic text-amber-900/80 font-serif leading-relaxed">
              "Setiap rempah menyulam kenangan, setiap masakan menyimpan kekayaan rasa bumi pertiwi."
            </p>
          </div>
        </div>

        {/* REGISTER MODE IMAGE (Image 2: Tumpeng Masakan Nusantara) */}
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-700 ease-out transform ${
            mode === 'register'
              ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 scale-95 -translate-y-6 pointer-events-none'
          }`}
        >
          <div className="relative group max-w-[320px] w-full rounded-2xl overflow-hidden shadow-2xl border-4 border-amber-900/30 bg-[#2d1b10] p-1.5 transition-transform duration-300 hover:scale-[1.02]">
            <div className="relative overflow-hidden rounded-xl aspect-[3/4] bg-neutral-900">
              <img
                src="/assets/book_cover_register.jpg"
                alt="Sajian Kuliner Nusantara Lengkap"
                className="w-full h-full object-cover object-center filter saturate-110 contrast-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />

              {/* Overlay badges on image */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-red-950/85 backdrop-blur-xs text-red-200 text-[11px] font-semibold px-2.5 py-1 rounded-full border border-red-500/40">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>Trending Kuliner</span>
              </div>

              <div className="absolute bottom-3 left-3 right-3 text-white">
                <div className="flex items-center gap-1 text-amber-400 text-xs mb-1">
                  <Heart className="w-3.5 h-3.5 fill-red-500 text-red-500" />
                  <span className="font-semibold text-white">4.9k Koki</span>
                  <span className="text-stone-300">mencoba resep ini</span>
                </div>
                <h4 className="text-lg font-serif font-bold text-white leading-tight drop-shadow-md">
                  Ikan Gurame Goreng & Lalapan Sambal
                </h4>
                <p className="text-xs text-amber-200/90 font-sans mt-0.5">
                  Tutorial video vertikal langkah demi langkah
                </p>
              </div>
            </div>
          </div>

          {/* Inspirational tag beneath */}
          <div className="mt-3 text-center px-4">
            <p className="text-xs italic text-amber-900/80 font-serif leading-relaxed">
              "Mulailah kreasi resep pertamamu. Bagikan kelezatan dapurmu ke seluruh penjuru dunia."
            </p>
          </div>
        </div>
      </div>

      {/* Page Footer Note & Page Number */}
      <div className="pt-3 border-t border-amber-900/10 flex items-center justify-between text-xs text-amber-900/60 font-serif">
        <div className="flex items-center gap-2">
          <Utensils className="w-3.5 h-3.5 text-amber-800" />
          <span>DapurTikTok Eksklusif</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] font-bold text-amber-900/80">
            {mode === 'login' ? 'Hal. 01' : 'Hal. 02'}
          </span>
          <button
            onClick={() => onSwitchMode(mode === 'login' ? 'register' : 'login')}
            className="text-amber-800 font-sans font-semibold hover:text-amber-950 hover:underline cursor-pointer"
          >
            {mode === 'login' ? 'Buka Halaman Baru →' : '← Halaman Sebelumnya'}
          </button>
        </div>
      </div>
    </div>
  );
};
