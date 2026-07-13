import { useState, useEffect } from 'react';
import { Gym } from './types';
import GymPortal from './components/GymPortal';
import AdminPortal from './components/AdminPortal';
import LandingPage from './components/LandingPage';
import { Dumbbell, Shield, Home, LogOut, Heart, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [currentTab, setCurrentTab] = useState<'home' | 'gym' | 'admin'>('home');
  
  // Gym session state
  const [loggedGym, setLoggedGym] = useState<Gym | null>(null);
  
  // Admin session state
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  // Read local session storage on mount
  useEffect(() => {
    const cachedGym = sessionStorage.getItem('gym_session');
    if (cachedGym) {
      try {
        setLoggedGym(JSON.parse(cachedGym));
      } catch (e) {
        sessionStorage.removeItem('gym_session');
      }
    }

    const cachedAdmin = sessionStorage.getItem('admin_session');
    if (cachedAdmin === 'true') {
      setIsAdminLoggedIn(true);
    }
  }, []);

  const handleGymLogin = (gym: Gym) => {
    setLoggedGym(gym);
    sessionStorage.setItem('gym_session', JSON.stringify(gym));
  };

  const handleGymLogout = () => {
    setLoggedGym(null);
    sessionStorage.removeItem('gym_session');
  };

  const handleAdminLogin = (password: string) => {
    if (password === 'admin123') {
      setIsAdminLoggedIn(true);
      sessionStorage.setItem('admin_session', 'true');
      return true;
    }
    return false;
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    sessionStorage.removeItem('admin_session');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased">
      
      {/* Top Banner indicating interactive mode switcher */}
      <div className="bg-slate-900 border-b border-slate-800 text-[11px] py-2 px-4 text-center text-slate-300 flex items-center justify-center gap-1.5 flex-wrap z-30">
        <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        <span><strong>PROTOTIPO INTERATTIVO COMPLETO:</strong> Puoi simulare l'ordine come <strong>Palestra</strong> e poi vederlo registrato ed evaderlo come <strong>Admin</strong>!</span>
      </div>

      {/* Main Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm px-4 sm:px-6 md:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Main Brand Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-slate-900 text-white rounded-xl flex items-center justify-center shadow-md">
              <Dumbbell className="w-5 h-5 text-emerald-400 rotate-45" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-sans font-extrabold text-slate-900 text-base leading-none tracking-tight">NutriBrand</span>
                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded uppercase">B2B Portal</span>
              </div>
              <span className="text-[10px] text-slate-400 block mt-0.5 font-medium">Integratori in White-Label</span>
            </div>
          </div>

          {/* Selector Switcher for different perspectives */}
          <div className="flex items-center bg-slate-100 border border-slate-200 rounded-2xl p-1 shadow-inner shrink-0">
            <button
              id="tab-home"
              onClick={() => setCurrentTab('home')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                currentTab === 'home' 
                  ? 'bg-white text-slate-800 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Home className="w-3.5 h-3.5 text-indigo-600" />
              <span>Home</span>
            </button>
            <button
              id="tab-gym"
              onClick={() => setCurrentTab('gym')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                currentTab === 'gym' 
                  ? 'bg-white text-slate-800 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Dumbbell className="w-3.5 h-3.5 text-indigo-500" />
              <span>Area Palestre (Client)</span>
            </button>
            <button
              id="tab-admin"
              onClick={() => setCurrentTab('admin')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                currentTab === 'admin' 
                  ? 'bg-white text-slate-800 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Shield className="w-3.5 h-3.5 text-emerald-600" />
              <span>Pannello Admin</span>
            </button>
          </div>

          {/* User Session Management Indicators */}
          <div className="flex items-center gap-3 shrink-0">
            {currentTab === 'gym' && loggedGym && (
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-1 px-3.5 shadow-sm">
                <span className="text-xs text-slate-500 font-medium truncate max-w-[120px]">
                  {loggedGym.nomePalestra}
                </span>
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                <button 
                  onClick={handleGymLogout}
                  className="text-slate-400 hover:text-rose-600 transition p-1"
                  title="Disconnetti"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {currentTab === 'admin' && isAdminLoggedIn && (
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-2xl p-1 px-3.5 shadow-sm">
                <span className="text-xs text-emerald-800 font-semibold flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  Giuseppe (Admin)
                </span>
                <button 
                  onClick={handleAdminLogout}
                  className="text-emerald-500 hover:text-rose-600 transition p-1"
                  title="Esci Admin"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
          >
            {currentTab === 'home' && (
              <LandingPage 
                onNavigateToGym={() => setCurrentTab('gym')} 
                onNavigateToAdmin={() => setCurrentTab('admin')} 
              />
            )}

            {currentTab === 'gym' && (
              <GymPortal 
                currentUser={loggedGym} 
                onLoginSuccess={handleGymLogin} 
                onLogout={handleGymLogout} 
              />
            )}
            
            {currentTab === 'admin' && (
              <AdminPortal 
                isAdminLoggedIn={isAdminLoggedIn} 
                onAdminLogin={handleAdminLogin} 
                onAdminLogout={handleAdminLogout} 
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 NutriBrand B2B | Partner Ufficiale Change2Brand (No MOQ)</p>
          <p className="flex items-center gap-1 justify-center">
            Progettato con <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> per Giuseppe Deiana B2B Integratori
          </p>
        </div>
      </footer>

    </div>
  );
}
