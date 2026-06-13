import { LayoutDashboard, Sparkles, History, Settings, ChevronLeft, ChevronRight, Lock, BarChart2, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';

export type SidebarTab = 'dashboard' | 'generate' | 'history' | 'report' | 'settings' | 'study';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  activeTab: SidebarTab;
  onChangeTab: (tab: SidebarTab) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen, activeTab, onChangeTab }) => {
  const { user } = useAuth();

  const navItems = [
    { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard', requiresAuth: true },
    { id: 'generate', icon: <Sparkles size={20} />, label: 'Generate Quiz', requiresAuth: false },
    { id: 'study', icon: <BookOpen size={20} />, label: 'Study Hub', requiresAuth: true },
    { id: 'history', icon: <History size={20} />, label: 'History', requiresAuth: true },
    { id: 'report', icon: <BarChart2 size={20} />, label: 'Report', requiresAuth: true },
    { id: 'settings', icon: <Settings size={20} />, label: 'Settings', requiresAuth: true },
  ];

  return (
    <motion.aside
      animate={{ width: isOpen ? 260 : 80 }}
      className={`fixed left-0 top-0 h-screen z-40 bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-xl border-r border-zinc-200 dark:border-zinc-800 transition-colors flex flex-col`}
    >
      <div className="h-16 flex items-center justify-between px-6 border-b border-zinc-200 dark:border-zinc-800">
        {isOpen && (
          <motion.span 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="font-bold text-lg dark:text-white text-zinc-900 tracking-tight"
          >
            Menu
          </motion.span>
        )}
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className={`p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 transition-colors ${!isOpen && 'mx-auto'}`}
        >
          {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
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
              onClick={() => onChangeTab(item.id as SidebarTab)}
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
                  className="absolute left-0 w-1 h-8 bg-purple-500 rounded-r-full"
                />
              )}
              <div className={`flex-shrink-0 ${isActive ? 'text-purple-600 dark:text-purple-400' : 'text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white'}`}>
                {item.icon}
              </div>
              {isOpen && (
                <span className="font-medium text-sm whitespace-nowrap flex items-center gap-1.5 justify-between w-full">
                  {item.label}
                  {isDisabled && <Lock size={12} className="text-zinc-400" />}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </motion.aside>
  );
};

export default Sidebar;
