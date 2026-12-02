import React from 'react';
import { Flame } from 'lucide-react';

export const PageImage2: React.FC = () => {
  return (
    <div className="relative w-full h-full flex flex-col justify-between p-6 sm:p-8 bg-[#fffdfa] maroon-spine-shadow-left select-none">
      {/* Decorative Book Paper Edge Overlay (Left Page outer border on left) */}
      <div className="absolute inset-0 pointer-events-none border-l-[6px] border-[#6b1422]/15" />

      {/* Ribbon Bookmark on Left Page */}
      <div className="absolute -top-1 left-8 w-7 h-20 bg-gradient-to-b from-[#7a1523] via-[#911b2c] to-[#600f1a] shadow-md rounded-b flex flex-col justify-end items-center pb-1.5 z-20">
        <div className="w-0 h-0 border-x-[14px] border-x-transparent border-b-[10px] border-b-[#fffdfa]" />
      </div>

      {/* Page Header: Inspirasi Hidangan #02 on left, Hal. 03 on TOP RIGHT */}
      <div className="flex items-center justify-between z-10 border-b border-[#7a1523]/10 pb-3 pl-12">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-[#7a1523]" />
          <span className="text-xs uppercase tracking-widest font-semibold text-[#420810]/70">
            Inspirasi Hidangan #02
          </span>
        </div>
        <div>
          <span className="text-[10px] font-mono tracking-widest text-[#7a1523]/60 uppercase font-semibold">
            Hal . 03
          </span>
        </div>
      </div>

      {/* Main Image Display (Gambar 2: Tumpeng Masakan Nusantara - Bersih Tanpa Overlay Teks/Badge) */}
      <div className="relative flex-1 my-3 flex flex-col items-center justify-center">
        <div className="relative group max-w-[280px] sm:max-w-[310px] w-full rounded-2xl overflow-hidden shadow-xl border-4 border-[#7a1523]/30 bg-[#2b070b] p-1.5 transition-transform duration-300 hover:scale-[1.02]">
          <div className="relative overflow-hidden rounded-xl aspect-[3/4] bg-neutral-900">
            <img
              src="/assets/book_cover_register.jpg"
              alt="Sajian Kuliner Nusantara Lengkap"
              className="w-full h-full object-cover object-center filter saturate-110 contrast-105"
            />
          </div>
        </div>

        {/* Inspirational Tag */}
        <div className="mt-2.5 text-center px-4">
          <p className="text-xs italic text-[#420810]/80 font-serif leading-relaxed">
            "Mulailah kreasi resep pertamamu. Bagikan kelezatan dapurmu ke seluruh penjuru dunia."
          </p>
        </div>
      </div>

      {/* Page Footer: Warisan Sendok */}
      <div className="pt-2.5 border-t border-[#7a1523]/10 flex items-center justify-between text-xs text-[#420810]/70 font-serif">
        <div className="flex items-center gap-2">
          {/* Spoon Icon */}
          <div className="w-5 h-5 rounded-full bg-[#fcedef] flex items-center justify-center border border-[#7a1523]/25">
            <svg className="w-3 h-3 text-[#7a1523]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2C8.5 2 6 5.5 6 9c0 3 2 5.5 5 5.9V21a1 1 0 0 0 2 0v-6.1c3-.4 5-2.9 5-5.9 0-3.5-2.5-7-6-7z" fill="currentColor" fillOpacity="0.2" />
            </svg>
          </div>
          <span className="font-sans font-semibold text-[11px] text-[#420810]">Warisan Sendok</span>
        </div>
        <span className="text-[11px] italic text-[#420810]/60">Kreasi Komunitas Koki</span>
      </div>
    </div>
  );
};
