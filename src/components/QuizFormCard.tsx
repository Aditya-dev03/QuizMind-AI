import React, { useState } from 'react';
import { BookOpen, Target, Clock, Zap, Loader2, Hash, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateQuiz } from '../api';

interface QuizFormCardProps {
  onStartQuiz?: (quizData: Record<string, unknown>) => void;
}

const PRESET_COUNTS = [5, 10, 20, 30, 40, 50];

const getEstimatedTime = (n: number): string => {
  if (n <= 10) return '';
  if (n <= 20) return '~15 seconds';
  if (n <= 30) return '~25 seconds';
  if (n <= 40) return '~35 seconds';
  return '~45–60 seconds';
};

const QuizFormCard: React.FC<QuizFormCardProps> = ({ onStartQuiz }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTimerEnabled, setIsTimerEnabled] = useState(true);
  const [useCustomCount, setUseCustomCount] = useState(false);
  const [customCountStr, setCustomCountStr] = useState('');

  // Form state
  const [subject, setSubject] = useState('');
  const [topics, setTopics] = useState('');
  const [numberOfQuestions, setNumberOfQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState('mixed');
  const [timer, setTimer] = useState(10);
  const [error, setError] = useState('');

  const resolvedCount = useCustomCount ? (parseInt(customCountStr, 10) || 0) : numberOfQuestions;
  const estimatedTime = getEstimatedTime(resolvedCount);
  const isLargeQuiz = resolvedCount > 20;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log("BUTTON CLICKED");

    setError('');

    // Validation
    const count = resolvedCount;

    console.log("Resolved Count:", count);

    if (!count || count < 1) {
      setError('Please enter at least 1 question.');
      return;
    }

    if (count > 50) {
      setError('Maximum allowed questions is 50. Please enter a number between 1 and 50.');
      return;
    }

    setIsGenerating(true);

    try {
      const payload = {
        subject,
        topics,
        numberOfQuestions: count,
        difficulty,
        timer: isTimerEnabled ? timer : 0
      };

      console.log("PAYLOAD:");
      console.log(payload);

      console.log("Sending API Request...");

      const response = await generateQuiz(payload);

      console.log("FULL RESPONSE:");
      console.log(response);

      if (response?.success && onStartQuiz) {
        console.log("QUIZ GENERATED SUCCESSFULLY");

        onStartQuiz(response.data);

      } else {
        console.log("INVALID RESPONSE");
        setError('Failed to generate quiz. Please try again.');
      }

    } catch (err: unknown) {
      const errorObj = err as {
        response?: {
          status: number;
          data?: { message?: string };
        };
        request?: unknown;
      };

      console.error("FULL FRONTEND ERROR:");
      console.error(err);

      if (errorObj.response) {
        console.error("RESPONSE STATUS:", errorObj.response.status);
        console.error("RESPONSE DATA:", errorObj.response.data);
      }

      if (errorObj.request) {
        console.error("NO RESPONSE RECEIVED:");
        console.error(errorObj.request);
      }

      setError(
        errorObj.response?.data?.message ||
        'Server connection failed. Check backend terminal.'
      );

    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="bg-white/80 dark:bg-[#111]/80 backdrop-blur-2xl border border-zinc-200 dark:border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 dark:bg-blue-500/10 blur-[80px] rounded-full pointer-events-none" />

      <div className="mb-8">
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">Quiz Settings</h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm">Configure your AI-generated quiz parameters.</p>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleGenerate} className="space-y-6 relative z-10">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
            <BookOpen size={16} className="text-purple-600 dark:text-purple-400" /> Subject
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Computer Science, History, Biology..."
            className="w-full bg-zinc-50 dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-xl px-4 py-3 text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all shadow-sm"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
            <Target size={16} className="text-purple-600 dark:text-purple-400" /> Topics / Details
          </label>
          <textarea
            rows={3}
            value={topics}
            onChange={(e) => setTopics(e.target.value)}
            placeholder="Specify topics (e.g. Data Structures, World War II) or paste notes..."
            className="w-full bg-zinc-50 dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-xl px-4 py-3 text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all resize-none shadow-sm"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
                <Hash size={14} className="text-purple-500" /> Number of Questions
              </label>
              <button
                type="button"
                onClick={() => { setUseCustomCount(!useCustomCount); setCustomCountStr(''); }}
                className="text-xs text-purple-500 hover:text-purple-400 font-semibold transition-colors"
              >
                {useCustomCount ? '← Preset' : 'Custom'}
              </button>
            </div>
            <AnimatePresence mode="wait">
              {useCustomCount ? (
                <motion.div
                  key="custom"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                >
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={customCountStr}
                    onChange={(e) => setCustomCountStr(e.target.value)}
                    placeholder="Enter 1–50"
                    className="w-full bg-zinc-50 dark:bg-[#1a1a1a] border border-zinc-200 dark:border-white/10 rounded-xl px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 shadow-sm transition-all"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="preset"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                >
                  <select
                    value={numberOfQuestions}
                    onChange={(e) => setNumberOfQuestions(Number(e.target.value))}
                    className="w-full bg-zinc-50 dark:bg-[#1a1a1a] border border-zinc-200 dark:border-white/10 rounded-xl px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 appearance-none shadow-sm cursor-pointer hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
                  >
                    {PRESET_COUNTS.map(n => (
                      <option key={n} value={n}>{n} Questions</option>
                    ))}
                  </select>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Estimated time banner for large quizzes */}
            <AnimatePresence>
              {isLargeQuiz && estimatedTime && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-lg px-3 py-2 mt-1"
                >
                  <AlertCircle size={12} />
                  <span>Estimated generation time: <strong>{estimatedTime}</strong></span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-[#1a1a1a] border border-zinc-200 dark:border-white/10 rounded-xl px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 appearance-none shadow-sm cursor-pointer hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
            >
              <option value="mixed">Mixed</option>
              <option value="easy">Easy</option>
              <option value="moderate">Moderate</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
            <Clock size={16} className="text-purple-600 dark:text-purple-400" /> Time Limit (Optional)
          </label>
          <div className="flex items-center gap-4 bg-zinc-50 dark:bg-white/5 p-2 rounded-2xl border border-zinc-200 dark:border-white/10 shadow-sm">
            <button
              type="button"
              onClick={() => setIsTimerEnabled(!isTimerEnabled)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500/50 ${isTimerEnabled ? 'bg-purple-500' : 'bg-zinc-300 dark:bg-zinc-700'} ml-2`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isTimerEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>

            <select
              disabled={!isTimerEnabled}
              value={timer}
              onChange={(e) => setTimer(Number(e.target.value))}
              className="flex-1 bg-transparent border-none px-4 py-2 text-zinc-900 dark:text-white focus:outline-none appearance-none cursor-pointer disabled:opacity-50 font-medium"
            >
              <option value="5">5 Minutes</option>
              <option value="10">10 Minutes</option>
              <option value="30">30 Minutes</option>
              <option value="60">60 Minutes</option>
            </select>
          </div>
        </div>

        <motion.button
          whileHover={isGenerating ? {} : { scale: 1.01 }}
          whileTap={isGenerating ? {} : { scale: 0.98 }}
          type="submit"
          disabled={isGenerating}
          className="w-full mt-6 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg disabled:opacity-70 disabled:cursor-not-allowed relative overflow-hidden"
        >
          {isGenerating && (
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 bg-white/10" />
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                animate={{ x: ['-100%', '200%'] }}
                transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
              />
            </div>
          )}
          {isGenerating ? (
            <span className="flex items-center gap-2 relative z-10">
              <Loader2 className="animate-spin" size={20} />
              {isLargeQuiz
                ? 'Generating intelligent quiz questions…'
                : 'Generating Questions…'}
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Zap size={20} className="fill-current" />
              Generate Quiz Now
            </span>
          )}
        </motion.button>
      </form>
    </motion.div>
  );
};

export default QuizFormCard;
