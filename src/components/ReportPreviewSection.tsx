
import { useState, useEffect } from 'react';
import { Trophy, Target, Clock, TrendingUp, AlertCircle, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { getDashboardData } from '../api';
import type { DashboardData } from '../api';

interface ReportPreviewSectionProps {
  onNavigateToGenerate?: () => void;
}

const ReportPreviewSection: React.FC<ReportPreviewSectionProps> = ({ onNavigateToGenerate }) => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadReport = async () => {
      try {
        const dashboardData = await getDashboardData();
        setData(dashboardData);
      } catch (err: unknown) {
        console.error(err);
        setError('Failed to load report data.');
      } finally {
        setLoading(false);
      }
    };
    loadReport();
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="w-full flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="animate-spin text-purple-500" size={36} />
        <p className="text-zinc-500 dark:text-zinc-400 font-medium text-sm">Loading report...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="w-full flex flex-col items-center justify-center py-20 gap-4">
        <AlertCircle className="text-red-500" size={36} />
        <p className="text-red-500 font-medium text-sm">{error}</p>
      </div>
    );
  }

  // Empty state — user has not attempted any quiz
  const latestQuiz = data?.recentQuizzes?.[0];
  if (!data || !latestQuiz) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="w-full flex flex-col items-center justify-center py-16 gap-5"
      >
        <div className="p-4 bg-purple-500/10 text-purple-500 rounded-2xl">
          <Trophy size={40} />
        </div>
        <p className="text-zinc-500 dark:text-zinc-400 font-semibold text-lg">No report data available yet.</p>
        <p className="text-zinc-400 dark:text-zinc-500 text-sm text-center max-w-sm">
          Complete your first quiz to see detailed performance analytics here.
        </p>
        {onNavigateToGenerate && (
          <button
            onClick={onNavigateToGenerate}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold rounded-full transition-all shadow-lg hover:shadow-purple-500/25 active:scale-95 text-sm mt-2"
          >
            <Sparkles size={16} /> Take Your First Quiz
          </button>
        )}
      </motion.div>
    );
  }

  // Compute derived values from the latest quiz attempt
  const scorePercent = latestQuiz.totalQuestions > 0
    ? Math.round((latestQuiz.score / latestQuiz.totalQuestions) * 100)
    : 0;


  const score = latestQuiz.score;
  const totalQuestions = latestQuiz.totalQuestions;
  const timeSpentSeconds = latestQuiz.timeSpentSeconds || 0;

  // Format time
  const hours = Math.floor(timeSpentSeconds / 3600);
  const minutes = Math.floor((timeSpentSeconds % 3600) / 60);
  const seconds = timeSpentSeconds % 60;

  // Performance badge
  let badgeLabel = 'Needs Improvement';
  let badgeStyle = 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400 border-red-200 dark:border-red-500/20';
  if (scorePercent >= 90) {
    badgeLabel = 'Excellent';
    badgeStyle = 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400 border-green-200 dark:border-green-500/20';
  } else if (scorePercent >= 75) {
    badgeLabel = 'Good';
    badgeStyle = 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 border-blue-200 dark:border-blue-500/20';
  } else if (scorePercent >= 50) {
    badgeLabel = 'Average';
    badgeStyle = 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400 border-yellow-200 dark:border-yellow-500/20';
  }

  // SVG circle math — circumference = 2 * π * r = 2 * 3.14159 * 62 ≈ 389.56
  const circumference = 2 * Math.PI * 62;
  const strokeDashoffset = circumference - (circumference * scorePercent) / 100;

  // Strong and weak topics from dashboard data
  const strongTopics = data.strongTopics || [];
  const weakTopics = data.weakTopics || [];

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
          <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${badgeStyle}`}>
            {badgeLabel}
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
                strokeDasharray={circumference.toFixed(2)} 
                strokeDashoffset={strokeDashoffset.toFixed(2)} 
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
              <span className="text-4xl font-black text-zinc-900 dark:text-white tracking-tighter">{scorePercent}<span className="text-2xl text-zinc-400">%</span></span>
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Score</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="bg-zinc-50 dark:bg-white/5 rounded-2xl p-4 border border-zinc-100 dark:border-white/5 hover:border-purple-500/30 transition-colors">
            <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 mb-1">
              <Target size={14} /> <span className="text-xs font-semibold uppercase tracking-wider">Accuracy</span>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-white">{score} <span className="text-base font-medium text-zinc-400">/ {totalQuestions}</span></p>
          </div>
          <div className="bg-zinc-50 dark:bg-white/5 rounded-2xl p-4 border border-zinc-100 dark:border-white/5 hover:border-blue-500/30 transition-colors">
            <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 mb-1">
              <Clock size={14} /> <span className="text-xs font-semibold uppercase tracking-wider">Time Spent</span>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-white">
              {hours > 0 && <>{hours}<span className="text-base font-medium text-zinc-400">h</span> </>}
              {minutes}<span className="text-base font-medium text-zinc-400">m</span> {seconds}<span className="text-base font-medium text-zinc-400">s</span>
            </p>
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
              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                {strongTopics.length > 0 ? strongTopics.join(', ') : 'No strong topics identified yet.'}
              </p>
            </div>
          </div>
          
          <div className="flex items-start justify-between p-4 rounded-xl bg-red-50 dark:bg-red-500/5 border border-red-100 dark:border-red-500/10">
            <div>
              <p className="text-sm font-semibold text-red-700 dark:text-red-400 flex items-center gap-2 mb-1">
                <AlertCircle size={16} /> Needs Review
              </p>
              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                {weakTopics.length > 0 ? weakTopics.join(', ') : 'No weak topics identified yet.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ReportPreviewSection;
