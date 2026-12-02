import { useState, useEffect } from 'react';
import { BookContainer } from './components/BookContainer';
import { MainDashboard } from './components/MainDashboard';
import { UserAccountData } from './components/AccountSidebar';

export function App() {
  const [user, setUser] = useState<UserAccountData | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('dapur_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleLoginSuccess = (userObj: UserAccountData) => {
    let finalUser: UserAccountData = { ...userObj };
    const userKeys = [userObj.email, userObj.username].filter(Boolean) as string[];
    for (const k of userKeys) {
      try {
        const savedCustom = localStorage.getItem(`dapur_profile_custom_${k.toLowerCase()}`);
        if (savedCustom) {
          const parsed = JSON.parse(savedCustom);
          if (parsed.avatarUrl) {
            finalUser.avatarUrl = parsed.avatarUrl;
          }
          if (parsed.displayName && !finalUser.displayName) {
            finalUser.displayName = parsed.displayName;
          }
          if (parsed.bio && !finalUser.bio) {
            finalUser.bio = parsed.bio;
          }
          break;
        }
      } catch (e) {
        console.warn(e);
      }
    }

    setUser(finalUser);
    localStorage.setItem('dapur_user', JSON.stringify(finalUser));
  };

  const handleLogout = () => {
    localStorage.removeItem('dapur_token');
    localStorage.removeItem('dapur_user');
    setUser(null);
  };

  // If user is logged in, show the 2 books (Makanan Khas Kuliner & Roti dan Kue)
  if (user) {
    return (
      <MainDashboard 
        user={user} 
        onUpdateUser={(updated) => {
          setUser(updated);
          localStorage.setItem('dapur_user', JSON.stringify(updated));
          const userKeys = [updated.email, updated.username].filter(Boolean) as string[];
          userKeys.forEach((k) => {
            try {
              const key = k.toLowerCase();
              const existing = JSON.parse(localStorage.getItem(`dapur_profile_custom_${key}`) || '{}');
              localStorage.setItem(
                `dapur_profile_custom_${key}`,
                JSON.stringify({ ...existing, ...updated })
              );
            } catch (e) {}
          });
        }}
        onLogout={handleLogout} 
      />
    );
  }

  // Otherwise, show the Login/Register open book
  return (
    <div className="min-h-screen w-full bg-[#f7f4ec] flex flex-col items-center justify-center p-3 sm:p-6 lg:p-8 select-none">
      <main className="w-full max-w-5xl flex items-center justify-center my-auto">
        <BookContainer onLoginSuccess={handleLoginSuccess} />
      </main>
    </div>
  );
}

export default App;
