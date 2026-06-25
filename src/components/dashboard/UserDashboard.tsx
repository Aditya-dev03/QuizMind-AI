import React, { useState, useEffect } from 'react';
import { getDashboardData } from '../../api';
import type { DashboardData } from '../../api';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Target, Trophy, Clock, Brain, Flame, ArrowUpRight, Sparkles, BookOpen } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';
import { 
  useCountUp, 
  staggerContainerVariants, 
  staggerChildVariants, 
  buttonScaleVariants 
} from '../../utils/animations';

interface UserDashboardProps {
  onNavigateToGenerate: () => void;
  onNavigateToHistory: () => void;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ onNavigateToGenerate, onNavigateToHistory }) => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const dashboardData = await getDashboardData();
        setData(dashboardData);
      } catch (err: unknown) {
        console.error(err);
        setError('Failed to fetch dashboard analytics.');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const { 
    stats = { totalAttempted: 0, averageAccuracy: 0, currentStreak: 0, totalTimeSpent: 0, strongestSubject: 'N/A', weakestSubject: 'N/A' }, 
    recentQuizzes = [], 
    strongTopics = [], 
    weakTopics = [], 
    performanceTrend = [] 
  } = data || {};

  const quizzesTakenCount = useCountUp(stats.totalAttempted, 800, !loading);
  const averageAccuracyCount = useCountUp(stats.averageAccuracy, 800, !loading);
  const currentStreakCount = useCountUp(stats.currentStreak, 800, !loading);
  const totalTimeSpentCount = useCountUp(stats.totalTimeSpent, 800, !loading);

  const formatDuration = (totalSeconds: number) => {
    const s = totalSeconds || 0;
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  if (error) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-red-500 font-medium mb-4">{error || 'Something went wrong.'}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-full text-sm font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-3">
            Hey, {user?.name || 'Academic'} <Sparkles className="text-yellow-500" size={24} />
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">Here's your academic progress and quiz stats dashboard.</p>
        </div>

        <motion.button
          onClick={onNavigateToGenerate}
          variants={buttonScaleVariants as any}
          whileHover="hover"
          whileTap="tap"
          className="flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold rounded-full transition-all shadow-lg hover:shadow-purple-500/25 text-sm w-full md:w-auto cursor-pointer"
        >
          Generate New Quiz <ArrowUpRight size={16} />
        </motion.button>
      </div>

      {/* Stats Cards */}
      <motion.div 
        variants={staggerContainerVariants}
        initial="initial"
        animate="animate"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
      >
        {/* Total Attempted */}
        <motion.div 
          variants={staggerChildVariants as any}
          className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 shadow-xl flex items-start gap-4"
        >
          <div className="p-3 bg-purple-500/10 dark:bg-purple-500/5 text-purple-600 dark:text-purple-400 rounded-2xl">
            <Trophy size={24} />
          </div>
          <div className="flex-1">
            <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Quizzes Taken</span>
            {loading ? (
              <div className="h-8 w-16 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-lg mt-1" />
            ) : (
              <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">{quizzesTakenCount}</h3>
            )}
          </div>
        </motion.div>

        {/* Avg Accuracy */}
        <motion.div 
          variants={staggerChildVariants as any}
          className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 shadow-xl flex items-start gap-4"
        >
          <div className="p-3 bg-green-500/10 dark:bg-green-500/5 text-green-600 dark:text-green-400 rounded-2xl">
            <Target size={24} />
          </div>
          <div className="flex-1">
            <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Avg Accuracy</span>
            {loading ? (
              <div className="h-8 w-16 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-lg mt-1" />
            ) : (
              <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">{averageAccuracyCount}%</h3>
            )}
          </div>
        </motion.div>

        {/* Current Streak */}
        <motion.div 
          variants={staggerChildVariants as any}
          className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 shadow-xl flex items-start gap-4"
        >
          <div className="p-3 bg-orange-500/10 dark:bg-orange-500/5 text-orange-600 dark:text-orange-400 rounded-2xl">
            <Flame size={24} className={!loading && stats.currentStreak > 0 ? "animate-bounce" : ""} />
          </div>
          <div className="flex-1">
            <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Current Streak</span>
            {loading ? (
              <div className="h-8 w-24 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-lg mt-1" />
            ) : (
              <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">
                {currentStreakCount} {currentStreakCount === 1 ? 'day' : 'days'}
              </h3>
            )}
          </div>
        </motion.div>

        {/* Time Spent */}
        <motion.div 
          variants={staggerChildVariants as any}
          className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 shadow-xl flex items-start gap-4"
        >
          <div className="p-3 bg-blue-500/10 dark:bg-blue-500/5 text-blue-600 dark:text-blue-400 rounded-2xl">
            <Clock size={24} />
          </div>
          <div className="flex-1">
            <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Study Time</span>
            {loading ? (
              <div className="h-8 w-20 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-lg mt-1" />
            ) : (
              <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">{formatDuration(totalTimeSpentCount)}</h3>
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Analytics Line Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 md:p-8 shadow-xl">
          <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-6">Performance over time</h3>
          
          {loading ? (
            <div className="w-full h-64 bg-zinc-100 dark:bg-zinc-900/50 animate-pulse rounded-2xl" />
          ) : performanceTrend.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-500">
              <BookOpen size={40} className="mb-2 opacity-50" />
              <p className="text-sm">Complete quizzes to visualize accuracy trend here.</p>
            </div>
          ) : (
            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performanceTrend}>
                  <defs>
                    <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" opacity={0.1} />
                  <XAxis dataKey="date" tickLine={false} tick={{ fill: '#888', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tickLine={false} tick={{ fill: '#888', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: '#111', color: '#fff', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="accuracy" name="Accuracy %" stroke="#a855f7" strokeWidth={3} fillOpacity={1} fill="url(#colorAcc)" isAnimationActive={true} animationDuration={1000} animationEasing="ease-out" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Strong & Weak Topics */}
        <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 md:p-8 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
              <Brain className="text-purple-500" size={20} /> Topics Analysis
            </h3>
            
            {/* Strong Topics */}
            <div className="mb-6">
              <h4 className="text-xs font-semibold text-green-600 dark:text-green-400 uppercase tracking-wider mb-3">Strongest Topics (🚀)</h4>
              {loading ? (
                <div className="flex gap-2">
                  <div className="h-6 w-20 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-full" />
                  <div className="h-6 w-24 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-full" />
                </div>
              ) : strongTopics.length === 0 ? (
                <p className="text-xs text-zinc-500">No strong topics tracked yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {strongTopics.map((topic, idx) => (
                    <span key={idx} className="px-3 py-1 bg-green-500/10 text-green-600 dark:text-green-400 rounded-full text-xs font-medium border border-green-500/20">
                      {topic}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Weak Topics */}
            <div>
              <h4 className="text-xs font-semibold text-red-600 dark:text-red-400 uppercase tracking-wider mb-3">Weakest Topics (⚠️)</h4>
              {loading ? (
                <div className="flex gap-2">
                  <div className="h-6 w-24 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-full" />
                  <div className="h-6 w-16 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-full" />
                </div>
              ) : weakTopics.length === 0 ? (
                <p className="text-xs text-zinc-500">No weak topics tracked yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {weakTopics.map((topic, idx) => (
                    <span key={idx} className="px-3 py-1 bg-red-500/10 text-red-600 dark:text-red-400 rounded-full text-xs font-medium border border-red-500/20">
                      {topic}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800 text-sm mt-6">
            <div className="flex justify-between items-center text-zinc-500">
              <span>Strongest Subject:</span>
              {loading ? (
                <div className="h-5 w-24 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-md" />
              ) : (
                <span className="font-bold text-zinc-800 dark:text-white">{stats.strongestSubject}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent History Table */}
      <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 md:p-8 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Recent Quiz Attempts</h3>
          <button
            onClick={onNavigateToHistory}
            className="text-sm font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            View All History
          </button>
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="h-10 bg-zinc-100 dark:bg-zinc-900/50 animate-pulse rounded-xl w-full" />
            <div className="h-12 bg-zinc-100 dark:bg-zinc-900/50 animate-pulse rounded-xl w-full" />
            <div className="h-12 bg-zinc-100 dark:bg-zinc-900/50 animate-pulse rounded-xl w-full" />
          </div>
        ) : recentQuizzes.length === 0 ? (
          <div className="py-12 text-center text-zinc-400 dark:text-zinc-500">
            <p>You haven't taken any quizzes yet.</p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto scrollbar-thin">
            <table className="w-full text-left text-sm border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 font-semibold uppercase text-xs tracking-wider">
                  <th className="py-4">Subject</th>
                  <th className="py-4">Date</th>
                  <th className="py-4 text-center">Score</th>
                  <th className="py-4 text-center">Accuracy</th>
                  <th className="py-4 text-center">Time Spent</th>
                </tr>
              </thead>
              <tbody>
                {recentQuizzes.map((quiz, idx) => (
                  <tr key={idx} className="border-b border-zinc-100 dark:border-zinc-800 last:border-none text-zinc-700 dark:text-zinc-300 font-medium">
                    <td className="py-4">
                      <div className="font-bold text-zinc-900 dark:text-white">{quiz.subject}</div>
                      <div className="text-xs text-zinc-400 dark:text-zinc-500 truncate max-w-xs">{quiz.topics}</div>
                    </td>
                    <td className="py-4">
                      {new Date(quiz.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                    <td className="py-4 text-center">
                      <span className="font-bold text-purple-600 dark:text-purple-400">{quiz.score}</span> / {quiz.totalQuestions}
                    </td>
                    <td className="py-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        quiz.accuracy >= 80 ? 'bg-green-500/10 text-green-600' :
                        quiz.accuracy >= 50 ? 'bg-yellow-500/10 text-yellow-600' : 'bg-red-500/10 text-red-600'
                      }`}>
                        {quiz.accuracy}%
                      </span>
                    </td>
                    <td className="py-4 text-center">
                      {Math.floor(quiz.timeSpentSeconds / 60)}m {quiz.timeSpentSeconds % 60}s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
