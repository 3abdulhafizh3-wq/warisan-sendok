import React, { useState } from 'react';
import { AuthMode } from '../types';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';
import { PageImage1 } from './PageImage1';
import { PageImage2 } from './PageImage2';
import { UserAccountData } from './AccountSidebar';

interface BookContainerProps {
  onLoginSuccess?: (user: UserAccountData) => void;
}

export const BookContainer: React.FC<BookContainerProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [isFlipping, setIsFlipping] = useState(false);

  const flipTo = (newMode: AuthMode) => {
    if (newMode === mode || isFlipping) return;
    setIsFlipping(true);
    setMode(newMode);
    setTimeout(() => {
      setIsFlipping(false);
    }, 900);
  };

  const isRegister = mode === 'register';

  return (
    <div className="w-full max-w-4xl mx-auto perspective-2000 py-4">
      {/* THE 3D MERAH MAROON OPEN BOOK */}
      <div className="relative w-full bg-gradient-to-br from-[#64141e] via-[#520d16] to-[#3f0810] p-3 sm:p-5 rounded-3xl maroon-book-shadow border-4 border-[#3b0910] transition-all duration-500">
        {/* Outer Hardcover Leather Texture & Golden Trim */}
        <div className="absolute inset-0 rounded-3xl pointer-events-none border border-amber-600/25 shadow-inner" />

        {/* Stacked Paper Edges (Bottom book thickness in Cream) */}
        <div className="absolute -bottom-2.5 left-6 right-6 h-3 bg-[#ede3d1] rounded-b-xl border border-stone-400/40 shadow-md opacity-90" />
        <div className="absolute -bottom-1.5 left-4 right-4 h-2 bg-[#f6eee0] rounded-b-lg border border-stone-300/40 shadow-xs" />

        {/* BOOK INTERIOR WRAPPER */}
        {/* DESKTOP & TABLET: TWO-PAGE BOOK WITH 3D FLIPPING LEAF (KIRI FOTO, KANAN LOGIN/FORM) */}
        <div className="hidden md:block relative w-full rounded-2xl overflow-hidden bg-[#fffdfa] shadow-inner min-h-[620px] preserve-3d">
          {/* CENTER BOOK SPINE & THREAD SEAM */}
          <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-8 z-40 pointer-events-none">
            {/* Spine concave gradient shadow */}
            <div className="w-full h-full bg-gradient-to-r from-black/20 via-black/35 to-black/20" />
            {/* Thread Stitching Line */}
            <div className="absolute top-3 bottom-3 left-1/2 -translate-x-1/2 w-0.5 border-r border-dashed border-red-950/40" />
            <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-1.5 bg-red-950/25" />
          </div>

          {/* HANGING SATIN MAROON RIBBON BOOKMARK */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-5 h-48 z-50 pointer-events-none drop-shadow-lg">
            <div className="w-full h-full bg-gradient-to-b from-[#7a1523] via-[#911b2c] to-[#600f1a] rounded-b-xs relative">
              <div className="absolute -bottom-2.5 left-0 w-0 h-0 border-l-[10px] border-l-[#7a1523] border-r-[10px] border-r-[#7a1523] border-b-[10px] border-b-transparent" />
              <div className="w-full h-full bg-gradient-to-r from-black/15 via-white/20 to-black/20" />
            </div>
          </div>

          {/* BASE LEFT PAGE: GAMBAR 1 (Ragam Kuliner Indonesia) */}
          <div className="absolute top-0 bottom-0 left-0 w-1/2 z-10 overflow-hidden bg-[#fffdfa]">
            <PageImage1 />

            {/* Dynamic Shadow on Left Page when Leaf flips over it */}
            <div
              className={`absolute inset-0 pointer-events-none bg-gradient-to-r from-black/25 via-black/10 to-transparent transition-opacity duration-700 ${
                isFlipping && isRegister ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>

          {/* BASE RIGHT PAGE: REGISTER FORM (Revealed when leaf flips to left) */}
          <div className="absolute top-0 bottom-0 right-0 w-1/2 z-10 overflow-hidden bg-[#fffdfa]">
            <RegisterForm onSwitchToLogin={() => flipTo('login')} />

            {/* Dynamic Shadow on Right Page when Leaf lifts off */}
            <div
              className={`absolute inset-0 pointer-events-none bg-gradient-to-l from-black/25 via-black/10 to-transparent transition-opacity duration-700 ${
                isFlipping && !isRegister ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>

          {/* THE 3D FLIPPING LEAF (HELAIAN HALAMAN YANG MEMBALIK) */}
          <div
            className="absolute top-0 bottom-0 right-0 w-1/2 z-30 preserve-3d origin-left-spine"
            style={{
              transform: isRegister ? 'rotateY(-180deg)' : 'rotateY(0deg)',
              transition: 'transform 850ms cubic-bezier(0.45, 0.05, 0.25, 1)',
            }}
          >
            {/* FRONT FACE OF LEAF (LOGIN FORM - SISI KANAN SAAT AWAL) */}
            {/* At 0 deg: faces right on top of right base page */}
            <div className="absolute inset-0 w-full h-full backface-hidden bg-[#fffdfa] z-20 shadow-[-5px_0_15px_rgba(0,0,0,0.12)]">
              <LoginForm 
                onSwitchToRegister={() => flipTo('register')} 
                onSuccessLogin={onLoginSuccess}
              />

              {/* Page Bend Shadow during rotation */}
              <div
                className={`absolute inset-0 pointer-events-none bg-gradient-to-l from-black/30 via-transparent to-black/15 transition-opacity duration-300 ${
                  isFlipping ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>

            {/* BACK FACE OF LEAF (GAMBAR 2 - MENDARAT DI SISI KIRI SAAT REGISTER) */}
            {/* At -180 deg: faces up on the left side on top of Gambar 1 */}
            <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 bg-[#fffdfa] z-20 shadow-[5px_0_15px_rgba(0,0,0,0.12)]">
              <PageImage2 />

              {/* Page Bend Shadow during rotation */}
              <div
                className={`absolute inset-0 pointer-events-none bg-gradient-to-r from-black/30 via-transparent to-black/15 transition-opacity duration-300 ${
                  isFlipping ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>
          </div>
        </div>

        {/* MOBILE VIEW (< 768px): SMOOTH CARD 3D FLIP */}
        <div className="block md:hidden relative w-full rounded-2xl overflow-hidden bg-[#fffdfa] shadow-inner min-h-[580px] preserve-3d">
          <div
            className="w-full h-full preserve-3d transition-transform duration-700 ease-in-out"
            style={{
              transform: isRegister ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
          >
            {/* Mobile Front: Login Form */}
            <div className="w-full h-full backface-hidden">
              <LoginForm 
                onSwitchToRegister={() => flipTo('register')} 
                onSuccessLogin={onLoginSuccess}
              />
            </div>

            {/* Mobile Back: Register Form */}
            <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180">
              <RegisterForm onSwitchToLogin={() => flipTo('login')} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
