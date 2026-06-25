import { useState, useEffect } from 'react';
import { LayoutDashboard, Sparkles, History, Settings, ChevronLeft, ChevronRight, Lock, BarChart2, BookOpen, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';

export type SidebarTab = 'dashboard' | 'generate' | 'history' | 'report' | 'settings' | 'study';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  isMobileMenuOpen?: boolean;
  setIsMobileMenuOpen?: (val: boolean) => void;
  activeTab: SidebarTab;
  onChangeTab: (tab: SidebarTab) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, setIsOpen, 
  isMobileMenuOpen, setIsMobileMenuOpen, 
  activeTab, onChangeTab 
}) => {
  const { user } = useAuth();

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navItems = [
    { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard', requiresAuth: true },
    { id: 'generate', icon: <Sparkles size={20} />, label: 'Generate Quiz', requiresAuth: false },
    { id: 'study', icon: <BookOpen size={20} />, label: 'Study Hub', requiresAuth: true },
    { id: 'history', icon: <History size={20} />, label: 'History', requiresAuth: true },
    { id: 'report', icon: <BarChart2 size={20} />, label: 'Report', requiresAuth: true },
    { id: 'settings', icon: <Settings size={20} />, label: 'Settings', requiresAuth: true },
  ];

  const handleTabClick = (tabId: SidebarTab) => {
    onChangeTab(tabId);
    if (isMobileMenuOpen && setIsMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Overlay Backdrop */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileMenuOpen && setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ 
          width: isMobile ? 260 : (isOpen ? 260 : 80),
        }}
        transition={{ type: 'spring', stiffness: 380, damping: 35 }}
        className={`fixed left-0 top-0 h-screen z-[100] bg-white dark:bg-[#0a0a0a] border-r border-zinc-200 dark:border-zinc-800 flex flex-col transition-transform duration-300
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <div className="h-16 flex items-center justify-between px-6 border-b border-zinc-200 dark:border-zinc-800">
          {isOpen && (
            <motion.span 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              transition={{ duration: 0.2 }}
              className="font-bold text-lg dark:text-white text-zinc-900 tracking-tight hidden md:block"
            >
              Menu
            </motion.span>
          )}
          
          <span className="font-bold text-lg dark:text-white text-zinc-900 tracking-tight md:hidden">
            QuizMind
          </span>

          <button 
            onClick={() => setIsOpen(!isOpen)}
            className={`hidden md:block p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 transition-colors ${!isOpen && 'mx-auto'}`}
          >
            {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
          </button>

          <button 
            onClick={() => setIsMobileMenuOpen && setIsMobileMenuOpen(false)}
            className="md:hidden p-1.5 -mr-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

      <div className="flex-1 py-6 px-3 flex flex-col gap-2">
        {navItems.map((item) => {
          const isDisabled = item.requiresAuth && !user;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              disabled={isDisabled}
              onClick={() => handleTabClick(item.id as SidebarTab)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative
                ${isActive 
                  ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400' 
                  : isDisabled
                    ? 'opacity-40 cursor-not-allowed text-zinc-400'
                    : 'hover:bg-zinc-100 dark:hover:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'}
              `}
              title={isDisabled ? 'Sign in to access this tab' : !isOpen ? item.label : ''}
            >
              {isActive && (
                <motion.div 
                  layoutId="active-nav"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute left-0 w-1 h-8 bg-purple-500 rounded-r-full"
                />
              )}
              <div className={`flex-shrink-0 ${isActive ? 'text-purple-600 dark:text-purple-400' : 'text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white'}`}>
                {item.icon}
              </div>
              
              {/* Show labels on mobile menu or if sidebar is open on desktop with smooth fade */}
              <span className={`font-medium text-sm whitespace-nowrap flex items-center gap-1.5 justify-between w-full transition-opacity duration-200 ${!isOpen ? 'md:opacity-0 md:w-0 md:pointer-events-none md:overflow-hidden' : 'opacity-100'}`}>
                {item.label}
                {isDisabled && <Lock size={12} className="text-zinc-400" />}
              </span>
            </button>
          );
        })}
      </div>
    </motion.aside>
    </>
  );
};

export default Sidebar;
