import { useState, useEffect } from 'react';
import { BookContainer } from './components/BookContainer';
import { MainDashboard } from './components/MainDashboard';

export function App() {
  const [user, setUser] = useState<{ displayName?: string; username?: string; email?: string } | null>(null);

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

  const handleLoginSuccess = (userObj: { displayName?: string; username?: string; email?: string }) => {
    setUser(userObj);
    localStorage.setItem('dapur_user', JSON.stringify(userObj));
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
