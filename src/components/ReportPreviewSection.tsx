
import { Trophy, Target, Clock, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

const ReportPreviewSection = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="w-full flex flex-col gap-6"
    >
      <div className="bg-white/80 dark:bg-[#111]/80 backdrop-blur-2xl border border-zinc-200 dark:border-white/10 rounded-3xl p-6 shadow-xl dark:shadow-2xl hover:shadow-2xl transition-shadow duration-300">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <Trophy className="text-yellow-500" size={20} /> Performance Report
          </h3>
          <span className="text-xs font-semibold px-3 py-1 bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400 rounded-full border border-green-200 dark:border-green-500/20">
            Excellent
          </span>
        </div>

        <div className="flex items-center justify-center py-6">
          <div className="relative flex items-center justify-center w-36 h-36">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="72" cy="72" r="62" fill="none" className="stroke-zinc-100 dark:stroke-zinc-800" strokeWidth="12" />
              <circle 
                cx="72" 
                cy="72" 
                r="62" 
                fill="none" 
                stroke="url(#gradient)" 
                strokeWidth="12" 
                strokeDasharray="389.5" 
                strokeDashoffset="38.95" 
                className="drop-shadow-[0_0_12px_rgba(168,85,247,0.4)] transition-all duration-1000 ease-out"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-4xl font-black text-zinc-900 dark:text-white tracking-tighter">90<span className="text-2xl text-zinc-400">%</span></span>
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Score</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="bg-zinc-50 dark:bg-white/5 rounded-2xl p-4 border border-zinc-100 dark:border-white/5 hover:border-purple-500/30 transition-colors">
            <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 mb-1">
              <Target size={14} /> <span className="text-xs font-semibold uppercase tracking-wider">Accuracy</span>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-white">18 <span className="text-base font-medium text-zinc-400">/ 20</span></p>
          </div>
          <div className="bg-zinc-50 dark:bg-white/5 rounded-2xl p-4 border border-zinc-100 dark:border-white/5 hover:border-blue-500/30 transition-colors">
            <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 mb-1">
              <Clock size={14} /> <span className="text-xs font-semibold uppercase tracking-wider">Time Spent</span>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-white">14<span className="text-base font-medium text-zinc-400">m</span> 20<span className="text-base font-medium text-zinc-400">s</span></p>
          </div>
        </div>
      </div>

      <div className="bg-white/80 dark:bg-[#111]/80 backdrop-blur-2xl border border-zinc-200 dark:border-white/10 rounded-3xl p-6 shadow-xl dark:shadow-2xl hover:shadow-2xl transition-shadow duration-300">
        <h4 className="text-sm font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
          <TrendingUp size={16} className="text-blue-500 dark:text-blue-400" /> Topic Analysis
        </h4>
        
        <div className="space-y-4">
          <div className="flex items-start justify-between p-4 rounded-xl bg-green-50 dark:bg-green-500/5 border border-green-100 dark:border-green-500/10">
            <div>
              <p className="text-sm font-semibold text-green-700 dark:text-green-400 flex items-center gap-2 mb-1">
                <CheckCircle2 size={16} /> Strong Topics
              </p>
              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Data Structures, Algorithms</p>
            </div>
          </div>
          
          <div className="flex items-start justify-between p-4 rounded-xl bg-red-50 dark:bg-red-500/5 border border-red-100 dark:border-red-500/10">
            <div>
              <p className="text-sm font-semibold text-red-700 dark:text-red-400 flex items-center gap-2 mb-1">
                <AlertCircle size={16} /> Needs Review
              </p>
              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Time Complexity, Dynamic Prog.</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ReportPreviewSection;
