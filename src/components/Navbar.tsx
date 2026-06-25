import React, { useState } from 'react';
import { BrainCircuit, Moon, Sun, Menu, LogOut, User as UserIcon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  onNavigate: (view: 'home' | 'dashboard' | 'history' | 'login' | 'signup') => void;
  onToggleMobileMenu?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onNavigate, onToggleMobileMenu }) => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-30 w-full border-b border-zinc-200 dark:border-white/10 bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-xl transition-colors">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 text-zinc-900 dark:text-white md:hidden">
          <button 
            onClick={onToggleMobileMenu}
            className="p-2 -ml-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <Menu size={20} />
          </button>
        </div>

        <div 
          onClick={() => onNavigate(user ? 'dashboard' : 'home')}
          className="hidden md:flex items-center gap-2 cursor-pointer select-none"
        >
          <div className="bg-purple-600 p-1.5 rounded-lg shadow-[0_0_15px_rgba(168,85,247,0.4)]">
            <BrainCircuit size={20} className="text-white" />
          </div>
          <span className="font-bold text-lg text-zinc-900 dark:text-white tracking-tight">QuizMind</span>
        </div>
        
        <div className="flex items-center gap-4 text-sm font-medium ml-auto">
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-white/10 text-zinc-600 dark:text-zinc-300 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          {user ? (
            <div className="relative">
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 px-4 py-2 rounded-full border border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/5 transition-all text-zinc-700 dark:text-zinc-300 font-bold"
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center text-[10px] text-white uppercase font-black">
                  {user.name.slice(0, 2)}
                </div>
                <span className="hidden sm:inline max-w-[100px] truncate">{user.name}</span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-2xl shadow-xl py-2 z-50 text-zinc-700 dark:text-zinc-300">
                  <button 
                    onClick={() => {
                      setDropdownOpen(false);
                      onNavigate('dashboard');
                    }}
                    className="w-full text-left px-4 py-2.5 hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors flex items-center gap-2 font-medium"
                  >
                    <UserIcon size={16} /> Dashboard
                  </button>
                  <button 
                    onClick={() => {
                      setDropdownOpen(false);
                      logout();
                      onNavigate('home');
                    }}
                    className="w-full text-left px-4 py-2.5 hover:bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors flex items-center gap-2 font-medium"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <button 
                onClick={() => onNavigate('login')}
                className="hidden md:block text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                Login
              </button>
              <button 
                onClick={() => onNavigate('signup')}
                className="bg-zinc-900 dark:bg-white text-white dark:text-black px-4 py-2 rounded-full hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all shadow-md hover:shadow-lg active:scale-95"
              >
                Get Started
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
