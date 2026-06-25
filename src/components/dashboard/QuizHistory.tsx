import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getHistoryData } from '../../api';
import type { QuizHistoryItem } from '../../api';
import { Clock, Target, Calendar, ChevronDown, ChevronUp, Brain, Award, CheckCircle2, XCircle } from 'lucide-react';

interface HistoryQuestion {
  id: string;
  text: string;
  correctOptionId: string;
  options: { id: string; text: string }[];
  explanation?: string;
}

const QuizHistory: React.FC = () => {
  const [history, setHistory] = useState<QuizHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedAttempt, setExpandedAttempt] = useState<string | null>(null);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await getHistoryData();
        setHistory(data);
      } catch (err: unknown) {
        console.error(err);
        setError('Failed to fetch quiz history.');
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, []);

  if (loading) {
    return (
      <div className="w-full h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-purple-500"></div>
        <p className="text-zinc-500 dark:text-zinc-400 font-medium">Loading history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-16 text-center text-red-500 font-medium">
        {error}
      </div>
    );
  }

  const toggleExpand = (attemptId: string) => {
    if (expandedAttempt === attemptId) {
      setExpandedAttempt(null);
    } else {
      setExpandedAttempt(attemptId);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight">Quiz History & Review</h1>
        <p className="text-zinc-500 dark:text-zinc-400 mt-1">Review your past answers, question keys, and AI feedbacks.</p>
      </div>

      {history.length === 0 ? (
        <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl p-12 text-center text-zinc-400 dark:text-zinc-500 shadow-xl">
          <Award size={48} className="mx-auto mb-4 opacity-50" />
          <p className="font-semibold text-lg">No attempts recorded yet</p>
          <p className="text-sm mt-1">Quizzes you generate and complete will show up here.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {history.map((item) => {
            const isExpanded = expandedAttempt === item.attemptId;
            const dateStr = new Date(item.createdAt).toLocaleDateString(undefined, {
              weekday: 'short',
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <div 
                key={item.attemptId}
                className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-3xl overflow-hidden shadow-lg hover:shadow-xl transition-all"
              >
                {/* Accordion Header */}
                <div 
                  onClick={() => toggleExpand(item.attemptId)}
                  className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer select-none hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors"
                >
                  <div className="flex-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded border border-purple-500/10">
                      {item.subject}
                    </span>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mt-2">{item.subject}</h3>
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1 flex items-center gap-1">
                      <Calendar size={12} /> {dateStr}
                    </p>
                  </div>

                  <div className="flex items-center gap-6 self-start md:self-auto flex-wrap">
                    <div className="flex items-center gap-2">
                      <Target size={16} className="text-green-500" />
                      <div className="text-right">
                        <div className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Accuracy</div>
                        <div className="font-bold text-zinc-900 dark:text-white text-sm">{item.accuracy}%</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Award size={16} className="text-purple-500" />
                      <div className="text-right">
                        <div className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Score</div>
                        <div className="font-bold text-zinc-900 dark:text-white text-sm">{item.score} / {item.totalQuestions}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-blue-500" />
                      <div className="text-right">
                        <div className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Time</div>
                        <div className="font-bold text-zinc-900 dark:text-white text-sm">{Math.floor(item.timeSpentSeconds / 60)}m {item.timeSpentSeconds % 60}s</div>
                      </div>
                    </div>

                    <div className="p-1 rounded-full bg-zinc-100 dark:bg-white/10 text-zinc-500">
                      {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </div>
                  </div>
                </div>

                {/* Accordion Body */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="overflow-hidden border-t border-zinc-100 dark:border-zinc-800"
                    >
                      <div className="p-6 bg-zinc-50/50 dark:bg-black/20 flex flex-col gap-6">
                        {/* Topics covered */}
                        <div>
                          <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Topics Covered</h4>
                          <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">{item.topics || 'General Subject'}</p>
                        </div>

                        {/* AI Feedback */}
                        {item.aiFeedback && (
                          <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20 border border-purple-100 dark:border-purple-500/10 rounded-2xl p-5 flex gap-4">
                            <div className="p-2.5 bg-white dark:bg-[#111] rounded-xl self-start">
                              <Brain className="text-purple-600 dark:text-purple-400" size={20} />
                            </div>
                            <div>
                              <h5 className="font-bold text-zinc-900 dark:text-white text-sm">AI Performance Review</h5>
                              <p className="text-zinc-600 dark:text-zinc-300 text-xs mt-1 leading-relaxed">{item.aiFeedback}</p>
                            </div>
                          </div>
                        )}

                        {/* Questions list review */}
                        <div>
                          <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">Question Breakdown ({item.totalQuestions})</h4>
                          <div className="flex flex-col gap-4">
                            {(item.questions || []).map((untypedQ, idx) => {
                              const q = untypedQ as unknown as HistoryQuestion;
                              const userAnswerId = item.answers ? item.answers[q.id] : undefined;
                              const isCorrect = userAnswerId === q.correctOptionId;
                              
                              return (
                                <div 
                                  key={q.id}
                                  className="p-5 bg-white dark:bg-[#151515] border border-zinc-200 dark:border-white/5 rounded-2xl"
                                >
                                  <div className="flex items-start gap-3">
                                    <div className="mt-0.5">
                                      {isCorrect ? (
                                        <CheckCircle2 size={18} className="text-green-500 flex-shrink-0" />
                                      ) : (
                                        <XCircle size={18} className="text-red-500 flex-shrink-0" />
                                      )}
                                    </div>
                                    <div className="flex-1">
                                      <p className="text-sm font-bold text-zinc-900 dark:text-white">
                                        Q{idx + 1}. {q.text}
                                      </p>
                                      
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
                                        {q.options.map((opt: { id: string; text: string }) => {
                                          const isSelected = userAnswerId === opt.id;
                                          const isCorrectOpt = q.correctOptionId === opt.id;

                                          let optStyle = 'border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300';
                                          if (isSelected && isCorrectOpt) {
                                            optStyle = 'border-green-500 bg-green-500/10 text-green-700 dark:text-green-400';
                                          } else if (isSelected && !isCorrectOpt) {
                                            optStyle = 'border-red-500 bg-red-500/10 text-red-700 dark:text-red-400';
                                          } else if (isCorrectOpt) {
                                            optStyle = 'border-green-500 bg-green-500/5 text-green-700 dark:text-green-400 font-semibold';
                                          }

                                          return (
                                            <div 
                                              key={opt.id}
                                              className={`p-3 border rounded-xl text-xs flex items-center gap-2 ${optStyle}`}
                                            >
                                              <span className="font-black uppercase">{opt.id}.</span> {opt.text}
                                            </div>
                                          );
                                        })}
                                      </div>

                                      {q.explanation && (
                                        <div className="mt-4 p-3 bg-zinc-50 dark:bg-black/30 rounded-xl text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed border-l-2 border-purple-500">
                                          <span className="font-bold text-purple-600 dark:text-purple-400">Explanation:</span> {q.explanation}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default QuizHistory;
