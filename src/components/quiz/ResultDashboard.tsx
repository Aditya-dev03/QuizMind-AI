import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { Question } from '../../data/mockQuiz';
import { Target, Clock, Brain, SkipForward } from 'lucide-react';
import type { QuizSubmitResult } from '../../api';

interface ResultDashboardProps {
  questions: Question[];
  timeSpentSeconds: number;
  resultData: QuizSubmitResult;
  onHome: () => void;
}

const ResultDashboard: React.FC<ResultDashboardProps> = ({ questions, timeSpentSeconds, resultData, onHome }) => {
  const { score, accuracy, topicPerformance, aiFeedback } = resultData;
  const total = questions.length;
  const wrongCount = total - score;
  const isLargeQuiz = total > 20;

  const pieData = [
    { name: 'Correct', value: score, color: '#22c55e' },
    { name: 'Wrong', value: wrongCount, color: '#ef4444' }
  ];

  // Map backend performance to chart
  const barData = topicPerformance.map(t => ({
    name: t.topic,
    score: Math.round((t.correct / t.total) * 100)
  }));

  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}m ${s}s`;
  };

  const avgTimePerQuestion = total > 0 ? Math.round(timeSpentSeconds / total) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-6xl mx-auto px-4 md:px-6 py-12"
    >
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-zinc-900 dark:text-white mb-4">Quiz Completed!</h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400">Great job! Here is your detailed performance report.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        {/* Donut chart */}
        <div className="md:col-span-1 bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-8 shadow-xl flex flex-col items-center justify-center">
          <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-6">Overall Score</h3>
          <div className="relative w-48 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-black text-zinc-900 dark:text-white">{accuracy}%</span>
            </div>
          </div>
          <div className="flex gap-6 mt-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">{score} Correct</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">{wrongCount} Wrong</span>
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 shadow-xl flex flex-col justify-center">
            <Target className="text-purple-500 mb-4" size={32} />
            <h4 className="text-sm text-zinc-500 dark:text-zinc-400 font-medium mb-1">Accuracy</h4>
            <p className="text-3xl font-bold text-zinc-900 dark:text-white">{accuracy}%</p>
          </div>

          <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 shadow-xl flex flex-col justify-center">
            <Clock className="text-blue-500 mb-4" size={32} />
            <h4 className="text-sm text-zinc-500 dark:text-zinc-400 font-medium mb-1">Time Spent</h4>
            <p className="text-3xl font-bold text-zinc-900 dark:text-white">{formatTime(timeSpentSeconds)}</p>
          </div>

          {/* Extra analytics cards shown only for large quizzes */}
          {isLargeQuiz && (
            <>
              <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 shadow-xl flex flex-col justify-center">
                <Clock className="text-teal-500 mb-4" size={32} />
                <h4 className="text-sm text-zinc-500 dark:text-zinc-400 font-medium mb-1">Avg. Time / Question</h4>
                <p className="text-3xl font-bold text-zinc-900 dark:text-white">{avgTimePerQuestion}s</p>
              </div>
              <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-6 shadow-xl flex flex-col justify-center">
                <SkipForward className="text-rose-500 mb-4" size={32} />
                <h4 className="text-sm text-zinc-500 dark:text-zinc-400 font-medium mb-1">Unattempted</h4>
                <p className="text-3xl font-bold text-zinc-900 dark:text-white">{Math.max(0, total - score - wrongCount + wrongCount)}</p>
                <p className="text-xs text-zinc-400 mt-1">Out of {total}</p>
              </div>
            </>
          )}

          {/* AI Feedback — always spans full width */}
          <div className={`${isLargeQuiz ? 'col-span-2' : 'col-span-2'} bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-500/10 dark:to-blue-500/10 border border-purple-100 dark:border-purple-500/20 rounded-3xl p-6 shadow-xl`}>
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white dark:bg-[#111] rounded-2xl shadow-sm">
                <Brain className="text-purple-600 dark:text-purple-400" size={24} />
              </div>
              <div>
                <h4 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">AI Performance Feedback</h4>
                <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {aiFeedback || "You did a great job completing the quiz. Keep practicing your weak areas!"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Topic-wise bar chart */}
      <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-8 shadow-xl mb-12">
        <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-8">Topic-wise Performance</h3>
        <div className={`w-full ${barData.length > 6 ? 'h-80' : 'h-64'}`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={barData}
              margin={{ top: 0, right: 0, left: -20, bottom: barData.length > 5 ? 60 : 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" opacity={0.2} />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#888', fontSize: 11 }}
                dy={10}
                angle={barData.length > 5 ? -35 : 0}
                textAnchor={barData.length > 5 ? 'end' : 'middle'}
                interval={0}
              />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 12 }} domain={[0, 100]} />
              <Tooltip
                cursor={{ fill: 'rgba(168, 85, 247, 0.1)' }}
                contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: '#111', color: '#fff' }}
              />
              <Bar dataKey="score" fill="#a855f7" radius={[6, 6, 0, 0]} maxBarSize={60} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          onClick={onHome}
          className="bg-zinc-900 dark:bg-white text-white dark:text-black px-8 py-4 rounded-full font-bold text-lg hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all shadow-xl hover:-translate-y-1"
        >
          Return to Dashboard
        </button>
      </div>
    </motion.div>
  );
};

export default ResultDashboard;
